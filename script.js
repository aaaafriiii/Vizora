/**
 * VIZORA - AI Design Platform
 * Modular Javascript Architecture
 */

// ==========================================
// 1. Core / Utilities
// ==========================================

class StateStore {
  constructor() {
    this.theme = localStorage.getItem('vizora_theme') || 'dark';
    this.page = 'dashboard';
    this.sidebarOpen = false;
  }
  setTheme(theme) {
    this.theme = theme;
    localStorage.setItem('vizora_theme', theme);
  }
}

class Toast {
  static show(msg) {
    const wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    const t = document.createElement('div');
    t.className = 'toast-msg';
    t.innerText = msg;
    wrap.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }
}

class DOMUtil {
  static toggleDisplay(id, show, displayType = 'block') {
    const el = document.getElementById(id);
    if (el) el.style.display = show ? displayType : 'none';
  }
  static getVal(id) {
    return document.getElementById(id)?.value || '';
  }
}

class APIService {
  static async generateDesign(prompt, type, style, lang) {
    try {
      // Panggil backend lokal Node.js, bukan langsung ke Google (menjaga keamanan API Key)
      const response = await fetch(`http://localhost:3000/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt, type, style, lang })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'Gagal memproses request dari Backend Server');
      }

      const data = await response.json();
      const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Tidak ada teks yang dihasilkan.';
      return { mock: false, data: aiText };
    } catch (error) {
      throw error;
    }
  }
}

// ==========================================
// 2. Controllers
// ==========================================

class ThemeController {
  constructor(store) {
    this.store = store;
  }
  apply() {
    document.documentElement.dataset.theme = this.store.theme;
    DOMUtil.toggleDisplay('iconSun', this.store.theme === 'dark');
    DOMUtil.toggleDisplay('iconMoon', this.store.theme !== 'dark');
  }
  toggle() {
    const newTheme = this.store.theme === 'dark' ? 'light' : 'dark';
    this.store.setTheme(newTheme);
    this.apply();
  }
}

class AIGenerator {
  constructor(collabCtrl) {
    this.collabCtrl = collabCtrl;
    this.history = [];
  }
  init() {
    const saved = localStorage.getItem('vizora_aigen_history');
    if (saved) {
      this.history = JSON.parse(saved);
      this.renderHistory();
    }
  }
  async run() {
    const prompt = DOMUtil.getVal('designPrompt');
    const type = DOMUtil.getVal('designType');
    const style = DOMUtil.getVal('designStyle');
    const lang = DOMUtil.getVal('outputLang');

    // Input Validation
    if (!prompt) {
      return Toast.show('⚠️ Error: Silakan masukkan deskripsi desain');
    }
    if (prompt.trim().length < 5) {
      return Toast.show('⚠️ Error: Deskripsi desain terlalu pendek (minimal 5 karakter)');
    }

    const btnText = document.getElementById('genBtnText');
    const spinner = document.getElementById('genSpinner');
    const visual = document.getElementById('resultVisual');

    btnText.style.display = 'none';
    spinner.classList.remove('hidden');
    document.getElementById('genResult').classList.remove('hidden');

    // Skeleton Mockup
    visual.innerHTML = `
      <div class="skeleton-box" style="height: 120px; border-radius: 8px; margin-bottom: 10px;"></div>
      <div class="skeleton-box" style="height: 20px; width: 60%; margin-bottom: 5px;"></div>
      <div class="skeleton-box" style="height: 20px; width: 80%;"></div>
    `;

    try {
      // Async/await call to APIService Backend
      const result = await APIService.generateDesign(prompt, type, style, lang);

      if (result.mock) {
        this.generateMockup(prompt, visual);
        Toast.show('✅ Desain mock berhasil di-generate! (Mode Demo)');
      } else {
        this.generateRealLayout(prompt, visual, result.data);
        Toast.show('✅ Desain API berhasil di-generate!');
      }
      this.collabCtrl.broadcastActivity(`Generate AI desain: ${prompt.substring(0, 20)}...`);
    } catch (error) {
      visual.innerHTML = `<div style="color: #ef4444; padding: 1rem; border: 1px solid #ef4444; border-radius: 8px; background: rgba(239, 68, 68, 0.1);">❌ Error API: ${error.message}</div>`;
      Toast.show('❌ Gagal menghubungi AI');
    } finally {
      btnText.style.display = 'inline';
      spinner.classList.add('hidden');
    }
  }
  generateMockup(prompt, visualContainer) {
    const color1 = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'][Math.floor(Math.random() * 5)];
    const color2 = ['#a855f7', '#f43f5e', '#14b8a6', '#84cc16', '#8b5cf6'][Math.floor(Math.random() * 5)];

    visualContainer.innerHTML = `
      <div style="background: linear-gradient(135deg, ${color1}, ${color2}); border-radius: 12px; padding: 3rem; color: white; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 250px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.2); position: relative; overflow: hidden;">
        <div style="position: absolute; top: -50px; right: -50px; width: 100px; height: 100px; background: rgba(255,255,255,0.15); border-radius: 50%;"></div>
        <div style="position: absolute; bottom: -30px; left: -30px; width: 80px; height: 80px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
        <h3 style="font-family: 'Space Grotesk', sans-serif; font-size: 2.2rem; margin-bottom: 1rem; text-shadow: 0 2px 4px rgba(0,0,0,0.3); z-index: 1; line-height: 1.2;">${prompt.substring(0, 40)}${prompt.length > 40 ? '...' : ''}</h3>
        <div style="background: rgba(0,0,0,0.3); backdrop-filter: blur(5px); padding: 0.6rem 1.2rem; border-radius: 20px; font-size: 0.95rem; font-weight: 600; z-index: 1;">Preview Layout Visual</div>
      </div>
      <div style="margin-top: 1.5rem; font-size: 1.1rem; padding: 2rem; background: rgba(255,255,255,0.05); border-radius: 12px; border: 1px solid var(--border);">
        <p style="margin-bottom: 0.8rem;"><strong>Palet Warna:</strong> <span style="display:inline-block; width:16px; height:16px; border-radius:50%; background:${color1}; vertical-align: middle; margin-right: 4px;"></span> ${color1}, <span style="display:inline-block; width:16px; height:16px; border-radius:50%; background:${color2}; vertical-align: middle; margin-right: 4px;"></span> ${color2}</p>
        <p><strong>Tipografi:</strong> Space Grotesk (Header), Inter (Body)</p>
      </div>
    `;
    this.saveHistory(prompt, color1, color2);
  }
  generateRealLayout(prompt, visualContainer, aiResponse) {
    const color1 = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'][Math.floor(Math.random() * 5)];
    const color2 = ['#a855f7', '#f43f5e', '#14b8a6', '#84cc16', '#8b5cf6'][Math.floor(Math.random() * 5)];

    visualContainer.innerHTML = `
      <div style="background: linear-gradient(135deg, ${color1}, ${color2}); border-radius: 12px; padding: 3rem; color: white; display: flex; flex-direction: column; justify-content: center; align-items: center; min-height: 250px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.2); position: relative; overflow: hidden;">
        <h3 style="font-family: 'Space Grotesk', sans-serif; font-size: 2.2rem; margin-bottom: 1rem; text-shadow: 0 2px 4px rgba(0,0,0,0.3); z-index: 1; line-height: 1.2;">${prompt.substring(0, 40)}${prompt.length > 40 ? '...' : ''}</h3>
        <div style="background: rgba(0,0,0,0.3); backdrop-filter: blur(5px); padding: 0.6rem 1.2rem; border-radius: 20px; font-size: 0.95rem; font-weight: 600; z-index: 1;">API Generated Layout</div>
      </div>
      <div style="margin-top: 1.5rem; font-size: 1.15rem; padding: 2rem; background: rgba(255,255,255,0.05); border-radius: 12px; border: 1px solid var(--border);">
        <p style="margin-bottom: 1rem; color: var(--accent); font-size: 1.25rem;"><strong>✦ AI Concept Analysis:</strong></p>
        <p style="color: var(--text-main); font-size: 1.1rem; line-height: 1.8;">${aiResponse.replace(/\n/g, '<br>')}</p>
      </div>
    `;
    this.saveHistory(prompt, color1, color2);
  }
  saveHistory(prompt, c1, c2) {
    const item = { id: Date.now(), prompt: prompt.substring(0, 50), c1, c2 };
    this.history.unshift(item);
    if (this.history.length > 10) this.history.pop();
    localStorage.setItem('vizora_aigen_history', JSON.stringify(this.history));
    this.renderHistory();
  }
  renderHistory() {
    const list = document.getElementById('historyList');
    if (!list) return;
    if (this.history.length === 0) {
      list.innerHTML = '<div class="sidebar-empty">Belum ada riwayat</div>';
      return;
    }
    list.innerHTML = '';
    this.history.forEach(h => {
      list.innerHTML += `
        <div style="padding: 0.75rem; background: rgba(255,255,255,0.05); border-radius: 8px; margin-bottom: 0.5rem; cursor: pointer; border: 1px solid var(--border);" onclick="document.getElementById('designPrompt').value='${h.prompt.replace(/'/g, "\\'")}'; Toast.show('Prompt dimuat ulang')">
          <div style="display: flex; gap: 0.5rem; margin-bottom: 0.5rem;">
            <div style="width: 15px; height: 15px; border-radius: 50%; background: ${h.c1}"></div>
            <div style="width: 15px; height: 15px; border-radius: 50%; background: ${h.c2}"></div>
          </div>
          <div style="font-size: 0.85rem; color: var(--text-muted); text-overflow: ellipsis; white-space: nowrap; overflow: hidden;">"${h.prompt}"</div>
        </div>
      `;
    });
  }
  clearHistory() {
    this.history = [];
    localStorage.removeItem('vizora_aigen_history');
    this.renderHistory();
    Toast.show('🗑️ Riwayat AI berhasil dihapus!');
  }
  copy() { Toast.show('📋 Desain & Parameter tersalin ke clipboard!'); }
  caption() {
    const visual = document.getElementById('resultVisual');
    const prompt = DOMUtil.getVal('designPrompt') || 'Desain Keren';
    const existingCap = document.getElementById('aiCaption');
    if (existingCap) existingCap.remove();

    const hashtagBase = prompt.split(' ').find(w => w.length > 3)?.replace(/[^a-zA-Z0-9]/g, '') || 'Creative';
    const capDiv = document.createElement('div');
    capDiv.id = 'aiCaption';
    capDiv.style.cssText = 'margin-top: 1rem; padding: 1rem; background: rgba(99, 102, 241, 0.1); border: 1px dashed var(--accent); border-radius: 8px;';
    capDiv.innerHTML = `
      <div style="font-size: 0.8rem; font-weight: bold; color: var(--accent); margin-bottom: 0.5rem;">✨ Auto Caption Generated</div>
      <p style="font-size: 0.9rem; line-height: 1.5; color: var(--text-main);">"Memperkenalkan konsep terbaru untuk ${prompt.substring(0, 25)}! Siap membawa visual Anda ke level berikutnya dengan estetika modern. Bagaimana menurut kalian? 🚀"</p>
      <div style="margin-top: 0.5rem; font-size: 0.8rem; color: var(--text-muted);">#Design #Vizora #AI #UIUX #${hashtagBase}</div>
    `;
    visual.appendChild(capDiv);
    Toast.show('✍️ Caption & Hashtag otomatis ditambahkan!');
  }
}

class EditorController {
  constructor(collabCtrl) {
    this.collabCtrl = collabCtrl;
    this.currentTool = 'select';
    this.selectedEl = null;
    this.stage = null;
    this.scale = 1;
  }
  init() {
    this.stage = document.getElementById('canvasStage');
  }
  setZoom(level) {
    if (!this.stage) return;
    this.scale = Math.max(0.25, Math.min(level, 3)); // Limit zoom between 25% and 300%
    this.stage.style.transform = `scale(${this.scale})`;
    const zoomText = document.getElementById('zoomLevel');
    if (zoomText) zoomText.innerText = Math.round(this.scale * 100) + '%';
  }
  resize(val) {
    if (!this.stage) return;
    const [w, h] = val.split(',');
    this.stage.style.width = w + 'px';
    this.stage.style.height = h + 'px';
    if (this.collabCtrl) this.collabCtrl.broadcastActivity(`Mengubah ukuran canvas menjadi ${w}x${h}`);
  }
  tool(name) {
    this.currentTool = name;
    document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tool' + name.charAt(0).toUpperCase() + name.slice(1))?.classList.add('active');
    if (this.stage) this.stage.style.cursor = name === 'select' ? 'default' : 'crosshair';
  }
  stageClick(e) {
    if (e.target === this.stage) {
      this.deselect();
      if (this.currentTool === 'text') this.addText(e.offsetX, e.offsetY);
      if (this.currentTool === 'rect') this.addShape('rect', e.offsetX, e.offsetY);
      if (this.currentTool === 'circle') this.addShape('circle', e.offsetX, e.offsetY);
      if (this.currentTool !== 'select') this.tool('select');
    }
  }
  stageDown(e) { }
  addText(x, y) {
    const el = document.createElement('div');
    el.className = 'canvas-el';
    el.innerText = 'Teks Baru';
    el.style.cssText = `left: ${x}px; top: ${y}px; font-size: 24px; color: #111; font-weight: 600; font-family: Inter; white-space: nowrap;`;
    this.setupElement(el);
    this.stage.appendChild(el);
    this.select(el);
    this.collabCtrl.broadcastActivity('Menambahkan teks ke canvas');
  }
  addShape(type, x, y) {
    const el = document.createElement('div');
    el.className = 'canvas-el';
    el.style.cssText = `left: ${x}px; top: ${y}px; width: 100px; height: 100px; background-color: #6366f1;`;
    if (type === 'circle') el.style.borderRadius = '50%';
    this.setupElement(el);
    this.stage.appendChild(el);
    this.select(el);
    this.collabCtrl.broadcastActivity(`Menambahkan shape ${type} ke canvas`);
  }
  setupElement(el) {
    el.onmousedown = (e) => {
      e.stopPropagation();
      this.select(el);
      if (this.currentTool !== 'select') return;

      let startX = e.clientX, startY = e.clientY;
      let startLeft = parseInt(el.style.left || 0), startTop = parseInt(el.style.top || 0);

      const onMouseMove = (moveEvent) => {
        const dx = (moveEvent.clientX - startX) / this.scale;
        const dy = (moveEvent.clientY - startY) / this.scale;
        el.style.left = (startLeft + dx) + 'px';
        el.style.top = (startTop + dy) + 'px';
        this.updatePropsPanel();
      };
      const onMouseUp = () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    };
  }
  select(el) {
    this.deselect();
    this.selectedEl = el;
    el.classList.add('selected');
    document.getElementById('propsEmpty')?.classList.add('hidden');
    document.getElementById('propsForm')?.classList.remove('hidden');
    this.updatePropsPanel();
  }
  deselect() {
    if (this.selectedEl) this.selectedEl.classList.remove('selected');
    this.selectedEl = null;
    document.getElementById('propsEmpty')?.classList.remove('hidden');
    document.getElementById('propsForm')?.classList.add('hidden');
  }
  updatePropsPanel() {
    if (!this.selectedEl) return;
    const isText = this.selectedEl.innerText !== '';
    document.getElementById('propText').style.display = isText ? 'block' : 'none';

    if (isText) {
      document.getElementById('pText').value = this.selectedEl.innerText;
      document.getElementById('pFontSize').value = parseInt(this.selectedEl.style.fontSize || 24);
      document.getElementById('pColor').value = this.rgbToHex(this.selectedEl.style.color || '#111111');
    } else {
      document.getElementById('pBg').value = this.selectedEl.tagName === 'IMG' ? '#ffffff' : this.rgbToHex(this.selectedEl.style.backgroundColor || '#6366f1');
    }

    document.getElementById('pX').value = parseInt(this.selectedEl.style.left || 0);
    document.getElementById('pY').value = parseInt(this.selectedEl.style.top || 0);
    document.getElementById('pW').value = parseInt(this.selectedEl.style.width || this.selectedEl.offsetWidth);
    document.getElementById('pH').value = parseInt(this.selectedEl.style.height || this.selectedEl.offsetHeight);
  }
  applyProp(prop, val) {
    if (!this.selectedEl) return;
    if (prop === 'text') this.selectedEl.innerText = val;
    else this.selectedEl.style[prop] = val;
  }
  setCanvasBg(val) { if (this.stage) this.stage.style.backgroundColor = val; }
  deleteSelected() {
    if (this.selectedEl) {
      this.selectedEl.remove();
      this.deselect();
    }
  }
  resize(sizeStr) {
    const [w, h] = sizeStr.split(',');
    if (this.stage) {
      this.stage.style.width = w + 'px';
      this.stage.style.height = h + 'px';
    }
    Toast.show(`Canvas diubah ke ${w}x${h}`);
  }
  triggerImg() { document.getElementById('imgUpload')?.click(); }
  loadImg(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const el = document.createElement('img');
      el.className = 'canvas-el';
      el.src = ev.target.result;
      el.style.cssText = 'left: 50px; top: 50px; width: 200px;';
      el.draggable = false;
      this.setupElement(el);
      this.stage.appendChild(el);
      this.select(el);
      this.collabCtrl.broadcastActivity('Menambahkan gambar ke canvas');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }
  undo() { Toast.show('Undo (Ctrl+Z) - Belum tersedia'); }
  redo() { Toast.show('Redo (Ctrl+Y) - Belum tersedia'); }
  rgbToHex(rgb) {
    if (!rgb.startsWith('rgb')) return rgb;
    let sep = rgb.indexOf(",") > -1 ? "," : " ";
    rgb = rgb.substr(4).split(")")[0].split(sep);
    let r = (+rgb[0]).toString(16), g = (+rgb[1]).toString(16), b = (+rgb[2]).toString(16);
    if (r.length == 1) r = "0" + r;
    if (g.length == 1) g = "0" + g;
    if (b.length == 1) b = "0" + b;
    return "#" + r + g + b;
  }
}

class TemplateManager {
  constructor() {
    this.data = [
      { id: 1, name: 'Minimalist Poster', cat: 'poster', color: '#fca5a5' },
      { id: 2, name: 'Tech Conf Banner', cat: 'banner', color: '#93c5fd' },
      { id: 3, name: 'IG Fashion Promo', cat: 'social', color: '#fbcfe8' },
      { id: 4, name: 'Startup Logo', cat: 'logo', color: '#c4b5fd' },
      { id: 5, name: 'Sale Instagram', cat: 'social', color: '#fef08a' },
      { id: 6, name: 'Music Festival', cat: 'poster', color: '#86efac' }
    ];
  }
  render(filter = 'all') {
    const grid = document.getElementById('tplGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const filtered = filter === 'all' ? this.data : this.data.filter(t => t.cat === filter);

    filtered.forEach(t => {
      grid.innerHTML += `
        <div class="tpl-card" onclick="Toast.show('Template ${t.name} dipilih'); window.App.go('editor');">
          <div class="tpl-thumb" style="background: linear-gradient(45deg, ${t.color}, #ffffff)"></div>
          <div class="tpl-info">
            <div class="tpl-name">${t.name}</div>
            <div class="tpl-cat">${t.cat.toUpperCase()}</div>
          </div>
        </div>
      `;
    });
  }
  filter(cat, btnEl) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
    this.render(cat);
  }
}

class CollaborationManager {
  constructor() {
    this.CHANNEL = 'vizora-collab';
    this.COLORS = ['#7c6dfa', '#f25f8c', '#38d9c0', '#ffd166', '#06d6a0', '#ef476f', '#a78bfa', '#fb923c'];
    this.NAMES = ['Arya', 'Budi', 'Citra', 'Deni', 'Eka', 'Fira', 'Gani', 'Hana', 'Ilham', 'Joko', 'Kira', 'Ludi', 'Maya', 'Nino'];

    this.myId = 'u-' + Math.random().toString(36).substr(2, 8);
    this.myName = this.NAMES[Math.floor(Math.random() * this.NAMES.length)] + ' ' +
      this.NAMES[Math.floor(Math.random() * this.NAMES.length)].charAt(0) + '.';
    this.myColor = this.COLORS[Math.floor(Math.random() * this.COLORS.length)];

    this.bc = null;
    this.onlineUsers = new Map();
    this.activities = [];
    this.typingMap = new Map();
  }

  init() {
    this.updateMyAvatar('collabMyAvatar', 'collabMyName');
    this.updateMyAvatar('topbarAvatar', null);
    this.updateMyAvatar('sidebarAvatar', 'sidebarName');

    if (!('BroadcastChannel' in window)) {
      this.addActivity({ icon: '⚠️', text: 'BroadcastChannel tidak didukung browser ini', color: '#f25f8c' });
      return;
    }

    this.bc = new BroadcastChannel(this.CHANNEL);
    this.bc.onmessage = this.onMessage.bind(this);

    this.sendRaw({ type: 'JOIN', from: this.me() });
    this.addActivity({ icon: '👋', text: 'Anda bergabung ke sesi', color: this.myColor });

    setInterval(() => {
      this.sendRaw({ type: 'HB', from: this.me() });
      const now = Date.now();
      let changed = false;
      this.onlineUsers.forEach((u, id) => {
        if (now - u.lastSeen > 18000) { this.onlineUsers.delete(id); changed = true; }
      });
      if (changed) this.renderUsers();
      this.updateBadge();
    }, 6000);

    window.addEventListener('beforeunload', () =>
      this.sendRaw({ type: 'LEAVE', fromId: this.myId, fromName: this.myName, fromColor: this.myColor }));
  }

  updateMyAvatar(avId, nmId) {
    const av = document.getElementById(avId);
    const nm = document.getElementById(nmId);
    if (av) { av.textContent = this.myName.charAt(0); av.style.background = this.myColor; }
    if (nm) nm.textContent = this.myName;
  }

  me() { return { id: this.myId, name: this.myName, color: this.myColor }; }
  sendRaw(data) { if (this.bc) this.bc.postMessage(data); }

  onMessage(e) {
    const { type, from, fromId, fromName, fromColor, msg, activity } = e.data;
    if (type === 'JOIN' || type === 'HB') {
      this.onlineUsers.set(from.id, { ...from, lastSeen: Date.now() });
      this.renderUsers();
      this.updateBadge();
      if (type === 'JOIN') {
        this.addActivity({ icon: '👋', text: `${from.name} bergabung`, color: from.color });
        this.sendRaw({ type: 'HB', from: this.me() });
      }
    } else if (type === 'LEAVE') {
      if (this.onlineUsers.has(fromId)) {
        this.addActivity({ icon: '🚪', text: `${fromName} keluar`, color: fromColor });
        this.onlineUsers.delete(fromId);
        this.renderUsers();
        this.updateBadge();
      }
    } else if (type === 'MSG') {
      this.appendChatMsg({ ...msg, self: false });
    } else if (type === 'TYPING') {
      this.showTyping(from);
    } else if (type === 'ACTIVITY') {
      this.addActivity(activity);
    }
  }

  renderUsers() {
    const el = document.getElementById('collabUsersList');
    if (!el) return;
    if (this.onlineUsers.size === 0) {
      el.innerHTML = '<div class="sidebar-empty">Buka tab baru untuk mulai berkolaborasi</div>';
      return;
    }
    el.innerHTML = '';
    this.onlineUsers.forEach(u => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex; align-items:center; gap:0.75rem; padding:0.5rem; background:rgba(255,255,255,0.05); border-radius:8px;';
      row.innerHTML = `
        <div class="avatar-sm" style="background:${u.color};">${u.name.charAt(0)}</div>
        <span style="flex:1; font-size:0.9rem; font-weight:500;">${u.name}</span>
        <span style="color:#10b981; font-size:0.8rem;">● Online</span>`;
      el.appendChild(row);
    });
  }

  addActivity({ icon, text, color }) {
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    this.activities.unshift({ icon, text, color, time });
    if (this.activities.length > 50) this.activities.pop();
    this.renderActivity();
  }

  renderActivity() {
    const el = document.getElementById('collabActivity');
    if (!el) return;
    if (this.activities.length === 0) return el.innerHTML = '<div class="sidebar-empty">Belum ada aktivitas</div>';
    el.innerHTML = '';
    this.activities.forEach(a => {
      const item = document.createElement('div');
      item.style.cssText = 'display:flex; align-items:flex-start; gap:0.5rem; padding:0.5rem 0; border-bottom:1px solid var(--border); font-size:0.85rem; color:var(--text-muted);';
      item.innerHTML = `<span>${a.icon}</span><span style="flex:1;">${a.text}</span><span style="font-size:0.75rem; opacity:0.7;">${a.time}</span>`;
      el.appendChild(item);
    });
  }

  appendChatMsg({ userName, text, time, self }) {
    const chat = document.getElementById('chatMessages');
    if (!chat) return;
    const empty = chat.querySelector('.sidebar-empty');
    if (empty) empty.remove();
    const wrap = document.createElement('div');
    wrap.className = 'chat-bubble-wrap ' + (self ? 'self' : 'other');
    wrap.innerHTML = `<div class="chat-author">${self ? 'Anda' : userName} <span style="opacity:0.5; font-size:0.7rem; margin-left:0.3rem">${time}</span></div>
      <div class="chat-text">${this.esc(text)}</div>`;
    chat.appendChild(wrap);
    chat.scrollTop = chat.scrollHeight;
  }

  esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  send() {
    const inp = document.getElementById('chatInput');
    if (!inp || !inp.value.trim()) return;
    const text = inp.value.trim();
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const msg = { userId: this.myId, userName: this.myName, userColor: this.myColor, text, time };
    this.appendChatMsg({ ...msg, self: true });
    this.sendRaw({ type: 'MSG', msg });
    inp.value = '';
  }

  key(e) { if (e.key === 'Enter') this.send(); }
  typing() { this.sendRaw({ type: 'TYPING', from: this.me() }); }

  showTyping(user) {
    const el = document.getElementById('chatTyping');
    if (!el) return;
    this.typingMap.set(user.id, user.name);
    const names = [...new Set(this.typingMap.values())].filter(Boolean);
    el.textContent = names.join(', ') + ' sedang mengetik...';
    el.style.cssText = 'font-size:0.75rem; color:var(--text-muted); font-style:italic; padding:0 1rem;';
    clearTimeout(this.typingMap.get('_t'));
    this.typingMap.set('_t', setTimeout(() => {
      this.typingMap.delete(user.id);
      const remaining = [...this.typingMap.values()].filter(v => v && v !== '_t');
      el.textContent = remaining.length ? remaining.join(', ') + ' sedang mengetik...' : '';
    }, 3000));
  }

  broadcastActivity(text, icon = '✦') {
    const a = { icon, text: `${this.myName}: ${text}`, color: this.myColor };
    this.addActivity(a);
    this.sendRaw({ type: 'ACTIVITY', activity: a });
  }

  updateBadge() {
    const badge = document.getElementById('collabBadge');
    if (badge) badge.textContent = this.onlineUsers.size + 1;
  }
}

class AuthController {
  constructor() {
    this.users = JSON.parse(localStorage.getItem('vizora_users') || '[]');
    this.activeUser = JSON.parse(localStorage.getItem('vizora_active_user') || 'null');
  }

