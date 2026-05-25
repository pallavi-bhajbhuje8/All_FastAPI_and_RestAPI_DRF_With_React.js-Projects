from django.contrib import admin
from .models import Plan, Subscription, Invoice

@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):
    list_display = ['name', 'plan_type', 'price_monthly', 'price_yearly', 'is_active']
    search_fields = ['name']
    list_filter = ['plan_type', 'is_active', 'created_at']

@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ['organization', 'plan', 'status', 'billing_cycle', 'created_at']
    search_fields = ['organization__name']
    list_filter = ['status', 'billing_cycle', 'created_at']

@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ['invoice_number', 'subscription', 'amount', 'status', 'created_at']
    search_fields = ['invoice_number', 'subscription__organization__name']
    list_filter = ['status', 'created_at']
