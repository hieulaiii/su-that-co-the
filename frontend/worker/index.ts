/**
 * Cloudflare Worker: cho frontend và API dùng CHUNG MỘT DOMAIN.
 *
 *   trình duyệt ──► bodyatlas.<...>.workers.dev
 *                     ├─ /api/*, /actuator/*  → Worker này → fetch tới Render (backend)
 *                     └─ mọi đường dẫn khác   → file tĩnh Angular (không chạy Worker)
 *
 * Vì sao cần? Cookie đăng nhập là httpOnly + SameSite=Lax. Nếu API nằm ở domain khác (onrender.com),
 * trình duyệt coi đó là cookie bên thứ ba và nhiều trình duyệt (Safari, Chrome mới) chặn nó.
 * Cùng domain thì cookie là "first-party", không cần CORS, không cần SameSite=None.
 */

interface Env {
  readonly ASSETS: { fetch(request: Request): Promise<Response> };
  readonly BACKEND_ORIGIN?: string;
}

export function isBackendPath(pathname: string): boolean {
  return pathname.startsWith('/api/') || pathname.startsWith('/actuator/');
}

/** Tạo request gửi tới backend: giữ nguyên method, header (có Cookie), body; chỉ đổi host. */
export function toBackendRequest(request: Request, backendOrigin: string): Request {
  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, backendOrigin);
  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.set('X-Forwarded-Host', url.host);
  headers.set('X-Forwarded-Proto', url.protocol.replace(':', ''));
  // new Request(url, request): cách chuẩn để "copy" request (method, body dạng stream) sang URL mới
  const copy = new Request(target, request);
  return new Request(copy, {
    headers,
    redirect: 'manual', // để trình duyệt tự xử lý redirect (nếu có), không follow ngầm ở Worker
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (isBackendPath(pathname)) {
      if (!env.BACKEND_ORIGIN) {
        // Thiếu cấu hình → báo lỗi rõ ràng (ProblemDetail như backend) thay vì để Worker ném exception khó hiểu
        return Response.json(
          {
            type: '/problems/proxy-misconfigured',
            title: 'Chưa cấu hình backend',
            status: 502,
            detail: 'Worker thiếu biến BACKEND_ORIGIN (xem wrangler.jsonc: vars và previews.vars).',
          },
          { status: 502, headers: { 'Content-Type': 'application/problem+json' } },
        );
      }
      return fetch(toBackendRequest(request, env.BACKEND_ORIGIN));
    }
    return env.ASSETS.fetch(request);
  },
};
