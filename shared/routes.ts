import { z } from 'zod';
import { 
  insertSupplierSchema, 
  insertCostCenterSchema, 
  insertSupplierRuleSchema, 
  insertInvoiceSchema,
  suppliers,
  costCenters,
  supplierRules,
  invoices,
  invoiceItems
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  suppliers: {
    list: {
      method: 'GET' as const,
      path: '/api/suppliers',
      input: z.object({
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof suppliers.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/suppliers/:id',
      responses: {
        200: z.custom<typeof suppliers.$inferSelect & { rules: any[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/suppliers',
      input: insertSupplierSchema,
      responses: {
        201: z.custom<typeof suppliers.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/suppliers/:id',
      input: insertSupplierSchema.partial(),
      responses: {
        200: z.custom<typeof suppliers.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    // Rules management
    addRule: {
      method: 'POST' as const,
      path: '/api/suppliers/:id/rules',
      input: insertSupplierRuleSchema.omit({ supplierId: true }),
      responses: {
        201: z.custom<typeof supplierRules.$inferSelect>(),
      },
    }
  },

  costCenters: {
    list: {
      method: 'GET' as const,
      path: '/api/cost-centers',
      responses: {
        200: z.array(z.custom<typeof costCenters.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/cost-centers',
      input: insertCostCenterSchema,
      responses: {
        201: z.custom<typeof costCenters.$inferSelect>(),
      },
    }
  },

  invoices: {
    list: {
      method: 'GET' as const,
      path: '/api/invoices',
      input: z.object({
        status: z.string().optional(),
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof invoices.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/invoices/:id',
      responses: {
        200: z.custom<typeof invoices.$inferSelect & { items: any[] }>(),
        404: errorSchemas.notFound,
      },
    },
    upload: {
      method: 'POST' as const,
      path: '/api/invoices/upload',
      // Multipart form data - not strictly typed here but handled in route
      responses: {
        201: z.object({
          message: z.string(),
          invoiceId: z.number(),
        }),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/invoices/:id',
      input: insertInvoiceSchema.partial().extend({
        items: z.array(z.object({
          costCenterId: z.number().optional(),
          amount: z.number(),
          description: z.string().optional(),
        })).optional()
      }),
      responses: {
        200: z.custom<typeof invoices.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/invoices/:id',
      responses: {
        204: z.void(),
      }
    },
    export: {
      method: 'GET' as const,
      path: '/api/invoices/export',
      input: z.object({
        ids: z.string().optional(), // Comma separated IDs
      }).optional(),
      // Returns a file stream
      responses: {
        200: z.any(),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
