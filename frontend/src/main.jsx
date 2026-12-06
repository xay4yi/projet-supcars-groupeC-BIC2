import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./app.jsx";
import "./assets/booking-image.css";

createRoot(document.getElementById("root")).render(<RouterProvider router={router} />);
