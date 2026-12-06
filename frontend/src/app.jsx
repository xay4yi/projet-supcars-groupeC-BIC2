import { createBrowserRouter, Link, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { CurrencyProvider } from "./context/currency.jsx";
import { useTranslation } from "./lib/translate.js";
import { usePage } from "./hooks/use-page.js";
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
	const t = useTranslation();
	usePage(t("site.pageNotFoundSupcars"), "");
	return (
		<main>
			<h1>{t("site.pageNotFound")}</h1>
			<Link to="/">{t("site.backToHome")}</Link>
		</main>
	);
}

function App() {
	const { pathname, search } = useLocation();

	return (
		<CurrencyProvider>
			<Outlet key={pathname + search} />
			<ScrollRestoration />
		</CurrencyProvider>
	);
}

export const router = createBrowserRouter([
	{
		element: <App />,
		children: [
			{ index: true, element: <IndexPage /> },
			{ path: "catalogue", element: <CataloguePage /> },
			{ path: "car", element: <CarPage /> },
			{ path: "about-us", element: <AboutUsPage /> },
			{ path: "contact-us", element: <ContactUsPage /> },
			{ path: "information", element: <InformationPage /> },
			{ path: "account", element: <AccountPage /> },
			{ path: "booking", element: <BookingPage /> },
			{ path: "admin", element: <AdminPage /> },
			{ path: "forgot-password", element: <ForgotPasswordPage /> },
			{ path: "reset-password", element: <ResetPasswordPage /> },
			{ path: "*", element: <NotFoundPage /> },
		],
	},
]);
