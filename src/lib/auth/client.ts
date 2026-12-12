"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { Auth } from "./config";

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<Auth>()],
});

/** Better Auth hata kodlarının Türkçe karşılıkları. Bilinmeyen kod genel mesaja düşer. */
const ERRORS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "E-posta ya da şifre hatalı.",
  INVALID_EMAIL: "E-posta adresini kontrol et.",
  INVALID_PASSWORD: "Şifre hatalı.",
  USER_ALREADY_EXISTS: "Bu e-postayla bir hesap var. Giriş yapmayı dene.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Bu e-postayla bir hesap var. Giriş yapmayı dene.",
  PASSWORD_TOO_SHORT: "Şifre en az 8 karakter olmalı.",
  PASSWORD_TOO_LONG: "Şifre en fazla 128 karakter olabilir.",
  INVALID_TOKEN: "Bağlantının süresi dolmuş ya da daha önce kullanılmış. Yeni bağlantı iste.",
  TOKEN_EXPIRED: "Bağlantının süresi dolmuş. Yeni bağlantı iste.",
  EMAIL_NOT_VERIFIED: "Önce e-posta adresini doğrula.",
  EMAIL_ALREADY_VERIFIED: "E-posta adresin zaten doğrulanmış.",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "Bu hesap Google ile açılmış, şifresi yok. Google ile giriş yap.",
  SESSION_EXPIRED: "Güvenlik için tekrar giriş yapman gerekiyor.",
  INVALID_PHONE: "Telefonu 05xx xxx xx xx biçiminde yaz.",
  FAILED_TO_UNLINK_LAST_ACCOUNT: "Tek giriş yöntemini kaldıramazsın.",
};

export function authErrorMessage(error: { code?: string; message?: string; status?: number } | null | undefined) {
  if (!error) return "";
  if (error.status === 429) return "Çok fazla deneme yaptın. Biraz bekleyip tekrar dene.";
  return (error.code && ERRORS[error.code]) || (error.message && ERRORS[error.message]) || "Bir şeyler ters gitti. Tekrar dene.";
}
