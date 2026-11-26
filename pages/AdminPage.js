import { Icons } from '../components/Icons.js';
import { formatPrice } from '../components/ProductCard.js';
import { dbService } from '../src/dbService.js';
import { adminAuth } from '../src/adminAuth.js';
import { t } from '../src/i18n.js';

/**
 * Creates Admin Login Screen HTML
 * @param {string} [errorMessage='']
 * @returns {string}
 */
export function createAdminLoginView(errorMessage = '') {
  return `
    <div class="admin-wrapper">
      <div class="admin-login-wrapper">
        <div class="admin-login-card">
          <div style="text-align: center; margin-bottom: 28px;">
            <div class="brand-logo" style="justify-content: center; margin-bottom: 8px;">
              <span>ISLOMBEK</span>
              <span class="brand-logo-badge">ATELIER</span>
            </div>
            <h2 style="font-size: 1.25rem; font-weight: 700;">Boshqaruv Paneli (Admin CMS)</h2>
            <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
              Kiyimlar katalogi, ombor va buyurtmalarni boshqarish tizimi
            </p>
          </div>

          ${errorMessage ? `
            <div style="padding: 10px 14px; background-color: rgba(184, 74, 57, 0.1); border: 1px solid var(--status-sale); border-radius: var(--radius-xs); color: var(--status-sale); font-size: 13px; margin-bottom: 20px;">
              ${errorMessage}
            </div>
          ` : ''}

          <form id="admin-login-form" style="display: flex; flex-direction: column; gap: 16px;">
            <div class="admin-input-group">
              <label class="admin-label" for="admin-username">Login (Foydalanuvchi nomi)</label>
              <input 
                type="text" 
                id="admin-username" 
                class="admin-input" 
                placeholder="admin" 
                value="admin" 
                required 
              />
            </div>

            <div class="admin-input-group">
              <label class="admin-label" for="admin-password">Parol</label>
              <input 
                type="password" 
                id="admin-password" 
                class="admin-input" 
                placeholder="••••••••" 
                value="admin2026" 
                required 
              />
            </div>

            <div style="font-size: 12px; color: var(--text-muted); background: var(--bg-surface-elevated); padding: 8px 12px; border-radius: var(--radius-xs);">
              Test kirish: Login: <strong>admin</strong> | Parol: <strong>admin2026</strong>
            </div>

            <button type="submit" class="btn btn-primary btn-full" style="margin-top: 8px;">
              Tizimga kirish
            </button>

            <div style="text-align: center; margin-top: 8px;">
              <a href="#home" data-route="home" style="font-size: 13px; color: var(--text-secondary); text-decoration: underline;">
                ← Do‘kon vitrinasiga qaytish
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

/**
 * Creates Full Admin Dashboard HTML
 * @param {Object} props
 * @param {string} [props.activeTab='dashboard'] - 'dashboard' | 'products' | 'stock' | 'orders'
 * @param {string} [props.lang='uz']
 * @returns {string}
 */
export function createAdminDashboardView({ activeTab = 'dashboard', lang = 'uz' }) {
  const user = adminAuth.getUser();
  const stats = dbService.getDashboardStats();
  const products = dbService.getAllProducts();
  const orders = dbService.getAllOrders();
  const categories = dbService.getCategories();

  return `
    <div class="admin-wrapper">
      
      <!-- Admin Navbar -->
      <header class="admin-navbar">
        <div style="display: flex; align-items: center; gap: 20px;">
          <div class="brand-logo">
            <span>ISLOMBEK</span>
            <span class="brand-logo-badge" style="background: #2E7D32;">CMS</span>
          </div>

          <!-- Navigation Tabs -->
          <nav class="admin-nav-tabs">
            <button type="button" class="admin-tab-btn ${activeTab === 'dashboard' ? 'is-active' : ''}" data-admin-tab="dashboard">
              Boshqaruv
            </button>
            <button type="button" class="admin-tab-btn ${activeTab === 'products' ? 'is-active' : ''}" data-admin-tab="products">
              Mahsulotlar (${products.length})
            </button>
            <button type="button" class="admin-tab-btn ${activeTab === 'stock' ? 'is-active' : ''}" data-admin-tab="stock">
              Ombor & Qoldiqlar ${stats.lowStockAlerts > 0 ? `<span style="background: var(--status-sale); color: white; padding: 1px 6px; border-radius: var(--radius-full); font-size: 10px;">${stats.lowStockAlerts}</span>` : ''}
            </button>
            <button type="button" class="admin-tab-btn ${activeTab === 'orders' ? 'is-active' : ''}" data-admin-tab="orders">
              Buyurtmalar (${orders.length})
            </button>
          </nav>
        </div>

        <!-- Right: Admin User & Actions -->
        <div style="display: flex; align-items: center; gap: 14px;">
          <a href="#home" data-route="home" class="btn btn-outline btn-sm" title="Mijoz vitrinasi">
            Do‘kon vitrinasi
          </a>
          <div style="font-size: 13px; text-align: right; border-left: 1px solid var(--border-light); padding-left: 14px;">
            <div style="font-weight: 600;">${user ? user.fullName : 'Administrator'}</div>
            <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase;">${user ? user.role : 'Admin'}</div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="admin-logout-btn" title="Chiqish">
            Chiqish
          </button>
        </div>
      </header>

      <!-- Admin Main Body -->
      <main style="padding: 32px 24px; flex: 1;">
        <div class="container" style="max-width: 1360px;">
          
          ${activeTab === 'dashboard' ? renderAdminDashboardTab(stats, orders) : ''}
          ${activeTab === 'products' ? renderAdminProductsTab(products, categories) : ''}
          ${activeTab === 'stock' ? renderAdminStockTab(products) : ''}
          ${activeTab === 'orders' ? renderAdminOrdersTab(orders) : ''}

        </div>
      </main>

    </div>
  `;
}

/**
 * 1. Dashboard Tab
 */
function renderAdminDashboardTab(stats, orders) {
  return `
    <div>
      <div style="margin-bottom: 24px;">
        <h1 style="font-size: 1.75rem; font-weight: 800; text-transform: uppercase;">Umumiy Statistika</h1>
        <p style="font-size: 14px; color: var(--text-secondary); margin-top: 4px;">
          Do‘kondagi tovarlar, ombor qoldiqlari va real vaqtdagi buyurtmalar tahlili
        </p>
      </div>

      <!-- KPI Cards -->
      <div class="admin-kpi-grid">
        <div class="admin-kpi-card">
          <div class="admin-kpi-title">Jami Mahsulotlar</div>
          <div class="admin-kpi-value">${stats.totalProducts} <span style="font-size: 1rem; font-weight: 500; color: var(--text-secondary);">tur</span></div>
          <div class="admin-kpi-sub">Katalogdagi barcha faol kiyimlar</div>
        </div>

        <div class="admin-kpi-card">
          <div class="admin-kpi-title">Ombordagi Jami Kiyim</div>
          <div class="admin-kpi-value">${stats.totalStock} <span style="font-size: 1rem; font-weight: 500; color: var(--text-secondary);">dona</span></div>
          <div class="admin-kpi-sub">Barcha o‘lcham va ranglar yig‘indisi</div>
        </div>

        <div class="admin-kpi-card" style="${stats.lowStockAlerts > 0 ? 'border-color: var(--status-sale);' : ''}">
          <div class="admin-kpi-title" style="${stats.lowStockAlerts > 0 ? 'color: var(--status-sale);' : ''}">Kam Qolgan Tovar (Alert)</div>
          <div class="admin-kpi-value" style="${stats.lowStockAlerts > 0 ? 'color: var(--status-sale);' : ''}">${stats.lowStockAlerts} <span style="font-size: 1rem; font-weight: 500;">variant</span></div>
          <div class="admin-kpi-sub">Qoldig‘i 2 yoki undan kam bo‘lganlar</div>
        </div>

        <div class="admin-kpi-card">
          <div class="admin-kpi-title">Jami Tushum (Savdo)</div>
          <div class="admin-kpi-value" style="color: var(--status-success);">${formatPrice(stats.totalRevenue, 'uz')}</div>
          <div class="admin-kpi-sub">${stats.totalOrders} ta buyurtmadan shakllangan</div>
        </div>
      </div>

      <!-- Recent Orders Table -->
      <div class="admin-table-container">
        <div class="admin-table-toolbar">
          <h3 style="font-size: 16px; font-weight: 700;">So‘nggi Buyurtmalar</h3>
          <button type="button" class="btn btn-outline btn-sm" data-admin-tab="orders">
            Barcha buyurtmalarni ko‘rish →
          </button>
        </div>
        <div style="overflow-x: auto;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Buyurtma №</th>
                <th>Mijoz</th>
                <th>Telefon</th>
                <th>To‘lov usuli</th>
                <th>Summa</th>
                <th>To‘lov holati</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${orders.slice(0, 5).map(o => `
                <tr>
                  <td style="font-weight: 600;">${o.order_number}</td>
                  <td>${o.customer_name}</td>
                  <td>${o.customer_phone}</td>
                  <td><span class="badge badge-outline">${o.payment_method.toUpperCase()}</span></td>
                  <td style="font-weight: 700;">${formatPrice(o.total_amount, 'uz')}</td>
                  <td>
                    <span class="status-pill ${o.payment_status === 'paid' ? 'status-paid' : 'status-pending'}">
                      ${o.payment_status === 'paid' ? 'To‘langan' : 'Kutilmoqda'}
                    </span>
                  </td>
                  <td>
                    <span class="status-pill status-${o.order_status}">
                      ${getOrderStatusLabel(o.order_status)}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

/**
 * 2. Products Tab (CRUD)
 */
function renderAdminProductsTab(products, categories) {
  return `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
        <div>
          <h1 style="font-size: 1.75rem; font-weight: 800; text-transform: uppercase;">Mahsulotlar Katalogi</h1>
          <p style="font-size: 14px; color: var(--text-secondary); margin-top: 4px;">
            500+ kiyimlarni kiritish, tahrirlash, rasm yuklash va narxlarni boshqarish
          </p>
        </div>

        <button type="button" class="btn btn-primary" id="open-add-product-modal-btn">
          ${Icons.plus(18)} Yangi Mahsulot Qo‘shish
        </button>
      </div>

      <!-- Products Table -->
      <div class="admin-table-container">
        <div class="admin-table-toolbar">
          <div style="display: flex; gap: 12px; align-items: center; flex: 1; max-width: 480px;">
            <input 
              type="text" 
              id="admin-product-search-input" 
              class="admin-input" 
              placeholder="Artikul yoki nomi bo‘yicha izlash..." 
              style="height: 38px;"
            />
          </div>
          <div style="font-size: 13px; color: var(--text-secondary);">
            Jami: <strong>${products.length}</strong> ta kiyim
          </div>
        </div>

        <div style="overflow-x: auto;">
          <table class="admin-table" id="admin-products-table">
            <thead>
              <tr>
                <th style="width: 60px;">Rasm</th>
                <th>Artikul</th>
                <th>Nomi (UZ / RU)</th>
                <th>Kategoriya</th>
                <th>Narxi</th>
                <th>Chegirma</th>
                <th>Qoldiq</th>
                <th style="text-align: right;">Harakatlar</th>
              </tr>
            </thead>
            <tbody>
              ${products.map(p => {
                const totalStock = p.variants.reduce((sum, v) => sum + v.sizes.reduce((sSum, sz) => sSum + sz.stock_qty, 0), 0);
                const firstImg = p.variants[0]?.images[0] || 'https://via.placeholder.com/60';
                return `
                  <tr data-prod-id="${p.id}">
                    <td>
                      <img src="${firstImg}" style="width: 44px; height: 58px; object-fit: cover; border-radius: var(--radius-xs);" alt="${p.name_uz}" />
                    </td>
                    <td style="font-family: monospace; font-weight: 600;">${p.sku}</td>
                    <td>
                      <div style="font-weight: 600;">${p.name_uz}</div>
                      <div style="font-size: 12px; color: var(--text-secondary);">${p.name_ru}</div>
                    </td>
                    <td><span class="badge badge-outline">${p.category_id}</span></td>
                    <td style="font-weight: 600;">${formatPrice(p.base_price, 'uz')}</td>
                    <td>
                      ${p.discount_price 
                        ? `<span style="color: var(--status-sale); font-weight: 600;">${formatPrice(p.discount_price, 'uz')}</span>` 
                        : '<span style="color: var(--text-muted);">-</span>'}
                    </td>
                    <td>
                      <span class="badge ${totalStock > 5 ? 'badge-new' : (totalStock > 0 ? 'badge-rating' : 'badge-sale')}">
                        ${totalStock} dona
                      </span>
                    </td>
                    <td style="text-align: right;">
                      <div style="display: inline-flex; gap: 8px;">
                        <button type="button" class="btn btn-outline btn-sm edit-prod-btn" data-prod-id="${p.id}" title="Tahrirlash">
                          Tahrirlash
                        </button>
                        <button type="button" class="btn btn-outline btn-sm delete-prod-btn" data-prod-id="${p.id}" style="color: var(--status-sale); border-color: rgba(184, 74, 57, 0.3);" title="O‘chirish">
                          ${Icons.trash(14)}
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

/**
 * 3. Stock Management Tab
 */
function renderAdminStockTab(products) {
  return `
    <div>
      <div style="margin-bottom: 24px;">
        <h1 style="font-size: 1.75rem; font-weight: 800; text-transform: uppercase;">Ombor va Variantlar Nazorati</h1>
        <p style="font-size: 14px; color: var(--text-secondary); margin-top: 4px;">
          Har bir kiyimning rang va o‘lchamlari bo‘yicha donabay qoldiqlarini boshqarish
        </p>
      </div>

      <div class="admin-table-container">
        <div style="overflow-x: auto;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Mahsulot</th>
                <th>Rang</th>
                <th>O‘lcham</th>
                <th>Ombordagi Qoldiq</th>
                <th>Holat</th>
                <th style="text-align: right;">Qoldiqni Yangilash</th>
              </tr>
            </thead>
            <tbody>
              ${products.map(p => {
                return p.variants.map((v, vIdx) => {
                  return v.sizes.map(sz => {
                    const isLow = sz.stock_qty <= 2;
                    const isZero = sz.stock_qty === 0;
                    return `
                      <tr data-prod-id="${p.id}" data-var-idx="${vIdx}" data-size="${sz.size}">
                        <td>
                          <div style="font-weight: 600;">${p.name_uz}</div>
                          <div style="font-size: 11px; color: var(--text-muted); font-family: monospace;">${p.sku}</div>
                        </td>
                        <td>
                          <div style="display: flex; align-items: center; gap: 6px;">
                            <span style="width: 12px; height: 12px; border-radius: 50%; background-color: ${v.color_hex}; border: 1px solid var(--border-subtle); display: inline-block;"></span>
                            <span>${v.color_name_uz}</span>
                          </div>
                        </td>
                        <td><span class="badge badge-outline" style="font-weight: 700;">${sz.size}</span></td>
                        <td style="font-weight: 700; font-size: 15px;">${sz.stock_qty} dona</td>
                        <td>
                          ${isZero 
                            ? `<span class="status-pill status-cancelled">Tugagan</span>` 
                            : (isLow ? `<span class="status-pill status-pending">Kam qoldi</span>` : `<span class="status-pill status-paid">Mavjud</span>`)}
                        </td>
                        <td style="text-align: right;">
                          <div style="display: inline-flex; align-items: center; gap: 6px;">
                            <button type="button" class="btn btn-outline btn-sm stock-adjust-btn" data-action="decrease" data-prod-id="${p.id}" data-var-idx="${vIdx}" data-size="${sz.size}">
                              -1
                            </button>
                            <input 
                              type="number" 
                              class="admin-input stock-qty-input" 
                              value="${sz.stock_qty}" 
                              style="width: 65px; height: 32px; padding: 4px 6px; text-align: center; font-weight: 600;" 
                              data-prod-id="${p.id}" 
                              data-var-idx="${vIdx}" 
                              data-size="${sz.size}"
                            />
                            <button type="button" class="btn btn-outline btn-sm stock-adjust-btn" data-action="increase" data-prod-id="${p.id}" data-var-idx="${vIdx}" data-size="${sz.size}">
                              +1
                            </button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('');
                }).join('');
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

/**
 * 4. Orders Tab
 */
function renderAdminOrdersTab(orders) {
  return `
    <div>
      <div style="margin-bottom: 24px;">
        <h1 style="font-size: 1.75rem; font-weight: 800; text-transform: uppercase;">Buyurtmalar Boshqaruvi</h1>
        <p style="font-size: 14px; color: var(--text-secondary); margin-top: 4px;">
          Sayt va Telegram orqali tushgan barcha buyurtmalar va ularning to‘lov statuslari
        </p>
      </div>

      <div class="admin-table-container">
        <div style="overflow-x: auto;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Buyurtma №</th>
                <th>Mijoz & Telefon</th>
                <th>Yetkazib berish</th>
                <th>Mahsulotlar</th>
                <th>Jami Summa</th>
                <th>To‘lov</th>
                <th>Statusni O‘zgartirish</th>
              </tr>
            </thead>
            <tbody>
              ${orders.map(o => `
                <tr data-order-id="${o.id}">
                  <td style="font-weight: 700; font-family: monospace;">${o.order_number}</td>
                  <td>
                    <div style="font-weight: 600;">${o.customer_name}</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">${o.customer_phone}</div>
                  </td>
                  <td>
                    <div style="font-size: 13px;">${o.delivery_type === 'delivery' ? 'Yetkazib berish' : 'Filialdan olib ketish'}</div>
                    <div style="font-size: 11px; color: var(--text-muted); max-width: 200px;">${o.address || '-'}</div>
                  </td>
                  <td>
                    <div style="font-size: 13px; font-weight: 500;">
                      ${o.items.map(it => `${it.product_name || 'Kiyim'} (${it.size}) x ${it.quantity}`).join('<br/>')}
                    </div>
                  </td>
                  <td style="font-weight: 700; font-size: 15px;">
                    ${formatPrice(o.total_amount, 'uz')}
                  </td>
                  <td>
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                      <span class="badge badge-outline">${o.payment_method.toUpperCase()}</span>
                      <select class="admin-select order-payment-status-select" data-order-id="${o.id}" style="padding: 2px 6px; font-size: 11px; height: 26px;">
                        <option value="pending" ${o.payment_status === 'pending' ? 'selected' : ''}>Kutilmoqda</option>
                        <option value="paid" ${o.payment_status === 'paid' ? 'selected' : ''}>To‘langan</option>
                        <option value="failed" ${o.payment_status === 'failed' ? 'selected' : ''}>Bekor bo‘ldi</option>
                      </select>
                    </div>
                  </td>
                  <td>
                    <select class="admin-select order-status-select" data-order-id="${o.id}" style="padding: 4px 8px; font-size: 12px; font-weight: 600; height: 32px;">
                      <option value="new" ${o.order_status === 'new' ? 'selected' : ''}>Yangi</option>
                      <option value="confirmed" ${o.order_status === 'confirmed' ? 'selected' : ''}>Tasdiqlangan</option>
                      <option value="shipping" ${o.order_status === 'shipping' ? 'selected' : ''}>Yo‘lda</option>
                      <option value="delivered" ${o.order_status === 'delivered' ? 'selected' : ''}>Yetkazildi</option>
                      <option value="cancelled" ${o.order_status === 'cancelled' ? 'selected' : ''}>Bekor qilindi</option>
                    </select>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function getOrderStatusLabel(status) {
  switch (status) {
    case 'new': return 'Yangi';
    case 'confirmed': return 'Tasdiqlangan';
    case 'shipping': return 'Yo‘lda';
    case 'delivered': return 'Yetkazildi';
    case 'cancelled': return 'Bekor qilindi';
    default: return status;
  }
}
