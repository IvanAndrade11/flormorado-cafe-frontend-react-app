import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { initialState } from "@/utils/constants";
import { ICoffeeProduct, IFeatureFlags } from "@/types/configCat";
import { CategoryTitle } from "@/types/store";
import { IAccountSession } from "@/types/account";

export const mainSlice = createSlice({
  name: "main",
  initialState,
  reducers: {
    setFlags: (state, action: PayloadAction<Partial<IFeatureFlags>>) => {
      state.flags = { ...action.payload };
    },
    setLoader: (state, action) => {
      state.session.loader = action.payload;
    },
    setCategoryTitle: (state, action: PayloadAction<CategoryTitle>) => {
      state.session.categoryTitle = action.payload;
    },
    setShowCart: (state, action) => {
      state.session.showCart = action.payload;
    },
    setShowToast: (state, action) => {
      state.session.toast.show = action.payload;
      // Al cerrarse se va con él la posibilidad de deshacer: si no, el botón
      // reaparecería con el aviso siguiente.
      if (!action.payload) state.session.toast.undoCart = null;
    },
    setToast: (
      state,
      action: PayloadAction<{
        message: string;
        undoCart?: ICoffeeProduct[] | null;
      }>,
    ) => {
      state.session.toast = {
        show: true,
        message: action.payload.message,
        undoCart: action.payload.undoCart ?? null,
      };
    },
    setCart: (state, action) => {
      state.session.cart = action.payload;
    },
    // null cierra la sesión: el checkout vuelve a ser puramente de invitado.
    setAccountSession: (
      state,
      action: PayloadAction<IAccountSession | null>,
    ) => {
      state.session.account = action.payload;
    },
    restartFlow: () => ({ ...initialState }),
  },
});

export default mainSlice.reducer;
