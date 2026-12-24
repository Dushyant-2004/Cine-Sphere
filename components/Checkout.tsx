"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { post, message } from "./client";
import type { Ticket } from "@/lib/catalog";
export default function Checkout({
  ticket,
  showId,
  future,
}: {
  ticket: Ticket;
  showId: string;
  future: boolean;
}) {
  const [now, set] = useState(Date.now),
    [err, error] = useState(""),
    [busy, wait] = useState(false),
    r = useRouter();
  useEffect(() => {
    if (ticket.status !== "held") return;
    const i = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(i);
  }, [ticket.status]);
  async function act(action: string) {
    if (
      action === "cancel" &&
      !window.confirm("Cancel this demo booking and release its seats?")
    )
      return;
    wait(true);
    try {
      await post("payment", { showId, ref: ticket.ref, action });
      r.refresh();
    } catch (e) {
      error(message(e));
    } finally {
      wait(false);
    }
  }
  return (
    <>
      {ticket.status === "held" &&
        (ticket.expires > now ? (
          <>
            <p aria-live="off">
              Hold expires in {Math.ceil((ticket.expires - now) / 1000)}{" "}
              seconds.
            </p>
            <p>Simulated checkout. No real money is charged.</p>
            <div className="actions">
              <button
                disabled={busy}
                className="button"
                onClick={() => act("success")}
              >
                Simulate success
              </button>
              <button
                disabled={busy}
                className="outline"
                onClick={() => act("failure")}
              >
                Simulate failure
              </button>
            </div>
          </>
        ) : (
          <p>This hold expired. Select seats again.</p>
        ))}
      {future &&
        (ticket.status === "confirmed" ||
          (ticket.status === "held" && ticket.expires > now)) && (
          <button
            disabled={busy}
            className="textLink"
            onClick={() => act("cancel")}
          >
            Cancel booking
          </button>
        )}
      {err && <p role="alert">{err}</p>}
    </>
  );
}
