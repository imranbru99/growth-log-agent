"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#fff8e4", color: "#14213d", padding: "2rem" }}>
        <h1>Height Book needs a moment</h1>
        <p>The page failed before it could render. Share the book with a clinician if you were in the middle of a visit. This is not a diagnosis.</p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
