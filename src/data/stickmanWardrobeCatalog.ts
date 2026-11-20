import {
  StickmanBodyType,
  StickmanClothStyle,
  StickmanEyeStyle,
  StickmanHairStyle,
  StickmanLipStyle,
  StickmanShoeStyle,
  StickmanVarietyGroup,
  StickmanWardrobe,
} from '../types/studio';

export interface WardrobeOptionMeta<T extends string> {
  id: T;
  group: StickmanVarietyGroup;
  emoji: string;
  label: string;
  urdu: string;
  defaultColor: string;
  defaultSecondaryColor?: string;
}

export const STICKMAN_HAIR_OPTIONS: WardrobeOptionMeta<StickmanHairStyle>[] = [
  { id: 'none', group: 'none', emoji: '🥚', label: 'No Hair (Classic)', urdu: 'بغیر بال (سادہ)', defaultColor: '#1E293B' },
  // Gents Varieties
  { id: 'gents-short', group: 'gents', emoji: '👨', label: 'Gents Neat Side', urdu: 'مردانہ سادہ بال', defaultColor: '#1E293B' },
  { id: 'gents-spiky', group: 'gents', emoji: '⚡', label: 'Gents Spiky', urdu: 'مردانہ اسپائیکی', defaultColor: '#0F172A' },
  { id: 'gents-pompadour', group: 'gents', emoji: '💈', label: 'Gents Quiff', urdu: 'مردانہ پومپاڈور', defaultColor: '#451A03' },
  { id: 'gents-curly', group: 'gents', emoji: '🌀', label: 'Gents Curly', urdu: 'مردانہ گھنگھریالے', defaultColor: '#27272A' },
  { id: 'gents-cap', group: 'gents', emoji: '🧢', label: 'Gents Sports Cap', urdu: 'مردانہ کیپ', defaultColor: '#2563EB' },
  { id: 'gents-beard', group: 'gents', emoji: '🧔', label: 'Gents Hair + Beard', urdu: 'بال اور داڑھی', defaultColor: '#1E293B' },
  // Ladies Varieties
  { id: 'ladies-long', group: 'ladies', emoji: '👩', label: 'Ladies Long Wave', urdu: 'لیڈیز لمبے بال', defaultColor: '#3F2305' },
  { id: 'ladies-ponytail', group: 'ladies', emoji: '🎀', label: 'Ladies Ponytail', urdu: 'لیڈیز پونی ٹیل', defaultColor: '#1E293B' },
  { id: 'ladies-bob', group: 'ladies', emoji: '💇‍♀️', label: 'Ladies Bob Cut', urdu: 'لیڈیز بوب کٹ', defaultColor: '#7C2D12' },
  { id: 'ladies-bun', group: 'ladies', emoji: '🩰', label: 'Ladies Top Bun', urdu: 'لیڈیز جوڑا', defaultColor: '#18181B' },
  { id: 'ladies-braids', group: 'ladies', emoji: '🌸', label: 'Ladies Twin Braids', urdu: 'لیڈیز دو چٹیاں', defaultColor: '#451A03' },
  { id: 'ladies-hijab', group: 'ladies', emoji: '🧕', label: 'Ladies Hijab / Scarf', urdu: 'لیڈیز حجاب / دوپٹہ', defaultColor: '#EC4899' },
  // Child Varieties
  { id: 'child-boy-messy', group: 'child', emoji: '👦', label: 'Boy Cute Crop', urdu: 'لڑکے کے کیوٹ بال', defaultColor: '#451A03' },
  { id: 'child-boy-cap', group: 'child', emoji: '🧢', label: 'Kid Color Cap', urdu: 'بچوں کی رنگین کیپ', defaultColor: '#F59E0B' },
  { id: 'child-girl-pigtails', group: 'child', emoji: '👧', label: 'Girl Pigtails + Bows', urdu: 'بچی کی دو پونیاں', defaultColor: '#78350F' },
  { id: 'child-girl-headband', group: 'child', emoji: '👑', label: 'Girl Headband', urdu: 'بچی کا ہیڈ بینڈ', defaultColor: '#92400E' },
  { id: 'child-curl', group: 'child', emoji: '👶', label: 'Baby Curl Lock', urdu: 'ننھے بچے کی لٹ', defaultColor: '#3F2305' },
];

