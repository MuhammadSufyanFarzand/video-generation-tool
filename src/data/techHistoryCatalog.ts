import { MotionObjectDefinition, MotionPreset } from '../types/studio';

export const TECH_HISTORY_SUBGROUPS: {
  id: string;
  label: string;
  count: number;
}[] = [
  { id: 'all_tech', label: 'All (242)', count: 242 },
  { id: 'th_characters', label: '1. Characters (26)', count: 26 },
  { id: 'th_locations', label: '2. Locations (24)', count: 24 },
  { id: 'th_hardware', label: '3. Hardware (26)', count: 26 },
  { id: 'th_products', label: '4. Products (14)', count: 14 },
  { id: 'th_props', label: '5. Props (30)', count: 30 },
  { id: 'th_software', label: '6. Software (15)', count: 15 },
  { id: 'th_finance', label: '7. Finance (20)', count: 20 },
  { id: 'th_logos', label: '8. Logos (14)', count: 14 },
  { id: 'th_media', label: '9. Media (13)', count: 13 },
  { id: 'th_timelines', label: '10. Timelines (20)', count: 20 },
  { id: 'th_concepts', label: '11. Concepts (20)', count: 20 },
  { id: 'th_backgrounds', label: '12. Backgrounds (20)', count: 20 },
];

type TechEntry = [
  id: string,
  name: string,
  urduName: string,
  accent: string,
  preset?: MotionPreset
];

function buildSubgroup(
  subgroup: string,
  entries: TechEntry[],
  defaultScale = 1.15
): MotionObjectDefinition[] {
  return entries.map(([id, name, urduName, accent, preset = 'stationary']) => ({
    id,
    name,
    urduName,
    category: 'tech_history_pack',
    poseSubgroup: subgroup,
    motionDescription: `${name} (${urduName}) — Interactive animated 2D vector asset`,
    defaultStrokeColor: '#F8FAFC',
    defaultAccentColor: accent,
    defaultMotionPreset: preset,
    defaultScale,
    defaultDuration: 4.0,
  }));
}

// 1. Characters / Human Elements (26)
const CHARACTERS_ENTRIES: TechEntry[] = [
  ['th-steve-16', 'Steve Jobs (Young – 16 Years Old)', 'اسٹیو جابز (نوجوان - 16 سال)', '#3B82F6'],
  ['th-steve-1976', 'Steve Jobs (1976 – Young Adult)', 'اسٹیو جابز (1976 گیراج دور)', '#F59E0B'],
  ['th-steve-1984', 'Steve Jobs (1984 – Macintosh Era)', 'اسٹیو جابز (1984 میکنتاش دور)', '#1E293B'],
  ['th-steve-1997', 'Steve Jobs (1997 – Comeback)', 'اسٹیو جابز (1997 واپسی)', '#0F172A'],
  ['th-steve-2007', 'Steve Jobs (2007 – iPhone Launch)', 'اسٹیو جابز (2007 آئی فون لانچ)', '#0F172A'],
  ['th-steve-older', 'Steve Jobs (Older Version)', 'اسٹیو جابز (سینیئر دور)', '#475569'],
  ['th-wozniak', 'Steve Wozniak', 'اسٹیو ووزنیاک', '#D97706'],
  ['th-ronald-wayne', 'Ronald Wayne', 'رونالڈ وین', '#64748B'],
  ['th-mike-markkula', 'Mike Markkula', 'مائیک مارکولا (انویسٹر)', '#0284C7'],
  ['th-paul-terrell', 'Paul Terrell', 'پال ٹیرل (کمپیوٹر اسٹور)', '#059669'],
  ['th-john-sculley', 'John Sculley', 'جان اسکلے', '#2563EB'],
  ['th-tim-cook', 'Tim Cook', 'ٹم کک (سی ای او)', '#334155'],
  ['th-john-ternus', 'John Ternus', 'جان ٹرنس (ہارڈویئر سربراہ)', '#475569'],
  ['th-apple-engineers', 'Apple Engineers', 'ایپل انجینئرز ٹیم', '#38BDF8'],
  ['th-computer-engineers', 'Computer Engineers', 'کمپیوٹر انجینئرز', '#10B981'],
  ['th-business-investors', 'Business Investors', 'کاروباری سرمایہ کار', '#22C55E'],
  ['th-factory-workers', 'Factory Workers', 'فیکٹری ورکرز', '#F97316'],
  ['th-office-employees', 'Office Employees', 'آفس ملازمین', '#6366F1'],
  ['th-students', 'Students', 'طلباء (Students)', '#EC4899'],
  ['th-families', 'Families', 'خاندان / فیملی', '#F59E0B'],
  ['th-business-owners', 'Business Owners', 'کاروباری مالکان', '#0EA5E9'],
  ['th-customers', 'Customers', 'صارفین / کسٹمرز', '#14B8A6'],
  ['th-crowd-audience', 'Crowd / Audience', 'ہجوم / حاضرین', '#60A5FA'],
  ['th-woman-hammer-1984', 'Woman with Hammer (1984 Commercial)', 'ہتھوڑے والی خاتون (1984 اشتہار)', '#EF4444'],
  ['th-office-workers-1984', 'Office Workers (1984 Commercial)', '1984 اشتہار کے ورکرز', '#64748B'],
  ['th-jobs-woz-together', 'Young Steve Jobs & Wozniak Together', 'نوجوان اسٹیو جابز اور ووزنیاک ساتھ', '#F59E0B'],
];

