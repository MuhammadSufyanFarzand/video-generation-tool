import React, { useMemo, useState } from 'react';
import { Search, Plus, ArrowRight } from 'lucide-react';
import {
  MOTION_OBJECTS_CATALOG,
  MOTION_OBJECT_CATEGORIES,
} from '../data/motionObjectsCatalog';
import {
  MotionObjectDefinition,
  ObjectCategory,
  SketchStyleMode,
} from '../types/studio';
import { ObjectThumbnailCanvas } from './ObjectThumbnailCanvas';

interface ObjectLibrarySidebarProps {
  onAddObject: (obj: MotionObjectDefinition) => void;
  appendSequentially: boolean;
  onToggleAppendMode: (seq: boolean) => void;
  defaultSketchStyle: SketchStyleMode;
  onChangeDefaultSketchStyle: (style: SketchStyleMode) => void;
}

export const ObjectLibrarySidebar: React.FC<ObjectLibrarySidebarProps> = ({
  onAddObject,
  appendSequentially,
  onToggleAppendMode,
  defaultSketchStyle,
  onChangeDefaultSketchStyle,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ObjectCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredObjects = useMemo(() => {
    return MOTION_OBJECTS_CATALOG.filter((item) => {
      const matchesCat =
        selectedCategory === 'all' || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.urduName.includes(q) ||
        item.motionDescription.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    obj: MotionObjectDefinition
  ) => {
    e.dataTransfer.setData('application/x-sketchmotion-object', obj.id);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside className="w-80 border-r border-slate-800 bg-[#0B0F19] flex flex-col shrink-0 select-none">
      {/* Top Library Header & Search */}
      <div className="p-3.5 border-b border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-200">
            2D Motion Objects · متحرک ڈرائنگز ({MOTION_OBJECTS_CATALOG.length})
          </h2>
          <span className="text-[11px] text-slate-400">HD Vector</span>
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
            placeholder="Search car, clock, گاڑی, گھڑی..."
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

      {/* Category Filter Tabs */}
      <div className="px-3 py-2 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto shrink-0">
        {MOTION_OBJECT_CATEGORIES.map((cat) => (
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

      {/* Grid of Self-Animating 2D Drawing Objects */}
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
                <div className="text-xs font-semibold text-slate-100 truncate group-hover:text-amber-300 transition-colors">
                  {obj.name}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {obj.urduName}
                </div>
              </div>
              <span className="p-1 rounded bg-slate-800 group-hover:bg-amber-500 group-hover:text-slate-950 text-slate-300 transition-colors shrink-0">
                {appendSequentially ? (
                  <ArrowRight className="w-3 h-3" />
                ) : (
                  <Plus className="w-3 h-3" />
                )}
              </span>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};
