import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Database, Info, Shield } from "lucide-react";
import Link from "next/link";

export function GDPRBanner() {
  return (
    <Card className="mb-6 border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
      <CardContent className="p-4">
        <aside
          aria-labelledby="privacy-banner-title"
          className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex min-w-0 items-start gap-3">
            <div className="shrink-0 rounded-full bg-blue-100 p-2 dark:bg-blue-900">
              <Shield
                aria-hidden="true"
                className="h-5 w-5 text-blue-600 dark:text-blue-400"
              />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="privacy-banner-title"
                  className="font-semibold text-blue-900 dark:text-blue-100"
                >
                  Confidentialité et protection des données
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
                  <Info aria-hidden="true" className="h-3 w-3" />
                  Mode démonstration
                </span>
              </div>
              <p className="text-sm leading-relaxed text-blue-800 dark:text-blue-200">
                <strong>Utilisez uniquement des données fictives.</strong> Vos
                saisies peuvent être enregistrées dans Firebase et visibles par
                d’autres visiteurs. N’ajoutez aucune information personnelle ou
                confidentielle, y compris dans les images et les noms de
                fichiers.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-1 text-xs text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              <Database aria-hidden="true" className="h-3 w-3" />
              Stockage partagé
            </span>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-blue-300 text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900"
            >
              <Link href="/privacy-policy">
                En savoir plus
                <span className="sr-only"> sur la protection des données</span>
                <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </aside>
      </CardContent>
    </Card>
  );
}
