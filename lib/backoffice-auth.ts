import { cookies } from "next/headers"
import type { LoginResponse } from "@/lib/api"

const SESSION_COOKIE = "backoffice_session"

export interface Session {
  token: string
  email: string
  name: string
}

// Decode le payload d'un JWT sans verifier la signature : on ne s'en sert
// que pour lire l'expiration cote UI (afficher le dashboard ou rediriger
// vers /backoff/login). L'autorisation reelle est verifiee par l'API a
// chaque appel via le Bearer token — cette fonction n'est jamais utilisee
// pour une decision de securite.
function decodeJwtExp(token: string): number | null {
  try {
    const payload = token.split(".")[1]
    const json = Buffer.from(payload, "base64url").toString("utf-8")
    return (JSON.parse(json) as { exp?: number }).exp ?? null
  } catch {
    return null
  }
}

export async function createSession({
  accessToken,
  email,
  name,
}: LoginResponse) {
  const exp = decodeJwtExp(accessToken)
  const maxAge = exp
    ? Math.max(60, exp - Math.floor(Date.now() / 1000))
    : 60 * 60 * 24

  const store = await cookies()
  store.set(
    SESSION_COOKIE,
    JSON.stringify({ token: accessToken, email, name } satisfies Session),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    }
  )
}

export async function destroySession() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies()
  const raw = store.get(SESSION_COOKIE)?.value
  if (!raw) return null

  let session: Session
  try {
    session = JSON.parse(raw) as Session
  } catch {
    return null
  }

  const exp = decodeJwtExp(session.token)
  if (exp && exp * 1000 <= Date.now()) return null

  return session
}

export async function isAuthenticated(): Promise<boolean> {
  return Boolean(await getSession())
}

export async function getAuthToken(): Promise<string | null> {
  const session = await getSession()
  return session?.token ?? null
}
