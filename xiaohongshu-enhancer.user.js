// ==UserScript==
// @name         小红书网页版体验增强
// @name:en      Xiaohongshu Web Enhancer
// @namespace    https://github.com/waynegeng/xiaohongshu-web-enhancer
// @version      1.8.0
// @description  自定义侧边栏、隐藏推荐标签、视频自动倍速、自动开启声音，右上角折叠式设置面板
// @description:en  Custom sidebar & recommendation tabs, auto video speed, auto unmute, collapsible settings panel
// @author       waynegeng
// @homepageURL  https://github.com/waynegeng/xiaohongshu-web-enhancer
// @supportURL   https://github.com/waynegeng/xiaohongshu-web-enhancer/issues
// @source       https://github.com/waynegeng/xiaohongshu-web-enhancer
// @downloadURL  https://raw.githubusercontent.com/waynegeng/xiaohongshu-web-enhancer/main/xiaohongshu-enhancer.user.js
// @updateURL    https://raw.githubusercontent.com/waynegeng/xiaohongshu-web-enhancer/main/xiaohongshu-enhancer.user.js
// @icon         https://www.xiaohongshu.com/favicon.ico
// @match        https://www.xiaohongshu.com/*
// @match        http://www.xiaohongshu.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @run-at       document-end
// @noframes
// @license      MIT
// ==/UserScript==

