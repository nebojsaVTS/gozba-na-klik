import "./RestaurantOrders.scss";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import BackButton from "./BackButton";
import {
  getOrders,
  acceptOrder,
  rejectOrder,
  updateOrderStatus,
} from "../services/restaurantOrderService";

const statusLabels = {
  Pending: "Na čekanju",
  InPreparation: "U pripremi",
  Completed: "Završena",
  Rejected: "Odbijena",
};

function OrderDetails({ order }) {
  return (
    <>
      <p className="order-item-detail">
        {order.fulfillmentType === "Delivery"
          ? `Dostava: ${order.deliveryStreet}, ${order.deliveryCity} (${order.deliveryPhoneNumber})`
          : `Lično preuzimanje (${order.deliveryPhoneNumber})`}
      </p>

      {order.items.map((item) => (
        <div className="order-item" key={item.id}>
          <p className="order-item-title">
            {item.quantity}x {item.itemName}
          </p>

          {item.selectedSides.length > 0 && (
            <p className="order-item-detail">
              Prilozi: {item.selectedSides.join(", ")}
            </p>
          )}

          {item.note && (
            <p className="order-item-detail">Napomena: {item.note}</p>
          )}

          <p className="order-item-price">Cena: {item.unitPrice} RSD</p>
        </div>
      ))}

      <p className="order-total">Ukupno: {order.totalPrice} RSD</p>
    </>
  );
}

function RestaurantOrders() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loadError, setLoadError] = useState("");

  const VALID_VIEWS = ["new", "active", "history"];
  const requestedView = searchParams.get("view");
  const view = VALID_VIEWS.includes(requestedView) ? requestedView : "new";

  useEffect(() => {
    const stored = localStorage.getItem("gozbaUser");
    setUser(JSON.parse(stored));
  }, []);

  const loadOrders = (operatorUserId) => {
    getOrders(operatorUserId)
      .then((data) => {
        setOrders(data);
        setLoadError("");
      })
      .catch(() => setLoadError("Greška pri učitavanju porudžbina."));
  };

  useEffect(() => {
    if (user) {
      loadOrders(user.id);
    }
  }, [user]);

  const handleAccept = async (orderId) => {
    try {
      await acceptOrder(orderId, user.id);
      loadOrders(user.id);
    } catch {
      setLoadError("Greška pri prihvatanju porudžbine.");
    }
  };

  const handleReject = async (orderId) => {
    try {
      await rejectOrder(orderId, user.id);
      loadOrders(user.id);
    } catch {
      setLoadError("Greška pri odbijanju porudžbine.");
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, user.id, newStatus);
      loadOrders(user.id);
    } catch {
      setLoadError("Greška pri promeni statusa porudžbine.");
    }
  };

  if (!user) {
    return null;
  }

  const newOrders = orders.filter((order) => order.status === "Pending");

  const activeOrders = orders.filter(
    (order) => order.status === "InPreparation",
  );

  const historyOrders = orders.filter((order) =>
    ["Completed", "Rejected"].includes(order.status),
  );

  return (
    <div className="orders-container">
      <div className="orders-content">
        <div className="orders-header">
          <BackButton to="/restaurant-operator" />

          <h1>Porudžbine</h1>

          <div className="orders-header-placeholder" />
        </div>

        <div className="orders-tabs">
          <button
            type="button"
            className={
              view === "new" ? "orders-tab orders-tab-active" : "orders-tab"
            }
            onClick={() => setSearchParams({ view: "new" })}
          >
            Nove porudžbine
          </button>

          <button
            type="button"
            className={
              view === "active" ? "orders-tab orders-tab-active" : "orders-tab"
            }
            onClick={() => setSearchParams({ view: "active" })}
          >
            Aktivne porudžbine
          </button>

          <button
            type="button"
            className={
              view === "history"
                ? "orders-tab orders-tab-active"
                : "orders-tab"
            }
            onClick={() => setSearchParams({ view: "history" })}
          >
            Istorija
          </button>
        </div>

        {loadError && <p className="orders-error">{loadError}</p>}

        {view === "new" && (
          <section>
            <h2>Nove porudžbine</h2>

            {newOrders.length === 0 && (
              <p className="orders-empty">Trenutno nema novih porudžbina.</p>
            )}

            {newOrders.map((order) => (
              <div className="order-card" key={order.id}>
                <h3>Porudžbina #{order.id}</h3>

                <OrderDetails order={order} />

                <div className="order-actions">
                  <button
                    type="button"
                    className="order-accept-button"
                    onClick={() => handleAccept(order.id)}
                  >
                    Prihvati
                  </button>

                  <button
                    type="button"
                    className="order-reject-button"
                    onClick={() => handleReject(order.id)}
                  >
                    Odbij
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {view === "active" && (
          <section>
            <h2>Aktivne porudžbine</h2>

            {activeOrders.length === 0 && (
              <p className="orders-empty">Trenutno nema aktivnih porudžbina.</p>
            )}

            {activeOrders.map((order) => (
              <div className="order-card" key={order.id}>
                <h3>
                  Porudžbina #{order.id} — {statusLabels[order.status]}
                </h3>

                <OrderDetails order={order} />

                <button
                  type="button"
                  className="order-status-button"
                  onClick={() => handleStatusChange(order.id, "Completed")}
                >
                  Završi
                </button>
              </div>
            ))}
          </section>
        )}

        {view === "history" && (
          <section>
            <h2>Istorija</h2>

            {historyOrders.length === 0 && (
              <p className="orders-empty">Istorija je trenutno prazna.</p>
            )}

            {historyOrders.map((order) => (
              <div className="order-card" key={order.id}>
                <h3>
                  Porudžbina #{order.id} — {statusLabels[order.status]}
                </h3>

                <OrderDetails order={order} />
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

export default RestaurantOrders;
