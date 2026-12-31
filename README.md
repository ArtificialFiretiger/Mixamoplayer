# MotionLab — Mixamo FBX Player

An interactive 3D FBX animation player, multi-clip timeline sequencer, and Mixamo motion browser built with React, Vite, Express, and Three.js.

## Features

- **Multi-Track Timeline Keyframes**:
  - **FBX Clips Track**: Click any Mixamo `.fbx` row in the Library or Recent tab to replace the stage clip immediately, or tap the large touch-friendly **`+`** button (44×44px target for iOS/touch), use **Add to Timeline** in the Load URL modal, or hold `Shift` while dropping a local `.fbx` to append multiple clips onto the timeline. Drag clips horizontally to reposition start times, adjust per-clip crossfade duration (`0s–2s`), remove individual clips, or clear extra clips from the track header. Every clip shares the exact same canonical Hips `(0, refHipsY, 0)` anchor: with **Lock XYZ** enabled, `X`, `Y`, and `Z` remain locked across all clips and frames; when unlocked, each clip starts at `(0, refHipsY, 0)` while preserving relative motion during playback so transitions never jump in position or height.
  - **Camera Keyframes Track**: Capture exact camera position, look-at target, FOV, and Dutch roll angle (`°`) at any timestamp with **Cam Key** (`K`) or by double-clicking the camera track. Adding just 1 keyframe lets you freely orbit and scrub to place the next keyframe; once 2 or more keyframes exist, **Cam Key** and **Set from View** automatically re-enable camera follow so playback animates cleanly through your custom angles. Drag diamond markers to retime keyframes, jump to inspect/edit them inline, choose interpolation easing (`Smooth`, `Linear`, `Ease In`, `Ease Out`, `Ease In-Out`, `Bounce`), and toggle the 3D spline trajectory preview right in the viewport. Continuous multi-waypoint `Smooth` paths (Orbit, Helix, Flyover, Drone, Figure-8, S-Curve) use a single arc-length-parameterized `CatmullRomCurve3` (with automatic closed-loop wraparound) for constant velocity with zero pauses at waypoints.
- **Camera Waypoint Library (30 Paths)**:
  - Organized across six categories with live mathematically projected SVG trajectory previews:
    - **Orbit (6)**: Classic 360° Orbit, Hero 180° Arc, Counter-Orbit 360°, Low-Angle Orbit, High-Angle Orbit, Pendulum Orbit
    - **Helix (5)**: Rising Helix, Descending Helix, Corkscrew Zoom In, Spiral Pull-Back, Double-Loop Vortex
    - **Flyover / Drone (6)**: Overhead Flyover, Diagonal Drone Sweep, Drone Reveal Rise, Drone Figure-Eight, Orbital Drone Drop, Lateral Tracking Pass
    - **Zoom (5)**: Slow Push-In, Pull-Back Reveal, Vertigo Dolly Zoom, Snap Zoom Close-Up, Telephoto Pan-In
    - **Bounce (4)**: Bounce In, Elastic Drop-In, Hopping Arc, Whip-Bounce Reveal
    - **Dramatic (4)**: Crane Up & Tilt, Dutch Roll Sweep, 4-Angle Showcase, S-Curve Showcase
  - Fit generated paths to the current timeline duration or apply each preset's default timing.
- **Save Timelines, JSON Import/Export & 170 Cinematic Presets**:
  - Open **Timelines** in the top bar to save snapshots of your active sequence (clips, camera keyframes, rig mode, lock XYZ, playback speed, and overlays) to browser storage, copy or download the full timeline as a portable `.json` file, or upload/paste JSON to restore any timeline.
  - Includes **170 ready-to-play cinematic example timelines** across 8 searchable genres (**21** *Action*, **21** *Combat*, **23** *Dance*, **21** *Thriller*, **21** *Cinema*, **21** *Sports*, **21** *Horror*, and **21** *Drama*) built from verified Mixamo clips paired with all 30 choreographed camera paths.
