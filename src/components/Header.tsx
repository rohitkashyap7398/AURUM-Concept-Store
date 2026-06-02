import React from 'react';
import { ShoppingBag, User, LogOut, ShieldCheck, Search, ShoppingCart } from 'lucide-react';
import { User as UserType } from '../types';

interface HeaderProps {
  user: UserType | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  onOpenCart: () => void;
  cartCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectCategory: (category: string) => void;
  selectedCategory: string;
  activeView: 'shop' | 'admin' | 'orders';
  setActiveView: (view: 'shop' | 'admin' | 'orders') => void;
}

export default function Header({
  user,
  onLogout,
  onOpenAuth,
  onOpenCart,
  cartCount,
  searchQuery,
  setSearchQuery,
  onSelectCategory,
  selectedCategory,
  activeView,
  setActiveView,
}: HeaderProps) {
  const categories = ['All', 'Peripherals', 'Audio', 'Bags', 'Lifestyle'];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 shadow-lg" id="main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => { setActiveView('shop'); setSearchQuery(''); onSelectCategory('All'); }}>
            <div className="bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 p-2 rounded-xl accent-glow" id="logo-icon">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="font-sans font-black text-lg tracking-tight text-indigo-400 block leading-none">AURUM</span>
              <span className="font-mono text-[9px] text-slate-400 block tracking-widest uppercase">Concept Store</span>
            </div>
          </div>

          {/* Search bar inside header */}
          {activeView === 'shop' && (
            <div className="hidden md:flex items-center flex-1 max-w-md relative" id="header-search-container">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Search premium products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-800 rounded-xl bg-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500/80 transition-all text-slate-100 placeholder-slate-500"
                id="search-input-desktop"
              />
            </div>
          )}

          {/* Actions & Profiles */}
          <div className="flex items-center gap-2 sm:gap-4 ml-auto shrink-0" id="header-actions">
            {/* View Selector for Admin/User */}
            {user && (
              <div className="flex items-center bg-slate-900 border border-slate-805 p-0.5 rounded-xl text-xs font-medium mr-1">
                <button
                  onClick={() => setActiveView('shop')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    activeView === 'shop'
                      ? 'bg-indigo-600 text-white font-semibold accent-glow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="tab-shop"
                >
                  Shop
                </button>
                <button
                  onClick={() => setActiveView('orders')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    activeView === 'orders'
                      ? 'bg-indigo-600 text-white font-semibold accent-glow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="tab-orders"
                >
                  My Orders
                </button>
                {user.role === 'admin' && (
                  <button
                    onClick={() => setActiveView('admin')}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all ${
                      activeView === 'admin'
                        ? 'bg-rose-600 text-white font-semibold shadow-md'
                        : 'text-slate-400 hover:text-rose-400'
                    }`}
                    id="tab-admin"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Admin
                  </button>
                )}
              </div>
            )}

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="p-2.5 rounded-xl border border-slate-800 text-slate-300 bg-slate-900/60 hover:bg-slate-800 hover:text-white transition-all relative flex items-center"
              id="header-cart-btn"
            >
              <ShoppingCart className="w-5 h-5 text-indigo-400" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white font-mono font-medium text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-950 animate-scale-in accent-glow">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Session Handler */}
            {user ? (
              <div className="flex items-center gap-2 border-l border-slate-800 pl-4" id="header-user-info">
                <div className="text-right hidden sm:block">
                  <span className="font-sans font-semibold text-xs text-slate-100 block">{user.name}</span>
                  <span className="font-mono text-[9px] text-indigo-400 block uppercase tracking-wider">{user.role}</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-950/40 transition-all"
                  id="header-logout-btn"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2 px-4 py-2 border border-indigo-500 text-indigo-400 font-sans font-semibold text-sm rounded-xl bg-indigo-600/10 hover:bg-indigo-600 hover:text-white transition-all duration-200 accent-glow"
                id="header-login-btn"
              >
                <User className="w-4 h-4" />
                <span>Join/Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Secondary Category bar */}
        {activeView === 'shop' && (
          <div className="border-t border-slate-800 py-2.5 flex items-center overflow-x-auto gap-2 no-scrollbar" id="category-navigation">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`px-4 py-1.5 rounded-xl font-sans text-xs font-semibold shrink-0 transition-all ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'bg-slate-900 border border-slate-800/85 text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                }`}
                id={`category-btn-${cat}`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
