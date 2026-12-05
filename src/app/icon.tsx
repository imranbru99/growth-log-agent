import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#fff8e4",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 8,
        }}
      >
        <div style={{ width: 4, height: 18, background: "#1b2a4a", display: "flex", marginRight: 3 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <div style={{ width: 12, height: 3, background: "#f3d36b", borderRadius: 2, display: "flex" }} />
          <div style={{ width: 8, height: 3, background: "#f3d36b", borderRadius: 2, display: "flex" }} />
          <div style={{ width: 5, height: 3, background: "#f3d36b", borderRadius: 2, display: "flex" }} />
        </div>
      </div>
    ),
    size,
  );
}