// 2. Locations / Environments (24)
const LOCATIONS_ENTRIES: TechEntry[] = [
  ['th-loc-1970s-garage', '1970s American Garage', '1970 کی دہائی کا امریکی گیراج', '#D97706'],
  ['th-loc-jobs-garage', "Steve Jobs' Garage", 'اسٹیو جابز کا گیراج (ایپل آغاز)', '#F59E0B'],
  ['th-loc-silicon-valley', 'Silicon Valley', 'سلیکون ویلی', '#0EA5E9'],
  ['th-loc-1970s-street', '1970s America Street', '1970 کی امریکی سڑک', '#F97316'],
  ['th-loc-apple-orchard', 'Apple Orchard', 'سیب کا باغ (Apple Orchard)', '#22C55E'],
  ['th-loc-computer-store', 'Computer Store', 'کمپیوٹر اسٹور (Byte Shop)', '#3B82F6'],
  ['th-loc-electronics-workshop', 'Electronics Workshop', 'الیکٹرانکس ورکشاپ', '#10B981'],
  ['th-loc-small-office', 'Small Office', 'چھوٹا دفتر', '#64748B'],
  ['th-loc-apple-hq', 'Apple Headquarters', 'ایپل ہیڈکوارٹر', '#38BDF8'],
  ['th-loc-apple-factory', 'Apple Factory', 'ایپل فیکٹری', '#F97316'],
  ['th-loc-investor-room', 'Investor Meeting Room', 'سرمایہ کار میٹنگ روم', '#22C55E'],
  ['th-loc-boardroom', 'Boardroom', 'بورڈ روم (Boardroom)', '#475569'],
  ['th-loc-empty-office', "Steve Jobs' Empty Office", 'اسٹیو جابز کا خالی دفتر', '#94A3B8'],
  ['th-loc-next-office', 'NeXT Office', 'نیکسٹ (NeXT) آفس', '#1E293B'],
  ['th-loc-pixar-studio', 'Pixar Studio', 'پکسر اسٹوڈیو (Pixar)', '#3B82F6'],
  ['th-loc-computer-lab', 'Computer Laboratory', 'کمپیوٹر لیبارٹری', '#06B6D4'],
  ['th-loc-business-office', 'Business Office', 'کاروباری دفتر', '#6366F1'],
  ['th-loc-wall-street', 'Wall Street', 'وال اسٹریٹ اسٹاک ایکسچینج', '#16A34A'],
  ['th-loc-san-francisco', 'San Francisco', 'سان فرانسسکو شہر', '#EF4444'],
  ['th-loc-launch-stage', 'Product Launch Stage', 'پراڈکٹ لانچ اسٹیج', '#38BDF8'],
  ['th-loc-1984-env', '1984 Commercial Environment', '1984 اشتہار کا ماحول', '#475569'],
  ['th-loc-apple-park', 'Apple Park', 'ایپل پارک (Spaceship)', '#38BDF8'],
  ['th-loc-modern-apple-hq', 'Modern Apple Headquarters', 'جدید ایپل ہیڈکوارٹر', '#E2E8F0'],
  ['th-loc-exhibition-hall', 'Computer Exhibition Hall', 'کمپیوٹر نمائش ہال', '#A855F7'],
];

