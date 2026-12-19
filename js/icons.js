/**
 * ============================================================================
 * คลังไอคอน ลวดลายสวรรค์ และลายน้ำก้อนเมฆมงคล SVG
 * - ปุ่มที่ 1 ใช้ไอคอน "drum" (กลองลอก้อ) เพียงปุ่มเดียว
 * - ปุ่มที่ 2–6 ใช้ temple, lotus, play, wave, doc ไม่ซ้ำกัน
 * ============================================================================
 */

(function () {
  "use strict";

  window.LOKO_ICONS = {
    // 1. กลองลอก้อ (ปุ่มแรกปุ่มเดียว)
    drum: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="16" cy="14" rx="9" ry="7.2" />
      <ellipse cx="16" cy="14" rx="5.5" ry="4.3" opacity="0.85" />
      <circle cx="9.2" cy="12" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="22.8" cy="12" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="10.2" cy="17" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="21.8" cy="17" r="0.8" fill="currentColor" stroke="none" />
      <path d="M9.5 21.2L7 26.5M22.5 21.2L25 26.5M8.5 24.5H23.5" />
      <path d="M7.5 6.5L13 11.2M24.5 6.5L19 11.2" />
    </svg>`,

    temple: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 4L13.5 9.5H18.5L16 4Z"/>
      <path d="M9.5 13.5L16 9.5L22.5 13.5"/>
      <path d="M6.5 17.5L16 12.5L25.5 17.5"/>
      <path d="M9 17.5V26M13.5 17.5V26M18.5 17.5V26M23 17.5V26"/>
      <path d="M6 26H26"/>
    </svg>`,

    lotus: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 6C13.8 10.5 13 15 16 20.5C19 15 18.2 10.5 16 6Z"/>
      <path d="M16 20.5C11.5 18 8.5 14 8.5 9.5C11.5 11.5 14 15 16 20.5Z"/>
      <path d="M16 20.5C20.5 18 23.5 14 23.5 9.5C20.5 11.5 18 15 16 20.5Z"/>
      <path d="M16 21.5C10.5 21.5 6.5 19.5 4.5 15.5C6.5 20.8 10.5 24 16 24C21.5 24 25.5 20.8 27.5 15.5C25.5 19.5 21.5 21.5 16 21.5Z"/>
      <path d="M10 26.5H22"/>
    </svg>`,

    play: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="16" cy="16" r="10.5"/>
      <path d="M13.5 11.8L21 16L13.5 20.2V11.8Z" fill="currentColor" stroke="none"/>
    </svg>`,

    wave: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
      <path d="M6 14V18M10 10V22M14 6.5V25.5M18 11.5V20.5M22 8.5V23.5M26 13.5V18.5"/>
    </svg>`,

    doc: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 5.5H19.5L24 10V26.5H9V5.5Z"/>
      <path d="M19 5.5V10.5H24"/>
      <path d="M12.5 14.5H20.5M12.5 18.5H20.5M12.5 22.5H17"/>
    </svg>`,

    book: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 7.5C5 6.4 5.9 5.5 7 5.5H13.5C15 5.5 16 6.7 16 8.2V25.5C16 24.4 14.9 23.5 13.5 23.5H7C5.9 23.5 5 22.6 5 21.5V7.5Z"/>
      <path d="M27 7.5C27 6.4 26.1 5.5 25 5.5H18.5C17 5.5 16 6.7 16 8.2V25.5C16 24.4 17.1 23.5 18.5 23.5H25C26.1 23.5 27 22.6 27 21.5V7.5Z"/>
      <path d="M8.5 10.5H12.5M8.5 14H12.5M19.5 10.5H23.5M19.5 14H23.5"/>
    </svg>`,

    music: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 22V8.5L24 6V19.5"/>
      <circle cx="9.5" cy="22.5" r="3"/>
      <circle cx="21.5" cy="20" r="3"/>
    </svg>`,

    spark: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 4.5L18.8 13.2L27.5 16L18.8 18.8L16 27.5L13.2 18.8L4.5 16L13.2 13.2L16 4.5Z"/>
    </svg>`,
  };

  window.LOKO_ORNAMENTS = {
    brandEmblem: `<svg viewBox="0 0 40 40" fill="none">
      <path d="M20 4C17.5 10.5 15.5 15 20 22C24.5 15 22.5 10.5 20 4Z" fill="#D99B2B"/>
      <path d="M20 22C13 18.5 8.5 14.5 7 9C10.5 13 14.5 16.5 20 22Z" fill="#C4851D" opacity="0.9"/>
      <path d="M20 22C27 18.5 31.5 14.5 33 9C29.5 13 25.5 16.5 20 22Z" fill="#C4851D" opacity="0.9"/>
      <path d="M20 23.5C13 22 7.5 20 4.5 16C7 22 12.5 25.5 20 26.5C27.5 25.5 33 22 35.5 16C32.5 20 27 22 20 23.5Z" fill="#DFAA3E"/>
      <path d="M11 29.5C14.5 32 25.5 32 29 29.5C25.5 34 14.5 34 11 29.5Z" fill="#A66B12" opacity="0.9"/>
    </svg>`,

    // ลายเมฆมงคล + รัศมีสวรรค์ใต้ชื่อ "ลอก้อ"
    flourishMain: `<svg viewBox="0 0 380 34" fill="none">
      <path d="M12 17H132M248 17H368" stroke="#C88F28" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M190 5C184 11 178 14.5 168 17C178 19.5 184 23 190 29C196 23 202 19.5 212 17C202 14.5 196 11 190 5Z" fill="#D59A2B"/>
      <path d="M156 17C149 11.5 140 12 135 17C140 22 149 22.5 156 17Z" stroke="#C4851D" stroke-width="1.2"/>
      <path d="M224 17C231 11.5 240 12 245 17C240 22 231 22.5 224 17Z" stroke="#C4851D" stroke-width="1.2"/>
      <circle cx="163" cy="17" r="2" fill="#E3AD42"/><circle cx="217" cy="17" r="2" fill="#E3AD42"/>
      <path d="M122 13C118 9 110 10 108 15M258 13C262 9 270 10 272 15" stroke="#C88F28" stroke-opacity="0.65" stroke-width="1.1" stroke-linecap="round"/>
    </svg>`,

    flourishSm: `<svg viewBox="0 0 240 18" fill="none">
      <path d="M8 9H94M146 9H232" stroke="#C88F28" stroke-opacity="0.55" stroke-width="1" stroke-linecap="round"/>
      <path d="M120 3L126 9L120 15L114 9L120 3Z" fill="#D59A2B"/>
      <circle cx="104" cy="9" r="1.5" fill="#C4851D"/><circle cx="136" cy="9" r="1.5" fill="#C4851D"/>
    </svg>`,
  };

  // ชุดลายน้ำก้อนเมฆมงคล (ไทย-จีน อัญเชิญเทพบนสวรรค์)
  window.LOKO_CLOUDS = [
    `<svg viewBox="0 0 280 120" fill="none">
      <path d="M36 86C18 86 10 74 16 60C22 46 38 44 48 50C52 28 74 16 98 22C116 26 124 38 128 46C142 30 172 26 192 42C206 54 206 72 198 86H36Z" fill="rgba(255,255,255,0.68)" stroke="rgba(212,162,58,0.52)" stroke-width="1.6"/>
      <path d="M188 86C208 86 226 84 242 74C254 66 250 52 234 50C222 48 214 58 220 66M60 72C48 72 44 62 52 56C60 50 72 56 68 65M114 56C106 44 122 36 132 46" stroke="rgba(212,162,58,0.5)" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`,
    `<svg viewBox="0 0 260 110" fill="none">
      <path d="M26 78C10 78 6 62 18 52C28 44 42 48 48 54C56 32 84 20 110 28C128 34 136 48 140 54C154 42 178 44 188 58C202 52 222 58 226 72C228 78 218 82 206 82H26V78Z" fill="rgba(255,252,242,0.66)" stroke="rgba(212,162,58,0.48)" stroke-width="1.5"/>
      <path d="M62 66C54 58 64 46 76 52C86 56 84 68 74 70M158 68C152 60 162 52 172 58" stroke="rgba(212,162,58,0.45)" stroke-width="1.3" stroke-linecap="round"/>
    </svg>`,
    `<svg viewBox="0 0 220 96" fill="none">
      <path d="M22 70C10 70 6 58 14 48C22 38 38 40 46 46C54 24 84 18 106 30C120 38 124 50 124 54C138 44 162 46 172 60C184 58 198 66 196 74C194 78 182 78 172 78H22V70Z" fill="rgba(255,255,255,0.62)" stroke="rgba(205,152,48,0.44)" stroke-width="1.4"/>
      <path d="M98 48C94 40 106 34 114 42M146 66C140 60 148 52 156 56" stroke="rgba(205,152,48,0.42)" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`,
  ];
})();
