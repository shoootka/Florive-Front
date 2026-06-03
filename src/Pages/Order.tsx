import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../data/AuthContext";

const API = "https://localhost:7161/api";

type CartItem = {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
};

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
};

type CartProduct = CartItem & {
  product?: Product;
};

function Order() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    comment: "",
    card: "",
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!user || !token) {
      setLoading(false);
      return;
    }

    Promise.all([
      fetch(`${API}/Cart/user/${user.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).then((r) => r.json()),

      fetch(`${API}/Product`).then((r) => r.json()),
    ])
      .then(([cartData, productData]) => {
        setCart(cartData?.data ?? []);
        setProducts(productData?.data ?? []);
      })
      .catch((err) => {
        console.log("ORDER LOAD ERROR:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user]);

  const cartProducts: CartProduct[] = cart.map((item) => ({
    ...item,
    product: products.find((p) => p.id === item.productId),
  }));

  const total = cartProducts.reduce(
    (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
    0
  );

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const clearCart = async () => {
    if (!user || !token) return;

    await fetch(`${API}/Cart/clear/${user.id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      alert("Пожалуйста, войдите в аккаунт перед оформлением заказа");
      return;
    }

    if (!token) {
      alert("Токен не найден. Войдите заново.");
      return;
    }

    if (cartProducts.length === 0) {
      alert("Корзина пуста");
      return;
    }

    const order = {
      userId: user.id,
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      status: "New",
      totalPrice: total,
      items: cartProducts.map((item) => ({
        productId: item.productId,
        productName: item.product?.name ?? "",
        quantity: item.quantity,
        price: item.product?.price ?? 0,
      })),
    };

    const res = await fetch(`${API}/Order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(order),
    });

    const data = await res.json();

    if (data.isSuccess) {
      await clearCart();
      setCart([]);
      setOrderPlaced(true);
    } else {
      console.log("ORDER ERROR:", data);
      alert(data.message || "Ошибка при оформлении заказа");
    }
  };

  if (!user) {
    return (
      <div className="order-page">
        <h2>Оформление заказа</h2>
        <p>Пожалуйста, войдите в аккаунт перед оформлением заказа.</p>
        <button onClick={() => navigate("/login")}>Войти</button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="order-page">
        <h2>Оформление заказа</h2>
        <p>Загрузка...</p>
      </div>
    );
  }

  if (cartProducts.length === 0 && !orderPlaced) {
    return (
      <div className="order-page">
        <h2>Оформление заказа</h2>

        <div className="order-success">
          <p>Ваша корзина пуста. Добавьте товары перед оформлением заказа.</p>

          <button onClick={() => navigate("/catalog")}>
            Перейти в каталог
          </button>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="order-page">
        <div className="order-success">
          <h2>Заказ оформлен!</h2>

          <p>
            Спасибо за заказ! Мы свяжемся с вами в ближайшее время для
            подтверждения.
          </p>

          <button onClick={() => navigate("/")}>Вернуться на главную</button>
        </div>
      </div>
    );
  }

  return (
    <div className="order-page">
      <h2>Оформление заказа</h2>

      <div className="order-summary">
        <h3>Ваш заказ:</h3>

        <ul className="order-items">
          {cartProducts.map((item) => (
            <li key={item.id} className="order-item">
              <img
                src={item.product?.image}
                alt={item.product?.name}
                className="order-item-img"
              />

              <div className="order-item-info">
                <div className="order-item-name">{item.product?.name}</div>

                <div className="order-item-details">
                  {item.product?.price} MDL × {item.quantity} ={" "}
                  {(item.product?.price ?? 0) * item.quantity} MDL
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="order-total">
          Итого: <b>{total} MDL</b>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="order-form">
        <h3>Контактные данные:</h3>

        <div className="form-group">
          <label htmlFor="name">Имя *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Телефон *</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="address">Адрес доставки *</label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="comment">Комментарий к заказу</label>
          <textarea
            id="comment"
            name="comment"
            value={formData.comment}
            onChange={handleInputChange}
            rows={1}
            style={{ resize: "vertical" }}
          />
        </div>

        <div className="form-group">
          <label htmlFor="card">Текст для открытки</label>
          <textarea
            id="card"
            name="card"
            value={formData.card}
            onChange={handleInputChange}
            rows={1}
            style={{ resize: "vertical" }}
          />
        </div>

        <button type="submit" className="order-submit">
          Подтвердить заказ
        </button>
      </form>
    </div>
  );
}

export default Order;