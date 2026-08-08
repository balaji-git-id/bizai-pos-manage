// ============================================================
// BizAI — Purchases Page (Manual + Invoice Scanner)
// ============================================================

import { useState } from 'react';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Truck,
  Plus,
  X,
  Loader2,
  ShieldCheck,
  Package,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, generateId } from '../utils/formatters';
import { extractInvoice, OCRResult } from '../services/api';

export default function Purchases() {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState<'history' | 'manual' | 'scanner'>('history');
  const [uploading, setUploading] = useState(false);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setOcrResult(null);
    setConfirmed(false);
    try {
      const result = await extractInvoice(file);
      setOcrResult(result);
    } catch {
      // Error handling
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleConfirmPurchase = () => {
    if (!ocrResult) return;
    const purchase = {
      id: generateId('pu'),
      supplier: ocrResult.supplier,
      items: ocrResult.items.map(item => ({
        productId: state.products.find(p => p.name === item.productName)?.id || '',
        productName: item.productName,
        quantity: item.quantity,
        unitCost: item.unitCost,
        total: item.total,
      })),
      totalAmount: ocrResult.totalAmount,
      date: new Date(),
      status: 'Received' as const,
    };

    dispatch({ type: 'CONFIRM_PURCHASE', payload: purchase });
    setConfirmed(true);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Purchases</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage supplier orders and invoices</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-lg p-1 w-fit">
        {[
          { key: 'history', label: 'Purchase History' },
          { key: 'manual', label: 'New Purchase' },
          { key: 'scanner', label: 'Invoice Scanner' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Purchase History */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Order ID</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Supplier</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Items</th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase px-5 py-3">Amount</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Date</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {state.purchases.map(purchase => (
                  <tr key={purchase.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-mono text-gray-600">{purchase.id.toUpperCase()}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-800">{purchase.supplier}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-600 text-center">{purchase.items.length}</td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-gray-800 text-right">{formatCurrency(purchase.totalAmount)}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">
                      {new Date(purchase.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        purchase.status === 'Received'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : purchase.status === 'Confirmed'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {purchase.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Purchase */}
      {activeTab === 'manual' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-800 mb-4">Create Purchase Order</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Supplier</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300 bg-white">
                <option>Select supplier</option>
                <option>Tata Consumer</option>
                <option>Hindustan Unilever</option>
                <option>PepsiCo India</option>
                <option>Nestlé India</option>
                <option>Amul</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Expected Delivery</label>
              <input type="date" className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-indigo-300" />
            </div>
          </div>
          <div className="border border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Plus className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Add products to purchase order</p>
            <button className="mt-3 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
              Add Products
            </button>
          </div>
        </div>
      )}

      {/* Invoice Scanner */}
      {activeTab === 'scanner' && (
        <div className="space-y-6">
          {/* Info Banner */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-indigo-800">Prototype — Mock OCR</p>
              <p className="text-xs text-indigo-600 mt-0.5">
                In production, this will use AI-powered OCR to extract data from supplier invoices. For this demo, uploading any file will trigger a simulated extraction.
              </p>
            </div>
          </div>

          {/* Upload Area */}
          {!ocrResult && !uploading && (
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`bg-white border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                dragOver ? 'border-indigo-400 bg-indigo-50' : 'border-gray-300'
              }`}
            >
              <Upload className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-1">Upload Supplier Invoice</h3>
              <p className="text-sm text-gray-500 mb-4">
                Drag and drop or click to upload an invoice image or PDF
              </p>
              <label className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 cursor-pointer transition-colors">
                <FileText className="w-4 h-4" />
                Choose File
                <input
                  type="file"
                  className="hidden"
                  accept="image/*,.pdf"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                />
              </label>
              <p className="text-xs text-gray-400 mt-3">Supports JPG, PNG, PDF</p>
            </div>
          )}

          {/* Processing */}
          {uploading && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <Loader2 className="w-10 h-10 text-indigo-600 mx-auto mb-4 animate-spin" />
              <h3 className="text-lg font-semibold text-gray-800 mb-1">Processing Invoice...</h3>
              <p className="text-sm text-gray-500">Extracting product data using AI-powered OCR</p>
            </div>
          )}

          {/* OCR Results */}
          {ocrResult && !confirmed && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-gray-800">Extracted Data</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Supplier: {ocrResult.supplier} • Date: {ocrResult.invoiceDate}
                  </p>
                </div>
                <button
                  onClick={() => { setOcrResult(null); setConfirmed(false); }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Product</th>
                      <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Quantity</th>
                      <th className="text-right text-xs font-semibold text-gray-500 uppercase px-5 py-3">Unit Cost</th>
                      <th className="text-right text-xs font-semibold text-gray-500 uppercase px-5 py-3">Total</th>
                      <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">Confidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {ocrResult.items.map((item, i) => (
                      <tr key={i} className="hover:bg-gray-50/50">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <Package className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-medium text-gray-800">{item.productName}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-600 text-center">{item.quantity} units</td>
                        <td className="px-5 py-3.5 text-sm text-gray-600 text-right">{formatCurrency(item.unitCost)}</td>
                        <td className="px-5 py-3.5 text-sm font-semibold text-gray-800 text-right">{formatCurrency(item.total)}</td>
                        <td className="px-5 py-3.5 text-center">
                          <div className="inline-flex items-center gap-1.5">
                            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${item.confidence >= 0.9 ? 'bg-emerald-500' : item.confidence >= 0.8 ? 'bg-amber-500' : 'bg-red-500'}`}
                                style={{ width: `${item.confidence * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500">{(item.confidence * 100).toFixed(0)}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-800">
                  Total: {formatCurrency(ocrResult.totalAmount)}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => { setOcrResult(null); }}
                    className="px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Re-upload
                  </button>
                  <button
                    onClick={handleConfirmPurchase}
                    className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Review & Confirm
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Confirmed State */}
          {confirmed && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-1">Purchase Confirmed!</h3>
              <p className="text-sm text-gray-500 mb-1">Inventory has been updated automatically.</p>
              <div className="flex items-center justify-center gap-1 text-xs text-gray-400 mt-3">
                <AlertCircle className="w-3 h-3" />
                Stock levels, supplier records, and purchase history updated
              </div>
              <button
                onClick={() => { setOcrResult(null); setConfirmed(false); }}
                className="mt-6 px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Scan Another Invoice
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