// 3. Computers / Hardware (26)
const HARDWARE_ENTRIES: TechEntry[] = [
  ['th-hw-mainframe', 'Room-Sized Mainframe Computer', 'کمرے جتنا مین فریم کمپیوٹر', '#475569'],
  ['th-hw-vintage-desktop', 'Vintage Desktop Computer', 'پرانا ڈیسک ٹاپ کمپیوٹر', '#D6D3D1'],
  ['th-hw-vintage-monitor', 'Vintage Computer Monitor', 'پرانا کمپیوٹر مانیٹر', '#A8A29E'],
  ['th-hw-keyboard', 'Computer Keyboard', 'کمپیوٹر کی بورڈ', '#94A3B8'],
  ['th-hw-mouse', 'Computer Mouse', 'کمپیوٹر ماؤس', '#CBD5E1'],
  ['th-hw-circuit-board', 'Circuit Board', 'سرکٹ بورڈ (PCB)', '#16A34A'],
  ['th-hw-components', 'Electronic Components', 'الیکٹرانک پرزہ جات', '#F59E0B'],
  ['th-hw-microchips', 'Microchips', 'مائیکرو چپس', '#3B82F6'],
  ['th-hw-transistors', 'Transistors', 'ٹرانزسٹرز', '#64748B'],
  ['th-hw-processor', 'Computer Processor', 'کمپیوٹر پروسیسر (CPU)', '#FACC15'],
  ['th-hw-apple-1', 'Apple I', 'ایپل ون کمپیوٹر (Apple I)', '#92400E'],
  ['th-hw-apple-2', 'Apple II', 'ایپل ٹو کمپیوٹر (Apple II)', '#E7E5E4'],
  ['th-hw-apple-lisa', 'Apple Lisa', 'ایپل لیزا (Lisa)', '#D6D3D1'],
  ['th-hw-mac-128k', 'Macintosh 128K', 'میکنتاش 128K', '#E5E5E5'],
  ['th-hw-next-computer', 'NeXT Computer', 'نیکسٹ کمپیوٹر (NeXT Cube)', '#1E293B'],
  ['th-hw-imac-g3', 'iMac G3', 'آئی میک G3 (نیلا شفاف)', '#06B6D4'],
  ['th-hw-modern-imac', 'Modern iMac', 'جدید آئی میک (iMac)', '#38BDF8'],
  ['th-hw-macbook', 'MacBook', 'میک بُک لیپ ٹاپ', '#CBD5E1'],
  ['th-hw-mac-desktop', 'Mac Desktop', 'میک ڈیسک ٹاپ', '#94A3B8'],
  ['th-hw-motherboard', 'Computer Motherboard', 'مدر بورڈ', '#15803D'],
  ['th-hw-casing', 'Computer Casing', 'کمپیوٹر کیسنگ', '#475569'],
  ['th-hw-power-supply', 'Computer Power Supply', 'پاور سپلائی یونٹ', '#64748B'],
  ['th-hw-crt-monitor', 'CRT Monitor', 'سی آر ٹی مانیٹر', '#78716C'],
  ['th-hw-floppy-disk', 'Floppy Disk', 'فلاپی ڈسک', '#2563EB'],
  ['th-hw-disk-drive', 'Computer Disk Drive', 'ڈسک ڈرائیو', '#94A3B8'],
  ['th-hw-color-display', 'Color Graphics Display', 'کلر گرافکس ڈسپلے', '#EC4899'],
];

// 4. Apple Products / Devices (14)
const PRODUCTS_ENTRIES: TechEntry[] = [
  ['th-prod-apple-1', 'Apple I Computer', 'ایپل ون کمپیوٹر', '#B45309'],
  ['th-prod-apple-2', 'Apple II Computer', 'ایپل ٹو کمپیوٹر', '#E7E5E4'],
  ['th-prod-apple-lisa', 'Apple Lisa', 'ایپل لیزا', '#D6D3D1'],
  ['th-prod-macintosh', 'Macintosh', 'میکنتاش', '#F5F5F4'],
  ['th-prod-imac-g3', 'iMac G3', 'آئی میک G3', '#0EA5E9'],
  ['th-prod-ipod-classic', 'iPod Classic', 'آئی پوڈ کلاسک', '#E2E8F0'],
  ['th-prod-iphone-1', 'iPhone (First Generation)', 'پہلا آئی فون (2007)', '#475569'],
  ['th-prod-apple-watch', 'Apple Watch', 'ایپل واچ (اسمارٹ گھڑی)', '#38BDF8'],
  ['th-prod-airpods', 'AirPods', 'ایئر پوڈز (AirPods)', '#F8FAFC'],
  ['th-prod-macbook', 'MacBook', 'میک بُک', '#94A3B8'],
  ['th-prod-modern-iphone', 'Modern iPhone', 'جدید آئی فون', '#3B82F6'],
  ['th-prod-modern-mac', 'Modern Mac', 'جدید میک سسٹم', '#64748B'],
  ['th-prod-apple-silicon', 'Apple Silicon Chip', 'ایپل سلیکون چپ (M-Series)', '#A855F7'],
  ['th-prod-ecosystem', 'Apple Devices Ecosystem', 'ایپل ڈیوائسز ایکو سسٹم', '#38BDF8'],
];

