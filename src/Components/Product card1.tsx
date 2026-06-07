interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  fullDescription?: string;
}

function ProductCard({
  product,
  inCart,
  onAddToCart,
  onRemoveFromCart,
}: {
  product: Product;
  inCart: boolean;
  onAddToCart: (id: number) => void;
  onRemoveFromCart: (id: number) => void;
}) {
  return (

      <div className="card">
        <img src={product.image} alt={product.name} />

        <h3>{product.name}</h3>
        <p>{product.price} MDL</p>

        <div className="product-details">
          <p><b>Категория:</b> {product.category}</p>
          <p><b>Описание:</b> {product.fullDescription}</p>
        </div>


      <div className="card-buttons">
        <button type="button">♡ В избранное</button>

        <button
          type="button"
          onClick={() => {
            if (inCart) {
              onRemoveFromCart(product.id);
            } else {
              onAddToCart(product.id);
            }
          }}
        >
          {inCart ? "✓ Добавлено" : "В корзину"}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;