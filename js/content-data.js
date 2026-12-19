/**
 * ============================================================================
 * ไฟล์ตั้งค่าและข้อมูลเริ่มต้นของเว็บไซต์ "ลอก้อ" (โทนขาวทองสวรรค์)
 * ============================================================================
 */

window.SITE_CONFIG = {
  // 1. ข้อความส่วนหัวเว็บ
  brandName: "ลอก้อ",
  heroTitle: "ลอก้อ",
  heroSubtitle: "",
  heroQuote: "",
  homeLabel: "หน้าหลัก",
  footerText: "",

  // 2. ฉากหลังคงที่ (ไม่เลื่อนตามเวลาเลื่อนอ่านด้านล่าง)
  heroImage: "assets/hero-drum.jpg",
  bgOpacity: 1,
  bgDim: 0.14,
  bgPosition: "right center",

  // 3. ลายน้ำก้อนเมฆเคลื่อนไหวตอนเลื่อนลง & ลายน้ำข้อความ/โลโก้
  cloudWatermarkEnabled: true,
  cloudWatermarkOpacity: 1,
  cloudWatermarkMotion: "gentle", // "off" | "gentle" | "lively"
  watermarkText: "",
  watermarkImage: "",
  watermarkOpacity: 0.14,
  watermarkMode: "tiled",         // "tiled" | "center" | "corner"
  watermarkSize: 30,

  // 4. ปรับแต่งหน้าเว็บและธีมสี
  heroTitleScale: "medium",       // "compact" | "medium" | "large"
  bodyFontScale: "medium",        // "compact" | "medium" | "large"
  densityMode: "compact",         // "compact" | "relaxed"
  glassLevel: "balanced",         // "clear" | "balanced" | "solid"
  mouseGlowStrength: 1,           // 0 = ปิด, 0.5 = อ่อน, 1 = กลาง, 1.5 = เด่นชัด
  accentTheme: "heaven-white-gold", // "heaven-white-gold" | "ivory-pearl" | "crimson-gold" | "dark-gold"
};

/**
 * ช่องเมนู 6 ช่อง (ปุ่มแรกเป็นรูปกลองลอก้อ ส่วนที่เหลือคงเดิมไม่ซ้ำกัน)
 * กดที่ปุ่มเมนูจะพาเลื่อนลงไปดูหัวข้อนั้นด้านล่าง
 */
window.MENU_ITEMS = [
  { id: "slot-1", navLabel: "รอใส่ข้อมูล", cardTitle: "รอใส่ข้อมูล", cardSubtitle: "", icon: "drum",   tag: "", mainText: "", blocks: [], galleryLayout: "grid", images: [], videos: [], audios: [] },
  { id: "slot-2", navLabel: "รอใส่ข้อมูล", cardTitle: "รอใส่ข้อมูล", cardSubtitle: "", icon: "temple", tag: "", mainText: "", blocks: [], galleryLayout: "grid", images: [], videos: [], audios: [] },
  { id: "slot-3", navLabel: "รอใส่ข้อมูล", cardTitle: "รอใส่ข้อมูล", cardSubtitle: "", icon: "lotus",  tag: "", mainText: "", blocks: [], galleryLayout: "grid", images: [], videos: [], audios: [] },
  { id: "slot-4", navLabel: "รอใส่ข้อมูล", cardTitle: "รอใส่ข้อมูล", cardSubtitle: "", icon: "play",   tag: "", mainText: "", blocks: [], galleryLayout: "grid", images: [], videos: [], audios: [] },
  { id: "slot-5", navLabel: "รอใส่ข้อมูล", cardTitle: "รอใส่ข้อมูล", cardSubtitle: "", icon: "wave",   tag: "", mainText: "", blocks: [], galleryLayout: "grid", images: [], videos: [], audios: [] },
  { id: "slot-6", navLabel: "รอใส่ข้อมูล", cardTitle: "รอใส่ข้อมูล", cardSubtitle: "", icon: "doc",    tag: "", mainText: "", blocks: [], galleryLayout: "grid", images: [], videos: [], audios: [] },
];
