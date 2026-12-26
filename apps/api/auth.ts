import { createRemoteJWKSet, jwtVerify } from "jose";
import { ForbiddenException, UnauthorizedException } from "@nestjs/common";
import { z } from "zod";
const keys = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);
export async function verify(token: string) {
  const project = process.env.FIREBASE_PROJECT_ID;
  if (!project) throw new UnauthorizedException();
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: "https://securetoken.google.com/" + project,
      audience: project,
      algorithms: ["RS256"],
      requiredClaims: ["sub", "exp", "iat", "auth_time"],
    });
    if (
      !payload.sub ||
      payload.sub.length > 128 ||
      Number(payload.iat) > Date.now() / 1000 ||
      !(Number(payload.auth_time) <= Date.now() / 1000)
    )
      throw Error();
    return payload.sub;
  } catch {
    throw new UnauthorizedException();
  }
}
export const consent = z.strictObject({
  version: z.literal(1),
  training: z.boolean(),
  nutrition: z.boolean(),
  analytics: z.boolean(),
  health: z.boolean(),
});
export function adult(input: unknown, today = new Date()) {
  const dob = z.iso.date().parse(input);
  const now = today.toISOString().slice(0, 10);
  const threshold = String(Number(now.slice(0, 4)) - 18) + now.slice(4);
  if (dob > threshold || dob < "1900-01-01") throw new ForbiddenException();
}
