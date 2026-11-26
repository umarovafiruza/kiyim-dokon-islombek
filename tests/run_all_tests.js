/**
 * Comprehensive Automated Test Suite for ISLOMBEK ATELIER E-Commerce Platform
 * Verifies:
 * 1. i18n Dictionary parity and translation lookup
 * 2. Multi-parameter Filter & Sort Engine
 * 3. Cart Service & Total calculations
 * 4. Wishlist Service persistence
 * 5. Order Creation & Per-size Stock Quantity Deduction
 * 6. Payment Confirmation & Status transitions
 * 7. Telegram Receipt Formatting
 * 8. Zero Emoji / Default Icon scanner across all files
 */

// 1. Mock LocalStorage and Window for Node.js
class MemoryStorage {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
  clear() {
    this.store = {};
  }
}

globalThis.localStorage = new MemoryStorage();
globalThis.window = {
  location: { hash: '', href: 'https://islombek-atelier.uz/' },
  addEventListener: () => {},
  scrollTo: () => {}
};

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Test runner helper
let passCount = 0;
let failCount = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${testName}`);
    failCount++;
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('STARTING AUTOMATED TEST SUITE: ISLOMBEK ATELIER');
  console.log('====================================================\n');

  // TEST SUITE 1: i18n Translation & Dictionary Parity
  console.log('--- Test Suite 1: i18n Dictionary & Parity ---');
  const { translations, t } = await import('../src/i18n.js');
  const uzKeys = Object.keys(translations.uz);
  const ruKeys = Object.keys(translations.ru);

  assert(uzKeys.length > 30, `UZ dictionary has ${uzKeys.length} keys`);
  assert(ruKeys.length > 30, `RU dictionary has ${ruKeys.length} keys`);

  const missingInRu = uzKeys.filter(k => !Object.prototype.hasOwnProperty.call(translations.ru, k));
  const missingInUz = ruKeys.filter(k => !Object.prototype.hasOwnProperty.call(translations.uz, k));

  assert(missingInRu.length === 0, `All UZ keys exist in RU (${missingInRu.join(', ') || 'OK'})`);
  assert(missingInUz.length === 0, `All RU keys exist in UZ (${missingInUz.join(', ') || 'OK'})`);
  assert(t('brandName', 'uz') === 'ISLOMBEK', 'Translation lookup works for brandName (UZ)');
  assert(t('checkoutPageTitle', 'ru') === 'Оформление Заказа', 'Translation lookup works for checkoutPageTitle (RU)');

  // TEST SUITE 2: Filter and Sort Engine
  console.log('\n--- Test Suite 2: Filter and Sort Engine ---');
  const { filterAndSortProducts, DEFAULT_FILTER_CRITERIA } = await import('../src/filterService.js');
  const mockProducts = [
    {
      id: 'p1',
      name_uz: 'Klassik Xudi',
      name_ru: 'Классическое Худи',
      gender: 'men',
      category_id: 'hoodies',
      base_price: 350000,
      discount_price: null,
      variants: [{ sizes: [{ size: 'M', stock_qty: 10 }, { size: 'L', stock_qty: 0 }] }]
    },
    {
      id: 'p2',
      name_uz: 'Oversize Futbolka',
      name_ru: 'Футболка Оверсайз',
      gender: 'women',
      category_id: 't-shirts',
      base_price: 180000,
      discount_price: 150000,
      variants: [{ sizes: [{ size: 'S', stock_qty: 5 }, { size: 'M', stock_qty: 3 }] }]
    },
    {
      id: 'p3',
      name_uz: 'Kargo Shim',
      name_ru: 'Брюки Карго',
      gender: 'men',
      category_id: 'pants',
      base_price: 450000,
      discount_price: null,
      variants: [{ sizes: [{ size: 'L', stock_qty: 8 }, { size: 'XL', stock_qty: 4 }] }]
    }
  ];

  const menFiltered = filterAndSortProducts(mockProducts, { ...DEFAULT_FILTER_CRITERIA, gender: 'men' }, 'uz');
  assert(menFiltered.length === 2, `Gender filter "men" returned 2 items (got ${menFiltered.length})`);

  const categoryFiltered = filterAndSortProducts(mockProducts, { ...DEFAULT_FILTER_CRITERIA, category: 'hoodies' }, 'uz');
  assert(categoryFiltered.length === 1 && categoryFiltered[0].id === 'p1', 'Category filter "hoodies" returned correct product');

  const sizeFiltered = filterAndSortProducts(mockProducts, { ...DEFAULT_FILTER_CRITERIA, sizes: ['S'] }, 'uz');
  assert(sizeFiltered.length === 1 && sizeFiltered[0].id === 'p2', 'Size filter "S" returned in-stock product');

  const priceSorted = filterAndSortProducts(mockProducts, { ...DEFAULT_FILTER_CRITERIA, sortBy: 'price-asc' }, 'uz');
  assert(priceSorted[0].id === 'p2' && priceSorted[priceSorted.length - 1].id === 'p3', 'Price ASC sorting correctly ordered from lowest to highest');

  // TEST SUITE 3: Cart Service & Totals
  console.log('\n--- Test Suite 3: Cart Service & Calculation ---');
  const { cartService } = await import('../src/cartService.js');
  cartService.clear();
  assert(cartService.getItems().length === 0, 'Cart is empty on init');

  cartService.addItem({ productId: 'p1', variantIndex: 0, size: 'M', quantity: 2, price: 350000 });
  cartService.addItem({ productId: 'p2', variantIndex: 0, size: 'S', quantity: 1, price: 150000 });

  let totals = cartService.getTotals();
  assert(totals.totalCount === 3, `Cart has 3 total item units (got ${totals.totalCount})`);
  assert(totals.totalAmount === (350000 * 2) + 150000, `Cart total amount is 850 000 so'm (got ${totals.totalAmount})`);

  cartService.incrementQuantity(0);
  totals = cartService.getTotals();
  assert(totals.totalCount === 4, 'Cart increment quantity updated unit count to 4');

  cartService.decrementQuantity(0);
  totals = cartService.getTotals();
  assert(totals.totalCount === 3, 'Cart decrement quantity updated unit count back to 3');

  // TEST SUITE 4: Wishlist Service
  console.log('\n--- Test Suite 4: Wishlist Service ---');
  const { wishlistService } = await import('../src/wishlistService.js');
  wishlistService.clear();
  assert(!wishlistService.isWishlisted('p1'), 'Product p1 is not initially wishlisted');

  wishlistService.toggle('p1');
  assert(wishlistService.isWishlisted('p1'), 'Product p1 is wishlisted after toggle');

  wishlistService.toggle('p1');
  assert(!wishlistService.isWishlisted('p1'), 'Product p1 is removed from wishlist after second toggle');

  // TEST SUITE 5: DB Service, Order Placement & Stock Deduction
  console.log('\n--- Test Suite 5: DB Service, Order Placement & Stock Deduction ---');
  const { dbService } = await import('../src/dbService.js');
  
  // Set initial product with exact stock
  const testProduct = {
    id: 'test-prod-100',
    name_uz: 'Test Bomber',
    name_ru: 'Тест Бомбер',
    category_id: 'jackets',
    gender: 'unisex',
    base_price: 500000,
    discount_price: null,
    variants: [
      {
        color_name_uz: 'Qora',
        color_name_ru: 'Черный',
        color_hex: '#000000',
        sizes: [
          { size: 'M', stock_qty: 15 },
          { size: 'L', stock_qty: 10 }
        ],
        images: ['https://example.com/test.jpg']
      }
    ]
  };

  const allProds = dbService.getAllProducts();
  allProds.unshift(testProduct);
  dbService.saveAllProducts(allProds);

  const initialMStock = testProduct.variants[0].sizes.find(s => s.size === 'M').stock_qty;
  assert(initialMStock === 15, `Initial M size stock is 15`);

  // Place order for 3 units of size M
  const newOrder = dbService.createOrder({
    customer_name: 'Akmal Karimov',
    customer_phone: '+998 90 999 88 77',
    delivery_type: 'delivery',
    address: 'Chilonzor 9, 21-uy',
    payment_method: 'click',
    payment_status: 'pending',
    subtotal: 1500000,
    delivery_fee: 0,
    total_amount: 1500000,
    items: [
      {
        product_id: 'test-prod-100',
        variantIndex: 0,
        size: 'M',
        quantity: 3,
        unit_price: 500000
      }
    ]
  });

  assert(newOrder && newOrder.order_number.startsWith('ORD-2026-'), `Order successfully generated (${newOrder.order_number})`);

  // Verify stock deduction
  const updatedProds = dbService.getAllProducts();
  const updatedTestProd = updatedProds.find(p => p.id === 'test-prod-100');
  const remainingMStock = updatedTestProd.variants[0].sizes.find(s => s.size === 'M').stock_qty;
  assert(remainingMStock === 12, `Stock of size M automatically decreased from 15 to 12 (got ${remainingMStock})`);

  // TEST SUITE 6: Payment Confirmation Webhook
  console.log('\n--- Test Suite 6: Payment Confirmation ---');
  const { confirmPayment } = await import('../src/paymentService.js');
  const confirmedOrder = confirmPayment(newOrder.id, 'click', 'TRX-TEST-9988');
  assert(confirmedOrder.payment_status === 'paid', 'Order payment_status transitioned to "paid"');
  assert(confirmedOrder.order_status === 'confirmed', 'Order order_status transitioned to "confirmed"');

  // TEST SUITE 7: Telegram Receipt Formatting
  console.log('\n--- Test Suite 7: Telegram Receipt Formatting ---');
  const { formatOrderReceipt, getTelegramShareUrl } = await import('../src/telegramService.js');
  const receiptUz = formatOrderReceipt(newOrder, 'uz');
  assert(receiptUz.includes('ISLOMBEK ATELIER'), 'Receipt contains brand name');
  assert(receiptUz.includes('Akmal Karimov'), 'Receipt contains customer name');
  assert(receiptUz.includes('Test Bomber'), 'Receipt contains purchased item name');

  const tgUrl = getTelegramShareUrl(newOrder, 'uz');
  assert(tgUrl.startsWith('https://t.me/'), 'Telegram share link correctly formed with https://t.me/');

  // TEST SUITE 8: Scanner for Forbidden Emojis / Default OS Icons
  console.log('\n--- Test Suite 8: Zero Emoji / Generic Icon Scanner ---');
  const emojiRegex = /[\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF]/;
  const directoriesToScan = ['pages', 'src', 'components', 'styles', 'public'];
  let emojiFoundCount = 0;

  function scanDir(dir) {
    const fullPath = path.join(rootDir, dir);
    if (!fs.existsSync(fullPath)) return;
    const entries = fs.readdirSync(fullPath, { withFileTypes: true });
    for (const entry of entries) {
      const entryPath = path.join(fullPath, entry.name);
      if (entry.isDirectory()) {
        scanDir(path.join(dir, entry.name));
      } else if (/\.(js|css|html|json)$/.test(entry.name)) {
        const content = fs.readFileSync(entryPath, 'utf8');
        if (emojiRegex.test(content)) {
          console.error(`[EMOJI FOUND] In file: ${entryPath}`);
          emojiFoundCount++;
        }
      }
    }
  }

  for (const dir of directoriesToScan) {
    scanDir(dir);
  }

  assert(emojiFoundCount === 0, `Zero emojis or default OS icons found across all project files (found: ${emojiFoundCount})`);

  console.log('\n====================================================');
  console.log(`TEST SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
  console.log('====================================================');

  if (failCount > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
