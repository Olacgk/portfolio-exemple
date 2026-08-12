"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import { ExternalLink, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import {
  deleteMessageAction,
  listMessagesAction,
  logoutAction,
  markMessageReadAction,
  mutateResourceAction,
  saveSiteSettingsAction,
} from "./actions"

const RESOURCE_CONFIGS = {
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

const SECTIONS = [
  { key: "hero", label: "Accueil" },
  { key: "contact", label: "Contact" },
  { key: "messages", label: "Messages" },
  ...Object.values(RESOURCE_CONFIGS).map(({ key, label }) => ({ key, label })),
]

function toDraft(config, item) {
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

function emptyDraft(config) {
  return toDraft(config, config.defaults ?? {})
}

function draftToPayload(config, draft) {
  const payload = {}
  for (const field of config.fields) {
    payload[field.key] = draft[field.key]
  }
  return payload
}

export default function BackofficeDashboard({ initialContent, initialApiData, apiError }) {
  const [section, setSection] = useState("hero")
  const [hero, setHero] = useState(initialContent.hero)
  const [contact, setContact] = useState(initialContent.contact)
  const [status, setStatus] = useState(null)
  const [pending, startTransition] = useTransition()
  const [messages, setMessages] = useState(initialApiData?.messages ?? [])
  const [messagesRefreshing, setMessagesRefreshing] = useState(false)

  const handleSave = () => {
    setStatus(null)
    startTransition(async () => {
      const result = await saveSiteSettingsAction({ hero, contact })
      if (result.ok) {
        setHero(result.content.hero)
        setContact(result.content.contact)
        setStatus({ type: "success", message: "Enregistré." })
      } else {
        setStatus({ type: "error", message: result.error ?? "Une erreur est survenue." })
      }
    })
  }

  const handleSessionExpired = () => {
    logoutAction()
  }

  const refreshMessages = async () => {
    setMessagesRefreshing(true)
    const result = await listMessagesAction()
    setMessagesRefreshing(false)
    if (result.ok) {
      setMessages(result.items)
    } else if (result.sessionExpired) {
      handleSessionExpired()
    }
  }

  const handleSectionClick = (key) => {
    setSection(key)
    if (key === "messages" && !apiError) {
      refreshMessages()
    }
  }

  return (
    <main className="min-h-dvh bg-muted/30 pb-16">
      <header className="sticky top-0 z-10 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="font-heading text-xs font-semibold tracking-widest text-brand-text uppercase">
              Back-office
            </p>
            <h1 className="text-lg font-semibold">Contenu du site</h1>
          </div>

          <div className="flex items-center gap-3">
            {status && (
              <output
                className={cn(
                  "text-sm",
                  status.type === "success"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-destructive"
                )}
              >
                {status.message}
              </output>
            )}
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              Voir le site
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="ghost">
                Déconnexion
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-8">
        <nav className="flex flex-wrap gap-2">
          {SECTIONS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSectionClick(key)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                section === key
                  ? "bg-brand-accent text-white"
                  : "bg-card text-muted-foreground ring-1 ring-foreground/10 hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className={cn("mt-6", section !== "hero" && "hidden")}>
          <HeroSection hero={hero} onChange={setHero} onSave={handleSave} pending={pending} />
        </div>

        <div className={cn("mt-6", section !== "contact" && "hidden")}>
          <ContactSettingsSection
            contact={contact}
            onChange={setContact}
            onSave={handleSave}
            pending={pending}
          />
        </div>

        {apiError ? (
          <div className={cn("mt-6", section === "hero" || section === "contact" ? "hidden" : "")}>
            <p className="rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
              Impossible de joindre l&apos;API ({apiError}). Les sections
              projets, compétences, expériences, formations, témoignages et
              messages sont indisponibles tant que l&apos;API n&apos;est pas
              accessible.
            </p>
          </div>
        ) : (
          <>
            <div className={cn("mt-6", section !== "messages" && "hidden")}>
              <MessagesSection
                messages={messages}
                onMessagesChange={setMessages}
                refreshing={messagesRefreshing}
                onSessionExpired={handleSessionExpired}
              />
            </div>

            {Object.values(RESOURCE_CONFIGS).map((config) => (
              <div key={config.key} className={cn("mt-6", section !== config.key && "hidden")}>
                <ResourceSection
                  config={config}
                  items={initialApiData[config.key]}
                  onSessionExpired={handleSessionExpired}
                />
              </div>
            ))}
          </>
        )}
      </div>
    </main>
  )
}

function HeroSection({ hero, onChange, onSave, pending }) {
  const set = (key) => (e) => onChange({ ...hero, [key]: e.target.value })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Page d&apos;accueil</CardTitle>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="hero-greeting">Formule d&apos;intro</FieldLabel>
              <Input
                id="hero-greeting"
                value={hero.greeting}
                onChange={set("greeting")}
                placeholder="Bonjour, je suis"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="hero-name">Nom mis en avant</FieldLabel>
              <Input id="hero-name" value={hero.name} onChange={set("name")} />
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="hero-role">Titre / rôle</FieldLabel>
            <Input
              id="hero-role"
              value={hero.role}
              onChange={set("role")}
              placeholder="Développeur Web Full-Stack"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="hero-description">Description</FieldLabel>
            <Textarea
              id="hero-description"
              value={hero.description}
              onChange={set("description")}
              className="min-h-20"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="hero-primary-cta">
                Bouton principal (renvoie vers /projets)
              </FieldLabel>
              <Input
                id="hero-primary-cta"
                value={hero.primaryCta}
                onChange={set("primaryCta")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="hero-secondary-cta">
                Bouton secondaire (renvoie vers le contact)
              </FieldLabel>
              <Input
                id="hero-secondary-cta"
                value={hero.secondaryCta}
                onChange={set("secondaryCta")}
              />
            </Field>
          </div>

          <Button
            type="button"
            onClick={onSave}
            disabled={pending}
            className="w-full bg-brand-accent text-white hover:bg-brand-accent/90 sm:w-auto"
          >
            {pending ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}

function ContactSettingsSection({ contact, onChange, onSave, pending }) {
  const set = (key) => (e) => onChange({ ...contact, [key]: e.target.value })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Page de contact</CardTitle>
      </CardHeader>
      <CardContent>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="contact-intro">Texte d&apos;introduction</FieldLabel>
            <Textarea
              id="contact-intro"
              value={contact.intro}
              onChange={set("intro")}
              className="min-h-20"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="contact-email">
                Email affiché (contact visiteur)
              </FieldLabel>
              <Input
                id="contact-email"
                type="email"
                value={contact.email}
                onChange={set("email")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="contact-location">Localisation</FieldLabel>
              <Input
                id="contact-location"
                value={contact.location}
                onChange={set("location")}
              />
            </Field>
          </div>

          <Field>
            <FieldLabel htmlFor="contact-response-time">Délai de réponse</FieldLabel>
            <Input
              id="contact-response-time"
              value={contact.responseTime}
              onChange={set("responseTime")}
            />
          </Field>

          <Button
            type="button"
            onClick={onSave}
            disabled={pending}
            className="w-full bg-brand-accent text-white hover:bg-brand-accent/90 sm:w-auto"
          >
            {pending ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}

function FieldInput({ field, value, onChange, id, placeholder }) {
  if (field.type === "textarea") {
    return (
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(field.key, e.target.value)}
        className="min-h-20"
      />
    )
  }
  if (field.type === "number") {
    return (
      <Input
        id={id}
        type="number"
        min={field.min}
        max={field.max}
        value={value}
        onChange={(e) => onChange(field.key, e.target.value)}
        className="h-10"
      />
    )
  }
  if (field.type === "date") {
    return (
      <Input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange(field.key, e.target.value)}
        className="h-10"
      />
    )
  }
  if (field.type === "boolean") {
    return (
      <label htmlFor={id} className="flex items-center gap-2 text-sm">
        <input
          id={id}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(field.key, e.target.checked)}
          className="accent-brand-accent size-4 rounded border-input"
        />
        {field.label}
      </label>
    )
  }
  return (
    <Input
      id={id}
      type="text"
      value={value}
      onChange={(e) => onChange(field.key, e.target.value)}
      placeholder={placeholder}
      className="h-10"
    />
  )
}

function ResourceSection({ config, items, onSessionExpired }) {
  const [drafts, setDrafts] = useState(() => items.map((item) => toDraft(config, item)))

  const addDraft = () => setDrafts((prev) => [...prev, emptyDraft(config)])
  const handleSaved = (index, savedDraft) =>
    setDrafts((prev) => prev.map((d, i) => (i === index ? savedDraft : d)))
  const handleRemoved = (index) => setDrafts((prev) => prev.filter((_, i) => i !== index))

  return (
    <div className="flex flex-col gap-5">
      {drafts.map((draft, index) => (
        <ResourceCard
          key={draft._key}
          config={config}
          draft={draft}
          isNew={!draft.id}
          onSaved={(saved) => handleSaved(index, saved)}
          onRemoved={() => handleRemoved(index)}
          onSessionExpired={onSessionExpired}
        />
      ))}

      {drafts.length === 0 && (
        <p className="rounded-lg bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
          Aucun élément pour le moment.
        </p>
      )}

      <Button
        type="button"
        variant="outline"
        onClick={addDraft}
        className="w-full gap-1.5 border-dashed"
      >
        <Plus className="size-4" aria-hidden="true" />
        Ajouter {config.addLabel}
      </Button>
    </div>
  )
}

function ResourceCard({ config, draft, isNew, onSaved, onRemoved, onSessionExpired }) {
  const [local, setLocal] = useState(draft)
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState(null)

  const setField = (key, value) => setLocal((prev) => ({ ...prev, [key]: value }))

  const handleSave = () => {
    setError(null)
    startTransition(async () => {
      const payload = draftToPayload(config, local)
      const result = await mutateResourceAction(
        config.key,
        isNew ? "create" : "update",
        isNew ? payload : { id: local.id, ...payload }
      )
      if (!result.ok) {
        if (result.sessionExpired) return onSessionExpired()
        setError(result.error)
        return
      }
      onSaved(toDraft(config, result.item))
    })
  }

  const handleRemove = () => {
    if (!local.id) {
      onRemoved()
      return
    }
    if (!window.confirm("Supprimer cet élément ?")) return
    setError(null)
    startTransition(async () => {
      const result = await mutateResourceAction(config.key, "delete", { id: local.id })
      if (!result.ok) {
        if (result.sessionExpired) return onSessionExpired()
        setError(result.error)
        return
      }
      onRemoved()
    })
  }

  const title = local[config.titleField] || (isNew ? `Nouveau : ${config.addLabel}` : config.label)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>{title}</CardTitle>
          <Button
            type="button"
            variant="destructive"
            size="icon-sm"
            onClick={handleRemove}
            disabled={pending}
            aria-label="Supprimer"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {config.fields.map((field) => {
            const id = `${local._key}-${field.key}`
            if (field.type === "boolean") {
              return (
                <div key={field.key} className="sm:col-span-2">
                  <FieldInput field={field} value={local[field.key]} onChange={setField} id={id} />
                </div>
              )
            }
            return (
              <div key={field.key} className={field.type === "textarea" ? "sm:col-span-2" : undefined}>
                <Field>
                  <FieldLabel htmlFor={id}>{field.label}</FieldLabel>
                  <FieldInput
                    field={field}
                    value={local[field.key]}
                    onChange={setField}
                    id={id}
                    placeholder={field.placeholder}
                  />
                </Field>
              </div>
            )
          })}
        </div>

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

        <Button
          type="button"
          onClick={handleSave}
          disabled={pending}
          className="mt-4 bg-brand-accent text-white hover:bg-brand-accent/90"
        >
          {pending ? "Enregistrement..." : isNew ? "Créer" : "Enregistrer"}
        </Button>
      </CardContent>
    </Card>
  )
}

function MessagesSection({ messages, onMessagesChange, refreshing, onSessionExpired }) {
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState(null)

  const handleMarkRead = async (id) => {
    setError(null)
    setBusyId(id)
    const result = await markMessageReadAction(id)
    setBusyId(null)
    if (!result.ok) {
      if (result.sessionExpired) return onSessionExpired()
      setError(result.error)
      return
    }
    onMessagesChange(messages.map((m) => (m.id === id ? result.item : m)))
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce message ?")) return
    setError(null)
    setBusyId(id)
    const result = await deleteMessageAction(id)
    setBusyId(null)
    if (!result.ok) {
      if (result.sessionExpired) return onSessionExpired()
      setError(result.error)
      return
    }
    onMessagesChange(messages.filter((m) => m.id !== id))
  }

  if (messages.length === 0) {
    return (
      <p className="rounded-lg bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
        {refreshing ? "Actualisation..." : "Aucun message reçu pour le moment."}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {refreshing && <p className="text-sm text-muted-foreground">Actualisation...</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {messages.map((m) => (
        <Card key={m.id} className={!m.read ? "ring-2 ring-brand-accent/40" : undefined}>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">{m.subject || "Sans sujet"}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {m.name} · {m.email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!m.read && (
                  <span className="rounded-full bg-brand/15 px-2.5 py-1 text-xs font-medium text-brand-text">
                    Non lu
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {new Date(m.createdAt).toLocaleString("fr-FR")}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.message}</p>
            <div className="mt-4 flex gap-2">
              {!m.read && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyId === m.id}
                  onClick={() => handleMarkRead(m.id)}
                >
                  Marquer comme lu
                </Button>
              )}
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={busyId === m.id}
                onClick={() => handleDelete(m.id)}
              >
                Supprimer
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
