import { GraduationCap } from "lucide-react"
import { apiResource, ApiError } from "@/lib/api"
import type { Education } from "@/lib/types"

export const dynamic = "force-dynamic"

const education = apiResource<Education>("/education")

function formatDate(value?: string): string | null {
  if (!value) return null
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(
    new Date(value)
  )
}

function formatRange(item: Education): string {
  const start = formatDate(item.startDate)
  const end = item.current ? "En cours" : formatDate(item.endDate)
  return [start, end].filter(Boolean).join(" — ")
}

export default async function Formation() {
  let items: Education[] = []
  let apiError: string | null = null

  try {
    items = await education.list(undefined, { limit: 100 })
  } catch (err) {
    apiError = err instanceof ApiError ? err.message : "Impossible de charger la formation. Vérifiez que l'API est accessible."
    console.error("API Error:", err)
  }

  const sorted = [...items].sort(
    (a, b) => new Date(b.startDate ?? "").getTime() - new Date(a.startDate ?? "").getTime()
  )

  return (
    <main className="bg-linear-to-br from-brand/5 via-background to-brand-accent/5 px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="max-w-2xl">
          <p className="font-heading text-sm font-semibold tracking-widest text-brand-text uppercase">
            Parcours
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Formations
          </h1>
          <p className="mt-3 text-muted-foreground">
            Mon parcours académique et mes certifications.
          </p>
        </div>

        {apiError ? (
          <div className="mt-12 rounded-2xl bg-destructive/10 p-8 text-center ring-1 ring-destructive/20">
            <p className="font-semibold text-destructive">Erreur d&apos;API</p>
            <p className="mt-2 text-sm text-muted-foreground">{apiError}</p>
          </div>
        ) : sorted.length === 0 ? (
          <p className="mt-12 rounded-2xl bg-card p-8 text-center text-muted-foreground shadow-sm ring-1 ring-foreground/5">
            Aucune formation renseignée pour le moment.
          </p>
        ) : (
          <ol className="mt-12 flex flex-col gap-8 border-l-2 border-brand/30 pl-8">
            {sorted.map((item) => (
              <li key={item.id} className="relative">
                <span className="absolute top-1.5 -left-[calc(2rem+5px)] flex size-9 items-center justify-center rounded-full bg-brand-accent text-white ring-4 ring-background">
                  <GraduationCap className="size-4.5" aria-hidden="true" />
                </span>

                <p className="text-xs font-medium tracking-wide text-brand-text uppercase">
                  {formatRange(item)}
                </p>
                <h2 className="mt-1 font-heading text-lg font-semibold">
                  {item.degree}
                </h2>
                <p className="text-sm font-medium text-muted-foreground">
                  {item.school}
                  {item.fieldOfStudy ? ` · ${item.fieldOfStudy}` : ""}
                </p>
                {item.description && (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </main>
  )
}
