# Guide : installer PrimeNG et adapter le design d'une app Angular

Ce guide explique, étape par étape, comment on a ajouté [PrimeNG](https://primeng.org/) (bibliothèque de composants UI) à ce projet Angular 21, et la démarche suivie pour convertir un écran existant (`/etudiants`) à ce nouveau design. L'objectif est que tu puisses reproduire — ou expliquer — la même démarche sur un autre projet.

## 1. Pourquoi PrimeNG ?

Écrire son propre CSS pour chaque bouton, tableau ou champ de formulaire prend du temps et donne des résultats inégaux. PrimeNG fournit des **composants Angular prêts à l'emploi** (boutons, tableaux, cartes, badges...) déjà stylés et accessibles. On garde notre logique métier (les signals, les appels API), on change juste l'habillage visuel.

On installe trois paquets complémentaires :

| Paquet | Rôle |
|---|---|
| `primeng` | Les composants eux-mêmes (`p-button`, `p-table`, `p-card`...) |
| `@primeuix/themes` | Le moteur de thème (couleurs, arrondis, espacements) — remplace l'ancien `@primeng/themes`, aujourd'hui déprécié |
| `primeicons` | La police d'icônes utilisée par les composants (`pi pi-plus`, `pi pi-refresh`...) |
| `primeflex` | Des classes utilitaires CSS (grille, `flex`, marges) pour la mise en page **autour** des composants |

## 2. Choisir la bonne version

**Règle d'or : la version de PrimeNG doit matcher la version d'Angular du projet.** PrimeNG publie une nouvelle branche majeure à chaque nouvelle version d'Angular.

```bash
# 1. Vérifier la version d'Angular installée
npm view primeng peerDependencies
# → si ça demande un Angular plus récent que le tien, redescends d'une version :
npm view primeng@<version-1> peerDependencies
```

Dans ce projet, Angular est en `^21.2.0`. La dernière version de PrimeNG compatible avec Angular 21 est **21.1.9** — la version `22.x` demande déjà Angular 22.

## 3. Installation

```bash
cd frontend
npm install primeng@21.1.9 @primeuix/themes@3.0.0 primeicons primeflex@4.0.0
```

⚠️ Piège classique : `npm install primeng` tout court installe la **dernière** version, qui peut être incompatible avec ton Angular. Toujours vérifier les `peerDependencies` d'abord (étape 2).

## 4. Configuration (une seule fois)

### a) Déclarer le thème dans `app.config.ts`

```ts
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';

export const appConfig: ApplicationConfig = {
  providers: [
    // ...providers existants
    providePrimeNG({
      theme: {
        preset: Aura,
        options: { darkModeSelector: '.app-dark' }
      }
    })
  ]
};
```

`Aura` est un des thèmes fournis par défaut (d'autres existent : `Lara`, `Nora`...). `darkModeSelector` dit à PrimeNG : "passe en mode sombre quand cette classe CSS est présente sur un ancêtre".

### b) Activer le mode sombre (si ton design est déjà sombre)

Dans `src/index.html` :

```html
<html lang="en" class="app-dark">
```

### c) Importer les icônes et les utilitaires CSS

Dans `src/styles.css` :

```css
@import "primeicons/primeicons.css";
@import "primeflex/primeflex.css";
```

## 5. La démarche pour adapter un composant existant

C'est la partie la plus importante à transmettre : **on ne réécrit pas un composant d'un coup**, on procède pièce par pièce.

1. **Repérer les éléments visuels génériques** dans le HTML actuel : boutons (`<button class="btn">`), champs (`<input>`), tableau (`<table>`), cartes/sections (`<div class="card">`), badges (`<span class="badge">`), messages de succès/erreur.
2. **Trouver l'équivalent PrimeNG** pour chacun (voir tableau ci-dessous).
3. **Vérifier que le composant est bien "standalone"** avant de l'importer directement dans le `@Component({ imports: [...] })`. Certains (comme `Table`) ne le sont pas et s'importent via leur `*Module` (ex. `TableModule`) — sinon Angular refuse de compiler (`NG2011`).
4. **Remplacer un élément à la fois**, sauvegarder, regarder le résultat dans le navigateur (`npm start`), avant de passer au suivant.
5. **Nettoyer le CSS custom** devenu inutile une fois que PrimeNG gère le style (bouton, tableau, badges...). Ne garder que la mise en page propre à la page (marges, couleurs de texte spécifiques).
6. **Utiliser PrimeFlex pour la mise en page**, pas du CSS custom : `class="grid"` + `class="col-12 md:col-6"` pour une grille responsive, `class="flex align-items-center gap-2"` pour aligner des éléments.

### Tableau de correspondance utilisé sur `/etudiants`

| Avant (HTML/CSS maison) | Après (PrimeNG) | Import nécessaire |
|---|---|---|
| `<div class="card">` | `<p-card>` (avec `<ng-template #title>` pour l'en-tête) | `import { Card } from 'primeng/card'` |
| `<button class="btn">` | `<p-button [label]="..." [severity]="..." (onClick)="...">` | `import { Button } from 'primeng/button'` |
| `<input>` | `<input pInputText>` (directive, garde le `<input>` natif) | `import { InputText } from 'primeng/inputtext'` |
| `<table>` | `<p-table [value]="...">` avec `<ng-template #header>` / `#body` | `import { TableModule } from 'primeng/table'` (pas standalone !) |
| `<span class="badge">` | `<p-tag [value]="..." [severity]="...">` | `import { Tag } from 'primeng/tag'` |
| `<div class="message">` | `<p-message [severity]="..." [text]="...">` | `import { Message } from 'primeng/message'` |
| `<nav class="navbar">` | `<p-toolbar>` avec `<ng-template #start>` / `#end>` | `import { Toolbar } from 'primeng/toolbar'` |
| `<input class="search">` | `<p-iconfield><p-inputicon />...</p-iconfield>` | `import { IconField } from 'primeng/iconfield'` + `import { InputIcon } from 'primeng/inputicon'` |

### Exemple concret : le bouton "Supprimer"

**Avant :**
```html
<button class="btn btn-delete" (click)="supprimerEtudiant(e.id!, e.nom)">
  Supprimer
</button>
```

**Après :**
```html
<p-button label="Supprimer" size="small" severity="danger"
          (onClick)="supprimerEtudiant(e.id!, e.nom)" />
```

Même logique métier (`supprimerEtudiant(...)` ne change pas), seul l'habillage change. C'est le principe à retenir : **PrimeNG remplace l'apparence, jamais la logique**.

## 6. Points de vigilance rencontrés

- **`Table` n'est pas standalone** → importer `TableModule`, pas la classe `Table` directement (erreur `NG2011` sinon).
- **`@primeng/themes` est déprécié** → toujours utiliser `@primeuix/themes` à la place.
- **Les formulaires réactifs "Signal Forms" (`[formField]`)** cohabitent très bien avec `pInputText` : c'est une simple directive de style posée sur l'`<input>` natif, elle ne remplace pas la liaison de données.
- **`(onClick)` vs `(click)`** : sur `<p-button>`, préférer `(onClick)` — c'est l'`@Output()` officiellement documenté par le composant.

## 7. Extraire la navbar dans son propre composant

Une fois qu'on adopte PrimeNG, la barre de navigation n'a plus besoin de CSS écrit à la main : `p-toolbar` fournit déjà la structure (fond, bordure, hauteur), et les liens deviennent des directives `pButton` posées sur des `<a>` natifs — on garde `routerLink` pour la navigation, PrimeNG ne fait que l'habillage.

```ts
// navbar.ts
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, Toolbar, ButtonDirective, Button, Tag],
  templateUrl: './navbar.html'
  // pas de styleUrl : plus aucun CSS custom, tout vient du thème
})
export class Navbar {
  protected readonly themeService = inject(ThemeService);
}
```

```html
<!-- navbar.html -->
<p-toolbar style="position: sticky; top: 0; z-index: 100; border-radius: 0;">
  <ng-template #start>
    <p-tag value="ng" severity="danger" />
    <span class="font-semibold">Séance 1 — Les APIs</span>
  </ng-template>
  <ng-template #end>
    <!-- pButton sur un <a> : garde la sémantique du lien + routerLink -->
    <a pButton [text]="true" label="Étudiants" routerLink="/etudiants"
       routerLinkActive #rla="routerLinkActive" [outlined]="rla.isActive"></a>
  </ng-template>
</p-toolbar>
```

Point clé : `routerLinkActive` sans classe CSS, exporté dans une variable de template (`#rla="routerLinkActive"`), permet de piloter un `@Input` PrimeNG (`[outlined]`) directement — plus besoin d'une classe `.active` écrite à la main.

## 8. Basculer entre mode sombre et mode clair

Le `darkModeSelector: '.app-dark'` configuré à l'étape 4 dit à PrimeNG : "regarde si cette classe est présente sur un ancêtre du DOM pour savoir quel mode utiliser". Il suffit donc d'un petit service qui ajoute/retire cette classe sur `<html>` :

```ts
// theme.service.ts
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly dark = signal(/* lit localStorage, ou true par défaut */);

  basculer(): void {
    const nouveauEtat = !this.dark();
    this.dark.set(nouveauEtat);
    document.documentElement.classList.toggle('app-dark', nouveauEtat);
    localStorage.setItem('theme-dark', String(nouveauEtat));
  }
}
```

Puis un bouton qui l'appelle :
```html
<p-button [icon]="themeService.dark() ? 'pi pi-sun' : 'pi pi-moon'"
          [rounded]="true" [text]="true" (onClick)="themeService.basculer()" />
```

⚠️ Pour que **tout** le visuel change (pas seulement les composants PrimeNG), le CSS custom qui reste (ex. le fond de `<body>`) doit lui aussi utiliser les variables du thème plutôt que des couleurs fixes : `background: var(--p-surface-950)` au lieu de `background: #0f172a`. Sinon on obtient un mélange incohérent (composants PrimeNG clairs sur fond toujours sombre).

## 9. Pagination et filtre de recherche sur le tableau

Deux `@Input` suffisent pour la pagination — pas de logique à écrire :

```html
<p-table [value]="etudiants()" [paginator]="true" [rows]="5"
         [rowsPerPageOptions]="[5, 10, 20]">
```

Pour la recherche, on donne un nom de référence au tableau (`#dt`) et on appelle sa méthode `filterGlobal()` depuis un champ de recherche externe :

```html
<p-iconfield>
  <p-inputicon class="pi pi-search" />
  <input pInputText (input)="dt.filterGlobal($any($event.target).value, 'contains')" />
</p-iconfield>

<p-table #dt [value]="etudiants()" [globalFilterFields]="['nom', 'matiere', 'email']">
```

`globalFilterFields` limite la recherche aux colonnes pertinentes (inutile de chercher un texte dans la colonne "Note"). `#dt` est utilisable *avant* sa déclaration dans le template : Angular résout les variables de template sur l'ensemble du fichier, pas seulement en aval.

## 10. Créer son propre preset de thème

`Aura` (le thème par défaut) n'est qu'un point de départ. `definePreset()` permet de le surcharger partiellement — tout ce qu'on ne précise pas reste hérité d'Aura :

```ts
// theme/mon-preset.ts
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

export const MonPreset = definePreset(Aura, {
  semantic: {
    primary: {
      500: '#8b5cf6',   // couleur de marque (violet) au lieu du vert par défaut
      // light-dark(clair, sombre) : même logique qu'Aura — une teinte plus
      // claire en mode sombre reste plus lisible sur fond foncé.
      color: 'light-dark({primary.500}, {primary.400})',
      contrastColor: 'light-dark(#ffffff, {surface.900})',
      hoverColor: 'light-dark({primary.600}, {primary.300})',
      activeColor: 'light-dark({primary.700}, {primary.200})'
      // 50, 100, 200... : les nuances utilisées pour les états (hover, fond clair, etc.)
    }
  }
});
```

💡 On peut aussi changer la couleur en une ligne, sans toucher au preset, via `updatePrimaryPalette()` (utile pour un sélecteur de thème en direct) — mais pour une couleur de marque fixe, `definePreset` reste la solution la plus explicite et la plus facile à relire.

```ts
// app.config.ts
providePrimeNG({
  theme: { preset: MonPreset, options: { darkModeSelector: '.app-dark' } }
})
```

Tous les composants (`p-button` severity="primary" par défaut, `p-tag`, la couleur de focus des champs...) reprennent alors automatiquement la teinte de marque, dans les deux modes clair et sombre — c'est tout l'intérêt du système de tokens sémantiques : on ne touche qu'à une seule source de vérité.

## 11. Découper un gros composant en sous-composants

Angular n'a plus de "modules" au sens `NgModule` dans une app standalone : l'unité de découpage, c'est le **composant standalone** (et le **service**, pour l'état partagé). Le fichier `etudiants.html` était devenu touffu (formulaire + tableau + pagination + filtre, tout au même endroit) — la démarche pour l'alléger :

1. **Repérer les responsabilités distinctes** dans le template : ici, "ajouter un étudiant" (formulaire) et "afficher/éditer/supprimer la liste" (tableau) sont deux choses différentes qui n'ont pas besoin de vivre dans le même fichier.
2. **Créer un sous-composant standalone par responsabilité**, dans un sous-dossier du composant parent :
   ```
   components/etudiants/
   ├── etudiants.ts / .html / .css              ← orchestrateur (assemble les deux)
   ├── etudiant-message.service.ts               ← état partagé (le message de retour)
   ├── etudiant-formulaire/
   │   └── etudiant-formulaire.ts / .html         ← formulaire d'ajout (POST)
   └── etudiant-tableau/
       └── etudiant-tableau.ts / .html / .css     ← liste, édition, suppression, pagination
   ```
3. **Partager l'état commun via un service, pas des `@Input`/`@Output` en cascade.** Le formulaire et le tableau doivent tous les deux pouvoir déclencher le même message de succès/erreur affiché en haut de page. Plutôt que de faire remonter des événements custom vers le parent, un petit service dédié fait l'affaire :
   ```ts
   // etudiant-message.service.ts — PAS de providedIn: 'root'
   @Injectable()
   export class EtudiantMessageService {
     readonly texte = signal('');
     readonly severite = signal<'success' | 'error'>('success');
     afficher(texte: string, severite: 'success' | 'error' = 'success'): void { /* ... */ }
   }
   ```
   ```ts
   // etudiants.ts (le parent)
   @Component({
     providers: [EtudiantMessageService],   // ← scope: ce composant + ses enfants seulement
     imports: [Message, EtudiantFormulaire, EtudiantTableau],
     // ...
   })
   export class Etudiants {
     protected readonly messageService = inject(EtudiantMessageService);
   }
   ```
   Sans `providedIn: 'root'`, ce service n'existe que dans le sous-arbre du composant qui le déclare dans `providers`. Le formulaire et le tableau, en l'injectant, reçoivent **la même instance** (celle du parent) — c'est ce qui leur permet de communiquer sans se connaître directement. Le reste de l'application n'a même pas connaissance de ce service.
4. **Chaque sous-composant garde sa propre logique** (le tableau gère toujours `demarrerEdition`/`enregistrerEdition`/`supprimerEtudiant`, le formulaire gère toujours son `schema` de validation) — on ne fait que déplacer du code, pas le réécrire.

Résultat : `etudiants.html` (le parent) passe de ~130 lignes touffues à une quinzaine de lignes qui ne font qu'assembler deux blocs lisibles indépendamment.

## 12. Prochaines étapes

Le composant `/etudiants` (découpé), `/public-api` et la navbar servent de modèle. Pour aller plus loin :

1. Explorer d'autres composants utiles : `p-toast` (notifications flottantes, remplace le message inline), `p-select` (listes déroulantes), `p-confirmdialog` (remplace les `confirm()` natifs du navigateur).
2. Ajouter des filtres par colonne (`pTemplate="filter"`) en plus du filtre global.
3. Étendre `MonPreset` : couleur `surface` personnalisée, typographie, `borderRadius` par composant — voir la [doc theming PrimeNG](https://primeng.org/theming).
4. Appliquer le même découpage en sous-composants à `/public-api` si son template grossit à son tour.
