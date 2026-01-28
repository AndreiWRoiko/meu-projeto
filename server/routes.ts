import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertSupplierSchema, insertCostCenterSchema, insertInvoiceSchema, insertInvoiceItemSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // === SUPPLIERS ===
  app.get(api.suppliers.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const suppliers = await storage.getSuppliers(search);
    res.json(suppliers);
  });

  app.get(api.suppliers.get.path, async (req, res) => {
    const supplier = await storage.getSupplier(Number(req.params.id));
    if (!supplier) {
      return res.status(404).json({ message: "Supplier not found" });
    }
    res.json(supplier);
  });

  app.post(api.suppliers.create.path, async (req, res) => {
    try {
      const input = api.suppliers.create.input.parse(req.body);
      const supplier = await storage.createSupplier(input);
      res.status(201).json(supplier);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  app.put(api.suppliers.update.path, async (req, res) => {
    try {
      const input = api.suppliers.update.input.parse(req.body);
      const supplier = await storage.updateSupplier(Number(req.params.id), input);
      if (!supplier) {
         return res.status(404).json({ message: "Supplier not found" });
      }
      res.json(supplier);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  app.post(api.suppliers.addRule.path, async (req, res) => {
    try {
      const input = api.suppliers.addRule.input.parse(req.body);
      const rule = await storage.createSupplierRule({
        ...input,
        supplierId: Number(req.params.id)
      });
      res.status(201).json(rule);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  // === COST CENTERS ===
  app.get(api.costCenters.list.path, async (req, res) => {
    const ccs = await storage.getCostCenters();
    res.json(ccs);
  });

  app.post(api.costCenters.create.path, async (req, res) => {
    try {
      const input = api.costCenters.create.input.parse(req.body);
      const cc = await storage.createCostCenter(input);
      res.status(201).json(cc);
    } catch (err) {
       if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  // === INVOICES ===
  app.get(api.invoices.list.path, async (req, res) => {
    const filters = {
      status: req.query.status as string,
      dateFrom: req.query.dateFrom as string,
      dateTo: req.query.dateTo as string
    };
    const invoices = await storage.getInvoices(filters);
    res.json(invoices);
  });

  app.get(api.invoices.get.path, async (req, res) => {
    const invoice = await storage.getInvoice(Number(req.params.id));
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }
    res.json(invoice);
  });

  app.put(api.invoices.update.path, async (req, res) => {
    try {
      // Custom validation for updates
      const bodySchema = api.invoices.update.input;
      const input = bodySchema.parse(req.body);
      
      const { items, ...invoiceUpdates } = input;
      
      const invoice = await storage.updateInvoice(
        Number(req.params.id), 
        invoiceUpdates, 
        items
      );
      
      if (!invoice) {
         return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      throw err;
    }
  });

  app.delete(api.invoices.delete.path, async (req, res) => {
    await storage.deleteInvoice(Number(req.params.id));
    res.status(204).send();
  });

  app.post(api.invoices.upload.path, async (req, res) => {
    try {
      // In a real app, use multer to handle file uploads.
      // For now, we'll simulate a successful upload.
      const invoice = await storage.createInvoice({
        status: "pending_review",
        validationStatus: "ok",
        fileName: "uploaded_invoice.pdf",
        fileUrl: "http://example.com/uploaded_invoice.pdf",
        number: "TEMP-" + Date.now(),
      });
      res.status(201).json({ message: "Invoice uploaded successfully", invoiceId: invoice.id });
    } catch (err) {
      res.status(400).json({ message: "Failed to upload invoice" });
    }
  });

  // Seed Data Endpoint (For development)
  app.post("/api/seed", async (req, res) => {
    // Check if data exists
    const existingSuppliers = await storage.getSuppliers();
    if (existingSuppliers.length > 0) {
      return res.json({ message: "Data already seeded" });
    }

    // 1. Create Cost Centers
    const ccAdm = await storage.createCostCenter({ code: "1001", name: "Administrativo" });
    const ccCom = await storage.createCostCenter({ code: "2001", name: "Comercial" });
    const ccIT = await storage.createCostCenter({ code: "3001", name: "TI" });

    // 2. Create Suppliers & Rules
    const supp1 = await storage.createSupplier({ name: "Tech Solutions Ltda", cnpj: "12345678000199" });
    await storage.createSupplierRule({ supplierId: supp1.id, costCenterId: ccIT.id, percentage: "100.00" });

    const supp2 = await storage.createSupplier({ name: "Serviços Gerais SA", cnpj: "98765432000100" });
    await storage.createSupplierRule({ supplierId: supp2.id, costCenterId: ccAdm.id, percentage: "50.00" });
    await storage.createSupplierRule({ supplierId: supp2.id, costCenterId: ccCom.id, percentage: "50.00" });

    // 3. Create Sample Invoices
    await storage.createInvoice({
      status: "pending_review",
      validationStatus: "ok",
      number: "NF-001",
      series: "1",
      supplierName: "Tech Solutions Ltda",
      supplierCnpj: "12345678000199",
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +7 days
      totalAmount: "1500.00",
      fileName: "invoice_001.pdf",
      fileUrl: "http://example.com/invoice_001.pdf",
      rawText: "SERVIÇOS DE HARDWARE...",
    }, [
      { amount: "1500.00", percentage: "100.00", costCenterId: ccIT.id, description: "Rateio Automático" }
    ]);

    await storage.createInvoice({
      status: "pending_review",
      validationStatus: "warning",
      validationNotes: ["Vencimento próximo (3 dias)"],
      number: "NF-002",
      series: "1",
      supplierName: "Serviços Gerais SA",
      supplierCnpj: "98765432000100",
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +3 days (WARNING)
      totalAmount: "2000.00",
      fileName: "invoice_002.pdf",
      fileUrl: "http://example.com/invoice_002.pdf",
      rawText: "LIMPEZA E CONSERVAÇÃO...",
    }, [
       { amount: "1000.00", percentage: "50.00", costCenterId: ccAdm.id, description: "Rateio Automático" },
       { amount: "1000.00", percentage: "50.00", costCenterId: ccCom.id, description: "Rateio Automático" }
    ]);

    res.json({ message: "Seeded successfully" });
  });

  return httpServer;
}
