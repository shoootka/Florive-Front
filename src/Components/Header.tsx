import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../data/AuthContext";

const API = "https://localhost:7161/api";

function Header() {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!user || !token) {
      setCartCount(0);
      return;
    }

    fetch(`${API}/Cart/user/${user.id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((r) => r.json())
      .then((data) => {
        const items = data?.data ?? [];
        const count = items.reduce(
          (sum: number, item: { quantity: number }) => sum + item.quantity,
          0
        );

        setCartCount(count);
      })
      .catch(() => setCartCount(0));
  }, [user, token]);

  return (
    <header className="header">
      <h1>
        <Link to="/">FLORIVÉ</Link>
      </h1>

      <nav>
        <Link to="/catalog">Букеты</Link>

        <Link to="/subscriptions">Подписка</Link>

        <Link to="/favorites">Избранное</Link>

        <Link to="/cart" className="cart-link">
          Корзина
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>

        <Link to={user ? "/profile" : "/login"}>
          {user ? "Кабинет" : "Войти"}
        </Link>
      </nav>
    </header>
  );
}

export default Header;