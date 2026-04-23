// tests/api/api.spec.ts
import { test, expect } from '@playwright/test';
import { getAuthToken, apiCall, USERS } from '../helpers';

// ======================== HEALTH ========================
test.describe('API — Health', () => {
  test('GET /health → 200 ok', async () => {
    const { status, body } = await apiCall('/health');
    expect(status).toBe(200);
    expect(body.success).toBe(true);
    expect((body.data as any).status).toBe('ok');
    expect((body.data as any).version).toBe('2.0.0');
  });
});

// ======================== AUTH ========================
test.describe('API — Auth', () => {

  test('POST /auth/login renter → 200 con token y role', async () => {
    const { status, body } = await apiCall('/auth/login', { method:'POST', body: JSON.stringify({ email: USERS.renter.email, password: USERS.renter.password }) });
    expect(status).toBe(200);
    expect(body.success).toBe(true);
    expect((body.data as any).token).toBeTruthy();
    expect((body.data as any).user.role).toBe('renter');
  });

  test('POST /auth/login owner → role owner', async () => {
    const { status, body } = await apiCall('/auth/login', { method:'POST', body: JSON.stringify({ email: USERS.owner.email, password: USERS.owner.password }) });
    expect(status).toBe(200);
    expect((body.data as any).user.role).toBe('owner');
  });

  test('POST /auth/login admin → role admin', async () => {
    const { status, body } = await apiCall('/auth/login', { method:'POST', body: JSON.stringify({ email: USERS.admin.email, password: USERS.admin.password }) });
    expect(status).toBe(200);
    expect((body.data as any).user.role).toBe('admin');
  });

  test('POST /auth/login credenciales incorrectas → 401', async () => {
    const { status, body } = await apiCall('/auth/login', { method:'POST', body: JSON.stringify({ email: 'no@existe.com', password: 'mal' }) });
    expect(status).toBe(401);
    expect(body.success).toBe(false);
  });

  test('POST /auth/register como renter → 201', async () => {
    const email = `test.reg.${Date.now()}@api.com`;
    const { status, body } = await apiCall('/auth/register', { method:'POST', body: JSON.stringify({ name:'API User', email, password:'pw123456', role:'renter' }) });
    expect(status).toBe(201);
    expect((body.data as any).user.role).toBe('renter');
  });

  test('POST /auth/register como owner → 201 con role owner', async () => {
    const email = `owner.reg.${Date.now()}@api.com`;
    const { status, body } = await apiCall('/auth/register', { method:'POST', body: JSON.stringify({ name:'Owner API', email, password:'pw123456', role:'owner' }) });
    expect(status).toBe(201);
    expect((body.data as any).user.role).toBe('owner');
  });

  test('POST /auth/register email duplicado → 409', async () => {
    const { status } = await apiCall('/auth/register', { method:'POST', body: JSON.stringify({ name:'X', email: USERS.renter.email, password:'123456' }) });
    expect(status).toBe(409);
  });

  test('POST /auth/register contraseña corta → 400', async () => {
    const { status } = await apiCall('/auth/register', { method:'POST', body: JSON.stringify({ name:'X', email:'short@test.com', password:'123' }) });
    expect(status).toBe(400);
  });

  test('GET /auth/me → perfil del usuario autenticado', async () => {
    const token = await getAuthToken('renter');
    const { status, body } = await apiCall('/auth/me', {}, token);
    expect(status).toBe(200);
    expect((body.data as any).email).toBe(USERS.renter.email);
    expect((body.data as any).role).toBe('renter');
  });

  test('GET /auth/me sin token → 401', async () => {
    const { status } = await apiCall('/auth/me');
    expect(status).toBe(401);
  });
});