  init() {
    DOMUtil.toggleDisplay('appContainer', true, 'flex');

    if (this.activeUser) {
      this.loginSuccess(this.activeUser, false);
    } else {
      this.setGuestMode();
    }

    window.App.init();
  }

  setGuestMode() {
    const uName = document.getElementById('sidebarName');
    const uAv = document.getElementById('sidebarAvatar');
    const uPlan = document.getElementById('sidebarPlan');
    if (uName) uName.innerText = 'Guest Mode';
    if (uPlan) uPlan.innerText = 'Klik untuk Login';
    if (uAv) {
      uAv.innerText = 'G';
      uAv.style.background = 'var(--bg-hover)';
    }
    DOMUtil.toggleDisplay('logoutBtn', false);

    if (window.Collab) {
      window.Collab.myName = 'Guest ' + Math.floor(Math.random() * 1000);
      window.Collab.updateMyAvatar('collabMyAvatar', 'collabMyName');
    }
  }

  handleUserClick() {
    if (!this.activeUser) {
      DOMUtil.toggleDisplay('authPage', true, 'flex');
    }
  }

  toggleMode(mode) {
    DOMUtil.toggleDisplay('loginForm', mode === 'login');
    DOMUtil.toggleDisplay('registerForm', mode === 'register');
    document.querySelector('.auth-title').innerText = mode === 'login' ? 'Welcome to VIZORA' : 'Buat Akun VIZORA';
    document.querySelector('.auth-subtitle').innerText = mode === 'login' ? 'Masuk ke ruang kerja desain Anda' : 'Bergabung dan buat karya epik';
  }

