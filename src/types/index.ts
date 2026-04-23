// src/types/index.ts

export type UserRole = 'admin' | 'owner' | 'renter';

export type ProductCategory = 'tech' | 'tools' | 'outdoor' | 'events' | 'sports' | 'home';

export type OrderStatus = 'pending' | 'paid' | 'active' | 'completed' | 'cancelled';

export type ProductStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
  orders: Order[];
  listings: Product[];
  earnings: number;
  stripeAccountId?: string;
}

export type DeliveryMode = 'shipping' | 'pickup' | 'both';
export type ProductCondition = 'new' | 'like_new' | 'good' | 'fair';

export interface Product {
  id: number;
  name: string;
  category: ProductCategory;
  icon: string;
  pricePerDay: number;
  description: string;
  features: string[];
  weightKg: number;
  sizeCm: string;
  deliveryMode: DeliveryMode;
  pickupAddress: string;
  depositAmount: number;
  minRentalDays: number;
  condition: ProductCondition;
  photos: string[];
  stars: number;
  reviews: number;
  badge: 'hot' | 'new' | '';
  available: boolean;
  stock: number;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  ownerEarningRate: number;
  status: ProductStatus;
  createdAt: string;
}

export interface CartItem {
  productId: number;
  product: Product;
  duration: number;
  subtotal: number;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  total: number;
  deposit: number;
  grandTotal: number;
}

export interface ShippingAddress {
  name: string;
  surname: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  zipCode: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  deposit: number;
  total: number;
  platformFee: number;
  ownerEarnings: number;
  status: OrderStatus;
  stripePaymentIntentId?: string;
  shippingAddress: ShippingAddress;
  createdAt: string;
  updatedAt: string;
}

export interface AuthPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface RegisterBody {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface CreateOrderBody {
  cartItems: CartItem[];
  shippingAddress: ShippingAddress;
}

export interface CreateListingBody {
  name: string;
  category: ProductCategory;
  icon: string;
  pricePerDay: number;
  description: string;
  features: string[];
  weightKg: number;
  sizeCm: string;
  deliveryMode: DeliveryMode;
  pickupAddress: string;
  depositAmount: number;
  minRentalDays: number;
  condition: ProductCondition;
  photos: string[];
  stock: number;
  ownerPhone: string;
}

export interface EarningsSplit {
  total: number;
  platformFee: number;
  ownerEarnings: number;
  platformFeeRate: number;
  ownerEarningRate: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}
