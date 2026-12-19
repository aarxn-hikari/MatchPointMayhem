# Animation atlas contract

Each character WebP has 8 columns × 8 rows. A cell is 96 × 96 pixels. Anchor at (48,96) in local pixels. Each strip contains four distinct drawings. The first 32 face the camera and the last 32 face away. Mirror horizontally for the opposite diagonal. Indices are zero-based.

| Action | Front | Back | Playback |
| --- | --- | --- | --- |
| Idle | 0–3 | 32–35 | Breathing cycle with a short blink |
| Walk | 4–7 | 36–39 | 55% of running cadence |
| Run | 8–11 | 40–43 | Character cadence, echoes on dash |
| Serve | 12–15 | 44–47 | Toss, load, overhead, land |
| Drive | 16–19 | 48–51 | Windup, hold, contact, finish |
| Slice | 20–23 | 52–55 | Low backhand |
| Lob | 24–27 | 56–59 | Rising swing |
| Ultimate | 28–31 | 60–63 | Character-specific four-frame effect |

The four frames of the Hype Shot are a visual flourish after activation. Frame 2 is the effect peak. Normal contact starts on frame 2 after the held windup. The simulation remains authoritative. Rapid taps and automatic returns can skip preparation frames.

| File | Hype Shot | Run frames/s | Ultimate ms |
| --- | --- | --- | --- |
| rex.webp | Cannonball | 12 | 520 |
| coco.webp | Blur Strike | 16 | 380 |
| titan.webp | Earthquake Smash | 9 | 650 |
| mimi.webp | Vortex Curve | 13 | 580 |
| professor.webp | Brick Wall | 10 | 630 |
| lucky.webp | Jackpot | 14 | 540 |

The 384 × 384 stands.webp sheet contains four rows of four frames for fans, pennants, attendants and camera flashes. Motion.crowd changes their cadence when a point ends. The arena backdrop is static. The item sheet supplies draft icons.

The stylized sheets were generated and packed into aligned cells. A few painted energy accents end at the cell boundary. Review both views against the court before retouching an individual frame. No new gameplay effects or unlock rules are implied by the animation art.
