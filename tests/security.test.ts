import assert from "node:assert/strict";
import { test } from "node:test";
import { safeBack } from "../lib/back";
import { credentials, movieInput } from "../lib/validation";
import { limit } from "../lib/limit";
import { movies } from "../lib/catalog";

test("sign-in returns only to approved local routes", () => {
  assert.equal(safeBack("/shows/orbit-42"), "/shows/orbit-42");
  for (const value of ["https://other.example", "//other.example", "/admin", null]) {
    assert.equal(safeBack(value), "/account");
  }
});

test("credential validation enforces the password byte limit", () => {
  const email = "customer@example.invalid";
  assert.ok(credentials.safeParse({ email, password: "a".repeat(72) }).success);
  assert.equal(credentials.safeParse({ email, password: "é".repeat(37) }).success, false);
  assert.equal(credentials.safeParse({ email, password: "short" }).success, false);
});

test("movie trailer links require HTTPS", () => {
  const film = movies[0];
  assert.ok(movieInput.safeParse({ ...film, trailer: "https://example.org/trailer" }).success);
  assert.equal(movieInput.safeParse({ ...film, trailer: "http://example.org/trailer" }).success, false);
});

test("rate limiting applies independently to each key", () => {
  limit("test:customer-a", 1);
  assert.throws(() => limit("test:customer-a", 1), /Too many requests/);
  assert.doesNotThrow(() => limit("test:customer-b", 1));
});
