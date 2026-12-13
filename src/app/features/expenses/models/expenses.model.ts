import { Expense, Money } from '@core/models';

export const EXPENSE_CATEGORIES = ['Utilities', 'Repairs', 'Supplies', 'Housekeeping', 'Staff', 'Other'] as const;

export interface ExpenseListItem extends Expense {
  propertyName: string;
  dateLabel: string;
  formattedAmount: string;
}

export interface ExpenseMonthlySummary {
  period: string;
  collections: Money;
  expenses: Money;
  net: Money;
}

export interface CreateExpenseValue {
  propertyId: string;
  category: string;
  amount: Money;
  date: string;
  vendor?: string;
  note?: string;
}
