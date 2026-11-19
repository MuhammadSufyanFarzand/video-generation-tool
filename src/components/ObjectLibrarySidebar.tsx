import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  ArrowRight,
  UserCheck,
  GitBranch,
  PanelLeftClose,
  PanelLeftOpen,
  Maximize2,
  Minimize2,
  Palette,
  Layers,
} from 'lucide-react';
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
import { useLanguage } from '../context/LanguageContext';

const TECH_SUBGROUP_URDU: Record<string, string> = {
  all_tech: 'تمام (242)',
  th_characters: '1. کردار (26)',
  th_locations: '2. مقامات (24)',
  th_hardware: '3. ہارڈویئر (26)',
  th_products: '4. پروڈکٹس (14)',
  th_props: '5. اشیاء (30)',
  th_software: '6. سافٹ ویئر (15)',
  th_finance: '7. مالیات (20)',
  th_logos: '8. لوگو (14)',
  th_media: '9. میڈیا (13)',
  th_timelines: '10. ٹائم لائنز (20)',
  th_concepts: '11. تصورات (20)',
  th_backgrounds: '12. بیک گراؤنڈز (20)',
};

interface ObjectLibrarySidebarProps {
  onAddObject: (obj: MotionObjectDefinition) => void;
  onOpenInSubCanvas?: (obj: MotionObjectDefinition) => void;
  appendSequentially: boolean;
  onToggleAppendMode: (seq: boolean) => void;
  defaultSketchStyle: SketchStyleMode;
  onChangeDefaultSketchStyle: (style: SketchStyleMode) => void;
}

