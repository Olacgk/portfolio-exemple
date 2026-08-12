export const LOADING_STEPS = [
  "Téléversement du fichier PDF…",
  "Extraction du texte du CV…",
  "Analyse par l'IA et structuration…",
  "Vérification des données extraites…",
]

export function formatFileSize(bytes?: number): string {
  if (!bytes && bytes !== 0) return ""
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

export function formatMonth(value?: string): string | null {
  if (!value) return null
  if (/^\d{4}-\d{2}$/.test(value)) {
    const [year, month] = value.split("-").map(Number)
    if (month >= 1 && month <= 12) {
      return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(
        new Date(year, month - 1, 1)
      )
    }
  }
  return String(value)
}
