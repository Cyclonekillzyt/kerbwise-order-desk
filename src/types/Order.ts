export type OrderStatus = "new" | "paid" | "fulfilled" | "cancelled";

export type OrderChannel = "web" | "whatsapp" | "pos";

export type SortField = "createdAt" | "total";

export type SortDirection = "asc" | "desc";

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
