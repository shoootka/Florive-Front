import { useEffect, useState } from "react";
import { useAuth } from "../data/AuthContext";
import "./MyOrders.css";
import { notify } from "../data/notify";

const API = "https://localhost:7161/api";

interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  userId: number;
  address: string;
  status: string;
  totalPrice: number;
  createdAt: string;
  items: OrderItem[];
}

interface SubscriptionOrder {
  id: number;
  userId: number;
  subscriptionPlanId: number;
  firstFlowerId: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  frequency: string;
  firstDeliveryDate: string;
  comment: string;
  status: string;
}

function MyOrders() {
  const { user } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  const token = localStorage.getItem("token");

  const loadData = async () => {
    if (!user || !token) {
      setLoading(false);
      return;
    }

    try {
      const [ordersRes, subsRes] = await Promise.all([
        fetch(`${API}/Order/user/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API}/SubscriptionOrder/user/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const ordersData = await ordersRes.json();
      const subsData = await subsRes.json();

      if (ordersRes.ok && ordersData.isSuccess) {
        setOrders(ordersData.data ?? []);
      }

      if (subsRes.ok && subsData.isSuccess) {
        const allSubs = subsData.data ?? [];
        setSubscriptions(
          allSubs.filter((sub: SubscriptionOrder) => sub.userId === user.id)
        );
      }
    } catch {
      setError("Ошибка загрузки данных");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const filteredOrders = orders.filter((order) => {
    if (filter === "All") return true;
    return order.status === filter;
    });

const filteredSubscriptions = subscriptions.filter((sub) => {
    if (filter === "All") return true;
    return sub.status === filter;
    });

  const cancelOrder = async (id: number) => {
    if (!token) return;

    if (!window.confirm("Вы уверены, что хотите отменить заказ?")) return;

    const res = await fetch(`${API}/Order/cancel/${id}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();

    if (res.ok && data.isSuccess) {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === id ? { ...order, status: "Cancelled" } : order
        )
      );
    } else {
      notify(data.message || "Ошибка при отмене заказа");
    }
  };

  const cancelSubscription = async (sub: SubscriptionOrder) => {
    if (!token) return;

    if (!window.confirm("Отменить подписку?")) return;

    const res = await fetch(`${API}/SubscriptionOrder/${sub.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...sub,
        status: "Cancelled",
      }),
    });

    const data = await res.json();

    if (res.ok && data.isSuccess) {
      setSubscriptions((prev) =>
        prev.map((item) =>
          item.id === sub.id ? { ...item, status: "Cancelled" } : item
        )
      );
    } else {
      notify(data.message || "Ошибка при отмене подписки");
    }
  };

  if (!user) {
    return (
      <div className="page-message">
        Войдите в аккаунт, чтобы посмотреть историю.
      </div>
    );
  }

  if (loading) {
    return <div className="page-message">Загрузка истории...</div>;
  }

  if (error) {
    return <div className="page-message error">{error}</div>;
  }

  return (
    <main className="my-orders-page">
      <h2>Мои заказы и подписки</h2>

    <div className="filters">
    <button onClick={() => setFilter("All")}>Все</button>
    <button onClick={() => setFilter("New")}>Новые</button>
    <button onClick={() => setFilter("Delivered")}>Доставленные</button>
    <button onClick={() => setFilter("Cancelled")}>Отменённые</button>
    </div>

      <section className="history-section">
        <h3>Заказы</h3>

        {orders.length === 0 ? (
          <p className="empty-text">У вас пока нет заказов.</p>
        ) : (
          <div className="history-grid">
            {filteredOrders.map((order) => (
              <div className="history-card" key={order.id}>
                <div className="history-card-header">
                  <h4>Заказ #{order.id}</h4>
                  <span className={`status ${order.status.toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>

                <p>
                  <strong>Сумма:</strong> {order.totalPrice} MDL
                </p>

                <p>
                  <strong>Адрес:</strong> {order.address}
                </p>

                <p>
                  <strong>Дата:</strong>{" "}
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString()
                    : "Не указана"}
                </p>

                <div className="history-items">
                  <strong>Товары:</strong>
                  <ul>
                    {order.items?.map((item) => (
                      <li key={item.id}>
                        {item.productName} — {item.quantity} × {item.price} MDL
                      </li>
                    ))}
                  </ul>
                </div>

                {order.status === "New" && (
                  <button
                    className="danger-btn"
                    onClick={() => cancelOrder(order.id)}
                  >
                    Отменить заказ
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="history-section">
        <h3>Подписки</h3>

        {subscriptions.length === 0 ? (
          <p className="empty-text">У вас пока нет подписок.</p>
        ) : (
          <div className="history-grid">
            {filteredSubscriptions.map((sub) => (
              <div className="history-card" key={sub.id}>
                <div className="history-card-header">
                  <h4>Подписка #{sub.id}</h4>
                  <span className={`status ${sub.status.toLowerCase()}`}>
                    {sub.status}
                  </span>
                </div>

                <p>
                  <strong>Адрес:</strong> {sub.address}
                </p>

                <p>
                  <strong>Частота:</strong> {sub.frequency}
                </p>

                <p>
                  <strong>Первая доставка:</strong>{" "}
                  {sub.firstDeliveryDate
                    ? new Date(sub.firstDeliveryDate).toLocaleDateString()
                    : "Не указана"}
                </p>

                {sub.comment && (
                  <p>
                    <strong>Комментарий:</strong> {sub.comment}
                  </p>
                )}

                {sub.status === "New" && (
                  <button
                    className="danger-btn"
                    onClick={() => cancelSubscription(sub)}
                  >
                    Отменить подписку
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default MyOrders;