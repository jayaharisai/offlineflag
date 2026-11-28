"use client";

/**
 * The last safety net: replaces the whole page when even the root layout fails, so it carries its
 * own html and body and uses plain styles instead of shared components.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          display: "grid",
          minHeight: "100vh",
          placeItems: "center",
          margin: 0,
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div role="alert" style={{ maxWidth: "28rem", padding: "1rem" }}>
          <h1 style={{ fontSize: "1.5rem" }}>Something went wrong</h1>
          <p style={{ color: "#646464" }}>The application could not start. Try again in a moment.</p>
          <button
            onClick={reset}
            style={{ height: 40, padding: "0 16px", border: 0, borderRadius: 5, background: "#000", color: "#fff", cursor: "pointer" }}
            type="button"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
