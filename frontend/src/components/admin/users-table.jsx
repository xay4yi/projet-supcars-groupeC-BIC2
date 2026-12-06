import { useState } from "react";
import { useLanguage, useTranslation } from "../../lib/translate.js";
import { useNotice } from "../../hooks/use-notice.js";
import { useResource } from "../../hooks/use-resource.js";
import { request, sendJson } from "../../lib/api.js";
import Notice from "../notice.jsx";

const registeredOn = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });
const englishRegisteredOn = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function accountStatus(user, t) {
	if (user.disabled_at) return t("site.disabled");
	return user.email_verified_at ? t("site.active") : t("site.emailNotConfirmed");
}

function UserRow({ user, own, onChange, showNotice }) {
	const { language } = useLanguage();
	const t = useTranslation();
	const [busy, setBusy] = useState(false);

	async function run(action, message) {
		setBusy(true);
		try {
			await action();
			onChange();
			showNotice(message);
		} catch (error) {
			showNotice(error.message, true);
		} finally {
			setBusy(false);
		}
	}

	const update = (changes, message) => run(() => sendJson("PATCH", `/api/admin/users/${user.id}`, changes), message);

	function remove() {
		const question = t("site.permanentlyDeleteValue1SAccountAndValue2BookingS", { value1: user.name, value2: user.booking_count });
		if (!window.confirm(question)) return;
		run(() => request(`/api/admin/users/${user.id}`, { method: "DELETE" }), t("site.accountDeleted"));
	}

	return (
		<tr>
			<td>
				{user.name}
				<br />
				<small className="app-muted">{[user.email, user.phone].filter(Boolean).join(" - ")}</small>
			</td>
			<td>{(language === "en" ? englishRegisteredOn : registeredOn).format(new Date(user.created_at))}</td>
			<td>{user.booking_count}</td>
			<td>
				<select
					aria-label={t("site.roleOfValue1", { value1: user.name })}
					value={user.role}
					disabled={own || busy}
					onChange={(event) => update({ role: event.target.value }, t("site.roleUpdated"))}>
					<option value="customer">{t("site.customer")}</option>
					<option value="admin">{t("site.administrator")}</option>
				</select>
			</td>
			<td>
				<span className="app-badge">{accountStatus(user, t)}</span>
			</td>
			<td>
				{own ? (
					<small className="app-muted">{t("site.yourAccount")}</small>
				) : (
					<>
						<button
							className="app-button app-button-secondary"
							type="button"
							disabled={busy}
							onClick={() =>
								update(
									{ active: Boolean(user.disabled_at) },
									user.disabled_at ? t("site.accountReactivated") : t("site.accountDisabled")
								)
							}>
							{user.disabled_at ? t("site.reactivate") : t("site.disable")}
						</button>
						<button className="app-button app-button-danger" type="button" disabled={busy} onClick={remove}>
							{t("site.delete")}
						</button>
					</>
				)}
			</td>
		</tr>
	);
}

export default function UsersTable({ version, onChange, currentUserId }) {
	const t = useTranslation();
	const [notice, showNotice] = useNotice();
	const [search, setSearch] = useState("");
	const result = useResource("/api/admin/users", version, showNotice);

	const wanted = search.trim().toLowerCase();
	const allUsers = result ? result.users : [];
	const users = allUsers.filter((user) => `${user.name} ${user.email} ${user.phone || ""}`.toLowerCase().includes(wanted));

	return (
		<section>
			<h2>{t("site.registeredUsers")}</h2>
			<div className="app-form-grid app-admin-filters">
				<div className="app-field">
					<label htmlFor="user-search">{t("site.searchUsers")}</label>
					<input
						id="user-search"
						type="search"
						maxLength="100"
						placeholder={t("site.nameEmailOrPhone")}
						value={search}
						onChange={(event) => setSearch(event.target.value)}
					/>
				</div>
			</div>
			<Notice notice={notice} />
			<div className="app-table-wrap">
				<table className="app-table">
					<thead>
						<tr>
							<th>{t("site.user")}</th>
							<th>{t("site.registered")}</th>
							<th>{t("site.bookings")}</th>
							<th>{t("site.role")}</th>
							<th>{t("site.account")}</th>
							<th>{t("common.actions")}</th>
						</tr>
					</thead>
					<tbody>
						{users.map((user) => (
							<UserRow key={user.id} user={user} own={user.id === currentUserId} onChange={onChange} showNotice={showNotice} />
						))}
						{result && users.length === 0 && (
							<tr>
								<td colSpan="6">{t("site.noUsers")}</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>
		</section>
	);
}