// ======================== PRODUCTS ========================
test.describe('API — Productos', () => {

  test('GET /products → lista de productos aprobados', async () => {
    const { status, body } = await apiCall('/products');
    expect(status).toBe(200);
    const data = body.data as any;
    expect(Array.isArray(data.products)).toBe(true);
    expect(data.products.length).toBeGreaterThan(0);
    // Todos deben ser approved
    data.products.forEach((p: any) => expect(p.status).toBe('approved'));
  });

  test('GET /products — cada producto tiene ownerId y ownerName', async () => {
    const { body } = await apiCall('/products');
    const products = (body.data as any).products;
    products.slice(0,5).forEach((p: any) => {
      expect(p.ownerId).toBeTruthy();
      expect(p.ownerName).toBeTruthy();
      expect(p.ownerEarningRate).toBe(0.90);
    });
  });

  test('GET /products?category=tech → solo tech', async () => {
    const { body } = await apiCall('/products?category=tech');
    const products = (body.data as any).products as any[];
    expect(products.every(p => p.category === 'tech')).toBe(true);
  });

  test('GET /products?search=drone → resultados relevantes', async () => {
    const { status, body } = await apiCall('/products?search=drone');
    expect(status).toBe(200);
    expect((body.data as any).products.length).toBeGreaterThan(0);
  });

  test('GET /products/:id → producto correcto', async () => {
    const { status, body } = await apiCall('/products/1');
    expect(status).toBe(200);
    expect((body.data as any).id).toBe(1);
  });

  test('GET /products/:id inexistente → 404', async () => {
    const { status } = await apiCall('/products/99999');
    expect(status).toBe(404);
  });

  test('GET /products/categories → lista de categorías', async () => {
    const { status, body } = await apiCall('/products/categories');
    expect(status).toBe(200);
    const cats = (body.data as any).categories;
    expect(cats.length).toBe(6);
  });
});

// ======================== CART ========================
test.describe('API — Carrito', () => {

  test('GET /cart sin token → 401', async () => {
    const { status } = await apiCall('/cart');
    expect(status).toBe(401);
  });

  test('GET /cart autenticado → carrito vacío o con items', async () => {
    const token = await getAuthToken('renter');
    const { status, body } = await apiCall('/cart', {}, token);
    expect(status).toBe(200);
    expect(Array.isArray((body.data as any).items)).toBe(true);
  });

  test('POST /cart/items → agrega producto', async () => {
    const token = await getAuthToken('renter');
    await apiCall('/cart', { method:'DELETE' }, token);
    const { status, body } = await apiCall('/cart/items', { method:'POST', body: JSON.stringify({ productId:1, duration:3 }) }, token);
    expect(status).toBe(201);
    const items = (body.data as any).items as any[];
    expect(items.length).toBe(1);
    expect(items[0].duration).toBe(3);
  });

  test('POST /cart/items → subtotal correcto (precio × duración)', async () => {
    const token = await getAuthToken('renter');
    await apiCall('/cart', { method:'DELETE' }, token);
    const { body: prodBody } = await apiCall('/products/1');
    const price = (prodBody.data as any).pricePerDay;
    const { body } = await apiCall('/cart/items', { method:'POST', body: JSON.stringify({ productId:1, duration:5 }) }, token);
    const item = ((body.data as any).items as any[])[0];
    expect(item.subtotal).toBe(price * 5);
  });

  test('DELETE /cart/items/:id → elimina el producto', async () => {
    const token = await getAuthToken('renter');
    await apiCall('/cart/items', { method:'POST', body: JSON.stringify({ productId:2, duration:1 }) }, token);
    const { status } = await apiCall('/cart/items/2', { method:'DELETE' }, token);
    expect(status).toBe(200);
  });

  test('DELETE /cart → vacía el carrito', async () => {
    const token = await getAuthToken('renter');
    await apiCall('/cart/items', { method:'POST', body: JSON.stringify({ productId:3, duration:1 }) }, token);
    await apiCall('/cart', { method:'DELETE' }, token);
    const { body } = await apiCall('/cart', {}, token);
    expect((body.data as any).items.length).toBe(0);
  });
});

