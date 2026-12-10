import { configureStore } from "@reduxjs/toolkit";
import reducer from "../reducer";
import { initialState } from "@/utils/constants/redux/store";
import { ICoffeeProduct } from "@/types/configCat";
import { IAccountSession } from "@/types/account";
import {
  ACCOUNT_STORAGE_KEY,
  ACCOUNT_TTL_MS,
  CART_STORAGE_KEY,
  CART_TTL_MS,
} from "@/utils/constants/storage/data";

interface StoredCart {
  cart: ICoffeeProduct[];
  savedAt: number;
}

const loadCart = (): ICoffeeProduct[] => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return initialState.session.cart;

    const stored = JSON.parse(raw) as Partial<StoredCart>;
    if (!Array.isArray(stored.cart) || typeof stored.savedAt !== "number") {
      return initialState.session.cart;
    }

    if (Date.now() - stored.savedAt > CART_TTL_MS) {
      localStorage.removeItem(CART_STORAGE_KEY);
      return initialState.session.cart;
    }

    return stored.cart;
  } catch {
    return initialState.session.cart;
  }
};

interface StoredAccount {
  account: IAccountSession;
  savedAt: number;
}

const loadAccount = (): IAccountSession | null => {
  try {
    const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
    if (!raw) return null;

    const stored = JSON.parse(raw) as Partial<StoredAccount>;
    if (!stored.account || typeof stored.savedAt !== "number") return null;

    if (Date.now() - stored.savedAt > ACCOUNT_TTL_MS) {
      localStorage.removeItem(ACCOUNT_STORAGE_KEY);
      return null;
    }

    return stored.account;
  } catch {
    return null;
  }
};

const store = configureStore({
  reducer: { main: reducer },
  preloadedState: {
    main: {
      ...initialState,
      session: {
        ...initialState.session,
        cart: loadCart(),
        account: loadAccount(),
      },
    },
  },
});

let previousCart = store.getState().main.session.cart;
let previousAccount = store.getState().main.session.account;
store.subscribe(() => {
  const { cart, account } = store.getState().main.session;

  if (cart !== previousCart) {
    previousCart = cart;
    try {
      const stored: StoredCart = { cart, savedAt: Date.now() };
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // localStorage unavailable (private browsing, quota) — cart just won't persist
    }
  }

  if (account !== previousAccount) {
    previousAccount = account;
    try {
      if (account) {
        const stored: StoredAccount = { account, savedAt: Date.now() };
        localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(stored));
      } else {
        localStorage.removeItem(ACCOUNT_STORAGE_KEY);
      }
    } catch {
      // localStorage unavailable — la sesión solo no persiste entre recargas
    }
  }
});

export default store;
