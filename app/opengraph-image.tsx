import { ImageResponse } from "next/og"

export const alt = "Creonix — We Animate Ideas Into Reality"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "radial-gradient(ellipse at 20% 0%, #3b2a7a 0%, #141033 45%, #0a0a1a 100%)",
          color: "#f5f3ff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 999,
              background: "linear-gradient(135deg, #7c5cff 0%, #22d3ee 100%)",
            }}
          />
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }}>
            Creonix
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              letterSpacing: -2,
              lineHeight: 1.05,
              maxWidth: 900,
            }}
          >
            We Animate Ideas Into Reality
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#c4b5fd",
              maxWidth: 820,
              lineHeight: 1.4,
            }}
          >
            A cinematic creative studio crafting cartoon animation, motion
            graphics and brand stories that move audiences across the globe.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 22,
            color: "#a5f3fc",
          }}
        >
          <span>creonix.studio</span>
          <span style={{ color: "#6b7280" }}>·</span>
          <span>Animation · Motion · Brand</span>
        </div>
      </div>
    ),
    { ...size },
  )
}
