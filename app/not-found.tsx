import Link from "next/link"
import { Home } from "lucide-react"
import NotFoundEyes from "@/components/NotFoundEyes"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    // Pas besoin de min-h ici : body est en flex-col et main en flex-1
    // (voir globals.css), donc main occupe deja toute la hauteur restante
    // sous la nav.
    <main className="flex flex-col items-center justify-center gap-10 bg-linear-to-br from-brand/10 via-background to-brand-accent/10 px-4 py-10 text-center">
      <div>
        <p className="font-heading text-sm font-semibold tracking-widest text-brand-text uppercase">
          Erreur 404
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-balance sm:text-4xl">
          Oups, cette page est introuvable.
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          La page que vous cherchez a peut-être été déplacée ou n&apos;a
          jamais existé.
        </p>
      </div>

      <NotFoundEyes />

      <Link
        href="/"
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-11 gap-2 px-6 bg-brand-accent text-white hover:bg-brand-accent/90"
        )}
      >
        <Home data-icon="inline-start" />
        Retour à l&apos;accueil
      </Link>
    </main>
  )
}
