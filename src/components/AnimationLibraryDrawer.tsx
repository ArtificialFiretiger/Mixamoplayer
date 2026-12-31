import { useMemo, useState, useEffect, useRef } from 'react';
import {
  Search,
  Star,
  X,
  Clock,
  ChevronRight,
  RotateCcw,
  Plus,
  Shuffle,
} from 'lucide-react';
import {
  ANIMATION_CATEGORIES,
  type AnimationCatalogEntry,
  type AnimationCategory,
} from '../lib/fbxUrl';

export type LibraryTab = 'catalog' | 'favorites' | 'recent';

export interface RecentItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  filename: string;
  isCustom?: boolean;
  timestamp: number;
}

interface AnimationLibraryDrawerProps {
  open: boolean;
  onClose: () => void;
  activeTab: LibraryTab;
  onTabChange: (tab: LibraryTab) => void;
  entries: AnimationCatalogEntry[];
  catalogLoading: boolean;
  catalogError: string | null;
  onRetryCatalog: () => void;
  activeUrl: string;
  activeFilename: string;
  favorites: string[];
  onToggleFavorite: (filename: string) => void;
  recentItems: RecentItem[];
  onSelectEntry: (entry: AnimationCatalogEntry) => void;
  onAddToTimeline: (entry: AnimationCatalogEntry) => void;
  onSelectRecent: (item: RecentItem) => void;
  onOpenUrlModal: () => void;
  useEmbeddedYbot: boolean;
  onToggleEmbeddedYbot: (val: boolean) => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

const PAGE_SIZE = 80;

export function AnimationLibraryDrawer({
  open,
  onClose,
  activeTab,
  onTabChange,
  entries,
  catalogLoading,
  catalogError,
  onRetryCatalog,
  activeUrl,
  activeFilename,
  favorites,
  onToggleFavorite,
  recentItems,
  onSelectEntry,
  onAddToTimeline,
  onSelectRecent,
  onOpenUrlModal,
  useEmbeddedYbot,
  onToggleEmbeddedYbot,
  searchInputRef,
}: AnimationLibraryDrawerProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<AnimationCategory>('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const localSearchRef = useRef<HTMLInputElement | null>(null);
  const inputRef = searchInputRef ?? localSearchRef;

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, category, activeTab]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    return entries.filter((entry) => {
      if (activeTab === 'favorites' && !favoriteSet.has(entry.filename)) {
        return false;
      }
      if (activeTab === 'catalog' && category !== 'All' && entry.category !== category) {
        return false;
      }
      if (tokens.length === 0) return true;
      const hay = `${entry.title} ${entry.prompt} ${entry.description} ${entry.filename} ${entry.category}`.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    });
  }, [entries, query, category, activeTab, favoriteSet]);

  const filteredRecent = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recentItems;
    return recentItems.filter((item) =>
      `${item.title} ${item.subtitle} ${item.filename} ${item.url}`.toLowerCase().includes(q)
    );
  }, [recentItems, query]);

  const shownEntries = filteredEntries.slice(0, visibleCount);
  const hasMore = filteredEntries.length > visibleCount;

  const canPickRandom =
    activeTab === 'recent' ? filteredRecent.length > 0 : filteredEntries.length > 0;

  const handlePickRandom = () => {
    if (activeTab === 'recent') {
      if (filteredRecent.length === 0) return;
      const pool =
        filteredRecent.length > 1
          ? filteredRecent.filter((it) => it.url !== activeUrl && it.filename !== activeFilename)
          : filteredRecent;
      const source = pool.length > 0 ? pool : filteredRecent;
      const pick = source[Math.floor(Math.random() * source.length)];
      onSelectRecent(pick);
      return;
    }

    if (filteredEntries.length === 0) return;
    const pool =
      filteredEntries.length > 1
        ? filteredEntries.filter((e) => e.filename !== activeFilename)
        : filteredEntries;
    const source = pool.length > 0 ? pool : filteredEntries;
    const pick = source[Math.floor(Math.random() * source.length)];
    onSelectEntry(pick);
  };

  if (!open) return null;

  return (
    <aside
      aria-label="Animation Library"
      className="w-full sm:w-[340px] shrink-0 h-full bg-[#16191f] border-r border-white/[0.08] flex flex-col z-20"
    >
      {/* Search header */}
      <div className="p-4 pb-3 border-b border-white/[0.06] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="text-sm font-semibold text-[#e8ebf1] tracking-tight whitespace-nowrap">
              Animations
            </h2>
            {entries.length > 0 && (
              <span className="text-xs font-mono text-[#7c8596] tabular-nums whitespace-nowrap">
                {activeTab === 'recent'
                  ? recentItems.length
                  : filteredEntries.length.toLocaleString()}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={!canPickRandom}
              onClick={handlePickRandom}
              title={`Load a random animation from ${activeTab === 'recent' ? 'recent' : 'filtered'} list`}
              aria-label="Load random animation"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#d5dae3] hover:text-white bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer touch-manipulation"
            >
              <Shuffle className="w-3.5 h-3.5 text-amber-400" />
              Random
            </button>
            <button
              type="button"
              onClick={onOpenUrlModal}
              className="px-2 py-1 text-xs font-medium text-amber-400 hover:text-amber-300 hover:bg-white/[0.05] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Add URL
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close library"
              className="w-10 h-10 flex items-center justify-center text-[#8c95a5] hover:text-white hover:bg-white/[0.06] rounded-md transition-colors cursor-pointer touch-manipulation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#6c7586] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts, actions, filenames..."
            className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#0f1115] border border-white/[0.08] text-xs text-[#e8ebf1] placeholder:text-[#636c7d] focus:outline-none focus:border-amber-500/60 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-1 text-[#6c7586] hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Library tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#101216] rounded-lg">
          {([
            { id: 'catalog', label: 'All Clips' },
            { id: 'favorites', label: `Saved (${favorites.length})` },
            { id: 'recent', label: 'Recent' },
          ] as const).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                  active
                    ? 'bg-[#222732] text-[#f3f5f8]'
                    : 'text-[#8790a0] hover:text-[#d8dde6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Category filter bar for Catalog tab */}
        {activeTab === 'catalog' && (
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 studio-scroll">
            {ANIMATION_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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
        )}
      </div>

      {/* Results list */}
      <div className="flex-1 overflow-y-auto studio-scroll">
        {activeTab !== 'recent' && catalogLoading && entries.length === 0 ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <div className="h-3.5 w-3/5 bg-white/[0.06] rounded" />
                <div className="h-2.5 w-4/5 bg-white/[0.04] rounded" />
              </div>
            ))}
          </div>
        ) : activeTab !== 'recent' && catalogError && entries.length === 0 ? (
          <div className="p-6 text-center space-y-3">
            <p className="text-sm font-medium text-[#e8ebf1]">
              Unable to load animation catalog
            </p>
            <p className="text-xs text-[#8790a0] leading-relaxed">
              {catalogError}
            </p>
            <button
              type="button"
              onClick={onRetryCatalog}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111317] bg-amber-500 hover:bg-amber-400 rounded-md transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        ) : activeTab === 'recent' ? (
          filteredRecent.length === 0 ? (
            <div className="p-8 text-center space-y-1.5">
              <Clock className="w-5 h-5 text-[#5b6372] mx-auto mb-2" />
              <p className="text-sm font-medium text-[#c5ccd8]">No recent animations</p>
              <p className="text-xs text-[#737c8d]">
                Clips you load from the catalog or by URL will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {filteredRecent.map((item) => {
                const isActive =
                  activeUrl === item.url ||
                  (item.filename && item.filename === activeFilename && !item.isCustom);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectRecent(item)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-2.5 transition-colors cursor-pointer ${
                      isActive ? 'bg-amber-500/[0.09]' : 'hover:bg-white/[0.035]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p
                        className={`text-[13px] font-medium truncate ${
                          isActive ? 'text-amber-300' : 'text-[#e5e9f0]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-[#848d9e] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 mt-1 ${
                        isActive ? 'text-amber-400' : 'text-[#4d5564]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )
        ) : shownEntries.length === 0 ? (
          <div className="p-8 text-center space-y-1.5">
            <p className="text-sm font-medium text-[#c5ccd8]">
              {activeTab === 'favorites' ? 'No saved animations yet' : 'No matching animations'}
            </p>
            <p className="text-xs text-[#737c8d]">
              {activeTab === 'favorites'
                ? 'Click the star icon on any animation to bookmark it here.'
                : 'Try a broader keyword or switch category filter.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {shownEntries.map((entry) => {
              const targetUrl = useEmbeddedYbot ? entry.ybotUrl : entry.motionUrl;
              const isActive =
                activeUrl === targetUrl ||
                activeUrl === entry.motionUrl ||
                activeUrl === entry.ybotUrl ||
                activeFilename === entry.filename;
              const isFav = favoriteSet.has(entry.filename);

              return (
                <div
                  key={entry.filename}
                  className={`group flex items-start transition-colors ${
                    isActive ? 'bg-amber-500/[0.09]' : 'hover:bg-white/[0.035]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectEntry(entry)}
                    title={`Click to replace timeline with ${entry.title}`}
                    className="flex-1 min-w-0 text-left px-4 py-3 cursor-pointer space-y-0.5 touch-manipulation"
                  >
                    <p
                      className={`text-[13px] font-medium leading-snug truncate ${
                        isActive ? 'text-amber-300' : 'text-[#e5e9f0]'
                      }`}
                    >
                      {entry.title}
                    </p>
                    {entry.description && (
                      <p className="text-xs text-[#8a94a6] line-clamp-1">
                        {entry.description}
                      </p>
                    )}
                    <div className="flex items-center gap-1.5 text-[11px] text-[#667082] pt-0.5 truncate">
                      <span>{entry.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono truncate">{entry.filename}</span>
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0 pr-2 py-1.5 self-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToTimeline(entry);
                      }}
                      title={`Add ${entry.title} to timeline`}
                      aria-label={`Add ${entry.title} to timeline`}
                      className="w-11 h-11 rounded-lg bg-white/[0.05] hover:bg-amber-500/20 active:bg-amber-500/30 border border-white/[0.08] text-amber-400 hover:text-amber-300 flex items-center justify-center transition-colors cursor-pointer touch-manipulation"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(entry.filename);
                      }}
                      aria-label={isFav ? `Remove ${entry.title} from saved` : `Save ${entry.title}`}
                      className={`w-10 h-11 rounded-lg flex items-center justify-center transition-colors cursor-pointer touch-manipulation ${
                        isFav
                          ? 'text-amber-400 hover:text-amber-300 hover:bg-white/[0.05]'
                          : 'text-[#5a6375] hover:text-[#cfd5e0] hover:bg-white/[0.05]'
                      }`}
                    >
                      <Star className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              );
            })}

            {hasMore && (
              <div className="p-3">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="w-full py-2 text-xs font-medium text-[#c5ccd8] hover:text-white bg-white/[0.04] hover:bg-white/[0.08] rounded-md transition-colors cursor-pointer"
                >
                  Show {Math.min(PAGE_SIZE, filteredEntries.length - visibleCount)} more ({(filteredEntries.length - visibleCount).toLocaleString()} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Compact dataset source toggle footer */}
      <div className="px-4 py-2.5 border-t border-white/[0.06] bg-[#13161b] flex items-center justify-between gap-3">
        <span className="text-[11px] text-[#7f8899] whitespace-nowrap">
          Catalog source file
        </span>
        <div className="flex items-center gap-1 bg-[#0e1014] p-0.5 rounded-md">
          <button
            type="button"
            onClick={() => onToggleEmbeddedYbot(false)}
            className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              !useEmbeddedYbot ? 'bg-[#252a36] text-[#f1f3f7]' : 'text-[#737c8d] hover:text-[#cbd1dc]'
            }`}
            title="Lightweight skeleton-only FBX (~700 KB), works with all 5 Mixamo models, Mannequin, and Bones Only"
          >
            Motion Only
          </button>
          <button
            type="button"
            onClick={() => onToggleEmbeddedYbot(true)}
            className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              useEmbeddedYbot ? 'bg-[#252a36] text-[#f1f3f7]' : 'text-[#737c8d] hover:text-[#cbd1dc]'
            }`}
            title="Bundled Y-Bot character mesh FBX (~3 MB)"
          >
            Y-Bot Mesh
          </button>
        </div>
      </div>
    </aside>
  );
}
