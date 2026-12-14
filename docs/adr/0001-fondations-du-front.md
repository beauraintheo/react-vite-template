# ADR 0001 — Fondations du front

- Statut : accepté
- Date : 2026-12-14

## Contexte

Le projet démarre sans back-end ni fonctionnalité métier. Il faut une base qui tienne quand
les features vont s'empiler : des frontières claires entre domaines, un seul outil de qualité
de code, des règles vérifiées par la machine plutôt que par la revue. Et ce qu'une base propre
doit garantir dès le premier écran : des états d'erreur, une configuration fiable, un thème
clair/sombre, et des garde-fous mesurables sur l'accessibilité, la performance et le SEO.

## Décisions

### 1. Stack

| Besoin        | Choix                       | Raison                                                                   |
| ------------- | --------------------------- | ------------------------------------------------------------------------ |
| UI            | React 19                    | Standard de l'équipe, écosystème.                                        |
| Build         | Vite 8                      | Démarrage instantané, plugins TanStack et Tailwind natifs.               |
| Langage       | TypeScript strict           | Voir § 5.                                                                |
| Routing       | TanStack Router, file-based | Routes typées de bout en bout, loaders, code-splitting automatique.      |
| Données async | TanStack Query              | Cache, déduplication, invalidation ; s'intègre aux loaders du router.    |
| Style         | Tailwind CSS 4 + shadcn/ui  | Composants copiés dans le repo, donc modifiables sans fork.              |
| Validation    | Zod 4                       | Un schéma donne à la fois la validation runtime et le type.              |
| Qualité       | Biome                       | Un seul outil, un seul fichier, rapide. Pas d'ESLint ni de Prettier.     |
| Tests         | Vitest + Testing Library    | Réutilise la config Vite ; tests orientés comportement.                  |
| Tests E2E     | Playwright + axe            | Parcours réels dans un navigateur, contrôle d'accessibilité automatique. |
| Rendu         | React Compiler              | Mémoïsation automatique, plus de `memo`/`useMemo` à la main.             |
| Budget        | size-limit                  | Taille du bundle vérifiée en CI.                                         |
| Hooks git     | Lefthook                    | Binaire unique, config YAML lisible, rapide.                             |

Le projet a été scaffoldé avec `npx @tanstack/cli create --router-only --toolchain biome`.
En mode `--router-only`, le CLI ignore les add-ons : Query, shadcn, Zod et Vitest ont été
ajoutés à la main.

Hooks git : Lefthook plutôt que Husky, qui aurait demandé lint-staged en plus pour ne traiter
que les fichiers indexés et réindexer les corrections.

### 2. Architecture feature-based

```
src/
├── routes/                 # Routes fines : loader + component, rien d'autre.
├── features/<feature>/
│   ├── components/         # Briques de la feature, données reçues en props
│   ├── XPage.tsx           # Page : point d'entrée pour la route
│   ├── queries.ts          # queryOptions TanStack Query
│   ├── schemas.ts          # Schémas Zod et types inférés
│   └── index.ts            # API publique de la feature
├── pages/                  # Pages de l'app hors feature (404, erreur, chargement)
├── components/             # Briques transverses, sans logique métier
│   └── ui/                 # Composants shadcn/ui
├── hooks/                  # Hooks transverses (créé au premier besoin)
├── lib/                    # Utilitaires transverses (cn, queryClient)
├── test/                   # Setup de test
├── router.tsx              # Création du router et contexte typé
└── main.tsx                # Point d'entrée
```

Pourquoi : on range le code par domaine, pas par type technique. Supprimer ou déplacer une
feature revient à déplacer un dossier.

**Routes fines, pages dans les features.** Une route ne déclare que son `loader` et son
`component`. Le composant de page (`XPage.tsx`) vit à la racine de la feature qui le porte
et lit ses données lui-même avec `useSuspenseQuery`. Il n'est pas dans `components/` : ce
dossier ne contient que des briques qui reçoivent leurs données en props, alors que la page
est le point d'entrée de la feature, appelé uniquement par la route. À la racine, elle se lit
au même niveau que `queries.ts` et `schemas.ts`. Ainsi la page se teste sans le router (en
pré-remplissant le cache Query), la route reste du pur câblage, et c'est la feature qui sait
ce qu'elle affiche. Le découpage du bundle ne change pas : le plugin du router découpe déjà le
composant de route (`autoCodeSplitting`).

