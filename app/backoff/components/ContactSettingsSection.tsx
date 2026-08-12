"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { ContactContent } from "@/lib/types"

interface ContactSettingsSectionProps {
  contact: ContactContent
  onChange: (contact: ContactContent) => void
  onSave: () => void
  pending: boolean
}

export default function ContactSettingsSection({
  contact,
  onChange,
  onSave,
  pending,
}: ContactSettingsSectionProps) {
  const set =
    (key: keyof ContactContent) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange({ ...contact, [key]: e.target.value })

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