export const STICKMAN_CLOTH_OPTIONS: WardrobeOptionMeta<StickmanClothStyle>[] = [
  { id: 'none', group: 'none', emoji: '🤍', label: 'No Clothes (Classic)', urdu: 'بغیر کپڑوں (سادہ)', defaultColor: '#2563EB', defaultSecondaryColor: '#1E293B' },
  // Gents Varieties
  { id: 'gents-tshirt', group: 'gents', emoji: '👕', label: 'Gents Tee & Jeans', urdu: 'مردانہ ٹی شرٹ جینز', defaultColor: '#2563EB', defaultSecondaryColor: '#1D4ED8' },
  { id: 'gents-suit', group: 'gents', emoji: '🤵', label: 'Gents Suit & Tie', urdu: 'مردانہ سوٹ اور ٹائی', defaultColor: '#1E293B', defaultSecondaryColor: '#0F172A' },
  { id: 'gents-kurta', group: 'gents', emoji: '🕌', label: 'Gents Kurta Shalwar', urdu: 'مردانہ شلوار قمیض', defaultColor: '#F1F5F9', defaultSecondaryColor: '#E2E8F0' },
  { id: 'gents-hoodie', group: 'gents', emoji: '🧥', label: 'Gents Hoodie', urdu: 'مردانہ ہوڈی ٹراؤزر', defaultColor: '#10B981', defaultSecondaryColor: '#334155' },
  { id: 'gents-gym', group: 'gents', emoji: '🏋️', label: 'Gents Gym Tank', urdu: 'مردانہ جم ٹینک شارٹس', defaultColor: '#EF4444', defaultSecondaryColor: '#0F172A' },
  { id: 'gents-jacket', group: 'gents', emoji: '🦺', label: 'Gents Jacket', urdu: 'مردانہ جیکٹ اسٹائل', defaultColor: '#78350F', defaultSecondaryColor: '#1E3A8A' },
  // Ladies Varieties
  { id: 'ladies-dress', group: 'ladies', emoji: '👗', label: 'Ladies Midi Dress', urdu: 'لیڈیز فراک / ڈریس', defaultColor: '#EC4899', defaultSecondaryColor: '#BE185D' },
  { id: 'ladies-gown', group: 'ladies', emoji: '💃', label: 'Ladies Long Gown', urdu: 'لیڈیز لانگ گاؤن', defaultColor: '#8B5CF6', defaultSecondaryColor: '#6D28D9' },
  { id: 'ladies-kurti', group: 'ladies', emoji: '🧣', label: 'Ladies Kurti + Dupatta', urdu: 'لیڈیز کرتی و دوپٹہ', defaultColor: '#14B8A6', defaultSecondaryColor: '#F43F5E' },
  { id: 'ladies-abaya', group: 'ladies', emoji: '👘', label: 'Ladies Abaya / Coat', urdu: 'لیڈیز عبایا / کوٹ', defaultColor: '#312E81', defaultSecondaryColor: '#1E1B4B' },
  { id: 'ladies-blazer', group: 'ladies', emoji: '👩‍💼', label: 'Ladies Office Blazer', urdu: 'لیڈیز بلیزر سوٹ', defaultColor: '#0284C7', defaultSecondaryColor: '#1E293B' },
  { id: 'ladies-top-skirt', group: 'ladies', emoji: '👚', label: 'Ladies Top & Skirt', urdu: 'لیڈیز ٹاپ اور اسکرٹ', defaultColor: '#F472B6', defaultSecondaryColor: '#334155' },
  // Child Varieties
  { id: 'child-overalls', group: 'child', emoji: '👖', label: 'Child Overalls', urdu: 'بچوں کا ڈنگری سوٹ', defaultColor: '#2563EB', defaultSecondaryColor: '#FACC15' },
  { id: 'child-frock', group: 'child', emoji: '🎀', label: 'Girl Party Frock', urdu: 'بچی کا پارٹی فراک', defaultColor: '#F472B6', defaultSecondaryColor: '#FBBF24' },
  { id: 'child-school', group: 'child', emoji: '🎒', label: 'Child School Uniform', urdu: 'اسکول یونیفارم', defaultColor: '#E2E8F0', defaultSecondaryColor: '#1E3A8A' },
  { id: 'child-romper', group: 'child', emoji: '🍼', label: 'Baby Romper', urdu: 'ننھے بچے کا رومپر', defaultColor: '#38BDF8', defaultSecondaryColor: '#FDE047' },
  { id: 'child-superhero', group: 'child', emoji: '🦸', label: 'Kid Superhero + Cape', urdu: 'بچوں کا سپر ہیرو سوٹ', defaultColor: '#DC2626', defaultSecondaryColor: '#2563EB' },
];

