/**
 * E-posta şablonları. Sade HTML: e-posta istemcileri modern CSS'i desteklemiyor.
 * Renkler sitenin token'ları, yazı tipi sistem fontu.
 */

export function layout(title: string, body: string, action?: { label: string; url: string }) {
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title></head>
<body style="margin:0;background:#0E0D0B;padding:32px 16px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#D9D3C5">
  <table role="presentation" width="100%" style="max-width:520px;margin:0 auto">
    <tr><td style="padding-bottom:24px;font-size:22px;font-weight:700;letter-spacing:0.02em">Karınca Tattoo</td></tr>
    <tr><td style="background:#D9D3C5;color:#0E0D0B;padding:32px;border-radius:2px">
      <h1 style="margin:0 0 16px;font-size:24px;line-height:1.2">${title}</h1>
      ${body}
      ${
        action
          ? `<p style="margin:28px 0 8px"><a href="${action.url}" style="display:inline-block;background:#0E0D0B;color:#D9D3C5;padding:14px 22px;text-decoration:none;font-weight:700;border-radius:2px">${action.label}</a></p>
      <p style="margin:20px 0 0;font-size:13px;color:#4a4740">Düğme çalışmazsa bu bağlantıyı tarayıcına yapıştır:<br><span style="word-break:break-all">${action.url}</span></p>`
          : ""
      }
    </td></tr>
    <tr><td style="padding-top:20px;font-size:12px;color:#9EA0A3">Bu e-postayı Karınca Tattoo hesabın ya da randevunla ilgili bir işlem yapıldığı için aldın.</td></tr>
  </table>
</body></html>`;
}

export function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

export function verifyEmailMail(name: string, url: string) {
  const first = esc(name.split(" ")[0] ?? name);
  return {
    subject: "E-posta adresini doğrula",
    html: layout(
      "E-postanı doğrula",
      `<p style="margin:0;font-size:16px;line-height:1.5">Selam ${first}, Karınca'ya hoş geldin. Randevu ve sipariş bilgilerini bu adrese göndereceğiz, önce adresin senin olduğunu doğrulayalım.</p>`,
      { label: "E-postamı doğrula", url }
    ),
    text: `Selam ${first}, Karınca'ya hoş geldin.\nE-postanı doğrulamak için bu bağlantıyı aç (1 saat geçerli):\n${url}`,
  };
}

export function resetPasswordMail(name: string, url: string) {
  const first = esc(name.split(" ")[0] ?? name);
  return {
    subject: "Şifreni sıfırla",
    html: layout(
      "Yeni şifre belirle",
      `<p style="margin:0;font-size:16px;line-height:1.5">Selam ${first}, şifreni sıfırlamak istedin. Aşağıdaki düğmeyle yeni şifreni belirleyebilirsin. Bağlantı 1 saat geçerli.</p>
       <p style="margin:12px 0 0;font-size:14px;line-height:1.5;color:#4a4740">Bu isteği sen yapmadıysan e-postayı yok say, şifren değişmez.</p>`,
      { label: "Yeni şifre belirle", url }
    ),
    text: `Selam ${first}, şifreni sıfırlamak için bu bağlantıyı aç (1 saat geçerli):\n${url}\n\nBu isteği sen yapmadıysan yok say.`,
  };
}

/** Randevu e-postalarındaki bilgi tablosu */
export function detailsTable(rows: [string, string | null | undefined][]) {
  const tr = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 16px 8px 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#4a4740;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:8px 0;font-size:16px">${esc(v!)}</td></tr>`
    )
    .join("");
  return `<table role="presentation" style="margin:20px 0 0;border-top:2px solid #0E0D0B;width:100%">${tr}</table>`;
}

export function detailsText(rows: [string, string | null | undefined][]) {
  return rows
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");
}
