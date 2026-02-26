from django.core.mail import EmailMessage
from django.conf import settings
from .models import ScheduledReport
from .services import ReportService, ExportService
from django.utils import timezone

def process_scheduled_reports():
    """Logic intended for Celery/Cron execution."""
    now = timezone.now()
    pending = ScheduledReport.objects.filter(is_active=True)
    
    for schedule in pending:
        # Simplified: Check if it's time to send based on frequency
        # In production, we'd use crontab patterns
        
        definition = schedule.definition
        organization = schedule.organization
        
        # Aggregate data (example for Sales)
        if definition.report_type == 'sales':
            data = ReportService.get_sales_report(organization, date.today(), date.today())
        else:
            continue
            
        headers = list(data['data'][0].keys()) if data['data'] else []
        excel_buffer = ExportService.generate_excel(definition.name, headers, data['data'])
        
        email = EmailMessage(
            subject=f"DualKhata Automated Report: {definition.name}",
            body=f"Please find the attached {definition.name} for {organization.name}.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=schedule.recipients
        )
        
        email.attach(
            f"{definition.name}_{now.strftime('%Y%m%d')}.xlsx",
            excel_buffer.read(),
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        
        email.send()
        schedule.last_sent = now
        schedule.save()
