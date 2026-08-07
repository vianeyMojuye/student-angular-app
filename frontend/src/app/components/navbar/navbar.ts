import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Toolbar } from 'primeng/toolbar';
import { ButtonDirective } from 'primeng/button';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, Toolbar, ButtonDirective, Button, Tag],
  templateUrl: './navbar.html'
})
export class Navbar {
  protected readonly themeService = inject(ThemeService);
}
