import React from 'react';
import { X, CheckCircle, Clock, Truck, MapPin, Tag } from 'lucide-react';
import { Order } from '../types';

interface OrderReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

export default function OrderReceiptModal({ order, onClose }: OrderReceiptModalProps) {
  if (!order) return null;

  const formatDate = (isoStr: string) => {
    try {
      return new Date(isoStr).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoStr;
    }
  };

  const statusIcons = {
    'Pending': <Clock className="w-4 h-4 text-amber-450 text-amber-400" />,
    'Paid': <CheckCircle className="w-4 h-4 text-emerald-450 text-emerald-400" />,
    'Processing': <Clock className="w-4 h-4 text-indigo-400" />,
    'Shipped': <Truck className="w-4 h-4 text-indigo-500" />,
    'Delivered': <CheckCircle className="w-4 h-4 text-emerald-500" />,
    'Cancelled': <X className="w-4 h-4 text-rose-500" />
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={onClose} />

      {/* Modal box */}
      <div className="bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl relative z-10 overflow-hidden border border-slate-800 animate-scale-in">
        
        {/* Header receipt badge styling */}
        <div className="bg-slate-950 text-slate-200 p-6 justify-between flex items-center border-b border-slate-800/80">
          <div>
            <span className="font-mono text-[9px] uppercase tracking-widest text-indigo-400">Purchase Receipt Invoice</span>
            <h2 className="font-sans font-black text-lg tracking-tight mt-1 text-slate-100">{order.id}</h2>
            <p className="text-slate-500 text-[11px] font-mono mt-0.5">{formatDate(order.createdAt)}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-850 hover:bg-slate-800 text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Invoice lines */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Status block info */}
          <div className="grid grid-cols-2 gap-3 pb-4 border-b border-slate-800">
            <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-3.5 space-y-1">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Shipment Status</span>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                {statusIcons[order.status] || <Clock className="w-4 h-4" />}
                <span>{order.status}</span>
              </div>
            </div>

            <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-3.5 space-y-1">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Billing Status</span>
              <span className={`inline-block font-mono text-[10px] font-bold px-2 py-0.5 rounded-md ${
                order.isPaid 
                  ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30' 
                  : 'bg-rose-950/40 text-rose-400 border border-rose-900/30 font-semibold'
              }`}>
                {order.isPaid ? 'PAID / SETTLED' : 'PENDING'}
              </span>
            </div>
          </div>

          {/* Delivery values */}
          <div className="space-y-2">
            <span className="flex items-center gap-1.5 font-sans font-bold text-[10px] text-slate-500 uppercase tracking-widest">
              <MapPin className="w-3.5 h-3.5 text-indigo-400" />
              Delivery Destination
            </span>
            <div className="p-3 bg-slate-950/40 rounded-2xl border border-slate-800 text-xs text-slate-300 leading-relaxed font-sans">
              <p className="font-semibold text-slate-100">{order.userName} ({order.userEmail})</p>
              <p className="mt-0.5 text-slate-400">{order.shippingAddress.address}</p>
              <p className="text-slate-400">{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
              <p className="text-slate-400">{order.shippingAddress.country}</p>
            </div>
          </div>

          {/* Purchased Items List */}
          <div className="space-y-3">
            <span className="flex items-center gap-1.5 font-sans font-bold text-[10px] text-slate-500 uppercase tracking-widest">
              <Tag className="w-3 h-3 text-indigo-400" />
              Item Spec Breakdowns
            </span>

            <div className="divide-y divide-slate-800 border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/20">
              {order.orderItems.map((item) => (
                <div key={item.id} className="p-3 hover:bg-slate-850/40 transition-colors flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-lg bg-slate-900 border border-slate-850" referrerPolicy="no-referrer" />
                    <div className="min-w-0">
                      <span className="font-sans font-semibold text-xs text-slate-100 block truncate">{item.name}</span>
                      <span className="font-mono text-[10px] text-slate-500 block">{item.quantity} units x ₹{item.price.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-100">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Receipts Totaling Footer */}
          <div className="bg-slate-950 rounded-2xl p-4 flex items-center justify-between border border-slate-800 mt-2">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider">Payments Method</span>
              <span className="font-sans text-xs font-bold text-slate-200 mt-0.5 block">Razorpay Settlement</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider">Gross Capital Debited</span>
              <span className="font-mono text-base font-black text-indigo-455 text-indigo-400 block">₹{order.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {order.paymentId && (
            <div className="p-2 border border-dashed border-slate-800 text-center rounded-xl font-mono text-[9px] text-slate-500 flex items-center justify-center gap-1">
              <span>Razorpay Txn ID: {order.paymentId}</span>
              {order.razorpayOrderId && <span>| Order ID: {order.razorpayOrderId}</span>}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
