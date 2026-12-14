import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideAppConfig } from '../../core/config/app-config';
import { BackendHealth, SLOW_RESPONSE_MS, injectBackendHealth } from './inject-backend-health';

describe('injectBackendHealth', () => {
  let httpMock: HttpTestingController;
  let health: BackendHealth;

  /** Cho các effect/resource chạy xong một vòng (thay cho zone.js trong app zoneless). */
  const settle = () => TestBed.inject(ApplicationRef).tick();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppConfig({ apiBaseUrl: 'https://api.test' }),
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
    // Hook phải được gọi trong injection context, giống như trong component.
    health = TestBed.runInInjectionContext(() => injectBackendHealth());
    settle();
  });

  afterEach(() => {
    httpMock.verify();
    vi.useRealTimers();
  });

  it('gọi đúng endpoint health và báo "checking" khi đang chờ', () => {
    httpMock.expectOne('https://api.test/actuator/health');
    expect(health.status()).toBe('checking');
  });

  it('báo "up" khi backend trả status UP', async () => {
    httpMock.expectOne('https://api.test/actuator/health').flush({ status: 'UP' });
    await TestBed.inject(ApplicationRef).whenStable();
    expect(health.status()).toBe('up');
  });

  it('báo "down" khi backend trả lỗi 503', async () => {
    httpMock
      .expectOne('https://api.test/actuator/health')
      .flush({ status: 'DOWN' }, { status: 503, statusText: 'Service Unavailable' });
    await TestBed.inject(ApplicationRef).whenStable();
    expect(health.status()).toBe('down');
  });

  it('reload() gửi lại request', async () => {
    httpMock.expectOne('https://api.test/actuator/health').error(new ProgressEvent('error'));
    await TestBed.inject(ApplicationRef).whenStable();
    expect(health.status()).toBe('down');

    health.reload();
    settle();
    httpMock.expectOne('https://api.test/actuator/health').flush({ status: 'UP' });
    await TestBed.inject(ApplicationRef).whenStable();
    expect(health.status()).toBe('up');
  });

  it('chuyển sang "waking" khi phản hồi chậm hơn ngưỡng', () => {
    vi.useFakeTimers();
    // Tạo lại hook sau khi bật fake timers để setTimeout bên trong dùng đồng hồ giả.
    httpMock.expectOne('https://api.test/actuator/health').flush({ status: 'UP' });
    const slow = TestBed.runInInjectionContext(() => injectBackendHealth());
    settle();

    vi.advanceTimersByTime(SLOW_RESPONSE_MS + 1);
    settle();

    expect(slow.status()).toBe('waking');
    httpMock.expectOne('https://api.test/actuator/health').flush({ status: 'UP' });
  });
});
