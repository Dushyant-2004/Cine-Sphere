import { z, ZodError } from "zod";
import { hash } from "bcryptjs";
import { viewer } from "@/lib/auth";
import { Users, db } from "@/lib/db";
import { credentials, env, seatsInput } from "@/lib/validation";
import { updateBooking } from "@/lib/booking";
import { catalog } from "@/lib/data";
import { recommend } from "@/lib/ai";
import { manage } from "@/lib/admin";
import { limit } from "@/lib/limit";
export async function POST(
  req: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  try {
    const origin = req.headers.get("origin");
    if (
      origin &&
      origin !== new URL(process.env.NEXTAUTH_URL || req.url).origin
    )
      return Response.json({ error: "Origin rejected" }, { status: 403 });
    if (!req.headers.get("content-type")?.includes("application/json"))
      return Response.json({ error: "JSON required" }, { status: 415 });
    const raw = await req.text();
    if (raw.length > 8000)
      return Response.json({ error: "Request too large" }, { status: 413 });
    const body = JSON.parse(raw);
    const { name } = await params;
    if (name === "register") {
      limit("register", 20);
      const data = credentials.parse(body);
      if (!env.NEXTAUTH_SECRET)
        throw Error("Configure authentication before registering.");
      await db();
      await Users.init();
      await Users.create({
        email: data.email,
        hash: await hash(data.password, 12),
      });
      return Response.json({ ok: true }, { status: 201 });
    }
    if (name === "assistant") {
      limit("assistant", 30);
      const { prompt } = z
        .object({ prompt: z.string().trim().min(2).max(500) })
        .parse(body);
      return Response.json(await recommend(prompt, await catalog()));
    }
    const u = await viewer();
    if (!u)
      return Response.json({ error: "Sign in to continue" }, { status: 401 });
    if (name === "admin") {
      if (!u.admin)
        return Response.json(
          { error: "Admin access required" },
          { status: 403 },
        );
      await manage(body);
      return Response.json({ ok: true });
    }
    const base = z.object({
      showId: z.string().min(1).max(100),
      ref: z.string().uuid(),
    });
    const { showId, ref } = base.parse(body);
    if (name === "hold")
      return Response.json(
        await updateBooking(showId, u.id, {
          ref,
          seats: seatsInput.parse(body.seats),
        }),
      );
    if (name === "payment")
      return Response.json(
        await updateBooking(showId, u.id, {
          ref,
          action: z.enum(["success", "failure", "cancel"]).parse(body.action),
        }),
      );
    return Response.json({ error: "Unknown operation" }, { status: 404 });
  } catch (e) {
    const err = e as Error & { code?: number };
    const msg =
      e instanceof ZodError
        ? e.issues[0].message
        : err.code === 11000
          ? "Account already exists"
          : err.name === "Error"
            ? err.message
            : "The request could not be completed. Check your setup or try again.";
    return Response.json(
      { error: msg },
      { status: msg.startsWith("Too many") ? 429 : 409 },
    );
  }
}