export const STICKMAN_SHOE_OPTIONS: WardrobeOptionMeta<StickmanShoeStyle>[] = [
  { id: 'none', group: 'none', emoji: '🦶', label: 'No Shoes (Classic)', urdu: 'بغیر جوتے (سادہ)', defaultColor: '#0F172A' },
  // Gents Varieties
  { id: 'gents-sneakers', group: 'gents', emoji: '👟', label: 'Gents Sneakers', urdu: 'مردانہ جوگرز / اسنیکرز', defaultColor: '#2563EB' },
  { id: 'gents-formal', group: 'gents', emoji: '👞', label: 'Gents Dress Oxford', urdu: 'مردانہ فارمل شوز', defaultColor: '#1E293B' },
  { id: 'gents-boots', group: 'gents', emoji: '🥾', label: 'Gents Leather Boots', urdu: 'مردانہ لیدر بوٹس', defaultColor: '#78350F' },
  { id: 'gents-loafers', group: 'gents', emoji: '🥿', label: 'Gents Loafers / Chappal', urdu: 'مردانہ لوفرز / پشاوری', defaultColor: '#92400E' },
  // Ladies Varieties
  { id: 'ladies-heels', group: 'ladies', emoji: '👠', label: 'Ladies High Heels', urdu: 'لیڈیز ہائی ہیلز', defaultColor: '#E11D48' },
  { id: 'ladies-flats', group: 'ladies', emoji: '🩰', label: 'Ladies Ballet Flats', urdu: 'لیڈیز پمپس / فلیٹس', defaultColor: '#EC4899' },
  { id: 'ladies-sandals', group: 'ladies', emoji: '👡', label: 'Ladies Sandals', urdu: 'لیڈیز سینڈل', defaultColor: '#D97706' },
  { id: 'ladies-wedge-boots', group: 'ladies', emoji: '👢', label: 'Ladies Fashion Boots', urdu: 'لیڈیز فیشن بوٹس', defaultColor: '#6D28D9' },
  // Child Varieties
  { id: 'child-velcro', group: 'child', emoji: '👟', label: 'Child Velcro Trainers', urdu: 'بچوں کے ویلکرو شوز', defaultColor: '#10B981' },
  { id: 'child-maryjane', group: 'child', emoji: '🎀', label: 'Girl Bow Mary Janes', urdu: 'بچی کے بَو شوز', defaultColor: '#F43F5E' },
  { id: 'child-rainboots', group: 'child', emoji: '☔', label: 'Child Rain Boots', urdu: 'بچوں کے رین بوٹس', defaultColor: '#FACC15' },
  { id: 'child-lightup', group: 'child', emoji: '✨', label: 'Kid Light-Up Shoes', urdu: 'بچوں کے لائٹ شوز', defaultColor: '#06B6D4' },
];

