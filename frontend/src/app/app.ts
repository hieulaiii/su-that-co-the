import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AccountMenu } from './features/auth/account-menu';
import { BackendStatusBadge } from './features/system-status/backend-status-badge';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, BackendStatusBadge, AccountMenu],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
