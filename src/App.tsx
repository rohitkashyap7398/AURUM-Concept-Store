import React, { useState, useEffect } from 'react';
import { ShoppingBag, Star, ShoppingCart, Lock, ArrowRight, ShieldCheck, X, Trash2, Calendar, ClipboardList, CheckCircle, Clock, Sparkles, Zap, Award, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem, Order, User, ShippingAddress } from './types';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import CartModal from './components/CartModal';
import AuthModal from './components/AuthModal';
import AdminPanel from './components/AdminPanel';
import ReviewSection from './components/ReviewSection';
import OrderReceiptModal from './components/OrderReceiptModal';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const HERO_BANNER_IMG = '/src/assets/images/hero_banner_1779962841397.png';

const HERO_SLIDES = [
  {
    id: 0,
    badge: '🚀 Exclusive Curations',
    title: 'Refined Lifestyle Design Items.',
    subtitle: 'Enhance your creative home workspaces with our hand-assembled collection of mechanical keyboards, ANC acoustics, and physical design accessories.',
    cta: 'Browse Shelf Catalog (100+ Items)',
    badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    btnColor: 'bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/25',
    titleGradient: 'from-slate-100 via-indigo-200 to-indigo-100',
    overlayColor: 'from-indigo-900/30',
  },
  {
    id: 1,
    badge: '🔥 New Arrivals',
    title: 'Premium Audio & Acoustics Collection.',
    subtitle: 'Immerse yourself in studio-grade sound. Explore our curated ANC headphones and high-fidelity speakers for the discerning audiophile.',
    cta: 'Shop Audio Gear',
    badgeColor: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
    btnColor: 'bg-violet-600 hover:bg-violet-500 hover:shadow-violet-500/25',
    titleGradient: 'from-slate-100 via-violet-200 to-purple-100',
    overlayColor: 'from-violet-900/30',
  },
  {
    id: 2,
    badge: '⚡ Limited Edition',
    title: 'Mechanical Keyboards — Built for Creators.',
    subtitle: 'Tactile. Precise. Unmistakably you. Our curated mechanical keyboards blend aesthetics with performance for the ultimate typing experience.',
    cta: 'Explore Keyboards',
    badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    btnColor: 'bg-emerald-600 hover:bg-emerald-500 hover:shadow-emerald-500/25',
    titleGradient: 'from-slate-100 via-emerald-200 to-teal-100',
    overlayColor: 'from-emerald-900/30',
  },
];


