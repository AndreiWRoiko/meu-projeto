import { pgTable, text, serial, integer, boolean, timestamp, jsonb, numeric, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

// === TABLE DEFINITIONS ===

// Suppliers (Fornecedores)
export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  cnpj: text("cnpj").unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Cost Centers (Centros de Custo)
export const costCenters = pgTable("cost_centers", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // e.g., "1001"
  name: text("name").notNull(),          // e.g., "Administrativo"
  createdAt: timestamp("created_at").defaultNow(),
});

// Supplier Apportionment Rules (Regras de Rateio)
export const supplierRules = pgTable("supplier_rules", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").notNull().references(() => suppliers.id),
  costCenterId: integer("cost_center_id").notNull().references(() => costCenters.id),
  percentage: numeric("percentage", { precision: 5, scale: 2 }).notNull(), // e.g., 50.00
  createdAt: timestamp("created_at").defaultNow(),
});

// Invoices (Notas Fiscais)
export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  status: text("status").notNull().default("pending_review"), // pending_review, approved, processed
  validationStatus: text("validation_status").notNull().default("ok"), // ok, warning, error
  
  // Extracted Data
  number: text("number"),
  series: text("series"),
  supplierName: text("supplier_name"),
  supplierCnpj: text("supplier_cnpj"),
  issueDate: date("issue_date"),
  dueDate: date("due_date"),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }),
  
  // File info
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  
  // Metadata
  rawText: text("raw_text"), // Extracted raw text from PDF
  validationNotes: text("validation_notes").array(), // Array of validation messages/warnings
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Invoice Items (Itens da Nota / Rateio Calculado)
export const invoiceItems = pgTable("invoice_items", {
  id: serial("id").primaryKey(),
  invoiceId: integer("invoice_id").notNull().references(() => invoices.id),
  costCenterId: integer("cost_center_id").references(() => costCenters.id),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  percentage: numeric("percentage", { precision: 5, scale: 2 }), // Percentage applied
  description: text("description"), // Description for the line item
  createdAt: timestamp("created_at").defaultNow(),
});


// === SCHEMAS ===

export const insertSupplierSchema = createInsertSchema(suppliers).omit({ id: true, createdAt: true });
export const insertCostCenterSchema = createInsertSchema(costCenters).omit({ id: true, createdAt: true });
export const insertSupplierRuleSchema = createInsertSchema(supplierRules).omit({ id: true, createdAt: true });
export const insertInvoiceSchema = createInsertSchema(invoices).omit({ id: true, createdAt: true, updatedAt: true });
export const insertInvoiceItemSchema = createInsertSchema(invoiceItems).omit({ id: true, createdAt: true });


// === EXPLICIT TYPES ===

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;

export type CostCenter = typeof costCenters.$inferSelect;
export type InsertCostCenter = z.infer<typeof insertCostCenterSchema>;

export type SupplierRule = typeof supplierRules.$inferSelect;
export type InsertSupplierRule = z.infer<typeof insertSupplierRuleSchema>;

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;

export type InvoiceItem = typeof invoiceItems.$inferSelect;
export type InsertInvoiceItem = z.infer<typeof insertInvoiceItemSchema>;

// Complex types for responses
export type InvoiceWithItems = Invoice & { items: (InvoiceItem & { costCenter: CostCenter | null })[] };
export type SupplierWithRules = Supplier & { rules: (SupplierRule & { costCenter: CostCenter })[] };


// === API CONTRACT TYPES ===

export type CreateSupplierRequest = InsertSupplier;
export type UpdateSupplierRequest = Partial<InsertSupplier>;

export type CreateCostCenterRequest = InsertCostCenter;
export type UpdateCostCenterRequest = Partial<InsertCostCenter>;

export type CreateRuleRequest = InsertSupplierRule;

// For manual invoice creation/update
export type CreateInvoiceRequest = InsertInvoice & { items?: InsertInvoiceItem[] };
export type UpdateInvoiceRequest = Partial<InsertInvoice> & { items?: InsertInvoiceItem[] };

// File upload response
export interface FileUploadResponse {
  id: string; // Temporarily just string, might need db ID later
  url: string;
  filename: string;
}

// Processing result
export interface ProcessInvoiceResponse {
  invoiceId: number;
  status: 'success' | 'partial' | 'error';
  warnings: string[];
}
