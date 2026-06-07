import { useState } from "react";
import { useAuth } from "../data/AuthContext";
import "./Profile.css";
import { useNavigate } from "react-router-dom";
import { notify } from "../data/notify";

const API = "https://localhost:7161/api";

function Profile() {
  const { user, logout, setUser } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [editing, setEditing] = useState(false);

  const token = localStorage.getItem("token");

  if (!user) {
    return (
      <div className="profile-page">
        <h3>Вы не авторизованы</h3>
      </div>
    );
  }

  const saveProfile = async () => {
  if (!token) {
    notify("Сессия закончилась. Войдите заново.");
    logout();
    navigate("/login");
    return;
  }

  const res = await fetch(`${API}/User/profile/${user.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      id: user.id,
      username,
      email,
      phone: user.phone ?? "",
      role: user.role,
      isActive: user.isActive ?? true,
    }),
  });

  if (res.status === 401) {
    notify("Сессия закончилась. Войдите заново.");
    logout();
    navigate("/login");
    return;
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (res.ok) {
    const updatedUser = data?.data ?? data?.Data ?? {
      ...user,
      username,
      email,
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
    setEditing(false);
    notify("Профиль обновлён");
    return;
  } 

  notify(data?.message || "Ошибка обновления профиля");
};

  return (
    <div className="profile-page">
      <h2>Личный кабинет</h2>

      <div className="profile-info">
        {editing ? (
          <>
            <p><strong>Имя:</strong></p>
            <input
              className="profile-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <p><strong>Email:</strong></p>
            <input
              className="profile-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </>
        ) : (
          <>
            <p><strong>Имя:</strong> {user.username}</p>
            <p><strong>Email:</strong> {user.email}</p>
          </>
        )}

        <p>
          <strong>Роль:</strong>{" "}
          {user.role.toLowerCase() === "admin"
            ? "Администратор"
            : "Пользователь"}
        </p>
      </div>

      {editing ? (
        <button onClick={saveProfile} className="btn">
          Сохранить
        </button>
      ) : (
        <button onClick={() => setEditing(true)} className="btn">
          Редактировать профиль
        </button>
      )}

      {user.role.toLowerCase() === "admin" && (
        <>
          <button className="admin-btn" onClick={() => navigate("/admin")}>
            Редактирование товаров, подписок и пользователей
          </button>

          <button className="admin-btn" onClick={() => navigate("/admin/orders")}>
            Заказы и подписки клиентов
          </button>
        </>
      )}

      <button onClick={() => navigate("/my-orders")} className="btn">
        Мои заказы
      </button>

      <button onClick={logout} className="btn">
        Выйти
      </button>
    </div>
  );
}

export default Profile;