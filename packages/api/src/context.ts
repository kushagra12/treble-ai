import * as jose from "jose";

export interface User {
  id: string;
  email: string | null;
  name: string | null;
  emailVerified: boolean;
}

export interface RequestMeta {
  requestId: string;
  method: string;
  url: string;
  userAgent: string | null;
  ip: string | null;
}

export interface Context {
  user?: User;
  req: RequestMeta;
}

// Cache JWKS for performance
let jwks: jose.JWTVerifyGetKey | null = null;

function getJWKS() {
  if (!jwks) {
    const projectId = process.env.NEXT_PUBLIC_STACK_PROJECT_ID;
    if (!projectId)
      throw new Error("NEXT_PUBLIC_STACK_PROJECT_ID is not defined");
    jwks = jose.createRemoteJWKSet(
      new URL(
        `https://api.stack-auth.com/api/v1/projects/${projectId}/.well-known/jwks.json`,
      ),
    );
  }
  return jwks;
}

// Generate a short unique request ID
function generateRequestId(): string {
  return Math.random().toString(36).substring(2, 10);
}

export async function createContext(opts: {
  req: Request;
  info?: { connectionParams?: Record<string, string | undefined> | null };
}): Promise<Context> {
  const { req, info } = opts;

  // Debug: log what we receive for WebSocket connections
  console.log("[Context] opts keys:", Object.keys(opts));
  if (info) {
    console.log("[Context] info:", JSON.stringify(info, null, 2));
  }

  // Build request metadata
  const requestMeta: RequestMeta = {
    requestId: generateRequestId(),
    method: req.method,
    url: req.url,
    userAgent: req.headers.get("user-agent"),
    ip: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip"),
  };

  // Get token from HTTP headers or WebSocket connection params
  const token =
    info?.connectionParams?.token ||
    req.headers.get("x-stack-access-token") ||
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) {
    return { req: requestMeta };
  }

  try {
    const { payload } = await jose.jwtVerify(token, getJWKS());
    return {
      user: {
        id: payload.sub as string,
        email: (payload.email as string) || null,
        name: (payload.name as string) || null,
        emailVerified: payload.email_verified as boolean,
      },
      req: requestMeta,
    };
  } catch {
    return { req: requestMeta };
  }
}
