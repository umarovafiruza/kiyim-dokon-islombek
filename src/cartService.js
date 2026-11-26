const CART_STORAGE_KEY = 'app_cart_items';

class CartService {
  constructor() {
    this.cart = this.loadCart();
    this.subscribers = [];
  }

  loadCart() {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Error reading cart from localStorage:', e);
    }
    // Default initial mock item for demo
    return [
      {
        productId: 'prod-1',
        variantIndex: 0,
        size: 'L',
        quantity: 1,
        price: 420000
      }
    ];
  }

  saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.cart));
    } catch (e) {
      console.warn('Error saving cart to localStorage:', e);
    }
    this.notify();
  }

  getItems() {
    return this.cart;
  }

  addItem({ productId, variantIndex = 0, size, quantity = 1, price }) {
    if (!size) {
      console.error('Size is required to add item to cart');
      return false;
    }

    const existingIndex = this.cart.findIndex(
      item => item.productId === productId && item.variantIndex === variantIndex && item.size === size
    );

    if (existingIndex > -1) {
      this.cart[existingIndex].quantity += quantity;
    } else {
      this.cart.push({
        productId,
        variantIndex,
        size,
        quantity,
        price
      });
    }

    this.saveCart();
    return true;
  }

  updateQuantity(index, quantity) {
    if (index >= 0 && index < this.cart.length) {
      if (quantity <= 0) {
        this.removeItem(index);
      } else {
        this.cart[index].quantity = quantity;
        this.saveCart();
      }
    }
  }

  incrementQuantity(index) {
    if (index >= 0 && index < this.cart.length) {
      this.cart[index].quantity += 1;
      this.saveCart();
    }
  }

  decrementQuantity(index) {
    if (index >= 0 && index < this.cart.length) {
      if (this.cart[index].quantity > 1) {
        this.cart[index].quantity -= 1;
        this.saveCart();
      } else {
        this.removeItem(index);
      }
    }
  }

  removeItem(index) {
    if (index >= 0 && index < this.cart.length) {
      this.cart.splice(index, 1);
      this.saveCart();
    }
  }

  clear() {
    this.cart = [];
    this.saveCart();
  }

  getTotals() {
    const totalCount = this.cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const totalAmount = this.cart.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 1)), 0);
    return {
      totalCount,
      totalAmount
    };
  }

  subscribe(callback) {
    if (typeof callback === 'function') {
      this.subscribers.push(callback);
    }
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  notify() {
    const totals = this.getTotals();
    for (const callback of this.subscribers) {
      callback(this.cart, totals);
    }
  }
}

export const cartService = new CartService();
