"use client"

import { useState, useTransition } from "react"
import { Clock, Mail, MapPin, Send, type LucideIcon } from "lucide-react"
import { submitContactMessageAction } from "./actions"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { ContactContent } from "@/lib/types"

interface ContactFormState {
  name: string
  email: string
  subject: string
  message: string
}

type ContactFormErrors = Partial<Record<keyof ContactFormState, string>>

const initialForm: ContactFormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
}

// FieldError attend des objets { message }, pas des chaînes.
const toError = (message?: string) => (message ? [{ message }] : [])

const Asterisk = () => (
  <span className="text-destructive" aria-hidden="true">
    *
  </span>
)

export default function ContactForm({ contact }: { contact: ContactContent }) {
  const [form, setForm] = useState<ContactFormState>(initialForm)
  const [errors, setErrors] = useState<ContactFormErrors>({})
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle")
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const contactDetails: {
    icon: LucideIcon
    label: string
    value: string
    href?: string
  }[] = [
    {
      icon: Mail,
      label: "Email",
      value: contact.email,
      href: `mailto:${contact.email}`,
    },
    { icon: MapPin, label: "Localisation", value: contact.location },
    { icon: Clock, label: "Délai de réponse", value: contact.responseTime },
  ]

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target
    setForm((prev) => ({ ...prev, [id]: value }))
    if (errors[id as keyof ContactFormState]) {
      setErrors((prev) => ({ ...prev, [id]: undefined }))
    }
  }

  const validate = (): ContactFormErrors => {
    const nextErrors: ContactFormErrors = {}
    if (!form.name.trim()) nextErrors.name = "Le nom est requis."
    if (!form.email.trim()) {
      nextErrors.email = "L'email est requis."
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Adresse email invalide."
    }
    if (!form.message.trim()) nextErrors.message = "Le message est requis."
    return nextErrors
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = document.getElementById(Object.keys(nextErrors)[0])
      firstInvalid?.scrollIntoView({ block: "center", behavior: "smooth" })
      firstInvalid?.focus({ preventScroll: true })
      return
    }

    setServerError(null)
    startTransition(async () => {
      const result = await submitContactMessageAction(form)
      if (result.ok) {
        setForm(initialForm)
        setStatus("sent")
      } else {
        setServerError(result.error)
        setStatus("error")
      }
    })
  }

  return (
    // py sert de gouttiere minimale : items-center gere l'aeration des que la
    // fenetre est assez haute. On ne l'elargit qu'au-dela de 760px de hauteur,
    // sinon la page deborde sur les fenetres courtes (~630px de viewport).
    <main className="flex items-center justify-center bg-linear-to-br from-brand/10 via-background to-brand-accent/10 px-4 py-6 [@media(min-height:760px)]:py-10">
      <div className="mx-auto grid w-full max-w-5xl items-stretch gap-6 lg:grid-cols-5 lg:gap-8">
        {/* Fond uni (et non un degrade brand -> brand-accent) : le ton clair
            de la marque n'offre pas assez de contraste pour le texte blanc
            qui recouvre tout ce panneau. */}
        <section className="relative flex flex-col justify-center gap-10 overflow-hidden rounded-2xl bg-brand-accent p-8 text-white shadow-lg shadow-brand-accent/25 sm:p-10 lg:col-span-2">
          {/* halo décoratif dans la teinte claire de la marque */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-brand/40 blur-2xl"
          />

          <div className="relative">
            <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Contactez-moi
            </h1>
            <div className="mt-4 h-px w-12 bg-white/40" />
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              {contact.intro}
            </p>
          </div>

          <ul className="relative flex flex-col gap-5">
            {contactDetails.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="flex items-center gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs tracking-wide text-white/60 uppercase">
                    {label}
                  </p>
                  {href ? (
                    <a
                      href={href}
                      className="rounded-sm font-medium break-all underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white/70"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="font-medium">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* --ring redefini ici : tous les champs de la carte prennent le focus
            aux couleurs de la marque sans surcharger chaque Input. */}
        <Card className="w-full rounded-2xl shadow-xl shadow-foreground/5 [--card-spacing:--spacing(5)] [--ring:var(--brand-text)] sm:[--card-spacing:--spacing(6)] lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5 text-lg">
              <span className="flex size-8 items-center justify-center rounded-lg bg-brand/15 text-brand-text">
                <Mail className="size-4.5" aria-hidden="true" />
              </span>
              Envoyez-moi un message
            </CardTitle>
            <CardDescription>
              Les champs marqués d&apos;un astérisque (
              <span className="text-destructive">*</span>) sont obligatoires.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} noValidate>
              <FieldGroup className="gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="name">
                      Nom <Asterisk />
                    </FieldLabel>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="John Doe"
                      autoComplete="name"
                      required
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      value={form.name}
                      onChange={handleChange}
                      className="h-10"
                    />
                    <FieldError id="name-error" errors={toError(errors.name)} />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="email">
                      Email <Asterisk />
                    </FieldLabel>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="vous@exemple.com"
                      autoComplete="email"
                      required
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      value={form.email}
                      onChange={handleChange}
                      className="h-10"
                    />
                    <FieldError
                      id="email-error"
                      errors={toError(errors.email)}
                    />
                  </Field>
                </div>

                <Field>
                  <FieldLabel htmlFor="subject">Sujet</FieldLabel>
                  <Input
                    id="subject"
                    name="subject"
                    type="text"
                    placeholder="Proposition de projet"
                    value={form.subject}
                    onChange={handleChange}
                    className="h-10"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="message">
                    Message <Asterisk />
                  </FieldLabel>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Bonjour, je suis intéressé par..."
                    required
                    aria-invalid={!!errors.message}
                    aria-describedby={
                      errors.message ? "message-error" : undefined
                    }
                    value={form.message}
                    onChange={handleChange}
                    className="min-h-24 py-2"
                  />
                  <FieldError
                    id="message-error"
                    errors={toError(errors.message)}
                  />
                </Field>

                <Field className="gap-2">
                  <Button
                    type="submit"
                    size="lg"
                    className="h-11 w-full bg-brand-accent text-white shadow-md shadow-brand-accent/30 transition-all hover:bg-brand-accent/90 hover:shadow-lg hover:shadow-brand-accent/40 focus-visible:ring-brand-accent/40 disabled:shadow-none"
                    disabled={pending}
                  >
                    <Send data-icon="inline-start" />
                    {pending ? "Envoi..." : "Envoyer le message"}
                  </Button>
                  <FieldDescription
                    className={cn(
                      "text-center",
                      status === "sent" && "text-emerald-600 dark:text-emerald-400",
                      status === "error" && "text-destructive"
                    )}
                    aria-live="polite"
                  >
                    {status === "sent" &&
                      "Message envoyé ! Je vous répondrai rapidement."}
                    {status === "error" &&
                      (serverError ?? "Une erreur est survenue, réessayez.")}
                    {status === "idle" &&
                      "Votre message sera transmis directement, sans ouvrir votre client mail."}
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
