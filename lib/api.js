// Client pour l'API portfolio-backend (NestJS). Reservé au serveur : appelé
// uniquement depuis des composants serveur ou des Server Actions, jamais
// depuis le navigateur (pas de NEXT_PUBLIC_, pas de souci de CORS).
const API_URL = process.env.API_URL ?? "http://localhost:3007/api"

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

async function apiFetch(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  })

  const text = await res.text()
  const json = text ? JSON.parse(text) : null

  if (!res.ok) {
    const rawMessage = json?.message
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(" ")
      : (rawMessage ?? res.statusText)
    throw new ApiError(res.status, message)
  }

  // Les reponses de succes sont enveloppees dans { data, timestamp }.
  return json?.data ?? null
}

export function apiGet(path, token) {
  return apiFetch(path, { token })
}

// Requete multipart/form-data (upload de fichier). Ne pas poser de header
// Content-Type : c'est le navigateur / undici qui ajoute le boundary.
export async function apiFormData(path, formData, token) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
    cache: "no-store",
  })

  const text = await res.text()
  const json = text ? JSON.parse(text) : null

  if (!res.ok) {
    const rawMessage = json?.message
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(" ")
      : (rawMessage ?? res.statusText)
    throw new ApiError(res.status, message)
  }

  return json?.data ?? null
}

export function apiPost(path, body, token) {
  return apiFetch(path, { method: "POST", body, token })
}

export function apiPatch(path, body, token) {
  return apiFetch(path, { method: "PATCH", body, token })
}

export function apiDelete(path, token) {
  return apiFetch(path, { method: "DELETE", token })
}

export function login(email, password) {
  return apiPost("/auth/login", { email, password })
}

// Chaque ressource de contenu (projets, competences, experiences,
// formations, temoignages) suit le meme schema CRUD REST : plutot que de
// dupliquer 5 fois le meme cablage, on le genere une fois par ressource.
export function apiResource(basePath) {
  return {
    async list(token, params = {}) {
      const query = new URLSearchParams(
        Object.fromEntries(
          Object.entries(params).filter(([, v]) => v !== undefined)
        )
      ).toString()
      const { items } = await apiGet(
        `${basePath}${query ? `?${query}` : ""}`,
        token
      )
      return items
    },
    get: (id, token) => apiGet(`${basePath}/${id}`, token),
    create: (data, token) => apiPost(basePath, data, token),
    update: (id, data, token) => apiPatch(`${basePath}/${id}`, data, token),
    remove: (id, token) => apiDelete(`${basePath}/${id}`, token),
  }
}
