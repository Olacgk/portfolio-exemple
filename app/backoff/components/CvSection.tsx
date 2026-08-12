"use client"

import { useEffect, useState } from "react"
import { FileUp, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { applyCvAction, extractCvAction, uploadCvAction } from "../actions"
import CvApplySuccess from "./CvApplySuccess"
import CvLoadingOverlay from "./CvLoadingOverlay"
import CvReview from "./CvReview"
import { formatFileSize, LOADING_STEPS } from "./cv-utils"
import type { Cv, CvApplyResult } from "@/lib/types"

type Phase = "idle" | "uploading" | "review" | "applied"

interface CvSectionProps {
  onSessionExpired: () => void
}

export default function CvSection({ onSessionExpired }: CvSectionProps) {
  const [file, setFile] = useState<File | null>(null)
  const [phase, setPhase] = useState<Phase>("idle")
  const [applying, setApplying] = useState(false)
  const [cv, setCv] = useState<Cv | null>(null)
  const [applyResult, setApplyResult] = useState<CvApplyResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loadingStep, setLoadingStep] = useState(0)
  const [reloadCountdown, setReloadCountdown] = useState<number | null>(null)

  useEffect(() => {
    if (phase !== "uploading") return
    const id = setInterval(
      () => setLoadingStep((step) => Math.min(step + 1, LOADING_STEPS.length - 1)),
      900
    )
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase !== "applied" || reloadCountdown === null) return
    if (reloadCountdown <= 0) {
      window.location.reload()
      return
    }
    const id = setTimeout(() => setReloadCountdown((count) => (count !== null ? count - 1 : 0)), 1000)
    return () => clearTimeout(id)
  }, [phase, reloadCountdown])

  const reset = () => {
    setFile(null)
    setCv(null)
    setApplyResult(null)
    setError(null)
    setReloadCountdown(null)
    setPhase("idle")
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null)
    setError(null)
    setCv(null)
    setApplyResult(null)
    setPhase("idle")
  }

  const handleImport = async () => {
    if (!file) {
      setError("Sélectionnez d'abord un fichier PDF.")
      return
    }
    setError(null)
    setLoadingStep(0)
    setPhase("uploading")
    const formData = new FormData()
    formData.append("file", file)
    const result = await uploadCvAction(formData)
    if (!result.ok) {
      if (result.sessionExpired) return onSessionExpired()
      setPhase("idle")
      setError(result.error)
      return
    }
    setCv(result.cv)
    setPhase("review")
  }

  const handleRetryExtraction = async () => {
    if (!cv) return
    setError(null)
    setLoadingStep(0)
    setPhase("uploading")
    const result = await extractCvAction(cv.id)
    if (!result.ok) {
      if (result.sessionExpired) return onSessionExpired()
      setPhase("review")
      setError(result.error)
      return
    }
    setCv(result.cv)
    setPhase("review")
  }

  const handleApply = async () => {
    if (!cv) return
    setError(null)
    setApplying(true)
    const result = await applyCvAction(cv.id)
    setApplying(false)
    if (!result.ok) {
      if (result.sessionExpired) return onSessionExpired()
      setError(result.error)
      return
    }
    setApplyResult(result.result)
    setPhase("applied")
    setReloadCountdown(5)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Importer un CV</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-5">
          {error && (
            <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>
          )}

          {phase === "idle" && (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-muted-foreground">
                Téléversez un CV au format PDF : il sera analysé automatiquement, puis les
                informations extraites pourront pré-remplir les sections À propos, Expériences,
                Formations et Compétences.
              </p>

              <label className="flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 px-6 py-10 text-center transition-colors hover:border-brand-accent/60 hover:bg-muted/50">
                <FileUp className="size-8 text-brand-text" aria-hidden="true" />
                {file ? (
                  <div className="flex flex-col items-center gap-1">
                    <p className="text-sm font-semibold">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)} · PDF
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <p className="text-sm font-semibold">Cliquez pour choisir un CV (PDF)</p>
                    <p className="text-xs text-muted-foreground">Taille maximale : 5 Mo</p>
                  </div>
                )}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              <Button
                type="button"
                onClick={handleImport}
                disabled={!file}
                className="bg-brand-accent text-white hover:bg-brand-accent/90"
              >
                <Upload aria-hidden="true" />
                Importer et analyser
              </Button>
            </div>
          )}

          {phase === "uploading" && <CvLoadingOverlay step={loadingStep} />}

          {(phase === "review" || applying) && cv && (
            <CvReview
              cv={cv}
              applying={applying}
              onApply={handleApply}
              onRetry={handleRetryExtraction}
              onReset={reset}
            />
          )}

          {phase === "applied" && applyResult && (
            <CvApplySuccess
              cv={cv}
              result={applyResult}
              countdown={reloadCountdown}
              onReload={() => window.location.reload()}
              onReset={reset}
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
