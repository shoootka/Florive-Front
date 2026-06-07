import ProductCard from "./Product card1";
import type { Product } from "../Pages/Catalog";

interface Props {
  products: Product[];
  cartIds: number[];
  onAddToCart: (id: number) => void;
  onRemoveFromCart: (id: number) => void;
}

function ProductList({
  products,
  cartIds,
  onAddToCart,
  onRemoveFromCart,
}: Props) {
  if (products.length === 0) {
    return <p style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "10vh",
        fontSize: "22px",
        fontWeight: "bold",
      }}>Ничего не найдено</p>;
  }

  return (
    <div className="grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          inCart={cartIds.includes(product.id)}
          onAddToCart={onAddToCart}
          onRemoveFromCart={onRemoveFromCart}
        />
      ))}
    </div>
  );
}

export default ProductList;