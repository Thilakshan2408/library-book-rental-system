import { Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import BookDetailsPage from "./pages/BookDetailsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  return (
    <Routes>
      <Route element={ <MainLayout /> }>

        <Route index element={ <HomePage /> } />
        <Route path="books/:id" element={ <BookDetailsPage /> } />
        <Route path="login" element={ <LoginPage /> } />
        <Route path="register" element={ <RegisterPage /> } />
        <Route path="cart" element={ <CartPage /> } />

        <Route element={ <ProtectedRoute /> }>
          <Route path="checkout" element={ <CheckoutPage /> } />
          <Route path="orders" element={ <OrdersPage /> } />
        </Route>

        <Route path="*" element={ <NotFoundPage /> } />

      </Route>
    </Routes>
  );
}

export default App;