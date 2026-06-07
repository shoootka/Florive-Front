import { useEffect, useState } from "react";
import { notify } from "../../data/notify";
import "./AdminOrders.css";

const API = "https://localhost:7161/api";

interface Order {
  id: number;
  userId: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  totalPrice: number;
  status: string;
  createdAt: string;
}

interface SubscriptionOrder {
  id: number;
  userId: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  frequency: string;
  firstDeliveryDate: string;
  status: string;
}

function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const readResponse = async (res: Response) => {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  };

  const loadData = async () => {
    if (!token) {
      notify("Токен не найден. Войдите заново.");
      setLoading(false);
      return;
    }

    try {
      const ordersRes = await fetch(`${API}/Order`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const ordersData = await readResponse(ordersRes);

      if (ordersRes.ok) {
        setOrders(ordersData?.data ?? []);
      } else {
        notify(ordersData?.message || `Ошибка загрузки заказов: ${ordersRes.status}`);
      }

      const subsRes = await fetch(`${API}/SubscriptionOrder`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const subsData = await readResponse(subsRes);

      if (subsRes.ok) {
        setSubscriptions(subsData?.data ?? []);
      } else {
        notify(subsData?.message || `Ошибка загрузки подписок: ${subsRes.status}`);
      }
    } catch (error) {
      console.error(error);
      notify("Ошибка соединения с сервером");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateOrderStatus = async (
    id: number,
    status: "Delivered" | "Cancelled"
  ) => {
    if (!token) {
      notify("Токен не найден. Войдите заново.");
      return;
    }

    const res = await fetch(`${API}/Order/status/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(status),
    });

    const data = await readResponse(res);

    if (res.ok) {
      notify("Статус заказа обновлён");

      setOrders((prev) =>
        prev.map((order) =>
          order.id === id ? { ...order, status } : order
        )
      );
    } else {
      notify(data?.message || `Ошибка обновления заказа: ${res.status}`);
    }
  };

  const updateSubscriptionStatus = async (
    sub: SubscriptionOrder,
    status: "Cancelled" | "Active"
  ) => {
    if (!token) {
      notify("Токен не найден. Войдите заново.");
      return;
    }

    const res = await fetch(`${API}/SubscriptionOrder/${sub.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...sub,
        status,
      }),
    });

    const data = await readResponse(res);

    if (res.ok) {
      notify("Статус подписки обновлён");

      setSubscriptions((prev) =>
        prev.map((item) =>
          item.id === sub.id ? { ...item, status } : item
        )
      );
    } else {
      notify(data?.message || `Ошибка обновления подписки: ${res.status}`);
    }
  };

  if (loading) {
    return (
      <div className="admin-orders-page">
        <h2>Загрузка...</h2>
      </div>
    );
  }

  return (
    <div className="admin-orders-page">
      <h1>Заказы и подписки клиентов</h1>

      <h2>Заказы</h2>

      <div className="admin-grid">
        {orders.map((order) => (
          <div className="admin-card" key={order.id}>
            <h3>Заказ #{order.id}</h3>

            <p><strong>Клиент:</strong> {order.name}</p>
            <p><strong>Email:</strong> {order.email}</p>
            <p><strong>Телефон:</strong> {order.phone}</p>
            <p><strong>Адрес:</strong> {order.address}</p>
            <p><strong>Сумма:</strong> {order.totalPrice} MDL</p>
            <p><strong>Статус:</strong> {order.status}</p>

            <div className="admin-buttons">
              <button
                className="success-btn"
                onClick={() => updateOrderStatus(order.id, "Delivered")}
              >
                Доставлено
              </button>

              <button
                className="dnger-btn"
                onClick={() => updateOrderStatus(order.id, "Cancelled")}
              >
                Отменено
              </button>
            </div>
          </div>
        ))}
      </div>

      <h2>Подписки</h2>

      <div className="admin-grid">
        {subscriptions.map((sub) => (
          <div className="admin-card" key={sub.id}>
            <h3>Подписка #{sub.id}</h3>

            <p><strong>Клиент:</strong> {sub.name}</p>
            <p><strong>Email:</strong> {sub.email}</p>
            <p><strong>Телефон:</strong> {sub.phone}</p>
            <p><strong>Адрес:</strong> {sub.address}</p>
            <p><strong>Частота:</strong> {sub.frequency}</p>
            <p><strong>Статус:</strong> {sub.status}</p>

            <div className="admin-buttons">
              <button
                className="success-btn"
                onClick={() => updateSubscriptionStatus(sub, "Active")}
              >
                Активный заказ
              </button>

              <button
                className="dnger-btn"
                onClick={() => updateSubscriptionStatus(sub, "Cancelled")}
              >
                Отмененный заказ
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminOrders;