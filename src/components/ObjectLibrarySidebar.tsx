import React, { useMemo, useState } from 'react';
import { Search, Plus, ArrowRight, UserCheck, GitBranch } from 'lucide-react';
import {
  MOTION_OBJECTS_CATALOG,
  MOTION_OBJECT_CATEGORIES,
} from '../data/motionObjectsCatalog';
import { POSE_SUBGROUPS } from '../data/characterPosesCatalog';
import { TECH_HISTORY_SUBGROUPS } from '../data/techHistoryCatalog';
import {
  MotionObjectDefinition,
  ObjectCategory,
  SketchStyleMode,
} from '../types/studio';
import { ObjectThumbnailCanvas } from './ObjectThumbnailCanvas';

interface ObjectLibrarySidebarProps {
  onAddObject: (obj: MotionObjectDefinition) => void;
  onOpenInSubCanvas?: (obj: MotionObjectDefinition) => void;
  appendSequentially: boolean;
  onToggleAppendMode: (seq: boolean) => void;
  defaultSketchStyle: SketchStyleMode;
  onChangeDefaultSketchStyle: (style: SketchStyleMode) => void;
}

export const ObjectLibrarySidebar: React.FC<ObjectLibrarySidebarProps> = ({
  onAddObject,
  onOpenInSubCanvas,
  appendSequentially,
  onToggleAppendMode,
  defaultSketchStyle,
  onChangeDefaultSketchStyle,
}) => {
  const [librarySection, setLibrarySection] = useState<'stickmen' | 'objects'>('stickmen');
  const [stickmanBuildFilter, setStickmanBuildFilter] = useState<'all' | 'thin' | 'med' | 'thick' | 'ex' | 'fin'>('all');
  const [selectedCategory, setSelectedCategory] = useState<ObjectCategory>('all');
  const [selectedPoseSubgroup, setSelectedPoseSubgroup] = useState<string>('all_poses');
  const [selectedTechSubgroup, setSelectedTechSubgroup] = useState<string>('all_tech');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredObjects = useMemo(() => {
    return MOTION_OBJECTS_CATALOG.filter((item) => {
      if (librarySection === 'stickmen') {
        if (item.category !== 'stickman_studio') return false;
        if (stickmanBuildFilter !== 'all') {
          if (!item.id.startsWith(`stickman-${stickmanBuildFilter}-`)) {
            return false;
          }
        }
      } else {
        if (item.category === 'stickman_studio') return false;
        const matchesCat =
          selectedCategory === 'all' || item.category === selectedCategory;
        if (!matchesCat) return false;

        if (
          selectedCategory === 'character_poses' &&
          selectedPoseSubgroup !== 'all_poses' &&
          item.poseSubgroup !== selectedPoseSubgroup
        ) {
          return false;
        }

        if (
          selectedCategory === 'tech_history_pack' &&
          selectedTechSubgroup !== 'all_tech' &&
          item.poseSubgroup !== selectedTechSubgroup
        ) {
          return false;
        }
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.urduName.includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.motionDescription.toLowerCase().includes(q)
      );
    });
  }, [librarySection, stickmanBuildFilter, selectedCategory, selectedPoseSubgroup, selectedTechSubgroup, searchQuery]);

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    obj: MotionObjectDefinition
  ) => {
    e.dataTransfer.setData('application/x-sketchmotion-object', obj.id);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside className="w-80 border-r border-slate-800 bg-[#0B0F19] flex flex-col shrink-0 select-none">
      {/* Top Library Header & 2-Section Switcher */}
      <div className="p-3.5 border-b border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-200">
            2D Motion Library ({MOTION_OBJECTS_CATALOG.length})
          </h2>
          <span className="text-[11px] text-amber-400 font-medium">2 Sections · Ultra-HD</span>
        </div>

        {/* 2 Main Sections: Section 1 (Stickmen) | Section 2 (All Objects & Ghosts) */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-slate-950 border border-slate-700/80">
          <button
            onClick={() => setLibrarySection('stickmen')}
            className={`py-1.5 px-2 rounded text-[11px] font-semibold transition-colors cursor-pointer truncate ${
              librarySection === 'stickmen'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            1. Stickmen (اسٹک مین 60)
          </button>
          <button
            onClick={() => setLibrarySection('objects')}
            className={`py-1.5 px-2 rounded text-[11px] font-semibold transition-colors cursor-pointer truncate ${
              librarySection === 'objects'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            2. Objects & Ghosts
          </button>
        </div>

        {/* Colored vs Uncolored (Outline-Only) Mode Toggle */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-slate-900 border border-slate-800">
          <button
            onClick={() => onChangeDefaultSketchStyle('color-filled')}
            className={`py-1 px-2 rounded text-[11px] font-medium transition-colors cursor-pointer truncate ${
              defaultSketchStyle === 'color-filled'
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Colored (کلر والے)
          </button>
          <button
            onClick={() => onChangeDefaultSketchStyle('outline-only')}
            className={`py-1 px-2 rounded text-[11px] font-medium transition-colors cursor-pointer truncate ${
              defaultSketchStyle === 'outline-only'
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            No Color (کلر کے بغیر)
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              librarySection === 'stickmen'
                ? 'Search stickman (thin, thick, walk, sit...)'
                : 'Search ghost, virus, car, pose...'
            }
            className="w-full pl-8 pr-3 py-1.5 rounded-md bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Same Track Sequential vs New Track Line Insertion Toggle */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-slate-900 border border-slate-800">
          <button
            onClick={() => onToggleAppendMode(true)}
            className={`py-1 px-2 rounded text-[11px] font-medium transition-colors cursor-pointer truncate ${
              appendSequentially
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Same Line Next (ایک کے آگے ایک)
          </button>
          <button
            onClick={() => onToggleAppendMode(false)}
            className={`py-1 px-2 rounded text-[11px] font-medium transition-colors cursor-pointer truncate ${
              !appendSequentially
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            New Track Line (نئی لائن میں)
          </button>
        </div>
      </div>

      {/* Section 1 Sub-Filter: Thin / Medium / Thick White Stickmen (Same Face & Figure Style) */}
      {librarySection === 'stickmen' ? (
        <div className="px-3 py-2 border-b border-slate-800 bg-slate-900/60 space-y-1.5 shrink-0">
          <div className="flex items-center justify-between gap-1.5 text-[11px] text-slate-300">
            <span className="font-medium text-white truncate">
              Stickmen (فیس، کپڑے، شوز)
            </span>
            {onOpenInSubCanvas && (
              <button
                onClick={() => {
                  const defaultSt =
                    filteredObjects[0] ||
                    MOTION_OBJECTS_CATALOG.find(
                      (m) => m.category === 'stickman_studio'
                    );
                  if (defaultSt) onOpenInSubCanvas(defaultSt);
                }}
                className="px-2 py-0.5 rounded bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-slate-950 border border-sky-400/50 text-[10px] font-semibold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                title="Open Stickman Sub-Canvas Flow Graph"
              >
                <GitBranch className="w-3 h-3" />
                <span>Sub-Canvas</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'all', label: 'All (60)' },
                { id: 'ex', label: 'Exercise · ورزش' },
                { id: 'fin', label: 'Finance · پیسے' },
                { id: 'thin', label: 'Thin · پتلا' },
                { id: 'med', label: 'Medium' },
                { id: 'thick', label: 'Thick · موٹا' },
              ] as const
            ).map((bf) => (
              <button
                key={bf.id}
                onClick={() => setStickmanBuildFilter(bf.id)}
                className={`py-1 px-1 rounded text-[11px] font-medium transition-colors cursor-pointer truncate ${
                  stickmanBuildFilter === bf.id
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                {bf.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Section 2 Category Filter Tabs */}
          <div className="px-3 py-2 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto shrink-0">
            {MOTION_OBJECT_CATEGORIES.filter(
              (c) => c.id !== 'stickman_studio'
            ).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as ObjectCategory)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-slate-800 text-amber-300 border border-amber-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* 12 Apple & Tech History Subcategory Filter Bar */}
          {selectedCategory === 'tech_history_pack' && (
            <div className="px-3 py-2 border-b border-slate-800/80 bg-slate-900/50 flex flex-col gap-1.5 shrink-0">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-medium text-amber-300">
                  12 Documentary Categories (242)
                </span>
                <span>Showing {filteredObjects.length} items</span>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {TECH_HISTORY_SUBGROUPS.map((sg) => (
                  <button
                    key={sg.id}
                    onClick={() => setSelectedTechSubgroup(sg.id)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedTechSubgroup === sg.id
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                    }`}
                  >
                    {sg.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 15 Character Pose Subcategory Filter Bar (Shown when Character Poses tab is active) */}
          {selectedCategory === 'character_poses' && (
            <div className="px-3 py-2 border-b border-slate-800/80 bg-slate-900/50 flex flex-col gap-1.5 shrink-0">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1 font-medium text-amber-300">
                  <UserCheck className="w-3 h-3" />
                  15 Pose Categories (1–320)
                </span>
                <span>Showing {filteredObjects.length} poses</span>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {POSE_SUBGROUPS.map((sg) => (
                  <button
                    key={sg.id}
                    onClick={() => setSelectedPoseSubgroup(sg.id)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedPoseSubgroup === sg.id
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                    }`}
                  >
                    {sg.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Grid of Self-Animating 2D Drawing Objects & Character Poses */}
      <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 gap-2.5 content-start">
        {filteredObjects.map((obj) => (
          <div
            key={obj.id}
            draggable
            onDragStart={(e) => handleDragStart(e, obj)}
            onClick={() => onAddObject(obj)}
            className="group rounded-lg bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-amber-500/50 p-2 flex flex-col justify-between transition-all cursor-grab active:cursor-grabbing"
          >
            {/* Live Transparent 2D Drawing Canvas Preview */}
            <ObjectThumbnailCanvas item={obj} sketchStyle={defaultSketchStyle} />

            {/* Bilingual Name & Quick Add Affordance */}
            <div className="mt-2 flex items-start justify-between gap-1">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-100 truncate group-hover:text-amber-300 transition-colors" title={obj.name}>
                  {obj.name}
                </div>
                <div className="text-[11px] text-slate-400 truncate" title={obj.urduName}>
                  {obj.urduName}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {obj.category === 'stickman_studio' && onOpenInSubCanvas && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenInSubCanvas(obj);
                    }}
                    title="Build 2-in-1 Combos & Flow Graph in Sub-Canvas first"
                    className="p-1 rounded bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-slate-950 border border-sky-500/40 transition-colors cursor-pointer"
                  >
                    <GitBranch className="w-3 h-3" />
                  </button>
                )}
                <span className="p-1 rounded bg-slate-800 group-hover:bg-amber-500 group-hover:text-slate-950 text-slate-300 transition-colors">
                  {appendSequentially ? (
                    <ArrowRight className="w-3 h-3" />
                  ) : (
                    <Plus className="w-3 h-3" />
                  )}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};
