// ============================================================
// BizAI — Inventory Intelligence Page
// ============================================================

import {
  Package,
  IndianRupee,
  AlertTriangle,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatCurrency,
  getStockStatus,
  getStockStatusColor,
  getDaysRemaining,
  getSuggestedReorder,
} from '../utils/formatters';

export default function Inventory() {
  const { state, dispatch } = useApp();

  const totalValue = state.products.reduce(
    (sum, p) => sum + p.costPrice * p.stock,
    0
  );
  const lowStockCount = state.products.filter(
    p => p.stock > 0 && p.stock <= p.minStock
  ).length;
  const outOfStockCount = state.products.filter(p => p.stock <= 0).length;

  const summary = [
    { label: 'Total Products', value: state.products.length, icon: Package, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Inventory Value', value: formatCurrency(totalValue), icon: IndianRupee, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Low Stock', value: lowStockCount, icon: AlertTriangle, color: 'bg-amber-50 text-amber-600' },
    { label: 'Out of Stock', value: outOfStockCount, icon: XCircle, color: 'bg-red-50 text-red-600' },
  ];

  const sortedProducts = [...state.products].sort((a, b) => {
    const daysA = getDaysRemaining(a);
    const daysB = getDaysRemaining(b);
    return daysA - daysB;
  });

  const handleReorder = (productId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_STOCK', payload: { productId, quantity } });
    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        id: `n${Date.now()}`,
        title: 'Stock Reordered',
        message: `Reorder placed for ${quantity} units`,
        type: 'success',
        read: false,
        timestamp: new Date(),
      },
    });
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <p className="text-sm text-gray-500 mt-0.5">Track stock levels and manage reorders</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summary.map((item, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">{item.label}</span>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}>
                <item.icon className="w-4.5 h-4.5" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Product</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Current Stock</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Avg Daily Sales</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Days Remaining</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Reorder Level</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Suggested Order</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedProducts.map(product => {
                const status = getStockStatus(product);
                const statusColor = getStockStatusColor(status);
                const days = getDaysRemaining(product);
                const reorder = getSuggestedReorder(product);
                const needsAttention = status !== 'In Stock';

                return (
                  <tr key={product.id} className={`transition-colors ${needsAttention ? 'bg-amber-50/30' : 'hover:bg-gray-50/50'}`}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${needsAttention ? 'bg-amber-100' : 'bg-gray-100'}`}>
                          <Package className={`w-4 h-4 ${needsAttention ? 'text-amber-600' : 'text-gray-400'}`} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">{product.name}</p>
                          <p className="text-xs text-gray-400">{product.supplier}</p>
                        </div>
                      </div>
                    </td>
                    <td className={`px-5 py-3.5 text-sm font-semibold text-center ${product.stock <= 0 ? 'text-red-600' : product.stock <= product.minStock ? 'text-amber-600' : 'text-gray-800'}`}>
                      {product.stock} {product.unit}s
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-600 text-center">
                      {product.avgDailySales}/day
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`text-sm font-semibold ${days < 2 ? 'text-red-600' : days < 5 ? 'text-amber-600' : 'text-gray-800'}`}>
                        {days === Infinity ? '∞' : `${days.toFixed(1)} days`}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-600 text-center">
                      {product.minStock}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-indigo-600 text-center">
                      {needsAttention ? reorder : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${statusColor}`}>
                        {status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      {needsAttention && (
                        <button
                          onClick={() => handleReorder(product.id, reorder)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Reorder
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
