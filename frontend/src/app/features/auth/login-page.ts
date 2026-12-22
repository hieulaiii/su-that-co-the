import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormField, email, form, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { AuthError, injectAuth } from '../../core/auth/auth-store';
import { safeReturnUrl } from './safe-return-url';

/**
 * Trang đăng nhập — Signal Forms (Angular 22): model là một signal thường,
 * `form()` sinh ra cây field có sẵn trạng thái (value, errors, touched, submitting...).
 * Không FormGroup/FormControl, không subscribe.
 */
@Component({
  selector: 'app-login-page',
  imports: [FormField, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './auth-form.scss',
  template: `
    <section class="card" aria-labelledby="login-title">
      <h1 id="login-title">Đăng nhập</h1>
      <p class="lead">Để lưu bài đã học và kết quả quiz trên mọi thiết bị.</p>

      <form novalidate (submit)="onSubmit($event)">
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
            autocomplete="current-password"
            [formField]="f.password"
            [attr.aria-invalid]="showError(f.password)"
          />
          @if (showError(f.password)) {
            <span class="field-error">Nhập mật khẩu.</span>
          }
        </label>

        @if (serverError(); as message) {
          <p class="form-error" role="alert">{{ message }}</p>
        }

        <button type="submit" [disabled]="f().submitting()">
          {{ f().submitting() ? 'Đang đăng nhập…' : 'Đăng nhập' }}
        </button>
      </form>

      <p class="switch">
        Chưa có tài khoản?
        <a routerLink="/dang-ky" [queryParams]="{ tiep: tiep() }">Tạo tài khoản</a>
      </p>
    </section>
  `,
})
export default class LoginPage {
  private readonly auth = injectAuth();
  private readonly router = inject(Router);

  /** ?tiep=/hoi/... — trang muốn quay lại sau khi đăng nhập (route query param → input nhờ withComponentInputBinding) */
  readonly tiep = input<string>();

  private readonly model = signal({ email: '', password: '' });
  protected readonly f = form(this.model, (p) => {
    required(p.email);
    email(p.email);
    required(p.password);
  });
  protected readonly serverError = signal<string | null>(null);

  /** Chỉ báo lỗi sau khi người dùng đã chạm vào ô (hoặc bấm gửi) — không la đỏ ngay khi mở trang. */
  protected showError(field: typeof this.f.email): boolean {
    return field().touched() && field().invalid();
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.serverError.set(null);
    // submit(): đánh dấu mọi ô là touched; chỉ chạy action khi form hợp lệ; bật/tắt submitting() giúp ta
    await submit(this.f, async () => {
      try {
        await this.auth.login(this.model());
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
