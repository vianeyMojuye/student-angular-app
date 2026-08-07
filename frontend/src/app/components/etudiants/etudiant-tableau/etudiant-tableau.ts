import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Card } from 'primeng/card';
import { Tag } from 'primeng/tag';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { ApiService } from '../../../services/api.service';
import { Etudiant } from '../../../models/etudiant';
import { EtudiantMessageService } from '../etudiant-message.service';

@Component({
  selector: 'app-etudiant-tableau',
  standalone: true,
  imports: [FormsModule, TableModule, Button, InputText, Card, Tag, IconField, InputIcon],
  templateUrl: './etudiant-tableau.html',
  styleUrl: './etudiant-tableau.css'
})
export class EtudiantTableau implements OnInit {

  private apiService = inject(ApiService);
  private messageService = inject(EtudiantMessageService);

  // etudiants/chargement/erreur viennent du service : dès qu'un autre
  // composant modifie les données (create/update/delete), ce composant
  // se rafraîchit tout seul, sans appel réseau supplémentaire.
  protected readonly etudiants  = this.apiService.etudiants;
  protected readonly chargement = this.apiService.chargement;
  protected readonly erreur     = this.apiService.erreur;

  // Copie de travail de l'étudiant en cours d'édition (null = aucune édition en cours)
  etudiantEnEdition: Etudiant | null = null;

  ngOnInit(): void {
    this.apiService.chargerTous();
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
        this.messageService.afficher(`"${maj.nom}" modifié avec succès !`, 'success');
        this.etudiantEnEdition = null;
      },
      error: () => this.messageService.afficher('Erreur lors de la modification.', 'error')
    });
  }

  supprimerEtudiant(id: number, nom: string): void {
    if (!confirm(`Supprimer "${nom}" ?`)) return;
    this.apiService.delete(id).subscribe({
      next: () => this.messageService.afficher(`"${nom}" supprimé.`, 'success'),
      error: () => this.messageService.afficher('Erreur lors de la suppression.', 'error')
    });
  }

  severiteNote(note: number): 'success' | 'warn' | 'danger' {
    if (note >= 16) return 'success';
    if (note >= 12) return 'warn';
    return 'danger';
  }
}
