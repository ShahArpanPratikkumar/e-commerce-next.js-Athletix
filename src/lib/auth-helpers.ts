import { auth } from "@/auth";
import { redirect } from "next/navigation";
import type { UserRole } from "@/types";

export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: UserRole;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: session.user.role ?? "USER",
  };
}

export async function requireUser(callbackUrl?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    const loginPath = callbackUrl
      ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "/login";
    redirect(loginPath);
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=%2Fadmin");
  }
  if (user.role !== "ADMIN") {
    redirect("/?error=access-denied");
  }
  return user;
}

export async function requireApiUser(): Promise<
  { user: SessionUser } | { error: "Unauthorized"; status: 401 }
> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Unauthorized", status: 401 };
  }
  return { user };
}

export async function requireApiAdmin(): Promise<
  { user: SessionUser } | { error: string; status: 401 | 403 }
> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Unauthorized", status: 401 };
  }
  if (user.role !== "ADMIN") {
    return { error: "Forbidden: Admin access required", status: 403 };
  }
  return { user };
}
