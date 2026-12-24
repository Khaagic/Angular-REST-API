export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

/** The normal way of an order. CANCELLED is not a step. */
export const ORDER_STEPS: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

export const ORDER_STATUS_NAMES: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export interface OrderItem {
  productId: number;
  productName: string;
  /** The price on the day of the order */
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  total: number;
  customerName: string;
  phone: string;
  address: string;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderRequest {
  phone: string;
  address: string;
  items: { productId: number; quantity: number }[];
}
