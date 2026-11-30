const cache = new Map();
const cacheLimit = 500;
const concurrencyLimit = 2;
const queueLimit = 100;
let active = 0;
const queue = [];
const translationServiceUrl = (process.env.TRANSLATE_URL || "http://127.0.0.1:5001").replace(
  /\/+$/,
  "",
);

function acquire() {
  if (active < concurrencyLimit) {
    active += 1;
    return Promise.resolve();
  }
  if (queue.length >= queueLimit) return Promise.reject(new Error("Translation queue is full."));
  return new Promise((resolve) => queue.push(resolve));
}

function release() {
  if (queue.length) queue.shift()();
  else active -= 1;
}

async function translateCarText(text, language) {
  const key = JSON.stringify([text, language]);
  if (cache.has(key)) return cache.get(key);

  const translation = (async () => {
    await acquire();
    try {
      const response = await fetch(`${translationServiceUrl}/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: text, source: "auto", target: language, format: "text" }),
        signal: AbortSignal.timeout(60000),
      });
      if (!response.ok) throw new Error(`LibreTranslate HTTP ${response.status}`);
      const result = await response.json();
      if (typeof result.translatedText !== "string" || !result.translatedText.trim()) {
        throw new Error("LibreTranslate returned an invalid response.");
      }
      return result.translatedText;
    } finally {
      release();
    }
  })();
  cache.set(key, translation);
  if (cache.size > cacheLimit) cache.delete(cache.keys().next().value);
  try {
    return await translation;
  } catch (error) {
    if (cache.get(key) === translation) cache.delete(key);
    throw error;
  }
}

module.exports = { translateCarText };