// ======================== LISTINGS (OWNER) ========================
test.describe('API — Listings (Owner)', () => {

  test('POST /listings owner → crea producto con status pending', async () => {
    const token = await getAuthToken('owner');
    const { status, body } = await apiCall('/listings', {
      method:'POST',
      body: JSON.stringify({ name:'Producto API Test', category:'tech', icon:'💻', pricePerDay:1000, description:'Descripción de prueba suficientemente larga', stock:2 })
    }, token);
    expect(status).toBe(201);
    expect((body.data as any).status).toBe('pending');
    expect((body.data as any).available).toBe(false);
    expect((body.data as any).ownerEarningRate).toBe(0.90);
  });

  test('POST /listings renter → 403 sin permisos', async () => {
    const token = await getAuthToken('renter');
    const { status } = await apiCall('/listings', {
      method:'POST',
      body: JSON.stringify({ name:'Test', category:'tech', pricePerDay:1000, description:'Desc' })
    }, token);
    expect(status).toBe(403);
  });

  test('POST /listings sin token → 401', async () => {
    const { status } = await apiCall('/listings', { method:'POST', body: JSON.stringify({ name:'Test', category:'tech', pricePerDay:1000, description:'Desc' }) });
    expect(status).toBe(401);
  });

  test('GET /listings/mine owner → lista sus publicaciones', async () => {
    const token = await getAuthToken('owner');
    const { status, body } = await apiCall('/listings/mine', {}, token);
    expect(status).toBe(200);
    expect(Array.isArray((body.data as any).listings)).toBe(true);
  });

  test('GET /listings/split → calcula el split correctamente', async () => {
    const token = await getAuthToken('owner');
    const { status, body } = await apiCall('/listings/split?pricePerDay=10000&duration=3', {}, token);
    expect(status).toBe(200);
    const data = body.data as any;
    expect(data.total).toBe(30000);
    expect(data.platformFee).toBe(3000);      // 10%
    expect(data.ownerEarnings).toBe(27000);   // 90%
    expect(data.platformFeeRate).toBe(0.10);
    expect(data.ownerEarningRate).toBe(0.90);
  });
});

// ======================== ADMIN ========================
test.describe('API — Admin', () => {

  test('GET /admin/dashboard admin → estadísticas', async () => {
    const token = await getAuthToken('admin');
    const { status, body } = await apiCall('/admin/dashboard', {}, token);
    expect(status).toBe(200);
    const data = body.data as any;
    expect(data.users.total).toBeGreaterThan(0);
    expect(data.products.total).toBeGreaterThan(0);
    expect(data.revenue.platformFeeRate).toBe(0.10);
  });

  test('GET /admin/dashboard renter → 403', async () => {
    const token = await getAuthToken('renter');
    const { status } = await apiCall('/admin/dashboard', {}, token);
    expect(status).toBe(403);
  });

  test('GET /admin/dashboard owner → 403', async () => {
    const token = await getAuthToken('owner');
    const { status } = await apiCall('/admin/dashboard', {}, token);
    expect(status).toBe(403);
  });

  test('GET /admin/products admin → todos los productos con status', async () => {
    const token = await getAuthToken('admin');
    const { status, body } = await apiCall('/admin/products', {}, token);
    expect(status).toBe(200);
    const data = body.data as any;
    expect(data.total).toBeGreaterThan(0);
    expect(typeof data.pending).toBe('number');
    expect(typeof data.approved).toBe('number');
  });

  test('POST /admin/products/:id/moderate → aprueba un producto', async () => {
    // Crear producto pendiente
    const ownerToken = await getAuthToken('owner');
    const { body: listBody } = await apiCall('/listings', {
      method:'POST',
      body: JSON.stringify({ name:'Moderar este producto', category:'home', pricePerDay:500, description:'Para testear la moderación del admin' })
    }, ownerToken);
    const productId = (listBody.data as any).id;

    // Admin lo aprueba
    const adminToken = await getAuthToken('admin');
    const { status, body } = await apiCall(`/admin/products/${productId}/moderate`, { method:'POST', body: JSON.stringify({ action:'approve' }) }, adminToken);
    expect(status).toBe(200);
    expect((body.data as any).status).toBe('approved');
    expect((body.data as any).available).toBe(true);
  });

  test('POST /admin/products/:id/moderate → rechaza un producto', async () => {
    const ownerToken = await getAuthToken('owner');
    const { body: listBody } = await apiCall('/listings', {
      method:'POST',
      body: JSON.stringify({ name:'Rechazar este', category:'home', pricePerDay:200, description:'Para testear el rechazo por parte del admin' })
    }, ownerToken);
    const productId = (listBody.data as any).id;

    const adminToken = await getAuthToken('admin');
    const { status, body } = await apiCall(`/admin/products/${productId}/moderate`, { method:'POST', body: JSON.stringify({ action:'reject' }) }, adminToken);
    expect(status).toBe(200);
    expect((body.data as any).status).toBe('rejected');
    expect((body.data as any).available).toBe(false);
  });

  test('POST /admin/products/:id/moderate acción inválida → 400', async () => {
    const token = await getAuthToken('admin');
    const { status } = await apiCall('/admin/products/1/moderate', { method:'POST', body: JSON.stringify({ action:'delete' }) }, token);
    expect(status).toBe(400);
  });

  test('GET /admin/users → lista todos los usuarios', async () => {
    const token = await getAuthToken('admin');
    const { status, body } = await apiCall('/admin/users', {}, token);
    expect(status).toBe(200);
    const users = (body.data as any).users as any[];
    expect(users.length).toBeGreaterThanOrEqual(3);
    expect(users.some(u => u.role === 'admin')).toBe(true);
    expect(users.some(u => u.role === 'owner')).toBe(true);
    expect(users.some(u => u.role === 'renter')).toBe(true);
  });

  test('PUT /admin/users/:id/role → cambia el rol', async () => {
    // Crear un usuario nuevo para cambiar su rol
    const email = `role.change.${Date.now()}@test.com`;
    const { body: regBody } = await apiCall('/auth/register', { method:'POST', body: JSON.stringify({ name:'Role Test', email, password:'pw123456', role:'renter' }) });
    const userId = (regBody.data as any).user.id;

    const adminToken = await getAuthToken('admin');
    const { status, body } = await apiCall(`/admin/users/${userId}/role`, { method:'PUT', body: JSON.stringify({ role:'owner' }) }, adminToken);
    expect(status).toBe(200);
    expect((body.data as any).role).toBe('owner');
  });

  test('PUT /admin/users/:id/role rol inválido → 400', async () => {
    const token = await getAuthToken('admin');
    const { status } = await apiCall('/admin/users/usr_demo_001/role', { method:'PUT', body: JSON.stringify({ role:'superadmin' }) }, token);
    expect(status).toBe(400);
  });
});

