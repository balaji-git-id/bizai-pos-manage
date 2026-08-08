// ============================================================
// BizAI — Global Application State (Context + Reducer)
// ============================================================

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import {
  Product,
  CartItem,
  Sale,
  SaleItem,
  Customer,
  Expense,
  Purchase,
  Notification,
  PaymentMethod,
} from '../types';
import {
  mockProducts,
  mockSalesHistory,
  mockCustomers,
  mockExpenses,
  mockPurchases,
  mockNotifications,
} from '../data/mockData';
import { generateId } from '../utils/formatters';

// ─── State Shape ─────────────────────────────────────────────

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  shopName: string;
}

export interface AppState {
  products: Product[];
  cart: CartItem[];
  cartDiscount: number;
  sales: Sale[];
  customers: Customer[];
  expenses: Expense[];
  purchases: Purchase[];
  notifications: Notification[];
  sidebarOpen: boolean;
  isAuthenticated: boolean;
  user: UserProfile | null;
}

const savedAuth = localStorage.getItem('bizai_auth');
const initialUser: UserProfile = savedAuth
  ? JSON.parse(savedAuth)
  : { name: 'Ramesh Sharma', email: 'owner@bizai.com', role: 'Owner', shopName: 'Sharma General Store' };

const initialState: AppState = {
  products: mockProducts,
  cart: [],
  cartDiscount: 0,
  sales: mockSalesHistory,
  customers: mockCustomers,
  expenses: mockExpenses,
  purchases: mockPurchases,
  notifications: mockNotifications,
  sidebarOpen: true,
  isAuthenticated: savedAuth !== null ? true : true, // default to true or saved state
  user: initialUser,
};

// ─── Actions ─────────────────────────────────────────────────

type Action =
  | { type: 'LOGIN'; payload: UserProfile }
  | { type: 'LOGOUT' }
  | { type: 'ADD_TO_CART'; payload: Product }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'SET_CART_DISCOUNT'; payload: number }
  | { type: 'CLEAR_CART' }
  | { type: 'COMPLETE_SALE'; payload: { paymentMethod: PaymentMethod; customerId?: string } }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: { id: string; updates: Partial<Product> } }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'ADD_CUSTOMER'; payload: Customer }
  | { type: 'UPDATE_CUSTOMER'; payload: { id: string; updates: Partial<Customer> } }
  | { type: 'CONFIRM_PURCHASE'; payload: Purchase }
  | { type: 'UPDATE_STOCK'; payload: { productId: string; quantity: number } }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'TOGGLE_SIDEBAR' };

