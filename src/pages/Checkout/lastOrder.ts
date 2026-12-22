import { IOrderConfirmation } from "@/types/orders";
import { LAST_ORDER_STORAGE_KEY } from "@/utils/constants/storage/data";

export const loadLastOrder = (): IOrderConfirmation | null => {
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as IOrderConfirmation) : null;
  } catch {
    return null;
  }
};

export const saveLastOrder = (confirmation: IOrderConfirmation) => {
  try {
    sessionStorage.setItem(
      LAST_ORDER_STORAGE_KEY,
      JSON.stringify(confirmation),
    );
  } catch {
    // sessionStorage unavailable — a reload just won't show the confirmation
  }
};