  register() {
    const name = DOMUtil.getVal('regName').trim();
    const email = DOMUtil.getVal('regEmail').trim();
    const pass = DOMUtil.getVal('regPass').trim();

    if (!name || !email || !pass) return Toast.show('⚠️ Harap isi semua field pendaftaran');
    if (this.users.find(u => u.email === email)) return Toast.show('⚠️ Email sudah terdaftar!');

    const newUser = { id: Date.now(), name, email, pass, avatarBg: this.getRandomColor() };
    this.users.push(newUser);
    localStorage.setItem('vizora_users', JSON.stringify(this.users));

    Toast.show('✅ Registrasi berhasil! Silakan masuk.');
    this.toggleMode('login');
  }

  login() {
    const email = DOMUtil.getVal('loginEmail').trim();
    const pass = DOMUtil.getVal('loginPass').trim();

    if (!email || !pass) return Toast.show('⚠️ Masukkan email dan password');

    const user = this.users.find(u => u.email === email && u.pass === pass);
    if (!user) return Toast.show('❌ Email atau password salah!');

    this.loginSuccess(user, true);
  }

  loginSuccess(user, showToast) {
    this.activeUser = user;
    localStorage.setItem('vizora_active_user', JSON.stringify(user));

    const uName = document.getElementById('sidebarName');
    const uAv = document.getElementById('sidebarAvatar');
    const uPlan = document.getElementById('sidebarPlan');
    if (uName) uName.innerText = user.name;
    if (uPlan) uPlan.innerText = 'Pro Plan';
    if (uAv) {
      uAv.innerText = user.name.charAt(0).toUpperCase();
      uAv.style.background = user.avatarBg;
    }

    if (window.Collab) {
      window.Collab.myName = user.name;
      window.Collab.myColor = user.avatarBg;
      window.Collab.updateMyAvatar('collabMyAvatar', 'collabMyName');
      window.Collab.updateMyAvatar('topbarAvatar', null);
    }

    DOMUtil.toggleDisplay('logoutBtn', true, 'flex');
    DOMUtil.toggleDisplay('authPage', false);
    if (showToast) Toast.show(`👋 Selamat datang kembali, ${user.name}!`);
  }

