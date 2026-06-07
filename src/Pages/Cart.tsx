import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../data/AuthContext";
import "./Cart.css";
import { notify } from "../data/notify";

const API = "https://localhost:7161/api";

interface CartItem {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
}

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
}

interface CartProduct extends CartItem {
  product?: Product;
}

function Cart() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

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
      .catch((err) => console.log("CART LOAD ERROR:", err))
      .finally(() => setLoading(false));
  }, [user, token]);

  const cartProducts: CartProduct[] = cart.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.productId),
  }));

  const total = cartProducts.reduce(
    (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
    0
  );

  const changeQty = async (item: CartProduct, delta: number) => {
    if (!user || !token) return;

    const newQuantity = Math.max(1, item.quantity + delta);

    const res = await fetch(`${API}/Cart/${item.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id: item.id,
        userId: user.id,
        productId: item.productId,
        quantity: newQuantity,
      }),
    });

    const data = await res.json();

    if (data.isSuccess) {
      setCart((prev) =>
        prev.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: newQuantity }
            : cartItem
        )
      );
    } else {
      notify(data.message || "Ошибка при изменении количества");
    }
  };

  const removeItem = async (id: number) => {
    if (!token) return;

    const res = await fetch(`${API}/Cart/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (data.isSuccess) {
      setCart((prev) => prev.filter((item) => item.id !== id));
    } else {
      notify(data.message || "Ошибка при удалении товара");
    }
  };

  if (!user) {
    return (
      <div className="cart-page">
        <h2>Корзина</h2>
        <p className="cart-empty">Войдите в аккаунт, чтобы открыть корзину.</p>
        <button className="cart-checkout" onClick={() => navigate("/login")}>
          Войти
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="cart-page">
        <h2>Корзина</h2>
        <p className="cart-empty">Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h2>Корзина</h2>

      {cartProducts.length === 0 ? (
        <p className="cart-empty">Ваша корзина пуста.</p>
      ) : (
        <>
          {cartProducts.map((item) => (
            <div className="cart-item" key={item.id}>
              <img
                src={item.product?.image}
                alt={item.product?.name}
                className="cart-item-img"
              />

              <div className="cart-item-info">
                <div className="cart-item-name">{item.product?.name}</div>

                <div className="cart-item-price">
                  {item.product?.price} MDL
                </div>

                <div className="cart-item-qty">
                  <button onClick={() => changeQty(item, -1)}>-</button>

                  <span>{item.quantity}</span>

                  <button onClick={() => changeQty(item, 1)}>+</button>
                </div>

                <button
                  className="cart-item-remove"
                  onClick={() => removeItem(item.id)}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}

          <div className="cart-total">Итого: {total} MDL</div>

          <button className="cart-checkout" onClick={() => navigate("/order")}>
            Оформить заказ
          </button>
        </>
      )}
    </div>
  );
}

export default Cart;