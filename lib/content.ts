import fs from "node:fs/promises"
import path from "node:path"
import type { SiteContent } from "@/lib/types"

// Reservé au serveur : n'importer ce module que depuis des composants
// serveur ou des Server Actions ("use server"), jamais depuis un composant
// client (fs n'existe pas dans le navigateur).
const CONTENT_PATH = path.join(process.cwd(), "data", "content.json")

export async function getContent(): Promise<SiteContent> {
  const raw = await fs.readFile(CONTENT_PATH, "utf-8")
  return JSON.parse(raw) as SiteContent
}

export async function saveContent(content: SiteContent) {
  await fs.writeFile(CONTENT_PATH, JSON.stringify(content, null, 2) + "\n", "utf-8")
}
