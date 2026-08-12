"use client"

import { CheckCircle, LoaderCircle, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { LOADING_STEPS } from "./cv-utils"

interface CvLoadingOverlayProps {
  step: number
}

export default function CvLoadingOverlay({ step }: CvLoadingOverlayProps) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-xl bg-muted/40 px-6 py-10 text-center ring-1 ring-foreground/10">
      <div className="relative">
        <LoaderCircle className="size-12 animate-spin text-brand-accent" aria-hidden="true" />
        <Sparkles
          className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 text-brand-text"
          aria-hidden="true"
        />
      </div>
      <div>
        <p className="font-heading text-base font-semibold">Analyse du CV en cours</p>
        <p className="mt-1 text-sm text-muted-foreground">{LOADING_STEPS[step]}</p>
      </div>
      <ol className="flex w-full max-w-sm flex-col gap-2 text-left text-xs text-muted-foreground">
        {LOADING_STEPS.map((label, index) => (
          <li key={label} className="flex items-center gap-2">
            {index < step ? (
              <CheckCircle className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
            ) : index === step ? (
              <LoaderCircle className="size-4 shrink-0 animate-spin text-brand-accent" aria-hidden="true" />
            ) : (
              <span className="size-4 shrink-0 rounded-full border border-foreground/20" />
            )}
            <span className={cn(index === step && "font-medium text-foreground")}>{label}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
