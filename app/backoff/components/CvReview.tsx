"use client"

import { Briefcase, FileText, GraduationCap, LoaderCircle, RefreshCw, Target, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatMonth } from "./cv-utils"
import type { Cv, CvAbout, CvEducation, CvExperience, CvSkill } from "@/lib/types"

interface CvReviewProps {
  cv: Cv
  applying: boolean
  onApply: () => void
  onRetry: () => void
  onReset: () => void
}

export default function CvReview({
  cv,
  applying,
  onApply,
  onRetry,
  onReset,
}: CvReviewProps) {
  const extraction = cv.extraction
  const about = extraction?.about
  const experiences = extraction?.experiences ?? []
  const education = extraction?.education ?? []
  const skills = extraction?.skills ?? []
  const failed = cv.extractionStatus === "failed"
  const nothingExtracted =
    !about && experiences.length === 0 && education.length === 0 && skills.length === 0

  return (
    <div className="flex flex-col gap-5">
      {failed && (
        <div className="flex flex-col gap-3 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
          <p>
            L&apos;extraction automatique a échoué pour ce CV. Vous pouvez relancer l&apos;analyse
            ou choisir un autre fichier.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={onRetry}
              disabled={applying}
            >
              <RefreshCw aria-hidden="true" />
              Relancer l&apos;analyse
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onReset}
              disabled={applying}
            >
              Choisir un autre fichier
            </Button>
          </div>
        </div>
      )}

      {!failed && nothingExtracted && (
        <p className="rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground ring-1 ring-foreground/10">
          Aucune information exploitable n&apos;a été extraite de ce CV. Essayez un autre fichier.
        </p>
      )}

      {!failed && !nothingExtracted && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ExtractionStat label="Profil" value={about ? "Détecté" : "—"} />
            <ExtractionStat label="Expériences" value={String(experiences.length)} />
            <ExtractionStat label="Formations" value={String(education.length)} />
            <ExtractionStat label="Compétences" value={String(skills.length)} />
          </div>

          {about && <AboutExtractionPreview about={about} />}
          {experiences.length > 0 && (
            <ExtractionList
              title="Expériences"
              icon={Briefcase}
              items={experiences}
              renderItem={(item: CvExperience) => (
                <>
                  <p className="text-sm font-semibold">{item.role}</p>
                  <p className="text-xs text-muted-foreground">
                    {[item.company, item.location].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[
                      formatMonth(item.startDate),
                      item.current ? "En cours" : formatMonth(item.endDate),
                    ]
                      .filter(Boolean)
                      .join(" — ")}
                  </p>
                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                </>
              )}
            />
          )}
          {education.length > 0 && (
            <ExtractionList
              title="Formations"
              icon={GraduationCap}
              items={education}
              renderItem={(item: CvEducation) => (
                <>
                  <p className="text-sm font-semibold">{item.degree}</p>
                  <p className="text-xs text-muted-foreground">
                    {[item.school, item.fieldOfStudy].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[
                      formatMonth(item.startDate),
                      item.current ? "En cours" : formatMonth(item.endDate),
                    ]
                      .filter(Boolean)
                      .join(" — ")}
                  </p>
                </>
              )}
            />
          )}
          {skills.length > 0 && (
            <ExtractionList
              title="Compétences"
              icon={Target}
              items={skills}
              renderItem={(item: CvSkill) => (
                <>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.category ?? "Autre"}</p>
                  {typeof item.level === "number" && (
                    <span className="mt-1 flex gap-1" aria-label={`Niveau ${item.level} sur 5`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <span
                          key={i}
                          className={
                            i < item.level!
                              ? "size-1.5 rounded-full bg-brand-text"
                              : "size-1.5 rounded-full bg-foreground/10"
                          }
                        />
                      ))}
                    </span>
                  )}
                </>
              )}
            />
          )}
        </div>
      )}

      {!failed && (
        <div className="flex flex-col gap-3 border-t pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={onApply}
              disabled={applying || nothingExtracted}
              className="bg-brand-accent text-white hover:bg-brand-accent/90"
            >
              {applying ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Application en cours…
                </>
              ) : (
                <>
                  <FileText aria-hidden="true" />
                  Appliquer au portfolio
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={onReset} disabled={applying}>
              Choisir un autre fichier
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            L&apos;application remplit les sections À propos, Expériences, Formations et
            Compétences. Les éléments déjà présents sont ignorés (aucun doublon créé).
          </p>
        </div>
      )}
    </div>
  )
}

function ExtractionStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/40 px-4 py-3 ring-1 ring-foreground/10">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-sm font-semibold">{value}</p>
    </div>
  )
}

function AboutExtractionPreview({ about }: { about: CvAbout }) {
  const links = [about.githubUrl, about.linkedinUrl, about.websiteUrl].filter(Boolean)
  return (
    <div className="rounded-xl bg-muted/40 p-4 ring-1 ring-foreground/10">
      <p className="text-xs font-semibold tracking-wide text-brand-text uppercase">Profil</p>
      <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
        {(
          [
            ["Nom", about.name],
            ["Titre", about.title],
            ["Email", about.email],
            ["Téléphone", about.phone],
            ["Localisation", about.location],
          ] as [string, string | undefined][]
        )
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="flex flex-col">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        {links.length > 0 && (
          <div className="flex flex-col sm:col-span-2">
            <dt className="text-xs text-muted-foreground">Liens</dt>
            <dd className="flex flex-wrap gap-x-3 gap-y-0.5 break-all text-brand-text">
              {links.map((link) => (
                <span key={link}>{link}</span>
              ))}
            </dd>
          </div>
        )}
      </dl>
      {about.bio && <p className="mt-3 text-sm text-muted-foreground">{about.bio}</p>}
    </div>
  )
}

function ExtractionList<T>({
  title,
  icon: Icon,
  items,
  renderItem,
}: {
  title: string
  icon: LucideIcon
  items: T[]
  renderItem: (item: T) => React.ReactNode
}) {
  return (
    <div className="rounded-xl bg-muted/40 p-4 ring-1 ring-foreground/10">
      <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-brand-text uppercase">
        <Icon className="size-3.5" aria-hidden="true" />
        {title} ({items.length})
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {items.map((item, index) => (
          <li key={index} className="rounded-lg bg-card px-3 py-2.5 ring-1 ring-foreground/5">
            {renderItem(item)}
          </li>
        ))}
      </ul>
    </div>
  )
}
