from django.db import transaction
from django.db.models import Sum, Q
from django.utils import timezone
from .models import Account, AccountType, JournalEntry, JournalEntryLine

def initialize_organization_accounts(organization):
    """
    Creates the default chart of accounts for a new organization.
    """
    # 1. Create Account Types if they don't exist
    types = {
        "Asset": True,
        "Liability": False,
        "Equity": False,
        "Income": False,
        "Expense": True
    }
    type_objs = {}
    for name, is_debit in types.items():
        obj, _ = AccountType.objects.get_or_create(name=name, defaults={'is_debit': is_debit})
        type_objs[name] = obj

    # 2. Create Default Accounts
    defaults = [
        ("1000", "Cash", "Asset"),
        ("1010", "Bank", "Asset"),
        ("1100", "Accounts Receivable", "Asset"),
        ("1200", "Inventory", "Asset"),
        ("2000", "Accounts Payable", "Liability"),
        ("3000", "Owner Equity", "Equity"),
        ("4000", "Sales Revenue", "Income"),
        ("5000", "Cost of Goods Sold", "Expense"),
        ("6000", "Operating Expenses", "Expense"),
        ("6100", "Salaries", "Expense"),
    ]

    with transaction.atomic():
        for code, name, type_name in defaults:
            Account.objects.get_or_create(
                organization=organization,
                code=code,
                defaults={
                    'name': name,
                    'account_type': type_objs[type_name],
                    'is_system': True
                }
            )

def update_account_balances(organization):
    """
    Recalculates current_balance for all accounts in an organization based on POSTED journal entries.
    """
    accounts = Account.objects.filter(organization=organization)
    for account in accounts:
        totals = JournalEntryLine.objects.filter(
            journal_entry__organization=organization,
            journal_entry__status=JournalEntry.Status.POSTED,
            account=account
        ).aggregate(
            total_debit=Sum('debit'),
            total_credit=Sum('credit')
        )
        
        debits = totals.get('total_debit') or 0
        credits = totals.get('total_credit') or 0
        
        # Balance calculation depends on account type
        if account.account_type.is_debit:
            account.current_balance = account.opening_balance + debits - credits
        else:
            account.current_balance = account.opening_balance + credits - debits
        
        account.save()

def generate_trial_balance(organization, date=None):
    """
    Returns a list of accounts with their debit/credit balances as of a date.
    """
    if not date:
        date = timezone.now().date()
        
    accounts = Account.objects.filter(organization=organization)
    report = []
    
    for account in accounts:
        totals = JournalEntryLine.objects.filter(
            journal_entry__organization=organization,
            journal_entry__status=JournalEntry.Status.POSTED,
            journal_entry__date__lte=date,
            account=account
        ).aggregate(
            total_debit=Sum('debit'),
            total_credit=Sum('credit')
        )
        
        debits = (totals.get('total_debit') or 0)
        credits = (totals.get('total_credit') or 0)
        
        # For Trial Balance, we usually show net debit or net credit
        net = debits - credits
        report.append({
            "code": account.code,
            "name": account.name,
            "type": account.account_type.name,
            "debit": net if net > 0 else 0,
            "credit": abs(net) if net < 0 else 0
        })
        
    return report

def generate_profit_loss(organization, start_date, end_date):
    """
    Calculates P&L for a period.
    """
    income_accounts = Account.objects.filter(organization=organization, account_type__name="Income")
    expense_accounts = Account.objects.filter(organization=organization, account_type__name="Expense")
    
    def get_period_balance(account_list):
        total = 0
        for acc in account_list:
            res = JournalEntryLine.objects.filter(
                journal_entry__organization=organization,
                journal_entry__status=JournalEntry.Status.POSTED,
                journal_entry__date__range=[start_date, end_date],
                account=acc
            ).aggregate(bal=Sum('credit') - Sum('debit') if not acc.account_type.is_debit else Sum('debit') - Sum('credit'))
            total += res.get('bal') or 0
        return total

    net_income = get_period_balance(income_accounts)
    net_expense = get_period_balance(expense_accounts)
    
    return {
        "income": net_income,
        "expenses": net_expense,
        "net_profit": net_income - net_expense
    }

def post_journal_entry(entry):
    """
    Posts a journal entry and updates balances.
    """
    if entry.status != JournalEntry.Status.DRAFT:
        return False
    
    if entry.total_debit != entry.total_credit:
        raise ValueError("Journal entry does not balance.")

    with transaction.atomic():
        entry.status = JournalEntry.Status.POSTED
        entry.save()
        update_account_balances(entry.organization)
    return True
