import { useEffect, useState } from "react";
import { useFields } from "../../hooks/use-fields.js";
import { sendJson } from "../../lib/api.js";

const emptyMessage = { name: "", phone: "", email: "", message: "" };

export default function ContactForm() {
  const [values, field, setValues] = useFields(emptyMessage);
  const [status, setStatus] = useState("idle");
  const sent = status === "sent";

  useEffect(() => {
    document.documentElement.classList.toggle("site-contact-modal-open", sent);
    return () => document.documentElement.classList.remove("site-contact-modal-open");
  }, [sent]);

  async function submit(event) {
    event.preventDefault();
    setStatus("sending");
    try {
      await sendJson("POST", "/api/public/feedback", values);
      setValues(emptyMessage);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  const close = () => setStatus("idle");

  return (
    <>
      <form className="site-contact__form" aria-label="Contact form" onSubmit={submit}>
        <label className="site-field">
          <span>Full name</span>
          <input type="text" autoComplete="name" required {...field("name")} />
        </label>
        <label className="site-field">
          <span>Phone</span>
          <input type="tel" autoComplete="tel" inputMode="tel" required {...field("phone")} />
        </label>
        <label className="site-field">
          <span>E-mail (optional)</span>
          <input type="email" autoComplete="email" {...field("email")} />
        </label>
        <label className="site-field">
          <span>Message</span>
          <textarea
            rows="4"
            placeholder="Which car are you interested in? Rental date?"
            {...field("message")}
          />
        </label>
        <div className="site-contact__actions">
          <button type="submit" className="site-bouton-principal" disabled={status === "sending"}>
            Send
          </button>
          <p className="site-contact__legal">
            {"By submitting you agree with "}
            <a href="/information.html?doc=confidentialite">personal data processing</a>.
          </p>
        </div>
        {status === "sending" && <p className="site-contact__notice">Sending...</p>}
        {status === "failed" && (
          <p className="site-contact__notice">
            Could not send the message. Please try again or send us an e-mail.
          </p>
        )}
      </form>
      {sent && (
        <div className="site-contact-modal">
          <div className="site-contact-modal__backdrop" onClick={close} />
          <div
            className="site-contact-modal__panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
          >
            <button
              className="site-contact-modal__close"
              type="button"
              aria-label="Close"
              onClick={close}
            >
              &times;
            </button>
            <span className="site-contact-modal__icon" aria-hidden="true">
              <svg viewBox="0 0 64 64" width="64" height="64">
                <circle
                  cx="32"
                  cy="32"
                  r="30"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  opacity="0.5"
                />
                <path
                  d="M18 33 L28 43 L46 22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <h3 id="contact-modal-title">Your message has been sent</h3>
            <p>
              Thank you. We will contact you using the details you provided - usually within one
              hour.
            </p>
            <button type="button" className="site-bouton-principal" onClick={close}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