export default function App() {
  // Session States
  const [user, setUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('aurum_user');
    return cached ? JSON.parse(cached) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('aurum_token');
  });

  // Database States
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // Filter and Sorting States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOption, setSortOption] = useState('default');

  // Cart States
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const cached = localStorage.getItem('aurum_cart');
    return cached ? JSON.parse(cached) : [];
  });

  // UI modal togglers
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<Order | null>(null);
  const [activeView, setActiveView] = useState<'shop' | 'admin' | 'orders'>('shop');

  // Checkout process states
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  
  // Custom Dynamic Simulator States (Highly functional fallback for non-script-load environments)
  const [simulatedGatewayOrder, setSimulatedGatewayOrder] = useState<any | null>(null);
  const [simulatedCardNumber, setSimulatedCardNumber] = useState('4532 7150 9924 1056');
  const [simulatedCVV, setSimulatedCVV] = useState('321');
  const [simulatedOTP, setSimulatedOTP] = useState('');
  const [isOTPSent, setIsOTPSent] = useState(false);
  const [simulatedPaymentError, setSimulatedPaymentError] = useState('');

  // Hero Slider State
  const [activeSlide, setActiveSlide] = useState(0);
  const [sliderDirection, setSliderDirection] = useState(1);

  // Auto-play slider
  useEffect(() => {
    const timer = setInterval(() => {
      setSliderDirection(1);
      setActiveSlide(prev => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Persist objects inside local storages
  useEffect(() => {
    if (user) {
      localStorage.setItem('aurum_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('aurum_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('aurum_token', token);
    } else {
      localStorage.removeItem('aurum_token');
    }
  }, [token]);

  useEffect(() => {
    localStorage.setItem('aurum_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Fetch catalog products
  const fetchProducts = async () => {
    setIsLoadingProducts(true);
    try {
      let url = '/api/products';
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);
      if (sortOption && sortOption !== 'default') params.append('sort', sortOption);
      
      const queryStr = params.toString();
      if (queryStr) url += `?${queryStr}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error('Failed to query products catalog:', e);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // Fetch customer/admin history
  const fetchOrders = async () => {
    if (!token) return;
    try {
      const endpoint = user?.role === 'admin' && activeView === 'admin' 
        ? '/api/admin/orders' 
        : '/api/orders/my-orders';

      const res = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error('Error fetching transactional lists:', e);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [searchQuery, selectedCategory, sortOption]);

  useEffect(() => {
    fetchOrders();
  }, [token, user, activeView]);

  // Handle Authentication functions
  const handleLogin = async (email: string, pass: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setToken(data.token);
        return true;
      }
    } catch (e) {
      console.error('Login action crashed:', e);
    }
    return false;
  };

  const handleRegister = async (name: string, email: string, pass: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: pass })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setToken(data.token);
        return true;
      }
    } catch (e) {
      console.error('Register action crashed:', e);
    }
    return false;
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('aurum_user');
    localStorage.removeItem('aurum_token');
    setActiveView('shop');
    setOrders([]);
  };

  // Product reviews publishing
  const handleAddReview = async (productId: string, rating: number, comment: string): Promise<boolean> => {
    if (!token) return false;
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating, comment })
      });
      if (res.ok) {
        // Reload product list or active view
        fetchProducts();
        if (quickViewProduct && quickViewProduct.id === productId) {
          const detailRes = await fetch(`/api/products/${productId}`);
          if (detailRes.ok) {
            const updatedProd = await detailRes.json();
            setQuickViewProduct(updatedProd);
          }
        }
        return true;
      }
    } catch (e) {
      console.error('Failed to publish comments:', e);
    }
    return false;
  };

  // Cart operations
  const handleAddToCart = (product: Product) => {
    const existing = cartItems.find((item) => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        alert('Cannot add more units. Inventory limit reached.');
        return;
      }
      setCartItems(
        cartItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCartItems([...cartItems, { product, quantity: 1 }]);
    }
  };

  const handleUpdateCartQuantity = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCartItems(
      cartItems.map((i) => (i.product.id === productId ? { ...i, quantity: newQty } : i))
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems(cartItems.filter((i) => i.product.id !== productId));
  };

  // Load Razorpay dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.id = 'razorpay-checkout-script';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      if (!document.getElementById('razorpay-checkout-script')) {
        document.body.appendChild(script);
      } else {
        resolve(true); // Already loaded
      }
    });
  };

  // Checkout process trigger
  const handleCheckout = async (shippingAddress: ShippingAddress) => {
    if (!user) {
      setIsCartOpen(false);
      setIsAuthOpen(true);
      return;
    }

    setIsProcessingCheckout(true);
    try {
      // Step 1: Submit local order lines to Express DB
      const itemsAmount = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
      const deliveryFee = itemsAmount > 500 ? 0 : 49;
      const taxFee = Math.round(itemsAmount * 0.18);
      const invoiceGrandTotal = itemsAmount + deliveryFee + taxFee;

      const orderPayload = {
        orderItems: cartItems.map((item) => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          image: item.product.image,
          quantity: item.quantity
        })),
        shippingAddress,
        totalAmount: invoiceGrandTotal
      };

      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });

      if (!orderRes.ok) {
        throw new Error('Could not submit shopping cart structure.');
      }

      const localOrder: Order = await orderRes.json();

      // Step 2: Request Razorpay Transaction from server
      const paymentOrderRes = await fetch('/api/payments/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: invoiceGrandTotal,
          orderId: localOrder.id
        })
      });

      if (!paymentOrderRes.ok) {
        throw new Error('Could not initialize payment options.');
      }

      const paymentOptions = await paymentOrderRes.json();

      // Check if server specified the transaction is in SANDBOX simulation fallback
      if (paymentOptions.simulated) {
        // Launch custom, gorgeous in-app Razorpay Simulator UI
        setSimulatedGatewayOrder({
          ...paymentOptions,
          localOrderId: localOrder.id,
          grandTotal: invoiceGrandTotal
        });
        setIsCartOpen(false);
        setIsProcessingCheckout(false);
        return;
      }

      // Step 3: Trigger real Razorpay modal if available and successfully loaded
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded || !window.Razorpay) {
        console.warn('Real Razorpay script failed client block policy. Falling back to secure simulated checkout overlay.');
        setSimulatedGatewayOrder({
          ...paymentOptions,
          simulated: true, // Force fallback simulation
          localOrderId: localOrder.id,
          grandTotal: invoiceGrandTotal
        });
        setIsCartOpen(false);
        setIsProcessingCheckout(false);
        return;
      }

      // Initialize real Razorpay handler options
      const activeOptions = {
        key: paymentOptions.key,
        amount: paymentOptions.amount,
        currency: paymentOptions.currency || 'INR',
        name: 'AURUM STORE',
        description: `Order checkout billing for ${localOrder.id}`,
        order_id: paymentOptions.id,
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: '#171717',
        },
        handler: async function (verifiedResponse: any) {
          try {
            const verificationPayload = {
              razorpay_order_id: verifiedResponse.razorpay_order_id,
              razorpay_payment_id: verifiedResponse.razorpay_payment_id,
              razorpay_signature: verifiedResponse.razorpay_signature,
              orderId: localOrder.id,
              isSimulated: false
            };

            const checkRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify(verificationPayload)
            });

            if (checkRes.ok) {
              setCartItems([]);
              setIsCartOpen(false);
              fetchOrders();
              fetchProducts();
              // Load the paid invoice details
              const updatedInvoice = await fetch(`/api/orders/${localOrder.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
              }).then(r => r.json());
              setSelectedReceiptOrder(updatedInvoice);
              alert('Congratulations! Your Razorpay payment was confirmed.');
            } else {
              alert('Razorpay payment signature checklist failed.');
            }
          } catch (verifyErr) {
            console.error('Verification query crashed:', verifyErr);
          }
        },
        modal: {
          ondismiss: function () {
            setIsProcessingCheckout(false);
          }
        }
      };

      const rpWidget = new window.Razorpay(activeOptions);
      rpWidget.open();

    } catch (err: any) {
      alert(`Checkout failed: ${err.message || err}`);
    } finally {
      setIsProcessingCheckout(false);
    }
  };

  // Simulated Payment Modal submit
  const handleSimulatedPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSimulatedPaymentError('');

    if (simulatedCardNumber.replace(/\s/g, '').length < 16) {
      setSimulatedPaymentError('Please fulfill structural 16-digit Card parameters.');
      return;
    }

    if (!isOTPSent) {
      setIsOTPSent(true);
      return; // Stop to check mock OTP code
    }

    if (simulatedOTP !== '1234') {
      setSimulatedPaymentError('Incorrect SMS OTP token. Provide the sandbox code: 1234');
      return;
    }

    // Submit mock verification request to backend
    try {
      const verificationPayload = {
        razorpay_order_id: simulatedGatewayOrder.id,
        razorpay_payment_id: `pay_sim_${Math.random().toString(36).substr(2, 9)}`,
        orderId: simulatedGatewayOrder.localOrderId,
        isSimulated: true
      };

      const checkRes = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(verificationPayload)
      });

      if (checkRes.ok) {
        setCartItems([]);
        const placedId = simulatedGatewayOrder.localOrderId;
        
        // Reset states
        setSimulatedGatewayOrder(null);
        setIsOTPSent(false);
        setSimulatedOTP('');
        
        // Refresh systems
        fetchOrders();
        fetchProducts();

        // Query final Paid Receipt to show on overlay
        const receiptInvoice = await fetch(`/api/orders/${placedId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }).then(r => r.json());
        setSelectedReceiptOrder(receiptInvoice);
      } else {
        setSimulatedPaymentError('Service registration error on verifying signature.');
      }
    } catch (verifyErr) {
      setSimulatedPaymentError('Server verification route un-reachable.');
    }
  };

  // Admin panel catalog manipulations callbacks
  const handleAdminAddProduct = async (prodData: Partial<Product>): Promise<boolean> => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(prodData)
      });
      if (res.ok) {
        fetchProducts();
        return true;
      }
    } catch (e) {
      console.error('Admin adding failed:', e);
    }
    return false;
  };

  const handleAdminUpdateProduct = async (prodId: string, prodData: Partial<Product>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/products/${prodId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(prodData)
      });
      if (res.ok) {
        fetchProducts();
        return true;
      }
    } catch (e) {
      console.error('Admin update failed:', e);
    }
    return false;
  };

  const handleAdminDeleteProduct = async (prodId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/products/${prodId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchProducts();
        return true;
      }
    } catch (e) {
      console.error('Admin delete failed:', e);
    }
    return false;
  };

  const handleAdminMarkDelivered = async (orderId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/orders/${orderId}/deliver`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchOrders();
        return true;
      }
    } catch (e) {
      console.error('Error dispatching order delivery:', e);
    }
    return false;
  };

  // Formatting helper
  const formatDateSimple = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString();
    } catch {
      return iso;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden" id="app-root-frame">
      
      {/* Dynamic Ambient Background Lights */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-[60vh] right-1/4 w-80 h-80 bg-fuchsia-600/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Master Navigation Block */}
      <Header
        user={user}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSelectCategory={setSelectedCategory}
        selectedCategory={selectedCategory}
        activeView={activeView}
        setActiveView={setActiveView}
      />

      {/* Primary Dashboard Area Wrapper */}
      <main className="flex-1 mt-2">
        {activeView === 'shop' && (
          <div className="space-y-12 pb-16">
            
            {/* ===== HERO SLIDER ===== */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl min-h-[360px] md:min-h-[440px]">
                
                {/* Slides */}
                <AnimatePresence mode="wait" custom={sliderDirection}>
                  {HERO_SLIDES.map((slide, idx) =>
                    idx === activeSlide ? (
                      <motion.div
                        key={slide.id}
                        custom={sliderDirection}
                        initial={{ opacity: 0, x: sliderDirection * 80 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: sliderDirection * -80 }}
                        transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
                        className="absolute inset-0 flex items-center p-8 md:p-16"
                      >
                        {/* Background image */}
                        <div className="absolute inset-0 z-0">
                          <img
                            src={HERO_BANNER_IMG}
                            alt="Hero background"
                            className="w-full h-full object-cover opacity-30 filter brightness-60"
                            referrerPolicy="no-referrer"
                          />
                          <div className={`absolute inset-0 bg-gradient-to-r ${slide.overlayColor} via-slate-950/80 to-slate-950`} />
                          {/* Animated decorative orb */}
                          <motion.div
                            animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.25, 0.15] }}
                            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                            className="absolute right-24 top-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-3xl bg-current opacity-15 pointer-events-none"
                            style={{ color: slide.overlayColor.includes('violet') ? '#7c3aed' : slide.overlayColor.includes('emerald') ? '#059669' : '#4f46e5' }}
                          />
                        </div>

                        {/* Content */}
                        <div className="relative z-10 max-w-lg space-y-5">
                          <motion.span
                            initial={{ scale: 0.85, opacity: 0, y: 8 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            transition={{ delay: 0.15, duration: 0.4 }}
                            className={`font-mono text-xs uppercase font-extrabold tracking-widest ${slide.badgeColor} backdrop-blur-md px-3.5 py-1.5 rounded-full border inline-block`}
                          >
                            {slide.badge}
                          </motion.span>

                          <motion.h1
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25, duration: 0.45 }}
                            className={`font-sans font-black text-3xl sm:text-5xl leading-tight tracking-tight text-transparent bg-clip-text bg-gradient-to-r ${slide.titleGradient}`}
                          >
                            {slide.title}
                          </motion.h1>

                          <motion.p
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.35, duration: 0.4 }}
                            className="font-sans text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm"
                          >
                            {slide.subtitle}
                          </motion.p>

                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.45, duration: 0.4 }}
                            className="pt-2"
                          >
                            <button
                              onClick={() => {
                                const target = document.getElementById('catalog-shelf-row');
                                if (target) target.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className={`px-6 py-3 ${slide.btnColor} text-white font-sans font-bold text-xs rounded-2xl shadow-lg border border-transparent transition-all cursor-pointer active:scale-95 duration-200`}
                            >
                              {slide.cta} →
                            </button>
                          </motion.div>
                        </div>
                      </motion.div>
                    ) : null
                  )}
                </AnimatePresence>

                {/* Prev / Next Arrows */}
                <button
                  onClick={() => {
                    setSliderDirection(-1);
                    setActiveSlide(prev => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-900/70 border border-slate-700/60 backdrop-blur-sm flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-600 transition-all active:scale-90 cursor-pointer shadow-lg"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setSliderDirection(1);
                    setActiveSlide(prev => (prev + 1) % HERO_SLIDES.length);
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-slate-900/70 border border-slate-700/60 backdrop-blur-sm flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 hover:border-slate-600 transition-all active:scale-90 cursor-pointer shadow-lg"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Dot Indicators */}
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                  {HERO_SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSliderDirection(idx > activeSlide ? 1 : -1);
                        setActiveSlide(idx);
                      }}
                      className={`transition-all duration-300 rounded-full cursor-pointer ${
                        idx === activeSlide
                          ? 'w-6 h-2 bg-white'
                          : 'w-2 h-2 bg-slate-600 hover:bg-slate-400'
                      }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>

                {/* Slide counter */}
                <div className="absolute top-4 right-14 z-20 font-mono text-[10px] text-slate-500 font-bold tracking-wider">
                  {String(activeSlide + 1).padStart(2, '0')} / {String(HERO_SLIDES.length).padStart(2, '0')}
                </div>
              </div>
            </div>

            {/* CURATED SHELF STATS HIGHLIGHTS ROW - BENTO CARDS */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                <div className="bg-slate-900/40 backdrop-blur-xs border border-slate-800/80 p-5 rounded-2xl flex items-start gap-4">
                  <div className="p-3 bg-indigo-600/15 rounded-xl border border-indigo-500/20 text-indigo-400">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-sans font-semibold text-sm text-slate-200">100+ Curated Products</h3>
                    <p className="font-sans text-[11px] text-slate-400 mt-1 leading-normal">Seeded with premium high-quality lifestyle items across distinct design categories.</p>
                  </div>
                </div>

                <div className="bg-slate-900/40 backdrop-blur-xs border border-slate-800/80 p-5 rounded-2xl flex items-start gap-4">
                  <div className="p-3 bg-indigo-600/15 rounded-xl border border-indigo-500/20 text-indigo-400">
                    <Zap className="w-5 h-5 text-indigo-455" />
                  </div>
                  <div>
                    <h3 className="font-sans font-semibold text-sm text-slate-200">Dual-Gateway Safe Payments</h3>
                    <p className="font-sans text-[11px] text-slate-400 mt-1 leading-normal">Razorpay production connection with zero-friction sandbox simulator.</p>
                  </div>
                </div>

                <div className="bg-slate-900/40 backdrop-blur-xs border border-slate-800/80 p-5 rounded-2xl flex items-start gap-4">
                  <div className="p-3 bg-indigo-600/15 rounded-xl border border-indigo-500/20 text-indigo-400">
                    <Award className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-sans font-semibold text-sm text-slate-200">Fully Verified Store Catalog</h3>
                    <p className="font-sans text-[11px] text-slate-400 mt-1 leading-normal">Detailed specifications, stocks, interactive reviews, and live invoice generation.</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Shelf Catalog Row Header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4" id="catalog-shelf-row">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <h2 className="font-sans font-black text-lg text-slate-100 tracking-tight flex items-center gap-2">
                    Catalogue Shelf 
                    <span className="font-mono text-[10px] bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 px-2.5 py-0.5 rounded-full font-bold">
                      {products.length} ITEM MODELS
                    </span>
                  </h2>
                  <p className="font-sans text-xs text-slate-400 mt-0.5">Explore our fully verified product models.</p>
                </div>

                {/* Filter and sorting widgets */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-slate-500 font-mono hidden sm:inline-block">SORT SPECS:</span>
                  <select
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value)}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 py-1.5 px-3 rounded-xl text-xs font-semibold text-slate-200 outline-hidden focus:ring-1 focus:ring-indigo-550 focus:ring-indigo-500 transition-colors cursor-pointer"
                  >
                    <option value="default">Sort: Recommended</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Rating: Highly Rated</option>
                  </select>
                </div>
              </div>

              {/* Loader or listings grids */}
              {isLoadingProducts ? (
                <div className="py-24 text-center text-slate-400 font-sans text-sm animate-pulse flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 rounded-full border-4 border-indigo-550 border-indigo-500 border-t-transparent animate-spin" />
                  <span className="font-mono text-xs tracking-wider uppercase text-slate-500">Sourcing active store items...</span>
                </div>
              ) : products.length === 0 ? (
                <div className="py-16 text-center text-slate-400 font-sans text-xs max-w-sm mx-auto space-y-3">
                  <p className="font-bold text-slate-200 text-sm">No matching elements found</p>
                  <p className="leading-relaxed text-slate-500">Verify your characters, categories, or try refreshing the filter inputs.</p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  <motion.div 
                    layout
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6" 
                    id="products-grid"
                  >
                    {products.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.35, delay: Math.min((index % 6) * 0.04, 0.25) }}
                      >
                        <ProductCard
                          product={item}
                          onAddToCart={handleAddToCart}
                          onQuickView={setQuickViewProduct}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </div>
        )}

        {/* CUSTOMER PERSONAL HISTORY VIEW */}
        {activeView === 'orders' && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-in" id="customer-orders-view">
            <div>
              <span className="font-mono text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Dashboard Area</span>
              <h1 className="font-sans font-black text-2xl text-slate-100 tracking-tight mt-1">Your Order Histories</h1>
              <p className="font-sans text-xs text-slate-400 mt-1">Track payments, shipping, and view print receipts of your curations.</p>
            </div>

            {orders.length === 0 ? (
              <div className="border border-dashed border-slate-800 bg-slate-900/20 rounded-3xl p-12 text-center text-slate-500 font-sans text-xs space-y-4">
                <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-400">
                  <ClipboardList className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <p className="font-bold text-slate-200 text-sm">No transactions recorded yet</p>
                  <p className="mt-1 leading-relaxed text-slate-400 max-w-xs mx-auto">Add objects to your cart and pay safely with our Razorpay checkout gateway simulation.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('shop')}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 font-sans text-xs font-semibold text-white rounded-xl shadow-lg hover:shadow-indigo-500/10 transition-all cursor-pointer"
                >
                  Start Browsing Shelf
                </button>
              </div>
            ) : (
              <div className="space-y-4" id="orders-list-block">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="p-5 border border-slate-850 bg-slate-900/50 hover:bg-slate-900/90 rounded-2xl hover:border-slate-700 hover:shadow-lg transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-slate-200">{o.id}</span>
                        <span className="font-sans text-slate-500 text-xs">| {formatDateSimple(o.createdAt)}</span>
                      </div>
                      
                      <p className="text-slate-300 font-sans text-xs truncate max-w-sm md:max-w-md">
                        {o.orderItems.map(it => `${it.name} (x${it.quantity})`).join(', ')}
                      </p>

                      <div className="flex items-center gap-3 pt-0.5">
                        <div className="flex items-center gap-1">
                          <span className={`text-[9px] font-bold font-mono px-2.5 py-0.5 rounded-sm ${
                            o.isPaid 
                              ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30' 
                              : 'bg-rose-950/40 text-rose-400 border border-rose-900/30 font-semibold'
                          }`}>
                            {o.isPaid ? 'PAID / SETTLED' : 'PENDING'}
                          </span>
                        </div>
                        <span className="font-sans text-[11px] font-semibold text-slate-400">Shipping Mode: <b className="text-indigo-400 font-mono text-[10px] uppercase font-black">{o.status}</b></span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t border-slate-850 sm:border-0 shrink-0">
                      <div>
                        <span className="text-[10px] text-slate-500 font-sans block leading-none">Order Amt</span>
                        <span className="font-mono text-sm font-bold text-slate-200">₹{o.totalAmount.toLocaleString('en-IN')}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedReceiptOrder(o)}
                        className="px-4 py-2 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white border border-indigo-500/20 rounded-xl active:scale-95 transition-all text-xs font-semibold cursor-pointer"
                      >
                        Receipt Invoice
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ADMINISTRATIVE AREA CONSOLE VIEW */}
        {activeView === 'admin' && (
          <AdminPanel
            products={products}
            orders={orders}
            onAddProduct={handleAdminAddProduct}
            onUpdateProduct={handleAdminUpdateProduct}
            onDeleteProduct={handleAdminDeleteProduct}
            onMarkDelivered={handleAdminMarkDelivered}
            currentUser={user}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-8 backdrop-blur-md" id="shelf-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div>
            <span>© 2026 AURUM INC. HANDCRAFTED CURATIONS FROM MUMBAI.</span>
          </div>
          <div className="flex gap-4">
            <span>FULLSTACK ACTIVE</span>
            <span>|</span>
            <span>RAZORPAY SIMULATION</span>
          </div>
        </div>
      </footer>

      {/* CART OVERLAY PANEL DRAWER */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={handleCheckout}
        isProcessing={isProcessingCheckout}
      />

      {/* REGISTER/LOGIN MODAL PORTAL */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      {/* INDIVIDUAL HISTORICAL RECEIPT INVOICE MODAL */}
      <OrderReceiptModal
        order={selectedReceiptOrder}
        onClose={() => setSelectedReceiptOrder(null)}
      />

      {/* QUICK DETAILED VIEW OF TARGET PRODUCT MODAL Overlay */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-neutral-900/40 backdrop-blur-xs" onClick={() => setQuickViewProduct(null)} />
          
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl relative z-10 overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]">
            
            {/* Modal Body */}
            <div className="overflow-y-auto flex-1 p-6 space-y-6">
              
              {/* Close Button */}
              <button 
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 z-10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Product Image preview */}
                <div className="aspect-square bg-gray-55 rounded-2xl overflow-hidden border border-gray-100 mt-2">
                  <img
                    src={quickViewProduct.image}
                    alt={quickViewProduct.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Specs */}
                <div className="space-y-4" id="quickview-specs-block">
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-neutral-400 block bg-gray-100 border border-transparent px-2.5 py-1 rounded-md inline-block">
                      {quickViewProduct.category}
                    </span>
                    <h2 className="font-sans font-black text-xl text-neutral-900 tracking-tight mt-2 leading-none">
                      {quickViewProduct.name}
                    </h2>
                  </div>

                  {/* Stars average */}
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-mono text-xs font-bold text-neutral-700">{quickViewProduct.rating || 'N/A'}</span>
                    <span className="text-gray-400 text-xs">({quickViewProduct.numReviews} Verified Comments)</span>
                  </div>

                  <p className="font-sans text-xs text-gray-600 leading-relaxed">
                    {quickViewProduct.description}
                  </p>

                  <div className="pt-2 flex justify-between items-center border-t border-gray-100">
                    <div>
                      <span className="text-[10px] text-gray-400 font-sans block leading-none">Mailing Value</span>
                      <span className="font-mono text-lg font-black text-neutral-950">₹{quickViewProduct.price.toLocaleString('en-IN')}</span>
                    </div>

                    <span className={`font-mono text-[10px] font-bold px-2 py-1 rounded-lg ${
                      quickViewProduct.stock <= 0
                        ? 'bg-red-50 text-red-650'
                        : quickViewProduct.stock <= 3
                        ? 'bg-amber-50 text-amber-650'
                        : 'bg-green-55-10 text-green-700'
                    }`}>
                      {quickViewProduct.stock <= 0 
                        ? 'Sold Out' 
                        : quickViewProduct.stock <= 3 
                        ? `Only ${quickViewProduct.stock} Left` 
                        : 'Units Available'
                      }
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      handleAddToCart(quickViewProduct);
                      setQuickViewProduct(null);
                    }}
                    disabled={quickViewProduct.stock <= 0}
                    className="w-full py-3 bg-neutral-950 hover:bg-neutral-850 disabled:bg-neutral-200 text-white font-sans text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-transform"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{quickViewProduct.stock <= 0 ? 'Out of stock' : 'Add object to cart'}</span>
                  </button>
                </div>
              </div>

              {/* Connected Reviews segment */}
              <ReviewSection
                productId={quickViewProduct.id}
                reviews={quickViewProduct.reviews || []}
                onAddReview={handleAddReview}
                isAuthenticated={!!user}
                onOpenAuth={() => {
                  setQuickViewProduct(null);
                  setIsAuthOpen(true);
                }}
              />

            </div>
          </div>
        </div>
      )}

      {/* RAZORPAY GATEWAY PAYMENT SIMULATOR DIALOG OVERLAY */}
      {simulatedGatewayOrder && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-950/70 backdrop-blur-xs" />
          
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl relative z-10 overflow-hidden border border-gray-100 animate-scale-in">
            
            <div className="bg-neutral-950 text-white p-5 justify-between flex items-center">
              <div className="flex items-center gap-2">
                <span className="text-xl">💳</span>
                <div>
                  <span className="font-sans font-black text-xs block tracking-widest leading-none">RAZORPAY</span>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-white/50 block mt-0.5">Payment Gateway sandbox</span>
                </div>
              </div>
              <button 
                onClick={() => {
                  setSimulatedGatewayOrder(null);
                  setIsOTPSent(false);
                  setSimulatedOTP('');
                }}
                className="p-1 px-2 text-xs bg-white/10 hover:bg-white/25 rounded-md text-white transition-colors uppercase font-mono font-bold"
              >
                Abort
              </button>
            </div>

            <form onSubmit={handleSimulatedPaymentSubmit} className="p-5 space-y-4 text-xs">
              
              {/* Payment Details board */}
              <div className="bg-gray-50 rounded-2xl p-3.5 space-y-1">
                <span className="text-gray-400 block text-[9px] font-bold uppercase tracking-wider">Checkout Order Invoice</span>
                <div className="flex justify-between items-center text-xs font-bold text-neutral-950 font-mono">
                  <span>{simulatedGatewayOrder.localOrderId}</span>
                  <span className="text-sm font-black text-neutral-900">₹{simulatedGatewayOrder.grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {!isOTPSent ? (
                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Card parameters</label>
                    <input
                      type="text"
                      required
                      placeholder="CARD NUMBER"
                      value={simulatedCardNumber}
                      onChange={(e) => setSimulatedCardNumber(e.target.value)}
                      className="w-full text-xs font-mono p-2.5 border border-gray-150 rounded-xl focus:ring-1 focus:ring-neutral-900 text-neutral-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Expiry parameters</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/YY"
                        defaultValue="05/30"
                        className="w-full text-xs font-mono p-2.5 border border-gray-150 rounded-xl focus:ring-1 focus:ring-neutral-900 text-neutral-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">CVV PIN</label>
                      <input
                        type="password"
                        required
                        maxLength={3}
                        placeholder="•••"
                        value={simulatedCVV}
                        onChange={(e) => setSimulatedCVV(e.target.value)}
                        className="w-full text-xs font-mono p-2.5 border border-gray-150 rounded-xl focus:ring-1 focus:ring-neutral-900 text-neutral-800 text-center"
                      />
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-400 leading-relaxed bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/30">
                    ℹ️ Standard mock credentials preloaded. Click continue to dispatch SMS payment authorization details.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 animate-fade-in text-center py-2">
                  <div className="w-10 h-10 rounded-full bg-neutral-900 text-white flex items-center justify-center mx-auto mb-1 animate-bounce">
                    📱
                  </div>
                  <h4 className="font-sans font-bold text-xs text-neutral-900 leading-none">Two-Factor OTP Security Check</h4>
                  <p className="text-[11px] text-gray-400 leading-relaxed px-4">
                    SMS validation code dispatched to user registration profile. Provide code "<b>1234</b>" to complete payment safely.
                  </p>

                  <div className="max-w-[120px] mx-auto pt-2">
                    <input
                      type="text"
                      required
                      placeholder="OTP CODE"
                      value={simulatedOTP}
                      onChange={(e) => setSimulatedOTP(e.target.value)}
                      maxLength={4}
                      className="w-full text-center text-sm font-semibold tracking-widest font-mono p-2 border border-neutral-900 rounded-lg text-neutral-950 focus:outline-hidden"
                    />
                  </div>
                </div>
              )}

              {simulatedPaymentError && (
                <p className="text-red-650 text-[11px] font-semibold text-center animate-pulse">{simulatedPaymentError}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-neutral-950 hover:bg-neutral-850 text-white font-sans font-semibold text-xs rounded-xl shadow-md transition-all active:scale-98"
              >
                {isOTPSent ? 'Confirm Payment Code' : 'Continue Payment Authorization'}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
