"""Finance serializers."""
from rest_framework import serializers
from .models import (
    AccountType, Account, JournalEntry, JournalEntryLine,
    ExpenseCategory, Expense, BankAccount, BankTransaction
)


class AccountTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = AccountType
        fields = ["id", "name", "is_debit"]


class AccountSerializer(serializers.ModelSerializer):
    type_name = serializers.ReadOnlyField(source="account_type.name")

    class Meta:
        model = Account
        fields = [
            "id", "code", "name", "account_type", "type_name", 
            "parent", "description", "is_active", "is_system",
            "opening_balance", "current_balance", "organization"
        ]
        read_only_fields = ["id", "current_balance"]


class JournalEntryLineSerializer(serializers.ModelSerializer):
    account_name = serializers.ReadOnlyField(source="account.name")

    class Meta:
        model = JournalEntryLine
        fields = ["id", "account", "account_name", "debit", "credit", "description"]


class JournalEntrySerializer(serializers.ModelSerializer):
    lines = JournalEntryLineSerializer(many=True)

    class Meta:
        model = JournalEntry
        fields = [
            "id", "entry_number", "date", "reference", "description", 
            "status", "total_debit", "total_credit", "lines", 
            "organization", "created_at"
        ]
        read_only_fields = ["id", "entry_number", "total_debit", "total_credit", "created_at"]

    def create(self, validated_data):
        lines_data = validated_data.pop("lines")
        entry = JournalEntry.objects.create(**validated_data)
        for line in lines_data:
            JournalEntryLine.objects.create(journal_entry=entry, **line)
        return entry


class ExpenseCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ExpenseCategory
        fields = ["id", "name", "account", "is_active"]


class ExpenseSerializer(serializers.ModelSerializer):
    category_name = serializers.ReadOnlyField(source="category.name")

    class Meta:
        model = Expense
        fields = [
            "id", "date", "category", "category_name", "amount", 
            "payment_method", "description", "reference", "attachment"
        ]


class BankAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankAccount
        fields = [
            "id", "name", "account_number", "bank_name", "branch", 
            "linked_account", "opening_balance", "current_balance"
        ]
        read_only_fields = ["id", "current_balance"]


class BankTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankTransaction
        fields = [
            "id", "bank_account", "date", "transaction_type", 
            "amount", "balance", "reference", "description", "is_reconciled"
        ]
        read_only_fields = ["id", "balance"]
