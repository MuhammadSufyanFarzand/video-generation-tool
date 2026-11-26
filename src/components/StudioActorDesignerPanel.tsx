import React, { useState } from 'react';
import {
  Palette,
  RotateCcw,
  Shirt,
  Sliders,
  Smile,
  Sparkles,
  User,
  Volume2,
} from 'lucide-react';
import {
  CLOTH_COLOR_PRESETS,
  EYE_COLOR_PRESETS,
  HAIR_COLOR_PRESETS,
  LIP_COLOR_PRESETS,
  SHOE_COLOR_PRESETS,
  STICKMAN_BODY_TYPE_OPTIONS,
  STICKMAN_CLOTH_OPTIONS,
  STICKMAN_EYE_OPTIONS,
  STICKMAN_HAIR_OPTIONS,
  STICKMAN_LIP_OPTIONS,
  STICKMAN_SHOE_OPTIONS,
  WARDROBE_QUICK_LOOKS,
} from '../data/stickmanWardrobeCatalog';
import {
  CharacterRenderStyle,
  SketchStyleMode,
  StickmanFaceControls,
  StickmanFaceView,
  StickmanThickness,
  StickmanVarietyGroup,
  StickmanWardrobe,
} from '../types/studio';
import { useLanguage } from '../context/LanguageContext';

export interface DesignerActorPatch {
  renderStyle?: CharacterRenderStyle;
  thickness?: StickmanThickness;
  sketchStyle?: SketchStyleMode;
  strokeColor?: string;
  accentColor?: string;
  wardrobe?: StickmanWardrobe;
  faceControls?: StickmanFaceControls;
}

interface StudioActorDesignerPanelProps {
  actorName: string;
  isStickman: boolean;
  isVehicle: boolean;
  renderStyle: CharacterRenderStyle;
  thickness?: StickmanThickness;
  sketchStyle: SketchStyleMode;
  strokeColor: string;
  accentColor: string;
  wardrobe?: StickmanWardrobe;
  faceControls?: StickmanFaceControls;
  isSpeakingActive: boolean;
  onToggleTestSpeak: () => void;
  onSwitchPreviewCamera: (mode: 'stage' | 'actor' | 'face') => void;
  onChange: (patch: DesignerActorPatch) => void;
}

const BODY_ACCENT_SWATCHES = [
  '#FFFFFF',
  '#38BDF8',
  '#F59E0B',
  '#10B981',
  '#F43F5E',
  '#A855F7',
  '#FACC15',
  '#1E293B',
];

const OUTLINE_SWATCHES = [
  '#F8FAFC',
  '#0F172A',
  '#38BDF8',
  '#F59E0B',
  '#10B981',
  '#F43F5E',
];

