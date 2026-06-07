import { useEffect, useState } from "react";

function SiteMessage() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const showMessage = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      setMessage(customEvent.detail);

      setTimeout(() => {
        setMessage("");
      }, 3000);
    };

    window.addEventListener("notify", showMessage);

    return () => {
      window.removeEventListener("notify", showMessage);
    };
  }, []);

  if (!message) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        background: "white",
        color: "#333",
        padding: "20px 30px",
        border: "2px solid #c46a8a",
        borderRadius: "12px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
        zIndex: 9999,
        fontSize: "18px",
        fontWeight: "bold",
        textAlign: "center",
      }}
    >
      {message}
    </div>
  );
}

export default SiteMessage;