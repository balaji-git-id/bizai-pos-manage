// ============================================================
// BizAI — Expenses Page
// ============================================================

import { useState } from 'react';
import {
  Plus,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Calendar,
  X,
  Home,
  Zap,
  Users,
  Truck,
  Wrench,
  ShoppingBag,
  MoreHorizontal,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { ExpenseCategory } from '../types';
import { formatCurrency, generateId } from '../utils/formatters';

const categoryIcons: Record<ExpenseCategory, typeof Home> = {
  Rent: Home, Electricity: Zap, Salary: Users,
  Transport: Truck, Supplier: ShoppingBag, Maintenance: Wrench, Other: MoreHorizontal,
};

const categoryColors: Record<ExpenseCategory, string> = {
  Rent: 'bg-violet-100 text-violet-600',
  Electricity: 'bg-amber-100 text-amber-600',
  Salary: 'bg-blue-100 text-blue-600',
  Transport: 'bg-emerald-100 text-emerald-600',
  Supplier: 'bg-indigo-100 text-indigo-600',
  Maintenance: 'bg-orange-100 text-orange-600',
  Other: 'bg-gray-100 text-gray-600',
};

export default function Expenses() {
  const { state, dispatch } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    category: 'Other' as ExpenseCategory,
    amount: '',
    description: '',
    paymentMethod: 'Cash',
  });

  const now = new Date();
  const thisMonthExpenses = state.expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const lastMonthExpenses = state.expenses.filter(e => {
    const d = new Date(e.date);
    const lastMonth = new Date(now);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    return d.getMonth() === lastMonth.getMonth() && d.getFullYear() === lastMonth.getFullYear();
  });

  const thisMonthTotal = thisMonthExpenses.reduce((s, e) => s + e.amount, 0);
  const lastMonthTotal = lastMonthExpenses.reduce((s, e) => s + e.amount, 0);
  const totalExpenses = state.expenses.reduce((s, e) => s + e.amount, 0);
  const percentChange = lastMonthTotal > 0 ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0;

  // Category breakdown
  const categoryBreakdown = (Object.keys(categoryIcons) as ExpenseCategory[]).map(cat => {
    const total = thisMonthExpenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
    return { category: cat, total };
  }).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  // Monthly chart data
  const chartData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - (5 - i));
    const monthExpenses = state.expenses.filter(e => {
      const ed = new Date(e.date);
      return ed.getMonth() === d.getMonth() && ed.getFullYear() === d.getFullYear();
    });
    return {
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
      amount: monthExpenses.reduce((s, e) => s + e.amount, 0),
    };
  });

  const handleAddExpense = () => {
    if (!form.amount || !form.description) return;
    dispatch({
      type: 'ADD_EXPENSE',
      payload: {
        id: generateId('e'),
        category: form.category,
        amount: parseFloat(form.amount),
        description: form.description,
        date: new Date(),
        paymentMethod: form.paymentMethod,
      },
    });
    setForm({ category: 'Other', amount: '', description: '', paymentMethod: 'Cash' });
    setShowAddModal(false);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track and manage business expenses</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-2">
            <IndianRupee className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-500">Total Expenses</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalExpenses)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-500">This Month</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(thisMonthTotal)}</p>
          <div className="flex items-center gap-1 mt-1">
            {percentChange > 0 ? (
              <TrendingUp className="w-3.5 h-3.5 text-red-500" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />
            )}
            <span className={`text-xs font-medium ${percentChange > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
              {percentChange > 0 ? '+' : ''}{percentChange.toFixed(1)}% vs last month
            </span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-500">Last Month</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(lastMonthTotal)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Expense Trend</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Expenses']}
                />
                <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-base font-semibold text-gray-800 mb-4">By Category</h2>
          <div className="space-y-3">
            {categoryBreakdown.map(({ category, total }) => {
              const Icon = categoryIcons[category];
              const color = categoryColors[category];
              const percent = thisMonthTotal > 0 ? (total / thisMonthTotal) * 100 : 0;
              return (
                <div key={category} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">{category}</span>
                      <span className="text-sm font-semibold text-gray-800">{formatCurrency(total)}</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">Recent Expenses</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Category</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Description</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-5 py-3">Amount</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Date</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {state.expenses.slice(0, 10).map(expense => {
                const Icon = categoryIcons[expense.category];
                const color = categoryColors[expense.category];
                return (
                  <tr key={expense.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-md flex items-center justify-center ${color}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-sm font-medium text-gray-700">{expense.category}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-600">{expense.description}</td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-gray-800 text-right">{formatCurrency(expense.amount)}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">
                      {new Date(expense.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{expense.paymentMethod}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">Add Expense</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value as ExpenseCategory })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 bg-white">
                  {(Object.keys(categoryIcons) as ExpenseCategory[]).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Amount (₹)</label>
                <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="0" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Description</label>
                <input type="text" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="What is this expense for?" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Payment Method</label>
                <select value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 bg-white">
                  <option>Cash</option>
                  <option>UPI</option>
                  <option>Bank Transfer</option>
                  <option>Card</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={() => setShowAddModal(false)}
                className="px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={handleAddExpense}
                className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">Add Expense</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
