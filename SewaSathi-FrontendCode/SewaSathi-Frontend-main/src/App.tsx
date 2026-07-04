import React from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { AuthProvider }         from "./context/AuthContext";
import { CartProvider }         from "./context/CartContext";
import { BookingsProvider }     from "./context/BookingsContext";       // ← new backend version
import { ApplicationsProvider } from "./context/ApplicationsContext";
import { UsersProvider }        from "./context/UsersContext";
import { ServicesProvider }     from "./context/ServicesContext";       // ← new
import { TechnicianProvider }   from "./context/TechnicianContext";     // ← new
import Navbar                   from "./pages/user/Navbar/Navbar";
import Footer                   from "./pages/user/footer/Footer";
import ApplicationStatusNotification from "./components/ApplicationStatusNotification";
import AppRoutes                from "./routes/AppRoutes";

const App: React.FC = () => {
  return (
    <AuthProvider>
      <UsersProvider>
        <ServicesProvider>
          <TechnicianProvider>
            <CartProvider>
              <BookingsProvider>
                <ApplicationsProvider>
                  <Router>
                    <Navbar />
                    <ApplicationStatusNotification />
                    <AppRoutes />
                    <Footer />
                  </Router>
                </ApplicationsProvider>
              </BookingsProvider>
            </CartProvider>
          </TechnicianProvider>
        </ServicesProvider>
      </UsersProvider>
    </AuthProvider>
  );
};

export default App;
