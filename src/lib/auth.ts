import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "./db";
import { randomUUID } from "crypto";

const JWT_SECRET = process.env.JWT_SECRET || "banterswap-secret-key-change-in-production";

export interface UserPayload {
  id: string;
  email: string;
  name: string | null;
  role: "user" | "admin";
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function generateToken(payload: UserPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): UserPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserPayload;
  } catch {
    return null;
  }
}

export async function createUser(data: {
  email: string;
  password: string;
  name?: string;
  phone?: string;
  location?: string;
}) {
  const hashedPassword = await hashPassword(data.password);
  
  const user = await db.user.create({
    data: {
      id: randomUUID(),
      email: data.email,
      password: hashedPassword,
      name: data.name || null,
      phone: data.phone || null,
      location: data.location || null,
    },
  });
  
  return user;
}

export async function getUserByEmail(email: string) {
  return db.user.findUnique({
    where: { email },
  });
}

export async function getAdminByEmail(email: string) {
  return db.admin.findUnique({
    where: { email },
  });
}

export async function createAdmin(data: {
  email: string;
  password: string;
  name?: string;
  securityQuestion1: string;
  securityAnswer1: string;
  securityQuestion2: string;
  securityAnswer2: string;
  role?: "SUPER_ADMIN" | "ADMIN" | "SUPPORT";
}) {
  const hashedPassword = await hashPassword(data.password);
  
  const admin = await db.admin.create({
    data: {
      id: randomUUID(),
      email: data.email,
      password: hashedPassword,
      name: data.name || null,
      role: data.role || "SUPPORT",
      securityQuestion1: data.securityQuestion1,
      securityAnswer1: data.securityAnswer1.toLowerCase(),
      securityQuestion2: data.securityQuestion2,
      securityAnswer2: data.securityAnswer2.toLowerCase(),
    },
  });
  
  return admin;
}

export async function getAdminCount() {
  return db.admin.count();
}

export async function updateUserVisit(userId: string, page: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { mostVisitedPages: true },
  });
  
  let visitedPages: Record<string, number> = {};
  if (user?.mostVisitedPages) {
    try {
      visitedPages = JSON.parse(user.mostVisitedPages);
    } catch {
      visitedPages = {};
    }
  }
  
  visitedPages[page] = (visitedPages[page] || 0) + 1;
  
  await db.user.update({
    where: { id: userId },
    data: {
      lastVisit: new Date(),
      visitCount: { increment: 1 },
      mostVisitedPages: JSON.stringify(visitedPages),
    },
  });
}
