from datetime import date, timedelta
import calendar
from django.db import transaction
from django.db.models import Sum
from .models import (
    Employee, AttendanceLog, PayrollRun, PayrollSlip, 
    PayrollSlipComponent, EmployeeSalaryStructure
)

def calculate_monthly_payroll(organization, month, year):
    """
    Generate payroll slips for all active employees for a given month.
    """
    with transaction.atomic():
        # Create or Get PayrollRun
        run, created = PayrollRun.objects.get_or_create(
            organization=organization,
            month=month,
            year=year,
            defaults={'status': PayrollRun.Status.DRAFT}
        )
        
        if run.status != PayrollRun.Status.DRAFT:
            raise ValueError("Payroll for this month is already processed or paid.")

        # Clear existing slips for this run if re-running
        run.slips.all().delete()

        employees = Employee.objects.filter(organization=organization, is_active=True)
        days_in_month = calendar.monthrange(year, month)[1]

        for emp in employees:
            # 1. Calculate Attendance
            present_days = AttendanceLog.objects.filter(
                employee=emp,
                date__month=month,
                date__year=year,
                status__in=[AttendanceLog.Status.PRESENT, AttendanceLog.Status.LATE, AttendanceLog.Status.HOLIDAY]
            ).count()
            
            # Add Half-days
            half_days = AttendanceLog.objects.filter(
                employee=emp,
                date__month=month,
                date__year=year,
                status=AttendanceLog.Status.HALF_DAY
            ).count()
            
            total_present = float(present_days) + (float(half_days) * 0.5)
            
            # 2. Basic Salary calculation (Pro-rata)
            # If emp joined mid-month or left mid-month, logic would go here.
            # For now: (Basic / DaysInMonth) * TotalPresent
            daily_rate = emp.basic_salary / days_in_month
            calculated_basic = daily_rate * total_present

            # 3. Components from Salary Structure
            structure = emp.salary_structure.all()
            total_earnings = 0
            total_deductions = 0
            slip_components = []

            for item in structure:
                comp_amount = item.amount
                if item.component.component_type == 'earning':
                    total_earnings += comp_amount
                else:
                    total_deductions += comp_amount
                
                slip_components.append({
                    'component': item.component,
                    'amount': comp_amount
                })

            gross_salary = calculated_basic + total_earnings
            net_salary = gross_salary - total_deductions

            # 4. Create Slip
            slip = PayrollSlip.objects.create(
                payroll_run=run,
                employee=emp,
                working_days=days_in_month,
                present_days=total_present,
                basic_salary=calculated_basic,
                gross_salary=gross_salary,
                total_deductions=total_deductions,
                net_salary=net_salary
            )

            # 5. Create Slip Components
            for sc in slip_components:
                PayrollSlipComponent.objects.create(
                    slip=slip,
                    component=sc['component'],
                    amount=sc['amount']
                )

        run.status = PayrollRun.Status.PROCESSED
        run.save()
        return run

def mark_attendance_bulk(data):
    """
    Ex: data = [{'employee_id': 1, 'date': '2024-01-01', 'status': 'present'}]
    """
    logs = []
    for item in data:
        log, created = AttendanceLog.objects.update_or_create(
            employee_id=item['employee_id'],
            date=item['date'],
            defaults={
                'status': item.get('status', AttendanceLog.Status.PRESENT),
                'check_in': item.get('check_in'),
                'check_out': item.get('check_out'),
                'source': item.get('source', 'manual')
            }
        )
        logs.append(log)
    return logs
