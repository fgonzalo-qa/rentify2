// src/routes/index.ts

import { Router, Request, Response } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import * as auth     from '../controllers/authController';
import * as products from '../controllers/productsController';
import * as cart     from '../controllers/cartController';
import * as orders   from '../controllers/ordersController';
import * as listings from '../controllers/listingsController';
import * as admin    from '../controllers/adminController';

const router = Router();

// ======================== HEALTH ========================
router.get('/health', (_req: Request, res: Response) => {
  res.json({ success: true, data: { status: 'ok', service: 'Rentify API v2', version: '2.0.0', timestamp: new Date().toISOString(), uptime: process.uptime() } });
});

// ======================== AUTH ========================
router.post('/auth/register', auth.register);
router.post('/auth/login',    auth.login);
router.get ('/auth/me',       requireAuth, auth.getMe);
router.put ('/auth/me',       requireAuth, auth.updateProfile);

// ======================== PRODUCTS (público) ========================
router.get('/products',            products.getProducts);
router.get('/products/categories', products.getCategories);
router.get('/products/:id',        products.getProductById);

// ======================== CART ========================
router.get   ('/cart',                requireAuth, cart.getCart);
router.post  ('/cart/items',          requireAuth, cart.addItemToCart);
router.delete('/cart/items/:productId', requireAuth, cart.removeItemFromCart);
router.delete('/cart',                requireAuth, cart.clearCart);

// ======================== ORDERS ========================
router.post('/orders',          requireAuth, orders.createOrder);
router.get ('/orders',          requireAuth, orders.getOrders);
router.get ('/orders/:id',      requireAuth, orders.getOrderById);
router.get ('/orders/:id/earnings', requireAuth, orders.getOrderEarnings);

// ======================== PAYMENTS ========================
router.post('/payments/intent',  requireAuth, orders.createPaymentIntent);
router.post('/payments/confirm', requireAuth, orders.confirmPayment);

// ======================== LISTINGS (owner + admin) ========================
router.post('/listings',       requireAuth, requireRole('owner', 'admin'), listings.createListing);
router.get ('/listings/mine',  requireAuth, requireRole('owner', 'admin'), listings.getMyListings);
router.get ('/listings/split', requireAuth, listings.calculateSplit);

// ======================== ADMIN ========================
router.get ('/admin/dashboard',                  requireAuth, requireRole('admin'), admin.getDashboard);
router.get ('/admin/products',                   requireAuth, requireRole('admin'), admin.getAllProductsAdmin);
router.post('/admin/products/:id/moderate',      requireAuth, requireRole('admin'), admin.moderateProduct);
router.get ('/admin/users',                      requireAuth, requireRole('admin'), admin.getAllUsers);
router.put ('/admin/users/:userId/role',         requireAuth, requireRole('admin'), admin.updateUserRole);

export default router;