- **Searchable Mixamo Motion Library**: Loads and indexes all 2,446 animations from [`animation_prompts.json`](https://huggingface.co/datasets/tanish434/Mixamo-Animations-Characters/raw/main/animation_prompts.json), with instant multi-keyword search, category filters (`Locomotion`, `Combat`, `Gestures`, `Idle`, `Dance`, `Sports`, `Seated`), a **Random** button to load a random clip from the active filter/tab, saved favorites, and recent history persisted in `localStorage`.
- **Add FBX by URL**: Paste any HTTPS link to a Mixamo `.fbx` file. HuggingFace `/blob/` links (such as `.../animation_motion/Angry_Gesture_2.fbx`), GitHub `/blob/` links, and Dropbox share links are automatically normalized to direct raw download URLs.
- **CORS-Safe Server Proxy**: Express backend (`/api/prompts` and `/api/fbx-proxy`) caches catalog metadata and FBX binaries in memory with HTTPS-only enforcement, DNS/IP SSRF protection, redirect validation, payload size limits, and binary/ASCII FBX verification.
- **Multi-Rig Preview & Retargeting**:
  - **5 Selectable Mixamo Models**: Switch live between **X-Bot**, **Y-Bot**, **SWAT** (`Swat.fbx`), **Knight** (`Castle_Guard_01.fbx`), and **Akai** (`Akai_E_Espiritu.fbx`) — each downloaded cleanly from the dataset with embedded textures, automatic bone-name normalization, and root-scale matching.
  - **Studio Mannequin & Bones Only**: Procedural PBR mannequin or raw `SkeletonHelper` bone visualization available alongside the 5 character models.
  - **Catalog Source Toggle**: Switch between lightweight `animation_motion/` skeleton files (~700 KB) and bundled `animation_motion_ybot/` character meshes (~3 MB).
- **Export Frame & Render Video**:
  - **Export Current Frame**: Save the current 3D view as lossless **PNG** or compact **JPEG**, or copy it directly to your clipboard as **PNG**, at stage size or presets (`1280×720`, `1920×1080`, `1080×1080`, `1080×1920`), with optional floor & grid stage and 3D camera path overlays.
  - **Render Video**: Render the full multi-clip timeline and camera keyframe animation directly in the browser via `MediaRecorder` + canvas capture (`MP4 H.264` where supported, otherwise `WebM VP9/VP8`). Choose resolution, frame rate (`24` / `30` / `60` fps), quality bitrate (`4` / `8` / `14` Mbps), overlays, track frame-by-frame progress with cancel support, preview the rendered clip inline, and download it.
- **Studio Playback Controls**: Collapsible bottom dock (optimized with dynamic viewport height `100dvh` and safe-area insets for iPad/iOS) with an always-accessible **Controls** toggle in the top bar and a 44px **Show Controls** button when collapsed, plus play/pause, frame stepping, timeline ruler scrubbing, loop modes (`Loop`, `Once`, `Ping-Pong`), playback speeds (`0.25x`–`2x`), root-motion lock (`Lock XYZ`), floor grid toggle, camera presets (`3/4`, `Front`, `Side`, `Back`, `Top`), and quick buttons for frame export and video rendering.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / Pause |
| `Left` / `Right` | Step backward / forward one frame |
| `K` | Record camera keyframe at playhead |
| `R` | Restart timeline |
| `H` | Collapse / expand bottom dock |
| `/` | Open and focus library search |
| `Esc` | Close active modal |

## Running Locally

```bash
npm install
npm run dev
```

For production:

```bash
npm run build
npm start
```

The server listens on port `3000` (configurable via `PORT`).

## Deploying to PHP / Apache Shared Hosting (Subfolder Ready)

The Vite build uses relative asset paths (`base: './'`) and bundles drop-in PHP proxy endpoints inside `dist/api/` (`prompts.php`, `fbx-proxy.php`, `health.php`) plus `dist/.htaccess`:

1. Run `npm run build`.
2. Upload the **contents of `dist/`** (including the hidden `.htaccess` file and `api/` folder) to your subfolder (for example, `public_html/mixamoplayer/`).
3. Ensure PHP has `cURL` (or `allow_url_fopen`) enabled. You can verify at `https://your-domain.com/mixamoplayer/api/health.php`.
4. Even if Apache `mod_rewrite` is disabled, the frontend automatically falls back to `./api/prompts.php` and `./api/fbx-proxy.php`.

## Architecture

- `server.ts` — Express backend with `/api/prompts` and `/api/fbx-proxy`, LRU caching, SSRF checks, and Vite middleware in development.
- `src/lib/fbxUrl.ts` — Shared URL normalization, catalog metadata types, and category classification.
- `src/lib/mixamoMannequin.ts` — Procedural articulated studio mannequin generator, Mixamo bone-name normalizer, clip retargeting, and in-place root-motion lock.
- `src/lib/timelineTypes.ts` — Timeline clip and camera keyframe data models, easing functions, and Catmull-Rom spline camera evaluator.
- `src/lib/cameraPaths.ts` — 30 procedural camera waypoint path generators across Orbit, Helix, Flyover/Drone, Zoom, Bounce, and Dramatic categories.
- `src/components/MixamoViewport.tsx` — Three.js WebGL stage with multi-clip crossfade mixer, dynamic camera keyframe/roll follower, 3D camera path visualizer, `RoomEnvironment` PBR lighting, and `OrbitControls`.
- `src/components/TimelineSequencer.tsx` — Collapsible multi-track dock with draggable FBX clips, draggable camera keyframe diamonds, inline clip/keyframe inspectors, and transport controls.
- `src/components/CameraWaypointLibrary.tsx` — Right-side drawer displaying all 30 camera paths with live projected SVG trajectory previews.
- `src/components/AnimationLibraryDrawer.tsx` — Collapsible searchable prompt library with one-click `+` timeline append, category tabs, saved favorites, and recent history.
- `src/components/LoadUrlModal.tsx` — URL loader modal with live link normalization preview, Load on Stage, and Add to Timeline actions.
- `src/lib/timelineProject.ts` — Portable timeline JSON schema, validation, file download, and `localStorage` persistence helpers.
- `src/lib/exampleTimelines.ts` — 10 featured hand-crafted timelines merged with 160 genre presets (170 total) combining verified Mixamo FBX clips with choreographed camera paths.
- `src/lib/generatedTimelines.ts` — Verified dataset of 160 additional cinematic timeline presets (20 per genre across all 8 genres).
- `src/components/TimelinesModal.tsx` — Searchable modal for browsing all 170 cinematic example timelines, saving/loading local snapshots, and importing/exporting timeline JSON.
- `src/components/ExportModal.tsx` — Export modal for saving PNG/JPEG snapshots, copying PNG to clipboard, and rendering timeline videos (MP4/WebM) with progress, cancel, inline preview, and download.
