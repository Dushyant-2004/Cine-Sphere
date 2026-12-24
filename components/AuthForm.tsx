"use client";
import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { post, message } from "./client";
export function AuthForm({
  register,
  back,
}: {
  register?: boolean;
  back: string;
}) {
  const [busy, set] = useState(false),
    [err, error] = useState("");
  const other =
    (register ? "/login" : "/register") + "?back=" + encodeURIComponent(back);
  return (
    <form
      className="panel authForm"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const data = { email: f.get("email"), password: f.get("password") };
        set(true);
        error("");
        try {
          if (register) await post("register", data);
          const r = await signIn("credentials", { ...data, redirect: false });
          if (!r?.ok || r.error)
            throw Error(
              "Sign-in failed. Check your email, password, and server configuration.",
            );
          location.assign(back);
        } catch (e) {
          error(message(e));
          set(false);
        }
      }}
    >
      <span className="kicker">CINESPHERE MEMBERS</span>
      <h1>{register ? "Create an account" : "Welcome back"}</h1>
      <label>
        Email address
        <input required name="email" type="email" autoComplete="email" />
      </label>
      <label>
        Password
        <input
          required
          name="password"
          type="password"
          minLength={10}
          maxLength={72}
          autoComplete={register ? "new-password" : "current-password"}
        />
      </label>
      {register && <small>Use at least 10 characters.</small>}
      {err && <p role="alert">{err}</p>}
      <button className="button" disabled={busy}>
        {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
      </button>
      <Link className="textLink" href={other}>
        {register
          ? "Already registered? Sign in"
          : "New here? Create an account"}
      </Link>
    </form>
  );
}
