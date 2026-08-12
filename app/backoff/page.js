import { redirect } from "next/navigation"
import { getAuthToken, isAuthenticated } from "@/lib/backoffice-auth"
import { getContent } from "@/lib/content"
import { apiGet, apiResource } from "@/lib/api"
import BackofficeDashboard from "./BackofficeDashboard"

export const metadata = {
  title: "Back-office",
}

const projects = apiResource("/projects")
const skills = apiResource("/skills")
const experiences = apiResource("/experiences")
const education = apiResource("/education")

export default async function BackofficePage() {
  if (!(await isAuthenticated())) {
    redirect("/backoff/login")
  }

  const token = await getAuthToken()
  const content = await getContent()

  let apiData = null
  let apiError = null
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
      projects.list(token, { limit: 100 }),
      skills.list(token, { limit: 100 }),
      experiences.list(token, { limit: 100 }),
      education.list(token, { limit: 100 }),
      apiGet("/testimonials/all?limit=100", token),
      apiGet("/contact?limit=100", token),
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
