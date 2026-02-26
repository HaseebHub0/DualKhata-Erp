from __future__ import annotations
import re
from django.db import models
from django.core.exceptions import ValidationError
from dualkhata.accounts.models import Organization
from dualkhata.core.models import SoftDeleteModel, TimestampedModel

def validate_cnic(value):
    """XXXXX-XXXXXXX-X format validation"""
    if not re.match(r'^\d{5}-\d{7}-\d{1}$', value):
        raise ValidationError("CNIC must be in XXXXX-XXXXXXX-X format.")

class Department(TimestampedModel):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="departments")
    name = models.CharField(max_length=100)
    manager = models.ForeignKey(
        "Employee", on_delete=models.SET_NULL, null=True, blank=True, related_name="managed_departments"
    )
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "hrm_department"
        unique_together = [("organization", "name")]

    def __str__(self) -> str:
        return self.name

class Designation(TimestampedModel):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name="designations")
    name = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "hrm_designation"
        unique_together = [("organization", "department", "name")]

    def __str__(self) -> str:
        return f"{self.name} ({self.department.name})"

class Employee(TimestampedModel, SoftDeleteModel):
    class Type(models.TextChoices):
        PERMANENT = "permanent", "Permanent"
        CONTRACT = "contract", "Contract"
        PART_TIME = "part_time", "Part-time"

    class SalaryType(models.TextChoices):
        MONTHLY = "monthly", "Monthly"
        HOURLY = "hourly", "Hourly"
        DAILY = "daily", "Daily"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="employees")
    user = models.OneToOneField(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="employee_profile"
    )
    emp_id = models.CharField(max_length=20, unique=True, editable=False)
    full_name = models.CharField(max_length=255)
    father_name = models.CharField(max_length=255, blank=True)
    cnic = models.CharField("CNIC", max_length=15, unique=True, validators=[validate_cnic])
    phone = models.CharField(max_length=20)
    email = models.EmailField()
    
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name="employees")
    designation = models.ForeignKey(Designation, on_delete=models.PROTECT, related_name="employees")
    join_date = models.DateField()
    employment_type = models.CharField(max_length=20, choices=Type.choices, default=Type.PERMANENT)
    salary_type = models.CharField(max_length=20, choices=SalaryType.choices, default=SalaryType.MONTHLY)
    
    basic_salary = models.DecimalField(max_digits=12, decimal_places=2)
    bank_account = models.CharField(max_length=50, blank=True)
    bank_name = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    profile_photo = models.ImageField(upload_to="employees/photos/", null=True, blank=True)
    
    address = models.TextField(blank=True)
    emergency_contact = models.CharField(max_length=100, blank=True)
    emergency_phone = models.CharField(max_length=20, blank=True)

    class Meta:
        db_table = "hrm_employee"
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.emp_id:
            last_emp = Employee.objects.all().order_by('id').last()
            if not last_emp:
                self.emp_id = 'EMP-001'
            else:
                last_id = int(last_emp.emp_id.split('-')[1])
                self.emp_id = f'EMP-{str(last_id + 1).zfill(3)}'
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.full_name} ({self.emp_id})"

class SalaryComponent(models.Model):
    class Type(models.TextChoices):
        EARNING = "earning", "Earning"
        DEDUCTION = "deduction", "Deduction"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    component_type = models.CharField(max_length=10, choices=Type.choices)
    is_taxable = models.BooleanField(default=True)
    is_fixed = models.BooleanField(default=True)
    default_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    class Meta:
        db_table = "hrm_salary_component"

class EmployeeSalaryStructure(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name="salary_structure")
    component = models.ForeignKey(SalaryComponent, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = "hrm_employee_salary_structure"
        unique_together = [("employee", "component")]

class AttendanceLog(TimestampedModel):
    class Status(models.TextChoices):
        PRESENT = "present", "Present"
        ABSENT = "absent", "Absent"
        LATE = "late", "Late"
        HALF_DAY = "half_day", "Half Day"
        LEAVE = "leave", "Leave"
        HOLIDAY = "holiday", "Holiday"

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name="attendance")
    date = models.DateField()
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.PRESENT)
    work_hours = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    overtime_hours = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    source = models.CharField(max_length=50, default="manual")

    class Meta:
        db_table = "hrm_attendance_log"
        unique_together = [("employee", "date")]

class LeaveType(models.Model):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    name = models.CharField(max_length=50)
    days_per_year = models.PositiveIntegerField()
    is_paid = models.BooleanField(default=True)
    carry_forward = models.BooleanField(default=False)

    class Meta:
        db_table = "hrm_leave_type"

class LeaveBalance(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name="leave_balances")
    leave_type = models.ForeignKey(LeaveType, on_delete=models.CASCADE)
    year = models.PositiveIntegerField()
    allocated = models.PositiveIntegerField()
    used = models.PositiveIntegerField(default=0)
    
    @property
    def remaining(self):
        return self.allocated - self.used

    class Meta:
        db_table = "hrm_leave_balance"
        unique_together = [("employee", "leave_type", "year")]

class LeaveRequest(TimestampedModel):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name="leave_requests")
    leave_type = models.ForeignKey(LeaveType, on_delete=models.CASCADE)
    from_date = models.DateField()
    to_date = models.DateField()
    days = models.DecimalField(max_digits=4, decimal_places=1)
    reason = models.TextField()
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.PENDING)
    approved_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="+"
    )

    class Meta:
        db_table = "hrm_leave_request"

class PayrollRun(TimestampedModel):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        PROCESSED = "processed", "Processed"
        PAID = "paid", "Paid"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    month = models.PositiveSmallIntegerField()
    year = models.PositiveIntegerField()
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.DRAFT)

    class Meta:
        db_table = "hrm_payroll_run"
        unique_together = [("organization", "month", "year")]

class PayrollSlip(TimestampedModel):
    payroll_run = models.ForeignKey(PayrollRun, on_delete=models.CASCADE, related_name="slips")
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE)
    working_days = models.PositiveSmallIntegerField()
    present_days = models.DecimalField(max_digits=4, decimal_places=1)
    basic_salary = models.DecimalField(max_digits=12, decimal_places=2)
    gross_salary = models.DecimalField(max_digits=12, decimal_places=2)
    total_deductions = models.DecimalField(max_digits=12, decimal_places=2)
    net_salary = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = "hrm_payroll_slip"
        unique_together = [("payroll_run", "employee")]

class PayrollSlipComponent(models.Model):
    slip = models.ForeignKey(PayrollSlip, on_delete=models.CASCADE, related_name="components")
    component = models.ForeignKey(SalaryComponent, on_delete=models.PROTECT)
    amount = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = "hrm_payroll_slip_component"
