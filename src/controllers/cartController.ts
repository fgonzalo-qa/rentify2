// src/controllers/cartController.ts

import { Request, Response } from 'express';
import { db } from '../models/database';
import { CartItem, Cart } from '../types';

function calcTotals(items: CartItem[]): { total: number; deposit: number; grandTotal: number } {
  const total = items.reduce((s, i) => s + i.subtotal, 0);
  const deposit = Math.round(total * 0.2);
  return { total, deposit, grandTotal: total + deposit };
}

export function getCart(req: Request, res: Response): void {
  res.json({ success: true, data: db.getCart(req.user!.userId) });
}

export function addItemToCart(req: Request, res: Response): void {
  try {
    const { productId, duration } = req.body;
    if (!productId || !duration || duration < 1) {
      res.status(400).json({ success: false, error: 'productId y duration son requeridos' }); return;
    }
    const product = db.getProductById(Number(productId));
    if (!product) { res.status(404).json({ success: false, error: 'Producto no encontrado' }); return; }
    if (!product.available || product.status !== 'approved') {
      res.status(409).json({ success: false, error: 'Producto no disponible' }); return;
    }
    const cart = db.getCart(req.user!.userId);
    const idx = cart.items.findIndex(i => i.productId === Number(productId));
    const item: CartItem = { productId: product.id, product, duration: Number(duration), subtotal: product.pricePerDay * Number(duration) };
    if (idx >= 0) cart.items[idx] = item; else cart.items.push(item);
    const updated: Cart = { ...cart, ...calcTotals(cart.items) };
    db.setCart(req.user!.userId, updated);
    res.status(201).json({ success: true, data: updated, message: 'Producto agregado al carrito' });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Error al agregar al carrito' });
  }
}

export function removeItemFromCart(req: Request, res: Response): void {
  try {
    const productId = parseInt(req.params.productId, 10);
    if (isNaN(productId)) { res.status(400).json({ success: false, error: 'ID inválido' }); return; }
    const cart = db.getCart(req.user!.userId);
    const prev = cart.items.length;
    cart.items = cart.items.filter(i => i.productId !== productId);
    if (cart.items.length === prev) { res.status(404).json({ success: false, error: 'Item no encontrado' }); return; }
    const updated: Cart = { ...cart, ...calcTotals(cart.items) };
    db.setCart(req.user!.userId, updated);
    res.json({ success: true, data: updated, message: 'Producto eliminado del carrito' });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Error al eliminar del carrito' });
  }
}

export function clearCart(req: Request, res: Response): void {
  db.clearCart(req.user!.userId);
  res.json({ success: true, message: 'Carrito vaciado' });
}
