// src/controllers/productsController.ts

import { Request, Response } from 'express';
import { db } from '../models/database';
import { ProductCategory } from '../types';

export function getProducts(req: Request, res: Response): void {
  try {
    const { category, search, page = '1', limit = '24' } = req.query;
    const all = db.getAllProducts(category as string, search as string);
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const paginated = all.slice((pageNum - 1) * limitNum, pageNum * limitNum);
    res.json({
      success: true,
      data: { products: paginated, total: all.length, page: pageNum, totalPages: Math.ceil(all.length / limitNum) },
    });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Error al obtener productos' });
  }
}

export function getProductById(req: Request, res: Response): void {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, error: 'ID inválido' }); return; }
    const product = db.getProductById(id);
    if (!product) { res.status(404).json({ success: false, error: 'Producto no encontrado' }); return; }
    if (product.status !== 'approved') { res.status(404).json({ success: false, error: 'Producto no disponible' }); return; }
    res.json({ success: true, data: product });
  } catch (e) {
    res.status(500).json({ success: false, error: 'Error al obtener producto' });
  }
}

export function getCategories(_req: Request, res: Response): void {
  const cats: ProductCategory[] = ['tech', 'tools', 'outdoor', 'events', 'sports', 'home'];
  const categories = cats.map(id => ({
    id, label: { tech:'Tecnología', tools:'Herramientas', outdoor:'Outdoor', events:'Eventos', sports:'Deportes', home:'Hogar' }[id],
    count: db.getAllProducts(id).length,
  }));
  res.json({ success: true, data: { categories } });
}