export const WARDROBE_QUICK_LOOKS: {
  id: string;
  group: StickmanVarietyGroup;
  emoji: string;
  label: string;
  urdu: string;
  wardrobe: StickmanWardrobe;
}[] = [
  {
    id: 'classic',
    group: 'none',
    emoji: '🤍',
    label: 'Classic Bare',
    urdu: 'سادہ اسٹک مین',
    wardrobe: {
      hairStyle: 'none',
      clothStyle: 'none',
      shoeStyle: 'none',
    },
  },
  {
    id: 'gents-exec',
    group: 'gents',
    emoji: '🤵',
    label: 'Gents Boss',
    urdu: 'مردانہ سوٹ',
    wardrobe: {
      hairStyle: 'gents-pompadour',
      hairColor: '#1E293B',
      clothStyle: 'gents-suit',
      clothColor: '#1E293B',
      clothSecondaryColor: '#0F172A',
      shoeStyle: 'gents-formal',
      shoeColor: '#0F172A',
    },
  },
  {
    id: 'gents-desi',
    group: 'gents',
    emoji: '🕌',
    label: 'Gents Kurta',
    urdu: 'شلوار قمیض',
    wardrobe: {
      hairStyle: 'gents-beard',
      hairColor: '#1E293B',
      clothStyle: 'gents-kurta',
      clothColor: '#F1F5F9',
      clothSecondaryColor: '#CBD5E1',
      shoeStyle: 'gents-loafers',
      shoeColor: '#78350F',
    },
  },
  {
    id: 'ladies-glam',
    group: 'ladies',
    emoji: '👗',
    label: 'Ladies Dress',
    urdu: 'لیڈیز ڈریس',
    wardrobe: {
      hairStyle: 'ladies-long',
      hairColor: '#451A03',
      clothStyle: 'ladies-dress',
      clothColor: '#EC4899',
      clothSecondaryColor: '#BE185D',
      shoeStyle: 'ladies-heels',
      shoeColor: '#E11D48',
    },
  },
  {
    id: 'ladies-hijab',
    group: 'ladies',
    emoji: '🧕',
    label: 'Ladies Hijab',
    urdu: 'حجاب و کرتی',
    wardrobe: {
      hairStyle: 'ladies-hijab',
      hairColor: '#EC4899',
      clothStyle: 'ladies-kurti',
      clothColor: '#14B8A6',
      clothSecondaryColor: '#EC4899',
      shoeStyle: 'ladies-flats',
      shoeColor: '#BE185D',
    },
  },
  {
    id: 'child-boy',
    group: 'child',
    emoji: '👦',
    label: 'Child Boy',
    urdu: 'لڑکا (بچہ)',
    wardrobe: {
      hairStyle: 'child-boy-cap',
      hairColor: '#F59E0B',
      clothStyle: 'child-overalls',
      clothColor: '#2563EB',
      clothSecondaryColor: '#FACC15',
      shoeStyle: 'child-lightup',
      shoeColor: '#06B6D4',
    },
  },
  {
    id: 'child-girl',
    group: 'child',
    emoji: '👧',
    label: 'Child Girl',
    urdu: 'بچی (فراک)',
    wardrobe: {
      hairStyle: 'child-girl-pigtails',
      hairColor: '#78350F',
      clothStyle: 'child-frock',
      clothColor: '#F472B6',
      clothSecondaryColor: '#FBBF24',
      shoeStyle: 'child-maryjane',
      shoeColor: '#F43F5E',
    },
  },
];

export const HAIR_COLOR_PRESETS = [
  '#0F172A',
  '#3F2305',
  '#78350F',
  '#D97706',
  '#FACC15',
  '#DC2626',
  '#EC4899',
  '#38BDF8',
  '#CBD5E1',
  '#FFFFFF',
];

export const CLOTH_COLOR_PRESETS = [
  '#2563EB',
  '#1E293B',
  '#DC2626',
  '#10B981',
  '#EC4899',
  '#8B5CF6',
  '#F59E0B',
  '#14B8A6',
  '#F1F5F9',
  '#78350F',
];

export const SHOE_COLOR_PRESETS = [
  '#0F172A',
  '#78350F',
  '#FFFFFF',
  '#2563EB',
  '#E11D48',
  '#EC4899',
  '#10B981',
  '#FACC15',
  '#6D28D9',
  '#06B6D4',
];

export interface BodyFeatureMeta<T extends string> {
  id: T;
  emoji: string;
  label: string;
  urdu: string;
  defaultColor?: string;
}

export const STICKMAN_BODY_TYPE_OPTIONS: BodyFeatureMeta<StickmanBodyType>[] = [
  { id: 'default', emoji: '🧍', label: 'Standard', urdu: 'نارمل باڈی' },
  { id: 'thin', emoji: '🪶', label: 'Thin / Slim', urdu: 'تھن (پتلی باڈی)' },
  { id: 'bodybuilder', emoji: '💪', label: 'Bodybuilder', urdu: 'باڈی بلڈر' },
  { id: 'fatty', emoji: '🟠', label: 'Chubby / Fatty', urdu: 'فیٹی (موٹی باڈی)' },
  { id: 'girl', emoji: '💃', label: 'Girl Shape', urdu: 'گرلز شیپ باڈی' },
  { id: 'old', emoji: '👴', label: 'Old Age', urdu: 'اولڈ ایج (بزرگ)' },
  { id: 'child', emoji: '🧒', label: 'Child Body', urdu: 'چائلڈ (بچے کی باڈی)' },
];

