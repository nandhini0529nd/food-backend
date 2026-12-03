
import React, { useState } from "react";
import "./Home.css";

function Home() {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("All");
  const [sort, setSort] = useState("Default");
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState({});

  const [products, setProducts] = useState([
    {
      id: 1,
      name: "T-Shirt",
      category: "Clothing",
      description: "Comfortable cotton T-Shirt",
      price: 499,
      rating:4.5,
      stock:6,
      emoji: "👕",
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400"
    },
    {
      id: 2,
      name: "Shoes",
      category: "Footwear",
      description: "Comfortable and stylish shoes",
      price: 999,
      rating:4.8,
      stock:5,
      emoji: "👟",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"
    },
    {
      id: 3,
      name: "Watch",
      category: "Accessories",
      description: "Elegant and stylish watch",
      price: 799,
      rating:4.2,
      stock:0,
      emoji: "⌚",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400"
    }
  ]);

  const filteredProducts = products.filter((product) => {
  const matchSearch = product.name
    .toLowerCase()
    .includes(search.toLowerCase());

  const matchCategory =
    category === "All" || product.category === category;

  const matchAvailability =
    availability === "All" ||
    (availability === "In Stock" && product.stock > 0) ||
    (availability === "Out of Stock" && product.stock === 0);

  return matchSearch && matchCategory && matchAvailability;
});
const sortedProducts = [...filteredProducts].sort((a, b) => {
  if (sort === "LowToHigh") {
    return a.price - b.price;
  }

  if (sort === "HighToLow") {
    return b.price - a.price;
  }

  return 0;
});
function reduceStock(productId, quantity) {
  setProducts((currentProducts) =>
    currentProducts.map((product) =>
      product.id === productId
        ? { ...product, stock: product.stock - quantity }
        : product
    )
  );
}
  function addToCart(product) {
    const currentProduct = products.find(
    (item) => item.id === product.id
  );

  const existingProduct = cart.find(
    (item) => item.id === product.id
  );

  const currentQuantity = existingProduct
    ? existingProduct.quantity
    : 0;

  if (currentQuantity >= currentProduct.stock) {
    alert("Maximum stock limit reached!");
    return;
  }

    if (existingProduct) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  }
  function addToWishlist(product) {
   const existingProduct = wishlist.find(
    (item) => item.id === product.id
  );

  if (existingProduct) {
    alert("Product already in Wishlist!");
  } else {
    setWishlist([...wishlist, product]);
    alert("Added to Wishlist! ❤️");
  }
}
function removeFromWishlist(id) {
  setWishlist(wishlist.filter((item) => item.id !== id));
}

  
function updateQuantity(index, change) {
  const item = cart[index];

  const product = products.find(
    (p) => p.id === item.id
  );

  const newQuantity = item.quantity + change;

  if (newQuantity > product.stock) {
    alert("Maximum stock limit reached!");
    return;
  }

  const updatedCart = cart.map((item, i) =>
    i === index
      ? { ...item, quantity: newQuantity }
      : item
  );

  setCart(updatedCart.filter((item) => item.quantity > 0));
}


  function removeFromCart(index) {
    setCart(cart.filter((item, i) => i !== index));
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * 0.90 *item.quantity,
    0
  );

  return (
    <div className="home">
      <h1>My Shopping Store 🛍️</h1>
      <p>Total Products: {filteredProducts.length}</p>
      <p>Choose your favourite products!</p>

      <button onClick={() => window.location.reload()}>
        Logout
      </button>

      <input
        type="text"
        placeholder="Search Products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select
  value={category}
  onChange={(e) => setCategory(e.target.value)}
>
  <option value="All">All Categories</option>
  <option value="Clothing">Clothing</option>
  <option value="Footwear">Footwear</option>
  <option value="Accessories">Accessories</option>
</select>
      <select
  value={availability}
  onChange={(e) => setAvailability(e.target.value)}
>
  <option value="All">All Products</option>
  <option value="In Stock">In Stock</option>
  <option value="Out of Stock">Out of Stock</option>
</select>
<select
  value={sort}
  onChange={(e) => setSort(e.target.value)}
>
  <option value="Default">Default Sorting</option>
  <option value="LowToHigh">Price: Low to High</option>
  <option value="HighToLow">Price: High to Low</option>
</select>
<button
  onClick={() => {
    setSearch("");
    setCategory("All");
    setAvailability("All");
    setSort("Default");
  }}
>
  Reset Filters 🔄
</button>

      <h2>
        🛒 Cart Items: {
          cart.reduce((sum, item) => sum + item.quantity, 0)
        }
      </h2>

      <h2>Total Price: ₹{total.toFixed(2)}</h2>
      <button
      
  onClick={() => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
    } else {
       const stockAvailable = cart.every((item) => {
        const product = products.find((p) => p.id === item.id);
        return product && product.stock >= item.quantity;
      });

      if (!stockAvailable) {
        alert("Some products are out of stock!");
        return;
      }

      cart.forEach((item) => {
        reduceStock(item.id, item.quantity);
      });

     setOrders([
  ...orders,
  {
    id: Date.now(),
    items: [...cart],
    total: total,
    status: "Order Placed",
    date: new Date().toLocaleString()
  }
]);
      alert("Order placed successfully! 🎉");
      setCart([]);
    }
  }}
