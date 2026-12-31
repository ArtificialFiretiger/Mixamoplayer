import { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Clapperboard,
  Bookmark,
  FileJson,
  Download,
  Upload,
  Copy,
  Check,
  Trash2,
  Play,
  AlertCircle,
  Loader2,
  Plus,
  Search,
} from 'lucide-react';
import {
  EXAMPLE_TIMELINES,
  type ExampleTimelineProject,
} from '../lib/exampleTimelines';
import {
  downloadTimelineJson,
  estimateProjectDuration,
  parseTimelineProjectJson,
  serializeTimelineProject,
  type TimelineProject,
} from '../lib/timelineProject';

export type TimelinesModalTab = 'presets' | 'saved' | 'json';

interface TimelinesModalProps {
  open: boolean;
  initialTab?: TimelinesModalTab;
  onClose: () => void;
  currentProject: TimelineProject;
  savedTimelines: TimelineProject[];
  onSaveCurrent: (name: string, description: string) => void;
  onSaveProject: (project: TimelineProject) => void;
  onDeleteSaved: (id: string) => void;
  onLoadProject: (project: TimelineProject) => Promise<void>;
  isLoadingProject: boolean;
  loadingLabel: string | null;
}

const RIG_LABELS: Record<string, string> = {
  mannequin: 'Mannequin',
  xbot: 'X-Bot',
  ybot: 'Y-Bot',
  swat: 'SWAT',
  knight: 'Knight',
  akai: 'Akai',
  skeleton: 'Bones',
};

