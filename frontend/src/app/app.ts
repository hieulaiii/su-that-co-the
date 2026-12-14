import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { BackendStatusBadge } from './features/system-status/backend-status-badge';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, BackendStatusBadge],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