// 5. Personal Objects / Props (30)
const PROPS_ENTRIES: TechEntry[] = [
  ['th-prop-vw-van', 'Volkswagen Van', 'وولکس ویگن وین (VW)', '#F97316', 'move-right'],
  ['th-prop-hp-calc', 'HP Scientific Calculator', 'ایچ پی سائنسی کیلکولیٹر', '#334155'],
  ['th-prop-apple-fruit', 'Apple Fruit', 'سیب کا پھل', '#EF4444'],
  ['th-prop-apple-tree', 'Apple Tree', 'سیب کا درخت', '#22C55E'],
  ['th-prop-apple-basket', 'Apple Basket', 'سیب کی ٹوکری', '#D97706'],
  ['th-prop-office-desk', 'Office Desk', 'آفس ڈیسک (میز)', '#92400E'],
  ['th-prop-office-chair', 'Office Chair', 'آفس چیئر (کرسی)', '#1E293B'],
  ['th-prop-business-docs', 'Business Documents', 'کاروباری دستاویزات', '#E2E8F0'],
  ['th-prop-financial-papers', 'Financial Papers', 'مالیاتی کاغذات', '#86EFAC'],
  ['th-prop-investment-contracts', 'Investment Contracts', 'انویسٹمنٹ معاہدے', '#FDE047'],
  ['th-prop-newspaper', 'Newspaper', 'اخبار (Newspaper)', '#CBD5E1'],
  ['th-prop-newspaper-headlines', 'Newspaper Headlines', 'اخباری سرخیاں', '#F8FAFC'],
  ['th-prop-phone-book', 'Telephone Directory / Phone Book', 'ٹیلی فون ڈائریکٹری', '#FACC15'],
  ['th-prop-notebook', 'Notebook', 'نوٹ بک / ڈائری', '#3B82F6'],
  ['th-prop-pen', 'Pen', 'قلم (Pen)', '#1D4ED8'],
  ['th-prop-money-bundles', 'Money Bundles', 'پیسوں کی گڈیاں', '#22C55E'],
  ['th-prop-cash', 'Cash', 'نقد رقم (Cash)', '#16A34A'],
  ['th-prop-credit-agreement', 'Credit Agreement Papers', 'کریڈٹ معاہدہ پیپرز', '#38BDF8'],
  ['th-prop-toolbox', 'Tool Box', 'ٹول باکس (اوزار)', '#DC2626'],
  ['th-prop-screwdriver', 'Screwdriver', 'پیچ کس (Screwdriver)', '#F59E0B'],
  ['th-prop-soldering-iron', 'Soldering Iron', 'سولڈرنگ آئرن (کاویا)', '#EA580C'],
  ['th-prop-wires', 'Electronic Wires', 'الیکٹرانک تاریں', '#EF4444'],
  ['th-prop-computer-parts', 'Computer Parts', 'کمپیوٹر پرزے', '#16A34A'],
  ['th-prop-hammer', 'Hammer', 'ہتھوڑا (Hammer)', '#94A3B8'],
  ['th-prop-cds', 'CDs', 'سی ڈیز (Music CDs)', '#38BDF8'],
  ['th-prop-cd-player', 'CD Player', 'سی ڈی پلیئر', '#475569'],
  ['th-prop-walkman', 'Sony Walkman', 'سونی واک مین', '#2563EB'],
  ['th-prop-music-collection', 'Music Collection', 'میوزک کلیکشن', '#EC4899'],
  ['th-prop-packaging', 'Product Packaging', 'پراڈکٹ پیکیجنگ باکس', '#F8FAFC'],
  ['th-prop-clicker', 'Presentation Clicker', 'پریزنٹیشن کلکر ریموٹ', '#1E293B'],
];

