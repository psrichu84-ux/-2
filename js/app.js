/**
 * ============================================================================
 * แอปพลิเคชันหลักเว็บไซต์ "ลอก้อ"
 * - กดปุ่มเมนูด้านบน หรือการ์ด 6 ปุ่มด้านล่าง จะพาเลื่อนลงไปดูหัวข้อนั้นในหน้าเว็บ
 * - ฉากหลังและลายน้ำคงที่ (Fixed) ไม่เลื่อนตามเวลาอ่านเนื้อหาด้านล่าง
 * ============================================================================
 */

(function () {
  "use strict";

  let state = {
    siteConfig: JSON.parse(JSON.stringify(window.SITE_CONFIG || {})),
    menus: JSON.parse(JSON.stringify(window.MENU_ITEMS || [])),
  };

  let activeSectionId = null;
  let toastTimer = null;

  // DOM References
  const siteHeader = document.getElementById("siteHeader");
  const navItemsEl = document.getElementById("navItems");
  const mobileNavDrawer = document.getElementById("mobileNavDrawer");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navHomeBtn = document.getElementById("navHomeBtn");
  const menuCardsGrid = document.getElementById("menuCardsGrid");
  const contentSectionsContainer = document.getElementById("contentSectionsContainer");
  const backToTopBtn = document.getElementById("backToTopBtn");

  const quickBgBtn = document.getElementById("quickBgBtn");
  const adminTriggerBtn = document.getElementById("adminTriggerBtn");
  const adminTriggerLabel = document.getElementById("adminTriggerLabel");
  const heroAdminPills = document.getElementById("heroAdminPills");
  const heroQuickEditBtn = document.getElementById("heroQuickEditBtn");
  const heroQuickBgBtn = document.getElementById("heroQuickBgBtn");

  const searchTrigger = document.getElementById("searchTrigger");
  const searchModalBackdrop = document.getElementById("searchModalBackdrop");
  const searchInput = document.getElementById("searchInput");
  const searchCloseBtn = document.getElementById("searchCloseBtn");
  const searchResultsList = document.getElementById("searchResultsList");

  const adminLoginBackdrop = document.getElementById("adminLoginBackdrop");
  const adminLoginForm = document.getElementById("adminLoginForm");
  const loginUsername = document.getElementById("loginUsername");
  const loginPassword = document.getElementById("loginPassword");
  const loginErrorMsg = document.getElementById("loginErrorMsg");
  const loginCloseBtn = document.getElementById("loginCloseBtn");

  const adminStudioBackdrop = document.getElementById("adminStudioBackdrop");
  const studioCloseBtn = document.getElementById("studioCloseBtn");
  const adminLogoutBtn = document.getElementById("adminLogoutBtn");
  const studioSaveToast = document.getElementById("studioSaveToast");

  const imageLightboxBackdrop = document.getElementById("imageLightboxBackdrop");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escAttr(str) {
    return esc(str).replace(/'/g, "&#39;");
  }

  function normalizeMenu(m, idx) {
    return {
      id: m.id || `slot-${idx + 1}`,
      navLabel: m.navLabel !== undefined ? m.navLabel : "รอใส่ข้อมูล",
      cardTitle: m.cardTitle !== undefined ? m.cardTitle : "รอใส่ข้อมูล",
      cardSubtitle: m.cardSubtitle || "",
      icon: m.icon || (idx === 0 ? "drum" : "doc"),
      tag: m.tag || m.popupTag || "",
      mainText: m.mainText || m.leadText || "",
      blocks: Array.isArray(m.blocks) ? m.blocks : [],
      galleryLayout: m.galleryLayout || "grid",
      images: Array.isArray(m.images) ? m.images : [],
      videos: Array.isArray(m.videos) ? m.videos : [],
      audios: Array.isArray(m.audios) ? m.audios : [],
    };
  }

  function hasAnyUserContent(menu) {
    return Boolean(
      (menu.mainText || "").trim() ||
      (menu.blocks || []).some((b) => (b.heading || "").trim() || (b.body || "").trim()) ||
      (menu.images || []).some((img) => (img.url || "").trim()) ||
      (menu.videos || []).some((vid) => (vid.url || "").trim()) ||
      (menu.audios || []).some((aud) => (aud.url || "").trim())
    );
  }

  async function persistState(showToast = true) {
    const res = await window.LokoStorage.saveSiteState(state);
    renderSite();
    if (showToast) {
      flashToast(res.ok ? "บันทึกแล้ว" : "บันทึกไม่สำเร็จ");
    }
  }

  function flashToast(msg) {
    studioSaveToast.textContent = msg;
    studioSaveToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      studioSaveToast.hidden = true;
    }, 1800);
  }

  // --------------------------------------------------------------------------
  // ตั้งค่าหัวเว็บ ฉากหลังคงที่ ลายน้ำ และพรีเซ็ตปรับแต่งหน้าเว็บ
  // --------------------------------------------------------------------------
  const CLOUD_PRESETS = [
    // ระลอกแรก: ลอยขึ้นจากด้านล่างและริมขอบ (scroll 3%–28%)
    { top: "68%", left: "-4%",  width: 440, threshold: 0.03, dur: "12s", delay: "-1s", flip: 1,  op: 0.88 },
    { top: "62%", right: "-3%", width: 480, threshold: 0.06, dur: "13s", delay: "-3s", flip: -1, op: 0.90 },
    { top: "74%", left: "22%",  width: 520, threshold: 0.09, dur: "11s", delay: "-2s", flip: 1,  op: 0.92 },
    { top: "54%", left: "-6%",  width: 420, threshold: 0.12, dur: "14s", delay: "-5s", flip: -1, op: 0.86 },
    { top: "72%", right: "20%", width: 540, threshold: 0.15, dur: "12s", delay: "-4s", flip: 1,  op: 0.94 },
    { top: "48%", right: "-5%", width: 460, threshold: 0.19, dur: "10s", delay: "-1s", flip: -1, op: 0.88 },
    { top: "66%", left: "42%",  width: 500, threshold: 0.23, dur: "13s", delay: "-6s", flip: 1,  op: 0.92 },
    { top: "42%", left: "14%",  width: 430, threshold: 0.27, dur: "15s", delay: "-2s", flip: -1, op: 0.86 },

    // ระลอกที่สอง: เพิ่มจำนวนกลางจอและขยายชั้นเมฆ (scroll 30%–58%)
    { top: "58%", right: "32%", width: 560, threshold: 0.30, dur: "11s", delay: "-3s", flip: 1,  op: 0.94 },
    { top: "34%", right: "6%",  width: 450, threshold: 0.34, dur: "12s", delay: "-1s", flip: -1, op: 0.88 },
    { top: "78%", left: "-6%",  width: 620, threshold: 0.38, dur: "14s", delay: "-4s", flip: 1,  op: 0.96 },
    { top: "30%", left: "-4%",  width: 470, threshold: 0.41, dur: "13s", delay: "-2s", flip: -1, op: 0.88 },
    { top: "76%", right: "-6%", width: 640, threshold: 0.44, dur: "11s", delay: "-5s", flip: 1,  op: 0.96 },
    { top: "44%", left: "34%",  width: 540, threshold: 0.48, dur: "12s", delay: "-3s", flip: -1, op: 0.92 },
    { top: "20%", left: "18%",  width: 440, threshold: 0.52, dur: "15s", delay: "-6s", flip: 1,  op: 0.88 },
    { top: "52%", left: "16%",  width: 580, threshold: 0.55, dur: "10s", delay: "-1s", flip: -1, op: 0.95 },

    // ระลอกที่สาม: ลอยขึ้นมาคลุมช่วงบนและช่องว่างทั้งหมด (scroll 58%–90%)
    { top: "22%", right: "18%", width: 480, threshold: 0.58, dur: "13s", delay: "-4s", flip: 1,  op: 0.90 },
    { top: "10%", left: "-5%",  width: 520, threshold: 0.62, dur: "12s", delay: "-2s", flip: -1, op: 0.92 },
    { top: "64%", left: "4%",   width: 660, threshold: 0.65, dur: "14s", delay: "-5s", flip: 1,  op: 0.98 },
    { top: "12%", right: "-4%", width: 540, threshold: 0.68, dur: "11s", delay: "-3s", flip: -1, op: 0.92 },
    { top: "36%", left: "52%",  width: 560, threshold: 0.72, dur: "13s", delay: "-1s", flip: 1,  op: 0.95 },
    { top: "-4%", left: "26%",  width: 580, threshold: 0.75, dur: "14s", delay: "-6s", flip: -1, op: 0.94 },
    { top: "62%", right: "8%",  width: 680, threshold: 0.78, dur: "12s", delay: "-2s", flip: 1,  op: 0.98 },
    { top: "-2%", right: "16%", width: 560, threshold: 0.81, dur: "10s", delay: "-4s", flip: -1, op: 0.94 },
    { top: "26%", left: "28%",  width: 650, threshold: 0.84, dur: "11s", delay: "-3s", flip: 1,  op: 0.97 },
    { top: "-8%", left: "-8%",  width: 620, threshold: 0.86, dur: "13s", delay: "-1s", flip: -1, op: 0.96 },
    { top: "-6%", right: "-8%", width: 640, threshold: 0.88, dur: "12s", delay: "-5s", flip: 1,  op: 0.96 },
    { top: "44%", left: "-10%", width: 720, threshold: 0.90, dur: "14s", delay: "-2s", flip: -1, op: 0.98 },
    { top: "40%", right: "-10%",width: 720, threshold: 0.92, dur: "11s", delay: "-4s", flip: 1,  op: 0.98 },
    { top: "14%", left: "12%",  width: 760, threshold: 0.94, dur: "13s", delay: "-3s", flip: -1, op: 0.99 },
  ];

  function applyVisualSettings() {
    const cfg = state.siteConfig || {};
    const rootStyle = document.documentElement.style;

    rootStyle.setProperty("--bg-opacity", String(cfg.bgOpacity ?? 1));
    rootStyle.setProperty("--bg-dim", String(cfg.bgDim ?? 0.14));
    rootStyle.setProperty("--bg-pos", cfg.bgPosition || "right center");
    rootStyle.setProperty("--wm-opacity", String(cfg.watermarkOpacity ?? 0.14));
    rootStyle.setProperty("--cloud-wm-opacity", cfg.cloudWatermarkEnabled === false ? "0" : String(cfg.cloudWatermarkOpacity ?? 1));
    rootStyle.setProperty("--glow-strength", String(cfg.mouseGlowStrength ?? 1));

    document.body.dataset.theme = cfg.accentTheme || "heaven-white-gold";
    document.body.dataset.glass = cfg.glassLevel || "balanced";
    document.body.dataset.heroScale = cfg.heroTitleScale || "medium";
    document.body.dataset.bodyScale = cfg.bodyFontScale || "medium";
    document.body.dataset.density = cfg.densityMode || "compact";
    document.body.dataset.cloudMotion = cfg.cloudWatermarkMotion || "gentle";

    document.getElementById("heroBgImage").src = cfg.heroImage || "assets/hero-drum.jpg";
    renderCloudWatermarks(cfg);
    renderWatermark(cfg);
    updateScrollClouds();
  }

  function renderCloudWatermarks(cfg) {
    const layer = document.getElementById("cloudWatermarkLayer");
    const curtain = document.getElementById("cloudSeaCurtain");
    layer.innerHTML = "";

    const enabled = cfg.cloudWatermarkEnabled !== false;
    if (curtain) curtain.hidden = !enabled;
    if (!enabled) return;

    CLOUD_PRESETS.forEach((c) => {
      const wrap = document.createElement("div");
      wrap.className = "cloud-wm-item";
      wrap.dataset.threshold = String(c.threshold);
      wrap.style.top = c.top;
      if (c.left) wrap.style.left = c.left;
      if (c.right) wrap.style.right = c.right;
      wrap.style.setProperty("--cw", `${c.width}px`);
      wrap.style.setProperty("--cdur", c.dur);
      wrap.style.setProperty("--cdelay", c.delay);
      wrap.style.setProperty("--cflip", String(c.flip));
      wrap.style.setProperty("--cloud-item-op", String(c.op));

      const floater = document.createElement("div");
      floater.className = "cloud-wm-float";

      const img = document.createElement("img");
      img.className = "cloud-wm-img";
      img.src = "assets/cloud-cluster.jpg";
      img.alt = "";
      floater.appendChild(img);

      wrap.appendChild(floater);
      layer.appendChild(wrap);
    });
  }

  function updateScrollClouds() {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const progress = window.scrollY <= 8 ? 0 : Math.min(1, window.scrollY / maxScroll);

    // ทะเลเมฆค่อย ๆ ลอยขึ้นมาปิดบังรูปพื้นหลังทั้งหมดเมื่อถึงท้ายเว็บ (0.14 -> 0.94)
    const seaProgress = Math.max(0, Math.min(1, (progress - 0.14) / 0.8));
    document.documentElement.style.setProperty("--sea-progress", seaProgress.toFixed(3));

    document.querySelectorAll(".cloud-wm-item").forEach((el) => {
      const threshold = Number(el.dataset.threshold || "0");
      el.classList.toggle("is-cloud-visible", progress >= threshold);
    });
  }

  function renderWatermark(cfg) {
    const wmLayer = document.getElementById("bgWatermarkLayer");
    const mode = cfg.watermarkMode || "tiled";
    const size = Number(cfg.watermarkSize) || 30;
    const text = (cfg.watermarkText || "").trim();
    const imgUrl = (cfg.watermarkImage || "").trim();

    wmLayer.className = `bg-watermark-layer mode-${mode}`;
    wmLayer.innerHTML = "";
    if (!text && !imgUrl) return;

    const count = mode === "tiled" ? 16 : 1;
    for (let i = 0; i < count; i++) {
      if (imgUrl) {
        const img = document.createElement("img");
        img.className = "wm-img-item";
        img.src = imgUrl;
        img.alt = "";
        img.style.width = `${Math.max(40, size * 3)}px`;
        wmLayer.appendChild(img);
      } else {
        const span = document.createElement("span");
        span.className = "wm-text-item";
        span.textContent = text;
        span.style.fontSize = `${size}px`;
        wmLayer.appendChild(span);
      }
    }
  }

  function applySiteConfig() {
    const cfg = state.siteConfig || {};
    const ornaments = window.LOKO_ORNAMENTS || {};

    const brandName = (cfg.brandName || "ลอก้อ").trim();
    const heroTitle = (cfg.heroTitle || "ลอก้อ").trim();
    const heroSubtitle = (cfg.heroSubtitle || "").trim();
    const heroQuote = (cfg.heroQuote || "").trim();
    const footerText = (cfg.footerText || "").trim();

    document.title = heroTitle || brandName;
    document.getElementById("brandEmblem").innerHTML = ornaments.brandEmblem || "";
    document.getElementById("heroMainFlourish").innerHTML = ornaments.flourishMain || "";
    document.getElementById("heroBottomFlourish").innerHTML = ornaments.flourishSm || "";

    document.getElementById("brandName").textContent = brandName;
    document.getElementById("heroTitle").textContent = heroTitle;
    document.getElementById("homeLabelText").textContent = (cfg.homeLabel || "หน้าหลัก").trim();

    const subEl = document.getElementById("heroSubtitle");
    subEl.textContent = heroSubtitle;
    subEl.hidden = !heroSubtitle;

    const quoteWrap = document.getElementById("heroQuote");
    document.getElementById("heroQuoteText").textContent = heroQuote;
    quoteWrap.hidden = !heroQuote;

    document.getElementById("heroBottomFlourish").hidden = !heroSubtitle && !heroQuote;

    const footerEl = document.getElementById("siteFooter");
    document.getElementById("footerText").textContent = footerText;
    footerEl.hidden = !footerText;

    applyVisualSettings();
  }

  // --------------------------------------------------------------------------
  // วาดแถบเมนูบน การ์ด 6 ปุ่ม และหัวข้อเนื้อหาด้านล่าง
  // --------------------------------------------------------------------------
  function renderNavigation() {
    navItemsEl.innerHTML = "";
    mobileNavDrawer.innerHTML = "";

    state.menus.forEach((menu, index) => {
      const label = (menu.navLabel || "").trim() || `ช่อง ${index + 1}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-pill" + (activeSectionId === menu.id ? " active" : "");
      btn.textContent = label;
      btn.dataset.targetId = menu.id;
      btn.addEventListener("click", () => scrollToSection(menu.id));
      navItemsEl.appendChild(btn);

      const mBtn = document.createElement("button");
      mBtn.type = "button";
      mBtn.className = "nav-pill" + (activeSectionId === menu.id ? " active" : "");
      mBtn.textContent = label;
      mBtn.addEventListener("click", () => {
        mobileNavDrawer.classList.remove("open");
        scrollToSection(menu.id);
      });
      mobileNavDrawer.appendChild(mBtn);
    });

    navHomeBtn.classList.toggle("active", !activeSectionId);
  }

  function renderCards() {
    const icons = window.LOKO_ICONS || {};
    menuCardsGrid.innerHTML = "";

    const cols = Math.min(Math.max(state.menus.length, 1), 6);
    menuCardsGrid.style.gridTemplateColumns = window.innerWidth > 1120 ? `repeat(${cols}, minmax(0, 1fr))` : "";

    state.menus.forEach((menu) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "menu-card" + (hasAnyUserContent(menu) ? " has-content" : "");
      card.setAttribute("role", "listitem");
      card.addEventListener("click", () => scrollToSection(menu.id));

      const title = (menu.cardTitle || "").trim() || "รอใส่ข้อมูล";
      const sub = (menu.cardSubtitle || "").trim();

      card.innerHTML = `
        <span class="card-corner tl" aria-hidden="true"></span>
        <span class="card-corner tr" aria-hidden="true"></span>
        <span class="card-corner bl" aria-hidden="true"></span>
        <span class="card-corner br" aria-hidden="true"></span>
        <span class="menu-card-dot" title="มีข้อมูลแล้ว"></span>
        <div class="menu-card-icon" aria-hidden="true">${icons[menu.icon] || icons.drum || ""}</div>
        <h3 class="menu-card-title">${esc(title)}</h3>
        ${sub ? `<p class="menu-card-sub">${esc(sub)}</p>` : ""}
      `;
      menuCardsGrid.appendChild(card);
    });
  }

  function renderContentSections() {
    const icons = window.LOKO_ICONS || {};
    const isAdmin = window.LokoStorage.isAdminLoggedIn();
    contentSectionsContainer.innerHTML = "";

    state.menus.forEach((menu, idx) => {
      const sec = document.createElement("article");
      sec.className = "section-glass-card";
      sec.id = `section-${menu.id}`;
      sec.dataset.sectionId = menu.id;

      const title = (menu.cardTitle || "").trim() || "รอใส่ข้อมูล";
      const sub = (menu.cardSubtitle || "").trim();
      const tag = (menu.tag || "").trim() || `หัวข้อที่ 0${idx + 1}`;
      const filled = hasAnyUserContent(menu);

      sec.innerHTML = `
        <div class="section-card-head">
          <div class="section-head-left">
            <div class="section-icon-badge" aria-hidden="true">${icons[menu.icon] || icons.drum || ""}</div>
            <div>
              <span class="section-tag">${esc(tag)}</span>
              <h2 class="section-title">${esc(title)}</h2>
              ${sub ? `<p class="section-subtitle">${esc(sub)}</p>` : ""}
            </div>
          </div>
          <div class="section-head-actions">
            ${isAdmin ? `
              <button type="button" class="glass-chip-btn sec-edit-btn">✏️ แก้ไข / ใส่รูปโชว์</button>
            ` : ""}
            <button type="button" class="glass-chip-btn sec-top-btn" title="กลับขึ้นด้านบน">↑ ด้านบน</button>
          </div>
        </div>
        <div class="section-card-body"></div>
      `;

      sec.querySelector(".sec-top-btn").addEventListener("click", () => scrollToTop());
      const editBtn = sec.querySelector(".sec-edit-btn");
      if (editBtn) {
        editBtn.addEventListener("click", () => openStudio("content", menu.id));
      }

      const body = sec.querySelector(".section-card-body");

      if (!filled) {
        const emptyBar = document.createElement("div");
        emptyBar.className = "section-empty-bar";
        emptyBar.innerHTML = `
          <span>รอใส่ข้อมูลในหัวข้อนี้</span>
          ${isAdmin ? `<button type="button" class="glass-primary-btn">+ ใส่ข้อมูล / รูปโชว์</button>` : ""}
        `;
        const quickBtn = emptyBar.querySelector("button");
        if (quickBtn) {
          quickBtn.addEventListener("click", () => openStudio("content", menu.id));
        }
        body.appendChild(emptyBar);
        contentSectionsContainer.appendChild(sec);
        return;
      }

      // ข้อความหลัก
      if ((menu.mainText || "").trim()) {
        const p = document.createElement("p");
        p.className = "section-main-text";
        p.textContent = menu.mainText.trim();
        body.appendChild(p);
      }

      // หัวข้อย่อยเสริม
      const validBlocks = (menu.blocks || []).filter((b) => (b.heading || "").trim() || (b.body || "").trim());
      if (validBlocks.length > 0) {
        const grid = document.createElement("div");
        grid.className = "section-blocks-grid";
        validBlocks.forEach((b) => {
          const item = document.createElement("div");
          item.className = "section-subblock";
          if ((b.heading || "").trim()) {
            const h3 = document.createElement("h3");
            h3.textContent = b.heading.trim();
            item.appendChild(h3);
          }
          if ((b.body || "").trim()) {
            const bp = document.createElement("p");
            bp.textContent = b.body.trim();
            item.appendChild(bp);
          }
          grid.appendChild(item);
        });
        body.appendChild(grid);
      }

      // แกลเลอรีรูปโชว์
      const validImages = (menu.images || []).filter((img) => (img.url || "").trim());
      if (validImages.length > 0) {
        const gallery = document.createElement("div");
        gallery.className = `showcase-gallery layout-${menu.galleryLayout || "grid"}`;
        validImages.forEach((img) => {
          const fig = document.createElement("figure");
          fig.className = "showcase-item";
          fig.innerHTML = `
            <img src="${escAttr(img.url)}" alt="${escAttr(img.caption || title)}" loading="lazy" />
            ${(img.caption || "").trim() ? `<figcaption>${esc(img.caption)}</figcaption>` : ""}
          `;
          fig.addEventListener("click", () => openLightbox(img.url, img.caption || ""));
          gallery.appendChild(fig);
        });
        body.appendChild(gallery);
      }

      // วิดีโอและเสียง
      const validVideos = (menu.videos || []).filter((v) => (v.url || "").trim());
      const validAudios = (menu.audios || []).filter((a) => (a.url || "").trim());
      if (validVideos.length > 0 || validAudios.length > 0) {
        const mediaGrid = document.createElement("div");
        mediaGrid.className = "section-media-grid";

        validVideos.forEach((vid) => {
          const box = document.createElement("div");
          box.className = "glass-media-box";
          const embed = toYouTubeEmbed(vid.url);
          if (embed) {
            const iframe = document.createElement("iframe");
            iframe.className = "glass-video-frame";
            iframe.src = embed;
            iframe.allowFullscreen = true;
            iframe.title = vid.title || "วิดีโอ";
            box.appendChild(iframe);
          } else {
            const video = document.createElement("video");
            video.className = "glass-video-frame";
            video.controls = true;
            video.src = vid.url;
            box.appendChild(video);
          }
          if ((vid.title || "").trim()) {
            const cap = document.createElement("p");
            cap.className = "glass-media-caption";
            cap.textContent = vid.title.trim();
            box.appendChild(cap);
          }
          mediaGrid.appendChild(box);
        });

        validAudios.forEach((aud) => {
          const box = document.createElement("div");
          box.className = "glass-media-box";
          if ((aud.title || "").trim()) {
            const cap = document.createElement("p");
            cap.className = "glass-media-caption";
            cap.style.margin = "0 0 8px";
            cap.textContent = aud.title.trim();
            box.appendChild(cap);
          }
          const audio = document.createElement("audio");
          audio.className = "glass-audio-player";
          audio.controls = true;
          audio.src = aud.url;
          box.appendChild(audio);
          mediaGrid.appendChild(box);
        });

        body.appendChild(mediaGrid);
      }

      contentSectionsContainer.appendChild(sec);
    });
  }

  function updateAdminUI() {
    const loggedIn = window.LokoStorage.isAdminLoggedIn();
    adminTriggerBtn.classList.toggle("is-admin-active", loggedIn);
    adminTriggerLabel.textContent = loggedIn ? "จัดการเว็บ" : "แอดมิน";
    quickBgBtn.hidden = !loggedIn;
    heroAdminPills.hidden = !loggedIn;
  }

  function renderSite() {
    applySiteConfig();
    renderNavigation();
    renderCards();
    renderContentSections();
    updateAdminUI();
  }

  // --------------------------------------------------------------------------
  // เลื่อนหน้าเว็บไปยังหัวข้อที่เลือก (แทนป๊อปอัพ) + Scroll Spy
  // --------------------------------------------------------------------------
  function scrollToSection(menuId) {
    const el = document.getElementById(`section-${menuId}`);
    if (!el) return;

    activeSectionId = menuId;
    renderNavigation();

    const headerOffset = 72;
    const targetY = el.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });

    document.querySelectorAll(".section-glass-card").forEach((c) => c.classList.remove("is-target-highlight"));
    el.classList.add("is-target-highlight");
    setTimeout(() => el.classList.remove("is-target-highlight"), 1800);
  }

  function scrollToTop() {
    activeSectionId = null;
    renderNavigation();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateScrollSpy() {
    const y = window.scrollY;
    siteHeader.classList.toggle("scrolled", y > 20);
    backToTopBtn.hidden = y < 340;
    updateScrollClouds();

    if (y < 240) {
      if (activeSectionId !== null) {
        activeSectionId = null;
        renderNavigation();
      }
      return;
    }

    const cards = Array.from(document.querySelectorAll(".section-glass-card"));
    let current = null;
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      if (rect.top <= 160 && rect.bottom >= 80) {
        current = card.dataset.sectionId;
        break;
      }
    }
    if (current && current !== activeSectionId) {
      activeSectionId = current;
      renderNavigation();
    }
  }

  // --------------------------------------------------------------------------
  // Admin Login / Studio / Search / Lightbox
  // --------------------------------------------------------------------------
  function openLogin() {
    loginErrorMsg.hidden = true;
    loginPassword.value = "";
    adminLoginBackdrop.classList.add("is-open");
    adminLoginBackdrop.setAttribute("aria-hidden", "false");
    syncBodyScrollLock();
    setTimeout(() => loginUsername.focus(), 50);
  }

  function closeLogin() {
    adminLoginBackdrop.classList.remove("is-open");
    adminLoginBackdrop.setAttribute("aria-hidden", "true");
    syncBodyScrollLock();
  }

  function openStudio(tab = "content", menuId = null) {
    if (!window.LokoStorage.isAdminLoggedIn()) {
      openLogin();
      return;
    }
    window.LokoAdminStudio.renderAllPanes(tab, menuId);
    adminStudioBackdrop.classList.add("is-open");
    adminStudioBackdrop.setAttribute("aria-hidden", "false");
    syncBodyScrollLock();
  }

  function closeStudio() {
    adminStudioBackdrop.classList.remove("is-open");
    adminStudioBackdrop.setAttribute("aria-hidden", "true");
    syncBodyScrollLock();
  }

  function logout() {
    window.LokoStorage.setAdminLoggedIn(false);
    closeStudio();
    renderSite();
  }

  function openSearch() {
    searchModalBackdrop.classList.add("is-open");
    searchModalBackdrop.setAttribute("aria-hidden", "false");
    syncBodyScrollLock();
    renderSearchResults("");
    setTimeout(() => searchInput.focus(), 50);
  }

  function closeSearch() {
    searchModalBackdrop.classList.remove("is-open");
    searchModalBackdrop.setAttribute("aria-hidden", "true");
    syncBodyScrollLock();
    searchInput.value = "";
  }

  function renderSearchResults(query) {
    const q = query.trim().toLowerCase();
    const matched = state.menus.filter((m) => {
      if (!q) return true;
      const hay = [
        m.navLabel,
        m.cardTitle,
        m.cardSubtitle,
        m.mainText,
        ...(m.blocks || []).map((b) => `${b.heading} ${b.body}`),
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });

    searchResultsList.innerHTML = "";
    if (matched.length === 0) {
      searchResultsList.innerHTML = `<p style="margin:6px;color:rgba(255,248,232,0.7);font-size:1.2rem;">ไม่พบข้อมูลที่ตรงกับ "${esc(query)}"</p>`;
      return;
    }

    matched.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-result-item";
      const title = (m.cardTitle || "").trim() || "รอใส่ข้อมูล";
      const sub = (m.cardSubtitle || "").trim() || (hasAnyUserContent(m) ? "มีข้อมูล" : "รอใส่ข้อมูล");
      btn.innerHTML = `
        <div><strong>${esc(title)}</strong><span>${esc(sub)}</span></div>
        <span>เลื่อนไปดู ↓</span>
      `;
      btn.addEventListener("click", () => {
        closeSearch();
        scrollToSection(m.id);
      });
      searchResultsList.appendChild(btn);
    });
  }

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxCaption.textContent = caption;
    lightboxCaption.hidden = !caption;
    imageLightboxBackdrop.classList.add("is-open");
    imageLightboxBackdrop.setAttribute("aria-hidden", "false");
    syncBodyScrollLock();
  }

  function closeLightbox() {
    imageLightboxBackdrop.classList.remove("is-open");
    imageLightboxBackdrop.setAttribute("aria-hidden", "true");
    syncBodyScrollLock();
  }

  function syncBodyScrollLock() {
    const anyOpen =
      searchModalBackdrop.classList.contains("is-open") ||
      adminLoginBackdrop.classList.contains("is-open") ||
      adminStudioBackdrop.classList.contains("is-open") ||
      imageLightboxBackdrop.classList.contains("is-open");
    document.body.classList.toggle("modal-open", anyOpen);
  }

  function toYouTubeEmbed(url) {
    const match = String(url || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
  }

  // --------------------------------------------------------------------------
  // Events & Init
  // --------------------------------------------------------------------------
  window.addEventListener("scroll", updateScrollSpy, { passive: true });
  window.addEventListener("resize", () => {
    renderCards();
    updateScrollClouds();
  });

  document.getElementById("brandLink").addEventListener("click", (e) => {
    e.preventDefault();
    scrollToTop();
  });
  navHomeBtn.addEventListener("click", scrollToTop);
  backToTopBtn.addEventListener("click", scrollToTop);

  mobileMenuBtn.addEventListener("click", () => mobileNavDrawer.classList.toggle("open"));

  adminTriggerBtn.addEventListener("click", () => openStudio("content"));
  quickBgBtn.addEventListener("click", () => openStudio("customize"));
  heroQuickEditBtn.addEventListener("click", () => openStudio("customize"));
  heroQuickBgBtn.addEventListener("click", () => openStudio("customize"));

  searchTrigger.addEventListener("click", openSearch);
  searchCloseBtn.addEventListener("click", closeSearch);
  searchModalBackdrop.addEventListener("click", (e) => { if (e.target === searchModalBackdrop) closeSearch(); });
  searchInput.addEventListener("input", (e) => renderSearchResults(e.target.value));

  loginCloseBtn.addEventListener("click", closeLogin);
  adminLoginBackdrop.addEventListener("click", (e) => { if (e.target === adminLoginBackdrop) closeLogin(); });
  adminLoginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const creds = window.LokoStorage.getAdminCredentials();
    if (loginUsername.value.trim() === creds.username && loginPassword.value === creds.password) {
      loginErrorMsg.hidden = true;
      window.LokoStorage.setAdminLoggedIn(true);
      closeLogin();
      renderSite();
      openStudio("content");
    } else {
      loginErrorMsg.hidden = false;
    }
  });

  studioCloseBtn.addEventListener("click", closeStudio);
  adminLogoutBtn.addEventListener("click", logout);
  adminStudioBackdrop.addEventListener("click", (e) => { if (e.target === adminStudioBackdrop) closeStudio(); });

  lightboxCloseBtn.addEventListener("click", closeLightbox);
  imageLightboxBackdrop.addEventListener("click", (e) => { if (e.target === imageLightboxBackdrop) closeLightbox(); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (imageLightboxBackdrop.classList.contains("is-open")) closeLightbox();
      else if (adminStudioBackdrop.classList.contains("is-open")) closeStudio();
      else if (adminLoginBackdrop.classList.contains("is-open")) closeLogin();
      else if (searchModalBackdrop.classList.contains("is-open")) closeSearch();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    }
  });

  window.LokoApp = {
    getState: () => state,
    setState: (next) => { state = next; },
    persistState,
    renderSite,
    openStudio,
    closeStudio,
    scrollToSection,
    flashToast,
    logout,
    normalizeMenu,
  };

  async function init() {
    const loaded = await window.LokoStorage.loadSiteState();
    state = {
      siteConfig: loaded.siteConfig || {},
      menus: (loaded.menus || []).map(normalizeMenu),
    };
    renderSite();
    updateScrollSpy();
  }

  init();
})();
