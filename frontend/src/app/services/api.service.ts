import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Etudiant } from '../models/etudiant';

@Injectable({ providedIn: 'root' })
export class ApiService {

  private http = inject(HttpClient);
  private url  = 'http://localhost:3000/etudiants';

  // ── État centralisé sous forme de signals ─────────────────────
  // Tout composant qui lit ces signals (etudiants(), chargement()...)
  // se met à jour instantanément dès que l'état change ici, sans
  // avoir besoin de re-souscrire ou de synchroniser un tableau local.
  private readonly _etudiants  = signal<Etudiant[]>([]);
  private readonly _chargement = signal(false);
  private readonly _erreur     = signal<string | null>(null);

  readonly etudiants  = this._etudiants.asReadonly();
  readonly chargement = this._chargement.asReadonly();
  readonly erreur     = this._erreur.asReadonly();

  // GET /etudiants → récupérer toute la liste et remplir le signal
  chargerTous(): void {
    this._chargement.set(true);
    this._erreur.set(null);
    this.http.get<Etudiant[]>(this.url).subscribe({
      next: (data) => {
        this._etudiants.set(data);
        this._chargement.set(false);
      },
      error: () => {
        this._erreur.set('Erreur : json-server est-il démarré sur le port 3000 ?');
        this._chargement.set(false);
      }
    });
  }

  // GET /etudiants/:id → récupérer un seul étudiant
  getById(id: number): Observable<Etudiant> {
    return this.http.get<Etudiant>(`${this.url}/${id}`);
  }

  // POST /etudiants → ajouter un étudiant et l'insérer dans le signal
  create(etudiant: Etudiant): Observable<Etudiant> {
    return this.http.post<Etudiant>(this.url, etudiant).pipe(
      tap(cree => this._etudiants.update(liste => [...liste, cree]))
    );
  }

  // PUT /etudiants/:id → modifier un étudiant et mettre à jour le signal
  update(id: number, etudiant: Etudiant): Observable<Etudiant> {
    return this.http.put<Etudiant>(`${this.url}/${id}`, etudiant).pipe(
      tap(maj => this._etudiants.update(liste => liste.map(e => e.id === id ? maj : e)))
    );
  }

  // DELETE /etudiants/:id → supprimer un étudiant et le retirer du signal
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(
      tap(() => this._etudiants.update(liste => liste.filter(e => e.id !== id)))
    );
  }
}
