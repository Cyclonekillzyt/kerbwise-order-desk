import { useEffect, useState } from "react";
import { fetchOrder, fulfilOrder } from "../services/orders";
import type { Order, OrderDetails, ToastType } from "@/types/Order";
import { canFulfil } from "@/utlis/orders";

interface UseOrderModalOptions {
  orderId: string;
  onUpdated: (order: Order) => void;
  showToast: (message: string, type?: ToastType) => void;
}

export function useOrderModal({
  orderId,
  onUpdated,
  showToast,
}: UseOrderModalOptions) {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [fetchedForId, setFetchedForId] = useState<string | null>(null);

  if (fetchedForId !== orderId) {
    setFetchedForId(orderId);
    setOrder(null);
    setError(null);
  }

  useEffect(() => {
    let ignore = false;

    fetchOrder(orderId)
      .then((data) => {
        if (!ignore) {
          setOrder(data);
          setFetchedForId(orderId);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : String(err));
          setFetchedForId(orderId);
        }
      });

    return () => {
      ignore = true;
    };
  }, [orderId]);

  async function fulfil() {
    if (!order || !canFulfil(order)) return;
    setSaving(true);
    try {
      const updatedInfo = {
        ...order,
        ...(await fulfilOrder(order.id, order.version)),
      };
      setOrder(updatedInfo);
      onUpdated(updatedInfo);
      showToast("Order successfully fulfilled.", "success");
    } catch (err) {
      const latest = await fetchOrder(order.id).catch(() => null);
      if (latest) {
        setOrder(latest);
        onUpdated(latest);
      }
      if (err instanceof Error && err.name === "409") {
        showToast("Another user updated this order.", "info");
      } else if (latest?.status === "fulfilled") {
        showToast("Order successfully fulfilled.", "success")
      }
      else {
        const reason = err instanceof Error ? err.message : "";
        showToast(`Failed to fulfil order. ${reason}`, "error");
      }
    } finally {
      setSaving(false);
    }
  }

  return {
    order,
    error,
    saving,
    allowFulfil: order ? canFulfil(order) : false,
    fulfil,
  };
}
