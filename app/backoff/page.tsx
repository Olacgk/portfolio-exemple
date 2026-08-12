import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { getAuthToken, isAuthenticated } from "@/lib/backoffice-auth"
import { getContent } from "@/lib/content"
import { apiGet, apiResource } from "@/lib/api"
import type { ContactMessage, Education, Experience, Project, Skill, Testimonial } from "@/lib/types"
import BackofficeDashboard, { type BackofficeDashboardProps } from "./BackofficeDashboard"

export const metadata: Metadata = {
  title: "Back-office",
}

export const dynamic = "force-dynamic"

const projects = apiResource<Project>("/projects")
const skills = apiResource<Skill>("/skills")
const experiences = apiResource<Experience>("/experiences")
const education = apiResource<Education>("/education")

export default async function BackofficePage() {
  if (!(await isAuthenticated())) {
    redirect("/backoff/login")
  }

  const token = await getAuthToken()
  const content = await getContent()

  let apiData: BackofficeDashboardProps["initialApiData"] = null
  let apiError: string | null = null
  try {
    const [
      projectItems,
      skillItems,
      experienceItems,
      educationItems,
      // /testimonials/all (et non /testimonials) pour voir aussi les
      // temoignages non approuves, en attente de moderation.
      testimonialsPage,
      messagesPage,
    ] = await Promise.all([
      projects.list(token ?? undefined, { limit: 100 }),
      skills.list(token ?? undefined, { limit: 100 }),
      experiences.list(token ?? undefined, { limit: 100 }),
      education.list(token ?? undefined, { limit: 100 }),
      apiGet<{ items: Testimonial[] }>("/testimonials/all?limit=100", token ?? undefined),
      apiGet<{ items: ContactMessage[] }>("/contact?limit=100", token ?? undefined),
    ])
    apiData = {
      projects: projectItems,
      skills: skillItems,
      experiences: experienceItems,
      education: educationItems,
      testimonials: testimonialsPage.items,
      messages: messagesPage.items,
    }
  } catch (err) {
    apiError = err instanceof Error ? err.message : "Impossible de joindre l'API."
  }

  return (
    <BackofficeDashboard
      initialContent={content}
      initialApiData={apiData}
      apiError={apiError}
    />
  )
}
