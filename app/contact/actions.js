"use server"

import { apiPost, ApiError } from "@/lib/api"

export async function submitContactMessageAction({ name, email, subject, message }) {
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
