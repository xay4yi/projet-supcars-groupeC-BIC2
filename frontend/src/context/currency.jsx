import { createContext, useContext, useEffect, useState } from "react";
import { useLanguage } from "./language.jsx";

const currencies = ["EUR", "USD"];
const storageKey = "supcars.displayCurrency";
const rateUrl = "https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD";
const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const { language } = useLanguage();
  const saved = localStorage.getItem(storageKey);
  const [currency, setCurrencyState] = useState(saved === "USD" ? "USD" : "EUR");
  const [usdPerEuro, setUsdPerEuro] = useState(null);

  // The prices are stored in euros: the dollar rate is only downloaded when a visitor asks for dollars.
  useEffect(() => {
    async function loadRate() {
      try {
        const response = await fetch(rateUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        const rate = result.rates?.USD;
        if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
          throw new Error("Taux de change invalide.");
        }
        setUsdPerEuro(rate);
      } catch (error) {
        console.error("Taux de change EUR/USD indisponible.", error);
      }
    }
    if (currency === "USD" && usdPerEuro === null) loadRate();
  }, [currency, usdPerEuro]);

  function setCurrency(newCurrency) {
    localStorage.setItem(storageKey, newCurrency);
    setCurrencyState(newCurrency);
  }

  function money(cents) {
    let amount = cents / 100;
    if (currency === "USD") {
      if (usdPerEuro === null)
        return language === "fr" ? "Conversion USD indisponible" : "USD conversion unavailable";
      amount = amount * usdPerEuro;
    }
    return new Intl.NumberFormat(language === "fr" ? "fr-FR" : "en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  }

  return (
    <CurrencyContext.Provider value={{ currencies, currency, setCurrency, money }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