  logout() {
    this.activeUser = null;
    localStorage.removeItem('vizora_active_user');
    this.setGuestMode();
    DOMUtil.toggleDisplay('authPage', true, 'flex');
    Toast.show('🔒 Anda telah keluar dari sesi.');
    document.getElementById('loginPass').value = '';
  }

  getRandomColor() {
    const colors = ['#7c6dfa', '#f25f8c', '#38d9c0', '#ffd166', '#06d6a0', '#ef476f', '#a78bfa', '#fb923c'];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}

class AppController {
  constructor(store, themeCtrl, editorCtrl, aiGen, tplCtrl, collabCtrl) {
    this.store = store;
    this.themeCtrl = themeCtrl;
    this.editorCtrl = editorCtrl;
    this.aiGen = aiGen;
    this.tplCtrl = tplCtrl;
    this.collabCtrl = collabCtrl;
  }
  init() {
    this.go('dashboard');
    this.themeCtrl.apply();
    this.editorCtrl.init();
    this.aiGen.init();
    this.tplCtrl.render();
    this.collabCtrl.init();

    if (!localStorage.getItem('vizora_onboarded')) {
      DOMUtil.toggleDisplay('onboarding', true, 'flex');
    }

    if (window.Storage) window.Storage.renderDash();
  }
  go(pageId) {
    this.store.page = pageId;
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.page === pageId));
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));

    const targetPage = document.getElementById(`page-${pageId}`);
    if (targetPage) targetPage.classList.add('active');

    const bcText = document.querySelector(`.nav-item[data-page="${pageId}"] span`)?.innerText || 'Dashboard';
    const bcEl = document.getElementById('bcPage');
    if (bcEl) bcEl.innerText = bcText;

    DOMUtil.toggleDisplay('editorTools', pageId === 'editor', 'flex');
    DOMUtil.toggleDisplay('saveBtn', pageId === 'editor');
    DOMUtil.toggleDisplay('exportBtn', pageId === 'editor');

    if (window.innerWidth <= 768) this.toggleSidebar(false);
  }
  toggleSidebar(force) {
    const sidebar = document.getElementById('sidebar');
    this.store.sidebarOpen = typeof force === 'boolean' ? force : !this.store.sidebarOpen;
    if (this.store.sidebarOpen) sidebar.classList.add('open');
    else sidebar.classList.remove('open');
  }
}

