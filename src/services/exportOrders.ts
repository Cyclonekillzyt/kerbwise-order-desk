import * as XLSX from "xlsx";
import { fetchOrders } from "./orders";
import type { Order } from "@/types/Order";
import {
  formatCustomerName,
  formatDate,
  getPaymentStatus,
  getFulfilmentStatus,
} from "@/utlis/orders";

const PAGE_SIZE = 50;

export async function exportOrders(q: string, status: string) {
  const all = new Map<string, Order>();
  let page = 1;

  while (true) {
    const data = await fetchOrders({
      q,
      status,
      page,
      size: PAGE_SIZE,
      sort: "createdAt",
      dir: "asc",
    });

    if (data.orders.length === 0) break;

    for (const order of data.orders) {
      all.set(order.id, order);
    }

    if (all.size >= data.total || data.orders.length < PAGE_SIZE) {
      break;
    }

    page++;
  }

  const rows = [...all.values()].map((order) => ({
    "Order number": order.number,
    Customer: formatCustomerName(order.customerName),
    Date: formatDate(order.createdAt),
    Channel: order.channel,
    "Total (GBP)": Number(order.total),
    Payment: getPaymentStatus(order),
    Fulfilment: getFulfilmentStatus(order),
  }));

  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), "Orders");
  const today = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(book, `kerbwise-orders-${today}.xlsx`);
}
