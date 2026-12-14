import { httpResource } from '@angular/common/http';
import { Signal, assertInInjectionContext, computed, inject } from '@angular/core';
import { APP_CONFIG } from '../../core/config/app-config';
import { injectDelayedFlag } from '../../shared/reactivity/inject-delayed-flag';

/** Body tối thiểu mà Spring Boot Actuator trả về ở /actuator/health. */
export interface HealthResponse {
  readonly status: 'UP' | 'DOWN' | 'OUT_OF_SERVICE' | 'UNKNOWN';
}

export type BackendStatus = 'checking' | 'waking' | 'up' | 'down';

export interface BackendHealth {
  readonly status: Signal<BackendStatus>;
  readonly reload: () => void;
}

/** Quá ngưỡng này mà chưa có phản hồi → coi như backend đang "thức dậy". */
export const SLOW_RESPONSE_MS = 3_000;

/**
 * "Custom hook" kiểu React cho Angular: gọi trong field initializer của component.
 *
 *   readonly health = injectBackendHealth();
 *
 * - Không cần service + subscribe/unsubscribe: `httpResource` tự gọi HTTP,
 *   tự huỷ request khi component bị huỷ, và expose trạng thái dưới dạng signal.
 * - Component chỉ thấy một API nhỏ (`status`, `reload`), không thấy HttpClient.
 * - Test bằng HttpTestingController như bình thường vì vẫn đi qua HttpClient.
 */
export function injectBackendHealth(): BackendHealth {
  assertInInjectionContext(injectBackendHealth);

  const { apiBaseUrl } = inject(APP_CONFIG);
  const health = httpResource<HealthResponse>(() => `${apiBaseUrl}/actuator/health`);
  const isSlow = injectDelayedFlag(health.isLoading, SLOW_RESPONSE_MS);

  const status = computed<BackendStatus>(() => {
    if (health.isLoading()) {
      return isSlow() ? 'waking' : 'checking';
    }
    if (health.error()) {
      return 'down';
    }
    return health.value()?.status === 'UP' ? 'up' : 'down';
  });

  return { status, reload: () => health.reload() };
}