// ======================== ORDERS & PAYMENTS ========================
test.describe('API — Órdenes y pagos', () => {

  const shipping = { name:'Test', surname:'User', email:'t@t.com', phone:'123', street:'Calle 1', city:'BA', zipCode:'1000' };

  test('POST /payments/intent → crea payment intent', async () => {
    const token = await getAuthToken('renter');
    const { status, body } = await apiCall('/payments/intent', { method:'POST', body: JSON.stringify({ amount: 500000 }) }, token);
    expect(status).toBe(200);
    expect((body.data as any).clientSecret).toBeTruthy();
    expect((body.data as any).paymentIntentId).toBeTruthy();
  });

  test('POST /orders → crea orden con split 10/90', async () => {
    const token = await getAuthToken('renter');
    const { body: prodBody } = await apiCall('/products/1');
    const product = prodBody.data as any;
    const cartItems = [{ productId:1, product, duration:3, subtotal: product.pricePerDay * 3 }];
    const { status, body } = await apiCall('/orders', { method:'POST', body: JSON.stringify({ cartItems, shippingAddress: shipping }) }, token);
    expect(status).toBe(201);
    const order = body.data as any;
    expect(order.id).toMatch(/^ORD-/);
    expect(order.platformFee).toBe(Math.round(order.subtotal * 0.10));
    expect(order.ownerEarnings).toBe(Math.round(order.subtotal * 0.90));
    expect(order.platformFee + order.ownerEarnings).toBe(order.subtotal);
  });

  test('GET /orders → historial del usuario autenticado', async () => {
    const token = await getAuthToken('renter');
    const { status, body } = await apiCall('/orders', {}, token);
    expect(status).toBe(200);
    expect(Array.isArray((body.data as any).orders)).toBe(true);
  });

  test('GET /orders/:id/earnings → split de ganancias de la orden', async () => {
    const token = await getAuthToken('renter');
    const { body: prodBody } = await apiCall('/products/2');
    const product = prodBody.data as any;
    const { body: orderBody } = await apiCall('/orders', { method:'POST', body: JSON.stringify({ cartItems:[{ productId:2, product, duration:1, subtotal: product.pricePerDay }], shippingAddress: shipping }) }, token);
    const orderId = (orderBody.data as any).id;

    const { status, body } = await apiCall(`/orders/${orderId}/earnings`, {}, token);
    expect(status).toBe(200);
    const data = body.data as any;
    expect(data.platformFeeRate).toBe(0.10);
    expect(data.ownerEarningRate).toBe(0.90);
    expect(data.split.length).toBe(1);
    expect(data.split[0].ownerName).toBeTruthy();
  });

  test('POST /payments/confirm → confirma el pago y acredita earnings al owner', async () => {
    const token = await getAuthToken('renter');
    const { body: prodBody } = await apiCall('/products/3');
    const product = prodBody.data as any;
    const subtotal = product.pricePerDay * 2;
    const cartItems = [{ productId:3, product, duration:2, subtotal }];

    const { body: piBody } = await apiCall('/payments/intent', { method:'POST', body: JSON.stringify({ amount: subtotal * 100 }) }, token);
    const piId = (piBody.data as any).paymentIntentId;

    const { body: orderBody } = await apiCall('/orders', { method:'POST', body: JSON.stringify({ cartItems, shippingAddress: shipping }) }, token);
    const orderId = (orderBody.data as any).id;

    const { status, body } = await apiCall('/payments/confirm', { method:'POST', body: JSON.stringify({ orderId, paymentIntentId: piId }) }, token);
    expect(status).toBe(200);
    expect((body.data as any).status).toBe('paid');
  });
});

