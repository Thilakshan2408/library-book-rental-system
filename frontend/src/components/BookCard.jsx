import { Link } from "react-router-dom";

export default function BookCard({ book }) {
  const isAvailable = book.formats.some(item => item.availableCopies > 0);

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden flex flex-col">
      <img
        src={`${import.meta.env.VITE_API_URL}/images/${book.coverImage}`}
        alt={book.title}
        loading="lazy"
        className="w-full h-64 object-contain bg-gray-50 p-4"
      />

      <div className="p-4 flex flex-col mt-1">
        <span className="text-sm text-blue-600">{book.category}</span>
        <h2 className="text-lg font-bold mt-1">{book.title}</h2>
        <p className="text-gray=600 text-sm">{book.author}</p>
        <p className="text-gray-500 text-sm mt-2 line-clamp-2">{book.description}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {book.formats.map((item) => (
            <span
              key={item.format}
              className="bg-grey-100 text-xs px-2 py-1 rounded"
            >
              {item.format}
            </span>
          ))}
        </div>
        <p
          className={`text-sm font-medium mt-3 ${isAvailable ? "text-green-600" : "text-red-600"}`}
        >
          {isAvailable ? "Available" : "Unavailable"}
        </p>
        <div className="mt-auto pt-4">
          <Link
            to={`/books/${book._id}`}
            className="block text-center bg-blue-600 text-white p-2 rounded"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}