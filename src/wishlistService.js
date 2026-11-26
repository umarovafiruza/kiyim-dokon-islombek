const WISHLIST_STORAGE_KEY = 'app_wishlist_ids';

class WishlistService {
  constructor() {
    this.items = this.loadWishlist();
    this.subscribers = [];
  }

  loadWishlist() {
    try {
      const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Error reading wishlist from localStorage:', e);
    }
    return [];
  }

  saveWishlist() {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(this.items));
    } catch (e) {
      console.warn('Error saving wishlist to localStorage:', e);
    }
    this.notify();
  }

  isWishlisted(productId) {
    return this.items.includes(productId);
  }

  toggle(productId) {
    const index = this.items.indexOf(productId);
    let added = false;
    if (index > -1) {
      this.items.splice(index, 1);
      added = false;
    } else {
      this.items.push(productId);
      added = true;
    }
    this.saveWishlist();
    return added;
  }

  getItems() {
    return this.items;
  }

  clear() {
    this.items = [];
    this.saveWishlist();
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
    for (const callback of this.subscribers) {
      callback(this.items);
    }
  }
}

export const wishlistService = new WishlistService();