// 6. Software / Digital Elements (15)
const SOFTWARE_ENTRIES: TechEntry[] = [
  ['th-sw-visicalc', 'VisiCalc Spreadsheet Software', 'وزی کیلک اسپریڈ شیٹ', '#16A34A'],
  ['th-sw-apple-os', 'Apple Operating System', 'ایپل آپریٹنگ سسٹم (macOS)', '#38BDF8'],
  ['th-sw-mac-gui', 'Macintosh Graphical User Interface', 'میکنتاش گرافیکل انٹرفیس', '#94A3B8'],
  ['th-sw-command-line', 'Computer Command Line', 'کمانڈ لائن ٹرمینل', '#22C55E'],
  ['th-sw-desktop-icons', 'Desktop Icons', 'ڈیسک ٹاپ آئیکنز', '#3B82F6'],
  ['th-sw-mouse-cursor', 'Mouse Cursor', 'ماؤس کرسر ایرو', '#F8FAFC'],
  ['th-sw-windows-os', 'Windows Operating System', 'ونڈوز آپریٹنگ سسٹم', '#0EA5E9'],
  ['th-sw-itunes-store', 'iTunes Store', 'آئی ٹیونز اسٹور', '#EC4899'],
  ['th-sw-app-store', 'App Store', 'ایپ اسٹور (App Store)', '#2563EB'],
  ['th-sw-multitouch', 'Multi-Touch Interface', 'ملٹی ٹچ اسکرین انٹرفیس', '#38BDF8'],
  ['th-sw-music-player-ui', 'Digital Music Player Interface', 'ڈیجیٹل میوزک پلیئر اسکرین', '#A855F7'],
  ['th-sw-spreadsheet-ui', 'Spreadsheet Interface', 'اسپریڈ شیٹ ٹیبل', '#22C55E'],
  ['th-sw-apps', 'Software Applications', 'سافٹ ویئر ایپلیکیشنز', '#F97316'],
  ['th-sw-silicon-arch', 'Apple Silicon Architecture', 'ایپل سلیکون آرکیٹیکچر', '#8B5CF6'],
  ['th-sw-boot-screen', 'Computer Boot Screen', 'کمپیوٹر بوٹ اسکرین', '#E2E8F0'],
];

// 7. Business / Financial Graphics (20)
const FINANCE_ENTRIES: TechEntry[] = [
  ['th-fin-growth-graph', 'Company Growth Graph', 'کمپنی گروتھ گراف', '#22C55E'],
  ['th-fin-revenue-chart', 'Apple Revenue Chart', 'ایپل ریونیو چارٹ', '#3B82F6'],
  ['th-fin-stock-graph', 'Stock Market Graph', 'اسٹاک مارکیٹ گراف', '#10B981'],
  ['th-fin-ipo-display', 'Apple IPO Stock Market Display', 'ایپل آئی پی او اسٹاک ڈسپلے', '#22C55E'],
  ['th-fin-investment-graph', 'Investment Graph', 'انویسٹمنٹ گراف', '#0EA5E9'],
  ['th-fin-50k', '$50,000 Money Graphic', '50 ہزار ڈالر گرافک', '#22C55E'],
  ['th-fin-250k', '$250,000 Investment Graphic', '2 لاکھ 50 ہزار ڈالر انویسٹمنٹ', '#16A34A'],
  ['th-fin-7-8m', '$7.8 Million Revenue Graphic', '7.8 ملین ڈالر ریونیو', '#3B82F6'],
  ['th-fin-117m', '$117 Million Revenue Graphic', '117 ملین ڈالر ریونیو', '#10B981'],
  ['th-fin-10k-tag', '$10,000 Price Tag', '10 ہزار ڈالر پرائس ٹیگ', '#F59E0B'],
  ['th-fin-valuation', 'Company Valuation Graphic', 'کمپنی ویلیوایشن گرافک', '#8B5CF6'],
  ['th-fin-trillion', 'Trillion-Dollar Valuation Graphic', 'ٹریلین ڈالر ویلیوایشن ($3T)', '#FACC15'],
  ['th-fin-falling-stock', 'Falling Stock Graph', 'گرتا ہوا اسٹاک گراف', '#EF4444'],
  ['th-fin-market-share', 'Market Share Comparison', 'مارکیٹ شیئر موازنہ', '#38BDF8'],
  ['th-fin-partnership', 'Business Partnership Graphic', 'کاروباری شراکت داری', '#0EA5E9'],
  ['th-fin-acquisition', 'Company Acquisition Graphic', 'کمپنی حصول / انضمام', '#A855F7'],
  ['th-fin-crisis', 'Financial Crisis Graphic', 'مالیاتی بحران گرافک', '#DC2626'],
  ['th-fin-bankruptcy', 'Bankruptcy Warning Graphic', 'دیوالیہ پن کا انتباہ', '#EF4444'],
  ['th-fin-money-transfer', 'Investor Money Transfer Animation', 'انویسٹر منی ٹرانسفر', '#22C55E'],
  ['th-fin-30day-credit', '30-Day Credit Timeline', '30 دن کی کریڈٹ ٹائم لائن', '#F97316'],
];

