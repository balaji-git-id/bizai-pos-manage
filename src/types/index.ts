// ============================================================
// BizAI — TypeScript Type Definitions
// ============================================================

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: ProductCategory;
  sellingPrice: number;
  costPrice: number;
  stock: number;
  minStock: number;
  supplier: string;
  unit: string;
  avgDailySales: number;
  image?: string;
}

export type ProductCategory =
  | 'Grocery'
  | 'Beverages'
  | 'Snacks'
  | 'Household'
  | 'Personal Care';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface CartItem {
  product: Product;
  quantity: number;
  discount: number;
}

export type PaymentMethod = 'Cash' | 'UPI' | 'Card';

export interface Sale {
  id: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  customerId?: string;
  timestamp: Date;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  totalPurchases: number;
  orderCount: number;
  lastPurchase: Date;
  segment: CustomerSegment;
  createdAt: Date;
}

export type CustomerSegment = 'Regular' | 'VIP' | 'New' | 'Inactive';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
  date: Date;
  paymentMethod: string;
}

export type ExpenseCategory =
  | 'Rent'
  | 'Electricity'
  | 'Salary'
  | 'Transport'
  | 'Supplier'
  | 'Maintenance'
  | 'Other';

export interface Purchase {
  id: string;
  supplier: string;
  items: PurchaseItem[];
  totalAmount: number;
  date: Date;
  status: 'Pending' | 'Confirmed' | 'Received';
  invoiceUrl?: string;
}

export interface PurchaseItem {
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  total: number;
  confidence?: number;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  dataSources?: string[];
  timestamp: Date;
  expandableDetail?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  timestamp: Date;
}

export interface DailySales {
  date: string;
  sales: number;
  orders: number;
  profit: number;
}

export interface BusinessSettings {
  shopName: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  taxRate: number;
  gstNumber: string;
}

export interface UserRole {
  id: string;
  name: string;
  role: 'Owner' | 'Manager' | 'Cashier';
  email: string;
  active: boolean;
}
