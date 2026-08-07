import { Component, inject } from '@angular/core';
import { Message } from 'primeng/message';
import { EtudiantMessageService } from './etudiant-message.service';
import { EtudiantFormulaire } from './etudiant-formulaire/etudiant-formulaire';
import { EtudiantTableau } from './etudiant-tableau/etudiant-tableau';

// Composant "orchestrateur" : il n'a plus de logique métier lui-même,
// il assemble le formulaire et le tableau, et affiche le message
// partagé (EtudiantMessageService) émis par l'un ou l'autre.
@Component({
  selector: 'app-etudiants',
  standalone: true,
  imports: [Message, EtudiantFormulaire, EtudiantTableau],
  providers: [EtudiantMessageService],
  templateUrl: './etudiants.html',
  styleUrl: './etudiants.css'
})
export class Etudiants {
  protected readonly messageService = inject(EtudiantMessageService);
}
