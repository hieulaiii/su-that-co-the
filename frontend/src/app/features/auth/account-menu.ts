import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { injectAuth } from '../../core/auth/auth-store';

/** Góc phải header: "Đăng nhập" cho khách, tên + "Đăng xuất" khi đã đăng nhập. */
@Component({
  selector: 'app-account-menu',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (auth.status()) {
      @case ('signed-in') {
        <a routerLink="/tien-do" class="link">Tiến độ</a>
        <span class="name" [title]="auth.user()?.email">{{ auth.user()?.displayName }}</span>
        <button type="button" class="link" (click)="logout()">Đăng xuất</button>
      }
      @case ('guest') {
        <a routerLink="/dang-nhap" [queryParams]="{ tiep: returnUrl() }" class="link">Đăng nhập</a>
      }
      @default {
        <!-- checking: để trống thay vì nháy chữ "Đăng nhập" rồi đổi thành tên -->
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-height: 1.5rem;
      font-size: 0.95rem;
    }
    .name {
      max-width: 12rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 500;
    }
    .link {
      white-space: nowrap;
      font: inherit;
      padding: 0;
      border: 0;
      background: none;
      color: var(--accent-ink);
      text-decoration: underline;
      text-underline-offset: 3px;
      cursor: pointer;
    }
    .link:focus-visible {
      outline: 2px solid var(--focus);
      outline-offset: 2px;
    }
  `,
})
export class AccountMenu {
  protected readonly auth = injectAuth();
  protected readonly router = inject(Router);

  /** Đang ở chính trang đăng nhập/đăng ký thì không cần "quay lại" đó sau khi đăng nhập. */
  protected returnUrl(): string | null {
    const url = this.router.url;
    return url.startsWith('/dang-nhap') || url.startsWith('/dang-ky') ? null : url;
  }

  protected async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/');
  }
}