(function () {
  'use strict';

  console.log('[XHS-Enh] 脚本已加载 (v1.8.0)');

  /* ============================================================
   * 1. 常量与默认设置
   * ============================================================ */
  const KEY = 'xhsEnhSettings';
  const CUSTOM_CLS = 'xhs-enh-custom';                 // 自定义链接项目的标记类
  const CUSTOM_CONTAINER_CLS = 'xhs-enh-custom-container'; // 自定义链接容器

  const DEFAULTS = {
    sidebar: {
      hidden: [],        // 要隐藏的侧边栏项目（关键词，子串匹配）
      customLinks: [],   // 自定义链接 [{ emoji, title, url }]
      openInNewTab: true // 自定义链接是否新标签页打开
    },
    tabs: {
      hidden: [],        // 要隐藏的推荐标签（关键词，子串匹配）
      hideAll: false     // 隐藏整行推荐标签（整个标签栏）
    },
    video: {
      speedEnabled: true, // 自动倍速开关
      rate: 1.5,          // 倍速值
      longOnly: false,    // 仅对长视频生效
      longMinSec: 60,     // 长视频阈值（秒）
      unmuteEnabled: true,// 播放时自动取消静音
      volume: 1           // 取消静音后的音量
    },
    ui: {
      sidebarCollapsed: false, // 面板「侧边栏」分组是否折叠
      tabsCollapsed: true,     // 面板「推荐标签」分组是否折叠
      videoCollapsed: true     // 面板「视频播放」分组是否折叠
    }
  };

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  /* ============================================================
   * 2. 设置读写（GM 存储，带 localStorage 兜底）
   * ============================================================ */
  let settings = loadSettings();

  function loadSettings() {
    let saved = null;
    try { saved = GM_getValue(KEY, null); } catch (e) { /* ignore */ }
    if (saved == null) {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) saved = JSON.parse(raw);
      } catch (e) { /* ignore */ }
    }
    return deepMerge(DEFAULTS, saved);
  }

  function saveSettings() {
    try { GM_setValue(KEY, settings); } catch (e) { /* ignore */ }
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
  }

  function deepMerge(base, over) {
    const out = JSON.parse(JSON.stringify(base));
    if (!over || typeof over !== 'object') return out;
    for (const k of Object.keys(over)) {
      const v = over[k];
      if (v && typeof v === 'object' && !Array.isArray(v) &&
          out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
        out[k] = Object.assign({}, out[k], v);
      } else {
        out[k] = v;
      }
    }
    return out;
  }

  /* ============================================================
   * 3. 侧边栏：定位 / 隐藏项目 / 自定义链接
   * ============================================================ */

  // 侧边栏真实结构（用户提供）：
  //   li(行) > a.link-wrapper > [svg图标, span.channel(文字), 角标(如 "ai")…]
  // 定位侧边栏根：从第一个 a.link-wrapper 向上回溯，取最外层仍满足
  // “窄且高”（宽 ≤ 320px 且高 ≥ 200px）的容器，避免误伤整页容器。
  function findSidebarRoot() {
    const link = document.querySelector('a.link-wrapper');
    if (!link) return null;
    let best = null;
    let cur = link.parentElement;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const r = cur.getBoundingClientRect();
      if (r.width > 0 && r.width <= 320 && r.height >= 200) best = cur;
      cur = cur.parentElement;
    }
    return best;
  }

  // 侧边栏里的 .channel 标签（推荐标签行也使用 .channel，必须用 a.link-wrapper 区分）
  function channelItems() {
    const list = [];
    document.querySelectorAll('.channel').forEach((ch) => {
      if (ch.classList.contains(CUSTOM_CLS)) return;
      if (!ch.closest('a.link-wrapper')) return;
      list.push(ch);
    });
    return list;
  }

  function channelLabel(ch) {
    const t = ch.textContent || '';
    return t.replace(/\s+/g, ' ').trim();
  }

  function scanLabels() {
    const seen = [];
    channelItems().forEach((ch) => {
      const label = channelLabel(ch);
      if (label && !seen.includes(label)) seen.push(label);
    });
    return seen;
  }

  // 从文字标签向上回溯，返回“父级里出现第 2 个 .channel 标签”之前的那一层（整行）
  function itemRootOf(el) {
    const left = findSidebarRoot();
    let cur = el;
    while (cur && cur.parentElement) {
      const parent = cur.parentElement;
      if (parent === document.body || parent === document.documentElement || parent === left) return cur;
      if (parent.querySelectorAll('.channel').length > 1) return cur;
      cur = parent;
    }
    return cur;
  }

  const hiddenByUs = new WeakSet();

  function applySidebar() {
    const keywords = settings.sidebar.hidden.map((k) => String(k).trim()).filter(Boolean);
    const rootLabels = new Map();
    channelItems().forEach((ch) => {
      const root = itemRootOf(ch);
      if (!rootLabels.has(root)) rootLabels.set(root, []);
      rootLabels.get(root).push(channelLabel(ch));
    });
    rootLabels.forEach((labels, root) => {
      const hide = labels.some((label) => keywords.some((k) => label.includes(k)));
      if (hide) {
        root.style.setProperty('display', 'none', 'important');
        hiddenByUs.add(root);
      } else if (hiddenByUs.has(root)) {
        root.style.removeProperty('display');
        hiddenByUs.delete(root);
      }
    });
    renderCustomLinks();
  }

  function buildCustomItem(link) {
    const ch = document.createElement('div');
    ch.className = 'channel ' + CUSTOM_CLS;
    ch.title = link.title || link.url || '';
    const a = document.createElement('a');
    a.className = 'link xhs-enh-custom-link';
    a.href = link.url || '#';
    if (settings.sidebar.openInNewTab) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    const em = document.createElement('span');
    em.className = 'xhs-enh-custom-emoji';
    em.textContent = link.emoji || '🔗';
    const ti = document.createElement('span');
    ti.className = 'xhs-enh-custom-title';
    ti.textContent = link.title || '自定义链接';
    a.appendChild(em);
    a.appendChild(ti);
    ch.appendChild(a);
    return ch;
  }

  function renderCustomLinks() {
    const left = findSidebarRoot();
    if (!left) return;
    const sig = JSON.stringify(settings.sidebar.customLinks) + '|' + settings.sidebar.openInNewTab;
    let cont = left.querySelector('.' + CUSTOM_CONTAINER_CLS);
    if (!cont) {
      cont = document.createElement('div');
      cont.className = 'channel-container ' + CUSTOM_CONTAINER_CLS;
      const ccs = left.querySelectorAll('.channel-container');
      const last = ccs[ccs.length - 1];
      if (last && last.nextSibling) {
        left.insertBefore(cont, last.nextSibling);
      } else if (left.lastElementChild) {
        left.insertBefore(cont, left.lastElementChild);
      } else {
        left.appendChild(cont);
      }
    }
    if (cont.dataset.sig !== sig) {
      cont.dataset.sig = sig;
      cont.replaceChildren();
      settings.sidebar.customLinks.forEach((link) => {
        if (!link || (!link.title && !link.url)) return;
        cont.appendChild(buildCustomItem(link));
      });
    }
  }

  function invalidateCustomLinks() {
    const left = findSidebarRoot();
    const cont = left && left.querySelector('.' + CUSTOM_CONTAINER_CLS);
    if (cont) cont.dataset.sig = '';
    renderCustomLinks();
  }

  /* ============================================================
   * 4. 推荐标签（首页顶部标签行）
   * ============================================================ */

  // 已知推荐标签名（精确命中名单最可靠）
  const TAB_NAMES = ['推荐', '穿搭', '美食', '美妆', '彩妆', '护肤', '家居', '家装', '旅行', '出行',
    '户外', '运动', '健身', '萌宠', '宠物', '搞笑', '情感', '明星', '二次元', '知识',
    '科技', '数码', '游戏', '职场', '校园', '母婴', '育儿', '健康', '摄影', '汽车',
    '教育', '影视', '剧集', '综艺', '电影', '音乐', '时尚', '设计', '手作', '艺术',
    '学习', '生活', '测评', '攻略', '灵感', '本地', '读书', '绘画', '舞蹈', '历史',
    '人文', '科学', '编程', '财经', '体育', '足球', '篮球', '视频', '直播', '世界杯',
    '附近', '同城', '购物', '看世界', '新奇特'];

  // 2~4 字的短文本（含中文/字母/数字），配合 channel/category/tab 类名兜底识别新标签
  const CJK_SHORT = /^[\u4e00-\u9fa5A-Za-z0-9·]{2,4}$/;

  // 标签行中单个标签的“整块”元素：向上回溯到“父级有 ≥2 个同标签兄弟”的一层
  function tabRowOf(el) {
    let cur = el;
    while (cur && cur.parentElement) {
      const p = cur.parentElement;
      if (p === document.body || p === document.documentElement) return cur;
      let same = 0;
      for (const s of p.children) {
        if (s !== cur && s.tagName === cur.tagName) same++;
      }
      if (same >= 2) return cur;
      cur = p;
    }
    return cur;
  }

  function findTabItems() {
    const left = findSidebarRoot();
    const cands = [];
    document.querySelectorAll('a, button, li, span, [role="tab"], [class*="channel"], [class*="category"], [class*="tab"]')
      .forEach((el) => {
        if (left && left.contains(el)) return;   // 排除侧边栏
        if (el.closest('a.link-wrapper')) return; // 排除侧边栏行
        const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!t) return;
        // 精确命中已知名单，或 2~4 字短文本且自身类名含 channel/category/tab（兜底识别新标签）
        const isKnown = TAB_NAMES.includes(t);
        const clsOk = typeof el.className === 'string' && /(channel|category|tab)/i.test(el.className);
        if (!isKnown && !(CJK_SHORT.test(t) && clsOk)) return;
        cands.push(el);
      });

    // 去掉互为祖先后代中的祖先，只保留最内层命中
    const set = new Set(cands);
    const leafs = cands.filter((el) => {
      let p = el.parentElement;
      while (p) {
        if (set.has(p)) return false;
        p = p.parentElement;
      }
      return true;
    });

    // 标签名取自精确命中的叶子元素（避免整行副文案串味）；
    // 同一行出现多个命中时，优先取已知名单里的名字
    const rowMap = new Map();
    leafs.forEach((el) => {
      const row = tabRowOf(el);
      const label = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const prev = rowMap.get(row);
      if (!prev || (!TAB_NAMES.includes(prev) && TAB_NAMES.includes(label))) rowMap.set(row, label);
    });

    // 按行的父容器分组，取兄弟最多的一组
    const byContainer = new Map();
    rowMap.forEach((label, row) => {
      const cont = row.parentElement;
      if (!cont) return;
      if (!byContainer.has(cont)) byContainer.set(cont, []);
      byContainer.get(cont).push({ row, label });
    });
    let best = null;
    byContainer.forEach((rows) => { if (!best || rows.length > best.length) best = rows; });
    if (!best || best.length < 3) return [];

    // 校验：标签行必须横向排列（同一水平线）
    const r1 = best[0].row.getBoundingClientRect();
    const r2 = best[1].row.getBoundingClientRect();
    if (Math.abs(r1.top - r2.top) >= 10) return [];
    return best;
  }

  function scanTabLabels() {
    const seen = [];
    findTabItems().forEach((p) => {
      if (p.label && !seen.includes(p.label)) seen.push(p.label);
    });
    return seen;
  }

  const tabHiddenByUs = new WeakSet();
  let hiddenTabContainer = null;

  function applyTabs() {
    const items = findTabItems();

    // 整行隐藏（整个标签栏）
    const cont = items.length ? items[0].row.parentElement : null;
    if (settings.tabs.hideAll) {
      if (cont && cont !== hiddenTabContainer) {
        if (hiddenTabContainer) hiddenTabContainer.style.removeProperty('display');
        cont.style.setProperty('display', 'none', 'important');
        hiddenTabContainer = cont;
      }
    } else if (hiddenTabContainer) {
      hiddenTabContainer.style.removeProperty('display');
      hiddenTabContainer = null;
    }

    // 单个标签隐藏
    const keywords = settings.tabs.hidden.map((k) => String(k).trim()).filter(Boolean);
    items.forEach((p) => {
      const hide = keywords.some((k) => p.label.includes(k));
      if (hide) {
        p.row.style.setProperty('display', 'none', 'important');
        tabHiddenByUs.add(p.row);
      } else if (tabHiddenByUs.has(p.row)) {
        p.row.style.removeProperty('display');
        tabHiddenByUs.delete(p.row);
      }
    });
  }

  /* ============================================================
   * 5. 页面级样式注入
   * ============================================================ */
  function injectPageCss() {
    const st = document.createElement('style');
    st.textContent = [
      '.' + CUSTOM_CONTAINER_CLS + ' { margin-top: 6px; }',
      '.xhs-enh-custom-link { display: flex; align-items: center; }',
      '.xhs-enh-custom-emoji { margin-right: 6px; font-size: 14px; line-height: 1; }'
    ].join('\n');
    document.documentElement.appendChild(st);
  }

  /* ============================================================
   * 6. 视频自动倍速 / 自动开启声音
   * ============================================================ */

  function isMainPlayer(v) {
    const inNoteItem = !!v.closest('.note-item');
    const inDetail = !!v.closest('.note-detail');
    if (inNoteItem && !inDetail) return false; // 信息流悬停预览
    if (v.closest('.xgplayer, .note-detail, .video-container, [class*="player"]')) return true;
    const r = v.getBoundingClientRect();
    return r.width >= 360 || r.height >= 300;
  }

  function videoDuration(v) {
    const d = parseFloat(v.dataset.xhsEnhDur);
    if (isFinite(d)) return d;
    if (isFinite(v.duration) && v.duration > 0) return v.duration;
    return NaN;
  }

  function shouldSpeed(v) {
    if (!settings.video.speedEnabled) return false;
    if (!settings.video.longOnly) return true;
    const d = videoDuration(v);
    if (!isFinite(d)) return false;
    return d >= settings.video.longMinSec;
  }

  function applyRate(v) {
    const r = clamp(settings.video.rate, 0.25, 16);
    try { if (v.playbackRate !== r) v.playbackRate = r; } catch (e) { /* ignore */ }
    try { if (v.defaultPlaybackRate !== r) v.defaultPlaybackRate = r; } catch (e) { /* ignore */ }
  }

  function forceUnmute(v) {
    try {
      v.muted = false;
      const vol = clamp(settings.video.volume, 0, 1);
      if (vol > 0) v.volume = vol;
    } catch (e) { /* ignore */ }
  }

  function unmuteWithRetry(v) {
    forceUnmute(v);
    [400, 1200].forEach((ms) => {
      setTimeout(() => {
        if (!settings.video.unmuteEnabled) return;
        if (!v.isConnected || v.paused) return;
        forceUnmute(v);
      }, ms);
    });
  }

  function onVideoPlay(v) {
    if (!isMainPlayer(v)) return;
    if (shouldSpeed(v)) applyRate(v);
    if (settings.video.unmuteEnabled) unmuteWithRetry(v);
  }

  function setupVideo(v) {
    if (v.dataset.xhsEnh) return;
    v.dataset.xhsEnh = '1';
    if (isFinite(v.duration) && v.duration > 0) v.dataset.xhsEnhDur = String(v.duration);
    v.addEventListener('loadedmetadata', () => {
      if (isFinite(v.duration)) v.dataset.xhsEnhDur = String(v.duration);
    });
    v.addEventListener('durationchange', () => {
      if (isFinite(v.duration)) v.dataset.xhsEnhDur = String(v.duration);
    });
    v.addEventListener('play', () => onVideoPlay(v));
    v.addEventListener('ratechange', () => {
      if (shouldSpeed(v) && v.playbackRate !== settings.video.rate) applyRate(v);
    });
  }

  function scanVideos() {
    document.querySelectorAll('video:not([data-xhs-enh])').forEach(setupVideo);
  }

  function enforceVideoLoop() {
    document.querySelectorAll('video[data-xhs-enh]').forEach((v) => {
      if (v.paused) return;
      if (!isMainPlayer(v)) return;
      if (shouldSpeed(v)) applyRate(v);
    });
  }

  /* ============================================================
   * 7. 可视化设置面板（Shadow DOM，右上角，折叠分组）
   * ============================================================ */

  const host = document.createElement('div');
  host.id = 'xhs-enh-host';
  const shadow = host.attachShadow({ mode: 'open' });
  document.documentElement.appendChild(host);

  const PANEL_CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; margin: 0; padding: 0;
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif; }
    .btn-toggle {
      position: fixed; top: 32px; right: 14px; width: 40px; height: 40px;
      border-radius: 50%; border: none; cursor: pointer;
      background: linear-gradient(135deg, #ff2442, #ff6a3c);
      color: #fff; font-size: 18px; line-height: 1;
      box-shadow: 0 4px 14px rgba(255, 36, 66, .45);
      z-index: 2147483000; opacity: .88;
      transition: transform .18s ease, opacity .18s ease;
    }
    .btn-toggle:hover { opacity: 1; transform: rotate(40deg); }
    .panel {
      position: fixed; top: 80px; right: 14px; width: 356px;
      max-width: calc(100vw - 28px); max-height: calc(100vh - 130px);
      overflow-y: auto; background: #fff; color: #222;
      border-radius: 14px; box-shadow: 0 12px 40px rgba(0, 0, 0, .3);
      z-index: 2147483000; padding: 14px 16px; font-size: 13px;
      display: none;
    }
    .panel.open { display: block; }
    .panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2px; }
    .panel-title { font-size: 15px; font-weight: 700; color: #ff2442; }
    .close { border: none; background: none; cursor: pointer; font-size: 15px; color: #999; padding: 2px 4px; }
    .close:hover { color: #ff2442; }
    .sec { border-top: 1px solid #f2f2f2; padding: 6px 0 4px; }
    .sec-title {
      display: flex; align-items: center; gap: 4px; width: 100%;
      border: none; background: none; cursor: pointer; text-align: left;
      font-size: 13px; font-weight: 600; color: #ff2442;
      padding: 6px 0; user-select: none;
    }
    .sec-title:hover { opacity: .75; }
    .chev { display: inline-block; width: 12px; font-size: 10px; line-height: 1; }
    .sub { color: #999; font-size: 12px; margin: 6px 0 2px; }
    .row { display: flex; align-items: center; gap: 8px; margin: 8px 0; flex-wrap: wrap; }
    .lab { color: #555; white-space: nowrap; }
    .val { min-width: 44px; text-align: right; color: #ff2442; font-weight: 600; }
    .chk { display: flex; align-items: center; gap: 6px; margin: 7px 0; cursor: pointer; user-select: none; color: #333; }
    .chk input { margin: 0; accent-color: #ff2442; }
    input[type=range] { flex: 1; min-width: 90px; accent-color: #ff2442; }
    input[type=text], input[type=number] {
      border: 1px solid #ddd; border-radius: 6px; padding: 5px 8px;
      font-size: 12px; outline: none; background: #fff; color: #222;
    }
    input[type=text]:focus, input[type=number]:focus { border-color: #ff2442; }
    input[type=number] { width: 76px; }
    input:disabled { opacity: .45; }
    button { border: 1px solid #ff2442; background: #ff2442; color: #fff; border-radius: 6px; padding: 5px 12px; cursor: pointer; font-size: 12px; }
    button:hover { opacity: .85; }
    button.ghost { background: #fff; color: #ff2442; }
    button.mini { padding: 2px 8px; }
    button.danger { background: #fff; color: #ff2442; }
    .quick { gap: 4px; }
    .quick button { padding: 3px 9px; }
    .hid-list { max-height: 160px; overflow-y: auto; border: 1px solid #f0f0f0; border-radius: 8px; padding: 4px 8px; }
    .hid-list .chk { margin: 4px 0; font-size: 12px; }
    .muted { color: #bbb; font-size: 12px; padding: 4px 0; }
    .link-row { display: flex; gap: 6px; margin: 6px 0; align-items: center; }
    .inp-emoji { width: 46px; flex: 0 0 46px; text-align: center; }
    .inp-title { flex: 1 1 90px; min-width: 0; }
    .inp-url { flex: 2 1 150px; min-width: 0; }
    .foot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
    .foot .hint { flex-basis: 100%; }
    .hint { color: #22a06b; font-size: 12px; }
    .panel::-webkit-scrollbar { width: 8px; }
    .panel::-webkit-scrollbar-thumb { background: #ffc2cc; border-radius: 4px; }
  `;

  // 极简 DOM 构建助手
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (['checked', 'value', 'href', 'target', 'rel', 'placeholder', 'type', 'min', 'max', 'step', 'title'].includes(k)) el[k] = v;
      else el.setAttribute(k, v);
    }
    (children || []).flat().forEach((c) => {
      if (c == null) return;
      el.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return el;
  }

  // 折叠分组：标题 + 内容体
  function makeSection(key, titleText, contentNodes) {
    const chev = h('span', { class: 'chev', id: 'chev' + key, text: '▾' });
    const title = h('button', {
      class: 'sec-title', type: 'button', title: '点击展开 / 收起',
      onclick: () => toggleSec(key)
    }, chev, ' ' + titleText);
    const body = h('div', { class: 'sec-body', id: 'body' + key }, contentNodes);
    return h('div', { class: 'sec' }, title, body);
  }

  function buildPanel() {
    const btnToggle = h('button', { class: 'btn-toggle', title: '小红书体验增强', text: '⚙' });
    Object.assign(btnToggle.style, {
      position: 'fixed', top: '32px', right: '14px', width: '40px', height: '40px',
      borderRadius: '50%', border: 'none', cursor: 'pointer', zIndex: '2147483000',
      background: '#ff2442', color: '#fff', fontSize: '18px', lineHeight: '1',
      boxShadow: '0 4px 14px rgba(255, 36, 66, .45)', opacity: '.88'
    });

    btnToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePanel();
    });

    const panel = h('div', { class: 'panel' },
      h('div', { class: 'panel-head' },
        h('span', { class: 'panel-title', text: '⚙ 小红书体验增强' }),
        h('button', { class: 'close', text: '✕', onclick: (e) => { e.stopPropagation(); togglePanel(false); } })
      ),
      makeSection('sidebar', '📌 侧边栏', [
        h('div', { class: 'sub', text: '隐藏项目：勾选即隐藏整行（含图标），取消勾选恢复' }),
        h('div', { class: 'hid-list', id: 'hiddenList' }),
        h('div', { class: 'row' },
          h('input', { type: 'text', id: 'kwInput', placeholder: '手动输入关键词，如：购物' }),
          h('button', { text: '添加', onclick: onKwAdd })
        ),
        h('div', { class: 'sub', text: '自定义链接（显示在侧边栏项目下方）' }),
        h('div', { id: 'linkList' }),
        h('div', { class: 'row' },
          h('button', { class: 'ghost', text: '＋ 添加链接', onclick: onLinkAdd })
        ),
        h('label', { class: 'chk' },
          h('input', { type: 'checkbox', id: 'newTab' }),
          ' 自定义链接在新标签页打开'
        )
      ]),
      makeSection('tabs', '🏷️ 推荐标签', [
        h('label', { class: 'chk' },
          h('input', { type: 'checkbox', id: 'hideAllTabs' }),
          ' 隐藏整行推荐标签（整个标签栏）'
        ),
        h('div', { class: 'sub', text: '隐藏单个标签（如：穿搭、美食）：勾选即隐藏' }),
        h('div', { class: 'hid-list', id: 'tabHiddenList' }),
        h('div', { class: 'row' },
          h('input', { type: 'text', id: 'tabKwInput', placeholder: '手动输入标签名，如：美食' }),
          h('button', { text: '添加', onclick: onTabKwAdd })
        )
      ]),
      makeSection('video', '▶️ 视频播放', [
        h('label', { class: 'chk' },
          h('input', { type: 'checkbox', id: 'speedEnabled' }),
          ' 开启自动倍速'
        ),
        h('div', { class: 'row' },
          h('span', { class: 'lab', text: '倍速' }),
          h('input', { type: 'range', id: 'rateRange', min: '0.5', max: '4', step: '0.25' }),
          h('span', { class: 'val', id: 'rateVal', text: '1.5x' })
        ),
        h('div', { class: 'row quick' },
          [1, 1.25, 1.5, 2, 3].map((r) =>
            h('button', { 'data-rate': String(r), text: r + 'x', onclick: () => setRate(r) })
          )
        ),
        h('label', { class: 'chk' },
          h('input', { type: 'checkbox', id: 'longOnly' }),
          ' 仅对长视频生效'
        ),
        h('div', { class: 'row' },
          h('span', { class: 'lab', text: '最短时长' }),
          h('input', { type: 'number', id: 'longMin', min: '1', max: '86400', step: '1' }),
          h('span', { class: 'lab', text: '秒' })
        ),
        h('label', { class: 'chk' },
          h('input', { type: 'checkbox', id: 'unmute' }),
          ' 视频开始播放时自动开启声音'
        ),
        h('div', { class: 'row' },
          h('span', { class: 'lab', text: '音量' }),
          h('input', { type: 'range', id: 'volRange', min: '0', max: '1', step: '0.05' }),
          h('span', { class: 'val', id: 'volVal', text: '100%' })
        )
      ]),
      h('div', { class: 'foot' },
        h('button', { class: 'ghost', text: '🔍 扫描', title: '扫描侧边栏与推荐标签', onclick: onScanAllClick }),
        h('button', { class: 'danger', text: '恢复默认设置', onclick: onReset }),
        h('span', { class: 'hint', id: 'hint', text: '修改后自动保存' })
      )
    );
    Object.assign(panel.style, {
      position: 'fixed', top: '80px', right: '14px', width: '356px',
      maxWidth: 'calc(100vw - 28px)', maxHeight: 'calc(100vh - 130px)',
      overflowY: 'auto', background: '#fff', color: '#222', borderRadius: '14px',
      boxShadow: '0 12px 40px rgba(0, 0, 0, .3)', zIndex: '2147483000',
      padding: '14px 16px', fontSize: '13px', display: 'none'
    });

    const style = h('style', null, PANEL_CSS);
    shadow.append(style, btnToggle, panel);

    return {
      panel, btnToggle,
      speedEnabled: shadow.querySelector('#speedEnabled'),
      rateRange: shadow.querySelector('#rateRange'),
      rateVal: shadow.querySelector('#rateVal'),
      longOnly: shadow.querySelector('#longOnly'),
      longMin: shadow.querySelector('#longMin'),
      unmute: shadow.querySelector('#unmute'),
      volRange: shadow.querySelector('#volRange'),
      volVal: shadow.querySelector('#volVal'),
      newTab: shadow.querySelector('#newTab'),
      hiddenList: shadow.querySelector('#hiddenList'),
      kwInput: shadow.querySelector('#kwInput'),
      linkList: shadow.querySelector('#linkList'),
      tabHiddenList: shadow.querySelector('#tabHiddenList'),
      tabKwInput: shadow.querySelector('#tabKwInput'),
      hideAllTabs: shadow.querySelector('#hideAllTabs'),
      hint: shadow.querySelector('#hint')
    };
  }

  /* ---------- 面板交互 ---------- */

  let ui = null;
  let saveTimer = null;
  let hintTimer = null;

  function flash(msg) {
    if (!ui) return;
    try { ui.hint.textContent = msg; } catch (e) { /* ignore */ }
    if (hintTimer) clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { try { ui.hint.textContent = '修改后自动保存'; } catch (e) { /* ignore */ } }, 1600);
  }

  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { saveSettings(); flash('已保存 ✓'); }, 300);
  }

  function togglePanel(force) {
    if (!ui) return;
    const open = force !== undefined ? force : ui.panel.style.display !== 'block';
    ui.panel.style.display = open ? 'block' : 'none';
    ui.panel.classList.toggle('open', open);
    if (open) {
      try { syncPanel(); } catch (e) { console.error('[XHS-Enh] 同步面板状态失败', e); }
    }
  }

  function applySecState(key) {
    const collapsed = !!settings.ui[key.toLowerCase() + 'Collapsed'];
    const body = shadow.querySelector('#body' + key);
    const chev = shadow.querySelector('#chev' + key);
    if (body) body.style.display = collapsed ? 'none' : '';
    if (chev) chev.textContent = collapsed ? '▸' : '▾';
  }

  function toggleSec(key) {
    const k = key.toLowerCase();
    settings.ui[k + 'Collapsed'] = !settings.ui[k + 'Collapsed'];
    applySecState(key);
    saveSettings();
  }

  function syncPanel() {
    if (!ui) return;
    ui.speedEnabled.checked = !!settings.video.speedEnabled;
    ui.rateRange.value = settings.video.rate;
    ui.rateVal.textContent = formatRate(settings.video.rate);
    ui.longOnly.checked = !!settings.video.longOnly;
    ui.longMin.value = settings.video.longMinSec;
    ui.longMin.disabled = !settings.video.longOnly;
    ui.unmute.checked = !!settings.video.unmuteEnabled;
    ui.volRange.value = settings.video.volume;
    ui.volVal.textContent = Math.round(settings.video.volume * 100) + '%';
    ui.newTab.checked = !!settings.sidebar.openInNewTab;
    ui.hideAllTabs.checked = !!settings.tabs.hideAll;
    applySecState('sidebar');
    applySecState('tabs');
    applySecState('video');
    renderHiddenList();
    renderTabHiddenList();
    renderLinkList();
  }

  function formatRate(r) {
    return (Math.round(r * 100) / 100) + 'x';
  }

  function setRate(r) {
    settings.video.rate = clamp(parseFloat(r) || 1, 0.5, 4);
    if (ui) {
      ui.rateRange.value = settings.video.rate;
      ui.rateVal.textContent = formatRate(settings.video.rate);
    }
    scheduleSave();
  }

  function onScanAllClick() {
    renderHiddenList();
    renderTabHiddenList();
    try {
      console.log('[XHS-Enh] 侧边栏项目:', scanLabels());
      console.log('[XHS-Enh] 推荐标签:', scanTabLabels());
    } catch (e) { /* ignore */ }
    flash('已扫描侧边栏与推荐标签');
  }

  function onKwAdd() {
    const kw = ui.kwInput.value.trim();
    if (!kw) return;
    if (!settings.sidebar.hidden.includes(kw)) settings.sidebar.hidden.push(kw);
    ui.kwInput.value = '';
    applySidebar();
    renderHiddenList();
    scheduleSave();
  }

  function onTabKwAdd() {
    const kw = ui.tabKwInput.value.trim();
    if (!kw) return;
    if (!settings.tabs.hidden.includes(kw)) settings.tabs.hidden.push(kw);
    ui.tabKwInput.value = '';
    applyTabs();
    renderTabHiddenList();
    scheduleSave();
  }

  function onLinkAdd() {
    settings.sidebar.customLinks.push({ emoji: '🔗', title: '', url: '' });
    renderLinkList(true);
    scheduleSave();
  }

  function onReset() {
    if (!confirm('确定要恢复默认设置吗？')) return;
    settings = JSON.parse(JSON.stringify(DEFAULTS));
    saveSettings();
    refreshPage();
    syncPanel();
    flash('已恢复默认设置');
  }

  function renderHiddenList() {
    if (!ui) return;
    const known = [];
    scanLabels().forEach((l) => { if (!known.includes(l)) known.push(l); });
    settings.sidebar.hidden.forEach((k) => { if (k && !known.includes(k)) known.push(k); });

    ui.hiddenList.replaceChildren();
    if (!known.length) {
      ui.hiddenList.appendChild(h('div', { class: 'muted', text: '未检测到侧边栏项目，可点底部“扫描”或手动输入关键词。' }));
      return;
    }
    known.forEach((label) => {
      const cb = h('input', { type: 'checkbox', checked: settings.sidebar.hidden.includes(label) });
      cb.addEventListener('change', () => {
        const arr = settings.sidebar.hidden;
        if (cb.checked) {
          if (!arr.includes(label)) arr.push(label);
        } else {
          const i = arr.indexOf(label);
          if (i > -1) arr.splice(i, 1);
        }
        applySidebar();
        scheduleSave();
      });
      ui.hiddenList.appendChild(h('label', { class: 'chk' }, cb, ' ', label));
    });
  }

  function renderTabHiddenList() {
    if (!ui) return;
    const known = [];
    scanTabLabels().forEach((l) => { if (!known.includes(l)) known.push(l); });
    settings.tabs.hidden.forEach((k) => { if (k && !known.includes(k)) known.push(k); });

    ui.tabHiddenList.replaceChildren();
    if (!known.length) {
      ui.tabHiddenList.appendChild(h('div', { class: 'muted', text: '未检测到推荐标签，可点底部“扫描”或手动输入标签名。' }));
      return;
    }
    known.forEach((label) => {
      const cb = h('input', { type: 'checkbox', checked: settings.tabs.hidden.includes(label) });
      cb.addEventListener('change', () => {
        const arr = settings.tabs.hidden;
        if (cb.checked) {
          if (!arr.includes(label)) arr.push(label);
        } else {
          const i = arr.indexOf(label);
          if (i > -1) arr.splice(i, 1);
        }
        applyTabs();
        scheduleSave();
      });
      ui.tabHiddenList.appendChild(h('label', { class: 'chk' }, cb, ' ', label));
    });
  }

  function renderLinkList(focusNew) {
    if (!ui) return;
    ui.linkList.replaceChildren();
    settings.sidebar.customLinks.forEach((link, idx) => {
      const em = h('input', { type: 'text', class: 'inp-emoji', value: link.emoji || '', placeholder: '🔗' });
      const ti = h('input', { type: 'text', class: 'inp-title', value: link.title || '', placeholder: '标题' });
      const ur = h('input', { type: 'text', class: 'inp-url', value: link.url || '', placeholder: 'https://...' });
      em.addEventListener('input', () => { link.emoji = em.value.trim(); scheduleSave(); invalidateCustomLinks(); });
      ti.addEventListener('input', () => { link.title = ti.value; scheduleSave(); invalidateCustomLinks(); });
      ur.addEventListener('input', () => { link.url = ur.value.trim(); scheduleSave(); invalidateCustomLinks(); });
      const del = h('button', { class: 'mini danger', text: '✕', title: '删除' });
      del.addEventListener('click', () => {
        settings.sidebar.customLinks.splice(idx, 1);
        scheduleSave();
        renderLinkList();
        invalidateCustomLinks();
      });
      const row = h('div', { class: 'link-row' }, em, ti, ur, del);
      ui.linkList.appendChild(row);
      if (focusNew && idx === settings.sidebar.customLinks.length - 1) em.focus();
    });
  }

  function bindEvents(u) {
    u.speedEnabled.addEventListener('change', () => { settings.video.speedEnabled = u.speedEnabled.checked; scheduleSave(); });
    u.rateRange.addEventListener('input', () => setRate(u.rateRange.value));
    u.longOnly.addEventListener('change', () => {
      settings.video.longOnly = u.longOnly.checked;
      u.longMin.disabled = !u.longOnly.checked;
      scheduleSave();
    });
    u.longMin.addEventListener('input', () => {
      const n = parseInt(u.longMin.value, 10);
      settings.video.longMinSec = isFinite(n) ? clamp(n, 1, 86400) : 60;
      scheduleSave();
    });
    u.unmute.addEventListener('change', () => { settings.video.unmuteEnabled = u.unmute.checked; scheduleSave(); });
    u.volRange.addEventListener('input', () => {
      settings.video.volume = parseFloat(u.volRange.value);
      u.volVal.textContent = Math.round(settings.video.volume * 100) + '%';
      scheduleSave();
    });
    u.newTab.addEventListener('change', () => {
      settings.sidebar.openInNewTab = u.newTab.checked;
      scheduleSave();
      invalidateCustomLinks();
    });
    u.hideAllTabs.addEventListener('change', () => {
      settings.tabs.hideAll = u.hideAllTabs.checked;
      scheduleSave();
      applyTabs();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') togglePanel(false);
    });
  }

  /* ============================================================
   * 8. 全局监控与初始化
   * ============================================================ */

  // 页面功能统一刷新（侧边栏隐藏/自定义链接/推荐标签）
  function refreshPage() {
    try { applySidebar(); } catch (e) { console.error('[XHS-Enh] 应用侧边栏设置失败', e); }
    try { applyTabs(); } catch (e) { console.error('[XHS-Enh] 应用推荐标签设置失败', e); }
  }

  let sidebarTimer = null;
  function scheduleSidebar() {
    if (sidebarTimer) return;
    sidebarTimer = setTimeout(() => {
      sidebarTimer = null;
      refreshPage();
    }, 250);
  }

  function init() {
    try {
      injectPageCss();
    } catch (e) {
      console.error('[XHS-Enh] 注入页面样式失败', e);
    }

    try {
      ui = buildPanel();
      console.log('[XHS-Enh] 面板构建完成，点击右上角 ⚙ 按钮即可展开');
    } catch (e) {
      console.error('[XHS-Enh] 面板构建失败', e);
      return;
    }

    try { bindEvents(ui); } catch (e) { console.error('[XHS-Enh] 绑定面板事件失败', e); }
    try { syncPanel(); } catch (e) { console.error('[XHS-Enh] 首次同步面板失败', e); }

    // 初始扫描 + 兜底轮询
    try { scanVideos(); } catch (e) { console.error('[XHS-Enh] 扫描视频失败', e); }
    try {
      setInterval(scanVideos, 2000);
      setInterval(enforceVideoLoop, 1200);
      setInterval(refreshPage, 2000);
    } catch (e) { console.error('[XHS-Enh] 启动轮询失败', e); }

    // SPA 页面动态变化监控
    try {
      const mo = new MutationObserver((muts) => {
        for (const m of muts) {
          for (const n of m.addedNodes) {
            if (!n || n.nodeType !== 1) continue;
            if (n.matches && n.matches('video')) setupVideo(n);
            if (n.querySelectorAll) n.querySelectorAll('video').forEach(setupVideo);
          }
        }
        scheduleSidebar();
      });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) { console.error('[XHS-Enh] 启动 DOM 监控失败', e); }

    refreshPage();

    // 油猴菜单命令
    try {
      if (typeof GM_registerMenuCommand === 'function') {
        GM_registerMenuCommand('⚙ 打开设置面板', () => togglePanel(true));
        GM_registerMenuCommand('↺ 恢复默认设置', () => onReset());
      }
    } catch (e) { /* ignore */ }

    console.log('[XHS-Enh] 初始化完成');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
