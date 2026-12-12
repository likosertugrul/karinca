import "server-only";

type Mail = { to: string; subject: string; html: string; text: string };

/**
 * E-posta gönderimi (Resend). RESEND_API_KEY yoksa geliştirmede e-posta
 * gönderilmez, içeriği sunucu konsoluna yazılır: bağlantılar oradan açılabilir.
 */
export async function sendEmail(mail: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY tanımlı değil, e-posta gönderilemedi.");
    }
    console.info(`\n✉️  [e-posta, gönderilmedi] → ${mail.to}\n   ${mail.subject}\n${indent(mail.text)}\n`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "Karınca Tattoo <bildirim@karincatattoo.com>",
      to: mail.to,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
  });
  if (!res.ok) {
    throw new Error(`E-posta gönderilemedi (${res.status}): ${await res.text()}`);
  }
}

function indent(s: string) {
  return s
    .split("\n")
    .map((l) => `   ${l}`)
    .join("\n");
}