// ==========================================
// 3. Module Initialization & Global Export
// ==========================================

const store = new StateStore();
const themeCtrl = new ThemeController(store);
const collabCtrl = new CollaborationManager();
const editorCtrl = new EditorController(collabCtrl);
const aiGen = new AIGenerator(collabCtrl);
const tplCtrl = new TemplateManager();
const appCtrl = new AppController(store, themeCtrl, editorCtrl, aiGen, tplCtrl, collabCtrl);
const authCtrl = new AuthController();

// Exporting to window to keep HTML inline handlers working flawlessly
window.App = appCtrl;
window.Auth = authCtrl;
window.Theme = themeCtrl;
window.Editor = editorCtrl;
window.AIGen = aiGen;
window.Templates = tplCtrl;
window.Collab = collabCtrl;

window.Modal = {
  open: (title, bodyHTML) => {
    document.getElementById('modalTitle').innerText = title;
    document.getElementById('modalBody').innerHTML = bodyHTML;
    DOMUtil.toggleDisplay('overlay', true);
    DOMUtil.toggleDisplay('modal', true);
  },
  close: () => {
    DOMUtil.toggleDisplay('overlay', false);
    DOMUtil.toggleDisplay('modal', false);
  }
};

window.Storage = {
  save: () => {
    const stage = document.getElementById('canvasStage');
    if (!stage) return;
    const projData = {
      id: Date.now(),
      name: 'Project ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      html: stage.innerHTML,
      bgColor: stage.style.backgroundColor || '#ffffff',
      w: stage.style.width || '800px',
      h: stage.style.height || '600px'
    };

    let projs = JSON.parse(localStorage.getItem('vizora_projects') || '[]');
    projs.unshift(projData);
    localStorage.setItem('vizora_projects', JSON.stringify(projs));
    Toast.show('💾 Proyek berhasil disimpan ke Dashboard!');
    window.Storage.renderDash();
  },
  renderDash: () => {
    const grid = document.getElementById('projectsGrid');
    const recents = document.getElementById('sidebarRecents');
    const statProj = document.getElementById('statProj');
    if (!grid || !recents) return;

    const projs = JSON.parse(localStorage.getItem('vizora_projects') || '[]');
    if (statProj) statProj.innerText = projs.length;

    if (projs.length === 0) {
      grid.innerHTML = '<div class="empty-state"><div class="empty-icon">🎨</div><div class="empty-text">Belum ada proyek tersimpan.<br>Buat desain pertamamu!</div></div>';
      recents.innerHTML = '<div class="sidebar-empty">Belum ada proyek</div>';
      return;
    }

    grid.innerHTML = '';
    recents.innerHTML = '';

    projs.forEach(p => {
      grid.innerHTML += `
        <div class="tpl-card" onclick="window.Storage.load(${p.id})">
          <div class="tpl-thumb" style="background: ${p.bgColor}; position: relative; overflow: hidden;">
            <div style="transform: scale(0.25); transform-origin: top left; pointer-events: none; width: 1000px; height: 1000px;">
              ${p.html}
            </div>
          </div>
          <div class="tpl-info">
            <div class="tpl-name">${p.name}</div>
            <div class="tpl-cat">Tersimpan</div>
          </div>
        </div>
      `;
      recents.innerHTML += `
        <div style="font-size: 0.8rem; padding: 0.5rem; background: rgba(255,255,255,0.05); border-radius: 4px; cursor: pointer; border: 1px solid var(--border); color: var(--text-muted); margin-bottom: 0.25rem;" onclick="window.Storage.load(${p.id})">
          📄 ${p.name}
        </div>
      `;
    });
  },
  load: (id) => {
    const projs = JSON.parse(localStorage.getItem('vizora_projects') || '[]');
    const p = projs.find(x => x.id === id);
    if (p) {
      const stage = document.getElementById('canvasStage');
      if (stage) {
        stage.innerHTML = p.html;
        stage.style.backgroundColor = p.bgColor;
        stage.style.width = p.w;
        stage.style.height = p.h;
        // Re-attach setup element for dragging
        stage.querySelectorAll('.canvas-el').forEach(el => window.Editor.setupElement(el));
      }
      window.App.go('editor');
      Toast.show('📂 Proyek berhasil dimuat');
    }
  }
};

