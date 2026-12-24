import { ArrowDown } from "lucide-react";

// The shared root layout renders CinematicFooter immediately after this canvas.
export default function Demo() {
  return <section className="footerDemo">
    <h1>Scroll down to reveal</h1>
    <ArrowDown aria-hidden="true" />
  </section>;
}
