"use client"

import { CheckCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Cv, CvApplyResult } from "@/lib/types"

interface CvApplySuccessProps {
  cv: Cv | null
  result: CvApplyResult
  countdown: number | null
  onReload: () => void
  onReset: () => void
}

export default function CvApplySuccess({
  cv,
  result,
  countdown,
  onReload,
  onReset,
}: CvApplySuccessProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3 rounded-xl bg-emerald-500/10 p-4 ring-1 ring-emerald-500/20">
        <CheckCircle className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden="true" />
        <div className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold">CV « {cv?.fileName ?? ""} » appliqué avec succès</p>
          <ul className="list-inside list-disc text-sm text-muted-foreground">
            <li>
              Profil « À propos » :{" "}
              {result.aboutUpdated ? "mis à jour" : "aucune donnée à enregistrer"}
            </li>
            <li>{result.experiencesCreated} expérience(s) ajoutée(s)</li>
            <li>{result.educationCreated} formation(s) ajoutée(s)</li>
            <li>{result.skillsCreated} compétence(s) ajoutée(s)</li>
          </ul>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        La page va se recharger dans {countdown ?? 0}s pour afficher les sections mises à jour.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          onClick={onReload}
          className="bg-brand-accent text-white hover:bg-brand-accent/90"
        >
          <RefreshCw aria-hidden="true" />
          Recharger maintenant
        </Button>
        <Button type="button" variant="outline" onClick={onReset}>
          Importer un autre CV
        </Button>
      </div>
    </div>
  )
}
