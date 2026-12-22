import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { provideAppConfig } from '../../core/config/app-config';
import LoginPage from './login-page';

describe('LoginPage', () => {
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppConfig({ apiBaseUrl: '' }),
      ],
    });
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  function setup() {
    const fixture = TestBed.createComponent(LoginPage);
    fixture.componentRef.setInput('tiep', '/hoi/vi-sao-can-thi');
    TestBed.tick();
    const el = fixture.nativeElement as HTMLElement;
    const type = (selector: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const submit = () =>
      el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    return { el, type, submit };
  }

  it('bấm gửi khi form trống → hiện lỗi từng ô, KHÔNG gọi server', () => {
    const { el, submit } = setup();

    submit();
    TestBed.tick();

    expect(el.querySelectorAll('.field-error').length).toBe(2);
    backend.expectNone('/api/auth/login');
  });

  it('đăng nhập đúng → cập nhật AuthStore và quay về trang trước đó', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const { type, submit } = setup();
    type('input[type=email]', 'an@example.com');
    type('input[type=password]', 'mat-khau-du-dai');

    submit();
    backend
      .expectOne('/api/auth/login')
      .flush({ id: 1, email: 'an@example.com', displayName: 'An', roles: ['USER'] });
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/hoi/vi-sao-can-thi'));

    expect(TestBed.inject(AuthStore).status()).toBe('signed-in');
  });

  it('sai mật khẩu → hiện câu lỗi của server', async () => {
    const { el, type, submit } = setup();
    type('input[type=email]', 'an@example.com');
    type('input[type=password]', 'sai');

    submit();
    backend
      .expectOne('/api/auth/login')
      .flush(
        { detail: 'Email hoặc mật khẩu không đúng.' },
        { status: 401, statusText: 'Unauthorized' },
      );

    await vi.waitFor(() => {
      TestBed.tick();
      expect(el.querySelector('[role=alert]')?.textContent).toContain(
        'Email hoặc mật khẩu không đúng.',
      );
    });
  });
});
