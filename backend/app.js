require("./config/load-environment");

const path = require("node:path");
const express = require("express");
const helmet = require("helmet");
const apiRoutes = require("./routes/api-routes");
const { buildDirectory, uploadDirectory } = require("./config/paths");
const { errorHandler, notFound } = require("./middleware/error-handler");
const { serveImage } = require("./lib/image-storage");

const app = express();
const production = process.env.NODE_ENV === "production";

// Addresses handled by the React application (built by Vite in the dist folder).
const pages = [
  "/catalogue.html",
  "/car.html",
  "/about-us.html",
  "/contact-us.html",
  "/information.html",
  "/account.html",
  "/booking.html",
  "/admin.html",
  "/forgot-password.html",
  "/reset-password.html",
];

app.disable("x-powered-by");
// Security headers: the browser only runs scripts and loads files that come from this site.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "blob:"],
        fontSrc: ["'self'", "data:"],
        connectSrc: ["'self'", "https://api.frankfurter.dev", "https://fleetcatalog.disturbingbyte.pt"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        upgradeInsecureRequests: production ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
);
app.use(express.json({ limit: "32kb" }));
app.use((req, res, next) => {
  if (!req.body || Array.isArray(req.body)) req.body = {};
  next();
});

app.use("/uploads", serveImage, express.static(uploadDirectory));
app.use("/api", apiRoutes);
app.use(express.static(buildDirectory));
app.get(pages, (req, res) => {
  res.sendFile(path.join(buildDirectory, "index.html"));
});
app.use(notFound);
app.use(errorHandler);

module.exports = app;
