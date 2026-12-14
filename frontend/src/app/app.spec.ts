import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { provideAppConfig } from './core/config/app-config';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppConfig({ apiBaseUrl: '' }),
      ],
    });
  });

  it('hiển thị header có logo và badge trạng thái backend', () => {
    const fixture = TestBed.createComponent(App);
    TestBed.tick();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.logo')?.textContent).toContain('BodyAtlas');
    expect(el.querySelector('app-backend-status-badge')).not.toBeNull();
  });
});
