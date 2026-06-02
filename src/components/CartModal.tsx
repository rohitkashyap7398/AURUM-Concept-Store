import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, CreditCard, ShoppingBag, MapPin, Truck } from 'lucide-react';
import { CartItem, ShippingAddress } from '../types';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: (address: ShippingAddress) => void;
  isProcessing: boolean;
}

export default function CartModal({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  isProcessing
}: CartModalProps) {
  const [address, setAddress] = useState('Flat 4B, Emerald Heights, MG Road');
  const [city, setCity] = useState('Mumbai');
  const [postalCode, setPostalCode] = useState('400001');
  const [country, setCountry] = useState('India');
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  if (!isOpen) return null;

  // Pricing calculations
  const itemsSubtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const shippingFee = itemsSubtotal === 0 ? 0 : (itemsSubtotal > 500 ? 0 : 49);
  const taxAmount = Math.round(itemsSubtotal * 0.18); // 18% GST (standard in India)
  const totalAmount = itemsSubtotal + shippingFee + taxAmount;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !city || !postalCode || !country) {
      alert('Please fill out all shipping details.');
      return;
    }
    onCheckout({ address, city, postalCode, country });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="cart-modal-container">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-slate-900 shadow-2xl flex flex-col h-full rounded-l-3xl overflow-hidden border-l border-slate-800 text-slate-100">
          
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-indigo-400" />
              <h2 className="text-base font-bold font-sans text-slate-100">Your Shopping Cart</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
              id="close-cart-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Contents */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6" id="cart-modal-body">
            {cartItems.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-full text-indigo-400 animate-pulse accent-glow">
                  <ShoppingBag className="w-12 h-12" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-sm text-slate-100">Cart is empty</h3>
                  <p className="font-sans text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                    Explore our curated collection of lifestyle design objects and peripheral items to add here.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-xs font-semibold rounded-xl transition-all accent-glow"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex gap-4 p-3.5 bg-slate-950/40 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all relative group"
                    id={`cart-item-${item.product.id}`}
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-16 h-16 rounded-xl object-cover bg-slate-950 shrink-0 border border-slate-800/60"
                      referrerPolicy="no-referrer"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-sans font-semibold text-xs text-slate-100 truncate mb-0.5">
                        {item.product.name}
                      </h4>
                      <p className="font-mono text-[11px] font-medium text-indigo-455 text-indigo-400 mb-2">
                        ₹{item.product.price.toLocaleString('en-IN')}
                      </p>

                      <div className="flex items-center justify-between">
                        {/* Quantity controls */}
                        <div className="flex items-center border border-slate-800 rounded-lg bg-slate-900 p-0.5 scale-90 -ml-1">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-100 transition-all"
                            disabled={item.quantity <= 1}
                            id={`qty-minus-${item.product.id}`}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono font-bold text-xs text-slate-200 px-2.5">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-100 transition-all"
                            disabled={item.quantity >= item.product.stock}
                            id={`qty-plus-${item.product.id}`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Subtotal of item */}
                        <span className="font-mono text-xs font-bold text-slate-100">
                          ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => onRemoveItem(item.product.id)}
                      className="absolute top-2.5 right-2.5 p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-950/40 rounded-lg transition-all"
                      id={`cart-remove-${item.product.id}`}
                      title="Remove product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* Shipping Form Block */}
                <div className="border border-slate-800 bg-slate-950/65 rounded-2xl p-4 mt-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="flex items-center gap-1.5 font-sans font-bold text-[11px] text-slate-300 uppercase tracking-widest">
                      <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                      Shipping Destination
                    </span>
                    <button
                      onClick={() => setIsEditingAddress(!isEditingAddress)}
                      className="font-sans text-[11px] font-bold text-indigo-400 hover:text-indigo-305 hover:underline"
                    >
                      {isEditingAddress ? 'Done' : 'Change'}
                    </button>
                  </div>

                  {!isEditingAddress ? (
                    <div className="space-y-1 text-xs font-sans text-slate-400">
                      <p className="font-medium text-slate-200">{address}</p>
                      <p>{city}, {postalCode}</p>
                      <p>{country} (Standard Delivery)</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Local Address</label>
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full text-xs p-2 border border-slate-800 rounded-xl bg-slate-900 focus:ring-1 focus:ring-indigo-500 text-slate-100 focus:outline-hidden"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">City</label>
                          <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full text-xs p-2 border border-slate-800 rounded-xl bg-slate-900 focus:ring-1 focus:ring-indigo-500 text-slate-100 focus:outline-hidden"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Pin Code</label>
                          <input
                            type="text"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            className="w-full text-xs p-2 border border-slate-800 rounded-xl bg-slate-900 focus:ring-1 focus:ring-indigo-500 text-slate-100 focus:outline-hidden"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Checkout Footer Calculation */}
          {cartItems.length > 0 && (
            <div className="bg-slate-950 border-t border-slate-800 p-6 space-y-4 shrink-0" id="cart-footer">
              <div className="space-y-1.5 text-xs font-sans text-slate-400">
                <div className="flex justify-between">
                  <span>Cart Subtotal</span>
                  <span className="font-mono text-slate-200 font-medium">₹{itemsSubtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    Tax / GST (18%)
                  </span>
                  <span className="font-mono text-slate-200 font-medium">₹{taxAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-indigo-400" />
                    Shipping
                  </span>
                  {shippingFee === 0 ? (
                    <span className="text-emerald-400 border border-emerald-950/30 px-2 py-0.5 rounded-sm bg-emerald-950/20 font-bold font-mono uppercase tracking-wider text-[10px]">Free Delivery</span>
                  ) : (
                    <span className="font-mono text-slate-200 font-medium text-xs">₹{shippingFee}</span>
                  )}
                </div>
                {shippingFee > 0 && (
                  <p className="text-[10px] text-amber-500 italic">Add ₹{Math.max(0, 501 - itemsSubtotal)} more for FREE shipping</p>
                )}
                
                <div className="pt-3 border-t border-slate-800/80 flex justify-between text-sm font-sans font-bold text-slate-100">
                  <span className="text-[13px] font-extrabold uppercase tracking-wide">Total Order Amt</span>
                  <span className="font-mono text-base text-indigo-400 font-black">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Secure payment action */}
              <button
                onClick={handleCheckoutSubmit}
                disabled={isProcessing}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-sans font-semibold text-xs rounded-2xl flex items-center justify-center gap-2.5 transition-all shadow-lg active:scale-98 accent-glow"
                id="initiate-checkout-btn"
              >
                <CreditCard className="w-4 h-4" />
                <span>{isProcessing ? 'Contacting Payment Gateway...' : 'Pay with Razorpay'}</span>
              </button>
              
              <div className="flex items-center justify-center gap-1 text-[10px] text-slate-500 font-sans font-semibold tracking-wide uppercase">
                <span className="text-xs">🔒</span> SECURE TRANSACTION powered by RAZORPAY
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
