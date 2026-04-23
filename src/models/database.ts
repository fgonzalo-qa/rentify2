// src/models/database.ts

import { User, Product, Order, Cart } from '../types';

const PLATFORM_FEE = 0.10;

class Database {
  private users: Map<string, User> = new Map();
  private orders: Map<string, Order> = new Map();
  private carts: Map<string, Cart> = new Map();
  private products: Product[] = [];

  constructor() {
    this.seedProducts();
    this.seedDemoUsers();
  }

  // ======================== SEED ========================

  private seedProducts(): void {
    const defaults = {
      features: [], weightKg: 1, sizeCm: '30x20x10', deliveryMode: 'both' as const,
      pickupAddress: 'Buenos Aires, CABA', depositAmount: 0, minRentalDays: 1,
      condition: 'good' as const, photos: [], ownerPhone: '+54 11 5555-0001',
    };
    const base: Product[] = [
      { id:1,  name:'DJI Mavic 3 Pro',         category:'tech',    icon:'🚁', pricePerDay:4500,  description:'Drone profesional con cámara 4K/60fps, detección de obstáculos, 46 min de vuelo.', features:['Cámara 4K/60fps','Detección de obstáculos','46 min de vuelo','Control remoto incluido'], weightKg:0.9, sizeCm:'25x10x8', deliveryMode:'both', pickupAddress:'Palermo, CABA', depositAmount:50000, minRentalDays:1, condition:'like_new', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:284, badge:'hot', available:true, stock:3, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-20').toISOString() },
      { id:2,  name:'Sony A7 IV',               category:'tech',    icon:'📷', pricePerDay:3200,  description:'Cámara mirrorless full-frame 33MP con video 4K. Incluye lente 28-70mm.', features:['33MP Full-Frame','Video 4K','Incluye lente 28-70mm','Batería extra incluida'], weightKg:0.7, sizeCm:'13x10x8', deliveryMode:'both', pickupAddress:'Palermo, CABA', depositAmount:40000, minRentalDays:1, condition:'like_new', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:156, badge:'',    available:true, stock:2, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-21').toISOString() },
      { id:3,  name:'MacBook Pro M3',            category:'tech',    icon:'💻', pricePerDay:3800,  description:'MacBook Pro 14" con chip M3 Pro, 18GB RAM, 512GB SSD.', features:['Chip M3 Pro','18GB RAM','512GB SSD','Pantalla Liquid Retina XDR'], weightKg:1.6, sizeCm:'31x22x2', deliveryMode:'both', pickupAddress:'Palermo, CABA', depositAmount:80000, minRentalDays:1, condition:'like_new', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:412, badge:'hot', available:true, stock:4, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-22').toISOString() },
      { id:4,  name:'iPad Pro 12.9"',            category:'tech',    icon:'📱', pricePerDay:1800,  description:'iPad Pro con chip M2, pantalla Liquid Retina XDR, compatible con Apple Pencil.', features:['Chip M2','Pantalla 12.9" XDR','Compatible Apple Pencil','Wi-Fi + Celular'], weightKg:0.7, sizeCm:'28x21x1', deliveryMode:'both', pickupAddress:'Palermo, CABA', depositAmount:30000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:89,  badge:'new', available:true, stock:5, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-23').toISOString() },
      { id:5,  name:'Proyector 4K Sony',         category:'tech',    icon:'📽️', pricePerDay:2200,  description:'Proyector 4K HDR con 3200 lúmenes. Imagen de hasta 300".', features:['Resolución 4K HDR','3200 lúmenes','Imagen hasta 300"','HDMI + WiFi'], weightKg:3.5, sizeCm:'40x30x15', deliveryMode:'shipping', pickupAddress:'', depositAmount:25000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:67,  badge:'',    available:true, stock:2, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-24').toISOString() },
      { id:6,  name:'Taladro Bosch GSB',         category:'tools',   icon:'🔧', pricePerDay:480,   description:'Taladro percutor 750W con maletín y 25 accesorios.', features:['750W','Percutor','Maletín incluido','25 accesorios'], weightKg:2.1, sizeCm:'30x25x10', deliveryMode:'both', pickupAddress:'Villa Crespo, CABA', depositAmount:5000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:203, badge:'',    available:true, stock:6, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-25').toISOString() },
      { id:7,  name:'Amoladora Makita',          category:'tools',   icon:'⚙️', pricePerDay:320,   description:'Amoladora angular 9" de 2400W. Incluye discos de corte y lijado.', features:['2400W','Disco 9"','Discos de corte incluidos','Protección de seguridad'], weightKg:2.8, sizeCm:'35x15x15', deliveryMode:'pickup', pickupAddress:'Villa Crespo, CABA', depositAmount:4000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:91,  badge:'',    available:true, stock:4, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-26').toISOString() },
      { id:8,  name:'Andamio plegable',          category:'tools',   icon:'🏗️', pricePerDay:890,   description:'Andamio aluminio hasta 4m de altura, soporta 200kg.', features:['Hasta 4m altura','Soporta 200kg','Aluminio ligero','Plegable'], weightKg:12, sizeCm:'200x60x30', deliveryMode:'shipping', pickupAddress:'', depositAmount:15000, minRentalDays:2, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:44,  badge:'',    available:true, stock:2, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-27').toISOString() },
      { id:9,  name:'Carpa 6 personas',          category:'outdoor', icon:'⛺', pricePerDay:750,   description:'Carpa impermeable 4000mm para 6 personas con doble techo.', features:['6 personas','Impermeable 4000mm','Doble techo','Estacas incluidas'], weightKg:4.5, sizeCm:'50x30x20', deliveryMode:'shipping', pickupAddress:'', depositAmount:8000, minRentalDays:2, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:178, badge:'',    available:true, stock:3, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-28').toISOString() },
      { id:10, name:'Kayak doble',               category:'outdoor', icon:'🛶', pricePerDay:1200,  description:'Kayak inflable para 2 personas, incluye remos, bomba y mochila.', features:['2 personas','Inflable','Remos incluidos','Bomba y mochila'], weightKg:8, sizeCm:'60x40x20', deliveryMode:'pickup', pickupAddress:'Tigre, GBA', depositAmount:15000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:95,  badge:'new', available:true, stock:2, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-29').toISOString() },
      { id:11, name:'Bicicleta de montaña',      category:'outdoor', icon:'🚵', pricePerDay:600,   description:'MTB 29" con suspensión delantera, 21 velocidades.', features:['Rodado 29"','Suspensión delantera','21 velocidades','Marco aluminio'], weightKg:12, sizeCm:'170x60x100', deliveryMode:'pickup', pickupAddress:'Palermo, CABA', depositAmount:10000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:231, badge:'',    available:true, stock:5, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-30').toISOString() },
      { id:12, name:'Set camping completo',      category:'outdoor', icon:'🔥', pricePerDay:950,   description:'Carpa 4p, sleeping bag -10°C, colchoneta, cocinilla, utensilios.', features:['Carpa 4 personas','Sleeping bag -10°C','Cocinilla a gas','Utensilios completos'], weightKg:9, sizeCm:'60x40x30', deliveryMode:'shipping', pickupAddress:'', depositAmount:12000, minRentalDays:3, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:63,  badge:'',    available:true, stock:3, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-01-31').toISOString() },
      { id:13, name:'Sistema de sonido',         category:'events',  icon:'🔊', pricePerDay:5500,  description:'Sistema PA 2000W con 4 parlantes, 2 subwoofers, consola 16 canales.', features:['2000W RMS','4 parlantes + 2 subwoofers','Consola 16 canales','Micrófonos incluidos'], weightKg:80, sizeCm:'200x100x100', deliveryMode:'shipping', pickupAddress:'', depositAmount:60000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:128, badge:'hot', available:true, stock:1, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-01').toISOString() },
      { id:14, name:'Iluminación LED DJ',        category:'events',  icon:'💡', pricePerDay:2800,  description:'Kit de 12 luces LED RGB con DMX, strobo y barras de luz.', features:['12 luces LED RGB','Control DMX','Strobo incluido','Cable y soportes'], weightKg:25, sizeCm:'100x60x40', deliveryMode:'both', pickupAddress:'San Telmo, CABA', depositAmount:20000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:87,  badge:'',    available:true, stock:2, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-02').toISOString() },
      { id:15, name:'Carpa para eventos',        category:'events',  icon:'🎪', pricePerDay:8500,  description:'Carpa evento 10x20m, estructura de aluminio, laterales removibles.', features:['10x20 metros','Estructura aluminio','Laterales removibles','Capacidad 200 personas'], weightKg:200, sizeCm:'300x60x60', deliveryMode:'shipping', pickupAddress:'', depositAmount:80000, minRentalDays:2, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:34,  badge:'',    available:true, stock:1, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-03').toISOString() },
      { id:16, name:'Trotadora profesional',     category:'sports',  icon:'🏃', pricePerDay:1100,  description:'Cinta de correr 3.5HP con pantalla LED, 12 programas, inclinación automática.', features:['Motor 3.5HP','12 programas','Inclinación automática','Pantalla LED'], weightKg:90, sizeCm:'180x80x140', deliveryMode:'shipping', pickupAddress:'', depositAmount:20000, minRentalDays:7, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:156, badge:'',    available:true, stock:3, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-04').toISOString() },
      { id:17, name:'Bicicleta estática',        category:'sports',  icon:'🚲', pricePerDay:650,   description:'Bicicleta spinning con medidor de potencia, pantalla táctil y Bluetooth.', features:['Medidor de potencia','Pantalla táctil','Bluetooth','Resistencia ajustable'], weightKg:45, sizeCm:'120x55x130', deliveryMode:'shipping', pickupAddress:'', depositAmount:10000, minRentalDays:7, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:89,  badge:'new', available:true, stock:4, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-05').toISOString() },
      { id:18, name:'Pesas olímpicas 200kg',     category:'sports',  icon:'🏋️', pricePerDay:1400,  description:'Set olímpico 200kg con barra, collares y soporte para sentadillas.', features:['200kg total','Barra olímpica','Collares de seguridad','Soporte incluido'], weightKg:200, sizeCm:'220x120x120', deliveryMode:'shipping', pickupAddress:'', depositAmount:30000, minRentalDays:7, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:212, badge:'',    available:true, stock:2, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-06').toISOString() },
      { id:19, name:'Generador eléctrico 5500W', category:'home',    icon:'⚡', pricePerDay:1800,  description:'Generador 5500W a nafta con arranque eléctrico. Autonomía 8hs.', features:['5500W','Arranque eléctrico','Autonomía 8hs','4 tomas incluidas'], weightKg:68, sizeCm:'70x50x55', deliveryMode:'shipping', pickupAddress:'', depositAmount:25000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:76,  badge:'',    available:true, stock:2, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-07').toISOString() },
      { id:20, name:'Aspiradora industrial',     category:'home',    icon:'🌀', pricePerDay:420,   description:'Aspiradora 1400W con filtro HEPA, capacidad 20L.', features:['1400W','Filtro HEPA','Capacidad 20L','Para líquidos y sólidos'], weightKg:7, sizeCm:'40x40x60', deliveryMode:'both', pickupAddress:'Almagro, CABA', depositAmount:5000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:134, badge:'',    available:true, stock:5, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-08').toISOString() },
      { id:21, name:'Hidrolavadora Karcher',     category:'home',    icon:'💦', pricePerDay:680,   description:'Hidrolavadora 2800 PSI con kit completo de accesorios.', features:['2800 PSI','Kit completo','Manguera 8m','4 boquillas incluidas'], weightKg:8, sizeCm:'38x30x65', deliveryMode:'both', pickupAddress:'Almagro, CABA', depositAmount:8000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:298, badge:'',    available:true, stock:4, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-09').toISOString() },
      { id:22, name:'Mixer planetario',          category:'home',    icon:'🍳', pricePerDay:540,   description:'Batidora planetaria 10L con todos los accesorios.', features:['10L capacidad','Batidor, gancho y mezclador','3 velocidades','Bowl de acero'], weightKg:11, sizeCm:'38x24x37', deliveryMode:'both', pickupAddress:'Caballito, CABA', depositAmount:6000, minRentalDays:1, condition:'like_new', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:167, badge:'new', available:true, stock:3, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-10').toISOString() },
      { id:23, name:'Telescopio Celestron',      category:'outdoor', icon:'🔭', pricePerDay:1600,  description:'Telescopio refractor 70mm con montura altazimutal.', features:['Apertura 70mm','Montura altazimutal','Ocular 10mm y 25mm','Trípode incluido'], weightKg:3.5, sizeCm:'90x20x20', deliveryMode:'both', pickupAddress:'Belgrano, CABA', depositAmount:12000, minRentalDays:1, condition:'good', photos:[], ownerPhone:'+54 11 5555-0001', stars:4, reviews:54,  badge:'',    available:true, stock:2, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-11').toISOString() },
      { id:24, name:'Cámara de acción 360°',    category:'tech',    icon:'🎥', pricePerDay:950,   description:'Cámara Insta360 One X3 con estabilización FlowState. Video 5.7K 360°.', features:['Video 5.7K 360°','Estabilización FlowState','Resistente al agua','Selfie stick incluido'], weightKg:0.3, sizeCm:'12x5x3', deliveryMode:'both', pickupAddress:'Palermo, CABA', depositAmount:15000, minRentalDays:1, condition:'like_new', photos:[], ownerPhone:'+54 11 5555-0001', stars:5, reviews:199, badge:'hot', available:true, stock:3, ownerId:'usr_owner_001', ownerName:'Carlos Propietario', ownerEarningRate:0.90, status:'approved', createdAt:new Date('2024-02-12').toISOString() },
    ];

    // Aplicar aumento del 2200% (×23)
    this.products = base.map(p => ({ ...p, pricePerDay: p.pricePerDay * 23 }));
  }

  private seedDemoUsers(): void {
    const hash = '$2a$10$nNSJyc9mOTCVj1cHInLyV.CwuV9piwH3lMQiSRyfGJsN9y2I0hR6u';

    const admin: User = {
      id: 'usr_admin_001', name: 'Admin Rentify', email: 'admin@rentify.com',
      passwordHash: hash, role: 'admin',
      createdAt: new Date('2024-01-01').toISOString(),
      orders: [], listings: [], earnings: 0,
    };
    const owner: User = {
      id: 'usr_owner_001', name: 'Carlos Propietario', email: 'owner@rentify.com',
      passwordHash: hash, role: 'owner',
      createdAt: new Date('2024-01-10').toISOString(),
      orders: [], listings: [], earnings: 0,
    };
    const renter: User = {
      id: 'usr_demo_001', name: 'Test User', email: 'test@test.com',
      passwordHash: hash, role: 'renter',
      createdAt: new Date('2024-01-15').toISOString(),
      orders: [], listings: [], earnings: 0,
    };

    [admin, owner, renter].forEach(u => {
      this.users.set(u.id, u);
      this.users.set(u.email.toLowerCase(), u);
    });
  }

  // ======================== USERS ========================

  findUserByEmail(email: string): User | undefined {
    return this.users.get(email.toLowerCase());
  }

  findUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  createUser(user: User): User {
    this.users.set(user.id, user);
    this.users.set(user.email.toLowerCase(), user);
    return user;
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    this.users.set(updated.email.toLowerCase(), updated);
    return updated;
  }

  getAllUsers(): User[] {
    const seen = new Set<string>();
    const result: User[] = [];
    this.users.forEach(u => {
      if (!seen.has(u.id)) { seen.add(u.id); result.push(u); }
    });
    return result;
  }

  addOwnerEarnings(ownerId: string, amount: number): void {
    const owner = this.users.get(ownerId);
    if (owner) {
      owner.earnings = (owner.earnings || 0) + amount;
      this.users.set(ownerId, owner);
    }
  }

  // ======================== PRODUCTS ========================

  getAllProducts(category?: string, search?: string): Product[] {
    let list = this.products.filter(p => p.status === 'approved');
    if (category && category !== 'all') list = list.filter(p => p.category === category);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }
    return list;
  }

  getAllProductsAdmin(): Product[] {
    return [...this.products];
  }

  getProductById(id: number): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  createListing(product: Product): Product {
    this.products.push(product);
    const owner = this.users.get(product.ownerId);
    if (owner) {
      owner.listings.push(product);
      this.users.set(product.ownerId, owner);
    }
    return product;
  }

  updateProductStatus(id: number, status: 'approved' | 'rejected'): Product | undefined {
    const p = this.products.find(x => x.id === id);
    if (!p) return undefined;
    p.status = status;
    p.available = status === 'approved';
    return p;
  }

  getListingsByOwner(ownerId: string): Product[] {
    return this.products.filter(p => p.ownerId === ownerId);
  }

  // ======================== ORDERS ========================

  createOrder(order: Order): Order {
    this.orders.set(order.id, order);
    const user = this.users.get(order.userId);
    if (user) {
      user.orders.unshift(order);
      this.users.set(order.userId, user);
    }
    return order;
  }

  findOrderById(id: string): Order | undefined {
    return this.orders.get(id);
  }

  findOrdersByUserId(userId: string): Order[] {
    return Array.from(this.orders.values()).filter(o => o.userId === userId);
  }

  updateOrder(id: string, updates: Partial<Order>): Order | undefined {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updated = { ...order, ...updates, updatedAt: new Date().toISOString() };
    this.orders.set(id, updated);
    return updated;
  }

  // ======================== CART ========================

  getCart(userId: string): Cart {
    return this.carts.get(userId) || { userId, items: [], total: 0, deposit: 0, grandTotal: 0 };
  }

  setCart(userId: string, cart: Cart): Cart {
    this.carts.set(userId, cart);
    return cart;
  }

  clearCart(userId: string): void {
    this.carts.delete(userId);
  }

  reset(): void {
    this.users.clear();
    this.orders.clear();
    this.carts.clear();
    this.products = [];
    this.seedProducts();
    this.seedDemoUsers();
  }
}

export const db = new Database();
export { PLATFORM_FEE };
