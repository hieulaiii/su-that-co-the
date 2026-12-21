import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { provideAppConfig } from '../config/app-config';
import { csrfInterceptor } from './csrf.interceptor';

describe('csrfInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([csrfInterceptor])),
        provideHttpClientTesting(),
        provideAppConfig({ apiBaseUrl: '' }),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('không đụng tới request GET', () => {
    firstValueFrom(http.get('/api/catalog'));
    backend.expectOne('/api/catalog').flush({});
  });

  it('chưa có cookie XSRF → lấy token trước, rồi mới gửi POST kèm header', async () => {
    const done = firstValueFrom(http.post('/api/auth/login', {}));

    const csrf = backend.expectOne('/api/auth/csrf');
    expect(csrf.request.method).toBe('GET');
    backend.expectNone('/api/auth/login'); // POST thật CHƯA được gửi

    document.cookie = 'XSRF-TOKEN=abc123; path=/'; // giả lập server đặt cookie
    csrf.flush(null, { status: 204, statusText: 'No Content' });

    const login = backend.expectOne('/api/auth/login');
    expect(login.request.headers.get('X-XSRF-TOKEN')).toBe('abc123');
    login.flush({});
    await done;
  });

  it('đã có cookie → gửi luôn, không gọi /csrf', () => {
    document.cookie = 'XSRF-TOKEN=san-co; path=/';
    firstValueFrom(http.post('/api/questions/x/quiz/check', {}));

    const req = backend.expectOne('/api/questions/x/quiz/check');
    expect(req.request.headers.get('X-XSRF-TOKEN')).toBe('san-co');
    req.flush({});
  });
});
