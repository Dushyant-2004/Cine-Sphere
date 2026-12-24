import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { Screens, Users, db } from "../lib/db";
import { sampleScreens } from "../lib/catalog";
const base = process.env.TEST_APP_URL;
function browser() {
  const jar = new Map<string, string>();
  async function request(path: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    headers.set("Cookie", [...jar].map(([k, v]) => k + "=" + v).join("; "));
    const res = await fetch(new URL(path, base), {
      ...init,
      headers,
      redirect: "manual",
    });
    for (const cookie of res.headers.getSetCookie()) {
      const pair = cookie.split(";")[0],
        cut = pair.indexOf("=");
      jar.set(pair.slice(0, cut), pair.slice(cut + 1));
    }
    return res;
  }
  const action = (name: string, body: unknown) =>
    request("/api/action/" + name, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  async function register(email: string) {
    const password = randomUUID();
    assert.equal((await action("register", { email, password })).status, 201);
    const { csrfToken } = await (await request("/api/auth/csrf")).json();
    await request("/api/auth/callback/credentials", {
      method: "POST",
      body: new URLSearchParams({
        csrfToken,
        email,
        password,
        callbackUrl: base + "/account",
        json: "true",
      }),
    });
    const session = await (await request("/api/auth/session")).json();
    assert.equal(session.user?.email, email);
  }
  return { request, action, register };
}
test(
  "Live registration, session, authorization, concurrent holds, checkout, QR and history",
  { skip: !base },
  async () => {
    assert.ok(
      process.env.TEST_MONGO && process.env.MONGODB_URI,
      "Set TEST_MONGO and MONGODB_URI for the same development database as the app",
    );
    await db();
    const customers = [browser(), browser()],
      emails = customers.map(() => randomUUID() + "@example.invalid");
    const screen = sampleScreens()[0];
    screen.id = randomUUID();
    const show = screen.shows[0];
    show.id = randomUUID();
    screen.shows = [show];
    try {
      assert.equal((await customers[0].action("admin", {})).status, 401);
      await Screens.create(screen);
      await Promise.all(customers.map((c, i) => c.register(emails[i])));
      assert.equal((await customers[0].action("admin", {})).status, 403);
      const refs = customers.map(() => randomUUID());
      const holds = await Promise.all(
        customers.map((c, i) =>
          c.action("hold", {
            showId: show.id,
            seats: ["A1"],
            ref: refs[i],
            total: 1,
          }),
        ),
      );
      assert.deepEqual(holds.map((x) => x.status).sort(), [200, 409]);
      const win = holds.findIndex((r) => r.ok),
        owner = customers[win],
        other = customers[1 - win];
      const held = await holds[win].json();
      assert.equal(held.total, show.price);
      const cmd = { showId: show.id, ref: held.ref, action: "success" };
      assert.equal((await other.action("payment", cmd)).status, 409);
      for (let i = 0; i < 2; i++)
        assert.equal(
          (await (await owner.action("payment", cmd)).json()).status,
          "confirmed",
        );
      const detail = "/bookings/" + held.ref;
      assert.match(
        await (await owner.request(detail)).text(),
        /data:image\/png;base64/,
      );
      assert.doesNotMatch(
        await (await other.request(detail)).text(),
        /data:image\/png;base64/,
      );
      const second = await (
        await other.action("hold", {
          showId: show.id,
          seats: ["A2"],
          ref: randomUUID(),
        })
      ).json();
      assert.equal(
        (
          await (
            await other.action("payment", {
              ...cmd,
              ref: second.ref,
              action: "failure",
            })
          ).json()
        ).status,
        "failed",
      );
      assert.equal(
        (
          await (
            await owner.action("payment", { ...cmd, action: "cancel" })
          ).json()
        ).payment,
        "void",
      );
      const stored = await Screens.findOne({ id: screen.id }).orFail();
      assert.equal(stored.shows[0].tickets.length, 2);
    } finally {
      await Screens.deleteOne({ id: screen.id });
      await Users.deleteMany({ email: { $in: emails } });
      await mongoose.disconnect();
    }
  },
);