>
  Checkout 💳
</button>
      

      <div className="store-layout">
        <div className="products">
          {filteredProducts.length === 0 ? (
            <p>No Products Found!</p>
          ) : (
            sortedProducts.map((product) => (
  <div className="product" key={product.id}>
                <img
                  src={product.image}
                  alt={product.name}
                  className="product-image"
                />

                <h2>{product.emoji} {product.name}</h2>
                <p>⭐ Rating: {product.rating} / 5</p>
               <p>
               {product.stock > 0
              ? `✅ In Stock: ${product.stock} items`
             : "❌ Out of Stock"}
             </p>
                <p>Price: ₹{product.price}</p>
                
                <p>Original Price: ₹{product.price}</p>

                <p>Discount: 10% OFF</p>

                   <p>
                You Save: ₹{(product.price * 0.10).toFixed(2)}
              </p>

                 <h3>
               Final Price: ₹{(product.price * 0.90).toFixed(2)}
            </h3>
                <button onClick={() => addToCart(product)}
                  disabled={product.stock === 0
                }
                  >
                    {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
              
                </button>
                <button onClick={() => addToWishlist(product)}>
               ❤️ Add to Wishlist
                 </button>
                 <button
  onClick={() => {
   alert(
  "Product: " + product.name +
  "\nDescription: " + product.description +
  "\nPrice: ₹" + product.price +
  "\nCategory: " + product.category +
  "\nRating: " + product.rating
);

window.open(product.image, "_blank");
  }}
>
  View Details 🔍
</button>

                
                <button 
                 disabled={product.stock === 0}
                onClick={() => {
                  reduceStock(product.id, 1);
                setOrders([
  ...orders,
  {
    id: Date.now(),
    items: [{ ...product, quantity: 1 }],
    total: product.price * 0.90,
    status: "Order Placed",
    date: new Date().toLocaleString()
  }
]);

                alert("Order placed successfully! 🎉");
                 }}
                >
            
                  {product.stock === 0 ? "Out of Stock" : "Buy Now"}
                </button>
                <button
  onClick={() => {
    const review = prompt("Write your product review:");

    if (review) {
      setReviews({
        ...reviews,
        [product.id]: review
      });
    }
  }}
>
  Write Review ✍️
</button>

{reviews[product.id] && (
  <div>
    <p>⭐ Your Review: {reviews[product.id]}</p>
    <p>Description: {product.description}</p>
    <button
      onClick={() => {
        setReviews({
          ...reviews,
          [product.id]: ""
        });
      }}
    >
      Delete Review
    </button>
    <button
  onClick={() => {
    const updatedReview = prompt(
      "Edit your review:",
      reviews[product.id]
    );

    if (updatedReview && updatedReview.trim()) {
      setReviews({
        ...reviews,
        [product.id]: updatedReview
      });
    }
  }}
>
  Edit Review ✏️
</button>
  </div>
)}
              </div>
            ))
          )}
        </div>

        <div className="cart">
          <h2>
  My Cart 🛒 ({cart.length} Products)
</h2>

          <button
  onClick={() => {
    if (window.confirm("Are you sure you want to clear the cart?")) {
      setCart([]);
    }
  }}
>
  Clear Cart
</button>

          {cart.length === 0 ? (
            <p>Your cart is empty!</p>
          ) : (
            cart.map((item, index) => (
              <div key={index}>
                {item.name} - ₹{item.price}
                <p>Quantity: {item.quantity}</p>

                <p>
              Subtotal: ₹{(item.price * 0.90*item.quantity).toFixed(2)}
                  </p>

                <div className="quantity">
                  <button onClick={() => updateQuantity(index, -1)}>
                    -
                  </button>

                  <span>{item.quantity}</span>

                  <button onClick={() => updateQuantity(index, 1)}>
                    +
                  </button>
                </div>

                <button onClick={() => removeFromCart(index)}>
                  Remove
                </button>
              </div>
            ))
          )}
          </div>
                  <div className="wishlist">
          <h2>❤️ My Wishlist</h2>
          <button
  onClick={() => {
    if (window.confirm("Are you sure you want to clear your wishlist?")) {
      setWishlist([]);
    }
  }}
>
  Clear Wishlist
</button>
       

          {wishlist.length === 0 ? (
            <p>Your wishlist is empty!</p>
          ) : (
            wishlist.map((item) => (
  <div key={item.id}>
    <p>
      {item.emoji} {item.name} - ₹{item.price}
    </p>

    <button onClick={() => removeFromWishlist(item.id)}>
      Remove
    </button>
    <button onClick={() => addToCart(item)}>
  Add to Cart 🛒
</button>
  </div>
            ))
          )}
        </div>
        </div>
              <div className="orders">
        <h2>📦 Order History</h2>
        <p>Total Orders: {orders.length}</p>
        <p>
  Total Revenue: ₹
  {orders.reduce((sum, order) => sum + order.total, 0).toFixed(2)}
</p>
<p>
  Delivered Orders: {
    orders.filter((order) => order.status === "Delivered").length
  }
</p>
<p>
  Pending Orders: {
    orders.filter((order) => order.status === "Order Placed").length
  }
</p>
<p>
  Cancelled Orders: {
    orders.filter((order) => order.status === "Cancelled").length
  }
</p>
        <button
  onClick={() => {
    if (window.confirm("Are you sure you want to clear order history?")) {
      setOrders([]);
    }
  }}
>
  Clear Order History
</button>

        {orders.length === 0 ? (
          <p>No orders yet!</p>
        ) : (
          orders.map((order) => (
            <div key={order.id}>
              <h3>Order ID: {order.id}</h3>
              <p>Total: ₹{order.total}</p>
              <p
  style={{color:
  order.status === "Delivered"
    ? "green"
    : order.status === "Cancelled"
    ? "red"
    : "orange",
    fontWeight: "bold"
  }}
>
  Status: {order.status}
</p>
              <p>Order Date: {order.date}</p>
              {order.status !== "Delivered" && (
              <button
    onClick={() => {
      if (window.confirm("Are you sure you want to cancel this order?")) {
        order.items.forEach((item) => {
          reduceStock(item.id, -item.quantity);
        });

       setOrders(
  orders.map((item) =>
    item.id === order.id
      ? { ...item, status: "Cancelled" }
      : item
  )
);
      }
    }}
  >
    Cancel Order ❌
  </button>
)}
<button
  onClick={() => {
    setOrders(
      orders.map((item) =>
        item.id === order.id
          ? { ...item, status: "Delivered" }
          : item
      )
    );
  }}
>
  Mark as Delivered ✅
</button>

              {order.items.map((item) => (
                <p key={item.id}>
                  {item.name} - Quantity: {item.quantity}
                </p>
              ))}
            </div>
          ))
        )}
      </div>
        
      </div>
      
  );
}

export default Home;
