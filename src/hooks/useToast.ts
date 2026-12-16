import { useState, useCallback } from "react";
import { ToastType, Toast } from "@/types/Order";

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = Date.now() + Math.random();
      setToasts((list) => [...list, { id, message, type }]);
      setTimeout(() => dismissToast(id), 5000);
    },
    [dismissToast],
  );

  return { toasts, showToast, dismissToast };
}
