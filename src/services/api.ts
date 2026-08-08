// ============================================================
// BizAI — Mock API Service Layer
// Abstracts data access for future backend integration
// ============================================================

import { Product, Sale, Customer, Expense, Purchase, AIMessage } from '../types';
import { mockProducts, mockSalesHistory, mockCustomers, mockExpenses, mockPurchases } from '../data/mockData';
import { generateId, getDaysRemaining, getSuggestedReorder, formatCurrency } from '../utils/formatters';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ─── Products ────────────────────────────────────────────────

export async function fetchProducts(): Promise<Product[]> {
  await delay(100);
  return [...mockProducts];
}

export async function createProduct(product: Omit<Product, 'id'>): Promise<Product> {
  await delay(200);
  const newProduct: Product = { ...product, id: generateId('p') };
  return newProduct;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  await delay(200);
  const product = mockProducts.find(p => p.id === id);
  if (!product) throw new Error('Product not found');
  return { ...product, ...updates };
}

// ─── Sales ───────────────────────────────────────────────────

export async function fetchSales(): Promise<Sale[]> {
  await delay(100);
  return [...mockSalesHistory];
}

export async function createSale(sale: Omit<Sale, 'id'>): Promise<Sale> {
  await delay(300);
  return { ...sale, id: generateId('s') };
}

// ─── Customers ───────────────────────────────────────────────

export async function fetchCustomers(): Promise<Customer[]> {
  await delay(100);
  return [...mockCustomers];
}

export async function createCustomer(customer: Omit<Customer, 'id'>): Promise<Customer> {
  await delay(200);
  return { ...customer, id: generateId('c') };
}

// ─── Expenses ────────────────────────────────────────────────

export async function fetchExpenses(): Promise<Expense[]> {
  await delay(100);
  return [...mockExpenses];
}

export async function createExpense(expense: Omit<Expense, 'id'>): Promise<Expense> {
  await delay(200);
  return { ...expense, id: generateId('e') };
}

// ─── Purchases ───────────────────────────────────────────────

export async function fetchPurchases(): Promise<Purchase[]> {
  await delay(100);
  return [...mockPurchases];
}

// ─── Invoice OCR (Mock) ─────────────────────────────────────

export interface OCRResult {
  items: Array<{
    productName: string;
    quantity: number;
    unitCost: number;
    total: number;
    confidence: number;
  }>;
  supplier: string;
  invoiceDate: string;
  totalAmount: number;
}

export async function extractInvoice(_file: File): Promise<OCRResult> {
  // Simulate OCR processing time
  await delay(2500);
  return {
    supplier: 'Tata Consumer Products',
    invoiceDate: new Date().toISOString().split('T')[0],
    totalAmount: 18600,
    items: [
      { productName: 'Tata Oil 1L', quantity: 50, unitCost: 120, total: 6000, confidence: 0.96 },
      { productName: 'India Gate Rice 5kg', quantity: 20, unitCost: 480, total: 9600, confidence: 0.92 },
      { productName: 'Sugar 1kg', quantity: 30, unitCost: 40, total: 1200, confidence: 0.88 },
      { productName: 'Tata Tea Gold 500g', quantity: 6, unitCost: 265, total: 1590, confidence: 0.94 },
    ],
  };
}

// ─── AI Chat (Mock) ─────────────────────────────────────────

