import React from "react";

import { cop } from "@/pages/Checkout/checkoutFormat";
import { bagsLabel } from "@/utils/constants";

interface SubscriptionTotalsProps {
  bags: number;
  listPrice: number;
  discountPercent: number;
  subtotal: number;
  shipping: number;
  amount: number;
}

/** De dónde sale el cobro mensual. */
export const SubscriptionTotals: React.FC<SubscriptionTotalsProps> = ({
  bags,
  listPrice,
  discountPercent,
  subtotal,
  shipping,
  amount,
}) => (
  <div className="fmc-account-auth__totals">
    <div className="fmc-account-auth__totals-row">
      <span>
        {bagsLabel(bags)}
        {bags > 1 && ` a ${cop(listPrice)}`}
      </span>
      <span>{cop(listPrice * bags)}</span>
    </div>
    <div className="fmc-account-auth__totals-row">
      <span>Descuento del {discountPercent} %</span>
      <span>−{cop(listPrice * bags - subtotal)}</span>
    </div>
    <div className="fmc-account-auth__totals-row">
      <span>Envío</span>
      <span>{shipping === 0 ? "Gratis" : cop(shipping)}</span>
    </div>
    <div className="fmc-account-auth__totals-row fmc-account-auth__totals-row--total">
      <span>Pagas cada mes</span>
      <span>{cop(amount)}</span>
    </div>
  </div>
);
