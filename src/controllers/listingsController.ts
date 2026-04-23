// src/controllers/listingsController.ts

import { Request, Response } from 'express';
import { db, PLATFORM_FEE } from '../models/database';
import { Product, CreateListingBody } from '../types';

export function createListing(req: Request, res: Response): void {
  try {
    const body = req.body as CreateListingBody;
    const { name, category, icon, pricePerDay, description, features, weightKg, sizeCm, deliveryMode, pickupAddress, depositAmount, minRentalDays, condition, photos, stock, ownerPhone } = body;

    if (!name || !category || !pricePerDay || !description) {
      res.status(400).json({ success: false, error: 'Faltan campos requeridos: name, category, pricePerDay, description' }); return;
    }
    if ((deliveryMode === 'pickup' || deliveryMode === 'both') && !pickupAddress) {
      res.status(400).json({ success: false, error: 'Dirección de retiro requerida para el modo de entrega seleccionado' }); return;
    }

    const owner = db.findUserById(req.user!.userId);
    if (!owner) { res.status(404).json({ success: false, error: 'Usuario no encontrado' }); return; }

    const newProduct: Product = {
      id: Date.now(), name: name.trim(), category, icon: icon?.trim() || '📦',
      pricePerDay: Number(pricePerDay), description: description.trim(),
      features: Array.isArray(features) ? features.filter((f: string) => f.trim()) : [],
      weightKg: Number(weightKg) || 1, sizeCm: sizeCm?.trim() || '',
      deliveryMode: deliveryMode || 'both', pickupAddress: pickupAddress?.trim() || '',
      depositAmount: Number(depositAmount) || 0, minRentalDays: Number(minRentalDays) || 1,
      condition: condition || 'good', photos: Array.isArray(photos) ? photos : [],
      stock: Number(stock) || 1, ownerPhone: ownerPhone?.trim() || '',
      stars: 0, reviews: 0, badge: '', available: false,
      ownerId: req.user!.userId, ownerName: owner.name,
      ownerEarningRate: 1 - PLATFORM_FEE, status: 'pending',
      createdAt: new Date().toISOString(),
    };

    db.createListing(newProduct);
    res.status(201).json({ success: true, data: newProduct, message: 'Producto enviado para revisión del administrador' });
  } catch (e) {
    console.error('[Listings] createListing error:', e);
    res.status(500).json({ success: false, error: 'Error al publicar producto' });
  }
}

export function getMyListings(req: Request, res: Response): void {
  const listings = db.getListingsByOwner(req.user!.userId);
  res.json({ success: true, data: { listings, total: listings.length } });
}

export function calculateSplit(req: Request, res: Response): void {
  const { pricePerDay, duration = '1' } = req.query;
  const price = Number(pricePerDay);
  if (!price || price <= 0) { res.status(400).json({ success: false, error: 'pricePerDay inválido' }); return; }
  const dur = Number(duration);
  const total = price * dur;
  const platformFee = Math.round(total * PLATFORM_FEE);
  res.json({ success: true, data: { total, platformFee, ownerEarnings: total - platformFee, platformFeeRate: PLATFORM_FEE, ownerEarningRate: 1 - PLATFORM_FEE, pricePerDay: price, duration: dur } });
}