export const ObjectLibrarySidebar: React.FC<ObjectLibrarySidebarProps> =
  React.memo(({
    onAddObject,
    onOpenInSubCanvas,
    appendSequentially,
    onToggleAppendMode,
    defaultSketchStyle,
    onChangeDefaultSketchStyle,
  }) => {
  const { isUrdu, t } = useLanguage();
  const [librarySection, setLibrarySection] = useState<'stickmen' | 'objects'>('stickmen');
  const [panelSize, setPanelSize] = useState<'minimized' | 'normal' | 'maximized'>('normal');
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

  // Minimized Slim Left Rail
  if (panelSize === 'minimized') {
    return (
      <aside className="w-12 border-r border-slate-800 bg-[#0B0F19] flex flex-col items-center py-3 gap-3 shrink-0 select-none z-20">
        <button
          onClick={() => setPanelSize('normal')}
          title={t('Expand 2D Motion Library', 'لائبریری کھولیں')}
          className="w-9 h-9 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>

        <button
          onClick={() => setPanelSize('maximized')}
          title={t('Maximize Library Panel', 'لائبریری کو بڑا (میکسمائز) کریں')}
          className="w-9 h-9 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-amber-300 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        <div className="w-6 h-[1px] bg-slate-800" />

        <button
          onClick={() => {
            setLibrarySection('stickmen');
            setPanelSize('normal');
          }}
          title={t('Open Stickmen (60)', 'اسٹک مین سیکشن کھولیں')}
          className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
            librarySection === 'stickmen'
              ? 'bg-white text-slate-950 border-white'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            setLibrarySection('objects');
            setPanelSize('normal');
          }}
          title={t('Open Objects & Props', 'آبجیکٹس سیکشن کھولیں')}
          className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
            librarySection === 'objects'
              ? 'bg-amber-500/25 text-amber-300 border-amber-400/50'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
        </button>

        <button
          onClick={() =>
            onChangeDefaultSketchStyle(
              defaultSketchStyle === 'color-filled'
                ? 'outline-only'
                : 'color-filled'
            )
          }
          title={
            defaultSketchStyle === 'color-filled'
              ? t('Switch to No Color Outline', 'بغیر کلر موڈ کریں')
              : t('Switch to Colored Mode', 'کلر والا موڈ کریں')
          }
          className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
            defaultSketchStyle === 'color-filled'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
              : 'bg-slate-900 text-slate-300 border-slate-700'
          }`}
        >
          <Palette className="w-4 h-4" />
        </button>

        <button
          onClick={() => setPanelSize('normal')}
          title={t('Restore Library Sidebar', 'بائیں پینل کو کھولیں')}
          className="flex flex-col items-center gap-1.5 py-2 px-1 rounded-md hover:bg-slate-800/80 text-slate-400 hover:text-white transition-colors cursor-pointer mt-auto"
        >
          <span
            style={{ writingMode: 'vertical-rl' }}
            className="text-[11px] font-medium tracking-wider rotate-180"
          >
            {t('2D Library', 'لائبریری')}
          </span>
        </button>
      </aside>
    );
  }

  return (
    <aside
      className={`${
        panelSize === 'maximized' ? 'w-[540px]' : 'w-80'
      } border-r border-slate-800 bg-[#0B0F19] flex flex-col shrink-0 select-none transition-[width] duration-150`}
    >
      {/* Top Library Header & 2-Section Switcher */}
      <div className="p-3.5 border-b border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold text-slate-200 truncate">
            {t(
              `2D Motion Library (${MOTION_OBJECTS_CATALOG.length})`,
              `2D موشن لائبریری (${MOTION_OBJECTS_CATALOG.length})`
            )}
          </h2>

          {/* Maximize / Restore & Minimize Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() =>
                setPanelSize((prev) =>
                  prev === 'maximized' ? 'normal' : 'maximized'
                )
              }
              title={
                panelSize === 'maximized'
                  ? t('Restore Normal Width', 'نارمل سائز کریں')
                  : t('Maximize Library Panel', 'بڑا (میکسمائز) کریں')
              }
              className={`p-1.5 rounded border transition-colors cursor-pointer ${
                panelSize === 'maximized'
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {panelSize === 'maximized' ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={() => setPanelSize('minimized')}
              title={t('Minimize Library Panel', 'چھوٹا (منیمائز) کریں')}
              className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
            >
              <PanelLeftClose className="w-3.5 h-3.5" />
            </button>
          </div>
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
            {t('1. Stickmen (60)', '1. اسٹک مین (60)')}
          </button>
          <button
            onClick={() => setLibrarySection('objects')}
            className={`py-1.5 px-2 rounded text-[11px] font-semibold transition-colors cursor-pointer truncate ${
              librarySection === 'objects'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t('2. Objects & Props', '2. آبجیکٹس اور مناظر')}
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
            {t('Colored', 'کلر والے')}
          </button>
          <button
            onClick={() => onChangeDefaultSketchStyle('outline-only')}
            className={`py-1 px-2 rounded text-[11px] font-medium transition-colors cursor-pointer truncate ${
              defaultSketchStyle === 'outline-only'
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t('No Color', 'بغیر کلر')}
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
                ? t(
                    'Search stickman (thin, thick, walk, sit...)',
                    'اسٹک مین تلاش کریں (پتلا، موٹا، چلنا، بیٹھنا...)'
                  )
                : t(
                    'Search object, vehicle, pose, tech...',
                    'کوئی بھی آبجیکٹ، گاڑی یا پوز تلاش کریں...'
                  )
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
            {t('Same Line Next', 'ایک کے آگے ایک')}
          </button>
          <button
            onClick={() => onToggleAppendMode(false)}
            className={`py-1 px-2 rounded text-[11px] font-medium transition-colors cursor-pointer truncate ${
              !appendSequentially
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('New Track Line', 'نئی لائن میں')}
          </button>
        </div>
      </div>

      {/* Section 1 Sub-Filter: Thin / Medium / Thick White Stickmen (Same Face & Figure Style) */}
      {librarySection === 'stickmen' ? (
        <div className="px-3 py-2 border-b border-slate-800 bg-slate-900/60 space-y-1.5 shrink-0">
          <div className="flex items-center justify-between gap-1.5 text-[11px] text-slate-300">
            <span className="font-medium text-white truncate">
              {t('Stickmen (Face, Clothes, Shoes)', 'اسٹک مین (فیس، کپڑے، شوز)')}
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
                title={t(
                  'Open Stickman Sub-Canvas Flow Graph',
                  'اسٹک مین سب-کینوس فلو گراف کھولیں'
                )}
              >
                <GitBranch className="w-3 h-3" />
                <span>{t('Sub-Canvas', 'سب-کینوس')}</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'all', en: 'All (60)', ur: 'تمام (60)' },
                { id: 'ex', en: 'Exercise', ur: 'ورزش' },
                { id: 'fin', en: 'Finance', ur: 'پیسے' },
                { id: 'thin', en: 'Thin', ur: 'پتلا' },
                { id: 'med', en: 'Medium', ur: 'درمیانہ' },
                { id: 'thick', en: 'Thick', ur: 'موٹا' },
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
                {t(bf.en, bf.ur)}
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
                {isUrdu ? cat.urduLabel : cat.label}
              </button>
            ))}
          </div>

          {/* 12 Apple & Tech History Subcategory Filter Bar */}
          {selectedCategory === 'tech_history_pack' && (
            <div className="px-3 py-2 border-b border-slate-800/80 bg-slate-900/50 flex flex-col gap-1.5 shrink-0">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-medium text-amber-300">
                  {t(
                    '12 Documentary Categories (242)',
                    '12 ڈاکومنٹری کیٹیگریز (242)'
                  )}
                </span>
                <span>
                  {t(
                    `Showing ${filteredObjects.length} items`,
                    `${filteredObjects.length} آئٹمز`
                  )}
                </span>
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
                    {isUrdu ? TECH_SUBGROUP_URDU[sg.id] || sg.label : sg.label}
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
                  {t('15 Pose Categories (1–320)', '15 پوز کیٹیگریز (1–320)')}
                </span>
                <span>
                  {t(
                    `Showing ${filteredObjects.length} poses`,
                    `${filteredObjects.length} پوزیز`
                  )}
                </span>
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
                    {isUrdu ? sg.urduLabel : sg.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Grid of Self-Animating 2D Drawing Objects & Character Poses */}
      <div
        className={`flex-1 overflow-y-auto p-3 grid ${
          panelSize === 'maximized' ? 'grid-cols-4' : 'grid-cols-2'
        } gap-2.5 content-start`}
      >
        {filteredObjects.map((obj) => {
          const displayName = isUrdu ? obj.urduName : obj.name;
          return (
            <div
              key={obj.id}
              draggable
              onDragStart={(e) => handleDragStart(e, obj)}
              onClick={() => onAddObject(obj)}
              className="group rounded-lg bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-amber-500/50 p-2 flex flex-col justify-between transition-all cursor-grab active:cursor-grabbing"
            >
              {/* Live Transparent 2D Drawing Canvas Preview */}
              <ObjectThumbnailCanvas
                item={obj}
                sketchStyle={defaultSketchStyle}
              />

              {/* Single-Language Name & Quick Add Affordance */}
              <div className="mt-2 flex items-center justify-between gap-1">
                <div className="min-w-0">
                  <div
                    className="text-xs font-semibold text-slate-100 truncate group-hover:text-amber-300 transition-colors"
                    title={displayName}
                  >
                    {displayName}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {obj.category === 'stickman_studio' && onOpenInSubCanvas && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenInSubCanvas(obj);
                      }}
                      title={t(
                        'Build 2-in-1 Combos & Flow Graph in Sub-Canvas first',
                        'پہلے سب-کینوس میں 2-in-1 کمبینیشن اور فلو گراف بنائیں'
                      )}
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
          );
        })}
      </div>
    </aside>
  );
});
