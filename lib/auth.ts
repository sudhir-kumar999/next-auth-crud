import jwt from "jsonwebtoken";

export interface TokenPayload {
  id: string;
  email: string;
  role: "user" | "admin";
}

export function verifyToken(token: string): TokenPayload {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET not defined");
  }

  return jwt.verify(
    token,
    process.env.JWT_SECRET
  ) as TokenPayload;
}
