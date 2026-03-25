import { getSiteInfo } from "@/lib/webflow";

export const dynamic = "force-dynamic";

export default async function Home() {
  let status: "ok" | "error" = "error";
  let siteName = "";
  let errorMessage = "";

  try {
    const site = await getSiteInfo();
    status = "ok";
    siteName = site.displayName;
  } catch (e) {
    errorMessage = e instanceof Error ? e.message : "Unknown error";
  }

  return (
    <main
      style={{
        fontFamily: "system-ui, sans-serif",
        maxWidth: 480,
        margin: "80px auto",
        padding: "0 20px",
      }}
    >
      <h1 style={{ fontSize: 20, marginBottom: 24 }}>
        CF Moto — Webhook Sync
      </h1>
      <div
        style={{
          padding: 16,
          borderRadius: 8,
          background: status === "ok" ? "#e6f9e6" : "#fde8e8",
          border: `1px solid ${status === "ok" ? "#4ade80" : "#f87171"}`,
        }}
      >
        <p style={{ margin: 0 }}>
          <strong>Status:</strong>{" "}
          <span style={{ color: status === "ok" ? "#16a34a" : "#dc2626" }}>
            {status === "ok" ? "Connected" : "Disconnected"}
          </span>
        </p>
        {siteName && (
          <p style={{ margin: "8px 0 0" }}>
            <strong>Site:</strong> {siteName}
          </p>
        )}
        {errorMessage && (
          <p style={{ margin: "8px 0 0", fontSize: 14, color: "#dc2626" }}>
            {errorMessage}
          </p>
        )}
      </div>
    </main>
  );
}
