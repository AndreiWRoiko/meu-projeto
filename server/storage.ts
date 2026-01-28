import { users, suppliers, costCenters, supplierRules, invoices, invoiceItems } from "@shared/schema";
import { db } from "./db";
import { eq, sql, desc, and, gte, lte } from "drizzle-orm";
import { 
  InsertSupplier, InsertCostCenter, InsertSupplierRule, InsertInvoice, InsertInvoiceItem 
} from "@shared/schema";

export interface IStorage {
  // Suppliers
  getSuppliers(search?: string): Promise<any[]>;
  getSupplier(id: number): Promise<any | undefined>;
  createSupplier(supplier: InsertSupplier): Promise<any>;
  updateSupplier(id: number, supplier: Partial<InsertSupplier>): Promise<any>;

  // Rules
  getSupplierRules(supplierId: number): Promise<any[]>;
  createSupplierRule(rule: InsertSupplierRule): Promise<any>;

  // Cost Centers
  getCostCenters(): Promise<any[]>;
  createCostCenter(cc: InsertCostCenter): Promise<any>;

  // Invoices
  getInvoices(filters?: { status?: string, dateFrom?: string, dateTo?: string }): Promise<any[]>;
  getInvoice(id: number): Promise<any | undefined>;
  createInvoice(invoice: InsertInvoice, items?: InsertInvoiceItem[]): Promise<any>;
  updateInvoice(id: number, updates: Partial<InsertInvoice>, items?: any[]): Promise<any>;
  deleteInvoice(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // === SUPPLIERS ===
  async getSuppliers(search?: string): Promise<any[]> {
    let query = db.select().from(suppliers);
    if (search) {
      query = query.where(sql`lower(${suppliers.name}) LIKE ${`%${search.toLowerCase()}%`}`) as any;
    }
    return await query;
  }

  async getSupplier(id: number): Promise<any | undefined> {
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id));
    if (!supplier) return undefined;

    const rules = await db
      .select({
        id: supplierRules.id,
        percentage: supplierRules.percentage,
        costCenter: costCenters
      })
      .from(supplierRules)
      .leftJoin(costCenters, eq(supplierRules.costCenterId, costCenters.id))
      .where(eq(supplierRules.supplierId, id));

    return { ...supplier, rules };
  }

  async createSupplier(supplier: InsertSupplier): Promise<any> {
    const [newSupplier] = await db.insert(suppliers).values(supplier).returning();
    return newSupplier;
  }

  async updateSupplier(id: number, update: Partial<InsertSupplier>): Promise<any> {
    const [updated] = await db
      .update(suppliers)
      .set(update)
      .where(eq(suppliers.id, id))
      .returning();
    return updated;
  }

  // === RULES ===
  async getSupplierRules(supplierId: number): Promise<any[]> {
    return await db
      .select()
      .from(supplierRules)
      .where(eq(supplierRules.supplierId, supplierId));
  }

  async createSupplierRule(rule: InsertSupplierRule): Promise<any> {
    const [newRule] = await db.insert(supplierRules).values(rule).returning();
    return newRule;
  }

  // === COST CENTERS ===
  async getCostCenters(): Promise<any[]> {
    return await db.select().from(costCenters);
  }

  async createCostCenter(cc: InsertCostCenter): Promise<any> {
    const [newCC] = await db.insert(costCenters).values(cc).returning();
    return newCC;
  }

  // === INVOICES ===
  async getInvoices(filters?: { status?: string, dateFrom?: string, dateTo?: string }): Promise<any[]> {
    let conditions = [];
    
    if (filters?.status) {
      conditions.push(eq(invoices.status, filters.status));
    }
    if (filters?.dateFrom) {
      conditions.push(gte(invoices.issueDate, filters.dateFrom));
    }
    if (filters?.dateTo) {
      conditions.push(lte(invoices.issueDate, filters.dateTo));
    }

    const query = db.select().from(invoices).orderBy(desc(invoices.createdAt));
    
    if (conditions.length > 0) {
      // @ts-ignore
      query.where(and(...conditions));
    }
    
    return await query;
  }

  async getInvoice(id: number): Promise<any | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    if (!invoice) return undefined;

    const items = await db
      .select({
        id: invoiceItems.id,
        amount: invoiceItems.amount,
        percentage: invoiceItems.percentage,
        description: invoiceItems.description,
        costCenter: costCenters
      })
      .from(invoiceItems)
      .leftJoin(costCenters, eq(invoiceItems.costCenterId, costCenters.id))
      .where(eq(invoiceItems.invoiceId, id));

    return { ...invoice, items };
  }

  async createInvoice(invoice: InsertInvoice, items?: InsertInvoiceItem[]): Promise<any> {
    return await db.transaction(async (tx) => {
      const [newInvoice] = await tx.insert(invoices).values(invoice).returning();
      
      if (items && items.length > 0) {
        const itemsWithId = items.map(item => ({
          ...item,
          invoiceId: newInvoice.id
        }));
        await tx.insert(invoiceItems).values(itemsWithId);
      }
      
      return newInvoice;
    });
  }

  async updateInvoice(id: number, updates: Partial<InsertInvoice>, items?: any[]): Promise<any> {
    return await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(invoices)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(invoices.id, id))
        .returning();

      if (items) {
        // Replace all items strategy for simplicity
        await tx.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id));
        if (items.length > 0) {
           const itemsWithId = items.map(item => ({
            ...item,
            invoiceId: id
          }));
          await tx.insert(invoiceItems).values(itemsWithId);
        }
      }

      return updated;
    });
  }

  async deleteInvoice(id: number): Promise<void> {
    await db.transaction(async (tx) => {
      await tx.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id));
      await tx.delete(invoices).where(eq(invoices.id, id));
    });
  }
}

export const storage = new DatabaseStorage();
