import Link from "next/link";
import { AppTop } from "@/components/app-shell";

export default function NotFound() {
  return (
    <div className="as">
      <a className="as-skip" href="#main">Skip to content</a>
      <AppTop name="BookMarketing" tagline="One promise, many echoes" />
      <main id="main" tabIndex={-1} className="as-main as-page">
        <h1>Page not found</h1>
        <p><Link className="bm-back" href="/">Back to BookMarketing</Link></p>
      </main>
    </div>
  );
}
