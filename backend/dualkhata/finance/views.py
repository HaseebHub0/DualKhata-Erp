from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import (
    AccountType, Account, JournalEntry, 
    ExpenseCategory, Expense, BankAccount, BankTransaction
)
from .serializers import (
    AccountTypeSerializer, AccountSerializer, JournalEntrySerializer,
    ExpenseCategorySerializer, ExpenseSerializer,
    BankAccountSerializer, BankTransactionSerializer
)


class AccountTypeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AccountType.objects.all()
    serializer_class = AccountTypeSerializer
    permission_classes = [permissions.IsAuthenticated]


class AccountViewSet(viewsets.ModelViewSet):
    serializer_class = AccountSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Account.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


from .services import (
    post_journal_entry, generate_trial_balance, 
    generate_profit_loss, update_account_balances
)


class JournalEntryViewSet(viewsets.ModelViewSet):
    serializer_class = JournalEntrySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return JournalEntry.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(
            organization=self.request.user.organization,
            created_by=self.request.user,
        )

    @action(detail=True, methods=["POST"])
    def post_entry(self, request, pk=None):
        entry = self.get_object()
        try:
            if post_journal_entry(entry):
                return Response({"status": "Journal entry posted"})
            return Response({"error": "Failed to post entry"}, status=status.HTTP_400_BAD_REQUEST)
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class FinanceReportViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=["GET"])
    def trial_balance(self, request):
        date = request.query_params.get("date")
        organization = request.user.organization
        report = generate_trial_balance(organization, date)
        return Response(report)

    @action(detail=False, methods=["GET"])
    def profit_loss(self, request):
        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")
        if not start_date or not end_date:
            return Response({"error": "start_date and end_date are required"}, status=400)
        
        organization = request.user.organization
        report = generate_profit_loss(organization, start_date, end_date)
        return Response(report)

    @action(detail=False, methods=["POST"])
    def refresh_balances(self, request):
        update_account_balances(request.user.organization)
        return Response({"status": "Balances refreshed"})


class ExpenseCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseCategorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ExpenseCategory.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Expense.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(
            organization=self.request.user.organization,
            created_by=self.request.user
        )


class BankAccountViewSet(viewsets.ModelViewSet):
    serializer_class = BankAccountSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return BankAccount.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class BankTransactionViewSet(viewsets.ModelViewSet):
    serializer_class = BankTransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return BankTransaction.objects.filter(bank_account__organization=self.request.user.organization)
