import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// ── Rate limiting simples em memória ──────────────────────────────────────────
const rateMap = new Map<string, { count: number; reset: number }>();

function checkRateLimit(ip: string, limite = 10, janelaSeg = 60): boolean {
  const agora = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || agora > entry.reset) {
    rateMap.set(ip, { count: 1, reset: agora + janelaSeg * 1000 });
    return true;
  }
  if (entry.count >= limite) return false;
  entry.count++;
  return true;
}

// ── Rotas que nunca exigem token ───────────────────────────────────────────────
const ROTAS_PUBLICAS_API = [
  "/api/auth",          // NextAuth (session, signin, callback, etc.)
  "/api/public",        // APIs públicas sem auth (áreas, níveis)
  "/api/conta",         // Registro, recuperação e redefinição de senha
];

// ── Páginas de auth — públicas mas redirecionam se já logado ──────────────────
const PAGINAS_AUTH = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

// ── Rotas exclusivas de ADMIN ──────────────────────────────────────────────────
const ROTAS_ADMIN = ["/admin", "/api/users"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. APIs do NextAuth e públicas — libera sempre, sem verificar token
  if (ROTAS_PUBLICAS_API.some((r) => pathname.startsWith(r))) {
    return NextResponse.next();
  }

  // 2. Rate limiting para APIs de conta (registro/reset) — já liberadas acima
  // mas aplicamos rate limit antes de deixar passar
  if (pathname.startsWith("/api/conta")) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (!checkRateLimit(ip, 20, 60)) {
      return NextResponse.json(
        { success: false, error: "Muitas tentativas. Aguarde 1 minuto." },
        { status: 429 }
      );
    }
    return NextResponse.next();
  }

  // 3. Lê o token JWT
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // 4. Páginas de auth: se já tem token, redireciona para dashboard
  if (PAGINAS_AUTH.some((r) => pathname.startsWith(r))) {
    if (token) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next(); // sem token = libera normalmente
  }

  // 5. Arquivos estáticos e públicos — libera
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.match(/\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$/)
  ) {
    return NextResponse.next();
  }

  // 6. Sem token → protege rota
  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Não autenticado." },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 7. Rotas de ADMIN
  if (ROTAS_ADMIN.some((r) => pathname.startsWith(r))) {
    if (token.role !== "ADMIN") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { success: false, error: "Acesso negado." },
          { status: 403 }
        );
      }
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Aplica em TUDO exceto _next/static e _next/image
  matcher: ["/((?!_next/static|_next/image).*)"],
};
