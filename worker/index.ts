export interface Fetcher {
  fetch(input: Request | URL | string, init?: RequestInit): Promise<Response>;
}

export interface Env {
  ASSETS: Fetcher;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  OAUTH_ALLOWED_ORIGIN?: string;
}

const STATE_COOKIE_NAME = 'cms_oauth_state';
const ALLOWED_SCOPES = new Set(['repo', 'public_repo', 'user', 'read:user', 'user:email']);

function generateState(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function parseCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    if (key === name) {
      return part.slice(eqIndex + 1).trim();
    }
  }
  return null;
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function sanitizeScope(rawScope: string | null): string {
  if (!rawScope) return 'repo,user';
  const tokens = rawScope
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter((s) => ALLOWED_SCOPES.has(s));
  return tokens.length > 0 ? Array.from(new Set(tokens)).join(',') : 'repo,user';
}

function escapeInlineJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildCookieHeader(value: string, maxAge: number, isHttps: boolean): string {
  const parts = [
    `${STATE_COOKIE_NAME}=${value}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${maxAge}`,
  ];
  if (isHttps) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function renderUnconfiguredHtml(origin: string): string {
  const callbackUrl = `${origin}/api/callback`;
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Configurar GitHub OAuth · Administrador CMS</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #FAF8F4; color: #111111; margin: 0; padding: 32px 20px; line-height: 1.6; }
      .card { max-width: 600px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E6E0D6; border-radius: 20px; padding: 28px; box-shadow: 0 12px 30px -18px rgba(17,17,17,.2); }
      .badge { display: inline-block; background: #FFF4ED; color: #C85A32; border: 1px solid #F3D1C2; border-radius: 999px; font-size: 12px; font-weight: 700; padding: 4px 12px; }
      h1 { font-size: 22px; margin: 14px 0 8px; }
      code { background: #F1ECE3; padding: 2px 6px; border-radius: 6px; font-size: 13px; }
      ol { padding-left: 20px; }
      li { margin-bottom: 8px; font-size: 14px; }
      .tip { background: #F0F6FC; border: 1px solid #CFE0F5; border-radius: 12px; padding: 14px; font-size: 13px; color: #153B68; margin-top: 18px; }
      a.btn { display: inline-block; margin-top: 18px; background: #111111; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px; padding: 10px 18px; border-radius: 999px; }
    </style>
  </head>
  <body>
    <div class="card">
      <span class="badge">Cloudflare Worker OAuth · Activo</span>
      <h1>Falta activar GitHub OAuth (2 minutos)</h1>
      <p style="font-size:14px;color:#6B655E;">
        El Worker nativo de autenticación está en línea, pero aún no se han configurado los secretos
        <code>GITHUB_CLIENT_ID</code> y <code>GITHUB_CLIENT_SECRET</code> en Cloudflare.
      </p>
      <ol>
        <li>Crea una GitHub OAuth App en <strong>GitHub → Settings → Developer settings → OAuth Apps</strong>.</li>
        <li>Usa como <em>Homepage URL</em>: <code>${escapeHtml(origin)}</code></li>
        <li>Usa como <em>Authorization callback URL</em>: <code>${escapeHtml(callbackUrl)}</code></li>
        <li>Agrega <code>GITHUB_CLIENT_ID</code> y <code>GITHUB_CLIENT_SECRET</code> en <strong>Cloudflare Workers → Settings → Variables and Secrets</strong>.</li>
      </ol>
      <div class="tip">
        <strong>Acceso inmediato mientras tanto:</strong> Cierra esta ventana y en <code>/admin/cms/</code> elige
        <em>"Sign in with Personal Access Token"</em> con un token de GitHub con permiso <code>repo</code>.
      </div>
      <a class="btn" href="/admin/guia/">Abrir Manual de Configuración →</a>
    </div>
  </body>
</html>`;
}

export function resolveAllowedOrigins(url: URL, rawAllowed?: string): string[] {
  const origins = new Set<string>([url.origin]);

  if (url.protocol === 'https:') {
    const host = url.hostname.toLowerCase();
    const portSuffix = url.port ? `:${url.port}` : '';
    if (host.startsWith('www.')) {
      origins.add(`https://${host.slice(4)}${portSuffix}`);
    } else if (host.includes('.') && !host.endsWith('.workers.dev')) {
      origins.add(`https://www.${host}${portSuffix}`);
    }
  }

  if (rawAllowed) {
    for (const part of rawAllowed.split(',')) {
      const candidate = part.trim();
      if (!candidate) continue;
      try {
        const parsed = new URL(candidate);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          origins.add(parsed.origin);
        }
      } catch {
        // Ignore malformed entries
      }
    }
  }

  return Array.from(origins);
}

function renderOAuthCallbackHtml(
  status: 'success' | 'error',
  payload: Record<string, string>,
  allowedOrigins: string[],
): string {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const safeMessageJson = escapeInlineJson(message);
  const safeOriginsJson = escapeInlineJson(allowedOrigins);
  const title = status === 'success' ? 'Autenticación completada' : 'Error de autenticación';
  const summary =
    status === 'success'
      ? 'Sesión verificada con GitHub. Regresando al Administrador de Recursos...'
      : `No fue posible completar el inicio de sesión: ${escapeHtml(payload.message || payload.error || 'Error desconocido')}`;

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>${title}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #FAF8F4; color: #111111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 24px; }
      .box { max-width: 460px; background: #FFFFFF; border: 1px solid #E6E0D6; border-radius: 18px; padding: 24px; text-align: center; }
      h1 { font-size: 18px; margin: 0 0 8px; }
      p { font-size: 14px; color: #6B655E; margin: 0; }
    </style>
  </head>
  <body>
    <div class="box">
      <h1>${title}</h1>
      <p>${summary}</p>
    </div>
    <script>
      (function () {
        var handshake = 'authorizing:github';
        var authMessage = ${safeMessageJson};
        var allowedOrigins = ${safeOriginsJson};
        if (!window.opener) {
          return;
        }
        function receiveMessage(event) {
          if (event.data !== handshake) {
            return;
          }
          if (allowedOrigins.indexOf(event.origin) === -1) {
            return;
          }
          window.removeEventListener('message', receiveMessage, false);
          window.opener.postMessage(authMessage, event.origin);
        }
        window.addEventListener('message', receiveMessage, false);
        window.opener.postMessage(handshake, '*');
      })();
    </script>
  </body>
</html>`;
}

async function handleAuth(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: {
        Allow: 'GET',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const provider = (url.searchParams.get('provider') || 'github').trim().toLowerCase();
  if (provider !== 'github') {
    return new Response('Unsupported OAuth provider. Only "github" is supported.', {
      status: 400,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const clientId = (env.GITHUB_CLIENT_ID || '').trim();
  const clientSecret = (env.GITHUB_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) {
    return new Response(renderUnconfiguredHtml(url.origin), {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
        'X-OAuth-Status': 'unconfigured',
      },
    });
  }

  const state = generateState();
  const scope = sanitizeScope(url.searchParams.get('scope'));
  const redirectUri = `${url.origin}/api/callback`;

  const githubAuthUrl = new URL('https://github.com/login/oauth/authorize');
  githubAuthUrl.searchParams.set('client_id', clientId);
  githubAuthUrl.searchParams.set('redirect_uri', redirectUri);
  githubAuthUrl.searchParams.set('scope', scope);
  githubAuthUrl.searchParams.set('state', state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: githubAuthUrl.toString(),
      'Set-Cookie': buildCookieHeader(state, 600, url.protocol === 'https:'),
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

async function handleCallback(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'GET') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: {
        Allow: 'GET',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const allowedOrigins = resolveAllowedOrigins(url, env.OAUTH_ALLOWED_ORIGIN);
  const clearCookie = buildCookieHeader('', 0, url.protocol === 'https:');
  const baseHeaders: Record<string, string> = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    'Set-Cookie': clearCookie,
  };

  const clientId = (env.GITHUB_CLIENT_ID || '').trim();
  const clientSecret = (env.GITHUB_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) {
    return new Response(
      renderOAuthCallbackHtml(
        'error',
        { error: 'oauth_not_configured', message: 'Faltan secretos GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET en Cloudflare.' },
        allowedOrigins,
      ),
      { status: 503, headers: baseHeaders },
    );
  }

  const oauthError = url.searchParams.get('error');
  if (oauthError) {
    const desc = url.searchParams.get('error_description') || oauthError;
    return new Response(
      renderOAuthCallbackHtml('error', { error: oauthError, message: desc }, allowedOrigins),
      { status: 400, headers: baseHeaders },
    );
  }

  const code = url.searchParams.get('code') || '';
  const returnedState = url.searchParams.get('state') || '';
  const storedState = parseCookie(request.headers.get('Cookie'), STATE_COOKIE_NAME) || '';

  if (!code || !constantTimeEqual(returnedState, storedState)) {
    return new Response(
      renderOAuthCallbackHtml(
        'error',
        { error: 'invalid_state', message: 'Validación de seguridad OAuth (state) inválida o expirada. Intenta nuevamente.' },
        allowedOrigins,
      ),
      { status: 400, headers: baseHeaders },
    );
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'VisitCDMX-CMS-OAuth-Worker',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: `${url.origin}/api/callback`,
      }),
    });

    if (!tokenRes.ok) {
      return new Response(
        renderOAuthCallbackHtml(
          'error',
          { error: 'token_exchange_failed', message: `GitHub respondió HTTP ${tokenRes.status}` },
          allowedOrigins,
        ),
        { status: 502, headers: baseHeaders },
      );
    }

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
      error_description?: string;
    };

    if (!tokenData.access_token) {
      return new Response(
        renderOAuthCallbackHtml(
          'error',
          {
            error: tokenData.error || 'missing_token',
            message: tokenData.error_description || 'GitHub no devolvió un token de acceso.',
          },
          allowedOrigins,
        ),
        { status: 400, headers: baseHeaders },
      );
    }

    return new Response(
      renderOAuthCallbackHtml(
        'success',
        { token: tokenData.access_token, provider: 'github' },
        allowedOrigins,
      ),
      { status: 200, headers: baseHeaders },
    );
  } catch {
    return new Response(
      renderOAuthCallbackHtml(
        'error',
        { error: 'network_error', message: 'Error de red al validar la sesión con GitHub.' },
        allowedOrigins,
      ),
      { status: 502, headers: baseHeaders },
    );
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    if (pathname === '/api/auth') {
      return handleAuth(request, env, url);
    }
    if (pathname === '/api/callback') {
      return handleCallback(request, env, url);
    }

    return env.ASSETS.fetch(request);
  },
};
