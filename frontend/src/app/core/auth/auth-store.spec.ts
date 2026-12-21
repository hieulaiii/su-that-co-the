import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideAppConfig } from '../config/app-config';
import { AuthError, AuthStore } from './auth-store';
import { Me } from './auth.models';

const AN: Me = { id: 1, email: 'an@example.com', displayName: 'An', roles: ['USER'] };

describe('AuthStore', () => {
  let store: AuthStore;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppConfig({ apiBaseUrl: '' }),
      ],
    });
    store = TestBed.inject(AuthStore);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('lúc đầu là "checking" cho tới khi server trả lời', () => {
    expect(store.status()).toBe('checking');
    expect(store.user()).toBeNull();
  });

  it('refresh: /api/me trả 200 → signed-in', async () => {
    const done = store.refresh();
    backend.expectOne('/api/me').flush(AN);
    await done;

    expect(store.status()).toBe('signed-in');
    expect(store.user()?.displayName).toBe('An');
  });

  it('refresh: /api/me trả 401 → guest (không ném lỗi)', async () => {
    const done = store.refresh();
    backend.expectOne('/api/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    await done;

    expect(store.status()).toBe('guest');
  });

  it('login sai → ném AuthError với câu chữ từ ProblemDetail của server', async () => {
    const done = store.login({ email: 'an@example.com', password: 'sai' });
    backend
      .expectOne('/api/auth/login')
      .flush(
        { detail: 'Email hoặc mật khẩu không đúng.' },
        { status: 401, statusText: 'Unauthorized' },
      );

    await expect(done).rejects.toEqual(new AuthError('Email hoặc mật khẩu không đúng.'));
  });

  it('login đúng → signed-in; logout → guest', async () => {
    const login = store.login({ email: 'an@example.com', password: 'dung-mat-khau' });
    backend.expectOne('/api/auth/login').flush(AN);
    await login;
    expect(store.status()).toBe('signed-in');

    const logout = store.logout();
    backend.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await logout;
    expect(store.status()).toBe('guest');
  });

  it('lỗi 500 → không lộ chi tiết kỹ thuật', async () => {
    const done = store.register({ email: 'a@b.vn', password: '0123456789', displayName: 'A' });
    backend
      .expectOne('/api/auth/register')
      .flush({ detail: 'NullPointerException ...' }, { status: 500, statusText: 'Error' });

    await expect(done).rejects.toEqual(
      new AuthError('Có lỗi xảy ra phía máy chủ. Vui lòng thử lại.'),
    );
  });
});
