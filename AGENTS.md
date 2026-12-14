# AGENTS.md

Conventions de ce front. Elles s'appliquent aux humains comme aux agents (Claude, Codex,
ChatGPT…). Le pourquoi de chaque choix est dans [docs/adr/](docs/adr/).

## Commandes

| Commande             | Rôle                                                        |
| -------------------- | ----------------------------------------------------------- |
| `pnpm dev`           | Serveur de dev sur http://localhost:3000                    |
| `pnpm build`         | Build de production dans `dist/`                            |
| `pnpm typecheck`     | Régénère l'arbre des routes puis lance `tsc`                |
| `pnpm check`         | Biome (lint, format, imports) + présence des tests associés |
| `pnpm check:fix`     | Applique les corrections Biome                              |
| `pnpm test`          | Vitest, une passe                                           |
| `pnpm test:watch`    | Vitest en mode watch                                        |
| `pnpm test:coverage` | Vitest avec couverture (seuil 80 %)                         |
| `pnpm test:e2e`      | Playwright : build, preview, parcours et contrôle axe       |
| `pnpm size`          | Budget de taille du bundle (après `pnpm build`)             |

Avant de rendre la main : `pnpm check && pnpm typecheck && pnpm test && pnpm build` doit
passer. Si l'interface change : `pnpm test:e2e` aussi. Ne jamais désactiver une règle pour faire passer un fichier : corriger le code, ou
proposer une ADR.

## Architecture

```
src/
├── routes/                 # Routes fines : loader + component. Rien d'autre.
├── features/<feature>/
│   ├── components/         # Briques de la feature, données reçues en props
│   ├── XPage.tsx           # Page : point d'entrée pour la route, lit ses données
│   ├── queries.ts          # queryOptions TanStack Query
│   ├── schemas.ts          # Schémas Zod et types inférés
│   └── index.ts            # API publique de la feature, seul barrel autorisé
├── pages/                  # Pages de l'app hors feature (404, erreur, chargement)
├── components/             # Composants transverses, sans logique métier
│   └── ui/                 # Composants shadcn/ui
├── hooks/                  # Hooks transverses (useTheme…)
├── lib/                    # Utilitaires transverses (env, theme, queryClient, cn)
├── test/                   # Setup Vitest et helpers de test (renderWithRouter)
├── router.tsx              # Router et contexte typé ({ queryClient })
└── main.tsx                # Point d'entrée
e2e/                        # Tests Playwright (*.spec.ts)
public/                     # Fichiers servis tels quels (robots.txt…)
```

### Règles de dépendance

- Une feature importe une autre feature **uniquement** via `@/features/<nom>` (son
  `index.ts`). Les imports profonds (`@/features/x/queries`) et les chemins relatifs qui
  sortent de la feature sont refusés par Biome.
- Dans une feature, imports relatifs (`./schemas`, `../schemas`).
- `index.ts` de feature : réexports nommés uniquement. Pas d'`export *`.
- **Aucun autre barrel** : pas d'`index.ts` dans `components/`, `components/ui/`, `lib/`…
  On importe le fichier directement.
- Une route ne déclare que `loader` et `component`. Pas de JSX, pas de hook, pas de calcul.
- **Page ou brique ?** Un composant qui rend un `<main>` est une page : il s'appelle `XPage`.
  Tout le reste est une brique, dans un dossier `components/`.
- Une page de feature = `XPage.tsx` **à la racine** de la feature qui la porte. Elle lit ses
  données avec `useSuspenseQuery` et assemble les briques de `components/`. Seule la route
  l'utilise.
- `components/` d'une feature ne contient que des briques : elles reçoivent leurs données en
  props et ne lancent pas de requête.
- Une page qui n'appartient à aucune feature (404, erreur, chargement, page qui assemble
  plusieurs features) va dans `src/pages/`. Elle peut importer des features via leur `index.ts`.
- `components/`, `hooks/` et `lib/` ne connaissent ni feature ni page. Une feature ne connaît
  pas `src/pages/`.

### Code transverse

Le code utilisé par plusieurs features va :

- **sans logique métier** →
  - `src/components/ui/` : primitives shadcn ;
  - `src/components/` : briques transverses (header, bouton de thème, état vide…), jamais une
    page ;
  - `src/hooks/` : hooks transverses, créé au premier besoin ;
  - `src/lib/` : utilitaires et configuration ;
- **avec logique métier** →
  - s'il appartient à une feature : elle l'expose dans son `index.ts` ;
  - sinon : c'est une feature à part entière, on la crée.

`components/`, `hooks/` et `lib/` n'importent jamais une feature ni une page (vérifié par
Biome).

### Ajouter une feature

1. `src/features/<nom>/schemas.ts` : schéma Zod + `type X = z.infer<typeof xSchema>`.
2. `src/features/<nom>/queries.ts` : `export const xQueryOptions = queryOptions({...})`, la
   `queryFn` valide la réponse avec le schéma.
