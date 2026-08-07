import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Card } from 'primeng/card';
import { Tag } from 'primeng/tag';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';

interface UserPublic {
  id:      number;
  name:    string;
  email:   string;
  phone:   string;
  website: string;
  company: { name: string };
}

@Component({
  selector: 'app-public-api',
  standalone: true,
  imports: [FormsModule, Button, InputText, Card, Tag, IconField, InputIcon],
  templateUrl: './public-api.html',
  styleUrl: './public-api.css'
})
export class PublicApi implements OnInit {

  private http = inject(HttpClient);

  private readonly users = signal<UserPublic[]>([]);
  private readonly userUnique = signal<UserPublic | null>(null);

  readonly recherche     = signal('');
  readonly chargement    = signal(false);
  readonly dernierAppel  = signal('');
  readonly dernierStatut = signal(0);

  // usersFiltres se recalcule automatiquement dès que users(),
  // userUnique() ou recherche() changent — pas de méthode à
  // rappeler manuellement, l'affichage est toujours à jour.
  readonly usersFiltres = computed(() => {
    const source = this.userUnique() ? [this.userUnique()!] : this.users();
    const t = this.recherche().toLowerCase();
    if (!t) return source;
    return source.filter(u =>
      u.name.toLowerCase().includes(t) || u.email.toLowerCase().includes(t)
    );
  });

  ngOnInit(): void { this.chargerUsers(); }

  chargerUsers(): void {
    this.chargement.set(true);
    this.userUnique.set(null);
    this.dernierAppel.set('GET https://jsonplaceholder.typicode.com/users');
    this.http.get<UserPublic[]>('https://jsonplaceholder.typicode.com/users').subscribe({
      next: (data) => {
        this.users.set(data);
        this.chargement.set(false);
        this.dernierStatut.set(200);
      },
      error: () => { this.chargement.set(false); this.dernierStatut.set(500); }
    });
  }

  chargerUserParId(id: number): void {
    this.chargement.set(true);
    this.dernierAppel.set(`GET https://jsonplaceholder.typicode.com/users/${id}`);
    this.http.get<UserPublic>(`https://jsonplaceholder.typicode.com/users/${id}`).subscribe({
      next: (user) => {
        this.userUnique.set(user);
        this.chargement.set(false);
        this.dernierStatut.set(200);
      },
      error: () => { this.chargement.set(false); this.dernierStatut.set(500); }
    });
  }

  filtrer(valeur: string): void {
    this.recherche.set(valeur);
  }

  reinitialiser(): void {
    this.recherche.set('');
    this.chargerUsers();
  }
}
