import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import api from "../api/axios.js";

const CartContext = createContext(null);

const getGuestCart = () => {
  try {
    const items = JSON.parse(localStorage.getItem("guestCart") || "[]");
    return Array.isArrary(items) ? items : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const { user, loading: authLoading, isAuthenticated } = useAuth();

  const [guestItems, setGuestItems] = useState(getGuestCart);
  const [serverItems, setServerItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const items = isAuthenticated ? serverItems : guestItems;

  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  const totalFee = totalQuantity * 200;

  useEffect(() => {
    localStorage.setItem("guestCart", JSON.stringify(guestItems));
  }, [guestItems]);

  useEffect(() => {
    if (authLoading) return;

    const controller = new AbortController();

    const loadCart = async () => {
      setLoading(true);
      setError("");
      setServerItems([]);

      try {
        if (isAuthenticated) {
          const response = await api.get("/cart", {
            signal: controller.signal
          });

          setServerItems(response.data.cart.items);
        }
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          setError(error.response?.data?.message || "Failed to load cart");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadCart();

    return () => controller.abort();
  }, [authLoading, isAuthenticated, user?.id]);

  const addToCart = async (book, format, quantity = 1) => {
    if (isAuthenticated) {
      const response = await api.post("/cart/items", {
        bookId: book._id,
        format,
        quantity
      });

      setServerItems(response.data.cart.items);

      return;
    }

    const selectedFormat = book.formats.find(item => item.format === format);

    if (!selectedFormat) {
      throw new Error("Invalid book format");
    }

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error("Invalid quantity");
    }

    const existingItem = guestItems.find(item => (item.book._id === book._id) && (item.format === format));

    const newQuantity = existingItem ? (existingItem.quantity + quantity) : quantity;

    if (newQuantity > selectedFormat.availableCopies) {
      throw new Error("Insufficient available copies");
    }

    if (existingItem) {
      setGuestItems(prev => prev.map(item => item._id === existingItem._id ? { ...item, book, quantity: newQuantity } : item));
    } else {
      setGuestItems(prev => [...prev, { _id: crypto.randomUUID(), book, format, quantity }]);
    }
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalQuantity,
        totalFee,
        loading: authLoading || loading,
        error,
        addToCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}