const nodemailer = require("nodemailer");

function smtpIsConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM);
}

function createTransport() {
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const options = { host: process.env.SMTP_HOST, port: port, secure: secure, requireTLS: !secure };
  if (process.env.SMTP_USER) {
    options.auth = { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD };
  }
  return nodemailer.createTransport(options);
}

// Without SMTP, the content is printed in the server console when DEV_PRINT_EMAIL_LINKS=true (never in production).
async function sendMail(to, subject, text, devValue) {
  if (smtpIsConfigured()) {
    await createTransport().sendMail({
      from: process.env.SMTP_FROM,
      to: to,
      subject: subject,
      text: text,
    });
    return true;
  }
  if (process.env.NODE_ENV === "production") throw new Error("SMTP n'est pas configuré.");
  if (process.env.DEV_PRINT_EMAIL_LINKS === "true") {
    console.log("[dev] E-mail non envoyé (SMTP non configuré). " + devValue);
  } else {
    console.log(
      "[dev] E-mail non envoyé (SMTP non configuré). Mets DEV_PRINT_EMAIL_LINKS=true dans .env pour afficher son contenu ici.",
    );
  }
  return false;
}

function sendPasswordReset(to, name, link, language = "fr") {
  const english = language === "en";
  const text = english
    ? `Hello ${name},\n\nFollow this link to set a new password (valid for 1 hour):\n${link}\n\nIf you did not request this, please ignore this message.`
    : `Bonjour ${name},\n\nCliquez sur le lien ci-dessous pour modifier votre mot de passe (valable 1 heure) :\n${link}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`;
  return sendMail(
    to,
    english ? "Reset your SupCars password" : "Réinitialisation de votre mot de passe SupCars",
    text,
    "Lien de réinitialisation : " + link,
  );
}

function sendEmailVerification(to, name, code, language = "fr") {
  const english = language === "en";
  const text = english
    ? `Hello ${name},\n\nYour SupCars confirmation code is: ${code}\n\nEnter it on the My account page to confirm your email address. It is valid for 15 minutes.\n\nIf you did not request this, please ignore this message.`
    : `Bonjour ${name},\n\nVotre code de confirmation SupCars est : ${code}\n\nSaisissez-le sur la page Mon compte pour confirmer votre adresse e-mail. Il est valable 15 minutes.\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`;
  return sendMail(to, english ? "Your SupCars confirmation code" : "Votre code de confirmation SupCars", text, "Code de confirmation : " + code);
}

module.exports = { sendPasswordReset, sendEmailVerification };
