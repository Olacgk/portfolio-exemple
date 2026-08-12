"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import {
  createSession,
  destroySession,
  getAuthToken,
  isAuthenticated,
} from "@/lib/backoffice-auth"
import {
  apiDelete,
  apiFormData,
  apiGet,
  apiPatch,
  apiPost,
  apiResource,
  ApiError,
  login,
} from "@/lib/api"
import { saveContent } from "@/lib/content"
import type {
  ContactMessage,
  Cv,
  CvApplyResult,
  Education,
  Experience,
  Project,
  SiteContent,
  Skill,
  Testimonial,
} from "@/lib/types"
import type { ResourceKey } from "./components/backoffice-config"

export type LoginActionState = { error: string | null }

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const email = formData.get("email")?.toString().trim() ?? ""
  const password = formData.get("password")?.toString() ?? ""

  try {
    const session = await login(email, password)
    await createSession(session)
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message }
    }
    return { error: "Impossible de joindre l'API. Vérifiez qu'elle tourne." }
  }

  redirect("/backoff")
}

export async function logoutAction() {
  await destroySession()
  redirect("/backoff/login")
}

export type SaveSiteSettingsResult =
  | { ok: true; content: SiteContent }
  | { ok: false; error: string }

export async function saveSiteSettingsAction(
  content: SiteContent
): Promise<SaveSiteSettingsResult> {
  if (!(await isAuthenticated())) {
    return { ok: false, error: "Session expirée, reconnectez-vous." }
  }

  const clean: SiteContent = {
    hero: {
      greeting: String(content?.hero?.greeting ?? "").trim(),
      name: String(content?.hero?.name ?? "").trim(),
      role: String(content?.hero?.role ?? "").trim(),
      description: String(content?.hero?.description ?? "").trim(),
      primaryCta: String(content?.hero?.primaryCta ?? "").trim(),
      secondaryCta: String(content?.hero?.secondaryCta ?? "").trim(),
    },
    contact: {
      intro: String(content?.contact?.intro ?? "").trim(),
      email: String(content?.contact?.email ?? "").trim(),
      location: String(content?.contact?.location ?? "").trim(),
      responseTime: String(content?.contact?.responseTime ?? "").trim(),
    },
  }

  await saveContent(clean)
  revalidatePath("/", "layout")

  return { ok: true, content: clean }
}

const RESOURCES = {
  projects: apiResource<Project>("/projects"),
  skills: apiResource<Skill>("/skills"),
  experiences: apiResource<Experience>("/experiences"),
  education: apiResource<Education>("/education"),
  testimonials: apiResource<Testimonial>("/testimonials"),
}

const DIACRITICS_PATTERN = /[̀-ͯ]/g

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(DIACRITICS_PATTERN, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

const trim = (v: unknown): unknown =>
  typeof v === "string" ? v.trim() : v
const orUndefined = (v: unknown): string | undefined =>
  v === "" || v === null || v === undefined ? undefined : String(v)

export type ResourceOperation = "create" | "update" | "delete"

function sanitizePayload(
  resourceKey: ResourceKey,
  payload: Record<string, unknown>,
  op: ResourceOperation
): Record<string, unknown> {
  switch (resourceKey) {
    case "projects": {
      const technologies = Array.isArray(payload.technologies)
        ? payload.technologies.map((t) => String(t).trim()).filter(Boolean)
        : String(payload.technologies ?? "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
      const title = String(trim(payload.title) || "")
      return {
        title,
        slug: slugify(String(trim(payload.slug) || "") || title),
        description: String(trim(payload.description) || ""),
        content: orUndefined(trim(payload.content)),
        imageUrl: orUndefined(trim(payload.imageUrl)),
        repoUrl: orUndefined(trim(payload.repoUrl)),
        demoUrl: orUndefined(trim(payload.demoUrl)),
        technologies,
        featured: Boolean(payload.featured),
        startDate: orUndefined(payload.startDate),
        endDate: orUndefined(payload.endDate),
      }
    }
    case "skills":
      return {
        name: String(trim(payload.name) || ""),
        category: String(trim(payload.category) || ""),
        level:
          payload.level === "" || payload.level === undefined || payload.level === null
            ? undefined
            : Number(payload.level),
        iconUrl: orUndefined(trim(payload.iconUrl)),
      }
    case "experiences":
      return {
        company: String(trim(payload.company) || ""),
        role: String(trim(payload.role) || ""),
        description: orUndefined(trim(payload.description)),
        location: orUndefined(trim(payload.location)),
        startDate: payload.startDate || undefined,
        endDate: orUndefined(payload.endDate),
        current: Boolean(payload.current),
      }
    case "education":
      return {
        school: String(trim(payload.school) || ""),
        degree: String(trim(payload.degree) || ""),
        fieldOfStudy: orUndefined(trim(payload.fieldOfStudy)),
        description: orUndefined(trim(payload.description)),
        startDate: payload.startDate || undefined,
        endDate: orUndefined(payload.endDate),
        current: Boolean(payload.current),
      }
    case "testimonials":
      // CreateTestimonialDto ne connaît pas "approved" (les témoignages sont
      // toujours créés non approuvés) : ce champ n'existe que sur l'update,
      // sinon l'API rejette la requête (whitelist stricte).
      return {
        authorName: String(trim(payload.authorName) || ""),
        authorRole: orUndefined(trim(payload.authorRole)),
        company: orUndefined(trim(payload.company)),
        content: String(trim(payload.content) || ""),
        avatarUrl: orUndefined(trim(payload.avatarUrl)),
        ...(op === "update" ? { approved: Boolean(payload.approved) } : {}),
      }
    default:
      return payload
  }
}

export type MutateResourceResult<T = Record<string, unknown>> =
  | { ok: true; item: T | null }
  | { ok: false; error: string; sessionExpired?: boolean }

export async function mutateResourceAction<T>(
  resourceKey: ResourceKey,
  op: ResourceOperation,
  payload: Record<string, unknown>
): Promise<MutateResourceResult<T>> {
  const resource = RESOURCES[resourceKey]
  if (!resource) return { ok: false, error: "Ressource inconnue." }

  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }

  try {
    let item: T | null = null
    if (op === "create") {
      item = await resource.create(sanitizePayload(resourceKey, payload, op), token) as T
    } else if (op === "update") {
      const { id, ...data } = payload
      item = await resource.update(String(id), sanitizePayload(resourceKey, data, op), token) as T
    } else if (op === "delete") {
      await resource.remove(String(payload.id), token)
    } else {
      return { ok: false, error: "Opération inconnue." }
    }

    revalidatePath("/", "layout")
    return { ok: true, item }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
    }
    if (err instanceof ApiError) {
      return { ok: false, error: err.message }
    }
    return { ok: false, error: "Impossible de joindre l'API." }
  }
}

