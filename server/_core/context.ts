import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  // Check bt_admin cookie (username/password login) - stored as plain JSON
  try {
    const rawAdmin = opts.req.cookies?.['bt_admin'];
    if (rawAdmin) {
      const payload = typeof rawAdmin === 'string' ? JSON.parse(rawAdmin) : rawAdmin;
      if (payload?.role === 'admin') {
        user = { id: payload.id, role: 'admin', name: payload.fullName ?? 'Admin', email: payload.username ?? '' } as any;
        return { req: opts.req, res: opts.res, user };
      }
    }
  } catch {
    // invalid bt_admin cookie, fall through to OAuth
  }

  // Check bt_staff cookie (staff login) - stored as plain JSON
  try {
    const rawStaff = opts.req.cookies?.['bt_staff'];
    if (rawStaff) {
      const payload = typeof rawStaff === 'string' ? JSON.parse(rawStaff) : rawStaff;
      if (payload?.staffId) {
        user = { id: payload.staffId, role: 'user', name: payload.fullName ?? '', email: payload.phone ?? '' } as any;
        return { req: opts.req, res: opts.res, user };
      }
    }
  } catch {
    // invalid bt_staff cookie, fall through to OAuth
  }

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
