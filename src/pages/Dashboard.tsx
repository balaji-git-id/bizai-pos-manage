// ============================================================
// BizAI — Dashboard Page
// ============================================================

import { useState } from 'react';
import {
  IndianRupee,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Bot,
  ChevronRight,
  Package,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { mockDailySales } from '../data/mockData';
import {
  formatCurrency,
  getStockStatus,
  getDaysRemaining,
  getSuggestedReorder,
} from '../utils/formatters';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { state, todaysSales, todaysOrders, todaysProfit, lowStockCount } = useApp();
  const navigate = useNavigate();
  const [chartRange, setChartRange] = useState<'7' | '30'>('7');

  const chartData =
    chartRange === '7' ? mockDailySales.slice(-7) : mockDailySales;

  const kpis = [
    {
      label: "Today's Sales",
      value: formatCurrency(todaysSales || 18450),
      change: '+12.5%',
      up: true,
      icon: IndianRupee,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: "Today's Orders",
      value: todaysOrders || 43,
      change: '+8.2%',
      up: true,
      icon: ShoppingCart,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: "Today's Profit",
      value: formatCurrency(todaysProfit || 5280),
      change: '+5.8%',
      up: true,
      icon: TrendingUp,
      color: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Low Stock Items',
      value: lowStockCount,
      change: lowStockCount > 5 ? 'Needs attention' : 'Under control',
      up: false,
      icon: AlertTriangle,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  // Top products by revenue
  const topProducts = [...state.products]
    .sort((a, b) => b.avgDailySales * b.sellingPrice - a.avgDailySales * a.sellingPrice)
    .slice(0, 5);

  // Low stock items
  const lowStockProducts = state.products
    .filter(p => p.stock <= p.minStock || getDaysRemaining(p) < 5)
    .sort((a, b) => getDaysRemaining(a) - getDaysRemaining(b))
    .slice(0, 5);

  // AI insights
  const insights = [
    {
      text: `${lowStockProducts[0]?.name || 'Oil 1L'} sales increased 18% this week.`,
      type: 'info' as const,
    },
    {
      text: `${lowStockProducts[1]?.name || 'Rice 5kg'} may run out within ${getDaysRemaining(lowStockProducts[1] || state.products[1]).toFixed(1)} days.`,
      type: 'warning' as const,
    },
    {
      text: 'Your expenses increased 12% compared with last month.',
      type: 'alert' as const,
    },
    {
      text: 'Weekend sales are 24% higher than weekday sales.',
      type: 'info' as const,
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Welcome back, Ramesh. Here's how your shop is doing.
          </p>
        </div>
        <button
          onClick={() => navigate('/billing')}
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
        >
          <ShoppingCart className="w-4 h-4" />
          New Sale
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">{kpi.label}</span>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${kpi.color}`}>
                <kpi.icon className="w-4.5 h-4.5" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
            <div className="flex items-center gap-1 mt-1.5">
              {kpi.label !== 'Low Stock Items' ? (
                <>
                  {kpi.up ? (
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 text-red-500" />
                  )}
                  <span
                    className={`text-xs font-medium ${
                      kpi.up ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {kpi.change}
                  </span>
                  <span className="text-xs text-gray-400 ml-1">vs yesterday</span>
                </>
              ) : (
                <span className={`text-xs font-medium ${lowStockCount > 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {kpi.change}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">Sales Overview</h2>
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              <button
                onClick={() => setChartRange('7')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  chartRange === '7'
                    ? 'bg-white text-gray-800 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                7 Days
              </button>
              <button
                onClick={() => setChartRange('30')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  chartRange === '30'
                    ? 'bg-white text-gray-800 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                30 Days
              </button>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickFormatter={(val: string) => {
                    const d = new Date(val);
                    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickFormatter={(val: number) => `₹${(val / 1000).toFixed(0)}k`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  labelFormatter={(val: string) => {
                    const d = new Date(val);
                    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
                  }}
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Sales']}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#salesGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Bot className="w-4 h-4 text-indigo-600" />
              </div>
              <h2 className="text-base font-semibold text-gray-800">AI Insights</h2>
            </div>
            <button
              onClick={() => navigate('/ai-assistant')}
              className="text-xs text-indigo-600 font-medium hover:text-indigo-700"
            >
              Ask AI →
            </button>
          </div>
          <div className="space-y-3">
            {insights.map((insight, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg text-sm ${
                  insight.type === 'warning'
                    ? 'bg-amber-50 text-amber-800 border border-amber-100'
                    : insight.type === 'alert'
                    ? 'bg-red-50 text-red-800 border border-red-100'
                    : 'bg-indigo-50 text-indigo-800 border border-indigo-100'
                }`}
              >
                {insight.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-800">Top Products</h2>
            <button
              onClick={() => navigate('/products')}
              className="text-xs text-indigo-600 font-medium hover:text-indigo-700 flex items-center gap-0.5"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {topProducts.map((product, i) => {
              const monthlyRevenue = product.avgDailySales * product.sellingPrice * 30;
              return (
                <div key={product.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-400 w-5">#{i + 1}</span>
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Package className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        {product.avgDailySales} units/day
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-800">
                      {formatCurrency(monthlyRevenue)}
                    </p>
                    <div className="flex items-center gap-1 justify-end">
                      <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                      <span className="text-xs text-emerald-600">+{(Math.random() * 15 + 5).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h2 className="text-base font-semibold text-gray-800">Low Stock Alerts</h2>
            </div>
            <button
              onClick={() => navigate('/inventory')}
              className="text-xs text-indigo-600 font-medium hover:text-indigo-700 flex items-center gap-0.5"
            >
              Inventory <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">All products are well stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map(product => {
                const days = getDaysRemaining(product);
                const reorder = getSuggestedReorder(product);
                const status = getStockStatus(product);
                return (
                  <div
                    key={product.id}
                    className={`p-3 rounded-lg border ${
                      status === 'Out of Stock'
                        ? 'bg-red-50 border-red-200'
                        : days < 2
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-800">{product.name}</p>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          status === 'Out of Stock'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {status}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-2 text-xs text-gray-600">
                      <div>
                        <span className="text-gray-400">Stock</span>
                        <p className="font-semibold text-gray-800">{product.stock}</p>
                      </div>
                      <div>
                        <span className="text-gray-400">Daily Sales</span>
                        <p className="font-semibold text-gray-800">{product.avgDailySales}/day</p>
                      </div>
                      <div>
                        <span className="text-gray-400">Days Left</span>
                        <p className={`font-semibold ${days < 2 ? 'text-red-600' : 'text-gray-800'}`}>
                          {days === Infinity ? '∞' : days.toFixed(1)}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-400">Reorder</span>
                        <p className="font-semibold text-indigo-600">{reorder} units</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
