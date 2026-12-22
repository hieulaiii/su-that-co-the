import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import {
  FormField,
  email,
  form,
  maxLength,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { AuthError, injectAuth } from '../../core/auth/auth-store';
import { safeReturnUrl } from './safe-return-url';

/** Giới hạn khớp với RegisterRequest ở backend. Kiểm tra ở FE chỉ để báo lỗi nhanh; BE vẫn kiểm tra lại. */
export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 64;
export const NAME_MAX = 60;

@Component({
  selector: 'app-register-page',
  imports: [FormField, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './auth-form.scss',
  template: `
    <section class="card" aria-labelledby="register-title">
      <h1 id="register-title">Tạo tài khoản</h1>
      <p class="lead">Miễn phí. Chỉ cần email, không cần xác minh số điện thoại.</p>

      <form novalidate (submit)="onSubmit($event)">
        <label>
          Tên hiển thị
          <input
            type="text"
            autocomplete="nickname"
            [formField]="f.displayName"
            [attr.aria-invalid]="showError(f.displayName)"
          />
          @if (showError(f.displayName)) {
            <span class="field-error">Nhập tên, tối đa {{ nameMax }} ký tự.</span>
          }
        </label>

        <label>
          Email
          <input
            type="email"
            autocomplete="email"
            [formField]="f.email"
            [attr.aria-invalid]="showError(f.email)"
          />
          @if (showError(f.email)) {
            <span class="field-error">Nhập email hợp lệ, ví dụ ban@example.com.</span>
          }
        </label>

        <label>
          Mật khẩu
          <input
            type="password"
            autocomplete="new-password"
            [formField]="f.password"
            [attr.aria-invalid]="showError(f.password)"
          />
          @if (showError(f.password)) {
            <span class="field-error"
              >Mật khẩu cần từ {{ passwordMin }} đến {{ passwordMax }} ký tự.</span
            >
          } @else {
            <span class="hint"
              >Ít nhất {{ passwordMin }} ký tự. Một câu dễ nhớ là mật khẩu tốt.</span
            >
          }
        </label>

        @if (serverError(); as message) {
          <p class="form-error" role="alert">{{ message }}</p>
        }

        <button type="submit" [disabled]="f().submitting()">
          {{ f().submitting() ? 'Đang tạo tài khoản…' : 'Tạo tài khoản' }}
        </button>
      </form>

      <p class="switch">
        Đã có tài khoản? <a routerLink="/dang-nhap" [queryParams]="{ tiep: tiep() }">Đăng nhập</a>
      </p>
    </section>
  `,
})
export default class RegisterPage {
  private readonly auth = injectAuth();
  private readonly router = inject(Router);

  readonly tiep = input<string>();

  protected readonly passwordMin = PASSWORD_MIN;
  protected readonly passwordMax = PASSWORD_MAX;
  protected readonly nameMax = NAME_MAX;

  private readonly model = signal({ displayName: '', email: '', password: '' });
  protected readonly f = form(this.model, (p) => {
    required(p.displayName);
    maxLength(p.displayName, NAME_MAX);
    required(p.email);
    email(p.email);
    required(p.password);
    minLength(p.password, PASSWORD_MIN);
    maxLength(p.password, PASSWORD_MAX);
  });
  protected readonly serverError = signal<string | null>(null);

  protected showError(field: typeof this.f.email): boolean {
    return field().touched() && field().invalid();
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.serverError.set(null);
    await submit(this.f, async () => {
      try {
        await this.auth.register(this.model());
        await this.router.navigateByUrl(safeReturnUrl(this.tiep()));
      } catch (error) {
        this.serverError.set(
          error instanceof AuthError ? error.message : 'Có lỗi xảy ra. Vui lòng thử lại.',
        );
      }
      return undefined;
    });
  }
}
