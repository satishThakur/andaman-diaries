import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const expenses = sqliteTable("expenses", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  amount: integer("amount").notNull(),
  description: text("description").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const expenseAudit = sqliteTable("expense_audit", {
  id: integer("id").primaryKey({autoIncrement:true}),
  expenseId: text("expense_id").notNull(),
  action: text("action").notNull(),
  changedAt: integer("changed_at").notNull(),
  beforeJson: text("before_json"),
  afterJson: text("after_json"),
});

export const settlementPayments = sqliteTable("settlement_payments", {
  id: text("id").primaryKey(),
  from: text("from_family").notNull(),
  to: text("to_family").notNull(),
  amount: integer("amount").notNull(),
  paidAt: integer("paid_at").notNull(),
});
