import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { isAuthenticated } from "@/lib/backoffice-auth"
import LoginForm from "./LoginForm"

export const metadata: Metadata = {
  title: "Connexion — Back-office",
}

export default async function BackofficeLoginPage() {
  if (await isAuthenticated()) {
    redirect("/backoff")
  }

  return (
    <main className="flex items-center justify-center bg-linear-to-br from-brand/10 via-background to-brand-accent/10 px-4 py-16">
      <div className="w-full max-w-sm rounded-2xl bg-card p-8 shadow-xl shadow-foreground/5 ring-1 ring-foreground/5">
        <p className="font-heading text-sm font-semibold tracking-widest text-brand-text uppercase">
          Back-office
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Connexion</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Connectez-vous avec votre compte administrateur pour gérer le
          contenu du site.
        </p>
        <LoginForm />
      </div>
    </main>
  )
}
