import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Database,
  Eye,
  FileText,
  Globe,
  Info,
  Lock,
  Mail,
  Monitor,
  Shield,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Politique de confidentialité | PO-UX-UI-DATA",
  description:
    "Comprendre quelles données la démonstration enregistre, qui peut y accéder et comment demander leur modification ou leur suppression.",
  robots: "index, follow",
};

const linkStyle =
  "font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100";

const sections = [
  {
    id: "overview",
    title: "Utiliser la démonstration",
    icon: Eye,
    content: (
      <>
        <p>
          Florence Martin, responsable du traitement, présente dans ce portfolio
          les étapes d’un projet produit, de la recherche utilisateur au suivi
          des sprints. Vous pouvez explorer les écrans sans fournir votre nom ni
          votre adresse e-mail.
        </p>
        <p>
          La création de contenu est facultative. Pour essayer un formulaire,
          inventez par exemple un nom de persona, une entreprise et un scénario.
          Si vous laissez un champ obligatoire vide, vous ne pourrez pas
          enregistrer la fiche concernée.
        </p>
      </>
    ),
  },
  {
    id: "data-collection",
    title: "Données enregistrées",
    icon: Database,
    content: (
      <>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-950 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-100">
            <h3 className="mb-2 font-semibold">Contenus saisis</h3>
            <p>
              Les personas, questionnaires, scénarios, user stories, tâches,
              sprints et indicateurs peuvent contenir du texte libre, des noms
              et des dates. L’application ne rend pas ces contenus anonymes
              automatiquement.
            </p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
            <h3 className="mb-2 font-semibold">Images et noms de fichiers</h3>
            <p>
              Un wireframe importé peut être accessible par son adresse
              publique. Son nom d’origine peut apparaître dans cette adresse.
              Avant l’envoi, masquez les informations identifiantes et renommez
              le fichier.
            </p>
          </div>
        </div>
        <p>
          Lors de votre visite, les prestataires techniques peuvent traiter
          l’adresse IP, la date et l’heure de connexion, la page demandée et les
          erreurs rencontrées pour servir les pages et diagnostiquer les
          incidents.
        </p>
      </>
    ),
  },
  {
    id: "data-usage",
    title: "Finalités et base légale",
    icon: FileText,
    content: (
      <>
        <p>
          Les contenus enregistrés permettent de retrouver les exemples d’une
          visite à l’autre, de suivre les tâches et d’afficher les indicateurs
          du projet. Les informations techniques servent au fonctionnement et à
          la sécurité du site.
        </p>
        <p>
          Pour les données personnelles nécessaires au fonctionnement et à la
          protection de cette démonstration, Florence Martin s’appuie sur son
          intérêt légitime à présenter son travail et à maintenir le site
          disponible, dans le respect de vos droits et libertés (article 6,
          paragraphe 1, point f du RGPD).
        </p>
        <div className="rounded-lg border bg-muted p-4">
          <h3 className="mb-1 font-semibold">Analyse des user stories</h3>
          <p>
            Si vous demandez une analyse, le texte est transmis au serveur de
            l’application. La fonctionnalité IA renvoie actuellement un exemple
            prédéfini. Aucun modèle d’IA externe ne reçoit votre texte pour
            cette analyse.
          </p>
        </div>
      </>
    ),
  },
  {
    id: "hosting",
    title: "Hébergement et accès aux données",
    icon: Globe,
    content: (
      <>
        <p>
          Cet espace est partagé. Florence Martin et les autres visiteurs
          peuvent voir les contenus mis à disposition dans les écrans de la
          démonstration. Certains contenus peuvent aussi être modifiés par
          d’autres personnes.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Google Firebase</strong> héberge dans Cloud Firestore les
            fiches du projet, la configuration des grilles et les informations
            associées aux images, dont leur nom et leur emplacement.
          </li>
          <li>
            <strong>Vercel</strong> héberge la version en ligne et traite les
            requêtes adressées au site. Lorsqu’un import aboutit, l’application
            écrit l’image dans le dossier public du serveur.
          </li>
        </ul>
        <p>
          Selon les services et les régions utilisés, des données peuvent être
          traitées hors de l’Espace économique européen. Les conditions de{" "}
          <a
            className={linkStyle}
            href="https://firebase.google.com/terms/data-processing-terms"
          >
            Google Firebase
          </a>{" "}
          et de{" "}
          <a className={linkStyle} href="https://vercel.com/legal/dpa">
            Vercel
          </a>{" "}
          décrivent les garanties prévues pour ces transferts, notamment les
          clauses contractuelles types lorsqu’elles s’appliquent.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "Durées de conservation",
    icon: Clock,
    content: (
      <ul className="list-disc space-y-3 pl-5">
        <li>
          <strong>Fiches et métadonnées.</strong> Les contenus enregistrés dans
          Firestore restent disponibles jusqu’à leur suppression. L’application
          ne prévoit pas d’effacement automatique à la fin de votre visite ni à
          la clôture d’un sprint.
        </li>
        <li>
          <strong>Images.</strong> Un fichier peut rester accessible jusqu’à sa
          suppression ou disparaître lors d’un redéploiement du serveur.
          Conservez une copie de vos maquettes.
        </li>
        <li>
          <strong>Journaux techniques.</strong> Leur durée de conservation
          dépend du service utilisé et de sa configuration. Pour connaître la
          durée applicable à une demande précise,{" "}
          <a href="#contact" className={linkStyle}>
            contactez Florence Martin
          </a>
          .
        </li>
      </ul>
    ),
  },
  {
    id: "cookies",
    title: "Cookies et stockage local",
    icon: Monitor,
    content: (
      <>
        <p>
          Le choix du thème et le niveau d’avancement des wireframes sont
          enregistrés dans le stockage local du navigateur. Ces réglages
          persistent entre deux visites, sans nécessiter de cookie. Ils ne
          servent pas au ciblage publicitaire.
        </p>
        <p>
          Vous pouvez les supprimer dans les paramètres de votre navigateur en
          effaçant les données de ce site, y compris le stockage local. Cette
          action réinitialise vos préférences sans effacer les fiches ni les
          images déjà envoyées au serveur.
        </p>
      </>
    ),
  },
  {
    id: "data-security",
    title: "Précautions et sécurité",
    icon: Lock,
    content: (
      <>
        <p>
          Gardez les coordonnées réelles, mots de passe, clés d’accès et
          documents internes hors de la démonstration. Vérifiez aussi les
          captures d’écran, en particulier les noms, photos et notifications
          visibles en arrière-plan.
        </p>
        <p>
          Si vous publiez une information personnelle par erreur, supprimez le
          contenu concerné si cette option est disponible. Vous pouvez aussi{" "}
          <a href="#contact" className={linkStyle}>
            demander son retrait
          </a>{" "}
          sans recopier l’information dans un espace public.
        </p>
      </>
    ),
  },
  {
    id: "user-rights",
    title: "Vos droits et recours",
    icon: Users,
    content: (
      <>
        <p>
          Si des données vous concernent, vous pouvez demander à y accéder, à
          les rectifier, à les effacer ou à limiter leur traitement, dans les
          conditions prévues par le RGPD.
        </p>
        <p id="gdpr-compliance" className="scroll-mt-6">
          <strong>Droit d’opposition.</strong> Pour des raisons liées à votre
          situation particulière, vous pouvez vous opposer à un traitement fondé
          sur l’intérêt légitime. Adressez votre demande à{" "}
          <a href="#contact" className={linkStyle}>
            Florence Martin
          </a>
          .
        </p>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez{" "}
          <a className={linkStyle} href="https://www.cnil.fr/fr/plaintes">
            déposer une réclamation auprès de la CNIL
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contacter la responsable du traitement",
    icon: Mail,
    content: (
      <>
        <p>
          Pour exercer vos droits ou signaler un contenu, envoyez un message
          privé à{" "}
          <a
            className={linkStyle}
            href="https://www.linkedin.com/in/florence-martin-922b3861/"
          >
            Florence Martin sur LinkedIn
          </a>
          . Indiquez la page concernée, la date approximative et, si vous le
          connaissez, le numéro de la fiche. Ces indications aident à retrouver
          le contenu sans vous demander de le reproduire.
        </p>
        <p>
          Le{" "}
          <a
            className={linkStyle}
            href="https://github.com/Florence-Martin/PO-UX-UI-DATA"
          >
            dépôt GitHub du projet
          </a>{" "}
          sert aux questions techniques. Évitez de publier des informations
          personnelles dans les tickets ou les commentaires.
        </p>
      </>
    ),
  },
  {
    id: "updates",
    title: "Mises à jour de la politique",
    icon: Calendar,
    content: (
      <ul className="space-y-3">
        <li className="flex flex-wrap items-baseline gap-2">
          <Badge variant="outline">21 décembre 2026</Badge>
          <span>
            Précisions sur les contenus partagés, les images, le stockage,
            l’analyse simulée et l’exercice des droits.
          </span>
        </li>
        <li className="flex flex-wrap items-baseline gap-2">
          <Badge variant="outline">23 juillet 2025</Badge>
          <span>Première publication.</span>
        </li>
      </ul>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <header className="mb-8">
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/">
            <ArrowLeft aria-hidden="true" className="mr-2 h-4 w-4" />
            Retour à l’accueil
          </Link>
        </Button>
        <div className="mb-4 flex items-start gap-3 sm:items-center">
          <Shield
            aria-hidden="true"
            className="h-8 w-8 shrink-0 text-blue-600 dark:text-blue-400"
          />
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Politique de confidentialité
            </h1>
            <p className="text-sm text-muted-foreground">
              Mise à jour le <time dateTime="2026-12-21">21 décembre 2026</time>
            </p>
          </div>
        </div>
        <Alert
          role="note"
          className="border-blue-200 bg-blue-50 text-blue-950 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-100"
        >
          <Info aria-hidden="true" className="h-4 w-4" />
          <AlertDescription>
            <strong>Utilisez uniquement des données fictives.</strong> Cette
            démonstration est partagée. Les autres visiteurs peuvent voir vos
            saisies et les images importées. Si une information personnelle
            apparaît sur le site,{" "}
            <a className={linkStyle} href="#contact">
              demandez son retrait
            </a>
            .
          </AlertDescription>
        </Alert>
      </header>

      <nav aria-labelledby="summary" className="mb-8">
        <Card>
          <CardHeader>
            <h2
              id="summary"
              className="flex items-center gap-2 text-xl font-semibold"
            >
              <FileText aria-hidden="true" className="h-5 w-5 shrink-0" />
              Sommaire
            </h2>
          </CardHeader>
          <CardContent>
            <ol className="grid gap-x-6 gap-y-2 md:grid-flow-col md:grid-rows-5">
              {sections.map(({ id, title }, index) => (
                <li key={id}>
                  <a className={linkStyle} href={`#${id}`}>
                    {index + 1}. {title}
                  </a>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </nav>

      <div className="space-y-8">
        {sections.map(({ id, title, icon: Icon, content }, index) => (
          <section
            key={id}
            id={id}
            aria-labelledby={`${id}-title`}
            className="scroll-mt-6"
          >
            <Card>
              <CardHeader>
                <h2
                  id={`${id}-title`}
                  className="flex items-start gap-2 text-xl font-semibold sm:items-center"
                >
                  <Icon
                    aria-hidden="true"
                    className="mt-1 h-5 w-5 shrink-0 text-blue-600 sm:mt-0 dark:text-blue-400"
                  />
                  {index + 1}. {title}
                </h2>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-relaxed sm:text-base sm:leading-relaxed">
                {content}
              </CardContent>
            </Card>
          </section>
        ))}
      </div>
      <Separator className="my-8" />
      <footer className="flex flex-wrap items-center justify-between gap-4">
        <a href="#summary" className={linkStyle}>
          Retour au sommaire
        </a>
        <Button asChild variant="outline">
          <Link href="/">
            <ArrowLeft aria-hidden="true" className="mr-2 h-4 w-4" />
            Retour à l’accueil
          </Link>
        </Button>
      </footer>
    </div>
  );
}
