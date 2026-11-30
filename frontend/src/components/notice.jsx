
export default function Notice({ notice }) {
  return (
    <p className="app-message" role="status" aria-live="polite" data-error={String(notice.error)}>
      {notice.text}
    </p>
  );
}
