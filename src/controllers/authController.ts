// src/controllers/authController.ts

import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../models/database';
import { RegisterBody, LoginBody, User, UserRole } from '../types';

function signToken(userId: string, email: string, role: UserRole): string {
  return jwt.sign(
    { userId, email, role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as jwt.SignOptions
  );
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, password, role } = req.body as RegisterBody;

    if (!name || !email || !password) {
      res.status(400).json({ success: false, error: 'Todos los campos son requeridos' }); return;
    }
    if (password.length < 6) {
      res.status(400).json({ success: false, error: 'La contraseña debe tener al menos 6 caracteres' }); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ success: false, error: 'Email inválido' }); return;
    }
    if (db.findUserByEmail(email)) {
      res.status(409).json({ success: false, error: 'El email ya está registrado' }); return;
    }

    const allowedRoles: UserRole[] = ['owner', 'renter'];
    const assignedRole: UserRole = allowedRoles.includes(role as UserRole) ? (role as UserRole) : 'renter';

    const newUser: User = {
      id: `usr_${uuidv4().replace(/-/g, '').slice(0, 12)}`,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: await bcrypt.hash(password, 10),
      role: assignedRole,
      createdAt: new Date().toISOString(),
      orders: [], listings: [], earnings: 0,
    };

    db.createUser(newUser);
    const token = signToken(newUser.id, newUser.email, newUser.role);

    res.status(201).json({
      success: true,
      data: { token, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, createdAt: newUser.createdAt } },
      message: 'Usuario registrado correctamente',
    });
  } catch (e) {
    console.error('[Auth] register error:', e);
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body as LoginBody;

    if (!email || !password) {
      res.status(400).json({ success: false, error: 'Email y contraseña requeridos' }); return;
    }

    const user = db.findUserByEmail(email.toLowerCase());
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ success: false, error: 'Credenciales inválidas' }); return;
    }

    const token = signToken(user.id, user.email, user.role);

    res.json({
      success: true,
      data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt, earnings: user.earnings } },
      message: 'Sesión iniciada correctamente',
    });
  } catch (e) {
    console.error('[Auth] login error:', e);
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
}

export function getMe(req: Request, res: Response): void {
  try {
    const user = db.findUserById(req.user!.userId);
    if (!user) { res.status(404).json({ success: false, error: 'Usuario no encontrado' }); return; }
    res.json({
      success: true,
      data: { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt, totalOrders: user.orders.length, totalListings: user.listings.length, earnings: user.earnings },
    });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  try {
    const { name, email } = req.body;
    const updates: Partial<User> = {};
    if (name) updates.name = name.trim();
    if (email) updates.email = email.toLowerCase().trim();
    const updated = db.updateUser(req.user!.userId, updates);
    if (!updated) { res.status(404).json({ success: false, error: 'Usuario no encontrado' }); return; }
    res.json({ success: true, data: { id: updated.id, name: updated.name, email: updated.email, role: updated.role }, message: 'Perfil actualizado' });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
}
