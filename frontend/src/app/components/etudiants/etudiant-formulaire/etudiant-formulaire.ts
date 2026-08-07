import { Component, inject, signal } from '@angular/core';
import { form, schema, submit, required, min, max, email, FormField } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Card } from 'primeng/card';
import { Tag } from 'primeng/tag';
import { ApiService } from '../../../services/api.service';
import { Etudiant } from '../../../models/etudiant';
import { EtudiantMessageService } from '../etudiant-message.service';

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
  selector: 'app-etudiant-formulaire',
  standalone: true,
  imports: [FormField, Button, InputText, Card, Tag],
  templateUrl: './etudiant-formulaire.html'
})
export class EtudiantFormulaire {

  private apiService = inject(ApiService);
  private messageService = inject(EtudiantMessageService);

  // Modèle du formulaire d'ajout : un WritableSignal, requis par form()
  protected readonly nouvelEtudiant = signal<Etudiant>({ nom: '', matiere: '', note: 0, email: '' });
  protected readonly nouvelEtudiantForm = form(this.nouvelEtudiant, etudiantSchema);

  async ajouter(): Promise<void> {
    // submit() marque tous les champs "touched" (affichage des erreurs) et
    // n'exécute l'action que si le formulaire est valide.
    await submit(this.nouvelEtudiantForm, async () => {
      try {
        const cree = await firstValueFrom(this.apiService.create(this.nouvelEtudiant()));
        this.messageService.afficher(`"${cree.nom}" ajouté avec succès !`, 'success');
        this.nouvelEtudiant.set({ nom: '', matiere: '', note: 0, email: '' });
      } catch {
        this.messageService.afficher("Erreur lors de l'ajout.", 'error');
      }
      return undefined;
    });
  }
}
