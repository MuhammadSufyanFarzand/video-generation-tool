import {
  CharacterRenderStyle,
  StickmanAction,
  StickmanExpression,
  StickmanFaceView,
  StickmanThickness,
} from '../../types/studio';
import { RenderParams } from './helpers';
import {
  drawCustomEyePair,
  drawCustomLipsAndMouth,
  drawHairBackLayer,
  drawHairFrontLayer,
  drawOutfitTorso,
  drawShoeAtFoot,
  resolveWardrobeConfig,
} from './renderStickmanWardrobe';

// Lightweight image cache for custom faces attached to Stickmen (renders at 60fps across all canvases)
const customFaceImgCache = new Map<string, HTMLImageElement>();

function getCachedCustomFaceImage(url: string): HTMLImageElement | null {
  if (!url) return null;
  let img = customFaceImgCache.get(url);
  if (!img) {
    img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    customFaceImgCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export interface StickmanActionMeta {
  id: StickmanAction;
  emoji: string;
  label: string;
  urdu: string;
  group: 'basic' | 'exercise' | 'finance';
}

export const STICKMAN_BODY_ACTIONS: StickmanActionMeta[] = [
  // Basic Everyday Motions (19)
  { id: 'standing', emoji: '🧍', label: 'Stand', urdu: 'کھڑا ہونا', group: 'basic' },
  { id: 'walking', emoji: '🚶', label: 'Walk', urdu: 'چلنا', group: 'basic' },
  { id: 'running', emoji: '🏃', label: 'Run', urdu: 'دوڑنا', group: 'basic' },
  { id: 'speaking', emoji: '🗣️', label: 'Speak (Moving Mouth)', urdu: 'بولنا (منہ ہلانا)', group: 'basic' },
  { id: 'driving', emoji: '🚗', label: 'Drive Vehicle', urdu: 'گاڑی چلانا', group: 'basic' },
  { id: 'sitting', emoji: '🪑', label: 'Sit', urdu: 'بیٹھنا', group: 'basic' },
  { id: 'waving', emoji: '👋', label: 'Wave', urdu: 'ہاتھ ہلانا', group: 'basic' },
  { id: 'jumping', emoji: '🤸', label: 'Jump', urdu: 'اچھلنا', group: 'basic' },
  { id: 'thinking', emoji: '🤔', label: 'Think', urdu: 'سوچنا', group: 'basic' },
  { id: 'pointing', emoji: '👉', label: 'Point', urdu: 'اشارہ کرنا', group: 'basic' },
  { id: 'talking', emoji: '💬', label: 'Talk Gesture', urdu: 'بات کرنا', group: 'basic' },
  { id: 'working', emoji: '💻', label: 'Work / Laptop', urdu: 'لیپ ٹاپ کام', group: 'basic' },
  { id: 'presenting', emoji: '🎤', label: 'Present', urdu: 'پریزنٹیشن', group: 'basic' },
  { id: 'celebrating', emoji: '🎉', label: 'Celebrate', urdu: 'جشن منانا', group: 'basic' },
  { id: 'dancing', emoji: '💃', label: 'Dance', urdu: 'ناچنا', group: 'basic' },
  { id: 'fighting', emoji: '🥋', label: 'Fight / Kick', urdu: 'فائٹ / کک', group: 'basic' },
  { id: 'carrying', emoji: '📦', label: 'Carry Box', urdu: 'باکس اٹھانا', group: 'basic' },
  { id: 'laughing', emoji: '😂', label: 'Laugh', urdu: 'ہنسنا', group: 'basic' },
  { id: 'strong', emoji: '💪', label: 'Flex Strong', urdu: 'طاقتور', group: 'basic' },
  { id: 'sad', emoji: '😔', label: 'Sad Slump', urdu: 'اداس کھڑا', group: 'basic' },
  { id: 'sleeping', emoji: '😴', label: 'Sleep', urdu: 'سونا', group: 'basic' },
  { id: 'reading', emoji: '📖', label: 'Read Book', urdu: 'کتاب پڑھنا', group: 'basic' },
  // Exercise & Workout Motions (14)
  { id: 'ex_pushups', emoji: '🏋️', label: 'Push-ups', urdu: 'پش اپس', group: 'exercise' },
  { id: 'ex_squats', emoji: '🦵', label: 'Squats', urdu: 'اسکواٹس', group: 'exercise' },
  { id: 'ex_situps', emoji: '🧘', label: 'Sit-ups', urdu: 'سِٹ اپس', group: 'exercise' },
  { id: 'ex_jumpingjacks', emoji: '⭐', label: 'Jumping Jacks', urdu: 'جمپنگ جیکس', group: 'exercise' },
  { id: 'ex_plank', emoji: '🧱', label: 'Plank', urdu: 'پلانک', group: 'exercise' },
  { id: 'ex_pullups', emoji: '🧗', label: 'Pull-ups', urdu: 'پُل اپس', group: 'exercise' },
  { id: 'ex_dumbbells', emoji: '💪', label: 'Dumbbells', urdu: 'ڈمبل ورزش', group: 'exercise' },
  { id: 'ex_barbell', emoji: '🏋️', label: 'Barbell Lift', urdu: 'باربل لفٹ', group: 'exercise' },
  { id: 'ex_treadmill', emoji: '🏃', label: 'Treadmill', urdu: 'ٹریڈمل رن', group: 'exercise' },
  { id: 'ex_jumprope', emoji: '➰', label: 'Jump Rope', urdu: 'رسی کودنا', group: 'exercise' },
  { id: 'ex_yoga', emoji: '🧘', label: 'Yoga Pose', urdu: 'یوگا پوز', group: 'exercise' },
  { id: 'ex_lunges', emoji: '🚶', label: 'Lunges', urdu: 'لنجز ورزش', group: 'exercise' },
  { id: 'ex_boxing', emoji: '🥊', label: 'Boxing Bag', urdu: 'باکسنگ پریکٹس', group: 'exercise' },
  { id: 'ex_cycling', emoji: '🚴', label: 'Cycling Bike', urdu: 'سائیکلنگ', group: 'exercise' },
  // Financial & Money Motions (16)
  { id: 'fin_saving', emoji: '🐷', label: 'Save Money', urdu: 'پیسے بچانا', group: 'finance' },
  { id: 'fin_counting', emoji: '💵', label: 'Count Cash', urdu: 'پیسے گننا', group: 'finance' },
  { id: 'fin_thinking', emoji: '💭', label: 'Think Money', urdu: 'پیسوں کا سوچنا', group: 'finance' },
  { id: 'fin_earning', emoji: '💸', label: 'Earn / Cash', urdu: 'کمائی / نوٹ', group: 'finance' },
  { id: 'fin_investing', emoji: '📈', label: 'Invest Chart', urdu: 'انویسٹمنٹ گراف', group: 'finance' },
  { id: 'fin_paying', emoji: '💳', label: 'Pay Cash', urdu: 'ادائیگی کرنا', group: 'finance' },
  { id: 'fin_moneybag', emoji: '💰', label: 'Money Bag', urdu: 'پیسوں کا تھیلا', group: 'finance' },
  { id: 'fin_broke', emoji: '🕳️', label: 'Empty Pockets', urdu: 'خالی جیب', group: 'finance' },
  { id: 'fin_rich', emoji: '🤑', label: 'Cash Rain Rich', urdu: 'پیسوں کی بارش', group: 'finance' },
  { id: 'fin_budgeting', emoji: '🧮', label: 'Budgeting', urdu: 'حساب کتاب', group: 'finance' },
  { id: 'fin_vault', emoji: '🔐', label: 'Bank Vault', urdu: 'بینک تجوری', group: 'finance' },
  { id: 'fin_deal', emoji: '💼', label: 'Business Deal', urdu: 'بزنس ڈیل', group: 'finance' },
  { id: 'fin_bills', emoji: '🧾', label: 'High Bills', urdu: 'بل اور خرچہ', group: 'finance' },
  { id: 'fin_trading', emoji: '📊', label: 'Trading Laptop', urdu: 'آن لائن ٹریڈنگ', group: 'finance' },
  { id: 'fin_debt', emoji: '⚖️', label: 'Debt Weight', urdu: 'قرض کا بوجھ', group: 'finance' },
  { id: 'fin_goal', emoji: '🏆', label: 'Money Goal', urdu: 'مالی کامیابی', group: 'finance' },
];

interface StickmanSpec {
  thickness: StickmanThickness;
  action: StickmanAction;
  defaultExpression?: StickmanExpression;
}

const STICKMAN_SPECS: Record<string, StickmanSpec> = {
  // Legacy character-tab thick white stickman also unified here for expression/build support
  'thick-white-stickman': { thickness: 'thick', action: 'waving', defaultExpression: 'smile' },

  // Thin Stickmen (10)
  'stickman-thin-standing': { thickness: 'thin', action: 'standing' },
  'stickman-thin-walking': { thickness: 'thin', action: 'walking' },
  'stickman-thin-running': { thickness: 'thin', action: 'running' },
  'stickman-thin-waving': { thickness: 'thin', action: 'waving' },
  'stickman-thin-sitting': { thickness: 'thin', action: 'sitting' },
  'stickman-thin-thinking': { thickness: 'thin', action: 'thinking', defaultExpression: 'thinking' },
  'stickman-thin-pointing': { thickness: 'thin', action: 'pointing' },
  'stickman-thin-jumping': { thickness: 'thin', action: 'jumping', defaultExpression: 'happy' },
  'stickman-thin-sad': { thickness: 'thin', action: 'sad', defaultExpression: 'sad' },
  'stickman-thin-celebrating': { thickness: 'thin', action: 'celebrating', defaultExpression: 'happy' },

  // Medium Stickmen (10)
  'stickman-med-standing': { thickness: 'med', action: 'standing' },
  'stickman-med-walking': { thickness: 'med', action: 'walking' },
  'stickman-med-running': { thickness: 'med', action: 'running' },
  'stickman-med-talking': { thickness: 'med', action: 'talking' },
  'stickman-med-working': { thickness: 'med', action: 'working', defaultExpression: 'serious' },
  'stickman-med-fighting': { thickness: 'med', action: 'fighting', defaultExpression: 'serious' },
  'stickman-med-dancing': { thickness: 'med', action: 'dancing', defaultExpression: 'happy' },
  'stickman-med-sleeping': { thickness: 'med', action: 'sleeping' },
  'stickman-med-carrying': { thickness: 'med', action: 'carrying' },
  'stickman-med-presenting': { thickness: 'med', action: 'presenting' },

  // Thick Stickmen (10)
  'stickman-thick-standing': { thickness: 'thick', action: 'standing' },
  'stickman-thick-walking': { thickness: 'thick', action: 'walking' },
  'stickman-thick-running': { thickness: 'thick', action: 'running' },
  'stickman-thick-waving': { thickness: 'thick', action: 'waving' },
  'stickman-thick-sitting': { thickness: 'thick', action: 'sitting' },
  'stickman-thick-thinking': { thickness: 'thick', action: 'thinking', defaultExpression: 'thinking' },
  'stickman-thick-pointing': { thickness: 'thick', action: 'pointing' },
  'stickman-thick-jumping': { thickness: 'thick', action: 'jumping', defaultExpression: 'happy' },
  'stickman-thick-laughing': { thickness: 'thick', action: 'laughing', defaultExpression: 'happy' },
  'stickman-thick-strong': { thickness: 'thick', action: 'strong', defaultExpression: 'wink' },

  // Exercise & Workout Stickmen (14)
  'stickman-ex-pushups': { thickness: 'med', action: 'ex_pushups', defaultExpression: 'serious' },
  'stickman-ex-squats': { thickness: 'med', action: 'ex_squats', defaultExpression: 'serious' },
  'stickman-ex-situps': { thickness: 'med', action: 'ex_situps', defaultExpression: 'tired' },
  'stickman-ex-jumpingjacks': { thickness: 'med', action: 'ex_jumpingjacks', defaultExpression: 'happy' },
  'stickman-ex-plank': { thickness: 'med', action: 'ex_plank', defaultExpression: 'tired' },
  'stickman-ex-pullups': { thickness: 'med', action: 'ex_pullups', defaultExpression: 'serious' },
  'stickman-ex-dumbbells': { thickness: 'med', action: 'ex_dumbbells', defaultExpression: 'serious' },
  'stickman-ex-barbell': { thickness: 'thick', action: 'ex_barbell', defaultExpression: 'serious' },
  'stickman-ex-treadmill': { thickness: 'med', action: 'ex_treadmill', defaultExpression: 'smile' },
  'stickman-ex-jumprope': { thickness: 'thin', action: 'ex_jumprope', defaultExpression: 'happy' },
  'stickman-ex-yoga': { thickness: 'thin', action: 'ex_yoga', defaultExpression: 'smile' },
  'stickman-ex-lunges': { thickness: 'med', action: 'ex_lunges', defaultExpression: 'serious' },
  'stickman-ex-boxing': { thickness: 'med', action: 'ex_boxing', defaultExpression: 'angry' },
  'stickman-ex-cycling': { thickness: 'med', action: 'ex_cycling', defaultExpression: 'smile' },

  // Financial & Money Stickmen (16)
  'stickman-fin-saving': { thickness: 'med', action: 'fin_saving', defaultExpression: 'happy' },
  'stickman-fin-counting': { thickness: 'med', action: 'fin_counting', defaultExpression: 'rich' },
  'stickman-fin-thinking': { thickness: 'med', action: 'fin_thinking', defaultExpression: 'thinking' },
  'stickman-fin-earning': { thickness: 'med', action: 'fin_earning', defaultExpression: 'happy' },
  'stickman-fin-investing': { thickness: 'med', action: 'fin_investing', defaultExpression: 'wink' },
  'stickman-fin-paying': { thickness: 'med', action: 'fin_paying', defaultExpression: 'smile' },
  'stickman-fin-moneybag': { thickness: 'thick', action: 'fin_moneybag', defaultExpression: 'rich' },
  'stickman-fin-broke': { thickness: 'thin', action: 'fin_broke', defaultExpression: 'sad' },
  'stickman-fin-rich': { thickness: 'med', action: 'fin_rich', defaultExpression: 'rich' },
  'stickman-fin-budgeting': { thickness: 'med', action: 'fin_budgeting', defaultExpression: 'serious' },
  'stickman-fin-vault': { thickness: 'med', action: 'fin_vault', defaultExpression: 'wink' },
  'stickman-fin-deal': { thickness: 'med', action: 'fin_deal', defaultExpression: 'smile' },
  'stickman-fin-bills': { thickness: 'med', action: 'fin_bills', defaultExpression: 'surprised' },
  'stickman-fin-trading': { thickness: 'med', action: 'fin_trading', defaultExpression: 'serious' },
  'stickman-fin-debt': { thickness: 'med', action: 'fin_debt', defaultExpression: 'tired' },
  'stickman-fin-goal': { thickness: 'med', action: 'fin_goal', defaultExpression: 'happy' },
};

export function isStickmanObjectId(objectId: string): boolean {
  return Boolean(STICKMAN_SPECS[objectId]);
}

/**
 * Renders 60+ unified Stickmen (Thin, Medium, Thick, Exercise & Financial)
 * who ALL share the exact same iconic rounded face/head design and default White (#FFFFFF) color,
 * while supporting custom body colors, thickness overrides, fine face controls, and 10 selectable face expressions.
 */
export function renderStickmanObject(
  objectId: string,
  p: RenderParams
): boolean {
  const spec = STICKMAN_SPECS[objectId];
  if (!spec) return false;

  const {
    ctx,
    t,
    mainStroke,
    primaryFill,
    softFill,
    strokeWidth,
    isOutlineOnly,
    faceExpression,
    faceControls,
    stickmanBuild,
    bodyAction,
    secondaryBodyAction,
    characterRenderStyle,
    stickmanWardrobe,
    fillAndStroke,
  } = p;

  const effectiveThickness: StickmanThickness = stickmanBuild || spec.thickness;
  const renderStyle: CharacterRenderStyle = characterRenderStyle || 'stickman';
  const isRealistic = renderStyle === 'realistic';
  const activeExpr: StickmanExpression =
    faceExpression || spec.defaultExpression || 'smile';

  const wardrobe = resolveWardrobeConfig(
    stickmanWardrobe,
    isRealistic,
    isOutlineOnly,
    primaryFill
  );

  const bodyCol = isOutlineOnly ? 'transparent' : primaryFill || '#FFFFFF';
  const shirtCol = wardrobe.clothCol;
  const pantsCol =
    wardrobe.clothStyle === 'none'
      ? isOutlineOnly
        ? 'transparent'
        : '#1E293B'
      : wardrobe.clothSubCol;
  const skinCol = isOutlineOnly ? 'transparent' : '#F7C29B';
  const outlineCol = mainStroke;

  const bodyType = wardrobe.bodyType;

  // Resolve 2-in-1 Simultaneous Body Motion Combination early so head knows if character is speaking!
  const rawPrimary: StickmanAction = bodyAction || spec.action;
  const rawSecondary: StickmanAction | undefined =
    secondaryBodyAction && secondaryBodyAction !== rawPrimary
      ? secondaryBodyAction
      : undefined;

  const OVERLAY_PRIORITY: Partial<Record<StickmanAction, number>> = {
    thinking: 1,
    fin_thinking: 1,
    speaking: 1,
    talking: 1,
    waving: 2,
    pointing: 2,
    presenting: 2,
    laughing: 2,
    celebrating: 2,
    carrying: 2,
    fin_counting: 2,
    fin_moneybag: 2,
    fin_paying: 2,
    fin_bills: 2,
    fin_earning: 2,
    fin_rich: 2,
    reading: 3,
  };

  let act: StickmanAction = rawPrimary;
  let overlayAct: StickmanAction | undefined = rawSecondary;
  if (rawSecondary) {
    const p1 = OVERLAY_PRIORITY[rawPrimary] ?? 10;
    const p2 = OVERLAY_PRIORITY[rawSecondary] ?? 10;
    if (p1 < p2) {
      act = rawSecondary;
      overlayAct = rawPrimary;
    }
  }

  const isSpeakingMouthActive =
    act === 'speaking' ||
    overlayAct === 'speaking' ||
    act === 'talking' ||
    overlayAct === 'talking';

  // Body proportions adapt cleanly to dedicated Body Types (Thin, Bodybuilder, Fatty, Girl, Old Age, Child)
  // or fall back to Thin / Medium / Thick build!
  const dims =
    bodyType === 'thin'
      ? { limbW: 5.4, legW: 6.0, torsoW: 11, torsoH: 43, headR: 16.0 }
      : bodyType === 'bodybuilder'
        ? { limbW: 13.4, legW: 14.6, torsoW: 29, torsoH: 43, headR: 16.5 }
        : bodyType === 'fatty'
          ? { limbW: 11.8, legW: 13.4, torsoW: 32, torsoH: 43, headR: 17.6 }
          : bodyType === 'girl'
            ? { limbW: 6.6, legW: 7.8, torsoW: 17, torsoH: 41, headR: 16.0 }
            : bodyType === 'old'
              ? { limbW: 7.6, legW: 8.4, torsoW: 16, torsoH: 38, headR: 16.2 }
              : bodyType === 'child'
                ? { limbW: 6.4, legW: 7.0, torsoW: 14, torsoH: 32, headR: 18.2 }
                : effectiveThickness === 'thin'
                  ? { limbW: 6.0, legW: 6.5, torsoW: 11, torsoH: 40, headR: 16.5 }
                  : effectiveThickness === 'med'
                    ? { limbW: 9.0, legW: 9.8, torsoW: 17, torsoH: 41, headR: 16.5 }
                    : { limbW: 13.0, legW: 14.5, torsoW: 26, torsoH: 43, headR: 16.5 };

  // Child & Elderly global height framing so Child looks genuinely shorter & Elderly subtly stooped
  const bodyRootOffsetY = bodyType === 'child' ? 12 : bodyType === 'old' ? 3 : 0;
  const bodyRootScaleX = bodyType === 'child' ? 0.84 : 1;
  const bodyRootScaleY = bodyType === 'child' ? 0.78 : bodyType === 'old' ? 0.94 : 1;

  ctx.save();
  if (bodyRootOffsetY !== 0 || bodyRootScaleX !== 1 || bodyRootScaleY !== 1) {
    ctx.translate(0, bodyRootOffsetY);
    ctx.scale(bodyRootScaleX, bodyRootScaleY);
  }

  const getLimbColor = (isLeg: boolean) => {
    if (isLeg) {
      if (wardrobe.legsColored) return pantsCol;
      return isRealistic ? skinCol : bodyCol;
    }
    if (wardrobe.sleevesColored) return shirtCol;
    return isRealistic ? skinCol : bodyCol;
  };

  const drawLimbEndCap = (x: number, y: number, isLeg: boolean) => {
    if (isLeg) {
      if (wardrobe.shoeStyle !== 'none') {
        drawShoeAtFoot(
          ctx,
          x,
          y,
          wardrobe.shoeStyle,
          wardrobe.shoeCol,
          outlineCol,
          isOutlineOnly,
          fillAndStroke,
          t
        );
      }
      return;
    }
    if (!isRealistic) return;
    ctx.save();
    // Realistic skin hand
    ctx.beginPath();
    ctx.arc(x, y, Math.max(3.6, dims.limbW * 0.45), 0, Math.PI * 2);
    fillAndStroke(skinCol, outlineCol);
    ctx.restore();
  };

  const drawStickLimb = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    w: number
  ) => {
    const isLeg = w >= dims.legW - 0.1;
    const strokeFill = getLimbColor(isLeg);
    const drawW = isRealistic ? Math.max(w, isLeg ? 9.5 : 8.2) : w;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (!isOutlineOnly) {
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = drawW + 3.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.strokeStyle = strokeFill;
      ctx.lineWidth = drawW;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = Math.max(strokeWidth, drawW * 0.55);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    drawLimbEndCap(x2, y2, isLeg);
    ctx.restore();
  };

  const drawJointedLimb = (
    x1: number,
    y1: number,
    jx: number,
    jy: number,
    x2: number,
    y2: number,
    w: number
  ) => {
    const isLeg = w >= dims.legW - 0.1;
    const strokeFill = getLimbColor(isLeg);
    const drawW = isRealistic ? Math.max(w, isLeg ? 9.5 : 8.2) : w;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (!isOutlineOnly) {
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = drawW + 3.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(jx, jy);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.strokeStyle = strokeFill;
      ctx.lineWidth = drawW;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(jx, jy);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = Math.max(strokeWidth, drawW * 0.55);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(jx, jy);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    drawLimbEndCap(x2, y2, isLeg);
    ctx.restore();
  };

  // Helper to draw crisp cartoon banknote
  const drawCashBill = (bx: number, by: number, rot = 0, w = 18, h = 10) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
    ctx.fillStyle = isOutlineOnly ? outlineCol : '#14532D';
    ctx.font = `bold ${Math.round(h * 0.8)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 0.5);
    ctx.restore();
  };

  // Helper to draw gleaming gold coin
  const drawCoin = (cx: number, cy: number, r = 5.5) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
    ctx.fillStyle = isOutlineOnly ? outlineCol : '#854D0E';
    ctx.font = `bold ${Math.round(r * 1.35)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', cx, cy + 0.5);
    ctx.restore();
  };

  // IDENTICAL UNIFIED FACE/HEAD across ALL Stickmen with 10 Expressive Face Modes & Fine Facial Controls!
  const drawUnifiedStickmanHead = (
    hx: number,
    hy: number,
    tiltRad = 0,
    isSleepingDefault = false
  ) => {
    const faceView: StickmanFaceView = faceControls?.faceView || 'front';
    const isSideProfile = faceView === 'left' || faceView === 'right';
    const sideDir: -1 | 1 = faceView === 'left' ? -1 : 1;

    const eyeScale = Math.max(0.6, Math.min(1.6, faceControls?.eyeScale ?? 1));
    const mouthScale = Math.max(0.6, Math.min(1.6, faceControls?.mouthScale ?? 1));
    const eyeOffsetX = Math.max(-18, Math.min(18, faceControls?.eyeOffsetX ?? 0));
    const eyeOffsetY = Math.max(-18, Math.min(18, faceControls?.eyeOffsetY ?? 0));
    const eyeSpacing = Math.max(0.65, Math.min(1.6, faceControls?.eyeSpacing ?? 1));
    const mouthOffsetX = Math.max(-18, Math.min(18, faceControls?.mouthOffsetX ?? 0));
    const mouthOffsetY = Math.max(-18, Math.min(18, faceControls?.mouthOffsetY ?? 0));
    const userTiltRad = ((faceControls?.headTiltDeg ?? 0) * Math.PI) / 180;
    const autoBlinkEnabled = faceControls?.autoBlink !== false;
    const showBlush = Boolean(faceControls?.cheekBlush);
    const showExtraSweat = Boolean(faceControls?.sweatDrop);

    const customFace = faceControls?.customFace?.imageUrl
      ? faceControls.customFace
      : undefined;
    const customFaceImg = customFace
      ? getCachedCustomFaceImage(customFace.imageUrl)
      : null;
    const hasAttachedFace = Boolean(customFace && customFaceImg);
    const hideDefaultHead =
      hasAttachedFace && customFace?.hideDefaultHead !== false;
    const showExpressionsOnFace =
      !customFace || customFace.showExpressionsOnFace !== false;

    const faceOffX = hasAttachedFace
      ? Math.max(-28, Math.min(28, customFace?.offsetX ?? 0))
      : 0;
    const faceOffY = hasAttachedFace
      ? Math.max(-28, Math.min(28, customFace?.offsetY ?? -1))
      : 0;

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(tiltRad + userTiltRad);

    // Back hairstyle layer (long hair, ponytail, braids, pigtails, hijab drape) behind head
    if (!hideDefaultHead || wardrobe.hairStyle !== 'none') {
      ctx.save();
      if (faceView === 'left') ctx.scale(-1, 1);
      drawHairBackLayer(
        ctx,
        wardrobe.hairStyle,
        wardrobe.hairCol,
        outlineCol,
        dims.headR,
        t,
        isOutlineOnly,
        fillAndStroke
      );
      ctx.restore();
    }

    // Realistic side ears in Front (Two-Side) view (single side-profile ear is drawn on top of head below)
    if (isRealistic && !hideDefaultHead && !isSideProfile) {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(side * (dims.headR - 0.5), 1, 3.4, 0, Math.PI * 2);
        fillAndStroke(skinCol, outlineCol);
      }
    }

    // Counter-scale child head slightly so kid has authentic larger head-to-body ratio
    if (bodyType === 'child') {
      ctx.scale(1.12, 1.18);
    }

    // Default round head contour (or side-profile silhouette with subtle integrated nose bump!)
    if (!hideDefaultHead) {
      const headRx = bodyType === 'fatty' ? dims.headR * 1.1 : dims.headR;
      const headRy = bodyType === 'fatty' ? dims.headR * 0.98 : dims.headR;

      if (isSideProfile) {
        // Side-profile head shape facing sideDir (+1 right, -1 left) with clean cartoon nose contour
        ctx.save();
        ctx.scale(sideDir, 1);
        ctx.beginPath();
        // Smooth circular head from upper forehead around back & chin to lower cheek
        ctx.arc(0, 0, headRx, 0.24, Math.PI * 2 - 0.16, false);
        // Subtle integrated side-profile nose bridge protruding smoothly forward
        ctx.quadraticCurveTo(headRx + 3.4, 0.3, headRx + 2.8, 1.9);
        ctx.quadraticCurveTo(headRx + 1.8, 3.2, headRx * Math.cos(0.24), headRy * Math.sin(0.24));
        ctx.closePath();
        fillAndStroke(isRealistic ? skinCol : bodyCol, outlineCol);
        ctx.restore();

        // Single side-profile ear on the back-middle of the head (Realistic mode)
        if (isRealistic) {
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(-sideDir * (headRx * 0.28), 2.0, 2.7, 3.6, 0, 0, Math.PI * 2);
          fillAndStroke(skinCol, outlineCol);
          ctx.strokeStyle = outlineCol;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(-sideDir * (headRx * 0.28), 2.0, 1.3, 0.3, Math.PI - 0.3);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, headRx, headRy, 0, 0, Math.PI * 2);
        fillAndStroke(isRealistic ? skinCol : bodyCol, outlineCol);
      }

      // Subtle facial age creases for Old Age body type
      if (bodyType === 'old') {
        ctx.save();
        ctx.strokeStyle = isOutlineOnly ? outlineCol : 'rgba(15, 23, 42, 0.32)';
        ctx.lineWidth = 1.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (isSideProfile) {
          // Forehead & cheek creases on visible facing side only
          ctx.moveTo(sideDir * 2.5, -10.4);
          ctx.quadraticCurveTo(sideDir * 6.5, -11.0, sideDir * 9.8, -9.8);
          ctx.moveTo(sideDir * 3.5, -8.6);
          ctx.quadraticCurveTo(sideDir * 7.0, -9.0, sideDir * 9.5, -8.2);
          ctx.moveTo(sideDir * 5.2, 2.6);
          ctx.quadraticCurveTo(sideDir * 3.6, 5.4, sideDir * 5.2, 8.2);
        } else {
          // Forehead worry/wisdom lines
          ctx.moveTo(-6, -10.5);
          ctx.quadraticCurveTo(0, -11.5, 6, -10.5);
          ctx.moveTo(-4.5, -8.8);
          ctx.quadraticCurveTo(0, -9.4, 4.5, -8.8);
          // Nasolabial cheek smile creases
          ctx.moveTo(-9.5, 2.2);
          ctx.quadraticCurveTo(-11.2, 5.5, -9.2, 8.6);
          ctx.moveTo(9.5, 2.2);
          ctx.quadraticCurveTo(11.2, 5.5, 9.2, 8.6);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    // Custom Attached Face Image — locked 100% to Stickman head motion, bob, jump & tilt!
    if (hasAttachedFace && customFace && customFaceImg) {
      ctx.save();
      const fScale = Math.max(0.5, Math.min(2.6, customFace.scale ?? 1.25));
      const fRotRad = ((customFace.rotationDeg ?? 0) * Math.PI) / 180;
      const baseDiameter = dims.headR * 2 * fScale;
      const iw = customFaceImg.naturalWidth;
      const ih = customFaceImg.naturalHeight;
      const fit = baseDiameter / Math.max(iw, ih);
      const dw = iw * fit;
      const dh = ih * fit;

      ctx.translate(faceOffX, faceOffY);
      if (fRotRad !== 0) {
        ctx.rotate(fRotRad);
      }

      if (customFace.maskShape === 'oval') {
        ctx.beginPath();
        ctx.ellipse(0, 0, dw * 0.48, dh * 0.5, 0, 0, Math.PI * 2);
        ctx.clip();
      }

      ctx.drawImage(customFaceImg, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }

    // Front hairstyle, bangs, cap, headband or beard (mirrors naturally when facing left!)
    if (wardrobe.hairStyle !== 'none') {
      ctx.save();
      if (faceView === 'left') ctx.scale(-1, 1);
      drawHairFrontLayer(
        ctx,
        wardrobe.hairStyle,
        wardrobe.hairCol,
        outlineCol,
        dims.headR,
        isOutlineOnly,
        fillAndStroke
      );
      ctx.restore();
    }

    // If user explicitly turned off expression overlay on a face that already has painted eyes/mouth
    if (!showExpressionsOnFace) {
      ctx.restore();
      return;
    }

    // Use rich dark ink for eyes & mouth on top of attached custom faces even if body is outline-only
    const exprOutlineCol = hasAttachedFace ? '#0F172A' : outlineCol;
    const exprIsOutlineOnly = hasAttachedFace ? false : isOutlineOnly;

    // Optional Rosy Cheeks (Blush) anchored to the active face view (2 cheeks Front, 1 cheek Side)
    if (showBlush && !exprIsOutlineOnly) {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
      ctx.beginPath();
      if (isSideProfile) {
        ctx.ellipse(faceOffX + sideDir * 4.5, faceOffY + 3.4, 3.1, 1.9, 0, 0, Math.PI * 2);
      } else {
        ctx.ellipse(faceOffX - 9.2, faceOffY + 3.2, 3.1, 1.9, 0, 0, Math.PI * 2);
        ctx.ellipse(faceOffX + 9.2, faceOffY + 3.2, 3.1, 1.9, 0, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    const blinkScale =
      autoBlinkEnabled && Math.sin(t * 2.1) > 0.95 ? 0.18 : 1;
    ctx.strokeStyle = exprOutlineCol;
    ctx.fillStyle = exprOutlineCol;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Profile anchor offsets for One-Side (Left / Right) vs Two-Side (Front)
    const profileEyeShiftX = isSideProfile ? sideDir * 6.8 : 0;
    const profileMouthShiftX = isSideProfile ? sideDir * 8.4 : 0;

    // Helper for independent Eye/Brow scaling + custom X/Y/spacing placement around (0, -2)
    const withEyeScale = (fn: () => void) => {
      ctx.save();
      ctx.translate(
        faceOffX + profileEyeShiftX + eyeOffsetX,
        faceOffY - 2 + eyeOffsetY
      );
      ctx.scale(isSideProfile ? eyeScale : eyeScale * eyeSpacing, eyeScale);
      ctx.translate(0, 2);
      fn();
      ctx.restore();
    };

    // Helper for independent Mouth scaling + custom X/Y placement around (0, 6)
    // In One-Side profile, mirrors X by sideDir so +x always faces forward toward the front edge of the head!
    const withMouthScale = (fn: () => void) => {
      ctx.save();
      ctx.translate(
        faceOffX + profileMouthShiftX + mouthOffsetX,
        faceOffY + 6 + mouthOffsetY
      );
      ctx.scale(isSideProfile ? mouthScale * sideDir : mouthScale, mouthScale);
      ctx.translate(0, -6);
      fn();
      ctx.restore();
    };

    // Sleeping eyes only if action is sleeping AND user hasn't explicitly picked another expression
    if (isSleepingDefault && !faceExpression) {
      withEyeScale(() => {
        ctx.lineWidth = 2;
        const eyeXs = isSideProfile ? [0] : [-5.2, 5.2];
        for (const ex of eyeXs) {
          ctx.beginPath();
          ctx.arc(ex, -1.5, 3.2, 0.15, Math.PI - 0.15);
          ctx.stroke();
        }
      });
      withMouthScale(() => {
        ctx.beginPath();
        ctx.arc(isSideProfile ? 2.0 : 0, 5.6, 2.1, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
      return;
    }

    // Render custom Eyes & custom Lips / animated Speaking Mouth when selected or speaking!
    let customEyesDrawn = false;
    if (wardrobe.eyeStyle !== 'default' && activeExpr !== 'rich') {
      withEyeScale(() => {
        customEyesDrawn = drawCustomEyePair(
          ctx,
          wardrobe.eyeStyle,
          wardrobe.eyeCol,
          activeExpr,
          blinkScale,
          exprOutlineCol,
          exprIsOutlineOnly,
          bodyType === 'old',
          faceView
        );
      });
    }

    let customLipsDrawn = false;
    if (wardrobe.lipStyle !== 'default' || isSpeakingMouthActive) {
      withMouthScale(() => {
        customLipsDrawn = drawCustomLipsAndMouth(
          ctx,
          wardrobe.lipStyle,
          wardrobe.lipCol,
          activeExpr,
          isSpeakingMouthActive,
          t,
          exprOutlineCol,
          exprIsOutlineOnly,
          fillAndStroke,
          faceView
        );
      });
    }

    // Helper for drawing 1 side-profile oval eye (slightly foreshortened) or 2 front oval eyes
    const drawSimpleEyes = (ey: number, rx: number, ry: number) => {
      const eyeXs = isSideProfile ? [0] : [-5.2, 5.2];
      const finalRx = isSideProfile ? rx * 0.88 : rx;
      for (const ex of eyeXs) {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.scale(1, blinkScale);
        ctx.beginPath();
        ctx.ellipse(0, 0, finalRx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    switch (activeExpr) {
      case 'happy': {
        if (!customEyesDrawn) withEyeScale(() => {
          ctx.lineWidth = 2.1;
          const eyeXs = isSideProfile ? [0] : [-5.4, 5.4];
          for (const ex of eyeXs) {
            ctx.beginPath();
            ctx.arc(ex, -1.5, 3.1, Math.PI + 0.25, -0.25);
            ctx.stroke();
          }
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.beginPath();
          if (isSideProfile) {
            // Side-profile laughing open mouth (cheek corner -> front open jaw)
            ctx.moveTo(-3.2, 3.8);
            ctx.lineTo(4.0, 3.5);
            ctx.quadraticCurveTo(3.8, 10.8, 0.2, 10.8);
            ctx.quadraticCurveTo(-2.6, 10.4, -3.2, 3.8);
          } else {
            ctx.moveTo(-6, 3.5);
            ctx.lineTo(6, 3.5);
            ctx.quadraticCurveTo(5.5, 11.5, 0, 11.5);
            ctx.quadraticCurveTo(-5.5, 11.5, -6, 3.5);
          }
          ctx.closePath();
          if (!exprIsOutlineOnly) {
            ctx.fillStyle = '#EF4444';
            ctx.fill();
          }
          ctx.strokeStyle = exprOutlineCol;
          ctx.lineWidth = 1.9;
          ctx.stroke();
        });
        break;
      }

      case 'serious': {
        if (!customEyesDrawn) withEyeScale(() => {
          ctx.lineWidth = 1.9;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-sideDir * 3.2, -6.2);
            ctx.lineTo(sideDir * 3.0, -5.2);
          } else {
            ctx.moveTo(-8.2, -6.2);
            ctx.lineTo(-2.4, -5.2);
            ctx.moveTo(2.4, -5.2);
            ctx.lineTo(8.2, -6.2);
          }
          ctx.stroke();
          drawSimpleEyes(-1.6, 2.2, 2.5);
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-2.8, 6.0);
            ctx.lineTo(3.8, 6.0);
          } else {
            ctx.moveTo(-5, 6);
            ctx.lineTo(5, 6);
          }
          ctx.stroke();
        });
        break;
      }

      case 'thinking': {
        if (!customEyesDrawn) withEyeScale(() => {
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-sideDir * 3.2, -7.2);
            ctx.quadraticCurveTo(0, -9.2, sideDir * 3.0, -7.0);
          } else {
            ctx.moveTo(-8.2, -7.2);
            ctx.quadraticCurveTo(-5.2, -9.2, -2.4, -7);
            ctx.moveTo(2.4, -5.6);
            ctx.lineTo(8.2, -5.6);
          }
          ctx.stroke();
          drawSimpleEyes(-2.2, 2.1, 2.5);
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.lineWidth = 2;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-2.6, 6.5);
            ctx.quadraticCurveTo(0.8, 4.8, 3.8, 5.8);
          } else {
            ctx.moveTo(-4.5, 6.2);
            ctx.quadraticCurveTo(0, 4.4, 4.8, 6.4);
          }
          ctx.stroke();
        });
        break;
      }

      case 'sad': {
        if (!customEyesDrawn) withEyeScale(() => {
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-sideDir * 3.4, -4.6);
            ctx.lineTo(sideDir * 3.0, -7.0);
          } else {
            ctx.moveTo(-8.4, -4.6);
            ctx.lineTo(-2.6, -7);
            ctx.moveTo(2.6, -7);
            ctx.lineTo(8.4, -4.6);
          }
          ctx.stroke();
          drawSimpleEyes(-1.5, 2.1, 2.5);
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          if (isSideProfile) {
            // Side-profile sad drooping mouth
            ctx.moveTo(-2.8, 7.6);
            ctx.quadraticCurveTo(0.6, 5.2, 3.8, 6.8);
          } else {
            ctx.arc(0, 9.5, 5, Math.PI + 0.35, -0.35);
          }
          ctx.stroke();
        });
        break;
      }

      case 'angry': {
        if (!customEyesDrawn) withEyeScale(() => {
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-sideDir * 3.6, -7.6);
            ctx.lineTo(sideDir * 3.0, -4.4);
          } else {
            ctx.moveTo(-8.4, -7.6);
            ctx.lineTo(-2.2, -4.4);
            ctx.moveTo(8.4, -7.6);
            ctx.lineTo(2.2, -4.4);
          }
          ctx.stroke();
          drawSimpleEyes(-1.2, 2.2, 2.4);
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-2.8, 7.6);
            ctx.quadraticCurveTo(0.8, 5.4, 3.8, 6.2);
          } else {
            ctx.arc(0, 9.8, 5, Math.PI + 0.4, -0.4);
          }
          ctx.stroke();
        });
        break;
      }

      case 'surprised': {
        if (!customEyesDrawn) withEyeScale(() => {
          ctx.lineWidth = 1.8;
          if (isSideProfile) {
            ctx.beginPath();
            ctx.arc(0, -6.5, 3.1, Math.PI + 0.3, -0.3);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(0, -2, 2.3, 2.6, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(-5.2, -6.5, 3.2, Math.PI + 0.3, -0.3);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(5.2, -6.5, 3.2, Math.PI + 0.3, -0.3);
            ctx.stroke();
            for (const ex of [-5.2, 5.2]) {
              ctx.beginPath();
              ctx.arc(ex, -2, 2.6, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.lineWidth = 2;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.ellipse(2.2, 6.8, 2.3, 4.0, 0, 0, Math.PI * 2);
          } else {
            ctx.ellipse(0, 6.8, 3.3, 4.3, 0, 0, Math.PI * 2);
          }
          if (!exprIsOutlineOnly) {
            ctx.fillStyle = '#EF4444';
            ctx.fill();
          }
          ctx.stroke();
        });
        break;
      }

      case 'tired': {
        if (!customEyesDrawn) withEyeScale(() => {
          ctx.lineWidth = 2;
          const eyeXs = isSideProfile ? [0] : [-5.2, 5.2];
          for (const ex of eyeXs) {
            ctx.beginPath();
            ctx.moveTo(ex - 2.8, -2);
            ctx.lineTo(ex + 2.8, -2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(ex, -2, 2.2, 0, Math.PI);
            ctx.fill();
          }
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.lineWidth = 2;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-2.8, 6.2);
            ctx.quadraticCurveTo(0.2, 4.6, 1.8, 6.4);
            ctx.quadraticCurveTo(3.0, 7.6, 3.8, 5.8);
          } else {
            ctx.moveTo(-5.2, 6.2);
            ctx.quadraticCurveTo(-2, 4.2, 0, 6.2);
            ctx.quadraticCurveTo(2.4, 8.2, 5.2, 5.8);
          }
          ctx.stroke();
        });
        break;
      }

      case 'rich': {
        withEyeScale(() => {
          ctx.fillStyle = exprIsOutlineOnly ? exprOutlineCol : '#16A34A';
          ctx.font = 'bold 9.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          if (isSideProfile) {
            ctx.fillText('$', 0, -1.8);
          } else {
            ctx.fillText('$', -5.4, -1.8);
            ctx.fillText('$', 5.4, -1.8);
          }
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.strokeStyle = exprOutlineCol;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-3.4, 4.5);
            ctx.quadraticCurveTo(0.2, 8.6, 4.1, 5.3);
          } else {
            ctx.arc(0, 3.6, 5.8, 0.15, Math.PI - 0.15);
          }
          ctx.stroke();
        });
        break;
      }

      case 'wink': {
        if (!customEyesDrawn) withEyeScale(() => {
          if (isSideProfile) {
            ctx.lineWidth = 2.1;
            ctx.beginPath();
            ctx.arc(0, -1.5, 3, Math.PI + 0.25, -0.25);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.ellipse(-5.2, -2, 2.2, 2.7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 2.1;
            ctx.beginPath();
            ctx.arc(5.4, -1.5, 3, Math.PI + 0.25, -0.25);
            ctx.stroke();
          }
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          if (isSideProfile) {
            ctx.moveTo(-3.2, 4.8);
            ctx.quadraticCurveTo(0.2, 8.2, 4.0, 5.4);
          } else {
            ctx.arc(0.5, 4.0, 5.4, 0.15, Math.PI - 0.25);
          }
          ctx.stroke();
        });
        break;
      }

      case 'smile':
      default: {
        if (!customEyesDrawn) withEyeScale(() => {
          drawSimpleEyes(-2, 2.2, 2.7);
        });
        if (!customLipsDrawn) withMouthScale(() => {
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          if (isSideProfile) {
            // Classic side-profile smile: tucked upward cheek corner -> front lip edge
            ctx.moveTo(-3.2, 4.6);
            ctx.quadraticCurveTo(0.2, 8.2, 3.9, 5.4);
          } else {
            ctx.arc(0, 4.2, 5.2, 0.2, Math.PI - 0.2);
          }
          ctx.stroke();
        });
        break;
      }
    }

    // Sweat drop on temple (shown on 'tired' expression OR whenever user enables Sweat Drop control)
    if (activeExpr === 'tired' || showExtraSweat) {
      const dropY = faceOffY - 6 + ((t * 14) % 8);
      const dropX = isSideProfile ? faceOffX - sideDir * 7.5 : faceOffX + 11;
      ctx.fillStyle = exprIsOutlineOnly ? exprOutlineCol : '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(dropX, dropY - 4);
      ctx.quadraticCurveTo(dropX + 3.5, dropY + 1, dropX, dropY + 3.5);
      ctx.quadraticCurveTo(dropX - 3.5, dropY + 1, dropX, dropY - 4);
      ctx.fill();
    }

    ctx.restore();
  };

  const drawTorso = (cx: number, topY: number, tilt = 0) => {
    ctx.save();
    ctx.translate(cx, topY + dims.torsoH / 2);
    ctx.rotate(tilt);
    const hasCustomCloth = wardrobe.clothStyle !== 'none';
    const w =
      bodyType === 'thin'
        ? Math.min(dims.torsoW, 13)
        : bodyType === 'bodybuilder'
          ? Math.max(dims.torsoW, 28)
          : bodyType === 'fatty'
            ? Math.max(dims.torsoW, 30)
            : bodyType === 'girl'
              ? 18
              : isRealistic || hasCustomCloth
                ? Math.max(dims.torsoW, 20)
                : dims.torsoW;
    const rad = isRealistic ? 9 : dims.torsoW / 2;
    drawOutfitTorso(
      ctx,
      wardrobe.clothStyle,
      wardrobe.clothCol,
      wardrobe.clothSubCol,
      bodyCol,
      w,
      dims.torsoH,
      rad,
      outlineCol,
      isRealistic,
      isOutlineOnly,
      fillAndStroke,
      t,
      bodyType
    );
    ctx.restore();
  };

  const shoulderOffset =
    bodyType === 'bodybuilder'
      ? 15.5
      : bodyType === 'fatty'
        ? 12.2
        : bodyType === 'girl'
          ? 7.2
          : bodyType === 'thin'
            ? 5.2
            : bodyType === 'child'
              ? 6.4
              : (isRealistic ? Math.max(dims.torsoW, 22) : dims.torsoW) * 0.36;
  const hipOffset =
    bodyType === 'fatty'
      ? 11.2
      : bodyType === 'bodybuilder'
        ? 8.0
        : bodyType === 'girl'
          ? 7.8
          : bodyType === 'thin'
            ? 4.6
            : bodyType === 'child'
              ? 5.4
              : (isRealistic ? Math.max(dims.torsoW, 22) : dims.torsoW) * 0.26;

  // Reusable open book helper for 'reading' primary or combo overlay
  const drawOpenBook = (bx: number, by: number, tiltAngle = -0.18) => {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(tiltAngle);
    // Cover
    ctx.beginPath();
    ctx.roundRect(-14, -9, 28, 18, 2.5);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#2563EB', outlineCol);
    // Left & Right ivory pages
    ctx.beginPath();
    ctx.roundRect(-12, -7.5, 11.5, 15, 1.5);
    ctx.roundRect(0.5, -7.5, 11.5, 15, 1.5);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
    // Text lines on pages
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#64748B';
    ctx.lineWidth = 1.2;
    for (let li = 0; li < 3; li++) {
      const ly = -4 + li * 4;
      ctx.beginPath();
      ctx.moveTo(-9.5, ly);
      ctx.lineTo(-3, ly);
      ctx.moveTo(3, ly);
      ctx.lineTo(9.5, ly);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Reusable mental / speech / cash overlay rendered cleanly on top of ANY base posture (Sit, Work, Walk, Read, Run)
  const drawComboOverlayDecor = (hx: number, hy: number) => {
    if (!overlayAct) return;

    if (overlayAct === 'thinking') {
      const bob = Math.sin(t * 3.2) * 2.2;
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#E2E8F0';
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hx + 16, hy - 14 + bob * 0.4, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + 22, hy - 21 + bob * 0.7, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(hx + 34, hy - 32 + bob, 13.5, 9.5, 0, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#0EA5E9';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', hx + 34, hy - 31.5 + bob);
    } else if (overlayAct === 'fin_thinking') {
      const bob = Math.sin(t * 3.2) * 2.2;
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#DCFCE7';
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hx + 16, hy - 14 + bob * 0.4, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hx + 22, hy - 21 + bob * 0.7, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(hx + 34, hy - 32 + bob, 14.5, 10, 0, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#DCFCE7', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#16A34A';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', hx + 34, hy - 31.5 + bob);
    } else if (overlayAct === 'talking') {
      const pulse = (Math.sin(t * 10) + 1) * 0.5;
      ctx.save();
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#38BDF8';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      for (let w = 0; w < 2; w++) {
        ctx.globalAlpha = w === 0 ? 0.95 : 0.45 + pulse * 0.5;
        ctx.beginPath();
        ctx.arc(hx + 15, hy + 4, 6 + w * 5, -0.55, 0.55);
        ctx.stroke();
      }
      ctx.restore();
    } else if (overlayAct === 'laughing') {
      const bob = Math.sin(t * 12) * 2;
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#FACC15';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('HA!', hx + 18, hy - 16 + bob);
    } else if (overlayAct === 'fin_earning' || overlayAct === 'fin_rich') {
      for (let i = 0; i < 4; i++) {
        const fall = ((t * 26 + i * 24) % 86) - 48;
        const bx = -32 + i * 22 + Math.sin(t * 3 + i) * 5;
        drawCashBill(bx, fall, Math.sin(t * 4 + i) * 0.4, 15, 8.5);
      }
    }
  };

  // =========================================================================
  // 1. HORIZONTAL / GROUND EXERCISE & SLEEP POSES
  // =========================================================================
  if (act === 'sleeping') {
    const breath = Math.sin(t * 2.5) * 1.8;
    ctx.save();
    ctx.translate(0, 12);
    drawStickLimb(10, 6, 46, 8, dims.legW);
    drawStickLimb(10, 2, 46, -2, dims.legW);
    ctx.beginPath();
    ctx.roundRect(-24, -dims.torsoW / 2 - breath * 0.3, 40, dims.torsoW, dims.torsoW / 2);
    fillAndStroke(isRealistic || wardrobe.clothStyle !== 'none' ? shirtCol : bodyCol, outlineCol);
    drawStickLimb(-14, 0, -24, 10, dims.limbW);
    drawUnifiedStickmanHead(-34, -4, -0.15, true);
    ctx.fillStyle = outlineCol;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Zzz', -20, -26 + Math.sin(t * 2) * 3);
    ctx.restore();
    ctx.restore();
    return true;
  }

  if (act === 'ex_pushups') {
    // Push-ups: body lowers & pushes back up cleanly from floor line
    const dip = (Math.sin(t * 5) + 1) * 0.5; // 0 (up) to 1 (down)
    const bodyLift = (1 - dip) * 15;
    ctx.save();
    // Floor line
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-48, 38);
    ctx.lineTo(48, 38);
    ctx.stroke();

    const shX = -16;
    const shY = 14 + dip * 13;
    const hipX = 18;
    const hipY = 22 + dip * 8;
    const footX = 44;
    const footY = 36;

    // Legs
    drawStickLimb(hipX, hipY, footX, footY, dims.legW);
    // Angled horizontal torso
    const tAngle = Math.atan2(hipY - shY, hipX - shX);
    ctx.save();
    ctx.translate((shX + hipX) / 2, (shY + hipY) / 2);
    ctx.rotate(tAngle);
    ctx.beginPath();
    ctx.roundRect(-20, -dims.torsoW / 2, 40, dims.torsoW, dims.torsoW / 2);
    fillAndStroke(isRealistic || wardrobe.clothStyle !== 'none' ? shirtCol : bodyCol, outlineCol);
    ctx.restore();

    // Bent pushing arms
    drawJointedLimb(shX, shY, shX - 10 - dip * 7, 25 + dip * 4, shX - 4, 36, dims.limbW);
    drawUnifiedStickmanHead(shX - 16, shY - 8 - bodyLift * 0.05, 0.2);
    ctx.restore();
    ctx.restore();
    return true;
  }

  if (act === 'ex_plank') {
    // Rigid isometric plank hold with subtle core pulse & effort lines
    const pulse = Math.sin(t * 8) * 0.8;
    ctx.save();
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-48, 36);
    ctx.lineTo(48, 36);
    ctx.stroke();

    drawStickLimb(16, 18 + pulse, 44, 34, dims.legW);
    ctx.save();
    ctx.translate(-2, 14 + pulse);
    ctx.rotate(0.14);
    ctx.beginPath();
    ctx.roundRect(-21, -dims.torsoW / 2, 42, dims.torsoW, dims.torsoW / 2);
    fillAndStroke(isRealistic || wardrobe.clothStyle !== 'none' ? shirtCol : bodyCol, outlineCol);
    ctx.restore();
    // Forearm support on floor
    drawJointedLimb(-18, 13 + pulse, -22, 33, -34, 34, dims.limbW);
    drawUnifiedStickmanHead(-34, 2 + pulse, 0.12);
    ctx.restore();
    ctx.restore();
    return true;
  }

  if (act === 'ex_situps') {
    // Sit-ups / Crunches: torso curls up toward bent knees
    const crunch = (Math.sin(t * 4.5) + 1) * 0.5; // 0 (down) -> 1 (up)
    const torsoAngle = -0.15 - crunch * 0.95; // tilts upright
    ctx.save();
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#475569';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-48, 38);
    ctx.lineTo(48, 38);
    ctx.stroke();

    // Bent knees on floor
    drawJointedLimb(4, 32, 22, 10, 38, 35, dims.legW);
    drawJointedLimb(6, 32, 26, 12, 41, 35, dims.legW);

    // Torso pivoting from hip (2, 31)
    const shX = 2 - Math.cos(torsoAngle) * 34;
    const shY = 31 + Math.sin(torsoAngle) * 34;
    ctx.save();
    ctx.translate((2 + shX) / 2, (31 + shY) / 2);
    ctx.rotate(-torsoAngle);
    ctx.beginPath();
    ctx.roundRect(-18, -dims.torsoW / 2, 36, dims.torsoW, dims.torsoW / 2);
    fillAndStroke(isRealistic || wardrobe.clothStyle !== 'none' ? shirtCol : bodyCol, outlineCol);
    ctx.restore();

    // Hands behind head
    const headX = shX - Math.cos(torsoAngle) * 15;
    const headY = shY + Math.sin(torsoAngle) * 15;
    drawJointedLimb(shX, shY, shX + 4, shY - 12, headX + 6, headY - 6, dims.limbW);
    drawUnifiedStickmanHead(headX, headY, -torsoAngle * 0.35);
    ctx.restore();
    ctx.restore();
    return true;
  }

  if (act === 'ex_pullups') {
    // Pull-ups hanging from horizontal gym bar
    const pull = (Math.sin(t * 4.2) + 1) * 0.5; // 0 (hanging) -> 1 (chin up)
    const bodyY = 14 - pull * 24;
    ctx.save();
    // Overhead Pull-Up Bar
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#64748B';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-42, -46);
    ctx.lineTo(42, -46);
    ctx.stroke();
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-40, -46);
    ctx.lineTo(-40, -56);
    ctx.moveTo(40, -46);
    ctx.lineTo(40, -56);
    ctx.stroke();

    // Arms reaching bar (-18,-46) and (18,-46)
    drawJointedLimb(-shoulderOffset, bodyY - 12, -24, (bodyY - 12 - 46) * 0.5 - 4, -18, -46, dims.limbW);
    drawJointedLimb(shoulderOffset, bodyY - 12, 24, (bodyY - 12 - 46) * 0.5 - 4, 18, -46, dims.limbW);

    // Legs bent slightly at knees
    drawJointedLimb(-hipOffset, bodyY + 22, -hipOffset - 3, bodyY + 38, -hipOffset + 4, bodyY + 50, dims.legW);
    drawJointedLimb(hipOffset, bodyY + 22, hipOffset + 3, bodyY + 38, hipOffset + 9, bodyY + 50, dims.legW);

    drawTorso(0, bodyY - 16, 0);
    drawUnifiedStickmanHead(0, bodyY - 32, 0);
    ctx.restore();
    ctx.restore();
    return true;
  }

  if (act === 'ex_cycling') {
    // Stationary exercise bike with pedaling stickman
    const pedalA = t * 8;
    const crankX = 4;
    const crankY = 30;
    const p1x = crankX + Math.cos(pedalA) * 11;
    const p1y = crankY + Math.sin(pedalA) * 11;
    const p2x = crankX - Math.cos(pedalA) * 11;
    const p2y = crankY - Math.sin(pedalA) * 11;

    ctx.save();
    // Exercise Bike Frame
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#475569';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-26, 46);
    ctx.lineTo(38, 46);
    ctx.moveTo(-14, 46);
    ctx.lineTo(-14, 14);
    ctx.lineTo(18, 28);
    ctx.lineTo(26, -6);
    ctx.moveTo(20, -6);
    ctx.lineTo(32, -8);
    ctx.stroke();

    // Flywheel
    ctx.beginPath();
    ctx.arc(24, 30, 14, 0, Math.PI * 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);

    // Back leg
    drawJointedLimb(-14, 10, -2 + Math.sin(pedalA) * 5, 18, p2x, p2y, dims.legW);
    drawTorso(-12, -26, 0.22);
    // Front leg pedaling
    drawJointedLimb(-12, 10, 0 - Math.sin(pedalA) * 5, 18, p1x, p1y, dims.legW);
    // Arms gripping handlebar
    drawJointedLimb(-4, -18, 12, -14, 26, -6, dims.limbW);
    drawUnifiedStickmanHead(-5, -40, 0.16);
    ctx.restore();
    ctx.restore();
    return true;
  }

  if (act === 'ex_treadmill') {
    // Running stickman on an animated treadmill deck
    const runT = Math.sin(t * 13) * 20;
    const bounceT = Math.abs(Math.cos(t * 13)) * 5;
    ctx.save();
    // Treadmill Base & Console
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-40, 46);
    ctx.lineTo(36, 46);
    ctx.lineTo(42, 4);
    ctx.lineTo(30, 0);
    ctx.stroke();
    ctx.fillStyle = isOutlineOnly ? 'transparent' : '#0EA5E9';
    ctx.beginPath();
    ctx.roundRect(-38, 42, 74, 8, 4);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);

    ctx.translate(-4, -bounceT - 4);
    drawJointedLimb(-hipOffset, 16, -hipOffset - runT * 0.5, 32, -hipOffset - runT * 0.9, 44, dims.legW);
    drawJointedLimb(hipOffset, 16, hipOffset + runT * 0.6, 30, hipOffset + runT * 0.85, 43, dims.legW);
    drawJointedLimb(-shoulderOffset, -16, -16 - runT * 0.4, -4, -6 - runT * 0.6, 6, dims.limbW);
    drawTorso(0, -22, 0.18);
    drawJointedLimb(shoulderOffset, -16, 16 + runT * 0.4, -4, 18 + runT * 0.6, 4, dims.limbW);
    drawUnifiedStickmanHead(5, -38, 0.12);
    ctx.restore();
    ctx.restore();
    return true;
  }

  // =========================================================================
  // 2. DRIVING, SITTING & DESK-BASED POSES (Standard + Financial)
  // =========================================================================
  if (act === 'driving') {
    const steer = Math.sin(t * 4.5) * 3.2;
    const roadBob = Math.sin(t * 10) * 1.1;
    ctx.save();
    ctx.translate(0, roadBob);

    // Seated legs angled forward onto vehicle pedals
    drawJointedLimb(-8, 16, 14, 15, 24, 38, dims.legW);
    drawJointedLimb(-4, 16, 17, 17, 28, 39 + Math.sin(t * 5) * 1.5, dims.legW);

    // Steering wheel & column in front of driver
    ctx.save();
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#94A3B8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(22, -6);
    ctx.lineTo(31, 6);
    ctx.stroke();
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#1E293B';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(22, -7, 4.5, 11, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Upright seated driver torso leaning gently forward
    drawTorso(-10, -21, 0.08);

    // Back arm gripping steering wheel
    drawJointedLimb(-8, -14, 6, -6, 20, -10 + steer * 0.5, dims.limbW);

    // Front arm: supports 2-in-1 combo while driving (e.g. waving out window, speaking/talking, pointing)
    if (overlayAct === 'waving') {
      const wave = Math.sin(t * 10) * 9;
      drawJointedLimb(-6, -13, 6, -24, 14 + wave * 0.35, -39, dims.limbW);
    } else if (overlayAct === 'talking' || overlayAct === 'speaking') {
      const g = Math.sin(t * 9) * 5;
      drawJointedLimb(-6, -13, 8, -7, 18, -12 + g * 0.5, dims.limbW);
    } else if (overlayAct === 'pointing') {
      drawJointedLimb(-6, -13, 10, -13, 28, -16, dims.limbW);
    } else {
      // Second hand steering the wheel cleanly
      drawJointedLimb(-6, -13, 8, -4, 23, -5 - steer * 0.6, dims.limbW);
    }

    const speakNod = isSpeakingMouthActive ? Math.sin(t * 6.5) * 0.045 : 0;
    drawUnifiedStickmanHead(-10, -37, 0.06 + speakNod);
    drawComboOverlayDecor(-10, -37);
    ctx.restore();
    ctx.restore();
    return true;
  }

  if (act === 'sitting') {
    const tap = Math.sin(t * 4) * 3;
    ctx.save();
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#64748B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, 20);
    ctx.lineTo(4, 20);
    ctx.moveTo(-20, 20);
    ctx.lineTo(-20, 48);
    ctx.moveTo(-2, 20);
    ctx.lineTo(-2, 48);
    ctx.stroke();

    drawJointedLimb(-4, 16, 18, 16, 22, 46 + tap, dims.legW);
    drawJointedLimb(-8, 16, 14, 18, 16, 46, dims.legW);
    drawTorso(-10, -22, -0.05);
    if (overlayAct === 'reading') {
      drawJointedLimb(-10, -14, 4, -4, 18, -8, dims.limbW);
      drawOpenBook(23, -12, -0.2);
    } else if (overlayAct === 'waving') {
      const wave = Math.sin(t * 10) * 10;
      drawJointedLimb(-10, -14, 14, -22, 20 + wave * 0.35, -38, dims.limbW);
    } else if (overlayAct === 'talking' || overlayAct === 'speaking') {
      const g = Math.sin(t * 8.5) * 5;
      drawJointedLimb(-10, -14, 8, -4, 18, -10 + g, dims.limbW);
    } else if (overlayAct === 'fin_counting') {
      const flip = Math.sin(t * 10) * 2.5;
      drawJointedLimb(-10, -14, 6, -4, 16, -8 + flip, dims.limbW);
      drawCashBill(20, -12, -0.2, 18, 10);
      drawCashBill(23, -15 + flip * 0.5, 0.15, 18, 10);
    } else {
      drawJointedLimb(-10, -14, 4, -2, 16, 4, dims.limbW);
    }
    const sitSpeakNod = isSpeakingMouthActive ? Math.sin(t * 6.5) * 0.045 : 0;
    drawUnifiedStickmanHead(-12, -37, (overlayAct === 'reading' ? 0.12 : 0.05) + sitSpeakNod);
    drawComboOverlayDecor(-12, -37);
    ctx.restore();
    ctx.restore();
    return true;
  }

  if (act === 'working' || act === 'fin_trading') {
    const isTrading = act === 'fin_trading';
    ctx.save();
    drawJointedLimb(-12, 16, 8, 16, 10, 46, dims.legW);
    drawTorso(-16, -22, 0.12);

    // Desk & Laptop
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#64748B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, 10);
    ctx.lineTo(46, 10);
    ctx.moveTo(26, 10);
    ctx.lineTo(26, 46);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(16, 8);
    ctx.lineTo(32, 8);
    ctx.lineTo(39, -12);
    ctx.strokeStyle = isOutlineOnly ? outlineCol : isTrading ? '#22C55E' : '#38BDF8';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    if (isTrading) {
      // Rising live trading chart above laptop
      ctx.beginPath();
      ctx.roundRect(14, -42, 34, 24, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', '#22C55E');
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(18, -24);
      ctx.lineTo(26, -28);
      ctx.lineTo(32, -25);
      ctx.lineTo(43, -37 - Math.sin(t * 4) * 2);
      ctx.stroke();
    }

    const typeY = Math.sin(t * 16) * 2.5;
    drawJointedLimb(-12, -12, 2, -2, 18, 2 + typeY, dims.limbW);
    drawUnifiedStickmanHead(-14, -37, 0.12 + (isSpeakingMouthActive ? Math.sin(t * 6.5) * 0.04 : 0));
    drawComboOverlayDecor(-14, -37);
    ctx.restore();
    ctx.restore();
    return true;
  }

  // =========================================================================
  // 3. UPRIGHT & DYNAMIC ACTIONS (Standard + Exercise + Financial)
  // =========================================================================
  const walkSwing = Math.sin(t * 7) * 16;
  const runSwing = Math.sin(t * 13) * 24;
  const squatDepth = act === 'ex_squats' ? (Math.sin(t * 4.5) + 1) * 0.5 * 18 : 0;
  const lungeStep = act === 'ex_lunges' ? (Math.sin(t * 4) + 1) * 0.5 : 0;
  const jackOpen = act === 'ex_jumpingjacks' ? (Math.sin(t * 9) + 1) * 0.5 : 0;
  const ropeSpin = t * 9;

  const bounce =
    act === 'walking'
      ? Math.abs(Math.cos(t * 7)) * 3.5
      : act === 'running'
        ? Math.abs(Math.cos(t * 13)) * 6
        : act === 'jumping' || act === 'celebrating' || act === 'fin_earning'
          ? Math.abs(Math.sin(t * 6)) * 13
          : act === 'ex_jumpingjacks'
            ? jackOpen * 10
            : act === 'ex_jumprope'
              ? Math.abs(Math.sin(ropeSpin)) * 11
              : act === 'dancing'
                ? Math.abs(Math.sin(t * 8)) * 7
                : -squatDepth + Math.sin(t * 2.5) * 1.3;

  const elderHunch = bodyType === 'old' ? 0.15 : 0;
  const torsoTilt =
    (act === 'running'
      ? 0.2
      : act === 'sad' || act === 'fin_broke' || act === 'fin_debt'
        ? 0.18
        : act === 'fighting' || act === 'ex_boxing'
          ? 0.14
          : act === 'ex_squats'
            ? (squatDepth / 18) * 0.22
            : act === 'dancing'
              ? Math.sin(t * 8) * 0.1
              : 0) + elderHunch;

  // Goal stairs drawn beneath fin_goal
  if (act === 'fin_goal') {
    ctx.save();
    for (let s = 0; s < 3; s++) {
      ctx.beginPath();
      ctx.roundRect(-36 + s * 22, 34 - s * 10, 22, 18 + s * 10, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(0, act === 'fin_goal' ? -24 - Math.abs(Math.sin(t * 4)) * 4 : -bounce);

  // --- LEGS ---
  if (act === 'walking') {
    drawStickLimb(-hipOffset, 17, -hipOffset - walkSwing, 50, dims.legW);
    drawStickLimb(hipOffset, 17, hipOffset + walkSwing, 50, dims.legW);
  } else if (act === 'running') {
    drawJointedLimb(-hipOffset, 17, -hipOffset - runSwing * 0.5, 34, -hipOffset - runSwing * 1.1, 48, dims.legW);
    drawJointedLimb(hipOffset, 17, hipOffset + runSwing * 0.6, 32, hipOffset + runSwing * 0.9, 46, dims.legW);
  } else if (act === 'jumping' || act === 'celebrating' || act === 'ex_jumprope') {
    drawJointedLimb(-hipOffset, 17, -14, 32, -10, 46, dims.legW);
    drawJointedLimb(hipOffset, 17, 14, 32, 10, 46, dims.legW);
  } else if (act === 'ex_jumpingjacks') {
    const spread = 6 + jackOpen * 18;
    drawStickLimb(-hipOffset, 17, -spread, 50, dims.legW);
    drawStickLimb(hipOffset, 17, spread, 50, dims.legW);
  } else if (act === 'ex_squats') {
    const kneeOut = 6 + squatDepth * 0.8;
    drawJointedLimb(-hipOffset, 17, -hipOffset - kneeOut, 32 - squatDepth * 0.2, -hipOffset - 8, 50 - squatDepth, dims.legW);
    drawJointedLimb(hipOffset, 17, hipOffset + kneeOut, 32 - squatDepth * 0.2, hipOffset + 8, 50 - squatDepth, dims.legW);
  } else if (act === 'ex_lunges') {
    const step = lungeStep * 18;
    drawJointedLimb(-hipOffset, 17, -8 - step * 0.5, 38, -14 - step, 48, dims.legW);
    drawJointedLimb(hipOffset, 17, 14 + step * 0.8, 30, 14 + step * 0.8, 48, dims.legW);
  } else if (act === 'ex_yoga') {
    // Tree pose (vrksasana): one standing leg, one bent leg resting on inner knee
    drawStickLimb(-hipOffset, 17, -hipOffset, 50, dims.legW);
    drawJointedLimb(hipOffset, 17, 22, 24, 3, 32, dims.legW);
  } else if (act === 'fighting') {
    const kick = Math.max(0, Math.sin(t * 8)) * 24;
    drawStickLimb(-hipOffset, 17, -14, 50, dims.legW);
    drawStickLimb(hipOffset, 17, 20 + kick, 26 - kick * 0.5, dims.legW);
  } else {
    drawStickLimb(-hipOffset, 17, -hipOffset - 3, 50, dims.legW);
    drawStickLimb(hipOffset, 17, hipOffset + 3, 50, dims.legW);
  }

  // --- BACK ARM ---
  if (act === 'walking') {
    drawStickLimb(-shoulderOffset, -16, -shoulderOffset - walkSwing * 0.9, 6, dims.limbW);
  } else if (act === 'running') {
    drawJointedLimb(-shoulderOffset, -16, -20 - runSwing * 0.4, -4, -12 - runSwing * 0.7, 6, dims.limbW);
  } else if (act === 'waving' || act === 'presenting' || act === 'pointing') {
    drawStickLimb(-shoulderOffset, -16, -shoulderOffset - 10, 10, dims.limbW);
  } else if (act === 'celebrating' || act === 'jumping' || act === 'fin_earning' || act === 'fin_rich') {
    drawJointedLimb(-shoulderOffset, -16, -22, -26, -26, -42, dims.limbW);
  } else if (act === 'ex_jumpingjacks') {
    const armY = 12 - jackOpen * 54;
    const armX = -18 - jackOpen * 8;
    drawJointedLimb(-shoulderOffset, -16, armX, -14 - jackOpen * 16, -12 - jackOpen * 10, armY, dims.limbW);
  } else if (act === 'ex_yoga') {
    drawJointedLimb(-shoulderOffset, -16, -16, -34, -3, -52, dims.limbW);
  } else if (act === 'ex_dumbbells') {
    const curlL = (Math.sin(t * 5) + 1) * 0.5;
    const hx = -20;
    const hy = 8 - curlL * 24;
    drawJointedLimb(-shoulderOffset, -16, -20, -2, hx, hy, dims.limbW);
    // Left Dumbbell
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy);
    ctx.lineTo(hx + 6, hy);
    ctx.stroke();
    ctx.fillStyle = isOutlineOnly ? 'transparent' : '#334155';
    ctx.beginPath();
    ctx.roundRect(hx - 9, hy - 5, 4, 10, 1.5);
    ctx.roundRect(hx + 5, hy - 5, 4, 10, 1.5);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
  } else if (act === 'ex_barbell') {
    const lift = (Math.sin(t * 3.8) + 1) * 0.5 * 22;
    drawJointedLimb(-shoulderOffset, -16, -24, -18 - lift * 0.7, -22, -26 - lift, dims.limbW);
  } else if (act === 'ex_jumprope') {
    drawJointedLimb(-shoulderOffset, -16, -20, -4, -26, 2, dims.limbW);
  } else if (act === 'strong') {
    drawJointedLimb(-shoulderOffset, -16, -26, -12, -24, -30, dims.limbW);
  } else if (act === 'dancing') {
    const sw = Math.sin(t * 8) * 14;
    drawJointedLimb(-shoulderOffset, -16, -22, -22 + sw, -30, -34 + sw, dims.limbW);
  } else if (act === 'fin_counting') {
    drawJointedLimb(-shoulderOffset, -16, -16, -2, 4, -4, dims.limbW);
  } else if (act === 'fin_broke') {
    drawJointedLimb(-shoulderOffset, -16, -22, 0, -16, 12, dims.limbW);
  } else if (act === 'speaking') {
    // Expressive natural left-hand speaking gesture
    const gL = Math.sin(t * 6.8 + 1.2) * 5;
    drawJointedLimb(-shoulderOffset, -16, -shoulderOffset - 12, -5, -shoulderOffset - 18, -11 + gL, dims.limbW);
  } else if (act === 'fin_debt') {
    drawJointedLimb(-shoulderOffset, -16, -22, -26, -16, -44, dims.limbW);
  } else {
    drawStickLimb(-shoulderOffset, -16, -shoulderOffset - 9, 10, dims.limbW);
  }

  // --- MAIN TORSO ---
  drawTorso(0, -22, torsoTilt);

  // Business tie detail for financial deal stickman
  if (act === 'fin_deal' && !isOutlineOnly) {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(3, -8);
    ctx.lineTo(0, 2);
    ctx.lineTo(-3, -8);
    ctx.closePath();
    ctx.fill();
  }

  // --- FRONT ARM + ACTION PROPS (Primary or Simultaneous 2-in-1 Overlay Arm) ---
  const armAct: StickmanAction =
    overlayAct &&
    [
      'waving',
      'pointing',
      'presenting',
      'speaking',
      'talking',
      'reading',
      'carrying',
      'celebrating',
      'fin_counting',
      'fin_moneybag',
      'fin_paying',
      'fin_bills',
      'laughing',
    ].includes(overlayAct)
      ? overlayAct
      : act;

  if (armAct === 'reading') {
    drawJointedLimb(shoulderOffset, -16, 16, -2, 24, -6, dims.limbW);
    drawOpenBook(30, -10, -0.22);
  } else if (armAct === 'walking') {
    drawStickLimb(shoulderOffset, -16, shoulderOffset + walkSwing * 0.9, 6, dims.limbW);
  } else if (armAct === 'running') {
    drawJointedLimb(shoulderOffset, -16, 18 + runSwing * 0.4, -4, 14 + runSwing * 0.7, 6, dims.limbW);
  } else if (armAct === 'waving') {
    const wave = Math.sin(t * 10) * 12;
    drawJointedLimb(shoulderOffset, -16, 24, -22, 30 + wave * 0.4, -40 + wave * 0.2, dims.limbW);
  } else if (armAct === 'thinking') {
    drawJointedLimb(shoulderOffset, -16, 22, -10, 8, -26, dims.limbW);
    ctx.fillStyle = softFill === 'transparent' ? outlineCol : '#94A3B8';
    ctx.beginPath();
    ctx.arc(24, -56 + Math.sin(t * 4) * 2, 2.5, 0, Math.PI * 2);
    ctx.arc(31, -64 + Math.sin(t * 4) * 2, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (armAct === 'pointing' || armAct === 'presenting') {
    const reach = Math.sin(t * 5) * 4;
    drawStickLimb(shoulderOffset, -16, 36 + reach, -18, dims.limbW);
  } else if (armAct === 'speaking') {
    // Conversational open-hand speaking cadence
    const gR = Math.sin(t * 7.8) * 6;
    drawJointedLimb(shoulderOffset, -16, shoulderOffset + 13, -6, shoulderOffset + 20, -13 + gR, dims.limbW);
  } else if (armAct === 'talking') {
    const g = Math.sin(t * 9) * 8;
    drawJointedLimb(shoulderOffset, -16, 22, -6, 30, -14 + g, dims.limbW);
  } else if (armAct === 'celebrating' || armAct === 'jumping') {
    drawJointedLimb(shoulderOffset, -16, 22, -26, 26, -42, dims.limbW);
  } else if (act === 'ex_jumpingjacks') {
    const armY = 12 - jackOpen * 54;
    const armX = 18 + jackOpen * 8;
    drawJointedLimb(shoulderOffset, -16, armX, -14 - jackOpen * 16, 12 + jackOpen * 10, armY, dims.limbW);
  } else if (act === 'ex_yoga') {
    drawJointedLimb(shoulderOffset, -16, 16, -34, 3, -52, dims.limbW);
  } else if (act === 'ex_squats' || act === 'ex_lunges') {
    drawStickLimb(shoulderOffset, -16, 28, -16, dims.limbW);
  } else if (act === 'ex_dumbbells') {
    const curlR = (Math.cos(t * 5) + 1) * 0.5;
    const hx = 20;
    const hy = 8 - curlR * 24;
    drawJointedLimb(shoulderOffset, -16, 20, -2, hx, hy, dims.limbW);
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy);
    ctx.lineTo(hx + 6, hy);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(hx - 9, hy - 5, 4, 10, 1.5);
    ctx.roundRect(hx + 5, hy - 5, 4, 10, 1.5);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
  } else if (act === 'ex_barbell') {
    const lift = (Math.sin(t * 3.8) + 1) * 0.5 * 22;
    const barY = -26 - lift;
    drawJointedLimb(shoulderOffset, -16, 24, -18 - lift * 0.7, 22, barY, dims.limbW);
    // Heavy Barbell across both hands
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-40, barY);
    ctx.lineTo(40, barY);
    ctx.stroke();
    for (const px of [-38, -33, 33, 38]) {
      ctx.beginPath();
      ctx.roundRect(px - 2.5, barY - 10, 5, 20, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
    }
  } else if (act === 'ex_jumprope') {
    drawJointedLimb(shoulderOffset, -16, 20, -4, 26, 2, dims.limbW);
    // Spinning Jump Rope Arc
    const arcY = Math.cos(ropeSpin) * 52;
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#F59E0B';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-26, 2);
    ctx.quadraticCurveTo(0, arcY, 26, 2);
    ctx.stroke();
  } else if (act === 'ex_boxing') {
    const punch = Math.abs(Math.sin(t * 11)) * 18;
    const bagSwing = Math.sin(t * 11) * 0.14;
    // Hanging Heavy Punching Bag
    ctx.save();
    ctx.translate(36, -48);
    ctx.rotate(bagSwing);
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-11, 14, 22, 46, 8);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#DC2626', outlineCol);
    ctx.restore();
    // Boxing Glove Punch
    drawStickLimb(shoulderOffset, -16, 20 + punch, -16, dims.limbW);
    ctx.beginPath();
    ctx.arc(22 + punch, -16, 6.5, 0, Math.PI * 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
  } else if (act === 'strong') {
    drawJointedLimb(shoulderOffset, -16, 26, -12, 24, -30, dims.limbW);
  } else if (act === 'dancing') {
    const sw = Math.sin(t * 8) * 14;
    drawJointedLimb(shoulderOffset, -16, 22, -22 - sw, 30, -34 - sw, dims.limbW);
  } else if (act === 'fighting') {
    const punch = Math.abs(Math.sin(t * 12)) * 16;
    drawStickLimb(shoulderOffset, -16, 26 + punch, -16, dims.limbW);
  } else if (armAct === 'carrying') {
    drawJointedLimb(shoulderOffset, -16, 16, -2, 24, -4, dims.limbW);
    ctx.beginPath();
    ctx.roundRect(14, -22, 20, 18, 3);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#F59E0B', outlineCol);
  } else if (armAct === 'laughing') {
    const shake = Math.sin(t * 16) * 2;
    drawJointedLimb(shoulderOffset, -16, 18, -2, 8, 6 + shake, dims.limbW);
  } else if (armAct === 'sad') {
    drawStickLimb(shoulderOffset, -16, shoulderOffset + 5, 14, dims.limbW);

  // --- FINANCIAL PROPS & ACTIONS ---
  } else if (armAct === 'fin_saving') {
    // Dropping coin into cute Piggy Bank on table
    const dropT = (t * 1.4) % 1;
    drawJointedLimb(shoulderOffset, -16, 18, -10, 28, -22, dims.limbW);
    drawCoin(30, -18 + dropT * 18, 5);
    // Piggy Bank
    ctx.beginPath();
    ctx.ellipse(32, 16, 16, 12, 0, 0, Math.PI * 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#F472B6', outlineCol);
    ctx.beginPath();
    ctx.arc(46, 16, 4.5, 0, Math.PI * 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#F9A8D4', outlineCol);
    ctx.beginPath();
    ctx.roundRect(22, 26, 5, 8, 2);
    ctx.roundRect(36, 26, 5, 8, 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#EC4899', outlineCol);
  } else if (armAct === 'fin_counting') {
    // Holding stack of green bills & counting
    const flip = Math.sin(t * 10) * 3;
    drawJointedLimb(shoulderOffset, -16, 18, -2, 12, -4 + flip, dims.limbW);
    drawCashBill(10, -8, -0.2, 20, 11);
    drawCashBill(14, -12 + flip * 0.5, 0.15, 20, 11);
    drawCoin(-18, -26 + Math.sin(t * 4) * 3, 5);
  } else if (armAct === 'fin_thinking') {
    // Thinking about money ($ thought bubble)
    drawJointedLimb(shoulderOffset, -16, 22, -10, 8, -26, dims.limbW);
    ctx.fillStyle = isOutlineOnly ? outlineCol : '#CBD5E1';
    ctx.beginPath();
    ctx.arc(20, -48, 2.5, 0, Math.PI * 2);
    ctx.arc(26, -54, 4, 0, Math.PI * 2);
    ctx.fill();
    // Big Money Thought Cloud
    ctx.beginPath();
    ctx.ellipse(34, -66 + Math.sin(t * 3) * 2, 15, 11, 0, 0, Math.PI * 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#DCFCE7', outlineCol);
    ctx.fillStyle = isOutlineOnly ? outlineCol : '#16A34A';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 34, -65.5 + Math.sin(t * 3) * 2);
  } else if (armAct === 'fin_earning' || armAct === 'fin_rich') {
    drawJointedLimb(shoulderOffset, -16, 22, -26, 26, -42, dims.limbW);
    // Falling Cash Shower!
    for (let i = 0; i < 4; i++) {
      const fall = ((t * 26 + i * 24) % 86) - 48;
      const bx = -32 + i * 22 + Math.sin(t * 3 + i) * 5;
      drawCashBill(bx, fall, Math.sin(t * 4 + i) * 0.4, 15, 8.5);
    }
  } else if (armAct === 'fin_investing') {
    // Pointing at rising green chart board
    drawStickLimb(shoulderOffset, -16, 24, -18, dims.limbW);
    ctx.beginPath();
    ctx.roundRect(18, -38, 34, 28, 4);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#16A34A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(22, -16);
    ctx.lineTo(30, -23);
    ctx.lineTo(36, -19);
    ctx.lineTo(47, -33 - Math.sin(t * 4) * 2);
    ctx.stroke();
  } else if (armAct === 'fin_paying') {
    // Handing out crisp cash bill + card
    const extend = Math.sin(t * 4) * 3;
    drawStickLimb(shoulderOffset, -16, 30 + extend, -10, dims.limbW);
    drawCashBill(36 + extend, -12, -0.1, 18, 10);
  } else if (armAct === 'fin_moneybag') {
    // Carrying big bulging $ Money Bag over shoulder
    drawJointedLimb(shoulderOffset, -16, 20, -14, 18, -26, dims.limbW);
    ctx.save();
    ctx.translate(28, -28 + Math.sin(t * 5) * 1.5);
    ctx.beginPath();
    ctx.ellipse(0, 6, 15, 17, 0, 0, Math.PI * 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#D97706', outlineCol);
    ctx.fillStyle = isOutlineOnly ? outlineCol : '#FEF08A';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 7);
    ctx.restore();
  } else if (armAct === 'fin_broke') {
    // Empty pockets turned out + floating tiny fly
    drawJointedLimb(shoulderOffset, -16, 22, 0, 16, 12, dims.limbW);
    ctx.beginPath();
    ctx.ellipse(-18, 15, 6, 4, -0.4, 0, Math.PI * 2);
    ctx.ellipse(18, 15, 6, 4, 0.4, 0, Math.PI * 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
  } else if (armAct === 'fin_budgeting') {
    // Holding calculator + coin stack
    drawJointedLimb(shoulderOffset, -16, 18, -6, 24, -10, dims.limbW);
    ctx.beginPath();
    ctx.roundRect(20, -24, 16, 22, 3);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
    ctx.fillStyle = isOutlineOnly ? outlineCol : '#86EFAC';
    ctx.fillRect(23, -21, 10, 5);
    drawCoin(-24, 42, 5.5);
    drawCoin(-24, 34, 5.5);
    drawCoin(-24, 26, 5.5);
  } else if (armAct === 'fin_vault') {
    // Standing next to secure safe vault
    drawStickLimb(shoulderOffset, -16, 24, -8, dims.limbW);
    ctx.beginPath();
    ctx.roundRect(18, -14, 30, 34, 4);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#475569', outlineCol);
    ctx.beginPath();
    ctx.arc(33, 3, 8, 0, Math.PI * 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
  } else if (armAct === 'fin_deal') {
    // Carrying executive briefcase + green upward profit arrow
    drawStickLimb(shoulderOffset, -16, 22, 4, dims.limbW);
    ctx.beginPath();
    ctx.roundRect(16, 4, 22, 16, 3);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#78350F', outlineCol);
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#22C55E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(26, -16);
    ctx.lineTo(38, -32);
    ctx.lineTo(38, -23);
    ctx.moveTo(38, -32);
    ctx.lineTo(29, -32);
    ctx.stroke();
  } else if (armAct === 'fin_bills') {
    // Long shocking expense bill receipt
    drawStickLimb(shoulderOffset, -16, 24, -10, dims.limbW);
    ctx.beginPath();
    ctx.roundRect(22, -26, 18, 34, 2);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
    ctx.fillStyle = isOutlineOnly ? outlineCol : '#EF4444';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('BILL', 24, -14);
    ctx.fillText('$$$', 24, -2);
  } else if (armAct === 'fin_debt') {
    // Heavy DEBT weight block held overhead/shoulders (keeps face clear for expressions)
    drawJointedLimb(shoulderOffset, -16, 22, -26, 16, -46, dims.limbW);
    ctx.beginPath();
    ctx.roundRect(-22, -66, 44, 18, 4);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#DC2626', outlineCol);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DEBT $', 0, -54);
  } else if (armAct === 'fin_goal') {
    // Holding golden trophy atop coin steps
    drawJointedLimb(shoulderOffset, -16, 22, -22, 26, -32, dims.limbW);
    ctx.beginPath();
    ctx.roundRect(21, -44, 12, 12, 3);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
  } else if (bodyType === 'old' && (act === 'standing' || act === 'walking')) {
    // Classic wooden walking cane for Old Age body type when standing/walking
    const caneSway = act === 'walking' ? Math.sin(t * 7) * 4 : 0;
    const handX = shoulderOffset + 12 + caneSway;
    const handY = 6;
    drawJointedLimb(shoulderOffset, -16, shoulderOffset + 8, -4, handX, handY, dims.limbW);
    ctx.save();
    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#78350F';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(handX + 2.5, handY + 1, 4.2, Math.PI, 0);
    ctx.moveTo(handX + 6.7, handY + 1);
    ctx.lineTo(handX + 8.5, 50);
    ctx.stroke();
    ctx.restore();
  } else {
    drawStickLimb(shoulderOffset, -16, shoulderOffset + 9, 10, dims.limbW);
  }

  // --- UNIFIED HEAD & FACE ---
  const elderHeadX = bodyType === 'old' ? 5 : 0;
  const childHeadYOffset = bodyType === 'child' ? 4 : bodyType === 'old' ? 2 : 0;
  const headX =
    (act === 'sad' || act === 'fin_broke' || act === 'fin_debt'
      ? 6
      : act === 'running'
        ? 6
        : 0) + elderHeadX;
  const headY =
    (act === 'sad' || act === 'fin_broke'
      ? -34
      : act === 'fin_debt'
        ? -28
        : -39) + childHeadYOffset;
  const speakHeadCadence = isSpeakingMouthActive
    ? Math.sin(t * 6.5) * 0.055
    : 0;
  const headTilt =
    (act === 'sad' || act === 'fin_broke'
      ? 0.2
      : act === 'reading'
        ? 0.14 + Math.sin(t * 3) * 0.03
        : act === 'thinking' || act === 'fin_thinking'
          ? -0.1
          : torsoTilt * 0.4) + speakHeadCadence;
  drawUnifiedStickmanHead(headX, headY, headTilt, false);
  drawComboOverlayDecor(headX, headY);

  ctx.restore();
  ctx.restore();
  return true;
}
