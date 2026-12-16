import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";

export default function BookDetailsPage() {
  const { id } = useParams();

  const { addToCart, loading: cartLoading } = useCart();

  const [adding, setAdding] = useState(false);
  const [cartError, setCartError] = useState("");
  const [success, setSuccess] = useStatus("");

  const [book, setBook] = useState(null);
  const [format, setFormat] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchBook = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(`/books/${id}`, {
          signal: controller.signal
        });

        const fetchedBook = response.data.book;

        setBook(fetchedBook);

        const availableFormats = fetchedBook.formats.find(item => item.availableCopies > 0);

        setFormat(availableFormats?.format || fetchedBook.formats[0]?.format || "");

        setQuantity(1);
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          setError(error.response?.data?.message || "Failed to load book");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBook();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <p>Loading book details...</p>;
  }

  if (error) {
    return <p className="text-red-600">{error}</p>;
  }

  if (!book) {
    return <p>Book not found</p>;
  }

  const selectedFormat = book.formats.find(item => item.format === format);

  const availableCopies = selectedFormat?.availableCopies ?? 0;

  const rentalFee = 200;

  const handleAddToCart = async () => {
    setCartError("");
    setSuccess("");
    setAdding("");

    try {
      await addToCart(book, format, quantity);

      setSuccess("Book added to cart successfully");
    } catch (error) {
      setCartError(error.response?.data?.message || error.message || "Failed to add book to cart");
    } finally {
      setAdding(false);
    }

    console.log({
      bookId: book._id,
      format,
      quantity
    });
  };

  return (
    <div>
      <Link to="/" className="text-blue-600">
        {"<-"} Back to catalog
      </Link>

      <div className="bg-white rounded-lg shadow p-6 mt-4 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <img
            src={`${import.meta.env.VITE_API_URL}/images/${book.coverImage}`}
            alt={book.title}
            className="w-full h-96 object-contain"
          />

          <div>
            <span className="text-blue-600 text-sm">
              {book.category}
            </span>

            <h1 className="text-3xl font-bold mt-2">
              {book.title}
            </h1>

            <p className="text-gray-600 mt-2">
              By {book.author}
            </p>

            <p className="text-gray-700 mt-4">
              {book.description}
            </p>

            <div className="mt-6">
              <label htmlFor="format" className="block font-medium mb-2">Select Format</label>

              <select
                id="format"
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value);
                  setQuantity(1);
                }}
                className="w-full border rounded p-2"
              >
                {book.formats.map(item => (
                  <option
                    key={item.format}
                    value={item.format}
                  >
                    {item.format} ({item.availableCopies} available)
                  </option>
                ))}
              </select>
            </div>

            <p className={`mt-3 font-medium ${availableCopies > 0 ? "text-green-600" : "text-red-600"}`}>
              {availableCopies > 0 ? `${availableCopies} copies available` : "Out of stock"}
            </p>

            <div className="mt-4">
              <label htmlFor="quantity" className="block font-medium mb-2">Quantity</label>
              <input
                id="quantity"
                type="number"
                min={1}
                max={Math.max(1, availableCopies)}
                value={quantity}
                disabled={availableCopies === 0}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (
                    Number.isInteger(value) &&
                    value >= 1 &&
                    value <= availableCopies
                  ) {
                    setQuantity(value);
                  }
                }}
                className="border rounded p-2 w-24"
              />
            </div>

            <div className="mt-6 border-t pt-4">
              <p className="text-gray-600">Rental fee: LKR {rentalFee} per copy</p>
              <p className="text-gray-600">Rental period: 14 days</p>
              <p className="text-xl font-bold mt-2">Total: LKR {rentalFee * quantity}</p>
            </div>

            {cartError && (
              <p className="bg-red-100 text-red-700 p-3 rounded mt-4">
                {cartError}
              </p>
            )}

            {success && (
              <p className="bg-green-100 text-green-700 p-3 rounded mt-4">
                {success}
              </p>
            )}

            <button
              onClick={handleAddToCart}
              disabled={adding || cartLoading || availableCopies === 0 || quantity > availableCopies}
              className="w-full bg-blue-600 text-white rounded p-3 mt-6 cursor-pointer disabled:opacity-50"
            >{adding ? "Adding..." : "Add to Cart"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}