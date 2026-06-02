import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Razorpay from 'razorpay';
import crypto from 'crypto';

interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  rating: number;
  numReviews: number;
  reviews: Review[];
}

interface Order {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  orderItems: {
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
  }[];
  shippingAddress: {
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  totalAmount: number;
  isPaid: boolean;
  paidAt?: string;
  paymentId?: string;
  razorpayOrderId?: string;
  status: 'Pending' | 'Paid' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  createdAt: string;
}

interface DBUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
}

interface Database {
  users: DBUser[];
  products: Product[];
  orders: Order[];
}

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'ecommerce_secret_key_987654321';
const DATA_DIR = path.join(process.cwd(), 'server-data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Initialize database
function initDatabase(): Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      console.error('Error reading db.json, generating default database:', e);
    }
  }

  // Create default seeded database
  const defaultUsers: DBUser[] = [
    {
      id: 'usr_admin',
      name: 'System Admin',
      email: 'admin@gmail.com',
      passwordHash: bcrypt.hashSync('admin123', 10),
      role: 'admin',
    },
    {
      id: 'usr_customer',
      name: 'Viraj Kashyap',
      email: 'user@gmail.com',
      passwordHash: bcrypt.hashSync('user123', 10),
      role: 'user',
    },
  ];

  const defaultProducts: Product[] = [
    {
      id: 'prod_1',
      name: 'Luna Mechanical Keyboard',
      description: 'An ultra-sleek 75% layout wireless mechanical keyboard with keycaps inspired by lunar topology, hot-swappable tactile switches, and solid aluminum casing.',
      price: 149,
      category: 'Peripherals',
      stock: 15,
      rating: 4.8,
      numReviews: 2,
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=600',
      reviews: [
        { id: 'rev_1', userName: 'Alice Mercer', rating: 5, comment: 'Incredible tactile response and builds feel so strong. Highly recommended!', createdAt: '2026-05-10T14:30:00Z' },
        { id: 'rev_2', userName: 'Bob Vance', rating: 4, comment: 'Very aesthetic. Battery easily lasts a week.', createdAt: '2026-05-18T09:15:00Z' }
      ]
    },
    {
      id: 'prod_2',
      name: 'Zenith ANC Headphones',
      description: 'Elite hybrid active noise-cancelling wireless headphones with custom high-fidelity dynamic drivers, memory foam ear cups, and 30-hour battery life.',
      price: 299,
      category: 'Audio',
      stock: 8,
      rating: 4.9,
      numReviews: 1,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
      reviews: [
        { id: 'rev_3', userName: 'Charlie Dust', rating: 5, comment: 'Active noise cancelling is wizardry. Blocks everything.', createdAt: '2026-05-12T11:22:00Z' }
      ]
    },
    {
      id: 'prod_3',
      name: 'Metro Leather Backpack',
      description: 'Handcrafted top-grain leather backpack featuring water-resistant lining, quick-access padded compartment for a 16" laptop, and solid brass accessories.',
      price: 189,
      category: 'Bags',
      stock: 5,
      rating: 4.7,
      numReviews: 1,
      image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=600',
      reviews: [
        { id: 'rev_4', userName: 'Diana Prince', rating: 5, comment: 'Stunning craftsmanship. Gets compliments wherever I go.', createdAt: '2026-05-20T16:45:00Z' }
      ]
    },
    {
      id: 'prod_4',
      name: 'Nomad Steel Thermos',
      description: 'Vacuum-insulated double-walled stainless steel flask that retains beverage temperatures for up to 24 hours. Minimalist powder-coated design.',
      price: 35,
      category: 'Lifestyle',
      stock: 25,
      rating: 4.5,
      numReviews: 1,
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=600',
      reviews: [
        { id: 'rev_5', userName: 'Ethan Hunt', rating: 4, comment: 'Strong water-tight cap. Keeps tea piping hot on trails.', createdAt: '2026-05-22T07:10:00Z' }
      ]
    },
    {
      id: 'prod_5',
      name: 'Apex Chrono Wristwatch',
      description: 'A precision chronographic wrist timepiece featuring a sandblasted titanium bezel, Swiss quartz movement, and premium vegetable-tanned leather straps.',
      price: 245,
      category: 'Lifestyle',
      stock: 10,
      rating: 4.6,
      numReviews: 1,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600',
      reviews: [
        { id: 'rev_6', userName: 'Julia Roberts', rating: 5, comment: 'Elegant style, fits small and large wrists. Beautiful matte finish.', createdAt: '2026-05-24T18:30:00Z' }
      ]
    },
    {
      id: 'prod_6',
      name: 'Glow Ambient Desk Lamp',
      description: 'Sculptural smart LED desk lamp with dimmable warm ambient controls, built-in wireless Qi charging base, and architectural aluminum alloy arch.',
      price: 89,
      category: 'Lifestyle',
      stock: 12,
      rating: 4.6,
      numReviews: 1,
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600',
      reviews: [
        { id: 'rev_7', userName: 'Marcus Aurelius', rating: 4, comment: 'Nice wireless charger, and warm ambient glowing levels.', createdAt: '2026-05-25T20:10:00Z' }
      ]
    },
  ];

  // Procedural generator to hit exactly 100 luxury/premium items for the Catalogue Shelf
  const categoriesPool = ['Peripherals', 'Audio', 'Bags', 'Lifestyle'];
  const adjectivesPool = ['Apex', 'Luna', 'Zenith', 'Nomad', 'Aero', 'Matrix', 'Carbon', 'Solas', 'Vapor', 'Echo', 'Stealth', 'Hyper', 'Nova', 'Prism', 'Orbit', 'Flux', 'Vortex', 'Krypton', 'Quantum', 'Glacier', 'Onyx', 'Chrono', 'Pulse', 'Aura'];
  const nounsPool = {
    'Peripherals': ['Mechanical Keyboard', 'Ergonomic Mouse', 'RGB Desk Mat', 'Aluminium Keycap Set', 'Type-C Coiled Cable', 'Premium Wrist Rest', 'Trackball Controller', 'Macro Pad', 'Wireless Keypad', 'Bluetooth Numpad'],
    'Audio': ['ANC Earbuds', 'DAC Amplifier', 'Studio Monitor Speaker', 'USB Condenser Microphone', 'XLR Audio Interface', 'In-Ear Monitors', 'Open-Back Headphones', 'Soundbar', 'Hi-Fi Audio Cable', 'Headphones Stand'],
    'Bags': ['Tech Organizer', 'Sling Chest Pack', 'Waterproof Duffel', 'Camera Cube Insert', 'Roll-Top Backpack', 'Canvas Tote Bag', 'Laptop Sleeve Case', 'Leather Portfolio', 'Messenger Bag', 'Hardcase Travel Shell'],
    'Lifestyle': ['Smart Desk Lamp', 'Wireless Qi Charger', 'Stainless Steel Tumbler', 'Titanium Wrist Watch', 'Ceramic Coffee Mug', 'Air Purifier Desk Fan', 'Aromatic Oil Diffuser', 'Minimal Notebook Set', 'Desk Plant Holder', 'MagSafe Wallet']
  };
  const descriptorsPool = [
    'Engineered for developers and designers who value pristine build quality and high performance.',
    'A masterpiece of minimalist form and functional elegance, blending seamlessly with any setup.',
    'Crafted with premium materials to elevate your daily creative workflow and task management.',
    'Features a sleek aerospace-grade structure paired with state-of-the-art tactile dynamics.',
    'Enhance your workspace focus with custom-tuned mechanics and modern design aesthetics.',
    'Designed to optimize desk space while providing maximum longevity and comfort.',
    'Water-resistant, shockproof, and ready for modern workspace or remote setups.',
    'Combining cutting-edge hardware with a gorgeous physical form factor for elite comfort.'
  ];
  const imagesPool = {
    'Peripherals': [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1541140111869-1130242778e5?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1626266014451-2cc508fc4c94?auto=format&fit=crop&q=80&w=600'
    ],
    'Audio': [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?auto=format&fit=crop&q=80&w=600'
    ],
    'Bags': [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1577733966973-d680bffd2e80?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&q=80&w=600'
    ],
    'Lifestyle': [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=600'
    ]
  };

  let idCounter = 7;
  while (defaultProducts.length < 100) {
    const cat = categoriesPool[idCounter % categoriesPool.length];
    const adj = adjectivesPool[idCounter % adjectivesPool.length];
    const categoryNouns = nounsPool[cat as keyof typeof nounsPool];
    const noun = categoryNouns[idCounter % categoryNouns.length];
    const baseName = `${adj} ${noun}`;
    
    // Ensure baseName uniqueness
    const nameWithNum = defaultProducts.some(p => p.name === baseName) ? `${baseName} mk-${(idCounter % 3) + 1}` : baseName;
    
    const basePrices = {
      'Peripherals': [1200, 2499, 4999, 8999, 12999],
      'Audio': [1599, 3499, 7999, 14999, 24999],
      'Bags': [999, 1999, 3999, 5999, 8999],
      'Lifestyle': [450, 999, 1899, 2999, 6999]
    };
    const priceList = basePrices[cat as keyof typeof basePrices];
    const price = priceList[idCounter % priceList.length] + (idCounter % 5) * 110;
    
    const catImages = imagesPool[cat as keyof typeof imagesPool];
    const image = catImages[idCounter % catImages.length];
    
    const desc = descriptorsPool[idCounter % descriptorsPool.length];
    const detailedDesc = `The ${nameWithNum}. ${desc} Packed with ergonomic benefits, premium materials, and professional dynamics.`;
    
    const stock = 2 + (idCounter % 24); // stock levels between 2 and 25
    const rating = Number((4.1 + (idCounter % 9) * 0.1).toFixed(1)); // rating from 4.1 to 4.9
    
    // Seed some reviews
    const usernames = ['Aarav Sh.', 'Mayra Sen', 'Kabir Verma', 'Diya Dutt', 'Ishaan Patel', 'Nisha Roy', 'Rohit J.', 'Priya N.'];
    const comments = [
      'Incredibly high built quality! Excellent complement to my workbench setup.',
      'Absolutely premium. Tactility, material density, and finish are top tier.',
      'Perfect aesthetic fit. Highly functional for long sessions.',
      'A wonderful curated asset for active creatives.',
      'Speedy dispatch and flawless experience.'
    ];
    
    const numReviews = 1 + (idCounter % 3);
    const reviews: Review[] = [];
    for (let j = 0; j < numReviews; j++) {
      reviews.push({
        id: `rev_${idCounter}_${j}`,
        userName: usernames[(idCounter + j) % usernames.length],
        rating: Math.min(5, Math.max(4, Math.round(rating) + (j % 2 === 0 ? 0 : -1))),
        comment: comments[(idCounter * 3 + j) % comments.length],
        createdAt: new Date(Date.now() - (idCounter + j) * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    defaultProducts.push({
      id: `prod_${idCounter}`,
      name: nameWithNum,
      description: detailedDesc,
      price,
      category: cat,
      stock,
      rating,
      numReviews,
      image,
      reviews
    });
    
    idCounter++;
  }

  const initialDB: Database = {
    users: defaultUsers,
    products: defaultProducts,
    orders: [],
  };

  saveDatabase(initialDB);
  return initialDB;
}

function saveDatabase(db: Database) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to save database file:', e);
  }
}

const db = initDatabase();

// Lazy instance getter to avoid crash if env keys are missing
function getRazorpayInstance(): Razorpay | null {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    return null;
  }
  return new Razorpay({ key_id, key_secret });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // CORS middleware for safety
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Authentication Middleware
  const authenticateJWT = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
        if (err) {
          return res.status(401).json({ message: 'Invalid or expired session token' });
        }
        req.user = decoded;
        next();
      });
    } else {
      res.status(401).json({ message: 'Authorization token required' });
    }
  };

  // Admin Verification Middleware
  const requireAdmin = (req: any, res: any, next: any) => {
    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      res.status(403).json({ message: 'Admin access privilege required' });
    }
  };

  // --- API ROUTES ---

  // Auth Status check
  app.get('/api/auth/me', authenticateJWT, (req: any, res) => {
    const userDetail = db.users.find(u => u.id === req.user.userId);
    if (!userDetail) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({
      id: userDetail.id,
      name: userDetail.name,
      email: userDetail.email,
      role: userDetail.role,
    });
  });

  // User list (Admin only)
  app.get('/api/admin/users', authenticateJWT, requireAdmin, (req, res) => {
    res.json(db.users.map(({ id, name, email, role }) => ({ id, name, email, role })));
  });

  // Register
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields (name, email, password) are required' });
    }

    const emailLow = email.toLowerCase().trim();
    if (db.users.some(u => u.email.toLowerCase() === emailLow)) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const newUser: DBUser = {
      id: `usr_${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      email: emailLow,
      passwordHash: bcrypt.hashSync(password, 10),
      role: 'user', // Default registered users are customers
    };

    db.users.push(newUser);
    saveDatabase(db);

    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      }
    });
  });

  // Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password' });
    }

    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    });
  });

  // Get Products
  app.get('/api/products', (req, res) => {
    let result = [...db.products];

    // Search filter
    const search = req.query.search?.toString().toLowerCase().trim();
    if (search) {
      result = result.filter(p => p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search));
    }

    // Category filter
    const category = req.query.category?.toString();
    if (category) {
      result = result.filter(p => p.category.toLowerCase() === category.toLowerCase().trim());
    }

    // Sort filter
    const sort = req.query.sort?.toString();
    if (sort === 'price_asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    res.json(result);
  });

  // Get Product details
  app.get('/api/products/:id', (req, res) => {
    const product = db.products.find(p => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  });

  // Create Product (Admin)
  app.post('/api/products', authenticateJWT, requireAdmin, (req, res) => {
    const { name, description, price, image, category, stock } = req.body;
    if (!name || !price || stock === undefined) {
      return res.status(400).json({ message: 'Missing product core parameters' });
    }

    const newProduct: Product = {
      id: `prod_${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      description: description?.trim() || '',
      price: Number(price),
      image: image?.trim() || 'https://picsum.photos/seed/placeholder/600/600',
      category: category?.trim() || 'Uncategorized',
      stock: Number(stock),
      rating: 0,
      numReviews: 0,
      reviews: [],
    };

    db.products.push(newProduct);
    saveDatabase(db);
    res.status(201).json(newProduct);
  });

  // Update Product (Admin)
  app.put('/api/products/:id', authenticateJWT, requireAdmin, (req, res) => {
    const productIndex = db.products.findIndex(p => p.id === req.params.id);
    if (productIndex === -1) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { name, description, price, image, category, stock } = req.body;
    const currentProduct = db.products[productIndex];

    db.products[productIndex] = {
      ...currentProduct,
      name: name !== undefined ? name.trim() : currentProduct.name,
      description: description !== undefined ? description.trim() : currentProduct.description,
      price: price !== undefined ? Number(price) : currentProduct.price,
      image: image !== undefined ? image.trim() : currentProduct.image,
      category: category !== undefined ? category.trim() : currentProduct.category,
      stock: stock !== undefined ? Number(stock) : currentProduct.stock,
    };

    saveDatabase(db);
    res.json(db.products[productIndex]);
  });

  // Delete Product (Admin)
  app.delete('/api/products/:id', authenticateJWT, requireAdmin, (req, res) => {
    const productIndex = db.products.findIndex(p => p.id === req.params.id);
    if (productIndex === -1) {
      return res.status(404).json({ message: 'Product not found' });
    }

    db.products.splice(productIndex, 1);
    saveDatabase(db);
    res.json({ success: true, message: 'Product deleted successfully' });
  });

  // Submit Review
  app.post('/api/products/:id/reviews', authenticateJWT, (req: any, res) => {
    const product = db.products.find(p => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: 'Please provide rating and comment' });
    }

    // Initialize custom fields if missing
    if (!product.reviews) {
      product.reviews = [];
    }

    const newReview: Review = {
      id: `rev_${Math.random().toString(36).substr(2, 9)}`,
      userName: req.user.email.split('@')[0],
      rating: Number(rating),
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    product.reviews.push(newReview);
    product.numReviews = product.reviews.length;
    product.rating = Number((product.reviews.reduce((acc, rev) => acc + rev.rating, 0) / product.reviews.length).toFixed(1));

    saveDatabase(db);
    res.status(201).json({ message: 'Review added successfully', reviews: product.reviews, rating: product.rating, numReviews: product.numReviews });
  });

  // Create Order in Database (Step 1 of checkout)
  app.post('/api/orders', authenticateJWT, (req: any, res) => {
    const { orderItems, shippingAddress, totalAmount } = req.body;
    if (!orderItems || orderItems.length === 0 || !shippingAddress) {
      return res.status(400).json({ message: 'Missing order items or shipping address' });
    }

    const newOrder: Order = {
      id: `ord_${Math.random().toString(36).substr(2, 9)}`,
      userId: req.user.userId,
      userEmail: req.user.email,
      userName: req.user.email.split('@')[0],
      orderItems,
      shippingAddress,
      totalAmount: Number(totalAmount),
      isPaid: false,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    db.orders.push(newOrder);
    saveDatabase(db);
    res.status(201).json(newOrder);
  });

  // Get current user's orders
  app.get('/api/orders/my-orders', authenticateJWT, (req: any, res) => {
    const userOrders = db.orders.filter(o => o.userId === req.user.userId);
    res.json(userOrders.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  });

  // Get order details
  app.get('/api/orders/:id', authenticateJWT, (req: any, res) => {
    const order = db.orders.find(o => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Block non-admin users from viewing other people's orders
    if (order.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized access to this order' });
    }

    res.json(order);
  });

  // Update order status/delivery (Admin)
  app.put('/api/orders/:id/deliver', authenticateJWT, requireAdmin, (req, res) => {
    const order = db.orders.find(o => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = 'Delivered';
    order.isPaid = true; // Safe assumption for logistics
    if (!order.paidAt) {
      order.paidAt = new Date().toISOString();
    }
    saveDatabase(db);
    res.json(order);
  });

  // Admin order list
  app.get('/api/admin/orders', authenticateJWT, requireAdmin, (req, res) => {
    res.json(db.orders.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  });

  // Create Razorpay Order
  app.post('/api/payments/order', authenticateJWT, async (req, res) => {
    const { amount, currency = 'INR', orderId } = req.body;
    if (!amount || !orderId) {
      return res.status(400).json({ message: 'Amount and Local Order ID are required' });
    }

    // Try starting the Razorpay client
    const razorpay = getRazorpayInstance();
    const amountInPaise = Math.round(Number(amount) * 100);

    if (!razorpay) {
      // Return a simulated mock Razorpay Order
      const mockRazorpayOrderId = `rzp_order_${Math.random().toString(36).substr(2, 9)}`;
      
      // Update local db order with mock razorpay id for association
      const localOrder = db.orders.find(o => o.id === orderId);
      if (localOrder) {
        localOrder.razorpayOrderId = mockRazorpayOrderId;
        saveDatabase(db);
      }

      return res.json({
        id: mockRazorpayOrderId,
        amount: amountInPaise,
        currency,
        simulated: true,
        key: 'rzp_test_simulated_key_123'
      });
    }

    try {
      const options = {
        amount: amountInPaise,
        currency,
        receipt: orderId,
      };

      const rpOrder = await razorpay.orders.create(options);

      // Save order id back to database for safety checks
      const localOrder = db.orders.find(o => o.id === orderId);
      if (localOrder) {
        localOrder.razorpayOrderId = rpOrder.id;
        saveDatabase(db);
      }

      res.json({
        id: rpOrder.id,
        amount: rpOrder.amount,
        currency: rpOrder.currency,
        simulated: false,
        key: process.env.RAZORPAY_KEY_ID
      });
    } catch (err: any) {
      console.error('Razorpay Order Creation Error:', err);
      // Fallback to simulated if real keys failed or network error
      const mockOrderId = `rzp_order_err_${Math.random().toString(36).substr(2, 9)}`;
      const localOrder = db.orders.find(o => o.id === orderId);
      if (localOrder) {
        localOrder.razorpayOrderId = mockOrderId;
        saveDatabase(db);
      }
      res.json({
        id: mockOrderId,
        amount: amountInPaise,
        currency,
        simulated: true,
        key: 'rzp_test_simulated_key_123',
        errorMsg: err.message
      });
    }
  });

  // Verify Razorpay Payment Signature
  app.post('/api/payments/verify', authenticateJWT, (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId, isSimulated } = req.body;
    
    const localOrder = db.orders.find(o => o.id === orderId);
    if (!localOrder) {
      return res.status(404).json({ message: 'Matching order not found' });
    }

    if (isSimulated || !process.env.RAZORPAY_KEY_SECRET) {
      // Mock payment verification approval
      localOrder.isPaid = true;
      localOrder.paidAt = new Date().toISOString();
      localOrder.paymentId = razorpay_payment_id || `rzp_pay_${Math.random().toString(36).substr(2, 9)}`;
      localOrder.status = 'Paid';
      
      // Reduce product inventory levels upon successful payment!
      localOrder.orderItems.forEach(item => {
        const dbProd = db.products.find(p => p.id === item.id);
        if (dbProd) {
          dbProd.stock = Math.max(0, dbProd.stock - item.quantity);
        }
      });

      saveDatabase(db);
      return res.json({ success: true, message: 'Simulated checkout payment verified and inventory updated!' });
    }

    // Verify real signature
    try {
      const shasum = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
      shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
      const digest = shasum.digest('hex');

      if (digest === razorpay_signature) {
        // Legitimate Signature, approve payment
        localOrder.isPaid = true;
        localOrder.paidAt = new Date().toISOString();
        localOrder.paymentId = razorpay_payment_id;
        localOrder.status = 'Paid';

        // Deduct inventory stock levels
        localOrder.orderItems.forEach(item => {
          const dbProd = db.products.find(p => p.id === item.id);
          if (dbProd) {
            dbProd.stock = Math.max(0, dbProd.stock - item.quantity);
          }
        });

        saveDatabase(db);
        res.json({ success: true, message: 'Razorpay payment successfully verified!' });
      } else {
        res.status(400).json({ success: false, message: 'Invalid payment signature verification failed' });
      }
    } catch (err) {
      res.status(500).json({ success: false, message: 'Signature validation process failed' });
    }
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`E-Commerce Server active at http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Critical server crash on initialization:', err);
});
