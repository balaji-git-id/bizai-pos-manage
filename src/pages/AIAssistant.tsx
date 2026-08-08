// ============================================================
// BizAI — AI Business Assistant Page
// ============================================================

import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, TrendingUp, AlertTriangle, DollarSign, UserCheck, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/formatters';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export default function AIAssistant() {
  const { state, todaysSales, todaysOrders, todaysProfit, lowStockCount } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Hello! 👋 I'm your BizAI Business Assistant. I have live access to your inventory, sales, customers, and expenses. Ask me anything or select a prompt below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const quickPrompts = [
    { label: "Today's Revenue & Profit", icon: DollarSign, query: "Show me today's sales and estimated profit." },
    { label: "Low Stock Alert", icon: AlertTriangle, query: "Which items are low on stock right now?" },
    { label: "Top Selling Products", icon: TrendingUp, query: "What are our top selling products?" },
    { label: "VIP Customers", icon: UserCheck, query: "Show me our top VIP customers." },
  ];

  const generateAIResponse = (userQuery: string): string => {
    const q = userQuery.toLowerCase();

    if (q.includes('revenue') || q.includes('profit') || q.includes('today')) {
      return `📊 **Today's Business Summary:**\n• Total Revenue: **${formatCurrency(todaysSales)}**\n• Total Orders Processed: **${todaysOrders}**\n• Estimated Net Profit: **${formatCurrency(todaysProfit)}**\n\nYour sales are tracking well today!`;
    }

    if (q.includes('stock') || q.includes('inventory') || q.includes('low')) {
      const lowStockProducts = state.products.filter(p => p.stock <= p.minStock);
      if (lowStockProducts.length === 0) {
        return `✅ **Stock Status Good:** All ${state.products.length} products currently have sufficient stock above minimum levels.`;
      }
      const list = lowStockProducts
        .map(p => `• **${p.name}**: ${p.stock} left (Min threshold: ${p.minStock})`)
        .join('\n');
      return `⚠️ **Low Stock Warning (${lowStockProducts.length} items):**\n${list}\n\n💡 *Tip: Consider placing a purchase order soon to avoid missing sales!*`;
    }

    if (q.includes('top') || q.includes('selling') || q.includes('best')) {
      const topProducts = [...state.products].sort((a, b) => b.stock - a.stock).slice(0, 4);
      const list = topProducts.map(p => `• **${p.name}** — ${formatCurrency(p.sellingPrice)} (${p.category})`).join('\n');
      return `🔥 **Top Featured Inventory:**\n${list}\n\nThese items have high demand in your store.`;
    }

    if (q.includes('due') || q.includes('customer') || q.includes('vip') || q.includes('balance')) {
      const vipCustomers = state.customers.filter(c => c.segment === 'VIP' || c.totalPurchases > 5000);
      if (vipCustomers.length === 0) {
        return `👥 **Customer Directory:** You currently have ${state.customers.length} registered customers in your database.`;
      }
      const list = vipCustomers.map(c => `• **${c.name}**: ${formatCurrency(c.totalPurchases)} total spending (${c.orderCount} orders)`).join('\n');
      return `⭐ **Top Customer Accounts:**\n${list}\n\nYou can view complete customer history in the Customers tab!`;
    }

    if (q.includes('expense') || q.includes('spend')) {
      const totalExpense = state.expenses.reduce((sum, e) => sum + e.amount, 0);
      return `💸 **Recent Expenses:** Total recorded expenses amount to **${formatCurrency(totalExpense)}** across ${state.expenses.length} categories (Rent, Utilities, Staff Salary, Stock).`;
    }

    return `🤖 Based on your **${state.user?.shopName || 'BizAI Store'}** live database:\n• Total Products: ${state.products.length}\n• Registered Customers: ${state.customers.length}\n• Low Stock Alert Items: ${lowStockCount}\n\nIs there a specific detail you would like me to analyze for you?`;
  };

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const aiReply = generateAIResponse(query);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-indigo-900 via-slate-900 to-slate-900 p-6 rounded-2xl text-white shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500/20 border border-indigo-400/30 rounded-xl flex items-center justify-center">
            <Bot className="w-7 h-7 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              BizAI Assistant <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-slate-300 text-sm">Real-time intelligent analytics for {state.user?.shopName || 'your store'}</p>
          </div>
        </div>
        <button
          onClick={() => setMessages([messages[0]])}
          className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg border border-slate-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Clear Chat
        </button>
      </div>

      {/* Quick Prompt Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickPrompts.map((p, idx) => {
          const Icon = p.icon;
          return (
            <button
              key={idx}
              onClick={() => handleSend(p.query)}
              className="flex items-center gap-3 p-3.5 bg-white border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/40 rounded-xl shadow-sm transition-all text-left group"
            >
              <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors">
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-gray-700 group-hover:text-indigo-900">{p.label}</span>
            </button>
          );
        })}
      </div>

      {/* Chat Window */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-lg flex flex-col h-[520px]">
        {/* Messages List */}
        <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                  msg.sender === 'user'
                    ? 'bg-slate-800 text-white'
                    : 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                }`}
              >
                {msg.sender === 'user' ? 'You' : <Bot className="w-4 h-4" />}
              </div>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-gray-100 text-gray-800 rounded-tl-none border border-gray-200'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <div
                  className={`text-[10px] mt-1.5 ${
                    msg.sender === 'user' ? 'text-indigo-200 text-right' : 'text-gray-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-gray-100 border border-gray-200 rounded-2xl px-4 py-3 text-sm text-gray-500 flex items-center gap-1.5">
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse delay-150" />
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse delay-300" />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about sales, stock, customers, or profits..."
              className="flex-1 bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-gray-800 placeholder-gray-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white p-2.5 rounded-xl transition-all shadow-md shadow-indigo-500/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
