import { useLanguage } from "../../context/language.jsx";

export function FleetCount({ catalogue }) {
  return <span>{catalogue ? catalogue.carCount : "-"}</span>;
}

export function Endnote({ catalogue, children }) {
  const { language } = useLanguage();
  let updated = "-";
  if (catalogue && catalogue.updatedAt) {
    const locale = language === "fr" ? "fr-FR" : "en-US";
    updated = new Date(catalogue.updatedAt).toLocaleDateString(locale, { dateStyle: "long" });
  }

  return (
    <aside className="site-endnote">
      <div className="site-endnote__inner">
        {children && <p className="site-endnote__answer">{children}</p>}
        <p className="site-endnote__updated">
          {"Updated: "}
          <time>{updated}</time>
        </p>
      </div>
    </aside>
  );
}