// ─── Reducer ─────────────────────────────────────────────────

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOGIN': {
      localStorage.setItem('bizai_auth', JSON.stringify(action.payload));
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload,
      };
    }

    case 'LOGOUT': {
      localStorage.removeItem('bizai_auth');
      return {
        ...state,
        isAuthenticated: false,
        user: null,
      };
    }
    case 'ADD_TO_CART': {
      const existing = state.cart.find(item => item.product.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map(item =>
            item.product.id === action.payload.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      return {
        ...state,
        cart: [...state.cart, { product: action.payload, quantity: 1, discount: 0 }],
      };
    }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(item => item.product.id !== action.payload),
      };

    case 'UPDATE_CART_QUANTITY':
      return {
        ...state,
        cart: state.cart.map(item =>
          item.product.id === action.payload.productId
            ? { ...item, quantity: Math.max(1, action.payload.quantity) }
            : item
        ),
      };

    case 'SET_CART_DISCOUNT':
      return { ...state, cartDiscount: action.payload };

    case 'CLEAR_CART':
      return { ...state, cart: [], cartDiscount: 0 };

    case 'COMPLETE_SALE': {
      const items: SaleItem[] = state.cart.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice: item.product.sellingPrice,
        total: item.product.sellingPrice * item.quantity,
      }));

      const subtotal = items.reduce((sum, item) => sum + item.total, 0);
      const sale: Sale = {
        id: generateId('s'),
        items,
        subtotal,
        discount: state.cartDiscount,
        total: subtotal - state.cartDiscount,
        paymentMethod: action.payload.paymentMethod,
        customerId: action.payload.customerId,
        timestamp: new Date(),
      };

      // Decrease stock for each product sold
      const updatedProducts = state.products.map(product => {
        const cartItem = state.cart.find(item => item.product.id === product.id);
        if (cartItem) {
          return { ...product, stock: Math.max(0, product.stock - cartItem.quantity) };
        }
        return product;
      });

      // Generate low stock notifications
      const newNotifications: Notification[] = [];
      updatedProducts.forEach(product => {
        const cartItem = state.cart.find(item => item.product.id === product.id);
        if (cartItem && product.stock <= product.minStock && product.stock > 0) {
          newNotifications.push({
            id: generateId('n'),
            title: 'Low Stock Alert',
            message: `${product.name} is running low (${product.stock} units remaining)`,
            type: 'warning',
            read: false,
            timestamp: new Date(),
          });
        } else if (cartItem && product.stock <= 0) {
          newNotifications.push({
            id: generateId('n'),
            title: 'Out of Stock',
            message: `${product.name} is now out of stock!`,
            type: 'error',
            read: false,
            timestamp: new Date(),
          });
        }
      });

      // Update customer if specified
      const updatedCustomers = action.payload.customerId
        ? state.customers.map(c =>
            c.id === action.payload.customerId
              ? {
                  ...c,
                  totalPurchases: c.totalPurchases + sale.total,
                  orderCount: c.orderCount + 1,
                  lastPurchase: new Date(),
                }
              : c
          )
        : state.customers;

      return {
        ...state,
        sales: [sale, ...state.sales],
        products: updatedProducts,
        customers: updatedCustomers,
        cart: [],
        cartDiscount: 0,
        notifications: [...newNotifications, ...state.notifications],
      };
    }

    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.payload] };

    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.payload.id ? { ...p, ...action.payload.updates } : p
        ),
      };

    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.payload),
      };

    case 'ADD_EXPENSE':
      return { ...state, expenses: [action.payload, ...state.expenses] };

    case 'ADD_CUSTOMER':
      return { ...state, customers: [...state.customers, action.payload] };

    case 'UPDATE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.map(c =>
          c.id === action.payload.id ? { ...c, ...action.payload.updates } : c
        ),
      };

    case 'CONFIRM_PURCHASE': {
      // Update product stock from purchase
      const updatedProds = state.products.map(product => {
        const purchaseItem = action.payload.items.find(
          item => item.productId === product.id
        );
        if (purchaseItem) {
          return { ...product, stock: product.stock + purchaseItem.quantity };
        }
        return product;
      });

      return {
        ...state,
        products: updatedProds,
        purchases: [{ ...action.payload, status: 'Received' as const }, ...state.purchases],
        notifications: [
          {
            id: generateId('n'),
            title: 'Purchase Confirmed',
            message: `Purchase from ${action.payload.supplier} confirmed — stock updated`,
            type: 'success',
            read: false,
            timestamp: new Date(),
          },
          ...state.notifications,
        ],
      };
    }

    case 'UPDATE_STOCK':
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.payload.productId
            ? { ...p, stock: p.stock + action.payload.quantity }
            : p
        ),
      };

    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications] };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };

    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };

    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  // Computed values
  todaysSales: number;
  todaysOrders: number;
  todaysProfit: number;
  lowStockCount: number;
  cartSubtotal: number;
  cartTotal: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Compute dashboard KPIs from state
  const today = new Date().toDateString();
  const todaysSalesData = state.sales.filter(
    s => new Date(s.timestamp).toDateString() === today
  );
  const todaysSales = todaysSalesData.reduce((sum, s) => sum + s.total, 0);
  const todaysOrders = todaysSalesData.length;
  const todaysProfit = todaysSalesData.reduce((sum, s) => {
    return sum + s.items.reduce((itemSum, item) => {
      const product = state.products.find(p => p.id === item.productId);
      const costPrice = product ? product.costPrice : item.unitPrice * 0.75;
      return itemSum + (item.unitPrice - costPrice) * item.quantity;
    }, 0);
  }, 0);
  const lowStockCount = state.products.filter(
    p => p.stock <= p.minStock
  ).length;

  const cartSubtotal = state.cart.reduce(
    (sum, item) => sum + item.product.sellingPrice * item.quantity,
    0
  );
  const cartTotal = Math.max(0, cartSubtotal - state.cartDiscount);

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        todaysSales,
        todaysOrders,
        todaysProfit,
        lowStockCount,
        cartSubtotal,
        cartTotal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
