"use client"

import { useActionState } from "react"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { loginAction, type LoginActionState } from "../actions"

const initialState: LoginActionState = { error: null }

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState)

  return (
    <form action={formAction} className="mt-6">
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            autoFocus
            required
            placeholder="admin@portfolio.dev"
            className="h-10"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={!!state?.error}
            aria-describedby={state?.error ? "password-error" : undefined}
            className="h-10"
          />
          <FieldError
            id="password-error"
            errors={state?.error ? [{ message: state.error }] : []}
          />
        </Field>

        <Button
          type="submit"
          disabled={pending}
          className="h-10 w-full bg-brand-accent text-white hover:bg-brand-accent/90"
        >
          {pending ? "Connexion..." : "Se connecter"}
        </Button>
      </FieldGroup>
    </form>
  )
}
