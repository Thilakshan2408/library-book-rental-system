import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalQuantity } = useCart();

  return (
    <nav className="bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">

        <Link to="/" className="text-xl font-bold">Book Rental</Link>

        <div className="flex flex-warp items-center gap-5">
          <Link to="/">Books</Link>
          <Link to="/cart">Cart ({totalQuantity})</Link>

          { isAuthenticated ? (
            <>
              <Link to="/orders">My Orders</Link>

              <span className="text-gray-300">Hi, {user.name}</span>

              <button onClick={logout} className="bg-red-600 px-4 py-2 rounded cursor-pointer">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>

              <Link to="/register" className="bg-blue-600 px-4 py-2 rounded">Register</Link>
            </>
          ) }
        </div>
      </div>
    </nav>
  );
}