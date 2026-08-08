// ============================================================
// BizAI — Customers Page
// ============================================================

import { useState } from 'react';
import {
  Search,
  Plus,
  Users,
  Crown,
  Star,
  UserPlus,
  Clock,
  X,
  Phone,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Customer, CustomerSegment } from '../types';
import { formatCurrency, formatDate, generateId } from '../utils/formatters';

const segmentConfig: Record<CustomerSegment, { color: string; icon: typeof Crown }> = {
  VIP: { color: 'bg-violet-50 text-violet-700 border-violet-200', icon: Crown },
  Regular: { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: Star },
  New: { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: UserPlus },
  Inactive: { color: 'bg-gray-100 text-gray-600 border-gray-200', icon: Clock },
};

export default function Customers() {
  const { state, dispatch } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });

  const segments = ['All', 'VIP', 'Regular', 'New', 'Inactive'];

  const filtered = state.customers.filter(c => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery);
    const matchesSeg = segmentFilter === 'All' || c.segment === segmentFilter;
    return matchesSearch && matchesSeg;
  });

  const handleAddCustomer = () => {
    if (!newCustomer.name || !newCustomer.phone) return;
    dispatch({
      type: 'ADD_CUSTOMER',
      payload: {
        id: generateId('c'),
        name: newCustomer.name,
        phone: newCustomer.phone,
        email: newCustomer.email || undefined,
        totalPurchases: 0,
        orderCount: 0,
        lastPurchase: new Date(),
        segment: 'New',
        createdAt: new Date(),
      },
    });
    setNewCustomer({ name: '', phone: '', email: '' });
    setShowAddModal(false);
  };

  // Get customer purchase history from sales
  const getCustomerSales = (customerId: string) => {
    return state.sales.filter(s => s.customerId === customerId);
  };

  // Get favorite products for a customer
  const getFavoriteProducts = (customerId: string) => {
    const sales = getCustomerSales(customerId);
    const productCounts: Record<string, { name: string; count: number }> = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        if (!productCounts[item.productId]) {
          productCounts[item.productId] = { name: item.productName, count: 0 };
        }
        productCounts[item.productId].count += item.quantity;
      });
    });
    return Object.values(productCounts).sort((a, b) => b.count - a.count).slice(0, 5);
  };

  const summaryCards = [
    { label: 'Total Customers', value: state.customers.length, icon: Users },
    { label: 'VIP', value: state.customers.filter(c => c.segment === 'VIP').length, icon: Crown },
    { label: 'New This Month', value: state.customers.filter(c => c.segment === 'New').length, icon: UserPlus },
    { label: 'Inactive', value: state.customers.filter(c => c.segment === 'Inactive').length, icon: Clock },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage customer relationships and loyalty</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <card.icon className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-medium text-gray-500">{card.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2.5 focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text" placeholder="Search customers..." value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 w-full"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {segments.map(seg => (
            <button key={seg} onClick={() => setSegmentFilter(seg)}
              className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                segmentFilter === seg ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {seg}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Customer</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Phone</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-5 py-3">Total Purchases</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Orders</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Last Purchase</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Segment</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(customer => {
                const seg = segmentConfig[customer.segment];
                return (
                  <tr key={customer.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center text-sm font-semibold text-indigo-600">
                          {customer.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="text-sm font-medium text-gray-800">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{customer.phone}</td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-gray-800 text-right">{formatCurrency(customer.totalPurchases)}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-600 text-center">{customer.orderCount}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(new Date(customer.lastPurchase))}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${seg.color}`}>
                        <seg.icon className="w-3 h-3" />
                        {customer.segment}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        onClick={() => setSelectedCustomer(customer)}
                        className="text-xs text-indigo-600 font-medium hover:text-indigo-700"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-lg font-bold text-indigo-600">
                  {selectedCustomer.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{selectedCustomer.name}</h3>
                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${segmentConfig[selectedCustomer.segment].color}`}>
                    {selectedCustomer.segment}
                  </span>
                </div>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 py-4 space-y-5">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Phone className="w-4 h-4" />
                {selectedCustomer.phone}
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(selectedCustomer.totalPurchases)}</p>
                  <p className="text-xs text-gray-500">Total Spent</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-gray-900">{selectedCustomer.orderCount}</p>
                  <p className="text-xs text-gray-500">Orders</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(Math.round(selectedCustomer.totalPurchases / Math.max(1, selectedCustomer.orderCount)))}</p>
                  <p className="text-xs text-gray-500">Avg Order</p>
                </div>
              </div>
              {/* Favorite Products */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Favorite Products</h4>
                {getFavoriteProducts(selectedCustomer.id).length > 0 ? (
                  <div className="space-y-2">
                    {getFavoriteProducts(selectedCustomer.id).map((p, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-gray-700">{p.name}</span>
                        </div>
                        <span className="text-gray-500">{p.count} units</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">No purchase history linked</p>
                )}
              </div>
              {/* Recent Transactions */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Recent Transactions</h4>
                {getCustomerSales(selectedCustomer.id).length > 0 ? (
                  <div className="space-y-2">
                    {getCustomerSales(selectedCustomer.id).slice(0, 5).map(sale => (
                      <div key={sale.id} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded-lg">
                        <span className="text-gray-600">{formatDate(new Date(sale.timestamp))}</span>
                        <span className="font-medium text-gray-800">{formatCurrency(sale.total)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">No transactions recorded</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">Add Customer</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Name *</label>
                <input type="text" value={newCustomer.name} onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="Customer name" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Phone *</label>
                <input type="tel" value={newCustomer.phone} onChange={e => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="9876543210" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Email</label>
                <input type="email" value={newCustomer.email} onChange={e => setNewCustomer({ ...newCustomer, email: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="email@example.com" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={() => setShowAddModal(false)}
                className="px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={handleAddCustomer}
                className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">Add Customer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
