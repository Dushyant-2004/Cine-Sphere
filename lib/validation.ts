import { z } from "zod";
export const env = z
  .object({
    MONGODB_URI: z
      .string()
      .regex(/^mongodb(\+srv)?:\/\//)
      .optional(),
    HOLD_MINUTES: z.coerce.number().int().min(1).max(30).default(5),
    NEXTAUTH_SECRET: z.string().min(32).optional(),
    NEXTAUTH_URL: z.string().url().optional(),
  })
  .parse(process.env);
export const email = z.string().trim().email().max(254).toLowerCase();
export const credentials = z.object({
  email,
  password: z
    .string()
    .min(10)
    .max(72)
    .refine((v) => Buffer.byteLength(v) <= 72, "Use at most 72 password bytes"),
});
const short = z.string().trim().min(1).max(100);
export const movieInput = z.object({
  title: short,
  genre: short,
  language: short,
  minutes: z.coerce.number().int().min(1).max(480),
  rating: short,
  synopsis: z.string().trim().min(1).max(2000),
  cast: z.string().max(250),
  trailer: z
    .union([z.literal(""), z.string().url().max(1500).startsWith("https://")])
    .optional(),
  status: z.enum(["Now showing", "Coming soon"]),
  art: z.enum(["ember", "neon", "road", "pines", "dawn"]),
});
export const cinemaInput = z.object({
  name: short,
  city: short,
  area: short,
  amenities: short,
});
export const screenInput = z.object({
  name: short,
  cinemaId: short,
  rows: z.coerce.number().int().min(1).max(12),
  cols: z.coerce.number().int().min(1).max(16),
});
export const showInput = z.object({
  movieId: short,
  screenId: short,
  start: z.coerce.number().int().positive(),
  price: z.coerce.number().int().min(1).max(1000000),
});
export const seatsInput = z
  .array(z.string().regex(/^[A-L](?:[1-9]|1[0-6])$/))
  .min(1)
  .max(8)
  .refine((s) => new Set(s).size === s.length, "Duplicate seats");
