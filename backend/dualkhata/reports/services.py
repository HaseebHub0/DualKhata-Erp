from datetime import date, timedelta
from django.db.models import Sum, Count, Q, F
from django.utils import timezone
from dualkhata.sales.models import SalesInvoice, SalesOrder
from dualkhata.pos.models import POSSale, POSSaleItem
from dualkhata.crm.models import Customer
from dualkhata.inventory.models import Product, Stock as WarehouseStock
from dualkhata.finance.models import Expense, Account
from dualkhata.accounts.models import Organization
from io import BytesIO
from decimal import Decimal
from django.template.loader import render_to_string
from xhtml2pdf import pisa
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill

class DashboardService:
    @staticmethod
    def get_summary(organization: Organization):
        today = date.today()
        month_start = today.replace(day=1)
        
        # 1. Today's Stats (Sales Invoices + POS Sales)
        invoice_today = SalesInvoice.objects.filter(
            organization=organization, 
            date=today,
            status=SalesInvoice.Status.PAID
        ).aggregate(total=Sum('total'), count=Count('id'))
        
        pos_today = POSSale.objects.filter(
            session__organization=organization,
            created_at__date=today,
            status=POSSale.Status.COMPLETED
        ).aggregate(total=Sum('total_amount'), count=Count('id'))
        
        today_total_revenue = (invoice_today['total'] or 0) + (pos_today['total'] or 0)
        today_total_count = (invoice_today['count'] or 0) + (pos_today['count'] or 0)
        
        today_expenses = Expense.objects.filter(
            organization=organization,
            date=today
        ).aggregate(total=Sum('amount'))['total'] or 0

        # 2. Monthly Stats
        invoice_monthly = SalesInvoice.objects.filter(
            organization=organization,
            date__gte=month_start,
            status=SalesInvoice.Status.PAID
        ).aggregate(total=Sum('total'))['total'] or 0
        
        pos_monthly = POSSale.objects.filter(
            session__organization=organization,
            created_at__date__gte=month_start,
            status=POSSale.Status.COMPLETED
        ).aggregate(total=Sum('total_amount'))['total'] or 0
        
        total_monthly_revenue = invoice_monthly + pos_monthly

        # 3. Customer Stats
        total_customers = Customer.objects.filter(organization=organization).count()
        new_customers = Customer.objects.filter(
            organization=organization,
            created_at__gte=month_start
        ).count()

        # 4. Inventory Alerts
        low_stock = WarehouseStock.objects.filter(
            product__organization=organization,
            quantity__lte=F('product__min_stock_level')
        ).count()
        
        out_of_stock = WarehouseStock.objects.filter(
            product__organization=organization,
            quantity__lte=0
        ).count()

        # 5. Finance Stats (Outstanding)
        outstanding_receivables = SalesInvoice.objects.filter(
            organization=organization,
            status=SalesInvoice.Status.SENT
        ).aggregate(total=Sum('total'))['total'] or 0

        # 6. Top 5 Products Today (Combined)
        # Using a list comprehension to combine and sort
        invoice_items = SalesInvoice.objects.filter(
            organization=organization, date=today
        ).values('items__product__name').annotate(
            qty=Sum('items__quantity'), revenue=Sum('items__total')
        )
        
        pos_items = POSSale.objects.filter(
            session__organization=organization, created_at__date=today
        ).values('items__product__name').annotate(
            qty=Sum('items__quantity'), revenue=Sum('items__line_total')
        )
        
        combined_products = {}
        for item in list(invoice_items) + list(pos_items):
            name = item['items__product__name']
            if not name: continue
            if name not in combined_products:
                combined_products[name] = {'items__product__name': name, 'qty': 0, 'revenue': Decimal('0')}
            combined_products[name]['qty'] += item['qty'] or 0
            combined_products[name]['revenue'] += item['revenue'] or 0
            
        top_products = sorted(combined_products.values(), key=lambda x: x['qty'], reverse=True)[:5]

        # 7. Sales last 7 days (Combined)
        last_7_days = []
        for i in range(6, -1, -1):
            d = today - timedelta(days=i)
            inv_total = SalesInvoice.objects.filter(
                organization=organization, date=d, status=SalesInvoice.Status.PAID
            ).aggregate(total=Sum('total'))['total'] or 0
            
            pos_total = POSSale.objects.filter(
                session__organization=organization, created_at__date=d, status=POSSale.Status.COMPLETED
            ).aggregate(total=Sum('total_amount'))['total'] or 0
            
            last_7_days.append({
                'date': d.strftime('%Y-%m-%d'),
                'label': d.strftime('%a'),
                'amount': float(inv_total + pos_total)
            })

        return {
            'kpis': {
                'today_sales': float(today_total_revenue),
                'today_count': today_total_count,
                'today_expenses': float(today_expenses),
                'monthly_sales': float(total_monthly_revenue),
                'total_customers': total_customers,
                'new_customers': new_customers,
                'low_stock_count': low_stock,
                'out_of_stock_count': out_of_stock,
                'outstanding_receivables': float(outstanding_receivables),
            },
            'charts': {
                'sales_7_days': last_7_days,
                'top_products': list(top_products)
            }
        }

