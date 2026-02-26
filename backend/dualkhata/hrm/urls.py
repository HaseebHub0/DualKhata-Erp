from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DepartmentViewSet, DesignationViewSet, EmployeeViewSet, 
    SalaryComponentViewSet, AttendanceLogViewSet, LeaveTypeViewSet, 
    LeaveRequestViewSet, PayrollRunViewSet
)

app_name = "hrm"

router = DefaultRouter()
router.register(r"departments", DepartmentViewSet, basename="department")
router.register(r"designations", DesignationViewSet, basename="designation")
router.register(r"employees", EmployeeViewSet, basename="employee")
router.register(r"salary-components", SalaryComponentViewSet, basename="salary-component")
router.register(r"attendance", AttendanceLogViewSet, basename="attendance")
router.register(r"leave-types", LeaveTypeViewSet, basename="leave-type")
router.register(r"leave-requests", LeaveRequestViewSet, basename="leave-request")
router.register(r"payroll", PayrollRunViewSet, basename="payroll")

urlpatterns = [
    path("", include(router.urls)),
]
