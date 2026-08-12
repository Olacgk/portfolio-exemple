"use server"

import { apiPost, ApiError } from "@/lib/api"

export type SubmitContactMessageState =
  | { ok: true }
  | { ok: false; error: string }

interface ContactMessageInput {
  name: string
  email: string
  subject: string
  message: string
}

export async function submitContactMessageAction({
  name,
  email,
  subject,
  message,
}: ContactMessageInput): Promise<SubmitContactMessageState> {
  try {
    await apiPost("/contact", {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim() || undefined,
      message: message.trim(),
    })
    return { ok: true }
  } catch (err) {
    if (err instanceof ApiError) {
      return { ok: false, error: err.message }
    }
    return { ok: false, error: "Impossible d'envoyer le message pour le moment." }
  }
}
