import React from 'react';
import { Star, Plus, Eye } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: React.Key;
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart, onQuickView }: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;

  return (
    <div 
      className="group bg-slate-900/60 rounded-2xl border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90 shadow-xl shadow-black/10 hover:shadow-indigo-500/5 transition-all duration-300 flex flex-col overflow-hidden" 
      id={`product-card-${product.id}`}
    >
      {/* Product Image Panel */}
      <div className="relative aspect-4/3 bg-slate-950 overflow-hidden cursor-pointer" onClick={() => onQuickView(product)}>
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"
          referrerPolicy="no-referrer"
          id={`product-img-${product.id}`}
        />
        
        {/* Out of Stock banner */}
        {isOutOfStock ? (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-slate-900 border border-slate-850 text-red-400 font-mono text-[10px] font-bold tracking-widest px-3 py-1.5 rounded-lg uppercase">
              Sold Out
            </span>
          </div>
        ) : product.stock <= 3 ? (
          <span className="absolute top-3 left-3 bg-red-950/80 text-red-400 border border-red-900/30 font-mono text-[9px] font-bold tracking-wider px-2 py-1 rounded-md uppercase backdrop-blur-xs">
            Only {product.stock} Left
          </span>
        ) : null}

        {/* Hover trigger - quick look */}
        <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-350 flex items-center justify-center gap-2">
          <button 
            type="button"
            className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all accent-glow"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Category tag */}
        <span className="absolute bottom-3 left-3 bg-slate-950/95 backdrop-blur-xs text-indigo-400 font-sans text-[10px] font-bold px-2.5 py-1 rounded-lg border border-slate-800">
          {product.category}
        </span>
      </div>

      {/* Product Info Block */}
      <div className="p-4 flex flex-col flex-1" id={`product-info-${product.id}`}>
        <div className="flex items-center justify-between mb-1">
          {/* Star ratings */}
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="font-mono text-[11px] font-medium text-slate-300">{product.rating || 'N/A'}</span>
            <span className="text-slate-500 text-[10px]">({product.numReviews})</span>
          </div>
        </div>

        <h3 
          className="font-sans font-bold text-sm text-slate-100 hover:text-indigo-400 transition-colors cursor-pointer line-clamp-1 mb-1.5"
          onClick={() => onQuickView(product)}
        >
          {product.name}
        </h3>

        <p className="text-slate-400 font-sans text-xs line-clamp-2 mb-4 flex-1 leading-relaxed">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-800/80">
          {/* Price */}
          <div>
            <span className="text-[10px] text-slate-500 font-sans block leading-none">Price</span>
            <span className="font-mono text-base font-bold text-indigo-400">₹{product.price.toLocaleString('en-IN')}</span>
          </div>

          {/* Quick Cart */}
          <button
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-sans transition-all active:scale-95 ${
              isOutOfStock
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/10 accent-glow'
            }`}
            id={`product-add-${product.id}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}
