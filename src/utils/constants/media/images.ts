import LogoNombre from "@/assets/images/logos/logo-nombre.png?url";

// QR BRE-B oficial de la llave de la empresa. Es estático y sin monto, así que
// el cliente digita el valor en su banco. Se regeneró a partir del contenido
// exacto del QR que entregó el banco, para que quede derecho y nítido: si
// alguna vez cambia la llave, hay que pedirle el QR nuevo al banco, no editar
// este archivo.
import BreBQr from "@/assets/images/payments/breb-qr.png?url";

import LogoLoading from "@/assets/images/animations/logo-loading.gif?url";
import LogoLoading1 from "@/assets/images/animations/logo-loading1.gif?url";

const logos = {
  LogoNombre,
};

export const images = {
  ...logos,
  LogoLoading,
  LogoLoading1,
  BreBQr,
};