export type ListMessagesResult =
  | { ok: true; items: ContactMessage[] }
  | { ok: false; error: string; sessionExpired?: boolean }

export async function listMessagesAction(): Promise<ListMessagesResult> {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }
  try {
    const { items } = await apiGet<{ items: ContactMessage[] }>("/contact?limit=100", token)
    return { ok: true, items }
  } catch (err) {
    return { ok: false, error: err instanceof ApiError ? err.message : "Erreur réseau." }
  }
}

export type MessageResult =
  | { ok: true; item: ContactMessage }
  | { ok: false; error: string; sessionExpired?: boolean }

export async function markMessageReadAction(id: string): Promise<MessageResult> {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }
  try {
    const item = await apiPatch<ContactMessage>(`/contact/${id}/read`, {}, token)
    return { ok: true, item }
  } catch (err) {
    return { ok: false, error: err instanceof ApiError ? err.message : "Erreur réseau." }
  }
}

export type DeleteMessageResult =
  | { ok: true }
  | { ok: false; error: string; sessionExpired?: boolean }

export async function deleteMessageAction(id: string): Promise<DeleteMessageResult> {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }
  try {
    await apiDelete(`/contact/${id}`, token)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof ApiError ? err.message : "Erreur réseau." }
  }
}

export type CvResult =
  | { ok: true; cv: Cv }
  | { ok: false; error: string; sessionExpired?: boolean }

// Upload d'un CV : l'endpoint POST /cv/upload enregistre le fichier et lance
// l'extraction IA de maniere synchrone. La reponse contient donc deja
// l'extraction, d'ou l'interface de chargement cote UI.
export async function uploadCvAction(formData: FormData): Promise<CvResult> {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }

  const file = formData.get("file")
  if (!file || !(file instanceof File)) {
    return { ok: false, error: "Aucun fichier sélectionné." }
  }

  try {
    const upload = new FormData()
    const bytes = Buffer.from(await file.arrayBuffer())
    upload.append("file", new Blob([bytes], { type: file.type || "application/pdf" }), file.name)
    const cv = await apiFormData<Cv>("/cv/upload", upload, token)
    return { ok: true, cv }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
    }
    if (err instanceof ApiError) {
      return { ok: false, error: err.message }
    }
    return { ok: false, error: "Impossible de joindre l'API." }
  }
}

// Relancer l'extraction IA d'un CV deja importe (utilise en cas d'echec).
export async function extractCvAction(id: string): Promise<CvResult> {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }
  try {
    const cv = await apiPost<Cv>(`/cv/${id}/extract`, {}, token)
    return { ok: true, cv }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
    }
    if (err instanceof ApiError) {
      return { ok: false, error: err.message }
    }
    return { ok: false, error: "Impossible de joindre l'API." }
  }
}

export type ApplyCvResult =
  | { ok: true; result: CvApplyResult }
  | { ok: false; error: string; sessionExpired?: boolean }

// Applique le CV extrait aux sections about / experiences / formations /
// competences (POST /cv/:id/apply).
export async function applyCvAction(id: string): Promise<ApplyCvResult> {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }
  try {
    const result = await apiPost<CvApplyResult>(`/cv/${id}/apply`, {}, token)
    revalidatePath("/", "layout")
    return { ok: true, result }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
    }
    if (err instanceof ApiError) {
      return { ok: false, error: err.message }
    }
    return { ok: false, error: "Impossible de joindre l'API." }
  }
}
