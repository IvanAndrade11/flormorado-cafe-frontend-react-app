import { IMainState } from "@/types/store";

export const initialState: IMainState = {
  session: {
    loader: true,
    categoryTitle: "NUESTROS PRODUCTOS",
    showCart: false,
    toast: {
      show: false,
      message: "",
      undoCart: null,
    },
    cart: [],
  },
  flags: {},
};