// 8. Logos / Brands (14)
const LOGOS_ENTRIES: TechEntry[] = [
  ['th-logo-apple-1976', 'Original Apple Logo (1976)', 'اصلی ایپل لوگو (1976 نیوٹن)', '#92400E'],
  ['th-logo-apple-rainbow', 'Rainbow Apple Logo', 'رینبو ایپل لوگو', '#22C55E'],
  ['th-logo-apple-modern', 'Modern Apple Logo', 'جدید ایپل لوگو', '#E2E8F0'],
  ['th-logo-hp', 'HP Logo', 'ایچ پی لوگو (HP)', '#0284C7'],
  ['th-logo-intel', 'Intel Logo', 'انٹیل لوگو (Intel)', '#2563EB'],
  ['th-logo-pepsi', 'Pepsi Logo', 'پیپسی لوگو (Pepsi)', '#EF4444'],
  ['th-logo-microsoft', 'Microsoft Logo', 'مائیکروسافٹ لوگو', '#3B82F6'],
  ['th-logo-pixar', 'Pixar Logo', 'پکسر لوگو (Pixar)', '#38BDF8'],
  ['th-logo-next', 'NeXT Logo', 'نیکسٹ لوگو (NeXT)', '#1E293B'],
  ['th-logo-windows', 'Windows Logo', 'ونڈوز لوگو', '#0EA5E9'],
  ['th-logo-visicalc', 'VisiCalc Logo', 'وزی کیلک لوگو', '#16A34A'],
  ['th-logo-itunes', 'iTunes Logo', 'آئی ٹیونز لوگو', '#EC4899'],
  ['th-logo-macintosh', 'Macintosh Logo', 'میکنتاش لوگو (Happy Mac)', '#38BDF8'],
  ['th-logo-apple-silicon', 'Apple Silicon Logo', 'ایپل سلیکون لوگو', '#A855F7'],
];

// 9. Entertainment / Media Elements (13)
const MEDIA_ENTRIES: TechEntry[] = [
  ['th-med-toystory-chars', 'Toy Story Characters', 'ٹوائے اسٹوری کردار', '#FACC15'],
  ['th-med-toystory-poster', 'Toy Story Movie Poster', 'ٹوائے اسٹوری مووی پوسٹر', '#3B82F6'],
  ['th-med-pixar-anim', 'Pixar Animation Studio', 'پکسر اینیمیشن اسٹوڈیو', '#38BDF8'],
  ['th-med-1984-commercial', '1984 Macintosh Commercial', '1984 میکنتاش اشتہار', '#475569'],
  ['th-med-commercial-screen', 'Commercial Screen', 'کمرشل اسکرین', '#64748B'],
  ['th-med-giant-screen', 'Giant Screen', 'دیو ہیکل اسکرین', '#334155'],
  ['th-med-hammer-smash', 'Hammer-Smashing Scene', 'ہتھوڑے سے اسکرین توڑنے کا منظر', '#EF4444'],
  ['th-med-music-cds', 'Music CDs', 'میوزک سی ڈیز', '#22D3EE'],
  ['th-med-walkman', 'Walkman', 'واک مین پلیئر', '#2563EB'],
  ['th-med-ipod-ad', 'iPod Advertisement', 'آئی پوڈ مشہور اشتہار', '#EC4899'],
  ['th-med-iphone-launch', 'iPhone Launch Presentation', 'آئی فون لانچ پریزنٹیشن', '#3B82F6'],
  ['th-med-jobs-keynote', 'Steve Jobs Keynote Presentation', 'اسٹیو جابز کی نوٹ پریزنٹیشن', '#0F172A'],
  ['th-med-apple-ads', 'Apple Product Advertisements', 'ایپل پراڈکٹ اشتہارات', '#F59E0B'],
];

