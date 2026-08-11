import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().trim().min(3),
  password: z.string().min(8)
});

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().min(7).max(20).optional().or(z.literal("")),
  password: z.string().min(8),
  referralCode: z.string().trim().optional()
});

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(3)
});

export const resetPasswordSchema = z.object({
  token: z.string().min(32),
  password: z.string().min(8)
});

export const profileSchema = z.object({
  name: z.string().min(2).max(80),
  phone: z.string().max(20).optional().or(z.literal("")),
  bio: z.string().max(280).optional().or(z.literal("")),
  language: z.string().min(2),
  timezone: z.string().min(2),
  themePreference: z.enum(["light", "dark", "system"])
});
