"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { deleteMessageAction, markMessageReadAction } from "../actions"
import type { ContactMessage } from "@/lib/types"

interface MessagesSectionProps {
  messages: ContactMessage[]
  onMessagesChange: (messages: ContactMessage[]) => void
  refreshing: boolean
  onSessionExpired: () => void
}

export default function MessagesSection({
  messages,
  onMessagesChange,
  refreshing,
  onSessionExpired,
}: MessagesSectionProps) {
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleMarkRead = async (id: string) => {
    setError(null)
    setBusyId(id)
    const result = await markMessageReadAction(id)
    setBusyId(null)
    if (!result.ok) {
      if (result.sessionExpired) return onSessionExpired()
      setError(result.error ?? null)
      return
    }
    onMessagesChange(messages.map((m) => (m.id === id ? result.item : m)))
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Supprimer ce message ?")) return
    setError(null)
    setBusyId(id)
    const result = await deleteMessageAction(id)
    setBusyId(null)
    if (!result.ok) {
      if (result.sessionExpired) return onSessionExpired()
      setError(result.error ?? null)
      return
    }
    onMessagesChange(messages.filter((m) => m.id !== id))
  }

  if (messages.length === 0) {
    return (
      <p className="rounded-lg bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
        {refreshing ? "Actualisation..." : "Aucun message reçu pour le moment."}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {refreshing && <p className="text-sm text-muted-foreground">Actualisation...</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {messages.map((m) => (
        <Card key={m.id} className={!m.read ? "ring-2 ring-brand-accent/40" : undefined}>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">{m.subject || "Sans sujet"}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {m.name} · {m.email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!m.read && (
                  <span className="rounded-full bg-brand/15 px-2.5 py-1 text-xs font-medium text-brand-text">
                    Non lu
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {new Date(m.createdAt).toLocaleString("fr-FR")}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.message}</p>
            <div className="mt-4 flex gap-2">
              {!m.read && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyId === m.id}
                  onClick={() => handleMarkRead(m.id)}
                >
                  Marquer comme lu
                </Button>
              )}
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={busyId === m.id}
                onClick={() => handleDelete(m.id)}
              >
                Supprimer
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