export function TimelinesModal({
  open,
  initialTab = 'presets',
  onClose,
  currentProject,
  savedTimelines,
  onSaveCurrent,
  onSaveProject,
  onDeleteSaved,
  onLoadProject,
  isLoadingProject,
  loadingLabel,
}: TimelinesModalProps) {
  const [tab, setTab] = useState<TimelinesModalTab>(initialTab);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [presetSearch, setPresetSearch] = useState('');
  const [saveName, setSaveName] = useState('');
  const [saveDesc, setSaveDesc] = useState('');
  const [exportName, setExportName] = useState('');
  const [exportDesc, setExportDesc] = useState('');
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setStatusMsg(null);
      setErrorMsg(null);
      setExportName(currentProject.name || 'My Timeline');
      setExportDesc(currentProject.description || '');
      if (!saveName) {
        setSaveName(currentProject.name !== 'Untitled Timeline' ? currentProject.name : '');
      }
    }
    // Only reset when opening the modal
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialTab]);

  const { categories, categoryCounts } = useMemo(() => {
    const counts: Record<string, number> = { All: EXAMPLE_TIMELINES.length };
    for (const ex of EXAMPLE_TIMELINES) {
      const cat = ex.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return {
      categories: ['All', ...Object.keys(counts).filter((k) => k !== 'All')],
      categoryCounts: counts,
    };
  }, []);

  const filteredExamples = useMemo(() => {
    const q = presetSearch.trim().toLowerCase();
    return EXAMPLE_TIMELINES.filter((ex) => {
      if (categoryFilter !== 'All' && ex.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        (ex.description || '').toLowerCase().includes(q) ||
        (ex.category || '').toLowerCase().includes(q) ||
        ex.cameraLabel.toLowerCase().includes(q) ||
        ex.clips.some((c) => c.title.toLowerCase().includes(q))
      );
    });
  }, [categoryFilter, presetSearch]);

  const exportPreviewProject = useMemo(
    () =>
      serializeTimelineProject({
        id: currentProject.id,
        name: exportName.trim() || currentProject.name || 'My Timeline',
        description: exportDesc,
        category: currentProject.category || 'Custom',
        clips: currentProject.clips.map((c, idx) => ({
          ...c,
          id: `exp_clip_${idx}`,
          buffer: new ArrayBuffer(0),
        })),
        cameraKeyframes: currentProject.cameraKeyframes,
        cameraPathId: currentProject.cameraPathId,
        settings: currentProject.settings,
      }),
    [currentProject, exportName, exportDesc]
  );

  const exportJsonText = useMemo(
    () => JSON.stringify(exportPreviewProject, null, 2),
    [exportPreviewProject]
  );

  if (!open) return null;

  const hasExportableClips = currentProject.clips.length > 0;

  const handleTriggerLoad = async (project: TimelineProject) => {
    setErrorMsg(null);
    setStatusMsg(null);
    await onLoadProject(project);
    onClose();
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasExportableClips) {
      setErrorMsg('Load at least one remote URL clip before saving.');
      return;
    }
    const cleanName = saveName.trim() || `Timeline ${savedTimelines.length + 1}`;
    onSaveCurrent(cleanName, saveDesc.trim());
    setSaveName('');
    setSaveDesc('');
    setErrorMsg(null);
    setStatusMsg(`Saved "${cleanName}" to browser storage.`);
  };

  const handleCopyJson = async () => {
    if (!hasExportableClips) {
      setErrorMsg('No remote FBX clips on the timeline to export.');
      return;
    }
    try {
      await navigator.clipboard.writeText(exportJsonText);
      setErrorMsg(null);
      setStatusMsg('Copied timeline JSON to clipboard.');
    } catch {
      setErrorMsg('Clipboard write blocked by browser. Use Download .json instead.');
    }
  };

  const handleDownloadJson = () => {
    if (!hasExportableClips) {
      setErrorMsg('No remote FBX clips on the timeline to export.');
      return;
    }
    downloadTimelineJson(exportPreviewProject);
    setErrorMsg(null);
    setStatusMsg(`Downloaded ${exportPreviewProject.name}.json`);
  };

  const handleFileImport = async (file: File) => {
    try {
      const text = await file.text();
      setImportText(text);
      const { project, error } = parseTimelineProjectJson(text);
      if (error || !project) {
        setErrorMsg(error || 'Could not parse timeline JSON.');
        setStatusMsg(null);
        return;
      }
      setErrorMsg(null);
      setStatusMsg(`Loaded "${project.name}" (${project.clips.length} clips). Click Import & Play.`);
    } catch {
      setErrorMsg('Could not read the selected JSON file.');
    }
  };

  const handleImportSubmit = async (alsoSave: boolean) => {
    const { project, error } = parseTimelineProjectJson(importText);
    if (error || !project) {
      setErrorMsg(error || 'Invalid timeline JSON.');
      setStatusMsg(null);
      return;
    }
    if (alsoSave) {
      onSaveProject(project);
    }
    await handleTriggerLoad(project);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="timelines-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoadingProject) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-xl bg-[#181c23] border border-white/[0.1] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <Clapperboard className="w-4 h-4 text-amber-400" />
            <h2 id="timelines-modal-title" className="text-sm font-semibold text-[#edf0f5]">
              Timelines &amp; Cinematic Presets
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {isLoadingProject && (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {loadingLabel || 'Loading sequence...'}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close timelines modal"
              className="p-1 text-[#8c95a5] hover:text-white hover:bg-white/[0.06] rounded-md transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="shrink-0 px-5 pt-4">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0f1116] border border-white/[0.07]">
            <button
              type="button"
              onClick={() => {
                setTab('presets');
                setErrorMsg(null);
                setStatusMsg(null);
              }}
              className={`h-8 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                tab === 'presets'
                  ? 'bg-amber-500/18 text-amber-300'
                  : 'text-[#8c95a5] hover:text-white'
              }`}
            >
              <Clapperboard className="w-3.5 h-3.5" />
              <span>Cinematic ({EXAMPLE_TIMELINES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('saved');
                setErrorMsg(null);
                setStatusMsg(null);
              }}
              className={`h-8 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                tab === 'saved'
                  ? 'bg-amber-500/18 text-amber-300'
                  : 'text-[#8c95a5] hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved ({savedTimelines.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('json');
                setErrorMsg(null);
                setStatusMsg(null);
              }}
              className={`h-8 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                tab === 'json'
                  ? 'bg-amber-500/18 text-amber-300'
                  : 'text-[#8c95a5] hover:text-white'
              }`}
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>JSON Import / Export</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto studio-scroll p-5 space-y-4">
          {statusMsg && (
            <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* TAB 1: Cinematic Example Timelines */}
          {tab === 'presets' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-3.5 h-3.5 text-[#6f7889] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={presetSearch}
                    onChange={(e) => setPresetSearch(e.target.value)}
                    placeholder={`Search ${EXAMPLE_TIMELINES.length} timelines by name, move, or camera...`}
                    className="w-full h-9 pl-8.5 pr-8 rounded-lg bg-[#0d1015] border border-white/[0.1] text-xs text-[#e8ebf1] placeholder:text-[#5c6575] focus:outline-none focus:border-amber-500/70"
                  />
                  {presetSearch && (
                    <button
                      type="button"
                      onClick={() => setPresetSearch('')}
                      aria-label="Clear timeline search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6f7889] hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <span className="text-[11px] font-mono text-[#7c8596] tabular-nums whitespace-nowrap shrink-0">
                  {filteredExamples.length} shown
                </span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto studio-scroll pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'text-[#8c95a5] hover:text-white bg-white/[0.04]'
                    }`}
                  >
                    {cat} ({categoryCounts[cat] ?? 0})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredExamples.map((preset: ExampleTimelineProject) => {
                  const estDur = estimateProjectDuration(preset);
                  return (
                    <div
                      key={preset.id}
                      className="rounded-lg bg-[#11151b] border border-white/[0.08] hover:border-amber-500/40 p-3.5 flex flex-col gap-2.5 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-[13px] font-semibold text-[#eef1f6] truncate">
                            {preset.name}
                          </h3>
                          <p className="text-[11px] text-[#8a94a6] mt-0.5 leading-snug line-clamp-2">
                            {preset.description}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono text-[#7c8596] tabular-nums shrink-0 pt-0.5">
                          ~{estDur.toFixed(1)}s
                        </span>
                      </div>

                      <div className="text-[10px] font-mono text-[#9aa3b2] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                        <span>{preset.clips.length} clips</span>
                        <span aria-hidden="true">·</span>
                        <span>{preset.cameraLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{RIG_LABELS[preset.settings.rigMode] ?? preset.settings.rigMode}</span>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.06] mt-auto">
                        <button
                          type="button"
                          onClick={() => downloadTimelineJson(preset)}
                          title="Download preset as JSON"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-[#aeb6c5] hover:text-white bg-white/[0.05] hover:bg-white/[0.1] transition-colors cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          JSON
                        </button>
                        <button
                          type="button"
                          disabled={isLoadingProject}
                          onClick={() => handleTriggerLoad(preset)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Load Sequence
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* TAB 2: Saved Timelines in localStorage */}
          {tab === 'saved' && (
            <>
              <form
                onSubmit={handleSave}
                className="rounded-lg bg-[#11151b] border border-white/[0.08] p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#edf0f5]">
                    Save Current Timeline
                  </span>
                  <span className="text-[11px] font-mono text-[#7c8596] tabular-nums">
                    {currentProject.clips.length} clips · {currentProject.cameraKeyframes.length} cam keys
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="Timeline name (e.g. Action Reel)"
                    className="h-9 px-3 rounded-lg bg-[#0d1015] border border-white/[0.1] text-xs text-[#e8ebf1] placeholder:text-[#5c6575] focus:outline-none focus:border-amber-500/70"
                  />
                  <input
                    type="text"
                    value={saveDesc}
                    onChange={(e) => setSaveDesc(e.target.value)}
                    placeholder="Notes (optional)"
                    className="h-9 px-3 rounded-lg bg-[#0d1015] border border-white/[0.1] text-xs text-[#e8ebf1] placeholder:text-[#5c6575] focus:outline-none focus:border-amber-500/70"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!hasExportableClips}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Save Snapshot
                  </button>
                </div>
              </form>

              {savedTimelines.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#7c8596]">
                  No saved timelines yet. Save your current sequence above or import a JSON file.
                </div>
              ) : (
                <div className="space-y-2">
                  {savedTimelines.map((tl) => {
                    const estDur = estimateProjectDuration(tl);
                    return (
                      <div
                        key={tl.id}
                        className="rounded-lg bg-[#11151b] border border-white/[0.08] p-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-semibold text-[#eef1f6] truncate">
                            {tl.name}
                          </div>
                          {tl.description && (
                            <p className="text-[11px] text-[#8a94a6] truncate">
                              {tl.description}
                            </p>
                          )}
                          <div className="text-[10px] font-mono text-[#7c8596] tabular-nums mt-0.5">
                            {tl.clips.length} clips · {tl.cameraKeyframes.length} cam keys · {estDur.toFixed(1)}s · {RIG_LABELS[tl.settings.rigMode] ?? tl.settings.rigMode}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => downloadTimelineJson(tl)}
                            title="Export JSON"
                            className="p-2 rounded-md text-[#9aa3b2] hover:text-white bg-white/[0.05] hover:bg-white/[0.1] transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSaved(tl.id)}
                            title="Delete saved timeline"
                            className="p-2 rounded-md text-[#8c95a5] hover:text-red-300 bg-white/[0.05] hover:bg-red-500/15 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isLoadingProject}
                            onClick={() => handleTriggerLoad(tl)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            Load
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* TAB 3: JSON Import / Export */}
          {tab === 'json' && (
            <div className="space-y-4">
              {/* Export Panel */}
              <div className="rounded-lg bg-[#11151b] border border-white/[0.08] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[#edf0f5]">
                    Export Current Timeline as JSON
                  </h3>
                  <span className="text-[11px] font-mono text-[#7c8596] tabular-nums">
                    {currentProject.clips.length} clips · {currentProject.cameraKeyframes.length} cam keys
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={exportName}
                    onChange={(e) => setExportName(e.target.value)}
                    placeholder="Project name"
                    className="h-9 px-3 rounded-lg bg-[#0d1015] border border-white/[0.1] text-xs text-[#e8ebf1] placeholder:text-[#5c6575] focus:outline-none focus:border-amber-500/70"
                  />
                  <input
                    type="text"
                    value={exportDesc}
                    onChange={(e) => setExportDesc(e.target.value)}
                    placeholder="Description (optional)"
                    className="h-9 px-3 rounded-lg bg-[#0d1015] border border-white/[0.1] text-xs text-[#e8ebf1] placeholder:text-[#5c6575] focus:outline-none focus:border-amber-500/70"
                  />
                </div>

                <textarea
                  readOnly
                  value={exportJsonText}
                  rows={6}
                  className="w-full p-2.5 rounded-lg bg-[#0b0e12] border border-white/[0.08] text-[10px] font-mono text-[#9aa3b2] resize-none focus:outline-none studio-scroll"
                />

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={!hasExportableClips}
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#e8ebf1] bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy JSON
                  </button>
                  <button
                    type="button"
                    disabled={!hasExportableClips}
                    onClick={handleDownloadJson}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download .json
                  </button>
                </div>
              </div>

              {/* Import Panel */}
              <div className="rounded-lg bg-[#11151b] border border-white/[0.08] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[#edf0f5]">
                    Import Timeline JSON
                  </h3>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,application/json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileImport(file);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-[#d5dae3] hover:text-white bg-white/[0.06] hover:bg-white/[0.12] transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload .json file
                    </button>
                  </div>
                </div>

                <textarea
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder='Paste exported timeline JSON here ({"version": 1, "clips": [...], "cameraKeyframes": [...]})'
                  rows={6}
                  className="w-full p-2.5 rounded-lg bg-[#0b0e12] border border-white/[0.1] text-[10px] font-mono text-[#e8ebf1] placeholder:text-[#525b6b] resize-y focus:outline-none focus:border-amber-500/70 studio-scroll"
                />

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={isLoadingProject || !importText.trim()}
                    onClick={() => handleImportSubmit(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#e8ebf1] bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    Import &amp; Save
                  </button>
                  <button
                    type="button"
                    disabled={isLoadingProject || !importText.trim()}
                    onClick={() => handleImportSubmit(false)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#111317] bg-amber-500 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Import &amp; Play
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
