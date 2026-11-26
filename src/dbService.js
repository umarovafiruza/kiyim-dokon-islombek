import defaultData from '../data/mock-products.json' with { type: 'json' };
import defaultBranches from '../data/branches.json' with { type: 'json' };

const STORAGE_KEYS = {
  PRODUCTS: 'app_db_products',
  CATEGORIES: 'app_db_categories',
  ORDERS: 'app_db_orders',
  BRANCHES: 'app_db_branches'
};

class DBService {
  constructor() {
    this.initDatabase();
    this.subscribers = [];
  }

  initDatabase() {
    if (typeof localStorage === 'undefined') return;

    // 1. Initialize Products
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(defaultData.products));
    }

    // 2. Initialize Categories
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(defaultData.categories));
    }

    // 3. Initialize Branches
    if (!localStorage.getItem(STORAGE_KEYS.BRANCHES)) {
      localStorage.setItem(STORAGE_KEYS.BRANCHES, JSON.stringify(defaultBranches));
    }

    // 4. Initialize Orders with realistic initial orders
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
      const initialOrders = [
        {
          id: 'ord-1001',
          order_number: 'ORD-2026-1001',
          customer_name: 'Jasur Aliyev',
          customer_phone: '+998 90 123 45 67',
          delivery_type: 'delivery',
          address: 'Toshkent sh., Mirobod t., Oybek k., 12-uy',
          payment_method: 'click',
          payment_status: 'paid',
          order_status: 'confirmed',
          total_amount: 420000,
          created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
          items: [
            {
              product_id: 'prod-1',
              product_name: 'Oversize Heavy Qalin Xudi',
              color_name: 'Bej / Och Qum',
              size: 'L',
              quantity: 1,
              unit_price: 420000
            }
          ]
        },
        {
          id: 'ord-1002',
          order_number: 'ORD-2026-1002',
          customer_name: 'Dilnoza Karimova',
          customer_phone: '+998 99 876 54 32',
          delivery_type: 'pickup',
          branch_id: 'branch-1',
          address: 'Shota Rustaveli filialidan olib ketish',
          payment_method: 'payme',
          payment_status: 'paid',
          order_status: 'shipping',
          total_amount: 750000,
          created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
          items: [
            {
              product_id: 'prod-3',
              product_name: 'Jun Aralashmali Bomber Kurtka',
              color_name: 'To‘q Qora',
              size: 'M',
              quantity: 1,
              unit_price: 750000
            }
          ]
        },
        {
          id: 'ord-1003',
          order_number: 'ORD-2026-1003',
          customer_name: 'Sardorbek Rahimov',
          customer_phone: '+998 97 555 11 22',
          delivery_type: 'delivery',
          address: 'Toshkent sh., Yunusobod 14-mavze',
          payment_method: 'telegram',
          payment_status: 'pending',
          order_status: 'new',
          total_amount: 520000,
          created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
          items: [
            {
              product_id: 'prod-2',
              product_name: 'Minimal Box Fit Futbolka',
              color_name: 'Sutrang Oq',
              size: 'M',
              quantity: 2,
              unit_price: 260000
            }
          ]
        }
      ];
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(initialOrders));
    }
  }

  // --- PRODUCTS CRUD ---
  getAllProducts() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.warn('Error reading products from DB:', e);
      return defaultData.products;
    }
  }

  saveAllProducts(products) {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
      this.notify('products', products);
    } catch (e) {
      console.error('Error saving products to DB:', e);
    }
  }

  /**
   * Paginated Products Fetch (Supporting 500+ items scale with pagination or load-more)
   */
  getProductsPaginated({ page = 1, pageSize = 8, category = 'all', gender = 'all', searchQuery = '', sortBy = 'default' } = {}) {
    let list = this.getAllProducts();

    if (category && category !== 'all') {
      if (category === 'new') {
        list = list.filter(p => p.is_new || p.badge === 'new');
      } else {
        list = list.filter(p => p.category_id === category);
      }
    }

    if (gender && gender !== 'all') {
      list = list.filter(p => p.gender === 'unisex' || p.gender === gender);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(p => {
        return (p.name_uz || '').toLowerCase().includes(q) ||
               (p.name_ru || '').toLowerCase().includes(q) ||
               (p.sku || '').toLowerCase().includes(q);
      });
    }

    // Sort
    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => (a.discount_price || a.base_price) - (b.discount_price || b.base_price));
        break;
      case 'price-desc':
        list.sort((a, b) => (b.discount_price || b.base_price) - (a.discount_price || a.base_price));
        break;
      case 'rating':
        list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        list.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0));
        break;
      default:
        list.sort((a, b) => (b.is_bestseller ? 1 : 0) - (a.is_bestseller ? 1 : 0));
        break;
    }

    const total = list.length;
    const totalPages = Math.ceil(total / pageSize) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const offset = (currentPage - 1) * pageSize;
    const paginatedItems = list.slice(offset, offset + pageSize);

    return {
      items: paginatedItems,
      total,
      page: currentPage,
      pageSize,
      totalPages,
      hasMore: currentPage < totalPages
    };
  }

  getProductById(id) {
    const products = this.getAllProducts();
    return products.find(p => p.id === id) || null;
  }

  createProduct(newProd) {
    const products = this.getAllProducts();
    const id = `prod-${Date.now()}`;
    const product = {
      id,
      sku: newProd.sku || `SKU-${Date.now().toString().slice(-4)}`,
      slug: (newProd.name_uz || 'product').toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, ''),
      category_id: newProd.category_id || 'hoodies',
      gender: newProd.gender || 'unisex',
      name_uz: newProd.name_uz || 'Yangi Kiyim',
      name_ru: newProd.name_ru || 'Новая Одежда',
      description_uz: newProd.description_uz || '',
      description_ru: newProd.description_ru || '',
      base_price: Number(newProd.base_price) || 0,
      discount_price: newProd.discount_price ? Number(newProd.discount_price) : null,
      rating: 5.0,
      review_count: 0,
      badge: newProd.badge || 'new',
      is_new: true,
      is_bestseller: false,
      is_active: true,
      created_at: new Date().toISOString(),
      variants: newProd.variants && newProd.variants.length > 0 ? newProd.variants : [
        {
          id: `var-${id}-1`,
          color_name_uz: 'Asosiy Rang',
          color_name_ru: 'Основной Цвет',
          color_hex: '#181818',
          sizes: [
            { size: 'S', stock_qty: 10 },
            { size: 'M', stock_qty: 15 },
            { size: 'L', stock_qty: 10 },
            { size: 'XL', stock_qty: 5 }
          ],
          images: [
            newProd.image || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'
          ]
        }
      ]
    };

    products.unshift(product);
    this.saveAllProducts(products);
    return product;
  }

  updateProduct(id, updatedFields) {
    const products = this.getAllProducts();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;

    products[index] = {
      ...products[index],
      ...updatedFields,
      updated_at: new Date().toISOString()
    };

    this.saveAllProducts(products);
    return products[index];
  }

  deleteProduct(id) {
    const products = this.getAllProducts();
    const filtered = products.filter(p => p.id !== id);
    if (filtered.length !== products.length) {
      this.saveAllProducts(filtered);
      return true;
    }
    return false;
  }

  // --- CATEGORIES ---
  getCategories() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return data ? JSON.parse(data) : defaultData.categories;
    } catch (e) {
      return defaultData.categories;
    }
  }

  // --- BRANCHES ---
  getBranches() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BRANCHES);
      return data ? JSON.parse(data) : defaultBranches;
    } catch (e) {
      return defaultBranches;
    }
  }

  // --- ORDERS ---
  getAllOrders() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  saveOrders(orders) {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
      this.notify('orders', orders);
    } catch (e) {
      console.error('Error saving orders:', e);
    }
  }

  createOrder(orderData) {
    const orders = this.getAllOrders();
    const orderNumber = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: `ord-${Date.now()}`,
      order_number: orderNumber,
      customer_name: orderData.customer_name || 'Noma‘lum Mijoz',
      customer_phone: orderData.customer_phone || '',
      delivery_type: orderData.delivery_type || 'delivery',
      branch_id: orderData.branch_id || null,
      address: orderData.address || '',
      notes: orderData.notes || '',
      payment_method: orderData.payment_method || 'click',
      payment_status: orderData.payment_status || 'pending',
      order_status: 'new',
      subtotal: Number(orderData.subtotal) || Number(orderData.total_amount) || 0,
      delivery_fee: Number(orderData.delivery_fee) || 0,
      total_amount: Number(orderData.total_amount) || 0,
      items: orderData.items || [],
      created_at: new Date().toISOString()
    };

    // Auto decrease stock in products
    const products = this.getAllProducts();
    for (const item of newOrder.items) {
      const prod = products.find(p => p.id === item.productId || p.id === item.product_id);
      if (prod && prod.variants) {
        const variant = prod.variants[item.variantIndex || 0];
        if (variant && variant.sizes) {
          const szObj = variant.sizes.find(s => s.size === item.size);
          if (szObj && szObj.stock_qty >= item.quantity) {
            szObj.stock_qty -= item.quantity;
          }
        }
      }
    }
    this.saveAllProducts(products);

    orders.unshift(newOrder);
    this.saveOrders(orders);
    return newOrder;
  }

  updateOrderStatus(orderId, orderStatus, paymentStatus) {
    const orders = this.getAllOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index === -1) return null;

    if (orderStatus) orders[index].order_status = orderStatus;
    if (paymentStatus) orders[index].payment_status = paymentStatus;
    orders[index].updated_at = new Date().toISOString();

    this.saveOrders(orders);
    return orders[index];
  }

  // --- STATS FOR ADMIN DASHBOARD ---
  getDashboardStats() {
    const products = this.getAllProducts();
    const orders = this.getAllOrders();

    let totalStock = 0;
    let lowStockCount = 0;

    products.forEach(p => {
      p.variants.forEach(v => {
        v.sizes.forEach(s => {
          totalStock += s.stock_qty;
          if (s.stock_qty <= 2) {
            lowStockCount++;
          }
        });
      });
    });

    const totalRevenue = orders
      .filter(o => o.payment_status === 'paid' || o.order_status === 'delivered')
      .reduce((sum, o) => sum + (o.total_amount || 0), 0);

    const pendingOrdersCount = orders.filter(o => o.order_status === 'new' || o.order_status === 'confirmed').length;

    return {
      totalProducts: products.length,
      totalStock,
      lowStockAlerts: lowStockCount,
      totalOrders: orders.length,
      pendingOrders: pendingOrdersCount,
      totalRevenue,
      recentOrders: orders.slice(0, 5)
    };
  }

  // --- IMAGE WEBP CONVERTER HELPER ---
  async convertImageToWebP(file, maxWidth = 1200, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to WebP format data URL
          const webpDataUrl = canvas.toDataURL('image/webp', quality);
          resolve(webpDataUrl);
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // --- RESET TO DEFAULTS ---
  resetToDefaults() {
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.BRANCHES);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    this.initDatabase();
    this.notify('all', null);
  }

  subscribe(callback) {
    if (typeof callback === 'function') {
      this.subscribers.push(callback);
    }
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  notify(event, payload) {
    for (const cb of this.subscribers) {
      cb(event, payload);
    }
  }
}

export const dbService = new DBService();
