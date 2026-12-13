import { betterAuth } from "better-auth";
import { siteBase, trustedOrigins } from "@/lib/site-url";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import * as schema from "@/lib/db/schema";
import { isDemo, openAdminActive } from "@/lib/demo";
import { sendEmail } from "@/lib/email";
import { resetPasswordMail, verifyEmailMail } from "@/lib/email/templates";
import { LEGAL_VERSIONS } from "@/lib/legal/versions";
import { normalizeTrPhone } from "@/lib/phone";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- PGlite ve postgres-js drizzle tipleri farklı, adapter ikisini de kabul ediyor
type AnyDb = any;

/** Google girişi yalnızca anahtarlar tanımlıysa açılır. */
export const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

/** Yönetici e-postaları (virgülle ayrılmış). Rol, adres doğrulanınca verilir. */
function isAdminEmail(email: string) {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}

function cleanPhone(value: unknown) {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const phone = normalizeTrPhone(String(value));
  if (!phone) throw new APIError("BAD_REQUEST", { message: "INVALID_PHONE", code: "INVALID_PHONE" });
  return phone;
}

export function buildAuth(db: AnyDb) {
  const grantAdminIfListed = async (user: { id: string; email: string }) => {
    if (isAdminEmail(user.email)) {
      await db.update(schema.users).set({ role: "admin" }).where(eq(schema.users.id, user.id));
    }
  };

  /** GEÇİCİ (demo): panelden kapatılana kadar yeni kayıtlar yönetici olur. Ayar önbelleksiz okunur. */
  const grantAdminIfOpen = async (user: { id: string }) => {
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "features"));
    if (!openAdminActive(row?.value as { openAdminSignup?: boolean } | undefined)) return;
    await db.update(schema.users).set({ role: "admin" }).where(eq(schema.users.id, user.id));
  };

  return betterAuth({
    appName: "Karınca Tattoo",
    baseURL: siteBase(),
    trustedOrigins: trustedOrigins(),
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
      },
    }),
    user: {
      additionalFields: {
        // Rolü kullanıcı gönderemez (input: false). Yönetici panelinden ya da ADMIN_EMAILS ile verilir.
        role: { type: "string", required: false, defaultValue: "customer", input: false },
        phone: { type: "string", required: false, input: true },
      },
      // KVKK: kullanıcı hesabını ve ona bağlı verileri silebilmeli (adres, favori, onay kayıtları cascade)
      deleteUser: { enabled: true },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      // Doğrulanmamış hesapla da giriş yapılabilir. Randevu ve ödeme adımları doğrulanmış e-posta ister (Faz 3-4).
      requireEmailVerification: false,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await sendEmail({ to: user.email, ...resetPasswordMail(user.name, url) });
      },
    },
    emailVerification: {
      // Demo modunda hesaplar doğrulanmış açılır, e-posta gitmez
      sendOnSignUp: !isDemo(),
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendEmail({ to: user.email, ...verifyEmailMail(user.name, url) });
      },
      afterEmailVerification: async (user) => grantAdminIfListed(user),
    },
    socialProviders: googleEnabled
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            prompt: "select_account",
          },
        }
      : {},
    account: {
      // Aynı e-postayla Google'dan gelen kişi mevcut hesaba bağlanır (Google e-postayı doğrulamış olur)
      accountLinking: { enabled: true, trustedProviders: ["google"] },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 gün
      updateAge: 60 * 60 * 24,
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({
            data: { ...user, phone: cleanPhone(user.phone) ?? null, ...(isDemo() ? { emailVerified: true } : {}) },
          }),
          after: async (user, ctx) => {
            // Aydınlatma metni kayıt formunda ve Google düğmesinin yanında gösteriliyor: gösterim kaydı
            await db.insert(schema.consents).values({
              userId: user.id,
              kind: "aydinlatma",
              granted: true,
              textVersion: LEGAL_VERSIONS.aydinlatma,
              source: ctx?.path?.startsWith("/callback") ? "google" : "kayit",
            });
            if (user.emailVerified) await grantAdminIfListed(user);
            await grantAdminIfOpen(user);
          },
        },
        update: {
          before: async (data) => {
            if (!("phone" in data)) return;
            return { data: { ...data, phone: cleanPhone(data.phone) } };
          },
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof buildAuth>;
