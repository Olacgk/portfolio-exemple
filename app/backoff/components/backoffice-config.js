export const RESOURCE_CONFIGS = {
  projects: {
    key: "projects",
    label: "Projets",
    addLabel: "un projet",
    titleField: "title",
    defaults: { technologies: [], featured: false },
    fields: [
      { key: "title", label: "Titre", type: "text" },
      {
        key: "slug",
        label: "Slug (URL /projets/…, généré depuis le titre si vide)",
        type: "text",
        placeholder: "auto",
      },
      { key: "description", label: "Description courte (carte projet)", type: "text" },
      { key: "content", label: "Contenu détaillé (page projet)", type: "textarea" },
      {
        key: "technologies",
        label: "Technologies (séparées par des virgules)",
        type: "tags",
        placeholder: "Next.js, React, CSS Modules",
      },
      { key: "imageUrl", label: "Image (URL, optionnel)", type: "text" },
      { key: "repoUrl", label: "Lien code source (optionnel)", type: "text" },
      { key: "demoUrl", label: "Lien démo (optionnel)", type: "text" },
      { key: "featured", label: "Mis en avant", type: "boolean" },
      { key: "startDate", label: "Date de début", type: "date" },
      { key: "endDate", label: "Date de fin", type: "date" },
    ],
  },
  skills: {
    key: "skills",
    label: "Compétences",
    addLabel: "une compétence",
    titleField: "name",
    defaults: {},
    fields: [
      { key: "name", label: "Nom", type: "text" },
      { key: "category", label: "Catégorie", type: "text", placeholder: "Backend, Frontend…" },
      { key: "level", label: "Niveau (1 à 5)", type: "number", min: 1, max: 5 },
      { key: "iconUrl", label: "Icône (URL, optionnel)", type: "text" },
    ],
  },
  experiences: {
    key: "experiences",
    label: "Expériences",
    addLabel: "une expérience",
    titleField: "role",
    defaults: { current: false },
    fields: [
      { key: "company", label: "Entreprise", type: "text" },
      { key: "role", label: "Poste", type: "text" },
      { key: "location", label: "Lieu", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "startDate", label: "Date de début", type: "date" },
      { key: "endDate", label: "Date de fin", type: "date" },
      { key: "current", label: "Poste actuel", type: "boolean" },
    ],
  },
  education: {
    key: "education",
    label: "Formations",
    addLabel: "une formation",
    titleField: "degree",
    defaults: { current: false },
    fields: [
      { key: "school", label: "Établissement", type: "text" },
      { key: "degree", label: "Diplôme", type: "text" },
      { key: "fieldOfStudy", label: "Domaine d'étude", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "startDate", label: "Date de début", type: "date" },
      { key: "endDate", label: "Date de fin", type: "date" },
      { key: "current", label: "En cours", type: "boolean" },
    ],
  },
  testimonials: {
    key: "testimonials",
    label: "Témoignages",
    addLabel: "un témoignage",
    titleField: "authorName",
    defaults: { approved: false },
    fields: [
      { key: "authorName", label: "Nom", type: "text" },
      { key: "authorRole", label: "Fonction", type: "text" },
      { key: "company", label: "Entreprise", type: "text" },
      { key: "content", label: "Témoignage", type: "textarea" },
      { key: "avatarUrl", label: "Avatar (URL, optionnel)", type: "text" },
      { key: "approved", label: "Approuvé (visible publiquement)", type: "boolean" },
    ],
  },
}

export const SECTIONS = [
  { key: "hero", label: "Accueil" },
  { key: "contact", label: "Contact" },
  { key: "cv", label: "Import CV" },
  { key: "messages", label: "Messages" },
  ...Object.values(RESOURCE_CONFIGS).map(({ key, label }) => ({ key, label })),
]

export function toDraft(config, item) {
  const draft = { _key: item.id ?? crypto.randomUUID(), id: item.id }
  for (const field of config.fields) {
    let value = item[field.key]
    if (field.type === "date") value = value ? String(value).slice(0, 10) : ""
    else if (field.type === "tags") value = Array.isArray(value) ? value.join(", ") : (value ?? "")
    else if (field.type === "boolean") value = Boolean(value)
    else value = value ?? ""
    draft[field.key] = value
  }
  return draft
}

export function emptyDraft(config) {
  return toDraft(config, config.defaults ?? {})
}

export function draftToPayload(config, draft) {
  const payload = {}
  for (const field of config.fields) {
    payload[field.key] = draft[field.key]
  }
  return payload
}
