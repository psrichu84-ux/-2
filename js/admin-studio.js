/**
 * ============================================================================
 * แผงจัดการแอดมินแบบง่าย (Admin Studio) — ไม่ต้องพึ่งโค้ด
 * - ใส่ข้อความและลากวางรูปภาพโชว์ได้ง่าย ๆ ในหน้าเดียว
 * - ปรับแต่งฉากหลัง ลายน้ำ ความจาง แสงเมาส์ Liquid Glass และธีมสีได้ทันที
 * - สร้างโค้ด js/content-data.js ในตัวสำหรับบันทึกถาวร
 * ============================================================================
 */

(function () {
  "use strict";

  let selectedMenuId = null;
  let activeTab = "content";

  const paneContent = document.getElementById("paneContent");
  const paneCustomize = document.getElementById("paneCustomize");
  const paneCode = document.getElementById("paneCode");
  const paneAccount = document.getElementById("paneAccount");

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

  function app() {
    return window.LokoApp;
  }

  function switchTab(tab) {
    activeTab = tab || "content";
    document.querySelectorAll(".studio-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === activeTab);
    });
    document.querySelectorAll(".studio-pane").forEach((pane) => {
      pane.classList.toggle("active", pane.dataset.pane === activeTab);
    });
    if (activeTab === "code") renderCodePane();
  }

  function renderAllPanes(tab, menuId) {
    const state = app().getState();
    if (menuId) selectedMenuId = menuId;
    if (!selectedMenuId || !state.menus.some((m) => m.id === selectedMenuId)) {
      selectedMenuId = state.menus[0] ? state.menus[0].id : null;
    }

    renderContentPane();
    renderCustomizePane();
    renderCodePane();
    renderAccountPane();
    switchTab(tab || activeTab);
  }

  // --------------------------------------------------------------------------
  // แท็บ 1: ใส่ข้อมูล & รูปโชว์ (ออกแบบให้แก้ไขง่ายที่สุด)
  // --------------------------------------------------------------------------
  function renderContentPane() {
    const state = app().getState();
    const icons = window.LOKO_ICONS || {};
    const selectedIdx = state.menus.findIndex((m) => m.id === selectedMenuId);
    const selected = state.menus[selectedIdx];

    paneContent.innerHTML = `
      <div class="studio-section-card">
        <div class="studio-section-head">
          <h3>1. เลือกหัวข้อที่ต้องการแก้ไข</h3>
          <button type="button" class="glass-primary-btn" id="addSlotBtn">+ เพิ่มหัวข้อใหม่</button>
        </div>
        <div class="studio-slot-strip" id="slotStrip"></div>
      </div>
      <div id="slotEditorWrap" style="display:flex;flex-direction:column;gap:12px;"></div>
    `;

    const strip = paneContent.querySelector("#slotStrip");
    state.menus.forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "studio-slot-pill" + (m.id === selectedMenuId ? " active" : "");
      const label = (m.cardTitle || m.navLabel || "").trim() || "รอใส่ข้อมูล";
      btn.innerHTML = `${icons[m.icon] || icons.drum || ""}<span>${idx + 1}. ${esc(label)}</span>`;
      btn.addEventListener("click", () => {
        selectedMenuId = m.id;
        renderContentPane();
      });
      strip.appendChild(btn);
    });

    paneContent.querySelector("#addSlotBtn").addEventListener("click", () => {
      const newMenu = app().normalizeMenu(
        { id: `slot-${Date.now()}`, navLabel: "รอใส่ข้อมูล", cardTitle: "รอใส่ข้อมูล", icon: "spark" },
        state.menus.length
      );
      state.menus.push(newMenu);
      selectedMenuId = newMenu.id;
      app().persistState();
      renderContentPane();
    });

    const wrap = paneContent.querySelector("#slotEditorWrap");
    if (!selected) {
      wrap.innerHTML = `<div class="studio-section-card"><p style="margin:0;">ยังไม่มีหัวข้อ กดปุ่ม "+ เพิ่มหัวข้อใหม่" ด้านบน</p></div>`;
      return;
    }

    wrap.innerHTML = `
      <!-- ชื่อหัวข้อและไอคอน -->
      <div class="studio-section-card">
        <div class="studio-section-head">
          <h3>2. ชื่อหัวข้อและปุ่มเมนู (หัวข้อที่ ${selectedIdx + 1})</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="glass-secondary-btn" id="jumpViewBtn">👁️ เลื่อนไปดูหัวข้อนี้</button>
            <button type="button" class="glass-secondary-btn" id="moveUpBtn" ${selectedIdx === 0 ? "disabled" : ""}>↑ ขึ้น</button>
            <button type="button" class="glass-secondary-btn" id="moveDownBtn" ${selectedIdx === state.menus.length - 1 ? "disabled" : ""}>↓ ลง</button>
            <button type="button" class="studio-danger-btn" id="delSlotBtn" ${state.menus.length <= 1 ? "disabled" : ""}>ลบหัวข้อ</button>
          </div>
        </div>

        <div class="studio-grid-2">
          <div class="edit-field-group">
            <label class="edit-label">ชื่อบนแถบเมนูด้านบน</label>
            <input type="text" class="glass-input" id="fNavLabel" value="${escAttr(selected.navLabel)}" placeholder="เช่น ประวัติลอก้อ" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ชื่อหัวข้อบนการ์ดและเนื้อหาด้านล่าง</label>
            <input type="text" class="glass-input" id="fCardTitle" value="${escAttr(selected.cardTitle)}" placeholder="เช่น ประวัติลอก้อ" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">คำอธิบายสั้นใต้ปุ่ม (เว้นว่างได้)</label>
            <input type="text" class="glass-input" id="fCardSub" value="${escAttr(selected.cardSubtitle)}" placeholder="คำสั้น ๆ 1 บรรทัด" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ป้ายกำกับด้านบนหัวข้อ (เว้นว่างได้)</label>
            <input type="text" class="glass-input" id="fTag" value="${escAttr(selected.tag)}" placeholder="เช่น หมวดที่ 01" />
          </div>
        </div>

        <div class="edit-field-group">
          <label class="edit-label">เลือกไอคอนประจำปุ่ม</label>
          <div class="icon-picker-grid" id="iconGrid"></div>
        </div>
      </div>

      <!-- เนื้อหาหลัก -->
      <div class="studio-section-card">
        <div class="studio-section-head">
          <h3>3. ใส่ข้อมูลเนื้อหา</h3>
          <button type="button" class="glass-secondary-btn" id="addSubBlockBtn">+ เพิ่มกล่องหัวข้อย่อย</button>
        </div>
        <div class="edit-field-group">
          <label class="edit-label">ข้อความหลัก (พิมพ์หรือวางเนื้อหาได้เลย บันทึกอัตโนมัติ)</label>
          <textarea class="glass-textarea" id="fMainText" placeholder="พิมพ์เนื้อหาที่ต้องการแสดงในหัวข้อนี้...">${esc(selected.mainText)}</textarea>
        </div>
        <div id="subBlocksList" style="display:flex;flex-direction:column;gap:8px;"></div>
      </div>

      <!-- รูปภาพโชว์ -->
      <div class="studio-section-card">
        <div class="studio-section-head">
          <h3>4. รูปภาพโชว์ (${selected.images.length} รูป)</h3>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select class="glass-select" id="galleryLayoutSelect" style="width:auto;padding:4px 12px;">
              <option value="grid" ${selected.galleryLayout === "grid" ? "selected" : ""}>แสดงแบบ: ตารางแกลเลอรี</option>
              <option value="featured" ${selected.galleryLayout === "featured" ? "selected" : ""}>แสดงแบบ: ภาพเด่นใหญ่ + แถวย่อย</option>
              <option value="carousel" ${selected.galleryLayout === "carousel" ? "selected" : ""}>แสดงแบบ: แถวเลื่อนแนวนอน</option>
              <option value="stack" ${selected.galleryLayout === "stack" ? "selected" : ""}>แสดงแบบ: ภาพใหญ่เรียงลง</option>
            </select>
            <button type="button" class="glass-secondary-btn" id="addImgUrlBtn">+ เพิ่มจากลิงก์</button>
          </div>
        </div>

        <label class="showcase-dropzone" id="photoDropzone">
          <strong>+ ลากรูปภาพมาวางที่นี่ หรือ คลิกเลือกไฟล์รูป (เลือกได้หลายรูปพร้อมกัน)</strong>
          <span>รองรับไฟล์ .jpg, .png, .webp แสดงผลเป็นแกลเลอรีโชว์ด้านล่างทันที</span>
          <input type="file" id="uploadPhotosInput" accept="image/*" multiple />
        </label>

        <div class="studio-photo-grid" id="photosList"></div>
      </div>

      <!-- วิดีโอและเสียง -->
      <div class="studio-section-card">
        <div class="studio-section-head">
          <h3>5. วิดีโอและไฟล์เสียง (ไม่บังคับ)</h3>
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            <label class="upload-pill-label">+ อัปโหลดวิดีโอ<input type="file" id="uploadVidInput" accept="video/*" /></label>
            <button type="button" class="glass-secondary-btn" id="addVidUrlBtn">+ ลิงก์ YouTube</button>
            <label class="upload-pill-label">+ อัปโหลดเสียง<input type="file" id="uploadAudInput" accept="audio/*" /></label>
            <button type="button" class="glass-secondary-btn" id="addAudUrlBtn">+ ลิงก์เสียง</button>
          </div>
        </div>
        <div id="mediaItemsList" style="display:flex;flex-direction:column;gap:8px;"></div>
      </div>
    `;

    // Bind text fields with instant auto-save
    const bindField = (id, key, syncChip) => {
      wrap.querySelector(`#${id}`).addEventListener("input", (e) => {
        selected[key] = e.target.value;
        if (syncChip) {
          const pill = strip.children[selectedIdx];
          if (pill) {
            const lbl = (selected.cardTitle || selected.navLabel || "").trim() || "รอใส่ข้อมูล";
            pill.querySelector("span").textContent = `${selectedIdx + 1}. ${lbl}`;
          }
        }
        app().persistState();
      });
    };

    bindField("fNavLabel", "navLabel", true);
    bindField("fCardTitle", "cardTitle", true);
    bindField("fCardSub", "cardSubtitle", false);
    bindField("fTag", "tag", false);
    bindField("fMainText", "mainText", false);

    // Jump / reorder / delete
    wrap.querySelector("#jumpViewBtn").addEventListener("click", () => {
      app().closeStudio();
      app().scrollToSection(selected.id);
    });
    wrap.querySelector("#moveUpBtn").addEventListener("click", () => {
      if (selectedIdx <= 0) return;
      const [item] = state.menus.splice(selectedIdx, 1);
      state.menus.splice(selectedIdx - 1, 0, item);
      app().persistState();
      renderContentPane();
    });
    wrap.querySelector("#moveDownBtn").addEventListener("click", () => {
      if (selectedIdx >= state.menus.length - 1) return;
      const [item] = state.menus.splice(selectedIdx, 1);
      state.menus.splice(selectedIdx + 1, 0, item);
      app().persistState();
      renderContentPane();
    });
    wrap.querySelector("#delSlotBtn").addEventListener("click", () => {
      if (state.menus.length <= 1) return;
      state.menus.splice(selectedIdx, 1);
      selectedMenuId = state.menus[0].id;
      app().persistState();
      renderContentPane();
    });

    // Icon picker
    const iconGrid = wrap.querySelector("#iconGrid");
    Object.keys(icons).forEach((iconKey) => {
      const iBtn = document.createElement("button");
      iBtn.type = "button";
      iBtn.className = "icon-choice-btn" + (selected.icon === iconKey ? " active" : "");
      iBtn.innerHTML = icons[iconKey];
      iBtn.title = iconKey;
      iBtn.addEventListener("click", () => {
        selected.icon = iconKey;
        app().persistState();
        renderContentPane();
      });
      iconGrid.appendChild(iBtn);
    });

    // Sub-blocks
    const subBlocksList = wrap.querySelector("#subBlocksList");
    selected.blocks.forEach((blk, bIdx) => {
      const row = document.createElement("div");
      row.className = "studio-item-row";
      row.innerHTML = `
        <div class="studio-section-head">
          <span class="edit-label">หัวข้อย่อยที่ ${bIdx + 1}</span>
          <button type="button" class="studio-danger-btn">ลบ</button>
        </div>
        <input type="text" class="glass-input b-head" placeholder="ชื่อหัวข้อย่อย" value="${escAttr(blk.heading)}" />
        <textarea class="glass-textarea b-body" style="min-height:74px;" placeholder="รายละเอียด...">${esc(blk.body)}</textarea>
      `;
      row.querySelector(".b-head").addEventListener("input", (e) => { blk.heading = e.target.value; app().persistState(); });
      row.querySelector(".b-body").addEventListener("input", (e) => { blk.body = e.target.value; app().persistState(); });
      row.querySelector(".studio-danger-btn").addEventListener("click", () => {
        selected.blocks.splice(bIdx, 1);
        app().persistState();
        renderContentPane();
      });
      subBlocksList.appendChild(row);
    });
    wrap.querySelector("#addSubBlockBtn").addEventListener("click", () => {
      selected.blocks.push({ heading: "", body: "" });
      app().persistState();
      renderContentPane();
    });

    // Photo showcase upload + drag-and-drop
    wrap.querySelector("#galleryLayoutSelect").addEventListener("change", (e) => {
      selected.galleryLayout = e.target.value;
      app().persistState();
    });

    async function handlePhotoFiles(fileList) {
      const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
      for (const file of files) {
        const dataUrl = await window.LokoStorage.readFileAsDataUrl(file);
        selected.images.push({ url: dataUrl, caption: file.name.replace(/\.[^.]+$/, "") });
      }
      if (files.length > 0) {
        await app().persistState();
        renderContentPane();
      }
    }

    const dropzone = wrap.querySelector("#photoDropzone");
    dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("is-dragover"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      handlePhotoFiles(e.dataTransfer && e.dataTransfer.files);
    });
    wrap.querySelector("#uploadPhotosInput").addEventListener("change", (e) => handlePhotoFiles(e.target.files));

    wrap.querySelector("#addImgUrlBtn").addEventListener("click", () => {
      selected.images.push({ url: "", caption: "" });
      app().persistState();
      renderContentPane();
    });

    const photosList = wrap.querySelector("#photosList");
    selected.images.forEach((img, iIdx) => {
      const card = document.createElement("div");
      card.className = "studio-item-row";
      card.innerHTML = `
        ${img.url ? `<img class="studio-thumb" src="${escAttr(img.url)}" alt="" />` : ""}
        <input type="text" class="glass-input i-cap" placeholder="คำอธิบายรูป (เช่น ภาพกลองลอก้อ)" value="${escAttr(img.caption)}" />
        <input type="text" class="glass-input i-url" placeholder="ลิงก์รูป / assets/ชื่อไฟล์" value="${escAttr(img.url)}" />
        <div style="display:flex;justify-content:space-between;gap:6px;">
          <div style="display:flex;gap:4px;">
            <button type="button" class="glass-secondary-btn i-left" ${iIdx === 0 ? "disabled" : ""}>←</button>
            <button type="button" class="glass-secondary-btn i-right" ${iIdx === selected.images.length - 1 ? "disabled" : ""}>→</button>
          </div>
          <button type="button" class="studio-danger-btn i-del">ลบรูป</button>
        </div>
      `;
      card.querySelector(".i-cap").addEventListener("input", (e) => { img.caption = e.target.value; app().persistState(); });
      card.querySelector(".i-url").addEventListener("input", (e) => { img.url = e.target.value; app().persistState(); });
      card.querySelector(".i-left").addEventListener("click", () => {
        if (iIdx <= 0) return;
        const [p] = selected.images.splice(iIdx, 1);
        selected.images.splice(iIdx - 1, 0, p);
        app().persistState();
        renderContentPane();
      });
      card.querySelector(".i-right").addEventListener("click", () => {
        if (iIdx >= selected.images.length - 1) return;
        const [p] = selected.images.splice(iIdx, 1);
        selected.images.splice(iIdx + 1, 0, p);
        app().persistState();
        renderContentPane();
      });
      card.querySelector(".i-del").addEventListener("click", () => {
        selected.images.splice(iIdx, 1);
        app().persistState();
        renderContentPane();
      });
      photosList.appendChild(card);
    });

    // Videos & Audios
    const mediaList = wrap.querySelector("#mediaItemsList");
    selected.videos.forEach((vid, vIdx) => {
      const row = document.createElement("div");
      row.className = "studio-item-row";
      row.innerHTML = `
        <div class="studio-section-head">
          <span class="edit-label">🎬 วิดีโอที่ ${vIdx + 1}</span>
          <button type="button" class="studio-danger-btn">ลบ</button>
        </div>
        <input type="text" class="glass-input v-url" placeholder="วางลิงก์ YouTube หรือ path วิดีโอ" value="${escAttr(vid.url)}" />
        <input type="text" class="glass-input v-title" placeholder="ชื่อ/คำอธิบายคลิป" value="${escAttr(vid.title)}" />
      `;
      row.querySelector(".v-url").addEventListener("input", (e) => { vid.url = e.target.value; app().persistState(); });
      row.querySelector(".v-title").addEventListener("input", (e) => { vid.title = e.target.value; app().persistState(); });
      row.querySelector(".studio-danger-btn").addEventListener("click", () => {
        selected.videos.splice(vIdx, 1);
        app().persistState();
        renderContentPane();
      });
      mediaList.appendChild(row);
    });

    selected.audios.forEach((aud, aIdx) => {
      const row = document.createElement("div");
      row.className = "studio-item-row";
      row.innerHTML = `
        <div class="studio-section-head">
          <span class="edit-label">🔊 เสียงที่ ${aIdx + 1}</span>
          <button type="button" class="studio-danger-btn">ลบ</button>
        </div>
        <input type="text" class="glass-input a-url" placeholder="วางลิงก์ไฟล์เสียง (.mp3 / .wav)" value="${escAttr(aud.url)}" />
        <input type="text" class="glass-input a-title" placeholder="ชื่อเสียง" value="${escAttr(aud.title)}" />
      `;
      row.querySelector(".a-url").addEventListener("input", (e) => { aud.url = e.target.value; app().persistState(); });
      row.querySelector(".a-title").addEventListener("input", (e) => { aud.title = e.target.value; app().persistState(); });
      row.querySelector(".studio-danger-btn").addEventListener("click", () => {
        selected.audios.splice(aIdx, 1);
        app().persistState();
        renderContentPane();
      });
      mediaList.appendChild(row);
    });

    wrap.querySelector("#uploadVidInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const dataUrl = await window.LokoStorage.readFileAsDataUrl(file);
      selected.videos.push({ url: dataUrl, title: file.name.replace(/\.[^.]+$/, "") });
      await app().persistState();
      renderContentPane();
    });
    wrap.querySelector("#addVidUrlBtn").addEventListener("click", () => {
      selected.videos.push({ url: "", title: "" });
      app().persistState();
      renderContentPane();
    });
    wrap.querySelector("#uploadAudInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const dataUrl = await window.LokoStorage.readFileAsDataUrl(file);
      selected.audios.push({ url: dataUrl, title: file.name.replace(/\.[^.]+$/, "") });
      await app().persistState();
      renderContentPane();
    });
    wrap.querySelector("#addAudUrlBtn").addEventListener("click", () => {
      selected.audios.push({ url: "", title: "" });
      app().persistState();
      renderContentPane();
    });
  }

  // --------------------------------------------------------------------------
  // แท็บ 2: ปรับแต่งหัวเว็บ ฉากหลังคงที่ ลายน้ำ และสไตล์หน้าเว็บ
  // --------------------------------------------------------------------------
  function renderCustomizePane() {
    const cfg = app().getState().siteConfig;
    const bgOpPct = Math.round((cfg.bgOpacity ?? 1) * 100);
    const bgDimPct = Math.round((cfg.bgDim ?? 0.14) * 100);
    const wmOpPct = Math.round((cfg.watermarkOpacity ?? 0.14) * 100);
    const cloudOpPct = Math.round((cfg.cloudWatermarkOpacity ?? 1) * 100);

    paneCustomize.innerHTML = `
      <!-- ข้อความหัวเว็บ -->
      <div class="studio-section-card">
        <div class="studio-section-head"><h3>1. ข้อความส่วนหัวเว็บไซต์</h3></div>
        <div class="studio-grid-3">
          <div class="edit-field-group">
            <label class="edit-label">ชื่อแบรนด์มุมบน</label>
            <input type="text" class="glass-input" id="cBrand" value="${escAttr(cfg.brandName)}" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">หัวข้อใหญ่ (เช่น ลอก้อ)</label>
            <input type="text" class="glass-input" id="cHeroTitle" value="${escAttr(cfg.heroTitle)}" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ชื่อปุ่มหน้าหลัก</label>
            <input type="text" class="glass-input" id="cHomeLabel" value="${escAttr(cfg.homeLabel)}" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">คำบรรยายรอง (เว้นว่างได้)</label>
            <input type="text" class="glass-input" id="cHeroSub" value="${escAttr(cfg.heroSubtitle)}" placeholder="เว้นว่างได้" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">คำคม / คำโปรย (เว้นว่างได้)</label>
            <input type="text" class="glass-input" id="cHeroQuote" value="${escAttr(cfg.heroQuote)}" placeholder="เว้นว่างได้" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ข้อความท้ายเว็บ (เว้นว่างได้)</label>
            <input type="text" class="glass-input" id="cFooter" value="${escAttr(cfg.footerText)}" placeholder="เว้นว่างได้" />
          </div>
        </div>
      </div>

      <!-- ฉากหลังคงที่ -->
      <div class="studio-section-card">
        <div class="studio-section-head">
          <h3>2. ฉากหลังคงที่ (ไม่เลื่อนตามเมาส์เวลาเลื่อนลงอ่าน)</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="upload-pill-label">+ อัปโหลดรูปฉากหลัง<input type="file" id="bgFileInput" accept="image/*" /></label>
            <button type="button" class="glass-secondary-btn" id="resetBgBtn">ใช้รูปกลองลอก้อ</button>
          </div>
        </div>
        <div class="studio-grid-2">
          <div class="edit-field-group">
            <label class="edit-label">ลิงก์รูปภาพ หรือ Path (เช่น assets/hero-drum.jpg)</label>
            <input type="text" class="glass-input" id="cBgUrl" value="${escAttr(cfg.heroImage)}" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ตำแหน่งโฟกัสรูป</label>
            <select class="glass-select" id="cBgPos">
              <option value="right center" ${cfg.bgPosition === "right center" ? "selected" : ""}>ชิดขวา (ตัวหนังสือเด่นฝั่งซ้าย)</option>
              <option value="center center" ${cfg.bgPosition === "center center" ? "selected" : ""}>กึ่งกลางภาพ</option>
              <option value="left center" ${cfg.bgPosition === "left center" ? "selected" : ""}>ชิดซ้าย</option>
            </select>
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ความชัดรูปฉากหลัง: <strong id="bgOpVal">${bgOpPct}%</strong></label>
            <input type="range" class="glass-range" id="cBgOpacity" min="10" max="100" value="${bgOpPct}" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ความมืดเงาช่วยอ่านง่าย: <strong id="bgDimVal">${bgDimPct}%</strong></label>
            <input type="range" class="glass-range" id="cBgDim" min="0" max="90" value="${bgDimPct}" />
          </div>
        </div>
      </div>

      <!-- ลายน้ำก้อนเมฆเคลื่อนไหวตามการเลื่อน & ลายน้ำข้อความ/โลโก้ -->
      <div class="studio-section-card">
        <div class="studio-section-head">
          <h3>3. ลายน้ำก้อนเมฆสวรรค์ (ป๊อปอัพเพิ่มตอนเลื่อนลง) &amp; ลายน้ำเพิ่มเติม</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="upload-pill-label">+ อัปโหลดรูปลายน้ำ<input type="file" id="wmFileInput" accept="image/*" /></label>
            <button type="button" class="studio-danger-btn" id="clearWmBtn">ล้างลายน้ำข้อความ</button>
          </div>
        </div>
        <div class="studio-grid-3">
          <div class="edit-field-group">
            <label class="edit-label">ลายน้ำก้อนเมฆตอนเลื่อนลง</label>
            <select class="glass-select" id="cCloudEnabled">
              <option value="true" ${cfg.cloudWatermarkEnabled !== false ? "selected" : ""}>เปิดใช้งาน (แนะนำ)</option>
              <option value="false" ${cfg.cloudWatermarkEnabled === false ? "selected" : ""}>ปิด</option>
            </select>
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ความชัดก้อนเมฆ: <strong id="cloudOpVal">${cloudOpPct}%</strong></label>
            <input type="range" class="glass-range" id="cCloudOpacity" min="0" max="100" value="${cloudOpPct}" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">การเคลื่อนไหวก้อนเมฆ</label>
            <select class="glass-select" id="cCloudMotion">
              <option value="gentle" ${(cfg.cloudWatermarkMotion || "gentle") === "gentle" ? "selected" : ""}>ลอยนุ่มนวล</option>
              <option value="lively" ${cfg.cloudWatermarkMotion === "lively" ? "selected" : ""}>พริ้วไหวเด่นชัด</option>
              <option value="off" ${cfg.cloudWatermarkMotion === "off" ? "selected" : ""}>นิ่ง (ป๊อปอัพอย่างเดียว)</option>
            </select>
          </div>
        </div>
        <div class="studio-grid-2">
          <div class="edit-field-group">
            <label class="edit-label">ข้อความลายน้ำเพิ่มเติม</label>
            <input type="text" class="glass-input" id="cWmText" value="${escAttr(cfg.watermarkText)}" placeholder="เช่น ลอก้อ • สืบสานวัฒนธรรม" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">รูปแบบการวางลายน้ำข้อความ</label>
            <select class="glass-select" id="cWmMode">
              <option value="tiled" ${cfg.watermarkMode === "tiled" ? "selected" : ""}>เรียงเฉียงเต็มหน้าจอ</option>
              <option value="center" ${cfg.watermarkMode === "center" ? "selected" : ""}>วางกึ่งกลางจอ</option>
              <option value="corner" ${cfg.watermarkMode === "corner" ? "selected" : ""}>วางมุมล่างขวา</option>
            </select>
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ความจางลายน้ำข้อความ: <strong id="wmOpVal">${wmOpPct}%</strong></label>
            <input type="range" class="glass-range" id="cWmOpacity" min="0" max="80" value="${wmOpPct}" />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ขนาดลายน้ำข้อความ: <strong id="wmSizeVal">${cfg.watermarkSize || 30}</strong></label>
            <input type="range" class="glass-range" id="cWmSize" min="16" max="88" value="${cfg.watermarkSize || 30}" />
          </div>
        </div>
      </div>

      <!-- ปรับแต่งสไตล์ -->
      <div class="studio-section-card">
        <div class="studio-section-head"><h3>4. ปรับแต่งหน้าเว็บและเอฟเฟค Liquid Glass</h3></div>
        <div class="studio-grid-3">
          <div class="edit-field-group">
            <label class="edit-label">ขนาดคำว่า "ลอก้อ"</label>
            <select class="glass-select" id="cHeroScale">
              <option value="compact" ${cfg.heroTitleScale === "compact" ? "selected" : ""}>เล็กกระชับ</option>
              <option value="medium" ${(cfg.heroTitleScale || "medium") === "medium" ? "selected" : ""}>กลาง (แนะนำ)</option>
              <option value="large" ${cfg.heroTitleScale === "large" ? "selected" : ""}>ใหญ่เด่นชัด</option>
            </select>
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ขนาดตัวอักษรเนื้อหา</label>
            <select class="glass-select" id="cBodyScale">
              <option value="compact" ${cfg.bodyFontScale === "compact" ? "selected" : ""}>กระชับ</option>
              <option value="medium" ${(cfg.bodyFontScale || "medium") === "medium" ? "selected" : ""}>มาตรฐาน</option>
              <option value="large" ${cfg.bodyFontScale === "large" ? "selected" : ""}>ใหญ่ อ่านสบาย</option>
            </select>
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ระยะห่างหน้าเว็บ</label>
            <select class="glass-select" id="cDensity">
              <option value="compact" ${(cfg.densityMode || "compact") === "compact" ? "selected" : ""}>กระชับ พื้นที่ว่างน้อย</option>
              <option value="relaxed" ${cfg.densityMode === "relaxed" ? "selected" : ""}>กว้างสบายตา</option>
            </select>
          </div>
          <div class="edit-field-group">
            <label class="edit-label">ความโปร่งใส Liquid Glass</label>
            <select class="glass-select" id="cGlassLevel">
              <option value="clear" ${cfg.glassLevel === "clear" ? "selected" : ""}>ใสมาก (เห็นฉากหลังชัด)</option>
              <option value="balanced" ${(cfg.glassLevel || "balanced") === "balanced" ? "selected" : ""}>สมดุล (แนะนำ)</option>
              <option value="solid" ${cfg.glassLevel === "solid" ? "selected" : ""}>เข้มอ่านง่าย</option>
            </select>
          </div>
          <div class="edit-field-group">
            <label class="edit-label">แสงเมาส์ Liquid Glass</label>
            <select class="glass-select" id="cMouseGlow">
              <option value="0" ${Number(cfg.mouseGlowStrength) === 0 ? "selected" : ""}>ปิดแสงเมาส์</option>
              <option value="0.5" ${Number(cfg.mouseGlowStrength) === 0.5 ? "selected" : ""}>อ่อนนุ่ม</option>
              <option value="1" ${(cfg.mouseGlowStrength === undefined || Number(cfg.mouseGlowStrength) === 1) ? "selected" : ""}>กลาง (แนะนำ)</option>
              <option value="1.5" ${Number(cfg.mouseGlowStrength) === 1.5 ? "selected" : ""}>เด่นชัด</option>
            </select>
          </div>
          <div class="edit-field-group">
            <label class="edit-label">โทนสีธีม</label>
            <select class="glass-select" id="cTheme">
              <option value="heaven-white-gold" ${(cfg.accentTheme || "heaven-white-gold") === "heaven-white-gold" ? "selected" : ""}>ขาวทองสวรรค์ (ค่าเริ่มต้น)</option>
              <option value="ivory-pearl" ${cfg.accentTheme === "ivory-pearl" ? "selected" : ""}>งาช้างมุกเทพ</option>
              <option value="crimson-gold" ${cfg.accentTheme === "crimson-gold" ? "selected" : ""}>ขาวแดงมงคลทอง</option>
              <option value="dark-gold" ${cfg.accentTheme === "dark-gold" ? "selected" : ""}>ทองคำมืดคลาสสิก</option>
            </select>
          </div>
        </div>
      </div>
    `;

    const bindCfg = (id, key, transform) => {
      const el = paneCustomize.querySelector(`#${id}`);
      const evt = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evt, (e) => {
        cfg[key] = transform ? transform(e.target.value) : e.target.value;
        app().persistState();
      });
    };

    bindCfg("cBrand", "brandName");
    bindCfg("cHeroTitle", "heroTitle");
    bindCfg("cHomeLabel", "homeLabel");
    bindCfg("cHeroSub", "heroSubtitle");
    bindCfg("cHeroQuote", "heroQuote");
    bindCfg("cFooter", "footerText");
    bindCfg("cBgUrl", "heroImage");
    bindCfg("cBgPos", "bgPosition");
    bindCfg("cWmText", "watermarkText");
    bindCfg("cWmMode", "watermarkMode");
    bindCfg("cCloudEnabled", "cloudWatermarkEnabled", (v) => v === "true");
    bindCfg("cCloudMotion", "cloudWatermarkMotion");
    bindCfg("cHeroScale", "heroTitleScale");
    bindCfg("cBodyScale", "bodyFontScale");
    bindCfg("cDensity", "densityMode");
    bindCfg("cGlassLevel", "glassLevel");
    bindCfg("cMouseGlow", "mouseGlowStrength", Number);
    bindCfg("cTheme", "accentTheme");

    paneCustomize.querySelector("#cCloudOpacity").addEventListener("input", (e) => {
      cfg.cloudWatermarkOpacity = Number(e.target.value) / 100;
      paneCustomize.querySelector("#cloudOpVal").textContent = `${e.target.value}%`;
      app().persistState();
    });

    paneCustomize.querySelector("#cBgOpacity").addEventListener("input", (e) => {
      cfg.bgOpacity = Number(e.target.value) / 100;
      paneCustomize.querySelector("#bgOpVal").textContent = `${e.target.value}%`;
      app().persistState();
    });
    paneCustomize.querySelector("#cBgDim").addEventListener("input", (e) => {
      cfg.bgDim = Number(e.target.value) / 100;
      paneCustomize.querySelector("#bgDimVal").textContent = `${e.target.value}%`;
      app().persistState();
    });
    paneCustomize.querySelector("#cWmOpacity").addEventListener("input", (e) => {
      cfg.watermarkOpacity = Number(e.target.value) / 100;
      paneCustomize.querySelector("#wmOpVal").textContent = `${e.target.value}%`;
      app().persistState();
    });
    paneCustomize.querySelector("#cWmSize").addEventListener("input", (e) => {
      cfg.watermarkSize = Number(e.target.value);
      paneCustomize.querySelector("#wmSizeVal").textContent = e.target.value;
      app().persistState();
    });

    paneCustomize.querySelector("#bgFileInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      cfg.heroImage = await window.LokoStorage.readFileAsDataUrl(file);
      paneCustomize.querySelector("#cBgUrl").value = cfg.heroImage;
      await app().persistState();
    });
    paneCustomize.querySelector("#resetBgBtn").addEventListener("click", () => {
      cfg.heroImage = "assets/hero-drum.jpg";
      paneCustomize.querySelector("#cBgUrl").value = "assets/hero-drum.jpg";
      app().persistState();
    });
    paneCustomize.querySelector("#wmFileInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      cfg.watermarkImage = await window.LokoStorage.readFileAsDataUrl(file);
      await app().persistState();
    });
    paneCustomize.querySelector("#clearWmBtn").addEventListener("click", () => {
      cfg.watermarkText = "";
      cfg.watermarkImage = "";
      paneCustomize.querySelector("#cWmText").value = "";
      app().persistState();
    });
  }

  // --------------------------------------------------------------------------
  // แท็บ 3: เพิ่มเป็นโค้ดในตัว / ส่งออกไฟล์
  // --------------------------------------------------------------------------
  function renderCodePane() {
    const state = app().getState();
    const generated = window.LokoStorage.generateContentDataJs(state);

    paneCode.innerHTML = `
      <div class="studio-section-card">
        <div class="studio-section-head"><h3>เพิ่มเป็นโค้ดในตัว (js/content-data.js)</h3></div>
        <p style="margin:0;font-size:1.22rem;color:rgba(255,248,232,0.86);">
          ข้อมูล รูปโชว์ วิดีโอ ลายน้ำ และค่าปรับแต่งทั้งหมดถูกสร้างเป็นโค้ดด้านล่างแล้ว กดปุ่มบันทึกไปวางทับไฟล์ <code>js/content-data.js</code> ได้ทันที
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="glass-primary-btn" id="saveJsBtn">บันทึกเป็นไฟล์ content-data.js</button>
          <button type="button" class="glass-secondary-btn" id="copyJsBtn">คัดลอกโค้ด</button>
          <button type="button" class="glass-secondary-btn" id="exportJsonBtn">สำรอง (.json)</button>
          <label class="upload-pill-label">นำเข้า (.json)<input type="file" id="importJsonInput" accept=".json,application/json" /></label>
          <button type="button" class="studio-danger-btn" id="resetEmptyBtn">ล้างข้อมูลเป็นค่าว่าง</button>
        </div>
        <textarea class="code-preview-box" id="codePreviewBox" readonly>${esc(generated)}</textarea>
      </div>
    `;

    paneCode.querySelector("#saveJsBtn").addEventListener("click", async () => {
      const code = window.LokoStorage.generateContentDataJs(app().getState());
      const res = await window.LokoStorage.saveCodeFile("content-data.js", code);
      if (res.saved) app().flashToast("ส่งออก content-data.js แล้ว");
    });

    paneCode.querySelector("#copyJsBtn").addEventListener("click", async () => {
      const code = window.LokoStorage.generateContentDataJs(app().getState());
      try {
        await navigator.clipboard.writeText(code);
      } catch {
        const box = paneCode.querySelector("#codePreviewBox");
        box.select();
        document.execCommand("copy");
      }
      app().flashToast("คัดลอกโค้ดแล้ว");
    });

    paneCode.querySelector("#exportJsonBtn").addEventListener("click", async () => {
      await window.LokoStorage.saveCodeFile(
        "loko-backup.json",
        JSON.stringify(app().getState(), null, 2),
        "application/json;charset=utf-8"
      );
      app().flashToast("สำรองไฟล์ .json แล้ว");
    });

    paneCode.querySelector("#importJsonInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (parsed && parsed.siteConfig && Array.isArray(parsed.menus)) {
          app().setState({
            siteConfig: parsed.siteConfig,
            menus: parsed.menus.map(app().normalizeMenu),
          });
          await app().persistState();
          renderAllPanes("code");
          app().flashToast("นำเข้าข้อมูลเรียบร้อย");
        }
      } catch {
        app().flashToast("ไฟล์ .json ไม่ถูกต้อง");
      }
    });

    paneCode.querySelector("#resetEmptyBtn").addEventListener("click", async () => {
      await window.LokoStorage.clearSiteState();
      const defaults = window.LokoStorage.getDefaults();
      app().setState({
        siteConfig: defaults.siteConfig,
        menus: defaults.menus.map(app().normalizeMenu),
      });
      selectedMenuId = defaults.menus[0] ? defaults.menus[0].id : null;
      app().renderSite();
      renderAllPanes("code");
      app().flashToast("ล้างเป็นค่าว่างแล้ว");
    });
  }

  // --------------------------------------------------------------------------
  // แท็บ 4: บัญชีแอดมิน
  // --------------------------------------------------------------------------
  function renderAccountPane() {
    const creds = window.LokoStorage.getAdminCredentials();
    paneAccount.innerHTML = `
      <form class="studio-section-card" id="acctForm">
        <div class="studio-section-head"><h3>เปลี่ยนชื่อผู้ใช้และรหัสผ่านแอดมิน</h3></div>
        <div class="studio-grid-2">
          <div class="edit-field-group">
            <label class="edit-label">ชื่อผู้ใช้ใหม่</label>
            <input type="text" class="glass-input" id="newAcctUser" value="${escAttr(creds.username)}" required />
          </div>
          <div class="edit-field-group">
            <label class="edit-label">รหัสผ่านใหม่</label>
            <input type="password" class="glass-input" id="newAcctPass" value="${escAttr(creds.password)}" required />
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="submit" class="glass-primary-btn">บันทึกบัญชีแอดมิน</button>
          <button type="button" class="studio-danger-btn" id="acctLogoutBtn">ออกจากระบบ</button>
        </div>
      </form>
    `;

    paneAccount.querySelector("#acctForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const u = paneAccount.querySelector("#newAcctUser").value;
      const p = paneAccount.querySelector("#newAcctPass").value;
      if (window.LokoStorage.saveAdminCredentials(u, p)) {
        app().flashToast("อัปเดตบัญชีแอดมินแล้ว");
      }
    });
    paneAccount.querySelector("#acctLogoutBtn").addEventListener("click", () => app().logout());
  }

  document.querySelectorAll(".studio-tab").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => switchTab(tabBtn.dataset.tab));
  });

  window.LokoAdminStudio = {
    renderAllPanes,
    switchTab,
  };
})();
