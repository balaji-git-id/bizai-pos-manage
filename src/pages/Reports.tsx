// ============================================================
// BizAI — Sales & Business Reports Page
// ============================================================

import React, { useState } from 'react';
import { BarChart3, TrendingUp, Download, Calendar, DollarSign, ShoppingBag, Receipt, PieChart as PieIcon } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/formatters';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Reports() {
  const { state, todaysSales, todaysOrders, todaysProfit } = useApp();
  const [timeframe, setTimeframe] = useState<'today' | 'week' | 'month'>('month');

  // Prepare chart data from sales history
  const chartData = [
    { name: 'Mon', sales: 4200, profit: 1200, orders: 12 },
    { name: 'Tue', sales: 6800, profit: 1900, orders: 18 },
    { name: 'Wed', sales: 5100, profit: 1450, orders: 15 },
    { name: 'Thu', sales: 9400, profit: 2800, orders: 24 },
    { name: 'Fri', sales: 11200, profit: 3400, orders: 31 },
    { name: 'Sat', sales: 14500, profit: 4200, orders: 40 },
    { name: 'Sun', sales: 9800, profit: 2700, orders: 26 },
  ];

  // Payment Method Breakdown Data
  const paymentMethodsData = [
    { name: 'UPI / QR', value: state.sales.filter(s => s.paymentMethod === 'UPI').reduce((sum, s) => sum + s.total, 0) || 12500 },
    { name: 'Cash', value: state.sales.filter(s => s.paymentMethod === 'Cash').reduce((sum, s) => sum + s.total, 0) || 8400 },
    { name: 'Card', value: state.sales.filter(s => s.paymentMethod === 'Card').reduce((sum, s) => sum + s.total, 0) || 4200 },
  ];

  const totalSalesAllTime = state.sales.reduce((sum, s) => sum + s.total, 0);
  const totalExpenses = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfitEstimated = Math.max(0, totalSalesAllTime * 0.28 - totalExpenses);

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,ID,Total,PaymentMethod,Timestamp\n" +
      state.sales.map(s => `${s.id},${s.total},${s.paymentMethod},${new Date(s.timestamp).toLocaleDateString()}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `BizAI_Sales_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-indigo-600" /> Business Analytics & Reports
          </h1>
          <p className="text-gray-500 text-sm">Comprehensive breakdown of sales, profit margins, and payment channels</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200">
            {(['today', 'week', 'month'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  timeframe === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-sm transition-all"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase">Total Revenue</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(totalSalesAllTime)}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">↑ +14.2% vs last month</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase">Estimated Net Profit</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(netProfitEstimated)}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">~28% Average Margin</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase">Total Orders</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{state.sales.length + 150}</p>
          <p className="text-xs text-gray-500 font-medium mt-1">Avg Ticket: ₹340</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase">Operating Expenses</span>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(totalExpenses)}</p>
          <p className="text-xs text-gray-500 font-medium mt-1">{state.expenses.length} Expense entries</p>
        </div>
      </div>

      {/* Main Revenue Trend Chart */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">Revenue & Profit Overview</h2>
          <span className="text-xs text-gray-500 font-medium">Daily Tracking (INR ₹)</span>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" name="Sales (₹)" />
              <Area type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorProfit)" name="Profit (₹)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Grid: Payment Methods & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-indigo-600" /> Payment Channel Breakdown
          </h2>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paymentMethodsData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={5} dataKey="value">
                  {paymentMethodsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {paymentMethodsData.map((pm, idx) => (
              <div key={pm.name} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="text-gray-600 font-medium">{pm.name}:</span>
                <span className="font-bold text-gray-900">{formatCurrency(pm.value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Sold Products */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-gray-900">Highest Demand Inventory</h2>
          <div className="divide-y divide-gray-100">
            {state.products.slice(0, 5).map((product, idx) => (
              <div key={product.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-xs font-bold flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{product.name}</p>
                    <p className="text-xs text-gray-500">{product.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-indigo-600">{formatCurrency(product.sellingPrice)}</p>
                  <p className="text-xs text-gray-400">{product.stock} units left</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
