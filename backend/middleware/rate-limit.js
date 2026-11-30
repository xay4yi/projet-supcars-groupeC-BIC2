const rateLimit = require("express-rate-limit");

// Limits how many times one visitor can call a route in 15 minutes.
function limiter(limit, message) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: limit,
    message: { error: message },
  });
}

module.exports = { limiter };