// 10. Historical / Timeline Graphics (20)
const TIMELINES_ENTRIES: TechEntry[] = [
  ['th-tl-1971', '1971 Timeline', '1971 ٹائم لائن (آغاز)', '#F59E0B'],
  ['th-tl-1976', '1976 Timeline', '1976 ٹائم لائن (ایپل بنیاد)', '#22C55E'],
  ['th-tl-1977', '1977 Timeline', '1977 ٹائم لائن (Apple II)', '#3B82F6'],
  ['th-tl-1978', '1978 Timeline', '1978 ٹائم لائن', '#06B6D4'],
  ['th-tl-1979', '1979 Timeline', '1979 ٹائم لائن (VisiCalc)', '#10B981'],
  ['th-tl-1980', '1980 Timeline', '1980 ٹائم لائن (IPO)', '#FACC15'],
  ['th-tl-1984', '1984 Timeline', '1984 ٹائم لائن (Macintosh)', '#EF4444'],
  ['th-tl-1985', '1985 Timeline', '1985 ٹائم لائن (استعفیٰ / NeXT)', '#64748B'],
  ['th-tl-1995', '1995 Timeline', '1995 ٹائم لائن (Toy Story)', '#38BDF8'],
  ['th-tl-1996', '1996 Timeline', '1996 ٹائم لائن (NeXT خریداری)', '#8B5CF6'],
  ['th-tl-1997', '1997 Timeline', '1997 ٹائم لائن (واپسی)', '#22C55E'],
  ['th-tl-1998', '1998 Timeline', '1998 ٹائم لائن (iMac G3)', '#06B6D4'],
  ['th-tl-2001', '2001 Timeline', '2001 ٹائم لائن (iPod / Store)', '#EC4899'],
  ['th-tl-2007', '2007 Timeline', '2007 ٹائم لائن (iPhone)', '#3B82F6'],
  ['th-tl-2008', '2008 Timeline', '2008 ٹائم لائن (App Store)', '#2563EB'],
  ['th-tl-2011', '2011 Timeline', '2011 ٹائم لائن (Tim Cook CEO)', '#475569'],
  ['th-tl-2014', '2014 Timeline', '2014 ٹائم لائن (Apple Watch)', '#0EA5E9'],
  ['th-tl-2016', '2016 Timeline', '2016 ٹائم لائن (AirPods)', '#E2E8F0'],
  ['th-tl-2020', '2020 Timeline', '2020 ٹائم لائن (M1 Silicon)', '#A855F7'],
  ['th-tl-2026', '2026 Timeline', '2026 ٹائم لائن (جدید دور)', '#FACC15'],
];

// 11. Conceptual / Motion Graphics Elements (20)
const CONCEPTS_ENTRIES: TechEntry[] = [
  ['th-con-company-growth', 'Company Growth Animation', 'کمپنی کی ترقی اینیمیشن', '#22C55E'],
  ['th-con-rising-arrow', 'Rising Arrow', 'اوپر اٹھتا تیر (ترقی)', '#16A34A'],
  ['th-con-falling-arrow', 'Falling Arrow', 'نیچے گرتا تیر (زوال)', '#EF4444'],
  ['th-con-collapse', 'Company Collapse Animation', 'کمپنی زوال اینیمیشن', '#DC2626'],
  ['th-con-comeback', 'Company Comeback Animation', 'شاندار واپسی اینیمیشن', '#10B981'],
  ['th-con-logo-transform', 'Apple Logo Transformation', 'ایپل لوگو تبدیلی اینیمیشن', '#38BDF8'],
  ['th-con-garage-to-park', 'Garage-to-Apple-Park Transformation', 'گیراج سے ایپل پارک کا سفر', '#F59E0B'],
  ['th-con-comp-evolution', 'Computer Evolution Animation', 'کمپیوٹر ارتقاء اینیمیشن', '#3B82F6'],
  ['th-con-old-to-modern', 'Old-to-Modern Computer Transition', 'پرانے سے جدید کمپیوٹر کی منتقلی', '#0EA5E9'],
  ['th-con-market-crash', 'Stock Market Crash Animation', 'اسٹاک مارکیٹ کریش', '#EF4444'],
  ['th-con-money-flow', 'Money Flow Animation', 'پیسوں کی روانی اینیمیشن', '#22C55E'],
  ['th-con-invest-flow', 'Investment Flow Animation', 'سرمایہ کاری کا بہاؤ', '#10B981'],
  ['th-con-acquisition', 'Company Acquisition Animation', 'کمپنی خریداری اینیمیشن', '#A855F7'],
  ['th-con-partnership', 'Business Partnership Animation', 'کاروباری شراکت اینیمیشن', '#3B82F6'],
  ['th-con-world-map', 'World Map', 'دنیا کا نقشہ (World Map)', '#0284C7'],
  ['th-con-us-map', 'United States Map', 'امریکہ کا نقشہ (USA Map)', '#2563EB'],
  ['th-con-sv-map', 'Silicon Valley Map', 'سلیکون ویلی نقشہ', '#F59E0B'],
  ['th-con-global-network', 'Global Technology Network', 'عالمی ٹیکنالوجی نیٹ ورک', '#06B6D4'],
  ['th-con-digital-ecosystem', 'Digital Ecosystem Animation', 'ڈیجیٹل ایکو سسٹم', '#38BDF8'],
  ['th-con-ai-tech-bg', 'AI Technology Background', 'اے آئی ٹیکنالوجی بیک گراؤنڈ', '#8B5CF6'],
];

