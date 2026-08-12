"use client"

import { useState, useTransition } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mutateResourceAction } from "../actions"
import { draftToPayload, emptyDraft, toDraft } from "./backoffice-config"

export default function ResourceSection({ config, items, onSessionExpired }) {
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
