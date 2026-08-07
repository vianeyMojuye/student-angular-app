import { Injectable, signal } from '@angular/core';

// Pas de `providedIn: 'root'` : ce service est fourni dans les `providers`
// du composant `Etudiants` (voir etudiants.ts), donc partagé uniquement
// entre ce composant et ses enfants (formulaire + tableau) — pas besoin
// qu'il soit connu du reste de l'application.
@Injectable()
export class EtudiantMessageService {

  readonly texte    = signal('');
  readonly severite = signal<'success' | 'error'>('success');

  afficher(texte: string, severite: 'success' | 'error' = 'success'): void {
    this.texte.set(texte);
    this.severite.set(severite);
    setTimeout(() => this.texte.set(''), 3000);
  }
}
