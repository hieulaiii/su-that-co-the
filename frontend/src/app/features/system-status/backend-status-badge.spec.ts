import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideAppConfig } from '../../core/config/app-config';
import { BackendStatusBadge } from './backend-status-badge';

describe('BackendStatusBadge', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BackendStatusBadge],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppConfig({ apiBaseUrl: '' }),
      ],
    });
  });

  it('hiện "hoạt động" khi backend UP', async () => {
    const fixture = TestBed.createComponent(BackendStatusBadge);
    // Chỉ render + chạy effect một vòng. Không dùng whenStable() ở đây vì nó chờ cả
    // request HTTP đang treo — request đó chỉ kết thúc khi ta flush bên dưới.
    TestBed.tick();

    TestBed.inject(HttpTestingController).expectOne('/actuator/health').flush({ status: 'UP' });
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.dataset['status']).toBe('up');
    expect(el.textContent).toContain('hoạt động');
    expect(el.querySelector('button')).toBeNull();
  });

  it('hiện nút "Thử lại" khi backend lỗi', async () => {
    const fixture = TestBed.createComponent(BackendStatusBadge);
    // Chỉ render + chạy effect một vòng. Không dùng whenStable() ở đây vì nó chờ cả
    // request HTTP đang treo — request đó chỉ kết thúc khi ta flush bên dưới.
    TestBed.tick();

    TestBed.inject(HttpTestingController)
      .expectOne('/actuator/health')
      .flush(null, { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();

    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(button?.textContent).toContain('Thử lại');
  });
});