// 12. Background / Environmental Elements (20)
const BACKGROUNDS_ENTRIES: TechEntry[] = [
  ['th-bg-1970s-retro', '1970s Retro Background', '1970 کی دہائی ریٹرو بیک گراؤنڈ', '#D97706'],
  ['th-bg-vintage-room', 'Vintage Computer Room', 'پرانا کمپیوٹر روم', '#64748B'],
  ['th-bg-garage-interior', 'Garage Interior', 'گیراج کا اندرونی منظر', '#B45309'],
  ['th-bg-wooden-bench', 'Wooden Workbench', 'لکڑی کا ورک بینچ', '#92400E'],
  ['th-bg-industrial-workshop', 'Industrial Workshop', 'صنعتی ورکشاپ', '#475569'],
  ['th-bg-office-interior', 'Office Interior', 'آفس کا اندرونی ماحول', '#3B82F6'],
  ['th-bg-dark-boardroom', 'Dark Boardroom', 'تاریک بورڈ روم', '#1E293B'],
  ['th-bg-wall-street', 'Wall Street Background', 'وال اسٹریٹ بیک گراؤنڈ', '#16A34A'],
  ['th-bg-store-interior', 'Computer Store Interior', 'کمپیوٹر اسٹور اندرونی منظر', '#0EA5E9'],
  ['th-bg-apple-orchard', 'Apple Orchard Background', 'سیب کے باغ کا بیک گراؤنڈ', '#22C55E'],
  ['th-bg-1980s-retro', '1980s Retro Background', '1980 کی دہائی ریٹرو نیون بیک گراؤنڈ', '#EC4899'],
  ['th-bg-1990s-tech', '1990s Technology Background', '1990 کی دہائی ٹیکنالوجی بیک گراؤنڈ', '#06B6D4'],
  ['th-bg-2000s-tech', '2000s Technology Background', '2000 کی دہائی ٹیکنالوجی بیک گراؤنڈ', '#38BDF8'],
  ['th-bg-modern-tech', 'Modern Technology Background', 'جدید ٹیکنالوجی بیک گراؤنڈ', '#2563EB'],
  ['th-bg-apple-park-aerial', 'Apple Park Aerial Background', 'ایپل پارک فضائی منظر', '#10B981'],
  ['th-bg-dark-dramatic', 'Dark Dramatic Background', 'ڈرامائی تاریک بیک گراؤنڈ', '#0F172A'],
  ['th-bg-stock-market', 'Stock Market Background', 'اسٹاک مارکیٹ بیک گراؤنڈ', '#22C55E'],
  ['th-bg-product-launch', 'Product Launch Background', 'پراڈکٹ لانچ اسٹیج بیک گراؤنڈ', '#3B82F6'],
  ['th-bg-circuit', 'Computer Circuit Background', 'کمپیوٹر سرکٹ بیک گراؤنڈ', '#16A34A'],
  ['th-bg-digital-network', 'Digital Network Background', 'ڈیجیٹل نیٹ ورک بیک گراؤنڈ', '#0EA5E9'],
];

export const TECH_HISTORY_CATALOG: MotionObjectDefinition[] = [
  ...buildSubgroup('th_characters', CHARACTERS_ENTRIES, 1.15),
  ...buildSubgroup('th_locations', LOCATIONS_ENTRIES, 1.3),
  ...buildSubgroup('th_hardware', HARDWARE_ENTRIES, 1.15),
  ...buildSubgroup('th_products', PRODUCTS_ENTRIES, 1.15),
  ...buildSubgroup('th_props', PROPS_ENTRIES, 1.1),
  ...buildSubgroup('th_software', SOFTWARE_ENTRIES, 1.2),
  ...buildSubgroup('th_finance', FINANCE_ENTRIES, 1.2),
  ...buildSubgroup('th_logos', LOGOS_ENTRIES, 1.1),
  ...buildSubgroup('th_media', MEDIA_ENTRIES, 1.2),
  ...buildSubgroup('th_timelines', TIMELINES_ENTRIES, 1.1),
  ...buildSubgroup('th_concepts', CONCEPTS_ENTRIES, 1.2),
  ...buildSubgroup('th_backgrounds', BACKGROUNDS_ENTRIES, 1.6),
];
