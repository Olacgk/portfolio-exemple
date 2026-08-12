"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import { ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { listMessagesAction, logoutAction, saveSiteSettingsAction } from "./actions"
import ContactSettingsSection from "./components/ContactSettingsSection"
import CvSection from "./components/CvSection"
import HeroSection from "./components/HeroSection"
import MessagesSection from "./components/MessagesSection"
import ResourceSection from "./components/ResourceSection"
import { RESOURCE_CONFIGS, SECTIONS } from "./components/backoffice-config"
import type { ContactContent, ContactMessage, Education, Experience, HeroContent, Project, SiteContent, Skill, Testimonial } from "@/lib/types"

export interface DashboardApiData {
  projects: Project[]
  skills: Skill[]
  experiences: Experience[]
  education: Education[]
  testimonials: Testimonial[]
  messages: ContactMessage[]
}

export interface BackofficeDashboardProps {
  initialContent: SiteContent
  initialApiData: DashboardApiData | null
  apiError: string | null
}

interface SaveStatus {
  type: "success" | "error"
  message: string
}

export default function BackofficeDashboard({
  initialContent,
  initialApiData,
  apiError,
}: BackofficeDashboardProps) {
  const [section, setSection] = useState("hero")
  const [hero, setHero] = useState<HeroContent>(initialContent.hero)
  const [contact, setContact] = useState<ContactContent>(initialContent.contact)
  const [status, setStatus] = useState<SaveStatus | null>(null)
  const [pending, startTransition] = useTransition()
  const [messages, setMessages] = useState<ContactMessage[]>(initialApiData?.messages ?? [])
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

  const handleSectionClick = (key: string) => {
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
            <div className={cn("mt-6", section !== "cv" && "hidden")}>
              <CvSection onSessionExpired={handleSessionExpired} />
            </div>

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
                  items={(initialApiData?.[config.key as keyof DashboardApiData] as unknown as Record<string, unknown>[]) ?? []}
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
