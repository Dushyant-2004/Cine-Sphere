export async function post<T>(name: string, body: unknown): Promise<T> {
  const r = await fetch("/api/action/" + name, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Request failed");
  return data;
}
export function message(e: unknown) {
  return e instanceof Error ? e.message : "Please try again.";
}
