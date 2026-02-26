"""HRM admin."""
from django.contrib import admin

from .models import Department, Employee, PayrollRun, PayrollSlip


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ["name", "organization"]
    list_filter = ["organization"]
    search_fields = ["name"]


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ["emp_id", "full_name", "department", "designation", "basic_salary", "is_active"]
    list_filter = ["is_active", "department", "organization"]
    search_fields = ["emp_id", "full_name", "cnic"]


@admin.register(PayrollRun)
class PayrollRunAdmin(admin.ModelAdmin):
    list_display = ["organization", "month", "year", "status"]
    list_filter = ["status", "year", "month", "organization"]


@admin.register(PayrollSlip)
class PayrollSlipAdmin(admin.ModelAdmin):
    list_display = ["employee", "payroll_run", "net_salary"]
    list_filter = ["payroll_run__organization"]
