"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { HeroContent } from "@/lib/types"

interface HeroSectionProps {
  hero: HeroContent
  onChange: (hero: HeroContent) => void
  onSave: () => void
  pending: boolean
}

export default function HeroSection({ hero, onChange, onSave, pending }: HeroSectionProps) {
  const set =
    (key: keyof HeroContent) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange({ ...hero, [key]: e.target.value })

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
