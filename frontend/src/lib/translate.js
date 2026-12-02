import { translations } from "../data/translations.js";

// The public pages are written in English. This file replaces each text by its French version
// (or puts the English back) directly in the page, including the texts that React adds later.
const frenchTexts = new Map(Object.entries(translations));
const englishTexts = new Map();
for (const [english, french] of frenchTexts) {
  englishTexts.set(french, english);
}

const translatedAttributes = ["aria-label", "placeholder"];
let currentLanguage = "fr";
let observer = null;

export function translateText(text, language) {
  let english = null;
  if (frenchTexts.has(text)) english = text;
  else if (englishTexts.has(text)) english = englishTexts.get(text);
  if (english === null) return text;
  return language === "fr" ? frenchTexts.get(english) : english;
}

export function hasTranslation(text) {
  return frenchTexts.has(text) || englishTexts.has(text);
}

function translateNode(node) {
  const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  if (element && element.closest("[data-no-translate]")) return;
  if (node.nodeType === Node.TEXT_NODE) {
    const value = node.nodeValue;
    const text = value.trim();
    const translated = translateText(text, currentLanguage);
    if (translated !== text) {
      const start = value.indexOf(text);
      node.nodeValue = value.slice(0, start) + translated + value.slice(start + text.length);
    }
  }
  if (node.nodeType === Node.ELEMENT_NODE) {
    for (const name of translatedAttributes) {
      if (node.hasAttribute(name)) {
        node.setAttribute(name, translateText(node.getAttribute(name), currentLanguage));
      }
    }
    for (const child of node.childNodes) {
      translateNode(child);
    }
  }
}

export function translatePage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  translateNode(document.body);
  if (observer === null) {
    observer = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === "characterData") translateNode(change.target);
        for (const node of change.addedNodes) translateNode(node);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
  }
}
