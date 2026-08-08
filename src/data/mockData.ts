// ============================================================
// BizAI — Mock Data
// ============================================================

import {
  Product,
  Customer,
  Expense,
  Sale,
  DailySales,
  Purchase,
  Notification,
  BusinessSettings,
  UserRole,
} from '../types';

// ─── Products (20+) ─────────────────────────────────────────
export const mockProducts: Product[] = [
  {
    id: 'p1', name: 'Tata Oil 1L', sku: 'OIL001', barcode: '8901234560001',
    category: 'Grocery', sellingPrice: 150, costPrice: 120, stock: 8,
    minStock: 10, supplier: 'Tata Consumer', unit: 'bottle', avgDailySales: 6,
  },
  {
    id: 'p2', name: 'India Gate Rice 5kg', sku: 'RICE001', barcode: '8901234560002',
    category: 'Grocery', sellingPrice: 550, costPrice: 480, stock: 4,
    minStock: 8, supplier: 'KRBL Ltd', unit: 'bag', avgDailySales: 1.9,
  },
  {
    id: 'p3', name: 'Parle-G Biscuits', sku: 'BIS001', barcode: '8901234560003',
    category: 'Snacks', sellingPrice: 60, costPrice: 45, stock: 25,
    minStock: 15, supplier: 'Parle Products', unit: 'pack', avgDailySales: 8,
  },
  {
    id: 'p4', name: 'Amul Butter 500g', sku: 'BUT001', barcode: '8901234560004',
    category: 'Grocery', sellingPrice: 280, costPrice: 245, stock: 12,
    minStock: 5, supplier: 'Amul', unit: 'pack', avgDailySales: 2,
  },
  {
    id: 'p5', name: 'Surf Excel 1kg', sku: 'DET001', barcode: '8901234560005',
    category: 'Household', sellingPrice: 199, costPrice: 165, stock: 15,
    minStock: 8, supplier: 'Hindustan Unilever', unit: 'pack', avgDailySales: 3,
  },
  {
    id: 'p6', name: 'Colgate MaxFresh 200g', sku: 'COL001', barcode: '8901234560006',
    category: 'Personal Care', sellingPrice: 120, costPrice: 95, stock: 20,
    minStock: 10, supplier: 'Colgate-Palmolive', unit: 'tube', avgDailySales: 2.5,
  },
  {
    id: 'p7', name: 'Coca-Cola 750ml', sku: 'COK001', barcode: '8901234560007',
    category: 'Beverages', sellingPrice: 40, costPrice: 32, stock: 45,
    minStock: 20, supplier: 'Coca-Cola India', unit: 'bottle', avgDailySales: 12,
  },
  {
    id: 'p8', name: 'Tata Tea Gold 500g', sku: 'TEA001', barcode: '8901234560008',
    category: 'Beverages', sellingPrice: 310, costPrice: 265, stock: 18,
    minStock: 8, supplier: 'Tata Consumer', unit: 'pack', avgDailySales: 2,
  },
  {
    id: 'p9', name: 'Maggi 2-Min Noodles (Pack of 4)', sku: 'MAG001', barcode: '8901234560009',
    category: 'Snacks', sellingPrice: 56, costPrice: 44, stock: 30,
    minStock: 15, supplier: 'Nestlé India', unit: 'pack', avgDailySales: 7,
  },
  {
    id: 'p10', name: 'Aashirvaad Atta 10kg', sku: 'ATT001', barcode: '8901234560010',
    category: 'Grocery', sellingPrice: 480, costPrice: 420, stock: 6,
    minStock: 5, supplier: 'ITC Limited', unit: 'bag', avgDailySales: 1.2,
  },
  {
    id: 'p11', name: 'Dettol Soap 125g', sku: 'DET002', barcode: '8901234560011',
    category: 'Personal Care', sellingPrice: 55, costPrice: 42, stock: 35,
    minStock: 15, supplier: 'Reckitt', unit: 'bar', avgDailySales: 4,
  },
  {
    id: 'p12', name: 'Vim Bar 300g', sku: 'VIM001', barcode: '8901234560012',
    category: 'Household', sellingPrice: 30, costPrice: 22, stock: 40,
    minStock: 15, supplier: 'Hindustan Unilever', unit: 'bar', avgDailySales: 5,
  },
  {
    id: 'p13', name: 'Lays Classic Salted 52g', sku: 'LAY001', barcode: '8901234560013',
    category: 'Snacks', sellingPrice: 20, costPrice: 15, stock: 50,
    minStock: 20, supplier: 'PepsiCo India', unit: 'pack', avgDailySales: 10,
  },
  {
    id: 'p14', name: 'Britannia Bread', sku: 'BRD001', barcode: '8901234560014',
    category: 'Grocery', sellingPrice: 45, costPrice: 35, stock: 10,
    minStock: 8, supplier: 'Britannia', unit: 'loaf', avgDailySales: 5,
  },
  {
    id: 'p15', name: 'Nescafe Classic 50g', sku: 'COF001', barcode: '8901234560015',
    category: 'Beverages', sellingPrice: 165, costPrice: 135, stock: 14,
    minStock: 6, supplier: 'Nestlé India', unit: 'jar', avgDailySales: 1.5,
  },
  {
    id: 'p16', name: 'Dove Shampoo 340ml', sku: 'SHA001', barcode: '8901234560016',
    category: 'Personal Care', sellingPrice: 299, costPrice: 245, stock: 8,
    minStock: 5, supplier: 'Hindustan Unilever', unit: 'bottle', avgDailySales: 1,
  },
  {
    id: 'p17', name: 'Sugar 1kg', sku: 'SUG001', barcode: '8901234560017',
    category: 'Grocery', sellingPrice: 48, costPrice: 40, stock: 22,
    minStock: 10, supplier: 'Local Supplier', unit: 'bag', avgDailySales: 4,
  },
  {
    id: 'p18', name: 'Harpic Toilet Cleaner 1L', sku: 'HAR001', barcode: '8901234560018',
    category: 'Household', sellingPrice: 110, costPrice: 88, stock: 12,
    minStock: 6, supplier: 'Reckitt', unit: 'bottle', avgDailySales: 1.5,
  },
  {
    id: 'p19', name: 'Thums Up 2L', sku: 'THU001', barcode: '8901234560019',
    category: 'Beverages', sellingPrice: 90, costPrice: 72, stock: 20,
    minStock: 10, supplier: 'Coca-Cola India', unit: 'bottle', avgDailySales: 4,
  },
  {
    id: 'p20', name: 'Kurkure Masala Munch 90g', sku: 'KUR001', barcode: '8901234560020',
    category: 'Snacks', sellingPrice: 20, costPrice: 15, stock: 40,
    minStock: 20, supplier: 'PepsiCo India', unit: 'pack', avgDailySales: 8,
  },
  {
    id: 'p21', name: 'Amul Milk 500ml', sku: 'MLK001', barcode: '8901234560021',
    category: 'Grocery', sellingPrice: 30, costPrice: 26, stock: 0,
    minStock: 20, supplier: 'Amul', unit: 'pack', avgDailySales: 15,
  },
  {
    id: 'p22', name: 'Head & Shoulders 340ml', sku: 'H&S001', barcode: '8901234560022',
    category: 'Personal Care', sellingPrice: 340, costPrice: 280, stock: 5,
    minStock: 4, supplier: 'P&G India', unit: 'bottle', avgDailySales: 0.8,
  },
];

