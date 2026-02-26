"""Finance app models — Chart of Accounts, Journal Entries, Ledger."""
from __future__ import annotations

from django.db import models

from dualkhata.accounts.models import Organization
from dualkhata.core.models import SoftDeleteModel, TimestampedModel


class AccountType(models.Model):
    """Asset, Liability, Equity, Income, Expense."""
    name = models.CharField(max_length=50)
    is_debit = models.BooleanField(default=True, help_text="True if the account normally has a debit balance")

    class Meta:
        db_table = "finance_account_type"

    def __str__(self) -> str:
        return self.name


class Account(TimestampedModel, SoftDeleteModel):
    """Chart of Accounts entry."""

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="accounts")
    code = models.CharField(max_length=20)
    name = models.CharField(max_length=255)
    account_type = models.ForeignKey(AccountType, on_delete=models.PROTECT, related_name="accounts")
    parent = models.ForeignKey(
        "self", on_delete=models.SET_NULL, null=True, blank=True, related_name="children"
    )
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    is_system = models.BooleanField(default=False, help_text="System accounts cannot be deleted")
    opening_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    current_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)

    class Meta:
        db_table = "finance_account"
        unique_together = [("organization", "code")]
        ordering = ["code"]

    def __str__(self) -> str:
        return f"[{self.code}] {self.name}"


class JournalEntry(TimestampedModel):
    """A double-entry journal entry header."""

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        POSTED = "posted", "Posted"
        VOID = "void", "Void"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="journal_entries")
    entry_number = models.CharField(max_length=50, unique=True, null=True, blank=True)
    date = models.DateField()
    reference = models.CharField(max_length=100, blank=True)
    description = models.TextField()
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT)
    total_debit = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    total_credit = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    created_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="+"
    )

    class Meta:
        db_table = "finance_journal_entry"
        verbose_name_plural = "Journal Entries"

    def __str__(self) -> str:
        return f"{self.entry_number or f'JE-{self.pk}'} | {self.date} | {self.description[:40]}"


class JournalEntryLine(models.Model):
    """A single debit/credit line on a journal entry."""

    journal_entry = models.ForeignKey(JournalEntry, on_delete=models.CASCADE, related_name="lines")
    account = models.ForeignKey(Account, on_delete=models.PROTECT, related_name="lines")
    debit = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    credit = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    description = models.CharField(max_length=255, blank=True)

    class Meta:
        db_table = "finance_journal_entry_line"

    def __str__(self) -> str:
        return f"{self.account} | Dr:{self.debit} Cr:{self.credit}"


class ExpenseCategory(models.Model):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    account = models.ForeignKey(Account, on_delete=models.PROTECT, limit_choices_to={'account_type__name': 'Expense'})
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "finance_expense_category"
        verbose_name_plural = "Expense Categories"


class Expense(TimestampedModel):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    date = models.DateField()
    category = models.ForeignKey(ExpenseCategory, on_delete=models.PROTECT)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    payment_method = models.CharField(max_length=50) # Cash, Bank, etc.
    description = models.TextField(blank=True)
    reference = models.CharField(max_length=100, blank=True)
    attachment = models.FileField(upload_to="expenses/", null=True, blank=True)
    created_by = models.ForeignKey("accounts.User", on_delete=models.SET_NULL, null=True)

    class Meta:
        db_table = "finance_expense"


class BankAccount(TimestampedModel):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    account_number = models.CharField(max_length=50)
    bank_name = models.CharField(max_length=100)
    branch = models.CharField(max_length=100, blank=True)
    linked_account = models.ForeignKey(Account, on_delete=models.PROTECT, limit_choices_to={'account_type__name': 'Asset'})
    opening_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    current_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)

    class Meta:
        db_table = "finance_bank_account"


class BankTransaction(TimestampedModel):
    class Type(models.TextChoices):
        DEPOSIT = "deposit", "Deposit"
        WITHDRAWAL = "withdrawal", "Withdrawal"
        TRANSFER = "transfer", "Transfer"

    bank_account = models.ForeignKey(BankAccount, on_delete=models.CASCADE, related_name="transactions")
    date = models.DateField()
    transaction_type = models.CharField(max_length=15, choices=Type.choices)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    balance = models.DecimalField(max_digits=15, decimal_places=2)
    reference = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    is_reconciled = models.BooleanField(default=False)

    class Meta:
        db_table = "finance_bank_transaction"
