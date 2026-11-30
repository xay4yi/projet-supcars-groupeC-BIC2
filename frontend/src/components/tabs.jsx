
export default function Tabs({ label, tabs, active, onChange }) {
  return (
    <div className="app-tabs" role="tablist" aria-label={label}>
      {tabs.map(([name, text]) => (
        <button
          key={name}
          className="app-tab"
          type="button"
          role="tab"
          aria-selected={active === name}
          onClick={() => onChange(name)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
