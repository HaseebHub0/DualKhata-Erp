"""Finance URLs."""
from rest_framework.routers import DefaultRouter
from .views import (
    AccountTypeViewSet, AccountViewSet, JournalEntryViewSet,
    ExpenseCategoryViewSet, ExpenseViewSet,
    BankAccountViewSet, BankTransactionViewSet,
    FinanceReportViewSet
)

app_name = "finance"
router = DefaultRouter()
router.register("account-types", AccountTypeViewSet, basename="account-type")
router.register("accounts", AccountViewSet, basename="account")
router.register("journal-entries", JournalEntryViewSet, basename="journal-entry")
router.register("reports", FinanceReportViewSet, basename="finance-report")
router.register("expense-categories", ExpenseCategoryViewSet, basename="expense-category")
router.register("expenses", ExpenseViewSet, basename="expense")
router.register("bank-accounts", BankAccountViewSet, basename="bank-account")
router.register("bank-transactions", BankTransactionViewSet, basename="bank-transaction")

urlpatterns = router.urls