// ─── Customers ──────────────────────────────────────────────
export const mockCustomers: Customer[] = [
  { id: 'c1', name: 'Rajesh Kumar', phone: '9876543210', totalPurchases: 45200, orderCount: 78, lastPurchase: new Date('2026-08-08'), segment: 'VIP', createdAt: new Date('2025-01-15') },
  { id: 'c2', name: 'Priya Sharma', phone: '9876543211', totalPurchases: 28500, orderCount: 52, lastPurchase: new Date('2026-08-07'), segment: 'Regular', createdAt: new Date('2025-03-20') },
  { id: 'c3', name: 'Amit Patel', phone: '9876543212', totalPurchases: 62800, orderCount: 95, lastPurchase: new Date('2026-08-08'), segment: 'VIP', createdAt: new Date('2024-11-10') },
  { id: 'c4', name: 'Sunita Devi', phone: '9876543213', totalPurchases: 15300, orderCount: 34, lastPurchase: new Date('2026-08-06'), segment: 'Regular', createdAt: new Date('2025-06-05') },
  { id: 'c5', name: 'Mohammed Farooq', phone: '9876543214', totalPurchases: 8200, orderCount: 18, lastPurchase: new Date('2026-07-28'), segment: 'Inactive', createdAt: new Date('2025-02-14') },
  { id: 'c6', name: 'Lakshmi Narayanan', phone: '9876543215', totalPurchases: 31600, orderCount: 61, lastPurchase: new Date('2026-08-08'), segment: 'VIP', createdAt: new Date('2025-01-20') },
  { id: 'c7', name: 'Deepak Verma', phone: '9876543216', totalPurchases: 4500, orderCount: 10, lastPurchase: new Date('2026-08-05'), segment: 'New', createdAt: new Date('2026-07-20') },
  { id: 'c8', name: 'Anita Gupta', phone: '9876543217', totalPurchases: 19800, orderCount: 42, lastPurchase: new Date('2026-08-07'), segment: 'Regular', createdAt: new Date('2025-04-12') },
  { id: 'c9', name: 'Vikram Singh', phone: '9876543218', totalPurchases: 2200, orderCount: 5, lastPurchase: new Date('2026-08-03'), segment: 'New', createdAt: new Date('2026-07-28') },
  { id: 'c10', name: 'Kavitha Reddy', phone: '9876543219', totalPurchases: 6800, orderCount: 14, lastPurchase: new Date('2026-06-15'), segment: 'Inactive', createdAt: new Date('2025-05-10') },
];