3. `src/features/<nom>/components/` : les briques, données reçues en props.
4. `src/features/<nom>/XPage.tsx` : la page, qui lit la donnée avec
   `useSuspenseQuery(xQueryOptions)` et assemble les briques.
5. Un test à côté de chaque fichier. Pour une page, pré-remplir le cache avec
   `queryClient.setQueryData(xQueryOptions.queryKey, data)`.
6. `src/features/<nom>/index.ts` : réexporte nommément le strict nécessaire (souvent la page et
   ses `queryOptions`).
7. La route :

   ```tsx
   export const Route = createFileRoute("/x")({
     component: XPage,
     loader: ({ context }) => context.queryClient.query({ ...xQueryOptions, staleTime: "static" }),
   });
   ```

   `ensureQueryData`, `fetchQuery` et `prefetchQuery` sont dépréciés : ne pas les utiliser.

## Conventions

### Données

- Toute donnée asynchrone passe par un `queryOptions` de TanStack Query. Jamais de `fetch`
  dans un composant ou dans un `useEffect`.
- Toute donnée externe est validée par un schéma Zod (`schema.parse`). Jamais de cast.

### Nommage des fichiers

- Composants (`components/**`, `pages/**`, `.tsx` à la racine d'une feature) : PascalCase —
  `WelcomeCard.tsx`, `WelcomePage.tsx`, `NotFoundPage.tsx`.
- Fichiers de structure : `index.ts`, `queries.ts`, `schemas.ts`.
- Autres modules : camelCase — `queryClient.ts`.
- Routes : convention TanStack Router — `__root.tsx`, `index.tsx`, `posts.$id.tsx`.
- Tests : même nom + `.test` — `queries.test.ts`, `WelcomeCard.test.tsx`.

### TypeScript

- `strict` + `noUncheckedIndexedAccess`. Typer les retours de fonction et les props.
- Pas de `any`, pas de `as` (sauf `as const`), pas de `!`. Réduire le type ou valider avec Zod.
- `import type` pour les imports de types.
- Alias unique : `@/` → `src/`.

### Style

- Arrow functions partout, composants compris, avec type de retour explicite
  (`(): ReactElement => ...`).
- `const` uniquement. Pas de mutation : ni paramètre, ni variable partagée, ni `delete`.
- `map` / `filter` / `reduce` / `flatMap` plutôt que des boucles. Pas de `forEach`.
- Pas de `useEffect` pour dériver un état : calculer pendant le rendu.
- Le moins de commentaires possible (voir « Commentaires » plus bas).

### Format (appliqué par Biome)

- 2 espaces, 100 caractères max, guillemets doubles, points-virgules, virgules finales, LF.
- Imports triés et groupés, une ligne vide entre groupes : builtins Node, paquets, alias `@/`,
  relatifs, CSS.
- Clés d'objet, props JSX (`key`, `ref` en tête) et membres d'interface triés
  alphabétiquement. La déstructuration des props se trie à la main dans le même ordre.

### Variables d'environnement

- Toutes passent par `src/lib/env.ts` (schéma Zod) : `import { env } from "@/lib/env"`. Jamais
  `import.meta.env` ailleurs.
- `.env` est versionné et ne contient que des valeurs par défaut **non secrètes**. Les
  surcharges et secrets vont dans `.env.local` (ignoré par git).
- Seules les variables préfixées `VITE_` arrivent au client : elles sont publiques par nature.

### Thème clair / sombre

- Trois modes : clair, sombre, système (par défaut). Logique dans `src/lib/theme.ts`, état via
  `useTheme()`, bascule dans `ThemeToggle`.
- Le script inline de `index.html` applique le thème avant le rendu (pas de flash). Il duplique
  volontairement la règle de résolution : le modifier en même temps que `theme.ts`.
- Couleurs : uniquement les variables sémantiques (`bg-background`, `text-foreground`,
  `text-muted-foreground`…), jamais de couleur brute (`bg-white`, `text-gray-500`). Une
  nouvelle couleur = une variable dans `:root` **et** `.dark` de `styles.css`.
- Tout écran se vérifie dans les deux thèmes.

### Accessibilité (cible : WCAG 2.1 AA)

- HTML sémantique d'abord : `button` pour une action, `a`/`Link` pour une navigation, un seul
  `h1` par page, titres sans saut de niveau, `main`/`header`/`nav`.
- Tout est utilisable au clavier, avec un focus visible. Pas de `div` cliquable.
- Chaque contrôle a un nom accessible : texte visible, `label`, ou `aria-label` pour un bouton
  icône. Icône décorative : `aria-hidden="true"`.
- Contraste AA (4,5:1 pour le texte) dans les deux thèmes.
- États annoncés : `role="status"` pour un chargement, `role="alert"` pour une erreur.
- Vérifié par : règles a11y de Biome, requêtes par rôle dans les tests, axe dans l'E2E.

### Performance

- Mesurer avant d'optimiser. React Compiler est actif : pas de `memo`, `useMemo`,
  `useCallback`, sauf problème mesuré et justifié.
- Les routes sont découpées automatiquement. Un composant lourd hors route (éditeur,
  graphique…) se charge avec `lazy()`.
- Pas de nouvelle dépendance sans justification (taille, maintenance, alternative native).
  Le budget `pnpm size` en CI bloque les dérives ; le relever demande une raison écrite.
- Images : dimensions explicites, `loading="lazy"` sous la ligne de flottaison, formats modernes.
- Données : `staleTime` réfléchi par requête, pas de requêtes en cascade quand le loader peut les
  lancer en parallèle.

### SEO

- Chaque route déclare son `head` : un `title` unique, et une `meta description` si la page est
  publique. Le titre suit `Page · Nom de l'app`.
- `<HeadContent />` est rendu dans `__root.tsx`. `index.html` garde un
  `<title>%VITE_APP_NAME%</title>` statique (affiché avant le JS, exigé par les linters HTML) ;
  `main.tsx` le retire au démarrage pour que `<HeadContent />` ne crée pas de doublon.
- `lang` sur `<html>`, URLs lisibles et stables, un `h1` par page, liens en `<a href>` (via
  `Link`) pour qu'ils soient suivables.
- `public/robots.txt` à adapter avant la mise en ligne.
- Limite : c'est une SPA, le contenu est rendu côté client. Si une page doit être bien
  référencée (contenu public, partage social), il faut du rendu serveur (TanStack Start) :
  décision à prendre par ADR.

### Internationalisation

Pas d'i18n pour l'instant (voir ADR 0001, § 15). Les textes sont en français, directement dans les
composants. Le jour où le multilingue est décidé, une ADR choisit l'outil.

### Tests

- Un fichier de test à côté de chaque fichier source.
- Obligatoire pour tout `.ts` de `src/features/**`, `src/hooks/**` et `src/lib/**` (hors
  `index.ts`) : `pnpm check` échoue sinon.
- Couverture : seuil de 80 % sur `components/`, `features/`, `hooks/`, `lib/` et `pages/`,
  vérifié en CI.
  On ne teste pas pour le chiffre : un test vérifie un comportement.
- E2E (`e2e/`) : parcours critiques uniquement, chacun avec un contrôle axe. Pas de doublon
  avec les tests unitaires.
- Attendu pour chaque composant `.tsx`.
- Testing Library : requêtes par rôle et texte (`getByRole`, `getByText`), pas par classe ni
  test-id quand on peut l'éviter.
- Les tests qui ont besoin de Query créent leur propre `QueryClient`.
- Un composant qui utilise `Link` ou un hook du router se teste avec
  `renderWithRouter(ui, queryClient?)` (`src/test/renderWithRouter.tsx`), puis des requêtes
  `findBy…` : le router rend de façon asynchrone.

### shadcn/ui

`pnpm dlx shadcn@latest add <composant>` génère un fichier en minuscules dans
`src/components/ui/`. Ensuite :

1. Renommer en PascalCase (`dialog.tsx` → `Dialog.tsx`).
2. Corriger l'import de `cn` vers `@/lib/utils`.
3. Lancer `pnpm check:fix` puis convertir les `function` en arrow functions typées.

## Façon de travailler

### Réfléchir avant de coder

Sur toute demande non triviale, avant d'écrire du code :

1. Reformuler la demande en une ou deux phrases.
2. Signaler ce qui manque, ce qui se contredit, ce qui coûtera cher plus tard.
3. Proposer une recommandation argumentée, pas un catalogue d'options.
4. Poser uniquement les questions dont la réponse change le travail.
5. Attendre l'arbitrage, puis coder.

Exception : demande triviale, ou ordre explicite de coder.

Ne pas hésiter à challenger : une demande, le code existant, une convention de ce fichier. Si
une solution plus simple, plus lisible ou plus performante existe, la proposer avec son coût.

### Réponses

- Concises. Pas de préambule, pas de récapitulatif de ce qui vient d'être dit.
- Distinguer ce qui est vérifié de ce qui est supposé. Dire si une vérification a échoué ou
  n'a pas été faite.

### Commentaires

- Le moins possible. Le code se lit par ses noms ; un choix à justifier va dans une ADR.
- Supprimer les commentaires parasites : paraphrase du code, étiquettes de section, récit
  d'un changement.
- Garder les commentaires utiles écrits volontairement (`TODO`, avertissement non évident).

## Documentation

- `docs/` : documentation du projet.
- `docs/adr/` : décisions d'architecture. Une décision structurante = une ADR numérotée, à
  partir de [docs/adr/template.md](docs/adr/template.md).
