import { useEffect, useState } from "react";
import SearchBar from "../Components/Search";
import Filters from "../Components/Filters";
import ProductList from "../Components/ProductList";
import { useAuth } from "../data/AuthContext";
import { notify } from "../data/notify";

const API = "https://localhost:7161/api";

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  fullDescription?: string;
}

interface CartItem {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
}

function Catalog() {
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Все");
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch(`${API}/Product`)
      .then((r) => {
        if (!r.ok) throw new Error("Ошибка загрузки товаров");
        return r.json();
      })
      .then((data) => {
        setProducts(data?.data ?? []);
      })
      .catch(() => {
        setError("Ошибка загрузки данных");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!user || !token) return;

    fetch(`${API}/Cart/user/${user.id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((r) => r.json())
      .then((data) => {
        setCartItems(data?.data ?? []);
      })
      .catch((err) => console.log("CART LOAD ERROR:", err));
  }, [user, token]);

  const filtered = products.filter((product) => {
    const matchSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchCategory = category === "Все" || product.category === category;
    const notSubscription = product.category !== "Подписка";

    return matchSearch && matchCategory && notSubscription;
  });

  const cartIds = cartItems.map((item) => item.productId);

  const addToCart = async (productId: number) => {
    if (!user) {
      notify("Пожалуйста, войдите в аккаунт");
      return;
    }

    if (!token) {
      notify("Токен не найден. Войдите заново.");
      return;
    }

    const res = await fetch(`${API}/Cart`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    userId: user.id,
    productId,
    quantity: 1,
  }),
});

const text = await res.text();
const data = text ? JSON.parse(text) : null;

if (res.ok) {
  setCartItems((prev) => [
    ...prev,
    {
      id: data?.data?.id ?? 0,
      userId: user.id,
      productId,
      quantity: 1,
    },
  ]);

  return;
}

notify(data?.message || "Ошибка при добавлении в корзину");
  };

  const removeFromCart = async (productId: number) => {
    if (!token) return;

    const cartItem = cartItems.find((item) => item.productId === productId);

    if (!cartItem) return;

    const res = await fetch(`${API}/Cart/${cartItem.id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (data.isSuccess) {
      setCartItems((prev) => prev.filter((item) => item.productId !== productId));
    } else {
      notify(data.message || "Ошибка при удалении из корзины");
    }
  };

  if (loading)
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "70vh",
        fontSize: "24px",
        fontWeight: "bold",
      }}
    >
      Загрузка...
    </div>
  );

if (error)
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "70vh",
        fontSize: "24px",
        fontWeight: "bold",
      }}
    >
      {error}
    </div>
  );

  return (
    <main className="catalog-page">
      <h2 className="catalog-title">Наш каталог</h2>

      <SearchBar search={search} setSearch={setSearch} />

      <Filters category={category} setCategory={setCategory} />

      <ProductList
        products={filtered}
        cartIds={cartIds}
        onAddToCart={addToCart}
        onRemoveFromCart={removeFromCart}
      />
    </main>
  );
}

export default Catalog;