export const StudioActorDesignerPanel: React.FC<StudioActorDesignerPanelProps> = ({
  actorName,
  isStickman,
  isVehicle,
  renderStyle,
  thickness,
  sketchStyle,
  strokeColor,
  accentColor,
  wardrobe,
  faceControls,
  isSpeakingActive,
  onToggleTestSpeak,
  onSwitchPreviewCamera,
  onChange,
}) => {
  const { isUrdu, t } = useLanguage();
  const [subTab, setSubTab] = useState<'body' | 'outfit' | 'face'>('body');
  const [varietyFilter, setVarietyFilter] = useState<'all' | StickmanVarietyGroup>('all');

  const w: StickmanWardrobe = wardrobe || {};
  const fc: StickmanFaceControls = faceControls || {};

  const patchWardrobe = (patch: Partial<StickmanWardrobe>) => {
    onChange({ wardrobe: { ...w, ...patch } });
  };

  const patchFace = (patch: Partial<StickmanFaceControls>) => {
    onChange({ faceControls: { ...fc, ...patch } });
  };

  if (isVehicle) {
    return (
      <div className="rounded-lg bg-[#0D1322] border border-slate-800 p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {t(`Vehicle Styling: ${actorName}`, `گاڑی کی اسٹائلنگ: ${actorName}`)}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-slate-300 block">
              {t('Render Style', 'رنگ / لائن اسٹائل')}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'color-filled', en: 'Colored', ur: 'کلرڈ' },
                  { id: 'outline-only', en: 'Line Art (No Color)', ur: 'بغیر رنگ (لائن)' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => onChange({ sketchStyle: m.id })}
                  className={`py-1.5 px-2 rounded text-[11px] font-semibold border cursor-pointer ${
                    sketchStyle === m.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  {t(m.en, m.ur)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-slate-300 block">
              {t('Vehicle Paint Color', 'گاڑی کا رنگ')}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {BODY_ACCENT_SWATCHES.map((col) => (
                <button
                  key={col}
                  onClick={() => onChange({ accentColor: col })}
                  className={`w-6 h-6 rounded border cursor-pointer ${
                    accentColor.toLowerCase() === col.toLowerCase()
                      ? 'border-white scale-110 ring-1 ring-amber-400'
                      : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: col }}
                  title={col}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filterByVariety = <T extends { group: StickmanVarietyGroup }>(list: T[]) =>
    list.filter(
      (opt) =>
        varietyFilter === 'all' ||
        opt.group === 'none' ||
        opt.group === varietyFilter
    );

  const hairOptions = filterByVariety(STICKMAN_HAIR_OPTIONS);
  const clothOptions = filterByVariety(STICKMAN_CLOTH_OPTIONS);
  const shoeOptions = filterByVariety(STICKMAN_SHOE_OPTIONS);
  const quickLooks = filterByVariety(WARDROBE_QUICK_LOOKS);

  const curBodyType = w.bodyType || 'default';
  const curEyeStyle = w.eyeStyle || 'default';
  const curLipStyle = w.lipStyle || 'default';
  const curHairStyle = w.hairStyle || 'none';
  const curClothStyle = w.clothStyle || 'none';
  const curShoeStyle = w.shoeStyle || 'none';

  return (
    <div className="rounded-lg bg-[#0D1322] border border-slate-800 p-3.5 space-y-3">
      {/* Designer Header + 3 Sub-Tabs */}
      <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-1.5 p-0.5 rounded-md bg-slate-950 border border-slate-800">
          <button
            onClick={() => setSubTab('body')}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              subTab === 'body'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>{t('Body, Eyes & Lips', 'باڈی، آنکھیں اور ہونٹ')}</span>
          </button>
          <button
            onClick={() => setSubTab('outfit')}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              subTab === 'outfit'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>{t('Hair, Clothes & Shoes', 'بال، کپڑے اور جوتے')}</span>
          </button>
          <button
            onClick={() => {
              setSubTab('face');
              onSwitchPreviewCamera('face');
            }}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              subTab === 'face'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{t('Face Fine-Tune', 'فیس سیٹنگز')}</span>
          </button>
        </div>

        {/* Live Speak Tester Shortcut */}
        <button
          onClick={() => {
            onToggleTestSpeak();
            if (!isSpeakingActive) {
              onSwitchPreviewCamera('face');
            }
          }}
          className={`px-2.5 py-1 rounded text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
            isSpeakingActive
              ? 'bg-emerald-500 text-slate-950 border-emerald-300'
              : 'bg-slate-950 hover:bg-slate-800 text-emerald-300 border-emerald-500/40'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>
            {isSpeakingActive
              ? t('Speaking On (Live)', 'بولنا جاری ہے')
              : t('Test Speak Mouth', 'بولنے کا ٹیسٹ')}
          </span>
        </button>
      </div>

      {/* TAB 1: BODY SHAPES, EYES, LIPS, RENDER STYLE & COLORS */}
      {subTab === 'body' && (
        <div className="space-y-3">
          {/* Row 1: Character Style + Line Build + Sketch Mode */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {isStickman && (
              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                  {t('Character Style', 'کردار اسٹائل')}
                </span>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={() => onChange({ renderStyle: 'stickman' })}
                    className={`py-1.5 rounded text-[11px] font-semibold border cursor-pointer ${
                      renderStyle === 'stickman'
                        ? 'bg-white text-slate-950 border-white'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
                    }`}
                  >
                    {t('Stickman', 'اسٹک مین')}
                  </button>
                  <button
                    onClick={() => onChange({ renderStyle: 'realistic' })}
                    className={`py-1.5 rounded text-[11px] font-semibold border cursor-pointer ${
                      renderStyle === 'realistic'
                        ? 'bg-amber-500 text-slate-950 border-amber-300'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
                    }`}
                  >
                    {t('Realistic', 'ریئلسٹک')}
                  </button>
                </div>
              </div>
            )}

            {isStickman && (
              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                  {t('Line Weight', 'موٹائی')}
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'thin', en: 'Thin', ur: 'پتلا' },
                      { id: 'med', en: 'Med', ur: 'نارمل' },
                      { id: 'thick', en: 'Thick', ur: 'موٹا' },
                    ] as const
                  ).map((b) => (
                    <button
                      key={b.id}
                      onClick={() => onChange({ thickness: b.id })}
                      className={`py-1.5 rounded text-[11px] font-medium border cursor-pointer ${
                        (thickness || 'med') === b.id
                          ? 'bg-sky-500 text-slate-950 border-sky-300 font-semibold'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
                      }`}
                    >
                      {t(b.en, b.ur)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                {t('Color Mode', 'کلر موڈ')}
              </span>
              <div className="grid grid-cols-2 gap-1">
                <button
                  onClick={() => onChange({ sketchStyle: 'color-filled' })}
                  className={`py-1.5 rounded text-[11px] font-medium border cursor-pointer ${
                    sketchStyle === 'color-filled'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300 font-semibold'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  {t('Colored', 'کلرڈ')}
                </button>
                <button
                  onClick={() => onChange({ sketchStyle: 'outline-only' })}
                  className={`py-1.5 rounded text-[11px] font-medium border cursor-pointer ${
                    sketchStyle === 'outline-only'
                      ? 'bg-slate-200 text-slate-950 border-white font-semibold'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  {t('No Color', 'بغیر رنگ')}
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Body Shapes (7 distinct silhouettes) */}
          {isStickman && (
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-white">
                  {t('Body Shape & Anatomy', 'باڈی شیپ (تھن، باڈی بلڈر، فیٹی، گرلز، بزرگ، بچہ)')}
                </span>
                <button
                  onClick={() => onSwitchPreviewCamera('actor')}
                  className="text-[10px] text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  {t('Focus Full Body', 'مکمل باڈی دیکھیں')}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
                {STICKMAN_BODY_TYPE_OPTIONS.map((bt) => {
                  const picked = curBodyType === bt.id;
                  return (
                    <button
                      key={bt.id}
                      onClick={() => {
                        patchWardrobe({ bodyType: bt.id });
                        onSwitchPreviewCamera('actor');
                      }}
                      className={`px-2 py-1.5 rounded text-[11px] border text-left truncate cursor-pointer transition-colors ${
                        picked
                          ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold'
                          : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-800'
                      }`}
                    >
                      {bt.emoji} {isUrdu ? bt.urdu : bt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Row 3: Eyes Style + Eye Color */}
          {isStickman && (
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-semibold text-sky-300">
                  {t('Eyes Style & Color', 'آنکھوں کا اسٹائل اور رنگ')}
                </span>
                <div className="flex items-center gap-1">
                  {EYE_COLOR_PRESETS.map((col) => (
                    <button
                      key={col}
                      onClick={() => {
                        patchWardrobe({ eyeColor: col });
                        onSwitchPreviewCamera('face');
                      }}
                      className={`w-4 h-4 rounded-full border cursor-pointer ${
                        (w.eyeColor || '#0F172A').toLowerCase() === col.toLowerCase()
                          ? 'border-white scale-110 ring-1 ring-sky-400'
                          : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: col }}
                      title={col}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
                {STICKMAN_EYE_OPTIONS.map((eye) => {
                  const picked = curEyeStyle === eye.id;
                  return (
                    <button
                      key={eye.id}
                      onClick={() => {
                        patchWardrobe({
                          eyeStyle: eye.id,
                          eyeColor: w.eyeColor || eye.defaultColor,
                        });
                        onSwitchPreviewCamera('face');
                      }}
                      className={`px-2 py-1.5 rounded text-[11px] border text-left truncate cursor-pointer transition-colors ${
                        picked
                          ? 'bg-sky-500 text-slate-950 border-sky-300 font-semibold'
                          : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-800'
                      }`}
                    >
                      {eye.emoji} {isUrdu ? eye.urdu : eye.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Row 4: Lips Style + Lip Color */}
          {isStickman && (
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-semibold text-rose-300">
                  {t('Lips Style & Color', 'ہونٹوں (لپس) کا اسٹائل اور رنگ')}
                </span>
                <div className="flex items-center gap-1">
                  {LIP_COLOR_PRESETS.map((col) => (
                    <button
                      key={col}
                      onClick={() => {
                        patchWardrobe({ lipColor: col });
                        onSwitchPreviewCamera('face');
                      }}
                      className={`w-4 h-4 rounded-full border cursor-pointer ${
                        (w.lipColor || '#D9776C').toLowerCase() === col.toLowerCase()
                          ? 'border-white scale-110 ring-1 ring-rose-400'
                          : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: col }}
                      title={col}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
                {STICKMAN_LIP_OPTIONS.map((lip) => {
                  const picked = curLipStyle === lip.id;
                  return (
                    <button
                      key={lip.id}
                      onClick={() => {
                        patchWardrobe({
                          lipStyle: lip.id,
                          lipColor: lip.defaultColor || w.lipColor,
                        });
                        onSwitchPreviewCamera('face');
                      }}
                      className={`px-2 py-1.5 rounded text-[11px] border text-left truncate cursor-pointer transition-colors ${
                        picked
                          ? 'bg-rose-500 text-white border-rose-300 font-semibold'
                          : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-800'
                      }`}
                    >
                      {lip.emoji} {isUrdu ? lip.urdu : lip.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Row 5: Body Fill & Outline Swatches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-300 whitespace-nowrap">
                {t('Body Fill Color', 'باڈی کلر')}
              </span>
              <div className="flex items-center gap-1 flex-wrap">
                {BODY_ACCENT_SWATCHES.map((col) => (
                  <button
                    key={col}
                    onClick={() => onChange({ accentColor: col })}
                    className={`w-5 h-5 rounded border cursor-pointer ${
                      accentColor.toLowerCase() === col.toLowerCase()
                        ? 'border-amber-400 scale-110'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-300 whitespace-nowrap">
                {t('Outline Color', 'آؤٹ لائن کلر')}
              </span>
              <div className="flex items-center gap-1 flex-wrap">
                {OUTLINE_SWATCHES.map((col) => (
                  <button
                    key={col}
                    onClick={() => onChange({ strokeColor: col })}
                    className={`w-5 h-5 rounded border cursor-pointer ${
                      strokeColor.toLowerCase() === col.toLowerCase()
                        ? 'border-amber-400 scale-110'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HAIR, CLOTHES & SHOES (Gents, Ladies, Child) */}
      {subTab === 'outfit' && isStickman && (
        <div className="space-y-3">
          {/* Variety Filter + Quick Full Looks */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-semibold text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('Quick Full Looks', 'فوری مکمل اسٹائل')}</span>
            </span>
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  { id: 'all', en: 'All', ur: 'تمام' },
                  { id: 'gents', en: 'Gents', ur: 'جینٹس' },
                  { id: 'ladies', en: 'Ladies', ur: 'لیڈیز' },
                  { id: 'child', en: 'Child', ur: 'بچے' },
                  { id: 'old', en: 'Old Age', ur: 'بزرگ' },
                ] as const
              ).map((vf) => (
                <button
                  key={vf.id}
                  onClick={() => setVarietyFilter(vf.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium cursor-pointer ${
                    varietyFilter === vf.id
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {t(vf.en, vf.ur)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-0.5">
            {quickLooks.map((ql) => (
              <button
                key={ql.id}
                onClick={() => {
                  patchWardrobe({ ...ql.wardrobe });
                  onSwitchPreviewCamera('actor');
                }}
                className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-200 cursor-pointer"
              >
                {ql.emoji} {isUrdu ? ql.urdu : ql.label}
              </button>
            ))}
          </div>

          {/* Hairstyles */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-amber-300">
                {t('Hairstyle & Color', 'ہیئر اسٹائل اور رنگ')}
              </span>
              <div className="flex items-center gap-1">
                {HAIR_COLOR_PRESETS.map((col) => (
                  <button
                    key={col}
                    onClick={() => patchWardrobe({ hairColor: col })}
                    className={`w-4 h-4 rounded-full border cursor-pointer ${
                      (w.hairColor || '').toLowerCase() === col.toLowerCase()
                        ? 'border-white scale-110 ring-1 ring-amber-400'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 max-h-28 overflow-y-auto pr-0.5">
              {hairOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() =>
                    patchWardrobe({
                      hairStyle: opt.id,
                      hairColor: w.hairColor || opt.defaultColor,
                    })
                  }
                  className={`px-2 py-1 rounded text-[11px] border text-left truncate cursor-pointer ${
                    curHairStyle === opt.id
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-800'
                  }`}
                >
                  {opt.emoji} {isUrdu ? opt.urdu : opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clothes */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-sky-300">
                {t('Clothes (Top & Pants Colors)', 'کپڑے (شرٹ اور پینٹ کے رنگ)')}
              </span>
              <div className="flex items-center gap-1">
                {CLOTH_COLOR_PRESETS.map((col) => (
                  <button
                    key={col}
                    onClick={() => patchWardrobe({ clothColor: col })}
                    className={`w-4 h-4 rounded-full border cursor-pointer ${
                      (w.clothColor || '').toLowerCase() === col.toLowerCase()
                        ? 'border-white scale-110 ring-1 ring-sky-400'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: col }}
                    title={t('Top Color', 'اوپر کا رنگ')}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 max-h-40 overflow-y-auto pr-0.5">
              {clothOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() =>
                    patchWardrobe({
                      clothStyle: opt.id,
                      clothColor: opt.defaultColor,
                      clothSecondaryColor: opt.defaultSecondaryColor,
                    })
                  }
                  className={`px-2 py-1 rounded text-[11px] border text-left truncate cursor-pointer ${
                    curClothStyle === opt.id
                      ? 'bg-sky-500 text-slate-950 border-sky-300 font-semibold'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-800'
                  }`}
                >
                  {opt.emoji} {isUrdu ? opt.urdu : opt.label}
                </button>
              ))}
            </div>
            {/* Secondary / Pants color strip */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[10px] text-slate-400">
                {t('Pants / Secondary Color', 'پینٹ / دوسرا رنگ')}
              </span>
              <div className="flex items-center gap-1">
                {CLOTH_COLOR_PRESETS.map((col) => (
                  <button
                    key={col}
                    onClick={() => patchWardrobe({ clothSecondaryColor: col })}
                    className={`w-3.5 h-3.5 rounded border cursor-pointer ${
                      (w.clothSecondaryColor || '').toLowerCase() === col.toLowerCase()
                        ? 'border-white scale-110'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Shoes */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-emerald-300">
                {t('Shoes & Footwear', 'جوتے (شوز) اور رنگ')}
              </span>
              <div className="flex items-center gap-1">
                {SHOE_COLOR_PRESETS.map((col) => (
                  <button
                    key={col}
                    onClick={() => patchWardrobe({ shoeColor: col })}
                    className={`w-4 h-4 rounded-full border cursor-pointer ${
                      (w.shoeColor || '').toLowerCase() === col.toLowerCase()
                        ? 'border-white scale-110 ring-1 ring-emerald-400'
                        : 'border-slate-700'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 max-h-24 overflow-y-auto pr-0.5">
              {shoeOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() =>
                    patchWardrobe({
                      shoeStyle: opt.id,
                      shoeColor: opt.defaultColor,
                    })
                  }
                  className={`px-2 py-1 rounded text-[11px] border text-left truncate cursor-pointer ${
                    curShoeStyle === opt.id
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300 font-semibold'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-800'
                  }`}
                >
                  {opt.emoji} {isUrdu ? opt.urdu : opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FACE FINE-TUNING */}
      {subTab === 'face' && isStickman && (
        <div className="space-y-3">
          {/* Face Direction: One-Side Left / Two-Side Front / One-Side Right */}
          <div className="p-2.5 rounded-lg bg-sky-950/25 border border-sky-500/35 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-sky-200">
              <span>
                {t('Face View (One-Side / Two-Side Front)', 'چہرے کا رخ (ون سائیڈ / فرنٹ)')}
              </span>
              <span className="text-[10px] font-mono text-sky-300 uppercase">
                {(fc.faceView || 'front') === 'front'
                  ? t('2-Side Front', 'فرنٹ 2-Side')
                  : fc.faceView === 'left'
                    ? t('1-Side Left', 'بائیں 1-Side')
                    : t('1-Side Right', 'دائیں 1-Side')}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'left' as StickmanFaceView, label: t('◀ Left Side (1-Side)', '◀ بائیں سائیڈ (1-Side)') },
                  { id: 'front' as StickmanFaceView, label: t('◉ Front (2-Side)', '◉ فرنٹ (2-Side)') },
                  { id: 'right' as StickmanFaceView, label: t('Right Side (1-Side) ▶', 'دائیں سائیڈ (1-Side) ▶') },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => patchFace({ faceView: opt.id })}
                  className={`py-1.5 px-2 rounded text-[11px] font-semibold border cursor-pointer transition-colors truncate ${
                    (fc.faceView || 'front') === opt.id
                      ? 'bg-sky-500 text-slate-950 border-sky-300 shadow-sm'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-sky-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-300 flex justify-between">
                <span>{t('Eye Size', 'آنکھوں کا سائز')}</span>
                <span className="font-mono text-sky-300 tabular-nums">
                  {(fc.eyeScale ?? 1).toFixed(2)}x
                </span>
              </span>
              <input
                type="range"
                min={0.6}
                max={1.55}
                step={0.05}
                value={fc.eyeScale ?? 1}
                onChange={(e) => patchFace({ eyeScale: Number(e.target.value) })}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-300 flex justify-between">
                <span>{t('Mouth / Lip Size', 'منہ اور ہونٹوں کا سائز')}</span>
                <span className="font-mono text-rose-300 tabular-nums">
                  {(fc.mouthScale ?? 1).toFixed(2)}x
                </span>
              </span>
              <input
                type="range"
                min={0.6}
                max={1.65}
                step={0.05}
                value={fc.mouthScale ?? 1}
                onChange={(e) => patchFace({ mouthScale: Number(e.target.value) })}
                className="w-full accent-rose-400 cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] text-slate-300 flex justify-between">
                <span>{t('Head Tilt', 'سر کا جھکاؤ')}</span>
                <span className="font-mono text-amber-300 tabular-nums">
                  {fc.headTiltDeg ?? 0}°
                </span>
              </span>
              <input
                type="range"
                min={-22}
                max={22}
                step={1}
                value={fc.headTiltDeg ?? 0}
                onChange={(e) =>
                  patchFace({ headTiltDeg: Number(e.target.value) })
                }
                className="w-full accent-amber-400 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => patchFace({ autoBlink: !(fc.autoBlink ?? true) })}
                className={`px-2.5 py-1.5 rounded text-[11px] font-medium border cursor-pointer flex items-center gap-1.5 ${
                  fc.autoBlink ?? true
                    ? 'bg-sky-500/20 text-sky-200 border-sky-400/60'
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                <Smile className="w-3.5 h-3.5" />
                <span>{t('Auto Blink', 'آٹو پلک جھپکنا')}</span>
              </button>

              <button
                onClick={() => patchFace({ cheekBlush: !fc.cheekBlush })}
                className={`px-2.5 py-1.5 rounded text-[11px] font-medium border cursor-pointer ${
                  fc.cheekBlush
                    ? 'bg-rose-500/20 text-rose-200 border-rose-400/60'
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                {t('Cheek Blush', 'گالوں کی سرخی')}
              </button>

              <button
                onClick={() => patchFace({ sweatDrop: !fc.sweatDrop })}
                className={`px-2.5 py-1.5 rounded text-[11px] font-medium border cursor-pointer ${
                  fc.sweatDrop
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                {t('Sweat Drop', 'پسینے کا قطرہ')}
              </button>
            </div>

            <button
              onClick={() =>
                onChange({
                  faceControls: {
                    faceView: 'front',
                    eyeScale: 1,
                    mouthScale: 1,
                    headTiltDeg: 0,
                    autoBlink: true,
                    cheekBlush: false,
                    sweatDrop: false,
                  },
                })
              }
              className="px-2.5 py-1.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t('Reset Face', 'فیس ری سیٹ')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Non-stickman human character notice */}
      {!isStickman && (
        <div className="text-[11px] text-slate-400 bg-slate-950 border border-slate-800 rounded p-2.5">
          {t(
            'Tip: Add a Stickman character from the roster to customize Body Shapes, Eyes, Lips, Hair, Clothes & Shoes in detail.',
            'ٹپ: باڈی شیپس، آنکھیں، ہونٹ، بال، کپڑے اور جوتے کسٹمائز کرنے کے لیے اسٹک مین کردار منتخب یا ایڈ کریں۔'
          )}
        </div>
      )}
    </div>
  );
};