// ─── Sales History (last 30 days) ───────────────────────────
function generateDailySales(): DailySales[] {
  const data: DailySales[] = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    const baseSales = isWeekend ? 22000 : 17000;
    const sales = baseSales + Math.floor(Math.random() * 6000) - 2000;
    const orders = Math.floor(sales / 420) + Math.floor(Math.random() * 10);
    const profit = Math.floor(sales * (0.26 + Math.random() * 0.08));
    data.push({
      date: d.toISOString().split('T')[0],
      sales,
      orders,
      profit,
    });
  }
  return data;
}

export const mockDailySales: DailySales[] = generateDailySales();

// ─── Recent Sales Transactions ──────────────────────────────
export const mockSalesHistory: Sale[] = [
  {
    id: 's1', timestamp: new Date('2026-08-08T09:15:00'),
    items: [
      { productId: 'p1', productName: 'Tata Oil 1L', quantity: 2, unitPrice: 150, total: 300 },
      { productId: 'p3', productName: 'Parle-G Biscuits', quantity: 3, unitPrice: 60, total: 180 },
    ],
    subtotal: 480, discount: 0, total: 480, paymentMethod: 'Cash',
    customerId: 'c1',
  },
  {
    id: 's2', timestamp: new Date('2026-08-08T10:30:00'),
    items: [
      { productId: 'p2', productName: 'India Gate Rice 5kg', quantity: 1, unitPrice: 550, total: 550 },
      { productId: 'p17', productName: 'Sugar 1kg', quantity: 2, unitPrice: 48, total: 96 },
      { productId: 'p7', productName: 'Coca-Cola 750ml', quantity: 4, unitPrice: 40, total: 160 },
    ],
    subtotal: 806, discount: 20, total: 786, paymentMethod: 'UPI',
    customerId: 'c3',
  },
  {
    id: 's3', timestamp: new Date('2026-08-08T11:45:00'),
    items: [
      { productId: 'p5', productName: 'Surf Excel 1kg', quantity: 1, unitPrice: 199, total: 199 },
      { productId: 'p11', productName: 'Dettol Soap 125g', quantity: 2, unitPrice: 55, total: 110 },
    ],
    subtotal: 309, discount: 0, total: 309, paymentMethod: 'Card',
  },
  {
    id: 's4', timestamp: new Date('2026-08-08T13:20:00'),
    items: [
      { productId: 'p9', productName: 'Maggi 2-Min Noodles (Pack of 4)', quantity: 3, unitPrice: 56, total: 168 },
      { productId: 'p13', productName: 'Lays Classic Salted 52g', quantity: 5, unitPrice: 20, total: 100 },
      { productId: 'p19', productName: 'Thums Up 2L', quantity: 2, unitPrice: 90, total: 180 },
    ],
    subtotal: 448, discount: 30, total: 418, paymentMethod: 'Cash',
    customerId: 'c2',
  },
];

// ─── Expenses ───────────────────────────────────────────────
export const mockExpenses: Expense[] = [
  { id: 'e1', category: 'Rent', amount: 15000, description: 'Monthly shop rent', date: new Date('2026-08-01'), paymentMethod: 'Bank Transfer' },
  { id: 'e2', category: 'Electricity', amount: 3200, description: 'Electricity bill - July', date: new Date('2026-08-03'), paymentMethod: 'UPI' },
  { id: 'e3', category: 'Salary', amount: 12000, description: 'Assistant salary', date: new Date('2026-08-01'), paymentMethod: 'Cash' },
  { id: 'e4', category: 'Salary', amount: 8000, description: 'Helper salary', date: new Date('2026-08-01'), paymentMethod: 'Cash' },
  { id: 'e5', category: 'Transport', amount: 1500, description: 'Stock delivery charges', date: new Date('2026-08-05'), paymentMethod: 'Cash' },
  { id: 'e6', category: 'Maintenance', amount: 2500, description: 'AC repair', date: new Date('2026-08-04'), paymentMethod: 'UPI' },
  { id: 'e7', category: 'Supplier', amount: 45000, description: 'Grocery wholesale purchase', date: new Date('2026-07-28'), paymentMethod: 'Bank Transfer' },
  { id: 'e8', category: 'Other', amount: 800, description: 'Packaging bags', date: new Date('2026-08-06'), paymentMethod: 'Cash' },
  { id: 'e9', category: 'Rent', amount: 15000, description: 'Monthly shop rent', date: new Date('2026-07-01'), paymentMethod: 'Bank Transfer' },
  { id: 'e10', category: 'Electricity', amount: 2800, description: 'Electricity bill - June', date: new Date('2026-07-05'), paymentMethod: 'UPI' },
  { id: 'e11', category: 'Salary', amount: 12000, description: 'Assistant salary', date: new Date('2026-07-01'), paymentMethod: 'Cash' },
  { id: 'e12', category: 'Salary', amount: 8000, description: 'Helper salary', date: new Date('2026-07-01'), paymentMethod: 'Cash' },
  { id: 'e13', category: 'Transport', amount: 1200, description: 'Stock delivery charges', date: new Date('2026-07-10'), paymentMethod: 'Cash' },
  { id: 'e14', category: 'Supplier', amount: 38000, description: 'Beverages wholesale', date: new Date('2026-07-15'), paymentMethod: 'Bank Transfer' },
];

