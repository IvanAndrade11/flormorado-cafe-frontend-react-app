import { Title } from "@/components/ui";
import {
  CONSUMER_AUTHORITY,
  DATA_CONTROLLER,
  DELIVERY_WINDOW,
  FREE_SHIPPING_FROM,
  SUBSCRIPTION_DISCOUNT_PERCENT,
  SUBSCRIPTION_GIFT,
  SUBSCRIPTION_MAX_PAUSE_DAYS,
  SUBSCRIPTION_PENDING_HOURS,
  TERMS,
  URLS,
} from "@/utils/constants";

import React from "react";
import { Table } from "react-bootstrap";
import { Link } from "react-router-dom";

const cop = (value: number) => `$${value.toLocaleString("es-CO")}`;

export const Terms: React.FC = () => {
  return (
    <div className="container py-4 fmc-legal">
      <Title title="TÉRMINOS Y CONDICIONES" />

      <p className="fmc-legal__intro">
        Estas son las condiciones de compra en {DATA_CONTROLLER.site}. Las
        escribimos para cumplir el Estatuto del Consumidor —la Ley 1480 de 2011,
        reformada por la Ley 2439 de 2024— y para que sepas a qué atenerte antes
        de pagar. Nada de lo que digamos aquí puede quitarte un derecho que la
        ley te da.
      </p>

      <h2 className="h5 mt-4">1. Quién te vende</h2>
      <Table responsive bordered size="sm" className="fmc-legal__table">
        <tbody>
          <tr>
            <th scope="row">Vendedor</th>
            <td>
              {DATA_CONTROLLER.legalName} ({DATA_CONTROLLER.brand})
            </td>
          </tr>
          <tr>
            <th scope="row">{DATA_CONTROLLER.taxIdLabel}</th>
            <td>{DATA_CONTROLLER.taxId}</td>
          </tr>
          <tr>
            <th scope="row">Dirección de notificaciones</th>
            <td>
              {DATA_CONTROLLER.address}, {DATA_CONTROLLER.city}, Colombia
            </td>
          </tr>
          <tr>
            <th scope="row">Correo</th>
            <td>
              <a href={`mailto:${DATA_CONTROLLER.email}`}>
                {DATA_CONTROLLER.email}
              </a>
            </td>
          </tr>
          <tr>
            <th scope="row">Teléfono y WhatsApp</th>
            <td>
              <a href={DATA_CONTROLLER.phoneHref}>
                {DATA_CONTROLLER.phoneLabel}
              </a>
            </td>
          </tr>
        </tbody>
      </Table>

      <h2 className="h5 mt-4">2. Qué vendemos y dónde entregamos</h2>
      <p>
        Café tostado y harina de sagú, para consumo en casa. Entregamos en{" "}
        <strong>Bogotá D.C. y municipios aledaños</strong> — Soacha, Chía, Cota,
        Cajicá, La Calera, Mosquera y Funza. Si tu dirección queda fuera de esa
        zona no podemos despacharte, y el checkout no te dejará elegirla.
      </p>
      <p>
        Las fotos y descripciones buscan parecerse lo más posible al producto
        real. El café es un producto agrícola: el perfil de taza de un mismo
        origen puede variar entre cosechas.
      </p>

      <h2 className="h5 mt-4">3. Precios y costos de envío</h2>
      <ul>
        <li>
          Los precios están en <strong>pesos colombianos</strong> e incluyen los
          impuestos que apliquen.
        </li>
        <li>
          El envío se cobra aparte y lo ves antes de pagar. Es{" "}
          <strong>gratis</strong> a partir de {cop(FREE_SHIPPING_FROM)} de
          compra.
        </li>
        <li>
          Antes de confirmar verás el resumen con cada producto, su precio, el
          envío y el total exacto que vas a pagar. No hay cargos que aparezcan
          después.
        </li>
        <li>
          Si un precio cambió mientras tenías el carrito abierto, te lo decimos
          y te pedimos confirmar de nuevo. Nunca te cobramos un valor distinto
          al que aceptaste.
        </li>
      </ul>

      <h2 className="h5 mt-4">4. Cómo se cierra la compra</h2>
      <p>
        El pedido queda en firme cuando pulsas «Realizar pedido» y te mostramos
        la pantalla de confirmación con tu número. Enseguida te llega un correo
        con ese número, lo que compraste, el total con envío, el medio de pago y
        el tiempo de entrega. Ese correo es tu comprobante: guárdalo.
      </p>
      <p>
        Si eliges pagar con Mercado Pago, guardamos tu pedido y te llevamos a su
        página. La compra queda en firme{" "}
        <strong>cuando se aprueba el pago</strong>, y es en ese momento que te
        llega el correo.
      </p>
      <p>
        Si no te llega en unos minutos, revisa el correo no deseado y
        escríbenos. Un pedido existe aunque el correo falle.
      </p>

      <h2 className="h5 mt-4">5. Medios de pago</h2>
      <ul>
        <li>
          <strong>Contraentrega:</strong> pagas al recibir.
        </li>
        <li>
          <strong>Transferencia por llave BRE-B:</strong> en la confirmación te
          mostramos la llave, el titular que tu banco debe mostrarte y el monto
          exacto. Empezamos a preparar el pedido cuando confirmamos el pago.
          Verifica siempre el nombre del titular antes de confirmar la
          transferencia.
        </li>
        <li>
          <strong>
            Tarjeta, PSE o Transferencia con Bancolombia, a través de Mercado
            Pago:
          </strong>{" "}
          disponible cuando la veas entre las opciones al finalizar la compra.
          Pagas en la página de Mercado Pago, así que los datos de tu tarjeta o
          de tu banco nunca pasan por nosotros. Tienes <strong>24 horas</strong>{" "}
          para pagar; si no lo haces, el pedido se cancela solo y no te cobramos
          nada.
        </li>
      </ul>
      <p>
        Si un pago con Mercado Pago se te cobra dos veces, o entra cuando el
        pedido ya se había cancelado, te devolvemos el valor completo.
      </p>

      <h2 className="h5 mt-4">6. Suscripción mensual</h2>
      <p>
        Es una compra que se repite: recibes el mismo café cada mes y Mercado
        Pago te lo cobra solo. Está disponible en los cafés donde veas la opción
        de suscribirte, y necesitas una cuenta en la tienda para poder
        manejarla.
      </p>
      <ul>
        <li>
          <strong>Qué recibes:</strong> una o dos bolsas al mes del café, el
          tamaño y la molienda que elijas, con un{" "}
          {SUBSCRIPTION_DISCOUNT_PERCENT} % de descuento sobre el precio de la
          tienda. La primera entrega lleva {SUBSCRIPTION_GIFT}.
        </li>
        <li>
          <strong>Cuánto pagas:</strong> el valor mensual que aceptas al
          suscribirte, con el envío incluido según la sección 3. Ese valor{" "}
          <strong>no cambia mientras sigas suscrito</strong>, aunque el precio
          de la tienda suba o baje.
        </li>
        <li>
          <strong>Cómo se cobra:</strong> autorizas el cobro en la página de
          Mercado Pago con una <strong>tarjeta de crédito</strong>, y desde ahí
          se repite automáticamente cada mes hasta que canceles. Tienes{" "}
          {SUBSCRIPTION_PENDING_HOURS} horas para autorizarlo; si no lo haces,
          la solicitud se cierra sola y no te cobramos nada.
        </li>
        <li>
          <strong>Cuándo te llega:</strong> cada cobro aprobado crea un pedido,
          te avisamos por correo con su número y corre el plazo de entrega de la
          sección 7.
        </li>
        <li>
          <strong>Si un cobro no se aprueba:</strong> ese mes no preparamos tu
          café hasta que el pago entre. Mercado Pago lo intenta otra vez por su
          cuenta y, si no lo logra después de varios intentos, puede cancelar la
          suscripción. No te cobramos intereses ni recargos.
        </li>
      </ul>
      <p>
        <strong>No hay tiempo mínimo ni multa por salirte.</strong> Desde «Mis
        suscripciones», en tu cuenta, que es por donde te suscribiste, puedes:
      </p>
      <ul>
        <li>
          <strong>Cancelarla</strong> cuando quieras. Los cobros se detienen
          desde ese momento, y lo que ya pagaste te llega igual.
        </li>
        <li>
          <strong>Pausarla</strong> y reanudarla después. Mientras está en pausa
          no te cobramos ni te enviamos café. Si pasa{" "}
          {SUBSCRIPTION_MAX_PAUSE_DAYS} días en pausa, Mercado Pago la cancela.
        </li>
        <li>
          <strong>Cambiar</strong> la molienda, la dirección y el celular. El
          café solo se puede cambiar por otro que tenga el mismo valor mensual;
          si no lo hay, cancelas y te suscribes al que quieras. El cambio aplica
          desde la siguiente entrega.
        </li>
      </ul>
      <p>
        Si la pausas, la reanudas o la cancelas, la constancia te llega al
        correo, y también si el cambio lo hacemos nosotros. Lo que cambies de
        tus entregas lo ves en tu cuenta y en el correo de la siguiente entrega.
        Si prefieres, escríbenos y lo hacemos por ti.
      </p>
      <p>
        Si tu café se agota o dejamos de venderlo, te avisamos y acordamos
        contigo si la pausas, la cancelas o te suscribes a otro café. Si ya te
        habíamos cobrado ese mes y no podemos entregártelo, te devolvemos todo
        lo que pagaste. Si tenemos que terminar la suscripción, también te
        avisamos por correo y no te cobramos más.
      </p>
      <p>
        El retracto, la garantía y la reversión del pago (secciones 8, 9 y 10)
        aplican a <strong>cada entrega</strong>, igual que en una compra suelta.
      </p>

      <h2 className="h5 mt-4">7. Entrega</h2>
      <p>
        Entregamos en <strong>{DELIVERY_WINDOW}</strong> contados desde el día
        siguiente a tu pedido. Si pagas por transferencia o con Mercado Pago, el
        plazo corre desde que se confirma el pago.
      </p>
      <p>
        Si algo que pediste no está disponible, te avisamos de inmediato y
        acordamos contigo una nueva fecha o la devolución. Y si nos pasamos del
        plazo acordado, <strong>puedes terminar la compra</strong> y te
        devolvemos todo lo que pagaste, sin descuentos ni retenciones, en un
        máximo de <strong>quince días calendario</strong>.
      </p>

      <h2 className="h5 mt-4">8. Derecho de retracto</h2>
      <p>
        Como compras a distancia, tienes <strong>cinco días hábiles</strong>{" "}
        desde que recibes el pedido para arrepentirte sin dar explicaciones.
        Escríbenos a{" "}
        <a href={`mailto:${DATA_CONTROLLER.email}`}>{DATA_CONTROLLER.email}</a>{" "}
        con tu número de pedido.
      </p>
      <p>Con dos precisiones que conviene que sepas antes de comprar:</p>
      <ul>
        <li>
          <strong>
            El café en grano sellado y sin abrir sí admite retracto.
          </strong>{" "}
          Devuélvelo en las mismas condiciones en que lo recibiste. Los costos
          de la devolución corren por tu cuenta, como establece la ley.
        </li>
        <li>
          <strong>El café molido a tu pedido no.</strong> Lo molemos según la
          molienda que elegiste, así que es un producto personalizado, y el
          artículo 47 de la Ley 1480 excluye del retracto los bienes hechos
          conforme a las especificaciones del consumidor.
        </li>
      </ul>
      <p>
        Cuando el retracto aplique, te devolvemos el dinero en un máximo de{" "}
        <strong>quince días calendario</strong> desde que lo ejerces y nos
        devuelves el producto,{" "}
        <strong>por el medio de pago que prefieras</strong>. Dinos cuál al
        escribirnos.
      </p>

      <h2 className="h5 mt-4">9. Si algo llega mal</h2>
      <p>
        Esto no es el retracto: es la <strong>garantía legal</strong>, y existe
        aunque no la mencionáramos. Si el café llega en mal estado, abierto,
        vencido, o no corresponde a lo que pediste, escríbenos con tu número de
        pedido y una foto. <strong>Tú eliges</strong>: te reponemos el producto
        o te devolvemos el dinero.
      </p>
      <p>
        Avísanos apenas lo notes. En alimentos la garantía va atada a la fecha
        de vencimiento del producto, así que entre antes nos escribas, mejor
        podemos responder.
      </p>

      <h2 className="h5 mt-4">10. Reversión del pago</h2>
      <p>
        Si fuiste víctima de un fraude, si la compra no la hiciste tú, si el
        producto no te llegó o llegó defectuoso, la ley te permite pedir la{" "}
        <strong>reversión del pago</strong> ante tu banco y ante nosotros,
        dentro de los cinco días hábiles siguientes a que te enteres. Está en el
        artículo 51 de la Ley 1480 y no tienes que pedirnos permiso para usarlo.
      </p>

      <h2 className="h5 mt-4">11. Preguntas, quejas y reclamos</h2>
      <p>
        Usa el <Link to={URLS.contact}>formulario de contacto</Link>: al
        enviarlo te damos un número de radicado con su fecha y hora, para que
        puedas hacerle seguimiento mencionándolo. También puedes escribirnos a{" "}
        <a href={`mailto:${DATA_CONTROLLER.email}`}>{DATA_CONTROLLER.email}</a>{" "}
        o por{" "}
        <a
          href={DATA_CONTROLLER.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
        .
      </p>
      <p>
        Si no quedas conforme, puedes acudir a la{" "}
        <a
          href={CONSUMER_AUTHORITY.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {CONSUMER_AUTHORITY.name}
        </a>
        , que es la autoridad de protección al consumidor en Colombia.
      </p>

      <h2 className="h5 mt-4">12. Tus datos personales</h2>
      <p>
        Qué datos recogemos, para qué y cómo los controlas está en la{" "}
        <Link to={URLS.privacy}>
          política de tratamiento de datos personales
        </Link>
        , que es parte de estas condiciones.
      </p>

      <h2 className="h5 mt-4">13. Cambios y vigencia</h2>
      <p>
        Versión {TERMS.version}, vigente desde el {TERMS.effectiveDate}. Si
        cambiamos estas condiciones, publicamos la versión nueva en esta misma
        página con su fecha. A tu pedido se le aplican las condiciones que
        estaban publicadas cuando lo hiciste, y a tu suscripción, las del día en
        que la creaste, no las que vengan después.
      </p>
    </div>
  );
};
