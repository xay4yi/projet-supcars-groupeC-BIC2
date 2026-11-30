import { useNotice } from "../../hooks/use-notice.js";
import { useLanguage, useTranslation } from "../../context/language.jsx";
import { useResource } from "../../hooks/use-resource.js";
import { request } from "../../lib/api.js";
import Notice from "../notice.jsx";

const receivedAt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });
const englishReceivedAt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export default function MessagesTable({ version, onChange }) {
  const { language } = useLanguage();
  const t = useTranslation();
  const [notice, showNotice] = useNotice();
  const result = useResource("/api/admin/messages", version, showNotice);
  const messages = result ? result.messages : [];

  async function remove(message) {
    try {
      await request(`/api/admin/messages/${message.id}`, { method: "DELETE" });
      onChange();
    } catch (error) {
      showNotice(error.message, true);
    }
  }

  return (
    <section>
      <h2>{t("Messages reçus", "Received messages")}</h2>
      <Notice notice={notice} />
      <div className="app-table-wrap">
        <table className="app-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Contact</th>
              <th>Message</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((message) => (
              <tr key={message.id}>
                <td>{(language === "en" ? englishReceivedAt : receivedAt).format(new Date(message.created_at))}</td>
                <td>{[message.name, message.phone, message.email].filter(Boolean).join(" - ")}</td>
                <td>{message.message || "-"}</td>
                <td>
                  <button
                    className="app-button app-button-secondary"
                    type="button"
                    onClick={() => remove(message)}
                  >
                    {t("Supprimer", "Delete")}
                  </button>
                </td>
              </tr>
            ))}
            {result && messages.length === 0 && (
              <tr>
                <td colSpan="4">{t("Aucun message.", "No messages.")}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