export const STICKMAN_EYE_OPTIONS: BodyFeatureMeta<StickmanEyeStyle>[] = [
  { id: 'default', emoji: '👀', label: 'Classic', urdu: 'کلاسک آنکھیں', defaultColor: '#0F172A' },
  { id: 'round', emoji: '👁️', label: 'Big Round', urdu: 'بڑی گول آنکھیں', defaultColor: '#2563EB' },
  { id: 'almond', emoji: '🧿', label: 'Almond Natural', urdu: 'بادامی آنکھیں', defaultColor: '#451A03' },
  { id: 'lashes', emoji: '✨', label: 'Long Lashes', urdu: 'لمبی پلکیں (گرلز)', defaultColor: '#1E293B' },
  { id: 'sharp', emoji: '🦅', label: 'Sharp Intense', urdu: 'تیز آنکھیں', defaultColor: '#0F766E' },
  { id: 'sleepy', emoji: '😌', label: 'Half-Lidded', urdu: 'نیم بند آنکھیں', defaultColor: '#334155' },
  { id: 'anime', emoji: '🌟', label: 'Bright Sparkle', urdu: 'چمکدار آنکھیں', defaultColor: '#0284C7' },
  { id: 'elder', emoji: '🧓', label: 'Old Age Wise', urdu: 'بزرگ آنکھیں', defaultColor: '#475569' },
  { id: 'glasses', emoji: '👓', label: 'Round Glasses', urdu: 'چشمے والی آنکھیں', defaultColor: '#1E293B' },
  { id: 'sunglasses', emoji: '🕶️', label: 'Sunglasses', urdu: 'سن گلاسز', defaultColor: '#0F172A' },
];

export const STICKMAN_LIP_OPTIONS: BodyFeatureMeta<StickmanLipStyle>[] = [
  { id: 'default', emoji: '🙂', label: 'Classic Line', urdu: 'سادہ ہونٹ', defaultColor: '#0F172A' },
  { id: 'natural', emoji: '👄', label: 'Natural Lips', urdu: 'نیچرل لپس', defaultColor: '#D9776C' },
  { id: 'full', emoji: '💋', label: 'Full Plump', urdu: 'بھرے ہوئے ہونٹ', defaultColor: '#C9646A' },
  { id: 'lipstick', emoji: '💄', label: 'Red Lipstick', urdu: 'ریڈ لپ اسٹک', defaultColor: '#E11D48' },
  { id: 'soft-pink', emoji: '🌸', label: 'Soft Pink', urdu: 'گلابی ہونٹ', defaultColor: '#F472B6' },
  { id: 'thin', emoji: '➖', label: 'Thin Subtle', urdu: 'باریک ہونٹ', defaultColor: '#B4534B' },
  { id: 'bold', emoji: '🗣️', label: 'Bold Expressive', urdu: 'بولڈ ہونٹ', defaultColor: '#BE123C' },
  { id: 'cute', emoji: '🎀', label: 'Small Cute', urdu: 'کیوٹ چھوٹے ہونٹ', defaultColor: '#FB7185' },
  { id: 'mustache', emoji: '🥸', label: 'Mustache + Lips', urdu: 'مونچھ اور ہونٹ', defaultColor: '#1E293B' },
  { id: 'beard-lips', emoji: '🧔', label: 'Beard + Lips', urdu: 'داڑھی اور ہونٹ', defaultColor: '#1E293B' },
];

export const EYE_COLOR_PRESETS = [
  '#0F172A',
  '#451A03',
  '#2563EB',
  '#0284C7',
  '#15803D',
  '#0F766E',
  '#9333EA',
  '#B45309',
  '#475569',
];

export const LIP_COLOR_PRESETS = [
  '#D9776C',
  '#E11D48',
  '#DC2626',
  '#F472B6',
  '#EC4899',
  '#9F1239',
  '#B4534B',
  '#7C2D12',
  '#1E293B',
];
