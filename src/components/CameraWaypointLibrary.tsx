import { useMemo, useState } from 'react';
import { X, Video, Search } from 'lucide-react';
import {
  CAMERA_PATH_CATEGORIES,
  CAMERA_PATH_LIBRARY,
  type CameraPathCategory,
  type CameraPathPreset,
} from '../lib/cameraPaths';

interface CameraWaypointLibraryProps {
  open: boolean;
  onClose: () => void;
  activePathId: string | null;
  onApplyPath: (preset: CameraPathPreset, fitToTimeline: boolean) => void;
  timelineDuration: number;
}

function PathPreviewSvg({ preset }: { preset: CameraPathPreset }) {
  const { pathD, startPt, endPt } = useMemo(() => {
    const kfs = preset.build(4, { x: 0, y: 0.9, z: 0 });
    // Project 3D waypoints in an isometric-ish angled projection so height/helix reads clearly
    const projected = kfs.map((kf) => {
      const px = kf.position.x * 0.85 - kf.position.z * 0.45;
      const py = -kf.position.y * 0.95 + kf.position.z * 0.35 + kf.position.x * 0.1;
      return { x: px, y: py };
    });

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of projected) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    const pad = 7;
    const w = 56;
    const h = 38;
    const spanX = Math.max(maxX - minX, 0.5);
    const spanY = Math.max(maxY - minY, 0.5);
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanY);
    const offX = (w - spanX * scale) / 2 - minX * scale;
    const offY = (h - spanY * scale) / 2 - minY * scale;

    const mapped = projected.map((p) => ({
      x: p.x * scale + offX,
      y: p.y * scale + offY,
    }));

    const d = mapped
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    return {
      pathD: d,
      startPt: mapped[0],
      endPt: mapped[mapped.length - 1],
    };
  }, [preset]);

  return (
    <svg
      width="56"
      height="38"
      viewBox="0 0 56 38"
      className="shrink-0 rounded bg-[#0f1116] border border-white/[0.06]"
      aria-hidden="true"
    >
      {/* Center subject dot */}
      <circle cx="28" cy="21" r="1.8" fill="rgba(255,255,255,0.28)" />
      {/* Camera trajectory */}
      <path
        d={pathD}
        fill="none"
        stroke="#f59e0b"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.88"
      />
      {startPt && (
        <circle cx={startPt.x} cy={startPt.y} r="2" fill="#e5e9f0" />
      )}
      {endPt && (
        <circle cx={endPt.x} cy={endPt.y} r="2.2" fill="#f59e0b" />
      )}
    </svg>
  );
}

export function CameraWaypointLibrary({
  open,
  onClose,
  activePathId,
  onApplyPath,
  timelineDuration,
}: CameraWaypointLibraryProps) {
  const [category, setCategory] = useState<CameraPathCategory>('All');
  const [query, setQuery] = useState('');
  const [fitToTimeline, setFitToTimeline] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAMERA_PATH_LIBRARY.filter((preset) => {
      if (category !== 'All' && preset.category !== category) return false;
      if (!q) return true;
      return `${preset.name} ${preset.category} ${preset.description}`
        .toLowerCase()
        .includes(q);
    });
  }, [category, query]);

  if (!open) return null;

  return (
    <aside
      aria-label="Camera Waypoint Library"
      className="w-full sm:w-[320px] shrink-0 h-full bg-[#16191f] border-l border-white/[0.08] flex flex-col z-20"
    >
      {/* Header */}
      <div className="p-4 pb-3 border-b border-white/[0.06] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Video className="w-4 h-4 text-amber-400 shrink-0" />
            <h2 className="text-sm font-semibold text-[#e8ebf1] whitespace-nowrap">
              Camera Paths
            </h2>
            <span className="text-xs font-mono text-[#7c8596] tabular-nums">
              {CAMERA_PATH_LIBRARY.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera paths"
            className="w-10 h-10 flex items-center justify-center text-[#8c95a5] hover:text-white hover:bg-white/[0.06] rounded-md transition-colors cursor-pointer touch-manipulation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#6c7586] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter orbit, helix, drone, bounce..."
            className="w-full h-8 pl-9 pr-3 rounded-lg bg-[#0f1115] border border-white/[0.08] text-xs text-[#e8ebf1] placeholder:text-[#636c7d] focus:outline-none focus:border-amber-500/60 transition-colors"
          />
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 studio-scroll">
          {CAMERA_PATH_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'text-[#858e9e] hover:text-[#dce1ea] hover:bg-white/[0.04]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Duration fit toggle */}
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[#80899a]">Path timing</span>
          <div className="flex items-center gap-1 bg-[#0e1014] p-0.5 rounded-md">
            <button
              type="button"
              onClick={() => setFitToTimeline(true)}
              className={`px-2 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
                fitToTimeline ? 'bg-[#252a36] text-[#f1f3f7]' : 'text-[#737c8d] hover:text-[#cbd1dc]'
              }`}
            >
              Fit ({timelineDuration.toFixed(1)}s)
            </button>
            <button
              type="button"
              onClick={() => setFitToTimeline(false)}
              className={`px-2 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
                !fitToTimeline ? 'bg-[#252a36] text-[#f1f3f7]' : 'text-[#737c8d] hover:text-[#cbd1dc]'
              }`}
            >
              Preset
            </button>
          </div>
        </div>
      </div>

      {/* Paths list */}
      <div className="flex-1 overflow-y-auto studio-scroll divide-y divide-white/[0.04]">
        {filtered.map((preset) => {
          const isActive = preset.id === activePathId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPath(preset, fitToTimeline)}
              className={`w-full text-left px-3.5 py-2.5 flex items-center gap-3 transition-colors cursor-pointer ${
                isActive ? 'bg-amber-500/[0.09]' : 'hover:bg-white/[0.035]'
              }`}
            >
              <PathPreviewSvg preset={preset} />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p
                  className={`text-[13px] font-medium truncate ${
                    isActive ? 'text-amber-300' : 'text-[#e5e9f0]'
                  }`}
                >
                  {preset.name}
                </p>
                <p className="text-[11px] text-[#848d9e] line-clamp-1">
                  {preset.description}
                </p>
                <div className="text-[10px] font-mono text-[#656f81] flex items-center gap-1.5">
                  <span>{preset.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{preset.defaultDuration}s</span>
                </div>
              </div>
            </button>
          );
        })}

        {filtered.length === 0 && (
          <div className="p-8 text-center text-xs text-[#7c8596]">
            No camera paths match "{query}".
          </div>
        )}
      </div>
    </aside>
  );
}
