export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  rating: number;
  numReviews: number;
  reviews?: Review[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ShippingAddress {
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Order {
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
  shippingAddress: ShippingAddress;
  totalAmount: number;
  isPaid: boolean;
  paidAt?: string;
  paymentId?: string;
  razorpayOrderId?: string;
  status: 'Pending' | 'Paid' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface AuthState {
  user: User | null;
  token: string | null;
}
