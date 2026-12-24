import { IAccountSession } from "@/types/account";
import { CHECKOUT_STORAGE_KEY } from "@/utils/constants/storage/data";
import { FormValues } from "./FormFields/formValues";

/** Lo que el cliente pidió guardar con «guardar mi información». */
export const loadSavedInfo = (): FormValues => {
  try {
    const raw = localStorage.getItem(CHECKOUT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

/**
 * Precarga desde la cuenta de cliente activa (FMC-0048), por encima de lo
 * guardado en `localStorage` con "guardar mi información" -- que puede ser
 * de meses atrás, mientras que la cuenta es lo último que el cliente dijo.
 * Celular/nombre/apellido/ciudad quedan vacíos en una cuenta que nunca ha comprado:
 * en ese caso no pisan lo que ya hubiera guardado localmente.
 */
export const accountPrefillValues = (
  session: IAccountSession | null,
): FormValues => {
  if (!session) return {};

  const { customer } = session;
  const values: FormValues = { email: customer.correo };
  if (customer.celular) values.phone = customer.celular;
  if (customer.nombre) values.name = customer.nombre;
  if (customer.apellido) values.surname = customer.apellido;
  if (customer.ciudad) values.city = customer.ciudad;
  return values;
};
