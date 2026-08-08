// ============================================================
// BizAI — Products Page
// ============================================================

import { useState } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  X,
  Package,
  Filter,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Product, ProductCategory } from '../types';
import {
  formatCurrency,
  getStockStatus,
  getStockStatusColor,
  generateId,
} from '../utils/formatters';

const emptyProduct = {
  name: '', sku: '', barcode: '', category: 'Grocery' as ProductCategory,
  sellingPrice: 0, costPrice: 0, stock: 0, minStock: 10,
  supplier: '', unit: 'piece', avgDailySales: 0,
};

export default function Products() {
  const { state, dispatch } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState(emptyProduct);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);

  const categories = ['All', 'Grocery', 'Beverages', 'Snacks', 'Household', 'Personal Care'];

  const filtered = state.products.filter((p: { name: string; sku: string; category: any; }) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormData(emptyProduct);
    setShowModal(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({ ...product });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.sku) return;
    if (editingProduct) {
      dispatch({
        type: 'UPDATE_PRODUCT',
        payload: { id: editingProduct.id, updates: formData },
      });
    } else {
      dispatch({
        type: 'ADD_PRODUCT',
        payload: {
          ...formData,
          id: generateId('p'),
          image: undefined,
        } as Product,
      });
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_PRODUCT', payload: id });
    setShowDeleteConfirm(null);
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">{state.products.length} products in catalog</p>
        </div>
        <button
          onClick={handleAddProduct}
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2.5 focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e: { target: { value: any; }; }) => setSearchQuery(e.target.value)}
            className="bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 w-full"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={categoryFilter}
            onChange={(e: { target: { value: any; }; }) => setCategoryFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 bg-white outline-none focus:border-indigo-300"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Product</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">SKU</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Category</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-5 py-3">Selling Price</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-5 py-3">Cost Price</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Stock</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((product: Product) => {
                const status = getStockStatus(product);
                const statusColor = getStockStatusColor(status);
                return (
                  <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Package className="w-4 h-4 text-gray-400" />
                        </div>
                        <span className="text-sm font-medium text-gray-800">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500 font-mono">{product.sku}</td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-gray-800 text-right">
                      {formatCurrency(product.sellingPrice)}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500 text-right">
                      {formatCurrency(product.costPrice)}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-gray-800 text-center">
                      {product.stock}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${statusColor}`}>
                        {status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setViewProduct(product)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(product.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Product Name *</label>
                  <input type="text" value={formData.name} onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="e.g., Tata Oil 1L" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">SKU *</label>
                  <input type="text" value={formData.sku} onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="OIL001" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Barcode</label>
                  <input type="text" value={formData.barcode} onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, barcode: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="8901234560001" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Category</label>
                  <select value={formData.category} onChange={(e: { target: { value: string; }; }) => setFormData({ ...formData, category: e.target.value as ProductCategory })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 bg-white">
                    {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Supplier</label>
                  <input type="text" value={formData.supplier} onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, supplier: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="Supplier name" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Selling Price (₹)</label>
                  <input type="number" value={formData.sellingPrice || ''} onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="150" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Cost Price (₹)</label>
                  <input type="number" value={formData.costPrice || ''} onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="120" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Initial Stock</label>
                  <input type="number" value={formData.stock || ''} onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, stock: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="50" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Minimum Stock</label>
                  <input type="number" value={formData.minStock || ''} onChange={(e: { target: { value: any; }; }) => setFormData({ ...formData, minStock: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" placeholder="10" />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button onClick={() => setShowModal(false)}
                className="px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                Cancel
              </button>
              <button onClick={handleSave}
                className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
                {editingProduct ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Product Modal */}
      {viewProduct && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">{viewProduct.name}</h3>
              <button onClick={() => setViewProduct(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 py-4 space-y-3">
              {[
                ['SKU', viewProduct.sku],
                ['Barcode', viewProduct.barcode],
                ['Category', viewProduct.category],
                ['Selling Price', formatCurrency(viewProduct.sellingPrice)],
                ['Cost Price', formatCurrency(viewProduct.costPrice)],
                ['Margin', formatCurrency(viewProduct.sellingPrice - viewProduct.costPrice)],
                ['Stock', `${viewProduct.stock} ${viewProduct.unit}s`],
                ['Min Stock', `${viewProduct.minStock}`],
                ['Avg Daily Sales', `${viewProduct.avgDailySales}/day`],
                ['Supplier', viewProduct.supplier],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-800">{value}</span>
                </div>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-gray-100">
              <button onClick={() => setViewProduct(null)}
                className="w-full py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">Delete Product?</h3>
            <p className="text-sm text-gray-500 mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