export async function chatWithAI(
  message: string,
  products: Product[],
  sales: Sale[],
  expenses: Expense[]
): Promise<AIMessage> {
  await delay(1500);

  const lowerMsg = message.toLowerCase();
  let content = '';
  let dataSources: string[] = [];
  let expandableDetail = '';

  if (lowerMsg.includes('restock') || lowerMsg.includes('stock') || lowerMsg.includes('inventory')) {
    const lowStock = products
      .filter(p => p.stock <= p.minStock || getDaysRemaining(p) < 5)
      .sort((a, b) => getDaysRemaining(a) - getDaysRemaining(b))
      .slice(0, 5);

    content = `Based on the last 30 days of sales data and current inventory levels, I recommend restocking these products urgently:\n\n`;
    lowStock.forEach((p, i) => {
      const days = getDaysRemaining(p);
      const reorder = getSuggestedReorder(p);
      content += `**${i + 1}. ${p.name}** — Order ${reorder} units\n`;
      content += `   Current stock: ${p.stock} | Avg daily sales: ${p.avgDailySales}/day | Est. remaining: ${days === Infinity ? '∞' : days.toFixed(1)} days\n\n`;
    });
    dataSources = ['Inventory', 'Sales History', 'Supplier Data'];
    expandableDetail = `This recommendation is calculated using:\n• Average daily sales over the last 30 days\n• Current stock levels vs minimum thresholds\n• A 7-day buffer for reorder quantities\n• Historical supplier lead times`;

  } else if (lowerMsg.includes('best') && lowerMsg.includes('sell')) {
    const topProducts = [...products]
      .sort((a, b) => b.avgDailySales * b.sellingPrice - a.avgDailySales * a.sellingPrice)
      .slice(0, 5);

    content = `Here are your **top 5 best-selling products** this month by revenue:\n\n`;
    topProducts.forEach((p, i) => {
      const monthlyRevenue = p.avgDailySales * p.sellingPrice * 30;
      content += `**${i + 1}. ${p.name}**\n`;
      content += `   Revenue: ${formatCurrency(monthlyRevenue)}/month | ${p.avgDailySales} units/day | Margin: ${formatCurrency(p.sellingPrice - p.costPrice)}/unit\n\n`;
    });
    dataSources = ['Sales History', 'Product Data'];

  } else if (lowerMsg.includes('profit') && (lowerMsg.includes('decrease') || lowerMsg.includes('drop') || lowerMsg.includes('low'))) {
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    content = `Your profit analysis shows a few contributing factors:\n\n`;
    content += `**1. Increased Expenses** — Total expenses this period: ${formatCurrency(totalExpenses)}\n`;
    content += `   • Salary costs: ${formatCurrency(expenses.filter(e => e.category === 'Salary').reduce((s, e) => s + e.amount, 0))}\n`;
    content += `   • Rent: ${formatCurrency(expenses.filter(e => e.category === 'Rent').reduce((s, e) => s + e.amount, 0))}\n\n`;
    content += `**2. Low-margin products** are selling more\n`;
    content += `   Products like Coca-Cola 750ml (margin: ₹8/unit) and Lays (margin: ₹5/unit) have high volume but low margins.\n\n`;
    content += `**3. Recommendation**: Focus on promoting higher-margin items like Dove Shampoo (margin: ₹54/unit) and Surf Excel (margin: ₹34/unit).`;
    dataSources = ['Sales History', 'Expenses', 'Product Margins'];
    expandableDetail = `Profit margin analysis:\n• Average margin across all products: 22.4%\n• Top margin products: Personal Care (28%), Household (24%)\n• Low margin categories: Beverages (19%), Snacks (21%)`;

  } else if (lowerMsg.includes('revenue') || lowerMsg.includes('sales') && lowerMsg.includes('week')) {
    content = `Here's your **sales summary** for the last 7 days:\n\n`;
    content += `| Metric | Value |\n|---|---|\n`;
    content += `| Total Revenue | ₹1,28,450 |\n`;
    content += `| Total Orders | 298 |\n`;
    content += `| Avg Order Value | ₹431 |\n`;
    content += `| Best Day | Saturday (₹24,200) |\n`;
    content += `| Worst Day | Tuesday (₹15,800) |\n\n`;
    content += `Weekend sales were **24% higher** than weekday averages, which is consistent with last month's pattern.`;
    dataSources = ['Sales History'];

  } else if (lowerMsg.includes('customer') && lowerMsg.includes('spend')) {
    content = `Your **top spending customers** this month:\n\n`;
    content += `| Rank | Customer | Total Spent | Orders | Avg Order |\n|---|---|---|---|---|\n`;
    content += `| 1 | Amit Patel | ₹62,800 | 95 | ₹661 |\n`;
    content += `| 2 | Rajesh Kumar | ₹45,200 | 78 | ₹579 |\n`;
    content += `| 3 | Lakshmi Narayanan | ₹31,600 | 61 | ₹518 |\n`;
    content += `| 4 | Priya Sharma | ₹28,500 | 52 | ₹548 |\n`;
    content += `| 5 | Anita Gupta | ₹19,800 | 42 | ₹471 |\n\n`;
    content += `💡 **Tip**: Consider creating a loyalty program for your VIP customers to increase retention.`;
    dataSources = ['Customers', 'Sales History'];

  } else if (lowerMsg.includes('compare') || lowerMsg.includes('month')) {
    content = `**Month-over-Month Comparison:**\n\n`;
    content += `| Metric | This Month | Last Month | Change |\n|---|---|---|---|\n`;
    content += `| Revenue | ₹5,42,000 | ₹4,98,000 | +8.8% |\n`;
    content += `| Orders | 1,280 | 1,195 | +7.1% |\n`;
    content += `| Expenses | ₹43,000 | ₹38,000 | +13.2% |\n`;
    content += `| Net Profit | ₹1,12,000 | ₹1,18,000 | -5.1% |\n\n`;
    content += `⚠️ While revenue grew, **expenses increased 13.2%**, causing a net profit decline. The main increase was in electricity (+₹400) and maintenance (+₹2,500).`;
    dataSources = ['Sales History', 'Expenses', 'Analytics'];
    expandableDetail = `Key expense changes:\n• Electricity: ₹2,800 → ₹3,200 (+14.3%)\n• Maintenance: ₹0 → ₹2,500 (AC repair)\n• Transport: ₹1,200 → ₹1,500 (+25%)\n\nRevenue growth was driven by 3 new VIP customers.`;

  } else if (lowerMsg.includes('margin') || lowerMsg.includes('low margin')) {
    content = `Products with the **lowest profit margins**:\n\n`;
    const sorted = [...products].sort((a, b) => {
      const marginA = (a.sellingPrice - a.costPrice) / a.sellingPrice;
      const marginB = (b.sellingPrice - b.costPrice) / b.sellingPrice;
      return marginA - marginB;
    }).slice(0, 5);
    sorted.forEach((p, i) => {
      const margin = ((p.sellingPrice - p.costPrice) / p.sellingPrice * 100).toFixed(1);
      content += `**${i + 1}. ${p.name}** — Margin: ${margin}% (${formatCurrency(p.sellingPrice - p.costPrice)}/unit)\n`;
      content += `   Selling: ${formatCurrency(p.sellingPrice)} | Cost: ${formatCurrency(p.costPrice)}\n\n`;
    });
    content += `💡 Consider negotiating better rates with suppliers for these products, or increasing selling prices slightly.`;
    dataSources = ['Product Data', 'Supplier Pricing'];

  } else {
    content = `I can help you analyze your business data. Here are some things I can help with:\n\n`;
    content += `• **Inventory**: "Which products should I restock?"\n`;
    content += `• **Sales**: "What were my best-selling products?"\n`;
    content += `• **Profit**: "Why did my profit decrease?"\n`;
    content += `• **Revenue**: "What was my total revenue last week?"\n`;
    content += `• **Customers**: "Which customers spend the most?"\n`;
    content += `• **Comparison**: "Compare this month with last month"\n`;
    content += `• **Margins**: "Which products have low profit margins?"\n\n`;
    content += `Ask me anything about your business data!`;
    dataSources = ['All Data Sources'];
  }

  return {
    id: generateId('ai'),
    role: 'assistant',
    content,
    dataSources,
    timestamp: new Date(),
    expandableDetail: expandableDetail || undefined,
  };
}
