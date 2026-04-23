// src/controllers/ordersController.ts

import { Request, Response } from 'express';
import Stripe from 'stripe';
import { v4 as uuidv4 } from 'uuid';
import { db, PLATFORM_FEE } from '../models/database';
import { Order, CreateOrderBody } from '../types';

function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.includes('your_stripe')) return null;
  return new Stripe(key, { apiVersion: '2023-10-16' });
}

export async function createPaymentIntent(req: Request, res: Response): Promise<void> {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) { res.status(400).json({ success: false, error: 'Monto inválido' }); return; }
    const stripe = getStripe();
    if (!stripe) {
      res.json({
        success: true,
        data: { clientSecret: `pi_mock_secret_${Date.now()}`, paymentIntentId: `pi_mock_${uuidv4().replace(/-/g,'').slice(0,20)}`, amount },
        message: 'Payment Intent creado (modo mock)',
      }); return;
    }
    const pi = await stripe.paymentIntents.create({ amount: Math.round(amount), currency: 'ars', metadata: { userId: req.user!.userId } });
    res.json({ success: true, data: { clientSecret: pi.client_secret, paymentIntentId: pi.id, amount: pi.amount } });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Error al crear Payment Intent' });
  }
}

export async function createOrder(req: Request, res: Response): Promise<void> {
  try {
    const { cartItems, shippingAddress } = req.body as CreateOrderBody;
    if (!cartItems || !cartItems.length) { res.status(400).json({ success: false, error: 'El carrito está vacío' }); return; }
    if (!shippingAddress?.email || !shippingAddress?.street) { res.status(400).json({ success: false, error: 'Datos de envío incompletos' }); return; }

    const subtotal = cartItems.reduce((s, i) => s + i.subtotal, 0);
    const deposit = Math.round(subtotal * 0.2);
    const total = subtotal + deposit;
    const platformFee = Math.round(subtotal * PLATFORM_FEE);
    const ownerEarnings = subtotal - platformFee;

    const order: Order = {
      id: `ORD-${Date.now().toString().slice(-6)}-${uuidv4().replace(/-/g,'').slice(0,4).toUpperCase()}`,
      userId: req.user!.userId,
      items: cartItems,
      subtotal, deposit, total,
      platformFee, ownerEarnings,
      status: 'pending',
      shippingAddress,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.createOrder(order);
    db.clearCart(req.user!.userId);
    res.status(201).json({ success: true, data: order, message: 'Orden creada correctamente' });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Error al crear la orden' });
  }
}

export async function confirmPayment(req: Request, res: Response): Promise<void> {
  try {
    const { orderId, paymentIntentId } = req.body;
    if (!orderId) { res.status(400).json({ success: false, error: 'orderId requerido' }); return; }

    const order = db.findOrderById(orderId);
    if (!order) { res.status(404).json({ success: false, error: 'Orden no encontrada' }); return; }
    if (order.userId !== req.user!.userId) { res.status(403).json({ success: false, error: 'Sin autorización' }); return; }

    const stripe = getStripe();
    if (stripe && paymentIntentId && !paymentIntentId.includes('mock')) {
      const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
      if (intent.status !== 'succeeded') { res.status(402).json({ success: false, error: 'El pago no fue completado' }); return; }
    }

    const updated = db.updateOrder(orderId, { status: 'paid', stripePaymentIntentId: paymentIntentId });

    // Acreditar ganancias al owner de cada producto (90%)
    for (const item of order.items) {
      const product = db.getProductById(item.productId);
      if (product?.ownerId) {
        const ownerCut = Math.round(item.subtotal * (1 - PLATFORM_FEE));
        db.addOwnerEarnings(product.ownerId, ownerCut);
      }
    }

    res.json({ success: true, data: updated, message: 'Pago confirmado correctamente' });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Error al confirmar pago' });
  }
}

export function getOrders(req: Request, res: Response): void {
  const orders = db.findOrdersByUserId(req.user!.userId);
  res.json({ success: true, data: { orders, total: orders.length } });
}

export function getOrderById(req: Request, res: Response): void {
  const order = db.findOrderById(req.params.id);
  if (!order) { res.status(404).json({ success: false, error: 'Orden no encontrada' }); return; }
  if (order.userId !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({ success: false, error: 'Sin autorización' }); return;
  }
  res.json({ success: true, data: order });
}

export function getOrderEarnings(req: Request, res: Response): void {
  const order = db.findOrderById(req.params.id);
  if (!order) { res.status(404).json({ success: false, error: 'Orden no encontrada' }); return; }
  if (order.userId !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({ success: false, error: 'Sin autorización' }); return;
  }
  const split = order.items.map(item => {
    const product = db.getProductById(item.productId);
    return {
      productId: item.productId,
      productName: product?.name,
      ownerId: product?.ownerId,
      ownerName: product?.ownerName,
      subtotal: item.subtotal,
      platformFee: Math.round(item.subtotal * PLATFORM_FEE),
      ownerEarnings: Math.round(item.subtotal * (1 - PLATFORM_FEE)),
    };
  });
  res.json({
    success: true,
    data: {
      orderId: order.id, total: order.total,
      platformFee: order.platformFee, ownerEarnings: order.ownerEarnings,
      platformFeeRate: PLATFORM_FEE, ownerEarningRate: 1 - PLATFORM_FEE,
      split,
    },
  });
}
