export type OrderStatus = "new" | "paid" | "fulfilled" | "cancelled";

export type OrderChannel = "web" | "whatsapp" | "pos";

export type SortField = "createdAt" | "total";

export type SortDirection = "asc" | "desc";

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

export interface Order {
  id: string;
  number: number;
  customerName: string;
  phone: string;
  status: OrderStatus;
  total: number;
  itemCount: number;
  createdAt: string;
  channel: OrderChannel;
  version: number;
}

export interface OrdersResponse {
  orders: Order[];
  page: number;
  pageSize: number;
  total: number;
}

export interface OrderFilters {
  q?: string;
  status?: string;
  page?: number;
  size?: number;
  sort?: SortField;
  dir?: SortDirection;
}

export interface OrderDetails extends Order {
  lines: { name: string; qty: number; lineTotal: number }[];
  address?: string | { line1?: string; area?: string };
  notes?: string;
}

export interface OrderModalProps {
  orderId: string;
  onClose: () => void;
  onUpdated: (order: Order) => void;
  showToast: (message: string, type?: ToastType) => void;
}
