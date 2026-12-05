// ============================================================
// КОРЕНЬ ПРИЛОЖЕНИЯ: роутинг + общий каркас (шапка, подвал, корзина, тосты).
// Новая страница: создать src/pages/XPage.jsx, добавить <Route> ниже
// и пункт в NAV_LINKS (src/config/site.js).
// ============================================================

import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { CartDrawer } from "@/components/shop/CartDrawer";
import HomePage from "@/pages/HomePage";
import ShopPage from "@/pages/ShopPage";
import MapPage from "@/pages/MapPage";
import RulesPage from "@/pages/RulesPage";
import OrderPage from "@/pages/OrderPage";
import MyOrdersPage from "@/pages/MyOrdersPage";
import AdminPage from "@/pages/AdminPage";

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <SmoothScroll />
        <div className="grain" aria-hidden="true" />
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/my-orders" element={<MyOrdersPage />} />
          <Route path="/order/:id" element={<OrderPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
        <Footer />
        <CartDrawer />
        <Toaster
          theme="dark"
          position="bottom-left"
          toastOptions={{
            style: {
              background: "#0E1117",
              border: "1px solid rgba(245,184,65,0.3)",
              color: "#F8FAFC",
            },
          }}
        />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
