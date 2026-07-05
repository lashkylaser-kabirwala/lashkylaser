import { Order } from '../types';

const ORDERS_KEY = 'lashky_orders';
const IMAGES_PREFIX = 'lashky_images_';

export const storage = {
  getOrders(): Order[] {
    try {
      const data = localStorage.getItem(ORDERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error loading orders from localStorage', e);
      return [];
    }
  },

  saveOrders(orders: Order[]): void {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch (e) {
      console.error('Error saving orders to localStorage', e);
    }
  },

  getOrderImages(orderId: string): Record<string, string[]> {
    try {
      const data = localStorage.getItem(`${IMAGES_PREFIX}${orderId}`);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      console.error(`Error loading images for order ${orderId}`, e);
      return {};
    }
  },

  saveOrderImages(orderId: string, imagesMap: Record<string, string[]>): void {
    try {
      localStorage.setItem(`${IMAGES_PREFIX}${orderId}`, JSON.stringify(imagesMap));
    } catch (e) {
      console.error(`Error saving images for order ${orderId}`, e);
    }
  },

  deleteOrderImages(orderId: string): void {
    localStorage.removeItem(`${IMAGES_PREFIX}${orderId}`);
  },

  /**
   * Generates a fully consolidated backup JSON containing all orders and their associated images.
   */
  exportBackup(): string {
    const orders = this.getOrders();
    const backupData: {
      orders: Order[];
      images: Record<string, Record<string, string[]>>;
      exportedAt: string;
    } = {
      orders,
      images: {},
      exportedAt: new Date().toISOString(),
    };

    orders.forEach((order) => {
      backupData.images[order.id] = this.getOrderImages(order.id);
    });

    return JSON.stringify(backupData, null, 2);
  },

  /**
   * Restores orders and images from a backup JSON string.
   */
  importBackup(backupJson: string): { success: boolean; count: number; error?: string } {
    try {
      const data = JSON.parse(backupJson);
      if (!data || !Array.isArray(data.orders)) {
        return { success: false, count: 0, error: 'Invalid backup file structure' };
      }

      // Save orders
      this.saveOrders(data.orders);

      // Save associated images if present
      if (data.images) {
        Object.entries(data.images).forEach(([orderId, imagesMap]) => {
          this.saveOrderImages(orderId, imagesMap as Record<string, string[]>);
        });
      }

      return { success: true, count: data.orders.length };
    } catch (e) {
      return { success: false, count: 0, error: e instanceof Error ? e.message : 'Parsing error' };
    }
  },
};
