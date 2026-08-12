import Link from "next/link"
import { ArrowRight, Code2, Layers, Rocket, Sparkles, type LucideIcon } from "lucide-react"
import { apiResource, ApiError } from "@/lib/api"
import type { Project } from "@/lib/types"

export const dynamic = "force-dynamic"

const projects = apiResource<Project>("/projects")

// L'API ne porte pas de notion d'icône : on en attribue une par rotation
// selon la position, purement décoratif.
const ICONS: LucideIcon[] = [Code2, Rocket, Layers, Sparkles]

export default async function Projects() {
  let items: Project[] = []
  let apiError: string | null = null

  try {
    items = await projects.list(undefined, { limit: 100 })
  } catch (err) {
    apiError = err instanceof ApiError ? err.message : "Impossible de charger les projets. Vérifiez que l'API est accessible."
    console.error("API Error:", err)
  }

  return (
    <main className="bg-linear-to-br from-brand/5 via-background to-brand-accent/5 px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <p className="font-heading text-sm font-semibold tracking-widest text-brand-text uppercase">
            Portfolio
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Mes Projets
          </h1>
          <p className="mt-3 text-muted-foreground">
            Découvrez les projets sur lesquels j&apos;ai travaillé.
          </p>
        </div>

        {apiError ? (
          <div className="mt-12 rounded-2xl bg-destructive/10 p-8 text-center ring-1 ring-destructive/20">
            <p className="font-semibold text-destructive">Erreur d&apos;API</p>
            <p className="mt-2 text-sm text-muted-foreground">{apiError}</p>
          </div>
        ) : items.length === 0 ? (
          <p className="mt-12 rounded-2xl bg-card p-8 text-center text-muted-foreground shadow-sm ring-1 ring-foreground/5">
            Aucun projet publié pour le moment.
          </p>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(({ id, slug, title, description, technologies }, index) => {
              const Icon = ICONS[index % ICONS.length]

              return (
                <Link
                  key={id}
                  href={`/projets/${slug}`}
                  className="group flex flex-col gap-5 rounded-2xl bg-card p-7 shadow-md shadow-foreground/5 ring-1 ring-foreground/5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-brand-accent text-white">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>

                  <div>
                    <h2 className="font-heading text-lg font-semibold">{title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-brand/15 px-3 py-1 text-xs font-medium text-brand-text"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-medium text-brand-text">
                    Voir le projet
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
