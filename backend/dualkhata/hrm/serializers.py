from rest_framework import serializers
from .models import (
    Department, Designation, Employee, SalaryComponent, 
    EmployeeSalaryStructure, AttendanceLog, LeaveType, 
    LeaveBalance, LeaveRequest, PayrollRun, PayrollSlip, 
    PayrollSlipComponent
)

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ["id", "name", "manager", "is_active", "organization"]
        read_only_fields = ["id", "organization"]

class DesignationSerializer(serializers.ModelSerializer):
    department_name = serializers.ReadOnlyField(source='department.name')
    
    class Meta:
        model = Designation
        fields = ["id", "department", "department_name", "name", "is_active", "organization"]
        read_only_fields = ["id", "organization"]

class EmployeeSalaryStructureSerializer(serializers.ModelSerializer):
    component_name = serializers.ReadOnlyField(source='component.name')
    component_type = serializers.ReadOnlyField(source='component.component_type')

    class Meta:
        model = EmployeeSalaryStructure
        fields = ["id", "component", "component_name", "component_type", "amount"]

class EmployeeSerializer(serializers.ModelSerializer):
    department_name = serializers.ReadOnlyField(source='department.name')
    designation_name = serializers.ReadOnlyField(source='designation.name')

    class Meta:
        model = Employee
        fields = [
            "id", "emp_id", "full_name", "father_name", "cnic", "phone", "email",
            "department", "department_name", "designation", "designation_name",
            "join_date", "employment_type", "salary_type", "basic_salary",
            "bank_account", "bank_name", "is_active", "profile_photo",
            "address", "emergency_contact", "emergency_phone", "organization"
        ]
        read_only_fields = ["id", "emp_id", "organization"]

class SalaryComponentSerializer(serializers.ModelSerializer):
    class Meta:
        model = SalaryComponent
        fields = ["id", "name", "component_type", "is_taxable", "is_fixed", "default_amount", "organization"]
        read_only_fields = ["id", "organization"]

class AttendanceLogSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.full_name')

    class Meta:
        model = AttendanceLog
        fields = [
            "id", "employee", "employee_name", "date", "check_in", 
            "check_out", "status", "work_hours", "overtime_hours", "source"
        ]
        read_only_fields = ["id"]

class LeaveTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeaveType
        fields = ["id", "name", "days_per_year", "is_paid", "carry_forward", "organization"]
        read_only_fields = ["id", "organization"]

class LeaveBalanceSerializer(serializers.ModelSerializer):
    leave_type_name = serializers.ReadOnlyField(source='leave_type.name')

    class Meta:
        model = LeaveBalance
        fields = ["id", "employee", "leave_type", "leave_type_name", "year", "allocated", "used", "remaining"]
        read_only_fields = ["id", "remaining"]

class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.full_name')
    leave_type_name = serializers.ReadOnlyField(source='leave_type.name')

    class Meta:
        model = LeaveRequest
        fields = [
            "id", "employee", "employee_name", "leave_type", "leave_type_name",
            "from_date", "to_date", "days", "reason", "status", "approved_by"
        ]
        read_only_fields = ["id", "status", "approved_by"]

class PayrollRunSerializer(serializers.ModelSerializer):
    class Meta:
        model = PayrollRun
        fields = ["id", "month", "year", "status", "organization"]
        read_only_fields = ["id", "organization"]

class PayrollSlipComponentSerializer(serializers.ModelSerializer):
    component_name = serializers.ReadOnlyField(source='component.name')
    component_type = serializers.ReadOnlyField(source='component.component_type')

    class Meta:
        model = PayrollSlipComponent
        fields = ["id", "component", "component_name", "component_type", "amount"]

class PayrollSlipSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.full_name')
    components = PayrollSlipComponentSerializer(many=True, read_only=True)

    class Meta:
        model = PayrollSlip
        fields = [
            "id", "payroll_run", "employee", "employee_name", "working_days",
            "present_days", "basic_salary", "gross_salary", "total_deductions",
            "net_salary", "components"
        ]
        read_only_fields = ["id"]
