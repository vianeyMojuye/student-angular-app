import { Component, OnInit, inject, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { form, schema, submit, required, min, max, email, FormField } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { Etudiant } from '../../models/etudiant';

// ── Schéma de validation du formulaire d'ajout (Signal Forms, Angular 21) ──
const etudiantSchema = schema<Etudiant>((p) => {
  required(p.nom,     { message: 'Le nom est requis.' });
  required(p.matiere, { message: 'La matière est requise.' });
  required(p.email,   { message: "L'email est requis." });
  email(p.email,      { message: 'Format email invalide (ex: jean@ecole.fr).' });
  min(p.note, 0,       { message: 'La note doit être ≥ 0.' });
  max(p.note, 20,      { message: 'La note doit être ≤ 20.' });
});

@Component({
  selector: 'app-etudiants',
  standalone: true,
  imports: [FormsModule, NgClass, FormField],
  templateUrl: './etudiants.html',
  styleUrl: './etudiants.css'
})
export class Etudiants implements OnInit {

  private apiService = inject(ApiService);

  // ── Signals exposés directement au template ────────────────────
  // etudiants/chargement viennent du service : dès qu'un autre
  // composant modifie les données (create/update/delete), ce
  // composant se rafraîchit tout seul, sans appel réseau supplémentaire.
  protected readonly etudiants  = this.apiService.etudiants;
  protected readonly chargement = this.apiService.chargement;
  protected readonly erreur     = this.apiService.erreur;

  protected readonly message = signal('');

  // Modèle du formulaire d'ajout : un WritableSignal, requis par form()
  protected readonly nouvelEtudiant = signal<Etudiant>({ nom: '', matiere: '', note: 0, email: '' });
  protected readonly nouvelEtudiantForm = form(this.nouvelEtudiant, etudiantSchema);

  // Copie de travail de l'étudiant en cours d'édition (null = aucune édition en cours)
  etudiantEnEdition: Etudiant | null = null;

  ngOnInit(): void {
    this.chargerEtudiants();
  }

  chargerEtudiants(): void {
    this.apiService.chargerTous();
  }

  async ajouterEtudiant(): Promise<void> {
    // submit() marque tous les champs "touched" (affichage des erreurs) et
    // n'exécute l'action que si le formulaire est valide.
    await submit(this.nouvelEtudiantForm, async () => {
      try {
        const cree = await firstValueFrom(this.apiService.create(this.nouvelEtudiant()));
        this.message.set(`"${cree.nom}" ajouté avec succès !`);
        this.nouvelEtudiant.set({ nom: '', matiere: '', note: 0, email: '' });
        setTimeout(() => this.message.set(''), 3000);
      } catch {
        this.message.set('Erreur lors de l\'ajout.');
      }
      return undefined;
    });
  }

  demarrerEdition(e: Etudiant): void {
    this.etudiantEnEdition = { ...e };
  }

  annulerEdition(): void {
    this.etudiantEnEdition = null;
  }

  enregistrerEdition(): void {
    const e = this.etudiantEnEdition;
    if (!e || !e.id || !e.nom || !e.matiere) return;
    this.apiService.update(e.id, e).subscribe({
      next: (maj) => {
        this.message.set(`"${maj.nom}" modifié avec succès !`);
        this.etudiantEnEdition = null;
        setTimeout(() => this.message.set(''), 3000);
      },
      error: () => this.message.set('Erreur lors de la modification.')
    });
  }

  supprimerEtudiant(id: number, nom: string): void {
    if (!confirm(`Supprimer "${nom}" ?`)) return;
    this.apiService.delete(id).subscribe({
      next: () => {
        this.message.set(`"${nom}" supprimé.`);
        setTimeout(() => this.message.set(''), 3000);
      },
      error: () => this.message.set('Erreur lors de la suppression.')
    });
  }

  couleurNote(note: number): string {
    if (note >= 16) return 'note-bien';
    if (note >= 12) return 'note-moyen';
    return 'note-faible';
  }
}
