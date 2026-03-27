import { z } from "zod";

export const CustomerSchema = z.object({
  id: z.string(),
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  mobileNumber: z.string().regex(/^\d{10}$/, "Invalid mobile number"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  pincode: z.string().optional(),
  dob: z.string().optional(),
  anniversaryDate: z.string().optional(),
  photo: z.string().optional(), // Base64
});
export type Customer = z.infer<typeof CustomerSchema>;

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string().min(2, "Product name is required"),
  category: z.string().min(1, "Category is required"),
  price: z.number().min(0, "Price must be positive"),
  stock: z.number().min(0, "Stock cannot be negative"),
  barcode: z.string().optional(),
});
export type Product = z.infer<typeof ProductSchema>;

export const InvoiceItemSchema = z.object({
  id: z.string(),
  productId: z.string().optional(),
  name: z.string(),
  quantity: z.number().min(1),
  price: z.number().min(0),
  total: z.number().min(0),
});
export type InvoiceItem = z.infer<typeof InvoiceItemSchema>;

export const InvoiceSchema = z.object({
  id: z.string(),
  invoiceNumber: z.string(),
  date: z.string(),
  customer: CustomerSchema,
  items: z.array(InvoiceItemSchema),
  subtotal: z.number(),
  discount: z.number(),
  gstRate: z.number(),
  gstAmount: z.number(),
  grandTotal: z.number(),
  status: z.enum(["PAID", "UNPAID", "DRAFT"]),
});
export type Invoice = z.infer<typeof InvoiceSchema>;

export const SettingsSchema = z.object({
  shopName: z.string(),
  gstNumber: z.string(),
  address: z.string(),
  theme: z.enum(["light", "dark"]),
  primaryColor: z.string(),
  defaultGstRate: z.number(),
});
export type Settings = z.infer<typeof SettingsSchema>;
