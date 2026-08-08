// ============================================================
// BizAI — Billing / POS Page
// ============================================================

import { useState } from 'react';
import {
  Search,
  ScanBarcode,
  Plus,
  Minus,
  X,
  CreditCard,
  Smartphone,
  Banknote,
  CheckCircle2,
  ShoppingCart,
  Printer,
  Package,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, getStockStatus } from '../utils/formatters';
import { PaymentMethod } from '../types';
import { mockSettings } from '../data/mockData';

export default function Billing() {
  const { state, dispatch, cartSubtotal, cartTotal } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState<typeof state.sales[0] | null>(null);
  const [scanning, setScanning] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [discountInput, setDiscountInput] = useState('');

  const categories = ['All', 'Grocery', 'Beverages', 'Snacks', 'Household', 'Personal Care'];

  // Filter products
  const filteredProducts = state.products.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery);
    const matchesCategory =
      selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Simulate barcode scan
  const handleScanBarcode = () => {
    setScanning(true);
    setTimeout(() => {
      // Pick a random product
      const randomProduct =
        state.products[Math.floor(Math.random() * state.products.length)];
      if (randomProduct.stock > 0) {
        dispatch({ type: 'ADD_TO_CART', payload: randomProduct });
      }
      setScanning(false);
    }, 1500);
  };

  // Complete sale
  const handleCompleteSale = (paymentMethod: PaymentMethod) => {
    if (state.cart.length === 0) return;

    // Store the sale data before dispatch clears the cart
    const saleItems = state.cart.map(item => ({
      productId: item.product.id,
      productName: item.product.name,
      quantity: item.quantity,
      unitPrice: item.product.sellingPrice,
      total: item.product.sellingPrice * item.quantity,
    }));

    const sale = {
      id: `s${Date.now()}`,
      items: saleItems,
      subtotal: cartSubtotal,
      discount: state.cartDiscount,
      total: cartTotal,
      paymentMethod,
      timestamp: new Date(),
    };

    setLastSale(sale as typeof state.sales[0]);
    dispatch({ type: 'COMPLETE_SALE', payload: { paymentMethod } });
    setShowReceipt(true);
    setDiscountInput('');
  };

  const handleDiscountChange = (value: string) => {
    setDiscountInput(value);
    const num = parseFloat(value) || 0;
    dispatch({ type: 'SET_CART_DISCOUNT', payload: num });
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)]">
      {/* LEFT — Product Selection */}
      <div className="flex-1 p-4 lg:p-6 overflow-y-auto border-r border-gray-200">
        {/* Search and Scan */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2.5 focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, SKU, or barcode..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 w-full"
            />
          </div>
          <button
            onClick={handleScanBarcode}
            disabled={scanning}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              scanning
                ? 'bg-amber-100 text-amber-700 cursor-wait'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            <ScanBarcode className={`w-4 h-4 ${scanning ? 'animate-pulse' : ''}`} />
            {scanning ? 'Scanning...' : 'Scan Barcode'}
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredProducts.map(product => {
            const status = getStockStatus(product);
            const inCart = state.cart.find(item => item.product.id === product.id);
            return (
              <button
                key={product.id}
                onClick={() => {
                  if (product.stock > 0) {
                    dispatch({ type: 'ADD_TO_CART', payload: product });
                  }
                }}
                disabled={product.stock <= 0}
                className={`bg-white border rounded-xl p-3 text-left transition-all hover:shadow-md ${
                  inCart
                    ? 'border-indigo-300 ring-2 ring-indigo-100'
                    : 'border-gray-200'
                } ${product.stock <= 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="w-full h-16 bg-gray-50 rounded-lg flex items-center justify-center mb-2">
                  <Package className="w-6 h-6 text-gray-300" />
                </div>
                <p className="text-sm font-medium text-gray-800 truncate">{product.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{product.sku}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-bold text-gray-900">
                    {formatCurrency(product.sellingPrice)}
                  </span>
                  <span
                    className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                      status === 'In Stock'
                        ? 'bg-emerald-50 text-emerald-600'
                        : status === 'Low Stock'
                        ? 'bg-amber-50 text-amber-600'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    {product.stock} left
                  </span>
                </div>
                {inCart && (
                  <div className="mt-2 text-xs text-indigo-600 font-medium flex items-center gap-1">
                    <ShoppingCart className="w-3 h-3" />
                    {inCart.quantity} in cart
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT — Cart / Bill */}
      <div className="w-full lg:w-96 bg-white flex flex-col border-t lg:border-t-0">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-600" />
            Current Bill
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {state.cart.length} item{state.cart.length !== 1 ? 's' : ''} in cart
          </p>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {state.cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <ShoppingCart className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm">Cart is empty</p>
              <p className="text-xs mt-1">Search or scan products to add</p>
            </div>
          ) : (
            <div className="space-y-3">
              {state.cart.map(item => (
                <div
                  key={item.product.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(item.product.sellingPrice)} × {item.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        dispatch({
                          type: 'UPDATE_CART_QUANTITY',
                          payload: {
                            productId: item.product.id,
                            quantity: item.quantity - 1,
                          },
                        })
                      }
                      className="w-7 h-7 rounded-md bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-gray-800">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        dispatch({
                          type: 'UPDATE_CART_QUANTITY',
                          payload: {
                            productId: item.product.id,
                            quantity: item.quantity + 1,
                          },
                        })
                      }
                      disabled={item.quantity >= item.product.stock}
                      className="w-7 h-7 rounded-md bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-right min-w-[60px]">
                    <p className="text-sm font-semibold text-gray-800">
                      {formatCurrency(item.product.sellingPrice * item.quantity)}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      dispatch({ type: 'REMOVE_FROM_CART', payload: item.product.id })
                    }
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bill Summary */}
        {state.cart.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-4 space-y-3">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span className="font-medium">{formatCurrency(cartSubtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Discount</span>
              <div className="flex items-center gap-1">
                <span className="text-gray-400">₹</span>
                <input
                  type="number"
                  value={discountInput}
                  onChange={e => handleDiscountChange(e.target.value)}
                  placeholder="0"
                  className="w-16 text-right text-sm border border-gray-200 rounded px-2 py-1 outline-none focus:border-indigo-300"
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-100">
              <span>Total</span>
              <span className="text-indigo-600">{formatCurrency(cartTotal)}</span>
            </div>

            {/* Payment Methods */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                onClick={() => handleCompleteSale('Cash')}
                className="flex flex-col items-center gap-1.5 py-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 hover:bg-emerald-100 transition-colors"
              >
                <Banknote className="w-5 h-5" />
                <span className="text-xs font-medium">Cash</span>
              </button>
              <button
                onClick={() => handleCompleteSale('UPI')}
                className="flex flex-col items-center gap-1.5 py-3 bg-violet-50 border border-violet-200 rounded-lg text-violet-700 hover:bg-violet-100 transition-colors"
              >
                <Smartphone className="w-5 h-5" />
                <span className="text-xs font-medium">UPI</span>
              </button>
              <button
                onClick={() => handleCompleteSale('Card')}
                className="flex flex-col items-center gap-1.5 py-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 hover:bg-blue-100 transition-colors"
              >
                <CreditCard className="w-5 h-5" />
                <span className="text-xs font-medium">Card</span>
              </button>
            </div>

            <button
              onClick={() => dispatch({ type: 'CLEAR_CART' })}
              className="w-full py-2 text-sm text-gray-500 hover:text-red-600 transition-colors"
            >
              Clear Cart
            </button>
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      {showReceipt && lastSale && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            {/* Success Header */}
            <div className="text-center py-6 border-b border-gray-100">
              <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">Payment Successful!</h3>
              <p className="text-sm text-gray-500 mt-1">
                {lastSale.paymentMethod} • {new Date(lastSale.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {/* Receipt Content */}
            <div className="px-6 py-4">
              <div className="text-center mb-3">
                <p className="text-sm font-semibold text-gray-800">{mockSettings.shopName}</p>
                <p className="text-xs text-gray-400">{mockSettings.address}</p>
                <p className="text-xs text-gray-400">GST: {mockSettings.gstNumber}</p>
              </div>
              <div className="border-t border-dashed border-gray-200 pt-3 space-y-2">
                {lastSale.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      {item.productName} × {item.quantity}
                    </span>
                    <span className="font-medium text-gray-800">
                      {formatCurrency(item.total)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-dashed border-gray-200 mt-3 pt-3 space-y-1">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatCurrency(lastSale.subtotal)}</span>
                </div>
                {lastSale.discount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(lastSale.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-gray-900 pt-1">
                  <span>Total</span>
                  <span>{formatCurrency(lastSale.total)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
              <button className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                <Printer className="w-4 h-4" />
                Print
              </button>
              <button
                onClick={() => setShowReceipt(false)}
                className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                New Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
