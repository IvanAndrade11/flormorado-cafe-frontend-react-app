import "./ProductConfigurator.scss";

import { useEffect, useState } from "react";
import { Button, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import { GrindingIcon } from "./GrindingIcon";
import { BuyBar } from "../BuyBar/BuyBar";
import { GrindingModal } from "../GrindingModal/GrindingModal";
import { ProductGrower } from "../ProductGrower/ProductGrower";
import { QuantitySelector } from "../QuantitySelector/QuantitySelector";
import {
  GRINDING_OPTIONS,
  SUBSCRIPTION_BAGS,
  SUBSCRIPTION_DISCOUNT_PERCENT,
  SUBSCRIPTION_GIFT,
  URLS,
  bagsLabel,
  formatPrice,
  formatSize,
  getCheapestSize,
  getCups,
  getProductGrower,
  getShippingLabel,
  newSubscriptionUrl,
  getSizeSavings,
  parseCopPrice,
  pricePerGram,
  subscriptionPrice,
  toCoffeeProduct,
} from "@/utils/constants";
import { setCart, setShowCart, setToast } from "@/utils/constants/redux/sets";
import { ICoffeeProduct, IStoreProduct } from "@/types/configCat";
import { useAppSelector } from "@/app/providers/redux";

/** Lo que se tocó en la barra de compra. */
type Purchase = "cart" | "buy" | "subscribe";

// Qué pasa al elegir la molienda en el modal, según lo que se había tocado.
const NEXT_STEP: Record<Purchase, string> = {
  cart: "Elígela y agregamos el café a tu carrito.",
  buy: "Elígela y te llevamos al pago.",
  subscribe: "Elígela y seguimos con tu suscripción.",
};

// La lee `styles.scss` para apartar los botones flotantes, que en pantallas
// angostas quedaban encima de las opciones.
const ON_SCREEN_CLASS = "fmc-buy-box-on-screen";

/**
 * La caja de compra: precio, tamaño, molienda y cantidad. Los botones no
 * están aquí sino en la barra fija de abajo (`BuyBar`), que enseña lo elegido.
 *
 * El precio vive aquí y no arriba con el nombre porque es parte de la decisión,
 * no de la presentación: suelto sobre el lienzo competía con el título —dos
 * bloques grandes, en dos colores— y dejaba la columna derecha partida en dos
 * piezas sueltas.
 */
export const ProductConfigurator = ({
  product: coffee,
}: {
  product: IStoreProduct;
}) => {
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);
  const [monthly, setMonthly] = useState(false);
  const [bags, setBags] = useState(SUBSCRIPTION_BAGS[0]);
  // Abre en el tamaño del «desde», para que el precio sea el mismo que traía la
  // tarjeta.
  const [size, setSize] = useState(() => getCheapestSize(coffee).size);
  // Empieza sin elegir: con una marcada de antemano se podía comprar sin mirarla
  // y recibir la que no era. Si falta al comprar, la pregunta `GrindingModal`.
  const [grinding, setGrinding] = useState<string | null>(null);
  const [asking, setAsking] = useState<Purchase | null>(null);
  const [box, setBox] = useState<HTMLFormElement | null>(null);

  useEffect(() => {
    if (!box || typeof IntersectionObserver === "undefined") return;

    const { classList } = document.documentElement;
    const observer = new IntersectionObserver(([entry]) =>
      classList.toggle(ON_SCREEN_CLASS, entry.isIntersecting),
    );
    observer.observe(box);

    return () => {
      observer.disconnect();
      classList.remove(ON_SCREEN_CLASS);
    };
  }, [box]);

  // Suscrito, no una foto del momento: `store.getState()` no avisa de nada y
  // esto solo funcionaba de rebote, porque `useInit` está suscrito a la
  // sesión entera y repintaba la app.
  const cart = useAppSelector((state) => state.main.session.cart);
  const subscriptionsEnabled = useAppSelector(
    (state) => state.main.flags.subscriptionsEnabled === true,
  );

  const canSubscribe = subscriptionsEnabled && coffee.suscripcion === true;
  // El flag se puede apagar con la suscripción elegida: ahí vuelve a ser compra única.
  const subscribing = canSubscribe && monthly;

  const selected =
    coffee.sizes.find((option) => option.size === size) ??
    getCheapestSize(coffee);
  // El café ya en el tamaño elegido: de aquí salen el precio, el envío y la
  // línea del carrito.
  const product = toCoffeeProduct(coffee, selected);
  const perGram = pricePerGram(product);
  const cups = getCups(product.size);
  const grower = getProductGrower(coffee);
  const chosen = GRINDING_OPTIONS.find((option) => option.id === grinding);
  const plan = subscriptionPrice(product, bags);
  const total = parseCopPrice(product.price) * quantity;
  // Sobre el total y no sobre una bolsa: con varias se llega al envío gratis.
  const shipping = getShippingLabel({ ...product, price: formatPrice(total) });
  const savings = getSizeSavings(coffee, selected);

  // `merge` decide la cantidad cuando la línea ya está en el carrito.
  const putInCart = (grind: string, merge: (inCart: number) => number) => {
    const cartItemId = `${product.id}-${grind}`;
    const existingItemIndex = cart.findIndex(
      (item: ICoffeeProduct) => item.id === cartItemId,
    );

    const newCart = [...cart];

    if (existingItemIndex >= 0) {
      newCart[existingItemIndex] = {
        ...newCart[existingItemIndex],
        quantity: merge(newCart[existingItemIndex].quantity || 1),
      };
    } else {
      const item = { ...product, id: cartItemId, quantity, grinding: grind };
      newCart.push(item);
    }

    setCart(newCart);
  };

  const subscriptionUrl = (grind: string) =>
    newSubscriptionUrl({
      coffee: coffee.id,
      size: product.size,
      grinding: grind,
      bags,
    });

  const run = (purchase: Purchase, grind: string, replace = false) => {
    if (purchase === "subscribe") {
      navigate(subscriptionUrl(grind), { replace });
      return;
    }

    if (purchase === "buy") {
      // No suma si el café ya estaba: quien lo añadió y después toca «Comprar
      // ahora», o vuelve atrás desde el checkout y lo repite, pagaría el doble.
      // Lo demás que haya en el carrito se conserva y va en el mismo pedido.
      putInCart(grind, (inCart) => Math.max(inCart, quantity));
      navigate(URLS.checkout, { replace });
      return;
    }

    putInCart(grind, (inCart) => inCart + quantity);
    setShowCart(true);
    setToast({ message: "Producto agregado al carrito" });
  };

  const start = (purchase: Purchase) =>
    grinding ? run(purchase, grinding) : setAsking(purchase);

  const handleGrindingChosen = (grind: string) => {
    if (!asking) return;

    setGrinding(grind);
    // Si la compra sigue en otra página el modal no se cierra: cerrarlo mueve el
    // historial y cancelaría la navegación (ver `useBackToClose`).
    if (asking === "cart") setAsking(null);
    run(asking, grind, true);
  };

  const purchaseButtons = !product.stock ? (
    <Button className="fmc-buy-bar__button" disabled>
      Producto agotado
    </Button>
  ) : subscribing ? (
    <Button className="fmc-buy-bar__button" onClick={() => start("subscribe")}>
      Suscribirme
    </Button>
  ) : (
    <>
      <Button
        className="fmc-buy-bar__button fmc-buy-bar__button--secondary"
        onClick={() => start("cart")}
      >
        Añadir al carrito
      </Button>
      <Button className="fmc-buy-bar__button" onClick={() => start("buy")}>
        Comprar ahora
      </Button>
    </>
  );

  return (
    <Form className="configurator-controls" ref={setBox}>
      <div className="fmc-buy-head">
        <div className="fmc-buy-price">
          {/* El precio cambia al elegir otro tamaño: hay que anunciarlo. */}
          <p className="fmc-buy-price__amount" aria-live="polite">
            ${subscribing ? formatPrice(plan.subtotal) : product.price}{" "}
            <span>{subscribing ? "COP al mes" : "COP"}</span>
          </p>

          {subscribing ? (
            <ul className="fmc-buy-price__meta">
              <li>
                {bagsLabel(bags)} de {formatSize(product.size)}
              </li>
              <li>
                En compra única <s>${formatPrice(plan.listPrice * bags)}</s>
              </li>
              <li className="is-shipping">
                {plan.shipping === 0
                  ? "Envío gratis"
                  : `Envío $${formatPrice(plan.shipping)}`}
              </li>
            </ul>
          ) : (
            <ul className="fmc-buy-price__meta">
              <li>{formatSize(product.size)}</li>
              {perGram !== undefined && (
                <li>${perGram.toLocaleString("es-CO")} por gramo</li>
              )}
              <li className="is-shipping">{shipping}</li>
            </ul>
          )}
        </div>

        {grower && <ProductGrower grower={grower} />}
      </div>

      {!product.stock && <p className="fmc-buy-sold">Agotado por ahora</p>}

      <fieldset className="fmc-options">
        <legend>Presentación</legend>

        <div className="fmc-options__list">
          {coffee.sizes.map((option) => (
            <label
              key={option.size}
              className={`fmc-options__option${
                selected.size === option.size ? " is-selected" : ""
              }${option.stock ? "" : " is-sold"}`}
            >
              <input
                type="radio"
                name={`size-${coffee.id}`}
                value={option.size}
                checked={selected.size === option.size}
                disabled={!option.stock}
                onChange={() => setSize(option.size)}
              />
              <span className="fmc-options__name">
                {formatSize(option.size)}
              </span>
              <span className="fmc-options__detail">
                {option.stock ? `$${option.price}` : "Agotado"}
              </span>
            </label>
          ))}
        </div>

        {cups !== undefined && (
          <p className="fmc-options__hint">
            Alcanza para unas {cups} tazas
            {savings > 0 && (
              <>
                {" · "}
                <strong>Ahorras {savings} % por gramo</strong>
              </>
            )}
          </p>
        )}
      </fieldset>

      {/* Botones y no una lista desplegable: elegir costaba dos clics —abrir y
          escoger— y la opción elegida tapaba a las demás, así que no se podían
          comparar. Son radios de verdad, así que las flechas del teclado
          recorren el grupo. */}
      <fieldset className="fmc-options">
        <legend>Molienda</legend>

        <div className="fmc-options__list">
          {GRINDING_OPTIONS.map((option) => (
            <label
              key={option.id}
              className={`fmc-options__option${
                grinding === option.id ? " is-selected" : ""
              }`}
            >
              <input
                type="radio"
                name={`grinding-${coffee.id}`}
                value={option.id}
                checked={grinding === option.id}
                onChange={() => setGrinding(option.id)}
                aria-label={`${option.value}, para ${option.hint}`}
              />
              <GrindingIcon id={option.id} />
              <span className="fmc-options__name">{option.value}</span>
            </label>
          ))}
        </div>

        {/* Una línea para la elegida en vez de cuatro a la vez. */}
        <p className="fmc-options__hint" aria-live="polite">
          {chosen ? `Para ${chosen.hint}.` : "Elige según tu cafetera."}
        </p>
      </fieldset>

      {!subscribing && (
        <QuantitySelector quantity={quantity} setQuantity={setQuantity} />
      )}

      {canSubscribe && (
        <div className="fmc-subscribe">
          <Form.Check
            type="switch"
            id={`subscribe-${coffee.id}`}
            label={`Suscríbete y paga ${SUBSCRIPTION_DISCOUNT_PERCENT} % menos`}
            checked={monthly}
            onChange={(event) => setMonthly(event.target.checked)}
          />

          {subscribing && (
            <>
              <fieldset className="fmc-options">
                <legend>Bolsas al mes</legend>

                <div className="fmc-options__list">
                  {SUBSCRIPTION_BAGS.map((option) => (
                    <label
                      key={option}
                      className={`fmc-options__option${
                        bags === option ? " is-selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name={`bags-${coffee.id}`}
                        value={option}
                        checked={bags === option}
                        onChange={() => setBags(option)}
                      />
                      <span className="fmc-options__name">
                        {bagsLabel(option)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <p className="fmc-options__hint">
                {product.stock && (
                  <>
                    Pagas <strong>${formatPrice(plan.amount)} cada mes</strong>,
                    con el envío incluido, con tarjeta de crédito.{" "}
                  </>
                )}
                Sin tiempo mínimo: la pausas o la cancelas cuando quieras. La
                primera entrega lleva {SUBSCRIPTION_GIFT}.
              </p>
            </>
          )}
        </div>
      )}

      <BuyBar
        name={coffee.name}
        choice={`${formatSize(product.size)} · ${
          chosen?.value ?? "Elige la molienda"
        }`}
        amount={
          subscribing
            ? `${bagsLabel(bags)} al mes`
            : `${quantity} ${quantity === 1 ? "unidad" : "unidades"}`
        }
        price={`$${
          subscribing ? formatPrice(plan.subtotal) : formatPrice(total)
        }`}
        shipping={
          !subscribing
            ? shipping
            : plan.shipping === 0
              ? "Envío gratis"
              : `Envío $${formatPrice(plan.shipping)}`
        }
      >
        {purchaseButtons}
      </BuyBar>

      {/* Solo en el navegador: la ficha se genera en el servidor, que no admite
          portales. `box` existe a partir de ahí. */}
      {box && (
        <GrindingModal
          show={asking !== null}
          next={NEXT_STEP[asking ?? "cart"]}
          onChoose={handleGrindingChosen}
          onClose={() => setAsking(null)}
        />
      )}
    </Form>
  );
};