**Page ou brique.** Un composant qui rend un `<main>` est une page et s'appelle `XPage` ; tout
le reste est une brique, rangée dans un `components/`. Une page de feature vit à la racine de sa
feature. Une page qui n'appartient à aucune feature (404, erreur, chargement, page qui
assemble plusieurs features) vit dans `src/pages/`. Ainsi `components/` ne contient jamais de
page, et on reconnaît une page à son nom comme à son emplacement.

`src/pages/` peut importer des features (via leur `index.ts`). L'inverse est interdit, de même
que l'import d'une page depuis `components/`, `hooks/` ou `lib/` (`noRestrictedImports`).

Alternative écartée : un dossier `src/app/` regroupant tout le « shell » (router, layout, pages
d'erreur). Plus complet, mais il aurait déplacé `router.tsx` et `main.tsx` sans gain réel
aujourd'hui.

**Frontière entre features.** Une feature n'est importée que par son `index.ts`
(`@/features/<nom>`). C'est vérifié par Biome (`noRestrictedImports`) :

- partout : `@/features/*/**` (import profond) est interdit ;
- dans `src/features/**` : les chemins relatifs qui sortent de la feature (`../autre/...`,
  `../../...`) sont interdits.

Dans une feature, on importe ses propres fichiers en relatif.

`index.ts` réexporte nommément ce qui est public. `export *` est interdit (`noReExportAll`)
pour que l'API publique reste explicite.

**Pas de barrel ailleurs.** Le `index.ts` racine d'une feature est le seul barrel autorisé.
Partout ailleurs (`components/`, `components/ui/`, `lib/`…), on importe le fichier lui-même :
un `index.ts` de dossier ajoute un fichier à maintenir, brouille la navigation (« Go to
definition » atterrit sur un réexport) et masque les dépendances. Vérifié par `noBarrelFile`,
désactivé seulement pour `src/features/*/index.ts`.

**Code transverse.** Le transverse sans logique métier a sa place : `components/`, `hooks/`,
`lib/`. Le métier commun à plusieurs features appartient soit à l'une d'elles (exposé par son
`index.ts`), soit à une nouvelle feature. `components/`, `hooks/` et `lib/` n'importent jamais
une feature (`noRestrictedImports`).

### 3. Données asynchrones

Toute donnée asynchrone passe par un `queryOptions` défini dans `queries.ts` de sa feature.
Le même objet sert au loader de la route
(`context.queryClient.query({ ...options, staleTime: "static" })`, qui remplace
`ensureQueryData`, déprécié) et au composant (`useSuspenseQuery(...)`). La clé et la fonction ne sont écrites qu'une fois, et la
donnée est chargée avant le rendu.

Le `QueryClient` est un singleton (`src/lib/queryClient.ts`) passé au router via son contexte
typé (`createRootRouteWithContext<RouterContext>`). Les tests créent leur propre client.

La réponse d'une source externe est validée par son schéma Zod dans la `queryFn`, jamais
castée.

### 4. Nommage des fichiers

- Composants (`src/components/**`, `src/pages/**`, `src/features/*/components/**`, `.tsx` à
  la racine d'une feature) : **PascalCase** (`Button.tsx`, `WelcomeCard.tsx`,
  `WelcomePage.tsx`, `NotFoundPage.tsx`).
- Fichiers structurants imposés par l'architecture : `index.ts`, `queries.ts`, `schemas.ts`.
- Autres modules (`src/lib`, `main.tsx`, `router.tsx`) : camelCase.
- Routes : convention de TanStack Router (`__root.tsx`, `index.tsx`, `$id.tsx`…), règle
  désactivée.

La consigne de départ demandait « tous les fichiers en PascalCase », mais imposait aussi
`queries.ts`, `schemas.ts` et `index.ts`. On a tranché : PascalCase pour les composants, noms
imposés pour la structure. Vérifié par `useFilenamingConvention`.

shadcn génère des noms en minuscules (`button.tsx`) : après chaque `shadcn add`, renommer le
fichier en PascalCase et corriger l'import de `cn` vers `@/lib/utils` si besoin.

### 5. TypeScript

`strict`, plus `noUncheckedIndexedAccess`, `noImplicitReturns`, `noImplicitOverride`,
`noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`. Un seul alias : `@/*` vers
`src/*` (celui que shadcn attend).

### 6. Règles Biome

| Sujet             | Règle(s)                                                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Format            | 2 espaces, 100 caractères, guillemets doubles, points-virgules, virgules finales, LF                                                                                                 |
| Tri des imports   | `organizeImports` : builtins Node, paquets, alias `@/`, relatifs, CSS ; ligne vide entre groupes                                                                                     |
| Tri alphabétique  | `useSortedKeys` (objets, donc aussi les props passées en objet), `useSortedAttributes` (props JSX, `key` et `ref` en tête), `useSortedInterfaceMembers`                              |
| `any`             | `noExplicitAny`, `noImplicitAnyLet` en erreur                                                                                                                                        |
| Casts             | `noUnsafeTypeAssertion`, `noNonNullAssertion`                                                                                                                                        |
| Style fonctionnel | `useConsistentFunctionStyle` (expression), `useArrowFunction`, `useReactFunctionComponentDefinition` (arrow), `noArrayForEach`, `noParameterAssign`, `noDelete`, `useConst`, `noVar` |
| Types de retour   | `useExplicitReturnType`                                                                                                                                                              |
| Frontières        | `noRestrictedImports`, `noReExportAll`, `noBarrelFile`                                                                                                                               |

Limites connues :

- Biome ne trie pas les paramètres d'une fonction : la déstructuration des props est triée à
  la main (convention, pas règle).
- Il n'existe pas de règle qui interdit les boucles `for` en général. Le style `map` /
  `filter` / `reduce` reste une convention de revue.
- Plusieurs règles sont en `nursery` (pas encore stables) : elles peuvent changer à une montée
  de version de Biome.
- `useSortedKeys` est désactivé sur les JSON pour ne pas réordonner `package.json` et
  `tsconfig.json`.

### 7. États du router

`defaultErrorComponent`, `defaultNotFoundComponent` et `defaultPendingComponent` sont
renseignés dans `router.tsx` (`ErrorPage`, `NotFoundPage`, `PendingPage`, dans `src/pages/`). Sans eux, une erreur
de loader affiche l'écran par défaut de TanStack, en anglais et sans style.

### 8. Variables d'environnement

`src/lib/env.ts` valide `import.meta.env` avec Zod au démarrage : une variable manquante fait
échouer le build, les tests et l'app tout de suite, pas au premier usage.

`.env` est versionné avec des valeurs par défaut non secrètes, `.env.local` est ignoré. C'est
la convention de Vite, et la CI n'a besoin d'aucun secret pour builder.

Alternative écartée : `.env` ignoré avec un `.env.example`. La CI et chaque nouveau poste
devraient recopier le fichier, pour des valeurs qui ne sont de toute façon pas secrètes (tout
`VITE_*` finit dans le bundle client).

### 9. Thème clair / sombre

Trois modes (clair, sombre, système), persistés dans `localStorage`, appliqués par la classe
`dark` sur `<html>` (convention shadcn/Tailwind). L'état est lu avec `useSyncExternalStore` :
`localStorage` est la seule source de vérité, sans contexte React ni `useEffect`.

Un script inline dans `index.html` applique le thème avant le rendu pour éviter le flash. Il
duplique la règle de résolution de `theme.ts` : c'est un coût assumé, car le script doit
s'exécuter avant le bundle.

Pas de design tokens pour l'instant : les variables shadcn (`--background`, `--foreground`…)
suffisent. Toute couleur passe par elles.

### 10. Accessibilité

Cible WCAG 2.1 AA. Trois niveaux de vérification :

1. Biome : règles a11y (incluses dans le preset recommandé).
2. Tests unitaires : requêtes par rôle (Testing Library), qui échouent si le rôle ou le nom
   accessible manque.
3. E2E : axe (`@axe-core/playwright`) sur chaque parcours, en clair et en sombre.

axe ne détecte qu'une partie des problèmes (environ un tiers selon ses auteurs) : la revue
clavier reste nécessaire.

### 11. Performance

- React Compiler actif (`babel-plugin-react-compiler` via `@rolldown/plugin-babel` et
  `reactCompilerPreset`, intégration recommandée pour `@vitejs/plugin-react` 6). La
  mémoïsation manuelle n'est plus utile par défaut.
- Budget de taille (`size-limit`, brotli) vérifié en CI : JS 160 kB, CSS 10 kB. Point de
  départ : 123 kB et 3,5 kB. Le relever est une décision explicite, pas un réflexe.

Alternative écartée : le compilateur natif expérimental de `@vitejs/plugin-react`
(`compiler: true`), encore marqué expérimental.

### 12. SEO

Règles de base appliquées : `head` par route via `<HeadContent />`, `lang`, `robots.txt`.

`index.html` garde un `<title>` statique (`%VITE_APP_NAME%`, remplacé par Vite au build) :
l'onglet a un nom avant le chargement du JS, et le HTML reste conforme aux linters. Comme
`<HeadContent />` ajoute son propre `<title>` sans retirer l'existant, `main.tsx` retire le
titre statique au démarrage. Vérifié dans le navigateur : un seul `<title>` par page.

Limite assumée : c'est une SPA. Le contenu est rendu côté client, ce qui pénalise le
référencement et les aperçus de partage. Si une partie du produit doit être référencée, la
réponse est le rendu serveur (TanStack Start), à décider par une nouvelle ADR.

### 13. Tests

- Un test vit à côté de son fichier : `queries.ts` → `queries.test.ts`,
  `WelcomeCard.tsx` → `WelcomeCard.test.tsx`.
- **Obligatoire** pour tout `.ts` de `src/features/**`, `src/hooks/**` et `src/lib/**` (hors
  `index.ts`) :
  c'est là que vit la logique. Vérifié par `scripts/checkTestFiles.ts`, lancé par
  `pnpm check`.
- **Attendu** pour chaque composant `.tsx` : non bloquant, car un composant purement
  présentationnel n'apporte pas toujours de valeur testable. À trancher en revue.
- Testing Library : on teste ce que voit l'utilisateur (rôles, textes), pas l'implémentation.

Pour ne pas doubler la longueur de l'explorateur, VS Code regroupe chaque test sous son
fichier source (`explorer.fileNesting`).

- Couverture v8, seuil 80 % sur `components/`, `features/`, `hooks/`, `lib/`, `pages/`, en CI.
- Playwright (Chromium seul) : build, preview puis parcours. Job CI séparé, rapport conservé en
  cas d'échec.

Un seul navigateur : les autres coûtent du temps de CI pour un gain faible tant que l'app
n'utilise pas d'API spécifique à un moteur.

### 14. Garde-fous et maintenance

- **À l'enregistrement** (VS Code, `.vscode/settings.json`) : format, fix et tri des imports par
  Biome.
- **Pre-commit** (Lefthook) : `biome check --write` sur les fichiers indexés, puis typecheck.
- **CI** (GitHub Actions), sur chaque PR et sur `main` :
  - job principal : `check` (Biome + tests associés), `typecheck`, `test:coverage`, `build`,
    `size` ;
  - job E2E : Playwright.

`src/routeTree.gen.ts` est généré (plugin Vite ou `tsr generate`) et n'est pas versionné ;
`pnpm typecheck` le régénère avant `tsc`.

Dependabot (npm chaque semaine, mises à jour mineures groupées ; GitHub Actions chaque mois)
et un modèle de PR qui rappelle les vérifications.

Dependabot plutôt que Renovate : intégré à GitHub, sans application à installer.

### 15. Reporté : internationalisation

Pas d'i18n. Externaliser chaque texte dès le premier jour coûte sur chaque écran, pour un
besoin non confirmé. Quand le multilingue sera décidé, une ADR choisira l'outil (Paraglide,
i18next…).

## Conséquences

- Ajouter une feature est un geste mécanique : un dossier, quatre fichiers et leurs tests, une
  route.
- Les règles d'architecture cassent la CI au lieu de dépendre de la revue.
- Coût : chaque ajout shadcn demande un renommage, et les règles `nursery` demandent une
  vérification à chaque montée de Biome.
- `useExplicitReturnType` gêne les fabriques qui renvoient des types inférés complexes
  (`queryOptions`, `createRouter`). On préfère des constantes (`export const xQueryOptions =
  queryOptions(...)`) ; une fabrique paramétrée devra annoter son retour ou faire l'objet
  d'une nouvelle ADR.
- Les régressions d'accessibilité, de taille de bundle et de couverture cassent la CI.
- Le job E2E ajoute environ une minute à la CI (installation de Chromium).
- Le script de thème et `theme.ts` doivent évoluer ensemble.
- Le SEO reste limité tant que l'app est une SPA.