class ReportService:
    @staticmethod
    def get_sales_report(organization, date_from, date_to):
        queryset = SalesInvoice.objects.filter(
            organization=organization,
            date__range=[date_from, date_to]
        )
        
        summary = queryset.aggregate(
            total_sales=Sum('total'),
            total_tax=Sum('tax'),
            count=Count('id')
        )
        
        data = queryset.values('date', 'invoice_number', 'customer__name', 'total', 'status')
        
        return {
            'summary': summary,
            'data': list(data)
        }

    @staticmethod
    def get_inventory_valuation(organization):
        stocks = WarehouseStock.objects.filter(product__organization=organization)
        # Valuation = Stock * Purchase Price
        valuation = stocks.aggregate(
            total_value=Sum(F('quantity') * F('product__cost_price'))
        )['total_value'] or 0
        
        products = stocks.values('product__name', 'quantity', 'product__cost_price').annotate(
            value=F('quantity') * F('product__cost_price')
        )
        
        return {
            'total_value': float(valuation),
            'items': list(products)
        }

    @staticmethod
    def get_sales_by_product(organization, date_from, date_to):
        return SalesInvoice.objects.filter(
            organization=organization,
            date__range=[date_from, date_to]
        ).values('items__product__name').annotate(
            total_qty=Sum('items__quantity'),
            total_revenue=Sum('items__total')
        ).order_by('-total_revenue')

    @staticmethod
    def get_purchase_report(organization, date_from, date_to):
        from dualkhata.purchases.models import PurchaseInvoice
        queryset = PurchaseInvoice.objects.filter(
            organization=organization,
            date__range=[date_from, date_to]
        )
        data = queryset.values('date', 'invoice_number', 'supplier__name', 'total', 'status')
        return {'data': list(data)}

    @staticmethod
    def get_inventory_aging(organization):
        # Simplified aging: report based on last movement date
        from dualkhata.inventory.models import Stock as WarehouseStock
        stocks = WarehouseStock.objects.filter(product__organization=organization)
        data = stocks.values('product__name', 'quantity', 'updated_at')
        return {'data': list(data)}

    @staticmethod
    def get_finance_pnl(organization, date_from, date_to):
        from dualkhata.finance.services import generate_profit_loss
        return generate_profit_loss(organization, date_from, date_to)

class ExportService:
    @staticmethod
    def generate_excel(filename, headers, data):
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = filename[:31]

        header_font = Font(bold=True, color="FFFFFF")
        header_fill = PatternFill(start_color="4F46E5", end_color="4F46E5", fill_type="solid")
        
        for col_num, header in enumerate(headers, 1):
            cell = ws.cell(row=1, column=col_num, value=header.replace('_', ' ').upper())
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = Alignment(horizontal="center")
            ws.column_dimensions[openpyxl.utils.get_column_letter(col_num)].width = 20

        for row_num, row_data in enumerate(data, 2):
            for col_num, (key, value) in enumerate(row_data.items(), 1):
                ws.cell(row=row_num, column=col_num, value=str(value))

        buffer = BytesIO()
        wb.save(buffer)
        buffer.seek(0)
        return buffer

    @staticmethod
    def generate_pdf(organization, title, headers, data):
        context = {
            'organization': organization,
            'title': title,
            'headers': [h.replace('_', ' ').upper() for h in headers],
            'data': data,
            'generated_at': timezone.now()
        }
        html_string = render_to_string('reports/pdf_template.html', context)
        buffer = BytesIO()
        pisa_status = pisa.CreatePDF(html_string, dest=buffer)
        
        if pisa_status.err:
            return None
            
        buffer.seek(0)
        return buffer
