import { useState, useEffect } from "react";
import api from "../api/axios";
import BookCard from "../components/BookCard"

export default function HomePage() {
  const [books, setBooks] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [format, setFormat] = useState("");
  const [availability, setAvailability] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchBooks = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/books", {
          params: {
            search: search.trim() || undefined,
            category: category.trim() || undefined,
            format: format || undefined,
            availability,
            page,
            limit: 10
          },
          signal: controller.signal
        });
        
        setBooks(response.data.books);
        setPagination(response.data.pagination);
      } catch (error) {
        if (error.code !== "ERR_CANCELLED") {
          setError(error.response?.data?.message || "Failed to load books");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const timeout = setTimeout(fetchBooks, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, category, format, availability, page]);

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setFormat("");
    setAvailability("all");
    setPage(1);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Book Catalog</h1>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <input
          type="search"
          placeholder="Search by title, author, or description"
          value={search}
          maxLength={100}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full border rounded p-3 mb-4"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="border rounded p-2"
          >
            <option value="">All categories</option>
            <option value="Fiction">Fiction</option>
            <option value="Non-Fiction">Non-Fiction</option>
            <option value="Academic">Academic</option>
            <option value="Comics">Comics</option>
          </select>

          <select
            value={format}
            onChange={(e) => {
              setFormat(e.target.value);
              setPage(1)
            }}
            className="border rounded p-2"
          >
            <option value="">All Formats</option>
            <option value="Hardcover">Hardcover</option>
            <option value="Paperback">Paperback</option>
            <option value="E-Book">E-Book</option>
          </select>

          <select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setPage(1);
            }}
            className="border rounded p-2"
          >
            <option value="all">All Books</option>
            <option value="available">Available Only</option>
          </select>

          <button
            onClick={resetFilters}
            className="bg-gray-200 rounded p-2 cursor-pointer"
          >Reset Filters</button>
        </div>
      </div>

      {loading ? (
        <p className="text-center py-10">
          Loading books...
        </p>
      ) : error ? (
        <p className="text-red-600 text-center py-10">
          {error}
        </p>
      ) : books.length === 0 ? (
        <p className="text-center py-10">
          No books found
        </p>
      ) : (
        <>
          <p className="text-gray-600 mb-4">
            {pagination?.totalBooks} books found
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map(book => <BookCard key={book._id} book={book} />)}
          </div>

          {pagination?.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                disabled={page === 1}
                onClick={() => {setPage(prev => prev - 1)}}
                className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>

              <span>
                Page {page} of {pagination.totalPages}
              </span>

              <button
                disabled={page >= page.totalPages}
                onClick={() => setPage(prev => prev + 1)}
                className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}