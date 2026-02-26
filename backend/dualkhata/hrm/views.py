from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import (
    Department, Designation, Employee, SalaryComponent, 
    EmployeeSalaryStructure, AttendanceLog, LeaveType, 
    LeaveBalance, LeaveRequest, PayrollRun, PayrollSlip
)
from .serializers import (
    DepartmentSerializer, DesignationSerializer, EmployeeSerializer, 
    SalaryComponentSerializer, EmployeeSalaryStructureSerializer, 
    AttendanceLogSerializer, LeaveTypeSerializer, LeaveBalanceSerializer, 
    LeaveRequestSerializer, PayrollRunSerializer, PayrollSlipSerializer
)
from .services import calculate_monthly_payroll

class HRMBaseViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.model.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)

class DepartmentViewSet(HRMBaseViewSet):
    model = Department
    serializer_class = DepartmentSerializer

class DesignationViewSet(HRMBaseViewSet):
    model = Designation
    serializer_class = DesignationSerializer

class EmployeeViewSet(HRMBaseViewSet):
    model = Employee
    serializer_class = EmployeeSerializer

    @action(detail=True, methods=['get', 'post'])
    def salary_structure(self, request, pk=None):
        employee = self.get_object()
        if request.method == 'GET':
            structure = employee.salary_structure.all()
            serializer = EmployeeSalaryStructureSerializer(structure, many=True)
            return Response(serializer.data)
        
        # Add component to structure
        serializer = EmployeeSalaryStructureSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(employee=employee)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class SalaryComponentViewSet(HRMBaseViewSet):
    model = SalaryComponent
    serializer_class = SalaryComponentSerializer

class AttendanceLogViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AttendanceLogSerializer

    def get_queryset(self):
        return AttendanceLog.objects.filter(employee__organization=self.request.user.organization)

    @action(detail=False, methods=['post'])
    def mark(self, request):
        """Manual attendance marking"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LeaveTypeViewSet(HRMBaseViewSet):
    model = LeaveType
    serializer_class = LeaveTypeSerializer

class LeaveRequestViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LeaveRequestSerializer

    def get_queryset(self):
        return LeaveRequest.objects.filter(employee__organization=self.request.user.organization)

    def perform_create(self, serializer):
        # Default to current user's employee if applicable or provided in data
        serializer.save()

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        leave_request = self.get_object()
        if leave_request.status != LeaveRequest.Status.PENDING:
            return Response({"error": "Only pending requests can be approved."}, status=status.HTTP_400_BAD_REQUEST)
        
        status_choice = request.data.get('status', 'approved')
        leave_request.status = status_choice
        leave_request.approved_by = request.user
        leave_request.save()
        
        # If approved, update LeaveBalance
        if status_choice == LeaveRequest.Status.APPROVED:
            balance = LeaveBalance.objects.filter(
                employee=leave_request.employee,
                leave_type=leave_request.leave_type,
                year=leave_request.from_date.year
            ).first()
            if balance:
                balance.used += leave_request.days
                balance.save()

        return Response({"status": "updated"})

class PayrollRunViewSet(HRMBaseViewSet):
    model = PayrollRun
    serializer_class = PayrollRunSerializer

    @action(detail=False, methods=['post'])
    def run_payroll(self, request):
        month = request.data.get('month')
        year = request.data.get('year')
        if not (month and year):
            return Response({"error": "Month and Year required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            run = calculate_monthly_payroll(request.user.organization, int(month), int(year))
            serializer = self.get_serializer(run)
            return Response(serializer.data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['get'])
    def slips(self, request, pk=None):
        run = self.get_object()
        slips = run.slips.all()
        serializer = PayrollSlipSerializer(slips, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'], url_path='slip-pdf/(?P<slip_id>[^/.]+)')
    def slip_pdf(self, request, pk=None, slip_id=None):
        from django.template.loader import render_to_string
        from django.http import HttpResponse
        from weasyprint import HTML
        
        run = self.get_object()
        slip = get_object_or_404(PayrollSlip, id=slip_id, payroll_run=run)
        
        earnings = slip.components.filter(component__component_type='earning')
        deductions = slip.components.filter(component__component_type='deduction')
        
        context = {
            "organization": request.user.organization,
            "slip": slip,
            "employee": slip.employee,
            "earnings": earnings,
            "deductions": deductions,
            "net_salary_words": f"{slip.net_salary:,.2f}" # Placeholder for words
        }

        html_string = render_to_string("hrm/salary_slip_pdf.html", context)
        html = HTML(string=html_string, base_url=request.build_absolute_uri("/"))
        pdf_file = html.write_pdf()

        response = HttpResponse(content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="SalarySlip_{slip.employee.emp_id}_{run.month}_{run.year}.pdf"'
        response.write(pdf_file)
        return response

class AttendanceLogViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AttendanceLogSerializer

    def get_queryset(self):
        return AttendanceLog.objects.filter(employee__organization=self.request.user.organization)

    @action(detail=False, methods=['post'])
    def mark(self, request):
        """Manual attendance marking"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def import_attendance(self, request):
        """Placeholder for CSV import"""
        import csv
        import io
        file = request.FILES.get('file')
        if not file:
            return Response({"error": "No file uploaded"}, status=status.HTTP_400_BAD_REQUEST)
        
        # logic to parse CSV
        return Response({"message": "Import logic triggered (Simulation)"})

    @action(detail=False, methods=['get'])
    def report(self, request):
        month = request.query_params.get('month')
        year = request.query_params.get('year')
        if not (month and year):
            return Response({"error": "Month and Year required"}, status=status.HTTP_400_BAD_REQUEST)
        
        # Simple summary
        logs = self.get_queryset().filter(date__month=month, date__year=year)
        # Grouping logic would go here
        return Response({"count": logs.count(), "message": "Attendance summary report"})
