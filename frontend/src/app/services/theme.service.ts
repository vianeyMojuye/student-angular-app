import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'theme-dark';
const DARK_CLASS = 'app-dark';

// Service partagé : un seul état "mode sombre" pour toute l'application,
// synchronisé avec la classe CSS lue par PrimeNG (darkModeSelector) et
// persisté pour survivre à un rechargement de page.
@Injectable({ providedIn: 'root' })
export class ThemeService {

  readonly dark = signal(this.lireEtatInitial());

  constructor() {
    this.appliquer(this.dark());
  }

  basculer(): void {
    const nouveauEtat = !this.dark();
    this.dark.set(nouveauEtat);
    this.appliquer(nouveauEtat);
    localStorage.setItem(STORAGE_KEY, String(nouveauEtat));
  }

  private lireEtatInitial(): boolean {
    const sauvegarde = localStorage.getItem(STORAGE_KEY);
    // Pas de préférence enregistrée → l'app démarre en sombre (design par défaut du projet).
    return sauvegarde !== null ? sauvegarde === 'true' : true;
  }

  private appliquer(estSombre: boolean): void {
    document.documentElement.classList.toggle(DARK_CLASS, estSombre);
  }
}
