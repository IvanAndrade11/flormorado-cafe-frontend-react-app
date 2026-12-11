import React from "react";
import { OrderStatusVariant } from "@/utils/constants";

interface AccountBadgeProps {
  variant: OrderStatusVariant;
  children: React.ReactNode;
}

export const AccountBadge: React.FC<AccountBadgeProps> = ({
  variant,
  children,
}) => (
  <span
    className={`fmc-account-auth__badge fmc-account-auth__badge--${variant}`}
  >
    {children}
  </span>
);