window.ExportM = {
  show: () => {
    const stage = document.getElementById('canvasStage');
    if (!stage) return Toast.show('⚠️ Buka editor untuk mengekspor');

    const modalHtml = `
      <div style="text-align: center; padding: 1rem 0;">
        <div style="font-size: 3rem; margin-bottom: 1rem;">⬇️</div>
        <p style="color: var(--text-muted); margin-bottom: 2rem;">Pilih format eksport untuk desain Anda:</p>
        <div style="display: flex; gap: 1rem;">
          <button class="btn-primary-sm" style="flex:1" onclick="window.ExportM.execute('PNG')">🖼 Gambar PNG</button>
          <button class="btn-outline-sm" style="flex:1" onclick="window.ExportM.execute('JSON')">📄 Data JSON</button>
        </div>
      </div>
    `;
    window.Modal.open('Export Design', modalHtml);
  },
  execute: (type) => {
    window.Modal.close();
    const stage = document.getElementById('canvasStage');

    if (type === 'JSON') {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
        html: stage.innerHTML,
        bgColor: stage.style.backgroundColor,
        width: stage.style.width,
        height: stage.style.height
      }));
      const dlAnchorElem = document.createElement('a');
      dlAnchorElem.setAttribute("href", dataStr);
      dlAnchorElem.setAttribute("download", "vizora_project.json");
      dlAnchorElem.click();
      Toast.show(`✅ Berhasil mengunduh JSON Project!`);
    } else if (type === 'PNG') {
      Toast.show('⏳ Memproses render PNG...');

      const clone = stage.cloneNode(true);
      clone.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));

      const width = stage.offsetWidth;
      const height = stage.offsetHeight;

      const svgData = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
          <foreignObject width="100%" height="100%">
            <div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px; height:${height}px; background:${stage.style.backgroundColor || '#ffffff'}; position: relative; font-family: Inter, sans-serif; overflow: hidden;">
              ${clone.innerHTML}
            </div>
          </foreignObject>
        </svg>
      `;

      const img = new Image();
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);

        try {
          const imgUri = canvas.toDataURL('image/png');
          const a = document.createElement('a');
          a.download = 'vizora_export.png';
          a.href = imgUri;
          a.click();
          Toast.show(`✅ Desain PNG berhasil diunduh!`);
        } catch (e) {
          Toast.show('⚠️ Error Render: Image CORS restriction. JSON alternative required.');
        }
      };

      img.onerror = () => Toast.show('❌ Gagal merender SVG DOM ke PNG.');
      img.src = url;
    }

    window.Collab.broadcastActivity(`Mengunduh desain sebagai ${type}`);
  }
};

window.Onboard = {
  step: 1,
  next() {
    this.step++;
    if (this.step > 3) return this.skip();
    document.getElementById('obStep').innerText = `${this.step}/3`;
    document.querySelectorAll('.ob-dot').forEach((d, i) => d.classList.toggle('active', i === this.step - 1));
    if (this.step === 2) {
      document.getElementById('obIcon').innerText = '✏️';
      document.getElementById('obTitle').innerText = 'Editor Fleksibel';
      document.getElementById('obDesc').innerText = 'Edit hasil AI atau buat dari awal dengan kanvas drag & drop.';
    } else if (this.step === 3) {
      document.getElementById('obIcon').innerText = '👥';
      document.getElementById('obTitle').innerText = 'Kolaborasi Real-time';
      document.getElementById('obDesc').innerText = 'Kerja bareng tim dalam satu ruang desain yang sama.';
      document.getElementById('obNext').innerText = 'Mulai →';
    }
  },
  skip() {
    DOMUtil.toggleDisplay('onboarding', false);
    localStorage.setItem('vizora_onboarded', 'true');
    Toast.show('👋 Selamat berkarya di Vizora!');
  }
};

// Application Bootstrap
window.addEventListener('DOMContentLoaded', () => window.Auth.init());
