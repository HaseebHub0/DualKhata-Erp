"""Finance admin."""
from django.contrib import admin

from .models import Account, JournalEntry, JournalEntryLine


class JournalEntryLineInline(admin.TabularInline):
    model = JournalEntryLine
    extra = 2
    fields = ["account", "debit", "credit", "description"]


@admin.register(Account)
class AccountAdmin(admin.ModelAdmin):
    list_display = ["code", "name", "account_type", "organization", "is_active"]
    list_filter = ["account_type", "is_active", "organization"]
    search_fields = ["code", "name"]


@admin.register(JournalEntry)
class JournalEntryAdmin(admin.ModelAdmin):
    list_display = ["entry_number", "date", "reference", "organization", "status"]
    list_filter = ["status", "organization"]
    search_fields = ["reference", "description", "entry_number"]
    inlines = [JournalEntryLineInline]