// ─── Purchases ──────────────────────────────────────────────
export const mockPurchases: Purchase[] = [
  {
    id: 'pu1', supplier: 'Tata Consumer', totalAmount: 24000,
    date: new Date('2026-08-02'), status: 'Received',
    items: [
      { productId: 'p1', productName: 'Tata Oil 1L', quantity: 100, unitCost: 120, total: 12000 },
      { productId: 'p8', productName: 'Tata Tea Gold 500g', quantity: 40, unitCost: 265, total: 10600 },
    ],
  },
  {
    id: 'pu2', supplier: 'Hindustan Unilever', totalAmount: 15800,
    date: new Date('2026-08-05'), status: 'Received',
    items: [
      { productId: 'p5', productName: 'Surf Excel 1kg', quantity: 50, unitCost: 165, total: 8250 },
      { productId: 'p12', productName: 'Vim Bar 300g', quantity: 100, unitCost: 22, total: 2200 },
      { productId: 'p16', productName: 'Dove Shampoo 340ml', quantity: 20, unitCost: 245, total: 4900 },
    ],
  },
  {
    id: 'pu3', supplier: 'PepsiCo India', totalAmount: 6500,
    date: new Date('2026-08-07'), status: 'Pending',
    items: [
      { productId: 'p13', productName: 'Lays Classic Salted 52g', quantity: 200, unitCost: 15, total: 3000 },
      { productId: 'p20', productName: 'Kurkure Masala Munch 90g', quantity: 200, unitCost: 15, total: 3000 },
    ],
  },
];

// ─── Notifications ──────────────────────────────────────────
export const mockNotifications: Notification[] = [
  { id: 'n1', title: 'Low Stock Alert', message: 'Tata Oil 1L is running low (8 units remaining)', type: 'warning', read: false, timestamp: new Date('2026-08-08T14:00:00') },
  { id: 'n2', title: 'Low Stock Alert', message: 'India Gate Rice 5kg stock critically low (4 units)', type: 'error', read: false, timestamp: new Date('2026-08-08T13:30:00') },
  { id: 'n3', title: 'Out of Stock', message: 'Amul Milk 500ml is out of stock', type: 'error', read: false, timestamp: new Date('2026-08-08T12:00:00') },
  { id: 'n4', title: 'Sale Completed', message: 'Order #S004 — ₹418 via Cash', type: 'success', read: true, timestamp: new Date('2026-08-08T13:20:00') },
  { id: 'n5', title: 'Purchase Received', message: 'Order from Tata Consumer received — ₹24,000', type: 'info', read: true, timestamp: new Date('2026-08-02T10:00:00') },
];

// ─── Business Settings ──────────────────────────────────────
export const mockSettings: BusinessSettings = {
  shopName: 'Sharma General Store',
  address: '42, MG Road, Near Bus Stand, Jaipur, Rajasthan 302001',
  phone: '9876543200',
  email: 'sharmastore@gmail.com',
  currency: 'INR',
  taxRate: 5,
  gstNumber: '08AABCS1234A1Z5',
};

// ─── User Roles ─────────────────────────────────────────────
export const mockUsers: UserRole[] = [
  { id: 'u1', name: 'Ramesh Sharma', role: 'Owner', email: 'ramesh@sharmastore.com', active: true },
  { id: 'u2', name: 'Sunil Kumar', role: 'Manager', email: 'sunil@sharmastore.com', active: true },
  { id: 'u3', name: 'Pooja Devi', role: 'Cashier', email: 'pooja@sharmastore.com', active: true },
];
