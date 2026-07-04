import { Routes, Route } from "react-router-dom";
import Home from "../pages/user/Home/Home";
import Login from "../pages/user/Auth/Login";
import Register from "../pages/user/Auth/Register";
import About from "../pages/user/about/About";
import Contact from "../pages/user/contact/Contact";
import RegisterAsPro from "../pages/user/regaspro/Regaspro";
import Category from "../pages/user/category/Category";
import Services from "../pages/user/services/Services";
import ServiceDetail from "../pages/user/services/ServiceDetail";
import CategoryDetail from "../pages/user/CategoryDetail/CategoryDetail";
import CustomerProfile from "../pages/user/Profile/CustomerProfile";
import ProfessionalApplicationForm from "../pages/user/regaspro/ProfessionalApplicationForm";
import Cart from "../pages/user/Cart/Cart";
import Checkout from "../pages/user/Checkout/Checkout";
import MyBookings from "../pages/user/MyBookings/MyBookings";
import Settings from "../pages/user/Settings/Settings";
import MyReviews from "../pages/user/MyReviews/MyReviews";
import AdminLogin from "../pages/Admin/AdminLogin";
import AdminDashboard from "../pages/Admin/AdminDashboard";
import ProviderDashboard from "../pages/Provider/ProviderDashboard";
import ProtectedRoute from "./ProtectedRoute";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/register" element={<Register />} />
      <Route path="/services" element={<Services />} />
      <Route path="/category" element={<Category />} />
      <Route path="/service/:id" element={<ServiceDetail />} />
      <Route path="/category/:name" element={<CategoryDetail />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/regaspro" element={<RegisterAsPro />} />
      <Route path="/professional-application" element={<ProfessionalApplicationForm />} />
      <Route path="/profile" element={<CustomerProfile />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/bookings" element={<MyBookings />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/reviews" element={<MyReviews />} />
      <Route 
        path="/admin/login" 
        element={<AdminLogin />} 
      />
      <Route 
        path="/admin/dashboard" 
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/provider/dashboard" 
        element={
          <ProtectedRoute requiredRole="provider">
            <ProviderDashboard />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
};

export default AppRoutes;