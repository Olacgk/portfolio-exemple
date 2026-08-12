import type { ApiErrorPayload, ApiEnvelope, ListResponse } from "@/lib/types"

// Client pour l'API portfolio-backend (NestJS). Reservé au serveur : appelé
// uniquement depuis des composants serveur ou des Server Actions, jamais
// depuis le navigateur (pas de NEXT_PUBLIC_, pas de souci de CORS).
const API_URL = process.env.API_URL ?? "http://localhost:3007/api"

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

interface ApiFetchOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: unknown
  token?: string
}

async function apiFetch<T = unknown>(
  path: string,
  { method = "GET", body, token }: ApiFetchOptions = {}
): Promise<T> {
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
  const json = text ? (JSON.parse(text) as ApiEnvelope<T> | ApiErrorPayload) : null

  if (!res.ok) {
    const rawMessage = (json as ApiErrorPayload | null)?.message
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(" ")
      : (rawMessage ?? res.statusText)
    throw new ApiError(res.status, message)
  }

  // Les reponses de succes sont enveloppees dans { data, timestamp }.
  return ((json as ApiEnvelope<T> | null)?.data ?? null) as T
}

export function apiGet<T = unknown>(path: string, token?: string): Promise<T> {
  return apiFetch<T>(path, { token })
}

// Requete multipart/form-data (upload de fichier). Ne pas poser de header
// Content-Type : c'est le navigateur / undici qui ajoute le boundary.
export async function apiFormData<T = unknown>(
  path: string,
  formData: FormData,
  token?: string
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
    cache: "no-store",
  })

  const text = await res.text()
  const json = text ? (JSON.parse(text) as ApiEnvelope<T> | ApiErrorPayload) : null

  if (!res.ok) {
    const rawMessage = (json as ApiErrorPayload | null)?.message
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(" ")
      : (rawMessage ?? res.statusText)
    throw new ApiError(res.status, message)
  }

  return ((json as ApiEnvelope<T> | null)?.data ?? null) as T
}

export function apiPost<T = unknown>(
  path: string,
  body?: unknown,
  token?: string
): Promise<T> {
  return apiFetch<T>(path, { method: "POST", body, token })
}

export function apiPatch<T = unknown>(
  path: string,
  body?: unknown,
  token?: string
): Promise<T> {
  return apiFetch<T>(path, { method: "PATCH", body, token })
}

export function apiDelete<T = unknown>(
  path: string,
  token?: string
): Promise<T> {
  return apiFetch<T>(path, { method: "DELETE", token })
}

export interface LoginResponse {
  accessToken: string
  email: string
  name: string
}

export function login(email: string, password: string): Promise<LoginResponse> {
  return apiPost<LoginResponse>("/auth/login", { email, password })
}

// Chaque ressource de contenu (projets, competences, experiences,
// formations, temoignages) suit le meme schema CRUD REST : plutot que de
// dupliquer 5 fois le meme cablage, on le genere une fois par ressource.
export interface ResourceQuery {
  [key: string]: string | number | undefined
}

export function apiResource<T>(basePath: string) {
  return {
    async list(token: string | undefined, params: ResourceQuery = {}) {
      const query = new URLSearchParams(
        Object.entries(params).reduce(
          (acc, [k, v]) => {
            if (v !== undefined) acc[k] = String(v)
            return acc
          },
          {} as Record<string, string>
        )
      ).toString()
      const { items } = await apiGet<ListResponse<T>>(
        `${basePath}${query ? `?${query}` : ""}`,
        token
      )
      return items
    },
    get: (id: string, token?: string) => apiGet<T>(`${basePath}/${id}`, token),
    create: (data: Partial<T>, token?: string) =>
      apiPost<T>(basePath, data, token),
    update: (id: string, data: Partial<T>, token?: string) =>
      apiPatch<T>(`${basePath}/${id}`, data, token),
    remove: (id: string, token?: string) => apiDelete(basePath + "/" + id, token),
  }
}
