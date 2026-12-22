import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthStore } from '../auth/auth-store';
import { provideAppConfig } from '../config/app-config';
import { LearningProgress } from './learning-progress';

describe('LearningProgress', () => {
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppConfig({ apiBaseUrl: '' }),
      ],
    });
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  async function signIn() {
    const auth = TestBed.inject(AuthStore);
    const done = auth.refresh();
    backend
      .expectOne('/api/me')
      .flush({ id: 1, email: 'a@b.vn', displayName: 'A', roles: ['USER'] });
    await done;
  }

  it('khách: không gửi request nào', () => {
    const progress = TestBed.inject(LearningProgress);
    progress.markRead('vi-sao-bi-can-thi');
    TestBed.tick();
    expect(progress.overview.status()).toBe('idle');
    backend.expectNone('/api/me/progress');
  });

  it('đã đăng nhập: tải tiến độ, đánh dấu đã đọc bằng PUT rồi tải lại', async () => {
    await signIn();
    const progress = TestBed.inject(LearningProgress);
    TestBed.tick();
    backend.expectOne('/api/me/progress').flush({ lessons: [] });
    // httpResource xử lý kết quả ở microtask; reload() lúc còn "loading" sẽ bị bỏ qua
    await Promise.resolve();
    expect(progress.overview.status()).toBe('resolved');

    progress.markRead('vi-sao-bi-can-thi');
    const put = backend.expectOne('/api/me/progress/vi-sao-bi-can-thi');
    expect(put.request.method).toBe('PUT');
    put.flush(null, { status: 204, statusText: 'No Content' });

    TestBed.tick();
    backend.expectOne('/api/me/progress').flush({ lessons: [] });
  });
});