// ======================== SEGURIDAD ========================
test.describe('API — Seguridad y permisos', () => {

  test('renter no puede acceder a /admin/dashboard', async () => {
    const token = await getAuthToken('renter');
    const { status } = await apiCall('/admin/dashboard', {}, token);
    expect(status).toBe(403);
  });

  test('owner no puede acceder a /admin/users', async () => {
    const token = await getAuthToken('owner');
    const { status } = await apiCall('/admin/users', {}, token);
    expect(status).toBe(403);
  });

  test('renter no puede publicar productos', async () => {
    const token = await getAuthToken('renter');
    const { status } = await apiCall('/listings', { method:'POST', body: JSON.stringify({ name:'X', category:'tech', pricePerDay:100, description:'D' }) }, token);
    expect(status).toBe(403);
  });

  test('usuario no puede ver orden de otro usuario', async () => {
    // Crear orden con renter
    const renterToken = await getAuthToken('renter');
    const { body: prodBody } = await apiCall('/products/1');
    const product = prodBody.data as any;
    const { body: orderBody } = await apiCall('/orders', { method:'POST', body: JSON.stringify({ cartItems:[{ productId:1, product, duration:1, subtotal: product.pricePerDay }], shippingAddress:{ name:'T', surname:'T', email:'t@t.com', phone:'1', street:'S', city:'C', zipCode:'1' } }) }, renterToken);
    const orderId = (orderBody.data as any).id;

    // Intentar acceder con otro usuario (owner)
    const ownerToken = await getAuthToken('owner');
    const { status } = await apiCall(`/orders/${orderId}`, {}, ownerToken);
    expect(status).toBe(403);
  });

  test('todos los endpoints protegidos devuelven 401 sin token', async () => {
    const endpoints = [
      { path:'/auth/me',           method:'GET'    },
      { path:'/cart',              method:'GET'    },
      { path:'/orders',            method:'GET'    },
      { path:'/payments/intent',   method:'POST'   },
      { path:'/listings',          method:'POST'   },
      { path:'/listings/mine',     method:'GET'    },
      { path:'/admin/dashboard',   method:'GET'    },
      { path:'/admin/users',       method:'GET'    },
    ];
    for (const ep of endpoints) {
      const { status } = await apiCall(ep.path, { method: ep.method });
      expect(status).toBe(401);
    }
  });
});
