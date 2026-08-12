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

export async function loginAction(_prevState, formData) {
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

export async function saveSiteSettingsAction(content) {
  if (!(await isAuthenticated())) {
    return { ok: false, error: "Session expirée, reconnectez-vous." }
  }

  const clean = {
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
  projects: apiResource("/projects"),
  skills: apiResource("/skills"),
  experiences: apiResource("/experiences"),
  education: apiResource("/education"),
  testimonials: apiResource("/testimonials"),
}

const DIACRITICS_PATTERN = /[̀-ͯ]/g

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(DIACRITICS_PATTERN, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

const trim = (v) => (typeof v === "string" ? v.trim() : v)
const orUndefined = (v) => (v === "" || v === null || v === undefined ? undefined : v)

function sanitizePayload(resourceKey, payload, op) {
  switch (resourceKey) {
    case "projects": {
      const technologies = Array.isArray(payload.technologies)
        ? payload.technologies.map((t) => String(t).trim()).filter(Boolean)
        : String(payload.technologies ?? "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
      const title = trim(payload.title) || ""
      return {
        title,
        slug: slugify(trim(payload.slug) || title),
        description: trim(payload.description) || "",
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
        name: trim(payload.name) || "",
        category: trim(payload.category) || "",
        level:
          payload.level === "" || payload.level === undefined || payload.level === null
            ? undefined
            : Number(payload.level),
        iconUrl: orUndefined(trim(payload.iconUrl)),
      }
    case "experiences":
      return {
        company: trim(payload.company) || "",
        role: trim(payload.role) || "",
        description: orUndefined(trim(payload.description)),
        location: orUndefined(trim(payload.location)),
        startDate: payload.startDate || undefined,
        endDate: orUndefined(payload.endDate),
        current: Boolean(payload.current),
      }
    case "education":
      return {
        school: trim(payload.school) || "",
        degree: trim(payload.degree) || "",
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
        authorName: trim(payload.authorName) || "",
        authorRole: orUndefined(trim(payload.authorRole)),
        company: orUndefined(trim(payload.company)),
        content: trim(payload.content) || "",
        avatarUrl: orUndefined(trim(payload.avatarUrl)),
        ...(op === "update" ? { approved: Boolean(payload.approved) } : {}),
      }
    default:
      return payload
  }
}

export async function mutateResourceAction(resourceKey, op, payload) {
  const resource = RESOURCES[resourceKey]
  if (!resource) return { ok: false, error: "Ressource inconnue." }

  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }

  try {
    let item = null
    if (op === "create") {
      item = await resource.create(sanitizePayload(resourceKey, payload, op), token)
    } else if (op === "update") {
      const { id, ...data } = payload
      item = await resource.update(id, sanitizePayload(resourceKey, data, op), token)
    } else if (op === "delete") {
      await resource.remove(payload.id, token)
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

export async function listMessagesAction() {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }
  try {
    const { items } = await apiGet("/contact?limit=100", token)
    return { ok: true, items }
  } catch (err) {
    return { ok: false, error: err instanceof ApiError ? err.message : "Erreur réseau." }
  }
}

export async function markMessageReadAction(id) {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }
  try {
    const item = await apiPatch(`/contact/${id}/read`, {}, token)
    return { ok: true, item }
  } catch (err) {
    return { ok: false, error: err instanceof ApiError ? err.message : "Erreur réseau." }
  }
}

export async function deleteMessageAction(id) {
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

// Upload d'un CV : l'endpoint POST /cv/upload enregistre le fichier et lance
// l'extraction IA de maniere synchrone. La reponse contient donc deja
// l'extraction, d'ou l'interface de chargement cote UI.
export async function uploadCvAction(formData) {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }

  const file = formData.get("file")
  if (!file) {
    return { ok: false, error: "Aucun fichier sélectionné." }
  }

  try {
    const upload = new FormData()
    const bytes = Buffer.from(await file.arrayBuffer())
    upload.append("file", new Blob([bytes], { type: file.type || "application/pdf" }), file.name)
    const cv = await apiFormData("/cv/upload", upload, token)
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
export async function extractCvAction(id) {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }
  try {
    const cv = await apiPost(`/cv/${id}/extract`, {}, token)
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

// Applique le CV extrait aux sections about / experiences / formations /
// competences (POST /cv/:id/apply).
export async function applyCvAction(id) {
  const token = await getAuthToken()
  if (!token) {
    return { ok: false, error: "Session expirée, reconnectez-vous.", sessionExpired: true }
  }
  try {
    const result = await apiPost(`/cv/${id}/apply`, {}, token)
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
