import { Route, Routes } from "react-router-dom";
import { CurrencyProvider } from "./context/currency.jsx";
import { LanguageProvider } from "./context/language.jsx";
import AboutUsPage from "./pages/about-us.jsx";
import AccountPage from "./pages/account.jsx";
import AdminPage from "./pages/admin.jsx";
import BookingPage from "./pages/booking.jsx";
import CarPage from "./pages/car.jsx";
import CataloguePage from "./pages/catalogue.jsx";
import ContactUsPage from "./pages/contact-us.jsx";
import ForgotPasswordPage from "./pages/forgot-password.jsx";
import IndexPage from "./pages/index.jsx";
import InformationPage from "./pages/information.jsx";
import ResetPasswordPage from "./pages/reset-password.jsx";

function NotFoundPage() {
  return (
    <main>
      <h1>Page introuvable</h1>
      <a href="/">Retour à l'accueil</a>
    </main>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <CurrencyProvider>
        <Routes>
          <Route path="/" element={<IndexPage />} />
          <Route path="/index.html" element={<IndexPage />} />
          <Route path="/catalogue.html" element={<CataloguePage />} />
          <Route path="/car.html" element={<CarPage />} />
          <Route path="/about-us.html" element={<AboutUsPage />} />
          <Route path="/contact-us.html" element={<ContactUsPage />} />
          <Route path="/information.html" element={<InformationPage />} />
          <Route path="/account.html" element={<AccountPage />} />
          <Route path="/booking.html" element={<BookingPage />} />
          <Route path="/admin.html" element={<AdminPage />} />
          <Route path="/forgot-password.html" element={<ForgotPasswordPage />} />
          <Route path="/reset-password.html" element={<ResetPasswordPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </CurrencyProvider>
    </LanguageProvider>
  );
}
