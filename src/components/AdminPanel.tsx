import React, { useState } from 'react';
import { Package, ClipboardList, Trash2, Edit3, Plus, RotateCcw, AlertTriangle, CheckCircle, IndianRupee, BarChart3, Users, X, Eye } from 'lucide-react';
import { Product, Order, User } from '../types';

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onAddProduct: (prodData: Partial<Product>) => Promise<boolean>;
  onUpdateProduct: (productId: string, prodData: Partial<Product>) => Promise<boolean>;
  onDeleteProduct: (productId: string) => Promise<boolean>;
  onMarkDelivered: (orderId: string) => Promise<boolean>;
  currentUser: User | null;
}

export default function AdminPanel({
  products,
  orders,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onMarkDelivered,
  currentUser
}: AdminPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'products' | 'orders' | 'analytics'>('products');

  // Form states for creating/editing
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('99');
  const [image, setImage] = useState('');
  const [category, setCategory] = useState('Lifestyle');
  const [stock, setStock] = useState('10');
  const [formErr, setFormErr] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Selected order details visual
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <div className="p-5 bg-red-950/20 text-red-400 rounded-2xl max-w-sm mx-auto inline-block border border-red-900/30">
          <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-red-500" />
          <h2 className="font-sans font-bold text-sm uppercase">Access Forbidden</h2>
          <p className="text-xs mt-1 text-slate-400">Only administrative roles can view this panel.</p>
        </div>
      </div>
    );
  }

  // Analytics Metrics
  const grossRevenue = orders.filter(o => o.isPaid).reduce((acc, o) => acc + o.totalAmount, 0);
  const averageOrderVal = orders.length === 0 ? 0 : Math.round(grossRevenue / orders.length);
  const lowStockProducts = products.filter(p => p.stock <= 3);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr('');
    setFormSuccess('');

    if (!name.trim() || Number(price) <= 0 || Number(stock) < 0) {
      setFormErr('Please complete name, positive price, and valid stock level.');
      return;
    }

    const payload = {
      name,
      description,
      price: Number(price),
      image: image.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600',
      category,
      stock: Number(stock)
    };

    if (editId) {
      const ok = await onUpdateProduct(editId, payload);
      if (ok) {
        setFormSuccess('Product details updated successfully!');
        resetForm();
      } else {
        setFormErr('Failed to update product details on server.');
      }
    } else {
      const ok = await onAddProduct(payload);
      if (ok) {
        setFormSuccess('New product published successfully!');
        resetForm();
      } else {
        setFormErr('Failed to create new product.');
      }
    }
  };

  const startEdit = (p: Product) => {
    setEditId(p.id);
    setName(p.name);
    setDescription(p.description);
    setPrice(p.price.toString());
    setImage(p.image);
    setCategory(p.category);
    setStock(p.stock.toString());
    setIsEditing(true);
  };

  const resetForm = () => {
    setEditId(null);
    setName('');
    setDescription('');
    setPrice('99');
    setImage('');
    setCategory('Lifestyle');
    setStock('10');
    setIsEditing(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you absolutely sure you want to delete this product?')) {
      await onDeleteProduct(id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6" id="admin-panel-root">
      
      {/* Admin Title Block */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-5 text-slate-100">
        <div>
          <span className="font-mono text-[9px] font-bold text-rose-400 uppercase tracking-widest bg-rose-955/30 border border-rose-900/30 px-2.5 py-1 rounded-md animate-pulse">
            Management Area
          </span>
          <h1 className="font-sans font-black text-2xl text-slate-100 tracking-tight mt-1.5">
            Admin Console
          </h1>
        </div>

        {/* Console Nav Section */}
        <div className="flex items-center bg-slate-900 border border-slate-800 p-0.5 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveSubTab('products')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              activeSubTab === 'products' ? 'bg-indigo-600 text-white font-semibold accent-glow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Products ({products.length})
          </button>
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              activeSubTab === 'orders' ? 'bg-indigo-600 text-white font-semibold accent-glow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
              activeSubTab === 'analytics' ? 'bg-indigo-600 text-white font-semibold accent-glow' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Control Desk
          </button>
        </div>
      </div>

      {/* RENDER ANALYTICS MODULE */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-6 animate-fade-in" id="admin-analytics-view">
          
          {/* Numbers Dashboard */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-slate-100">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
              <div className="p-3 bg-emerald-950/40 rounded-xl text-emerald-400">
                <IndianRupee className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Gross Sales</span>
                <span className="font-mono text-lg font-black text-slate-100">₹{grossRevenue.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
              <div className="p-3 bg-indigo-950/40 rounded-xl text-indigo-400">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Orders Count</span>
                <span className="font-mono text-lg font-black text-slate-100">{orders.length} orders</span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
              <div className="p-3 bg-amber-950/30 rounded-xl text-amber-500">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Avg Order Value</span>
                <span className="font-mono text-lg font-black text-slate-100">₹{averageOrderVal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
              <div className="p-3 bg-purple-950/30 rounded-xl text-purple-400">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Products</span>
                <span className="font-mono text-lg font-black text-slate-100">{products.length} cataloged</span>
              </div>
            </div>
          </div>

          {/* Warnings Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Stock Level Alert */}
            <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900 space-y-3">
              <h3 className="font-sans font-bold text-xs uppercase tracking-wide text-slate-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Critical Inventory Warnings ({lowStockProducts.length})
              </h3>
              {lowStockProducts.length === 0 ? (
                <p className="text-slate-500 text-xs italic">All product models have comfortable volumes.</p>
              ) : (
                <div className="divide-y divide-slate-800 space-y-2">
                  {lowStockProducts.map(p => (
                    <div key={p.id} className="flex justify-between items-center text-xs py-1.5 first:pt-0">
                      <span className="font-semibold text-slate-100 truncate max-w-xs">{p.name}</span>
                      <span className="font-mono bg-red-950/40 text-red-400 px-2.5 py-0.5 rounded-lg border border-red-900/20">
                        {p.stock === 0 ? 'Out of Stock' : `${p.stock} remaining`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Platform accounts */}
            <div className="border border-slate-800 rounded-2xl p-5 bg-slate-900 space-y-3">
              <h3 className="font-sans font-bold text-xs uppercase tracking-wide text-slate-200 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-400" />
                Demo Workspace Accounts
              </h3>
              <div className="text-xs space-y-2">
                <p className="text-slate-400">Fast sign-in accounts initialized for evaluation:</p>
                <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-xl space-y-1.5 font-mono text-[11px] text-slate-300">
                  <div className="flex justify-between">
                    <span>Admin Profile:</span>
                    <span className="font-semibold text-slate-100">admin@gmail.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Customer Profile:</span>
                    <span className="font-semibold text-slate-100">user@gmail.com</span>
                  </div>
                  <p className="text-[10px] text-slate-550 font-sans italic pt-1 border-t border-slate-800/80">Passwords are auto-set to "admin123" and "user123" respectively.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER PRODUCTS CATALOGING MODULE */}
      {activeSubTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="admin-products-view">
          
          {/* List and Actions */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-sans font-bold text-xs text-slate-300 uppercase tracking-widest">Active Stock Details</h2>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold text-xs rounded-xl flex items-center gap-1 accent-glow"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              )}
            </div>

            <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900 shadow-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-sans font-bold">
                    <th className="p-4">Item Details</th>
                    <th className="p-4">Category</th>
                    <th className="p-4 text-right">Price</th>
                    <th className="p-4 text-center">In Stock</th>
                    <th className="p-4 text-center">Edit/Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-950/40 transition-colors" id={`admin-prod-tbl-${p.id}`}>
                      <td className="p-4 flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-slate-950 shrink-0 border border-slate-800" referrerPolicy="no-referrer" />
                        <div className="truncate max-w-[200px]">
                          <span className="font-semibold text-slate-100 block truncate">{p.name}</span>
                          <span className="text-[10px] text-slate-500 block truncate">{p.description}</span>
                        </div>
                      </td>
                      <td className="p-4 font-semibold text-slate-400">{p.category}</td>
                      <td className="p-4 text-right font-mono font-bold text-indigo-400">₹{p.price}</td>
                      <td className="p-4 text-center">
                        <span className={`font-mono font-semibold px-2.5 py-0.5 rounded-md text-[10px] ${
                          p.stock <= 3 
                            ? 'bg-red-950/40 text-red-400 border border-red-900/20' 
                            : 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/20'
                        }`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(p)}
                            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-100 border border-transparent hover:border-slate-700 rounded-md transition-all"
                            title="Edit Details"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id)}
                            className="p-1.5 hover:bg-rose-950/30 text-slate-500 hover:text-rose-400 border border-transparent hover:border-rose-900/20 rounded-md transition-all"
                            title="Delete item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Form Side Drawer/Card */}
          <div className="lg:col-span-4">
            {isEditing ? (
              <div className="border border-slate-800 rounded-3xl p-5 bg-slate-900 shadow-xl space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h3 className="font-sans font-black text-sm text-slate-100">
                    {editId ? 'Modify Product Specifications' : 'Publish New Product'}
                  </h3>
                  <button onClick={resetForm} className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Apex Chrono Watch"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-950/40 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-505 text-slate-100 placeholder-slate-600 focus:outline-hidden text-slate-100"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</label>
                    <textarea
                      placeholder="Product characteristics and specifications..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      className="w-full text-xs p-2.5 bg-slate-950/40 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-505 text-slate-100 placeholder-slate-600 focus:outline-hidden resize-none leading-relaxed text-slate-100"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Price (INR)</label>
                      <input
                        type="number"
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-950/40 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-505 text-slate-100 font-mono focus:outline-hidden"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Units in Stock</label>
                      <input
                        type="number"
                        required
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-950/40 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-505 text-slate-100 font-mono focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-950/40 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-505 text-slate-100 focus:outline-hidden text-slate-100"
                    >
                      <option value="Peripherals" className="bg-slate-900 text-slate-100">Peripherals</option>
                      <option value="Audio" className="bg-slate-900 text-slate-100">Audio</option>
                      <option value="Bags" className="bg-slate-900 text-slate-100">Bags</option>
                      <option value="Lifestyle" className="bg-slate-900 text-slate-100">Lifestyle</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Image CDN URL</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-950/40 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-505 text-slate-100 placeholder-slate-600 focus:outline-hidden"
                    />
                    <p className="text-[9px] text-slate-500">Provide any absolute jpg/png picture address link.</p>
                  </div>

                  {formErr && <p className="text-red-400 text-xs font-semibold animate-pulse">{formErr}</p>}
                  {formSuccess && <p className="text-emerald-400 text-xs font-semibold">{formSuccess}</p>}

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="w-1/2 py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-350 text-xs font-bold rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="w-1/2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg accent-glow"
                    >
                      {editId ? 'Apply Updates' : 'Publish Product'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="border border-slate-800 border-dashed rounded-3xl p-8 bg-slate-955/20 text-center space-y-3">
                <div className="w-12 h-12 bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400 shadow-xl">
                  <Package className="w-6 h-6 text-indigo-400" />
                </div>
                <h4 className="font-sans font-bold text-xs text-slate-300 leading-tight">Catalog operations</h4>
                <p className="font-sans text-xs text-slate-500 leading-relaxed max-w-sm">
                  Click on add product or editing actions to load database editors here. Add custom pricing, descriptions, and categories.
                </p>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 border border-slate-800 hover:border-slate-700 bg-slate-905 bg-slate-900 hover:bg-slate-850 text-slate-300 font-sans text-xs font-semibold rounded-xl transition-all"
                >
                  Create Product specifications
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* RENDER INCOMING SHIPMENTS/ORDERS MODULE */}
      {activeSubTab === 'orders' && (
        <div className="space-y-4 animate-fade-in" id="admin-orders-view">
          <div className="flex justify-between items-center text-xs">
            <h2 className="font-sans font-bold text-xs text-slate-300 uppercase tracking-widest">Client Order Histories</h2>
            <span className="font-mono text-slate-500">{orders.length} order entries total</span>
          </div>

          <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900 shadow-xl">
            {orders.length === 0 ? (
              <div className="text-center py-12 text-slate-500 font-sans text-xs">
                No orders registered on database yet.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-sans font-bold">
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4 text-center">Items Count</th>
                    <th className="p-4 text-right">Grand Total</th>
                    <th className="p-4 text-center">PaymentStatus</th>
                    <th className="p-4 text-center">In Transit / Deliveries</th>
                    <th className="p-4 text-center">Action Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 font-sans">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-950/40 transition-colors" id={`admin-ord-tbl-${o.id}`}>
                      <td className="p-4 font-mono font-bold text-indigo-400">{o.id}</td>
                      <td className="p-4 font-semibold text-slate-300">{o.userEmail}</td>
                      <td className="p-4 text-center font-mono text-slate-400">{o.orderItems.reduce((acc, i) => acc + i.quantity, 0)} items</td>
                      <td className="p-4 text-right font-mono font-bold text-slate-100">₹{o.totalAmount.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-center">
                        <span className={`font-mono text-[10px] font-bold px-2.5 py-1 rounded-lg ${
                          o.isPaid 
                            ? 'bg-emerald-950/40 text-emerald-450 text-emerald-400 border border-emerald-900/30' 
                            : 'bg-rose-950/40 text-rose-455 text-rose-450 text-rose-400 border border-rose-900/30 animate-pulse'
                        }`}>
                          {o.isPaid ? 'PAID' : 'PENDING'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`font-sans text-[10px] font-bold px-2 py-0.5 rounded-sm ${
                          o.status === 'Delivered' 
                            ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-900/30' 
                            : 'bg-amber-950/50 text-amber-500 border border-amber-900/20'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingOrder(o)}
                            className="p-2 bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Receipt breakdown"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {o.status !== 'Delivered' && (
                            <button
                              type="button"
                              onClick={async () => {
                                if (confirm(`Mark shipment ${o.id} as dispatched and delivered?`)) {
                                  await onMarkDelivered(o.id);
                                }
                              }}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold transition-all shadow-md accent-glow"
                            >
                              Dispatch
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* RECEIPT DETAIL MODAL DISPLAY */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-955/60 backdrop-blur-xs" onClick={() => setViewingOrder(null)} />
          <div className="bg-slate-900 rounded-3xl w-full max-w-md shadow-2xl relative z-10 overflow-hidden border border-slate-850">
            
            <div className="bg-slate-950 p-5 flex justify-between items-center border-b border-slate-800/60">
              <div>
                <span className="font-mono text-[9px] font-bold text-indigo-400 block tracking-widest uppercase mb-0.5">Order Invoice Detail</span>
                <span className="font-mono text-sm font-black text-slate-100">{viewingOrder.id}</span>
              </div>
              <button 
                onClick={() => setViewingOrder(null)} 
                className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1.5 text-xs">
                <p className="text-slate-500 font-bold block text-[10px] uppercase tracking-wider">Mailing Address</p>
                <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-3 text-slate-300">
                  <p className="font-semibold text-slate-100">{viewingOrder.userName} ({viewingOrder.userEmail})</p>
                  <p className="mt-0.5 text-slate-400">{viewingOrder.shippingAddress.address}</p>
                  <p className="text-slate-400">{viewingOrder.shippingAddress.city}, {viewingOrder.shippingAddress.postalCode}</p>
                  <p className="text-slate-400">{viewingOrder.shippingAddress.country}</p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="text-slate-500 font-bold block text-[10px] uppercase tracking-wider">Purchase Lines</p>
                <div className="divide-y divide-slate-800 bg-slate-950/20 border border-slate-800/50 rounded-xl p-3.5">
                  {viewingOrder.orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between py-2 first:pt-0 last:pb-0 text-slate-300">
                      <div>
                        <span className="font-semibold text-slate-100 block">{item.name}</span>
                        <span className="text-slate-500 font-mono text-[10px]">Qty: {item.quantity} x ₹{item.price}</span>
                      </div>
                      <span className="font-mono font-bold text-slate-100">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-between items-center font-sans">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Transaction Value</span>
                <span className="font-mono text-base font-black text-indigo-400">₹{viewingOrder.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
