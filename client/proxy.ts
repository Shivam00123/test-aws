import { NextResponse, type NextRequest } from "next/server";
import { importSPKI, jwtVerify } from "jose";
import fs from "node:fs";
import path from "node:path";

const publicKey = fs.readFileSync(
  path.join(process.cwd(), "keys/public.pem"),
  "utf8",
);

const publicKeyPromise = importSPKI(publicKey, "RS256");

const authRoutes = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthRoute = authRoutes.includes(pathname);

  const accessToken = request.cookies.get("access_token")?.value;

  let isLoggedIn = false;

  if (accessToken) {
    try {
      await jwtVerify(accessToken, await publicKeyPromise, {
        algorithms: ["RS256"],
        issuer: "users-service",
        audience: "microservice-app",
        requiredClaims: ["sub", "exp"],
      });

      isLoggedIn = true;
    } catch {
      isLoggedIn = false;
    }
  }

  if (!isLoggedIn && !isAuthRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isLoggedIn && isAuthRoute) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
