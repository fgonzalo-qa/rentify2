// src/controllers/adminController.ts

import { Request, Response } from 'express';
import { db, PLATFORM_FEE } from '../models/database';
import { UserRole } from '../types';

export function getDashboard(_req: Request, res: Response): void {
  const users    = db.getAllUsers();
  const products = db.getAllProductsAdmin();
  const totalRevenue = Array.from(users).reduce((sum, u) =>
    sum + u.orders.reduce((s2, o) => s2 + (o.total || 0), 0), 0);

  res.json({
    success: true,
    data: {
      users: {
        total:   users.length,
        admins:  users.filter(u => u.role === 'admin').length,
        owners:  users.filter(u => u.role === 'owner').length,
        renters: users.filter(u => u.role === 'renter').length,
      },
      products: {
        total:    products.length,
        pending:  products.filter(p => p.status === 'pending').length,
        approved: products.filter(p => p.status === 'approved').length,
        rejected: products.filter(p => p.status === 'rejected').length,
      },
      revenue: {
        totalRevenue,
        platformRevenue: Math.round(totalRevenue * PLATFORM_FEE),
        ownerRevenue:    Math.round(totalRevenue * (1 - PLATFORM_FEE)),
        platformFeeRate: PLATFORM_FEE,
      },
    },
  });
}

export function getAllProductsAdmin(_req: Request, res: Response): void {
  const products = db.getAllProductsAdmin();
  res.json({
    success: true,
    data: {
      products,
      total:    products.length,
      pending:  products.filter(p => p.status === 'pending').length,
      approved: products.filter(p => p.status === 'approved').length,
      rejected: products.filter(p => p.status === 'rejected').length,
    },
  });
}

export function moderateProduct(req: Request, res: Response): void {
  const id = parseInt(req.params.id, 10);
  const { action } = req.body as { action: 'approve' | 'reject' };
  if (!['approve', 'reject'].includes(action)) {
    res.status(400).json({ success: false, error: 'Acción inválida. Usar: approve | reject' }); return;
  }
  const product = db.updateProductStatus(id, action === 'approve' ? 'approved' : 'rejected');
  if (!product) { res.status(404).json({ success: false, error: 'Producto no encontrado' }); return; }
  res.json({ success: true, data: product, message: `Producto ${action === 'approve' ? 'aprobado' : 'rechazado'}` });
}

export function getAllUsers(_req: Request, res: Response): void {
  const users = db.getAllUsers().map(u => ({
    id: u.id, name: u.name, email: u.email, role: u.role,
    createdAt: u.createdAt, totalOrders: u.orders.length,
    totalListings: u.listings.length, earnings: u.earnings,
  }));
  res.json({ success: true, data: { users, total: users.length } });
}

export function updateUserRole(req: Request, res: Response): void {
  const { userId } = req.params;
  const { role } = req.body as { role: UserRole };
  if (!['admin', 'owner', 'renter'].includes(role)) {
    res.status(400).json({ success: false, error: 'Rol inválido. Usar: admin | owner | renter' }); return;
  }
  const updated = db.updateUser(userId, { role });
  if (!updated) { res.status(404).json({ success: false, error: 'Usuario no encontrado' }); return; }
  res.json({ success: true, data: { id: updated.id, name: updated.name, role: updated.role }, message: 'Rol actualizado' });
}
