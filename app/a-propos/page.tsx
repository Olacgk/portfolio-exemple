import { Briefcase, Quote } from "lucide-react"
import { apiResource, ApiError } from "@/lib/api"
import type { Experience, Skill, Testimonial } from "@/lib/types"

export const dynamic = "force-dynamic"

const skills = apiResource<Skill>("/skills")
const experiences = apiResource<Experience>("/experiences")
const testimonials = apiResource<Testimonial>("/testimonials")

function formatDate(value?: string): string | null {
  if (!value) return null
  return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(
    new Date(value)
  )
}

function formatRange(item: Experience): string {
  const start = formatDate(item.startDate)
  const end = item.current ? "En cours" : formatDate(item.endDate)
  return [start, end].filter(Boolean).join(" — ")
}

function groupByCategory(items: Skill[]): [string, Skill[]][] {
  const groups = new Map<string, Skill[]>()
  for (const skill of items) {
    const list = groups.get(skill.category) ?? []
    list.push(skill)
    groups.set(skill.category, list)
  }
  return [...groups.entries()]
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export default async function AProposPage() {
  let skillItems: Skill[] = []
  let experienceItems: Experience[] = []
  let testimonialItems: Testimonial[] = []
  let apiError: string | null = null

  try {
    [skillItems, experienceItems, testimonialItems] = await Promise.all([
      skills.list(undefined, { limit: 100 }),
      experiences.list(undefined, { limit: 100 }),
      testimonials.list(undefined, { limit: 100 }),
    ])
  } catch (err) {
    apiError = err instanceof ApiError ? err.message : "Impossible de charger les données. Vérifiez que l'API est accessible."
    console.error("API Error:", err)
  }

  // Si erreur, afficher le message
  if (apiError) {
    return (
      <main className="bg-linear-to-br from-brand/5 via-background to-brand-accent/5 px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="max-w-2xl">
            <p className="font-heading text-sm font-semibold tracking-widest text-brand-text uppercase">
              À propos
            </p>
            <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              À propos de moi
            </h1>
          </div>
          <div className="mt-12 rounded-2xl bg-destructive/10 p-8 text-center ring-1 ring-destructive/20">
            <p className="font-semibold text-destructive">Erreur d&apos;API</p>
            <p className="mt-2 text-sm text-muted-foreground">{apiError}</p>
          </div>
        </div>
      </main>
    )
  }

  const skillGroups = groupByCategory(skillItems)
  const sortedExperiences = [...experienceItems].sort(
    (a, b) => new Date(b.startDate ?? "").getTime() - new Date(a.startDate ?? "").getTime()
  )

  return (
    <main className="bg-linear-to-br from-brand/5 via-background to-brand-accent/5 px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <div className="max-w-2xl">
          <p className="font-heading text-sm font-semibold tracking-widest text-brand-text uppercase">
            À propos
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Compétences, parcours et retours
          </h1>
        </div>

        {/* Compétences */}
        <section className="mt-14">
          <h2 className="font-heading text-xl font-semibold">Compétences</h2>
          {skillGroups.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Aucune compétence renseignée pour le moment.
            </p>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {skillGroups.map(([category, items]) => (
                <div
                  key={category}
                  className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-foreground/5"
                >
                  <h3 className="text-sm font-semibold tracking-wide text-brand-text uppercase">
                    {category}
                  </h3>
                  <ul className="mt-4 flex flex-col gap-3">
                    {items.map((skill) => (
                      <li key={skill.id} className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium">{skill.name}</span>
                        {typeof skill.level === "number" && (
                          <span className="flex gap-1" aria-label={`Niveau ${skill.level} sur 5`}>
                            {Array.from({ length: 5 }, (_, i) => (
                              <span
                                key={i}
                                className={
                                  i < skill.level!
                                    ? "size-2 rounded-full bg-brand-text"
                                    : "size-2 rounded-full bg-foreground/10"
                                }
                              />
                            ))}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Expériences */}
        <section className="mt-14">
          <h2 className="font-heading text-xl font-semibold">Expériences</h2>
          {sortedExperiences.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Aucune expérience renseignée pour le moment.
            </p>
          ) : (
            <ol className="mt-6 flex flex-col gap-8 border-l-2 border-brand/30 pl-8">
              {sortedExperiences.map((item) => (
                <li key={item.id} className="relative">
                  <span className="absolute top-1.5 -left-[calc(2rem+5px)] flex size-9 items-center justify-center rounded-full bg-brand-accent text-white ring-4 ring-background">
                    <Briefcase className="size-4.5" aria-hidden="true" />
                  </span>

                  <p className="text-xs font-medium tracking-wide text-brand-text uppercase">
                    {formatRange(item)}
                  </p>
                  <h3 className="mt-1 font-heading text-lg font-semibold">{item.role}</h3>
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.company}
                    {item.location ? ` · ${item.location}` : ""}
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
        </section>

        {/* Témoignages */}
        <section className="mt-14">
          <h2 className="font-heading text-xl font-semibold">Témoignages</h2>
          {testimonialItems.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Aucun témoignage publié pour le moment.
            </p>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {testimonialItems.map((testimonial) => (
                <figure
                  key={testimonial.id}
                  className="flex flex-col gap-4 rounded-2xl bg-card p-6 shadow-sm ring-1 ring-foreground/5"
                >
                  <Quote className="size-6 text-brand-text" aria-hidden="true" />
                  <blockquote className="text-sm leading-relaxed text-foreground">
                    {testimonial.content}
                  </blockquote>
                  <figcaption className="mt-auto flex items-center gap-3">
                    {testimonial.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={testimonial.avatarUrl}
                        alt=""
                        className="size-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/20 text-sm font-semibold text-brand-text">
                        {initials(testimonial.authorName)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{testimonial.authorName}</p>
                      {(testimonial.authorRole || testimonial.company) && (
                        <p className="truncate text-xs text-muted-foreground">
                          {[testimonial.authorRole, testimonial.company]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
