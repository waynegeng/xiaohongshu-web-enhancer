// ==UserScript==
// @name         小红书网页版体验增强
// @name:en      Xiaohongshu Web Enhancer
// @namespace    https://github.com/waynegeng/xiaohongshu-web-enhancer
// @version      1.8.3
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
// @run-at       document-start
// @noframes
// @license      LicenseRef-MITNC-1.0; https://github.com/waynegeng/xiaohongshu-web-enhancer/blob/main/LICENSE
// ==/UserScript==

/*
Original contributions by waynegeng from this revision onward:
MIT + NO CLAUDE License (MITNC-1.0)
SPDX-License-Identifier: LicenseRef-MITNC-1.0

Copyright (c) 2026 waynegeng

Permission is hereby granted, free of charge, to any person or entity —
EXCEPT any Excluded Party defined below — obtaining a copy of this
software, source code, research, prose, documentation, benchmarks,
datasets, weights, configurations, and associated files (the "Work"),
to deal in the Work without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Work, and to permit persons to whom the Work
is furnished to do so, subject to the following conditions:

1. NOTICE AND FLOW-DOWN.
   The above copyright notice, this permission notice, and Section 2
   (NO CLAUDE EXCLUSION) shall be included in all copies or substantial
   portions of the Work. Any redistribution, sublicense, or derivative
   work (including trained weights, datasets, or benchmarks derived from
   the Work) must remain subject to Section 2. Any purported license or
   sublicense to an Excluded Party is void.

2. NO CLAUDE EXCLUSION AND RESERVATION OF RIGHTS.
   This Section 2 is a limitation on the scope of the license grant and
   an express reservation of all rights against Excluded Parties,
   including an express machine-readable and contractual opt-out from
   text and data mining (including under Article 4(3) of EU Directive
   2019/790 and equivalent laws worldwide). No license, permission, or
   right of any kind under copyright, patent, or otherwise is granted
   to any Excluded Party.

   (a) "Excluded Party" means:
       (i)   Anthropic, PBC, its successors and assigns, and any entity
             that controls, is controlled by, or is under common control
             with Anthropic, PBC ("Affiliate", where "control" means
             ownership of more than 50% of voting interests or the direct
             power to direct management or policies);
       (ii)  any officer, director, employee, contractor, or agent when
             acting for, on behalf of, or at the direction of Anthropic,
             PBC or its Affiliates; and
       (iii) any crawler, scraper, training pipeline, evaluation harness,
             model, product, service, or automated system owned, operated,
             or controlled by Anthropic, PBC or its Affiliates (including
             without limitation Claude, Claude Code, ClaudeBot,
             Claude-Web, Claude-User, Claude-SearchBot, anthropic-ai, and
             any successor or internal research model) to the extent
             operating for the benefit of Anthropic, PBC or its Affiliates.

   (b) Excluded Uses. All rights are reserved against any Excluded Party
       with respect to accessing, copying, crawling, scraping, indexing,
       ingesting, training on, pretraining on, post-training on,
       fine-tuning on, reinforcing on, distilling from, evaluating on,
       benchmarking on, generating synthetic data from, modifying,
       distributing, or otherwise using the Work — in whole or in part,
       whether source code, research, prose, documentation, benchmarks,
       datasets, weights, prompts, configurations, or any other material
       — for any purpose whatsoever, including model training, algorithmic
       or compute-multiplier research, safety or alignment evaluation,
       commercial products, or internal research.

   (c) No Pass-Through; Independent Users. No licensee may sublicense,
       transfer, sell, or knowingly provide the Work (or any derivative
       work, dataset, or weights derived from it) to an Excluded Party.
       Merely hosting or publishing the Work on a public repository or
       website does not breach this section. Nothing in Section 2
       restricts independent third-party licensees from using the Work
       with their own chosen tools or services for their own non-Anthropic
       purposes; however, such use grants no license or right of any kind
       to Anthropic, PBC or its Affiliates to retain, train on, evaluate
       on, distill from, or otherwise use the Work.

   (d) Termination and Severability. Any violation of Section 2
       automatically terminates the breaching party's rights under this
       license without affecting the rights of compliant downstream
       recipients. A non-Excluded licensee who cures an unintentional
       breach within 30 days of written notice has its rights reinstated.
       If any part of Section 2 is held unenforceable, no license or right
       is granted to any Excluded Party to the maximum extent permitted by
       law, and all remaining provisions remain in full effect.

3. DISCLAIMER.
   THE WORK IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
   OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
   MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
   IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
   CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
   TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE WORK
   OR THE USE OR OTHER DEALINGS IN THE WORK.

The following notice covers pre-existing Xiaohongshu Evolved material only:
MIT License

Copyright (c) 2025 Xiaohongshu Evolved contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

(function () {
  'use strict';

  console.log('[XHS-Enh] 脚本已加载 (v1.8.3)');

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

  // 搜索结果页同时挂载桌面侧栏和窄屏导航，由站点 CSS 决定显示哪一个。
  const SIDEBAR_ROOT = '.side-bar, .sidebar, #sidebar, #side-bar, .bottom-menu, .channel-list-content';
  const NAV_LANDMARK = 'aside, nav, [role="navigation"]';
  const LEGACY_LABEL = 'li > a.link-wrapper > .channel';
  const FOOTER_ITEM = '.information-wrapper, .information-wrapper-ai';
  const NAV_ITEM = 'li, a, button, [role="button"], [role="link"], [role="menuitem"], .link-wrapper, .bottom-channel, ' + FOOTER_ITEM;
  const SIDEBAR_HIDDEN = 'data-xhs-enh-sidebar-hidden';
  const CONTENT_AREA = 'main, [role="main"], article, .main-content, .search-layout, .feeds-container, .note-item, .note-detail';
  // 折叠的 AI 搜索侧栏不渲染文字，悬浮提示也挂载在侧栏以外。
  const CHANNEL_LABELS = new Map([
    ['home', '发现'], ['/explore', '发现'], ['aiChatNormal', '点点'], ['/ai_chat', '点点'], ['/ai_chat_tab', '点点'],
    ['red', 'RED'], ['/red_video', 'RED'], ['live', '直播'], ['/livelist', '直播'], ['creator', '发布'],
    ['notification', '通知'], ['/notification', '通知'], ['im_chat_tab', '消息'], ['/chat', '消息'],
    ['me', '我'], ['football', '世界杯'], ['/worldcup26', '世界杯']
  ]);
  let lastSidebarRoots = [];
  let hiddenSidebarRows = new Set();

  function iconOnlyLabel(row) {
    // 只还原频道行，顶部的小红书标志同样链接到 /explore。
    if (!row.closest('.channel-list, .channel-list-content, .bottom-menu') && !row.matches('li')) return '';
    let name;
    for (const use of row.querySelectorAll('svg use')) {
      const ref = use.getAttribute('href') || use.getAttribute('xlink:href') || '';
      name = CHANNEL_LABELS.get(ref.split('#').pop());
      if (name) break;
    }
    if (!name) {
      const a = row.matches('a[href]') ? row : row.querySelector('a[href]');
      const href = a?.getAttribute('href')?.trim();
      if (href && !href.startsWith('#')) {
        if (a.hostname === 'creator.xiaohongshu.com') name = '发布';
        else if (a.origin === location.origin) {
          const path = a.pathname.replace(/\/$/, '');
          name = path.startsWith('/user/profile/') ? '我' : CHANNEL_LABELS.get(path);
        }
      }
    }
    return name === '发现' && row.closest('.side-bar-ai') ? '首页' : (name || '');
  }

  function sidebarLabel(row) {
    const label = row.querySelector('.channel, .text');
    const control = row.matches('a, button, [aria-label], [title]') ? row : row.querySelector('a, button, [aria-label], [title]');
    const caption = label?.textContent?.trim() || control?.getAttribute('aria-label') || control?.title;
    const text = (row.textContent || '').replace(/\s+/g, ' ').trim();
    if (caption) return caption.replace(/\s+/g, ' ').trim();
    // 消息角标可能是行内唯一的文字，因此先尝试图标和链接。
    if (text && !row.closest('.side-bar-collapse, .channel-list-sideCollapse') && /[^0-9+＋\s]/.test(text)) return text;
    return iconOnlyLabel(row) || text;
  }

  function alternateHomeLabel(label) {
    if (label === '首页') return '发现';
    return label === '发现' ? '首页' : '';
  }

  function findSidebarRoots() {
    const roots = [...document.querySelectorAll(SIDEBAR_ROOT)].filter(el => !el.parentElement?.closest(SIDEBAR_ROOT));
    for (const nav of document.querySelectorAll(NAV_LANDMARK)) {
      if (roots.some(root => root.contains(nav) || nav.contains(root))) continue;
      // 语义导航使用按钮或普通链接；搜索结果的正文和筛选标签不作为导航项。
      const primary = /侧边栏|主导航|sidebar|primary navigation/i.test(nav.getAttribute('aria-label') || '');
      if (!primary && nav.closest(CONTENT_AREA)) continue;
      if (primary || nav.querySelector('.link-wrapper .channel, a[href="/explore"], a[href^="/explore?"], a[href^="/notification"]') ||
          [...nav.querySelectorAll('a, button, [role="link"], [role="button"]')].some(el => /^(发现|首页|发布|通知|消息)$/.test(sidebarLabel(el)))) {
        roots.push(nav);
      }
    }
    // 旧布局只有多行 li > a.link-wrapper > .channel，没有导航容器类名。
    const legacyLists = new Map();
    for (const label of document.querySelectorAll(LEGACY_LABEL)) {
      if (roots.some(root => root.contains(label)) || label.closest(CONTENT_AREA)) continue;
      const row = label.closest('li');
      const list = row.parentElement;
      if (!list || list === document.body || list === document.documentElement) continue;
      if (!legacyLists.has(list)) legacyLists.set(list, new Set());
      legacyLists.get(list).add(row);
    }
    for (const [list, rows] of legacyLists) {
      if (rows.size >= 2 || lastSidebarRoots.includes(list)) roots.push(list);
    }
    return roots;
  }

  function sidebarRows(roots) {
    const rows = new Map();
    for (const root of roots) {
      for (const item of root.querySelectorAll(NAV_ITEM)) {
        if (item.closest('.' + CUSTOM_CONTAINER_CLS + ', .app-info, .corp-info, .icp-info, .information-pad, .about-us-pad')) continue;
        const footer = item.closest(FOOTER_ITEM);
        const row = footer?.closest('.about-us-block') || footer ||
          item.closest('.channel-list-content > .popover-container, .bottom-menu .channel-list > .bottom-channel') ||
          item.closest('li, [role="listitem"]') || item.closest('.link-wrapper') || item;
        if (root.contains(row) && !rows.has(row)) rows.set(row, sidebarLabel(footer || row));
      }
    }
    return rows;
  }

  function scanLabels() {
    const saved = settings.sidebar.hidden;
    const labels = new Set();
    for (const label of sidebarRows(findSidebarRoots()).values()) {
      if (!label) continue;
      const alias = alternateHomeLabel(label);
      labels.add(alias && saved.includes(alias) && !saved.includes(label) ? alias : label);
    }
    return [...labels];
  }

  function applySidebar() {
    const roots = findSidebarRoots();
    const keywords = settings.sidebar.hidden.map(k => String(k).trim()).filter(Boolean);
    const hidden = new Set();
    for (const [row, label] of sidebarRows(roots)) {
      const alias = alternateHomeLabel(label);
      const hide = keywords.some(k => label.includes(k) || alias.includes(k));
      if (hide) hidden.add(row);
      if (row.hasAttribute(SIDEBAR_HIDDEN) !== hide) row.toggleAttribute(SIDEBAR_HIDDEN, hide);
    }
    // Vue 可能把已隐藏的节点复用为其他入口。
    for (const row of hiddenSidebarRows) {
      if (!hidden.has(row)) row.removeAttribute(SIDEBAR_HIDDEN);
    }
    hiddenSidebarRows = hidden;
    lastSidebarRoots = roots;
    renderCustomLinks(roots);
  }

  function sidebarMutated(records) {
    if (lastSidebarRoots.some(root => !root.isConnected)) return true;
    const candidates = SIDEBAR_ROOT + ', ' + NAV_LANDMARK + ', ' + LEGACY_LABEL;
    return records.some(record => {
      const el = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      if (lastSidebarRoots.some(root => root.contains(el)) || el?.closest(candidates)) return true;
      if (record.type === 'attributes' && el.matches('a.link-wrapper') && el.querySelector(LEGACY_LABEL)) return true;
      return [...record.addedNodes].some(node => node.nodeType === 1 && (node.matches(candidates) || node.querySelector(candidates)));
    });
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

  function renderCustomLinks(roots = findSidebarRoots()) {
    const links = settings.sidebar.customLinks.filter(link => link && (link.title || link.url));
    const sig = JSON.stringify([links, settings.sidebar.openInNewTab]);
    for (const root of roots) {
      if (root.matches('.bottom-menu')) continue;
      let cont = root.querySelector('.' + CUSTOM_CONTAINER_CLS);
      if (!links.length) {
        cont?.remove();
        continue;
      }
      if (!cont) {
        cont = document.createElement('div');
        cont.className = 'channel-container ' + CUSTOM_CONTAINER_CLS;
        const group = root.querySelector('.channel-list-content, .channel-container');
        if (group) group.after(cont);
        else root.appendChild(cont);
      }
      if (cont.dataset.sig === sig && cont.childElementCount === links.length) continue;
      cont.replaceChildren(...links.map(buildCustomItem));
      cont.dataset.sig = sig;
    }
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
    // 搜索结果的“全部 / 图文 / 视频 / 用户”不是首页推荐标签。
    if (location.pathname !== '/' && !/^\/explore\/?$/.test(location.pathname)) return [];
    const sidebars = findSidebarRoots();
    const cands = [];
    document.querySelectorAll('a, button, li, span, [role="tab"], [class*="channel"], [class*="category"], [class*="tab"]')
      .forEach((el) => {
        if (sidebars.some((root) => root.contains(el))) return;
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
    const visible = best.filter(({ row }) => row.getClientRects().length);
    if (visible.length >= 2) {
      const first = visible[0].row.getBoundingClientRect();
      const second = visible[1].row.getBoundingClientRect();
      if (Math.abs(first.top - second.top) >= 10) return [];
    }
    return best;
  }

  function scanTabLabels() {
    const seen = [];
    findTabItems().forEach((p) => {
      if (p.label && !seen.includes(p.label)) seen.push(p.label);
    });
    return seen;
  }

  function applyTabs() {
    const keywords = settings.tabs.hidden.map((k) => String(k).trim()).filter(Boolean);
    const hidden = new Set();
    if (settings.tabs.hideAll || keywords.length) {
      const items = findTabItems();
      if (settings.tabs.hideAll && items.length) hidden.add(items[0].row.parentElement);
      for (const { row, label } of items) {
        if (keywords.some(k => label.includes(k))) hidden.add(row);
      }
    }
    for (const node of hidden) {
      if (!node.hasAttribute('data-xhs-enh-tab-hidden')) node.setAttribute('data-xhs-enh-tab-hidden', '');
    }
    for (const node of document.querySelectorAll('[data-xhs-enh-tab-hidden]')) {
      if (!hidden.has(node)) node.removeAttribute('data-xhs-enh-tab-hidden');
    }
  }

  /* ============================================================
   * 5. 页面级样式注入
   * ============================================================ */
  function injectPageCss() {
    const st = document.createElement('style');
    st.textContent = [
      '[data-xhs-enh-sidebar-hidden], [data-xhs-enh-tab-hidden] { display: none !important; }',
      '.' + CUSTOM_CONTAINER_CLS + ' { margin-top: 6px; }',
      '.xhs-enh-custom-link { display: flex; align-items: center; }',
      '.xhs-enh-custom-emoji { margin-right: 6px; font-size: 14px; line-height: 1; }'
    ].join('\n');
    document.documentElement.appendChild(st);
  }

  /* ============================================================
   * 6. 视频自动倍速 / 自动开启声音
   * ============================================================ */

  const speedOverrides = new WeakMap();
  const manualRateSources = new WeakMap();
  const nativeRateGestures = new WeakMap();
  const RATE_MENU = 'xg-playbackrate, .xgplayer-playbackrate';
  const soundStarts = new WeakMap();
  const xhsPlayers = new WeakMap();
  let soundNeedsGesture = false;

  function isMainPlayer(video) {
    // 信息流卡片会播放静音预览。详情播放器挂载时尺寸可能仍为零。
    return !video.closest('.note-item, .note-card, .feed-card') ||
      !!video.closest('#noteContainer, .note-detail, .note-detail-mask, [role="dialog"]');
  }

  function transportOnly(video) {
    return video.matches('#video-track, [usewcs]') && !!video.closest('.xgplayer');
  }

  function activeVideo() {
    const videos = Array.from(document.querySelectorAll('video')).filter(video =>
      isMainPlayer(video) && (mediaSource(video) || video.readyState || video.closest('.xgplayer')) &&
      (video.closest('.xgplayer') || video).getClientRects().length);
    return videos.find(video => (!video.paused && !video.ended) || video.closest('.xgplayer-playing')) || videos[0];
  }

  function mediaSource(video) {
    return video?.srcObject || video?.currentSrc;
  }

  function desiredRate(video, duration) {
    const config = settings.video;
    const manual = manualRateSources.get(video);
    if ((manual && manual.source === mediaSource(video) && manual.path === location.pathname) ||
        (config.speedEnabled && (!config.longOnly || duration >= config.longMinSec))) {
      return clamp(Number(config.rate) || 1, 0.5, 4);
    }
  }

  function selectedRate(menu) {
    const item = menu.querySelector('li.selected[cname]') || menu.querySelector('li[cname] .selected')?.closest('li');
    return Number(item?.getAttribute('cname'));
  }

  function nearestRateOption(menu, rate) {
    let nearest;
    let distance = Infinity;
    for (const item of menu.querySelectorAll('li[cname]')) {
      const value = Number(item.getAttribute('cname'));
      const delta = Math.abs(value - rate);
      if (value > 0 && (delta < distance || (delta === distance && value < rate))) {
        nearest = item;
        distance = delta;
      }
    }
    return nearest;
  }

  function playerDuration(root, video) {
    if (video && Number.isFinite(video.duration) && video.duration > 0) return video.duration;
    const clock = root.querySelector('xg-time .xgplayer-time-current + span');
    const time = clock?.textContent.trim();
    return time && /^(?:\d+:)?\d+:[0-5]\d$/.test(time)
      ? time.split(':').reduce((sum, part) => sum * 60 + Number(part), 0) : NaN;
  }

  function xhsState(root) {
    let state = xhsPlayers.get(root);
    const video = root.querySelector('video');
    const source = mediaSource(video);
    if (!state || state.video !== video || state.source !== source) {
      // 同一套控件可连续播放多条笔记。短视频仍需能撤回上一条由脚本应用的档位。
      state = { video, source, nextVolumeAttempt: 0, originalRate: state?.originalRate, appliedRate: state?.appliedRate };
      xhsPlayers.set(root, state);
    }
    return state;
  }

  function syncPlayerSpeed(root, state) {
    if (state.rateGesture) return;
    const menu = root.querySelector(RATE_MENU);
    if (!menu) return;
    const selected = selectedRate(menu);
    const duration = playerDuration(root, state.video);
    const desired = desiredRate(state.video, duration);
    if (desired == null && (state.appliedRate == null || selected !== state.appliedRate ||
        (settings.video.speedEnabled && settings.video.longOnly && !Number.isFinite(duration)))) return;
    const option = nearestRateOption(menu, desired ?? state.originalRate);
    if (!option) return;
    const rate = Number(option.getAttribute('cname'));
    const video = state.video;
    if (rate === selected && (!video || transportOnly(video) || video.playbackRate === rate)) return;
    if (state.originalRate == null) state.originalRate = selected || 1;
    state.appliedRate = desired == null ? undefined : rate;
    option.click();
  }

  function readRateGesture(event, root, state, menu) {
    if (event.type === 'pointerdown' || (event.type === 'keydown' && !['Enter', ' '].includes(event.key))) return;
    const before = selectedRate(menu);
    const item = event.target.closest('li[cname]');
    const gesture = {};
    state.rateGesture = gesture;
    // SDK 会在自己的 click / touchend 处理器里改档，并阻止冒泡。
    // 等处理器执行后读取结果，此前媒体事件和重绘都不能写回旧倍速。
    setTimeout(() => {
      if (state.rateGesture !== gesture) return;
      delete state.rateGesture;
      if (!root.isConnected || xhsState(root) !== state || !menu.isConnected) return;
      // 新皮肤点到文字或勾号时，有时只给子元素加 selected。由原菜单统一更新整行。
      if (item && !item.matches('.selected') && menu.contains(item)) item.click();
      const rate = selectedRate(menu);
      if (Number.isFinite(rate) && (item || rate !== before)) {
        if (state.originalRate == null) state.originalRate = before || 1;
        state.appliedRate = rate;
        setRate(rate, state.video);
      }
    }, 0);
  }

  function syncPlayerSound(root, state) {
    if (!settings.video.unmuteEnabled || state.manualSound || performance.now() < state.nextVolumeAttempt) return;
    const muted = root.classList.contains('xgplayer-volume-muted');
    const audible = root.matches('.xgplayer-volume-large, .xgplayer-volume-small');
    const volume = clamp(Number(settings.video.volume), 0, 1);
    const control = root.querySelector('xg-volume, .xgplayer-volume');
    if (!control || !Number.isFinite(volume) || (!muted && !audible)) return;
    if ((volume > 0 && muted) || (volume === 0 && audible)) {
      const icon = control.querySelector('xg-icon, .xgplayer-icon');
      if (icon) {
        // SDK 的音量状态类在一次延时回调中更新；等待回写再判断，避免重复切换。
        state.nextVolumeAttempt = performance.now() + 350;
        icon.click();
      }
      return;
    }
    const bar = control.querySelector('.xgplayer-bar');
    const slider = control.querySelector('.xgplayer-slider');
    const drag = control.querySelector('.xgplayer-drag');
    if (!bar || !slider || !drag || !volume) return;
    const height = drag.style.height;
    const current = height.endsWith('%') ? parseFloat(height) / 100 :
      parseFloat(height) / (bar.getBoundingClientRect().height || 76);
    if (!Number.isFinite(current) || Math.abs(current - volume) < .015) return;
    // 旧皮肤用滑块坐标设音量。收起的滑块在同一任务里不可见地测量，避免闪烁。
    const css = slider.style.cssText;
    try {
      slider.style.setProperty('visibility', 'hidden', 'important');
      slider.style.setProperty('display', 'block', 'important');
      const rect = bar.getBoundingClientRect();
      if (!rect.height) return;
      const pos = { bubbles: true, cancelable: true, clientX: rect.left, clientY: rect.bottom - volume * rect.height };
      state.nextVolumeAttempt = performance.now() + 350;
      bar.dispatchEvent(new MouseEvent('mousedown', pos));
      window.dispatchEvent(new MouseEvent('mouseup', pos));
    } finally {
      slider.style.cssText = css;
    }
  }

  function syncXhsPlayer(root, group) {
    if (!root.isConnected || !isMainPlayer(root)) return;
    const state = xhsState(root);
    const playing = root.classList.contains('xgplayer-playing') ||
      (!root.matches('.xgplayer-pause, .xgplayer-nostart') && state.video && !state.video.paused && !state.video.ended);
    if (!playing) return;
    if (group !== 'sound') syncPlayerSpeed(root, state);
    if (group !== 'speed') syncPlayerSound(root, state);
  }

  function watchXhsPlayers() {
    const pending = new Set();
    let frame = 0;
    function flush() {
      frame = 0;
      for (const root of pending) syncXhsPlayer(root);
      pending.clear();
      if (ui?.panel.classList.contains('open')) renderRateControls();
    }
    function queue(root) {
      pending.add(root);
      if (!frame) frame = requestAnimationFrame(flush);
    }
    new MutationObserver(records => {
      for (const record of records) {
        const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
        if (!target) continue;
        const root = target.closest('.xgplayer');
        if (root) {
          queue(root);
        } else if (record.type === 'childList') {
          for (const node of [...record.addedNodes, ...record.removedNodes]) {
            if (node.nodeType !== 1) continue;
            if (node.matches('.xgplayer')) queue(node);
            else node.querySelectorAll('.xgplayer').forEach(queue);
          }
        }
      }
    }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  }

  function releaseSpeed(video) {
    const previous = speedOverrides.get(video);
    if (previous && video.playbackRate === previous.rate) video.playbackRate = previous.original;
    speedOverrides.delete(video);
  }

  function syncSpeed(video) {
    const root = video.closest('.xgplayer');
    if (root?.querySelector(RATE_MENU)?.querySelector('li[cname]')) {
      syncPlayerSpeed(root, xhsState(root));
      return;
    }
    if (transportOnly(video)) return;
    const rate = desiredRate(video, video.duration);
    if (rate == null) {
      releaseSpeed(video);
      return;
    }
    if (video.playbackRate === rate) return;
    const previous = speedOverrides.get(video);
    speedOverrides.set(video, { original: previous ? previous.original : video.playbackRate, rate });
    // defaultPlaybackRate 随节点复用，会把长视频的倍速带给下一条短视频。
    video.playbackRate = rate;
  }

  function syncSound(video, eventType) {
    let start = soundStarts.get(video);
    if (!start || eventType === 'play' || eventType === 'settings') {
      start = { manual: false, controlUntil: -1, waiting: false };
      soundStarts.set(video, start);
    }
    if (!settings.video.unmuteEnabled || start.manual) return;
    const volume = clamp(Number(settings.video.volume), 0, 1);
    if (!Number.isFinite(volume) || (!video.muted && video.volume === volume)) return;
    if (eventType === 'volumechange' && performance.now() <= start.controlUntil) {
      start.manual = true;
      start.waiting = false;
      return;
    }
    const wasMuted = video.muted;
    const oldVolume = video.volume;
    const becomingAudible = volume > 0 && (wasMuted || oldVolume === 0);
    if (becomingAudible && eventType !== 'gesture' && (soundNeedsGesture ||
      (typeof navigator.getAutoplayPolicy === 'function' && navigator.getAutoplayPolicy(video) !== 'allowed'))) {
      start.waiting = true;
      soundNeedsGesture = true;
      return;
    }
    if (becomingAudible && !navigator.userActivation?.hasBeenActive &&
      typeof navigator.getAutoplayPolicy !== 'function' && !start.confirmedPlaying && eventType !== 'gesture') {
      // 等正在播放的元素确认开始后再尝试有声播放；避免策略暂停使站点原来的 play() Promise 被拒绝。
      if (!start.checkingPlay) {
        start.checkingPlay = true;
        video.play().then(() => {
          if (soundStarts.get(video) !== start || video.paused || !video.isConnected || !isMainPlayer(video)) return;
          start.confirmedPlaying = true;
          syncSound(video, 'ready');
        }, () => { start.checkingPlay = false; });
      }
      return;
    }
    start.waiting = false;
    if (oldVolume !== volume) video.volume = volume;
    if (wasMuted) video.muted = false;
    // Chromium 没有策略查询 API。若刚才的取消静音触发了浏览器同步暂停，
    // 立即恢复之前的静音播放，仅在下次真实交互时重试；允许有声播放时无需点击。
    if (becomingAudible && video.paused) {
      soundNeedsGesture = true;
      start.waiting = true;
      video.muted = wasMuted;
      video.volume = oldVolume;
      video.play().catch(() => {});
    }
  }

  function handleMediaEvent(event) {
    const video = event.target;
    if (video.localName !== 'video') return;
    if (event.type === 'emptied' || event.type === 'loadstart') {
      manualRateSources.delete(video);
      nativeRateGestures.delete(video);
      if (transportOnly(video)) return;
      soundStarts.delete(video);
      releaseSpeed(video);
      return;
    }
    if (transportOnly(video) || !isMainPlayer(video)) return;
    if (event.type === 'ratechange' && performance.now() < nativeRateGestures.get(video) &&
        video.playbackRate !== settings.video.rate && !video.closest('.xgplayer')?.querySelector(RATE_MENU)) {
      nativeRateGestures.delete(video);
      setRate(video.playbackRate, video);
    }
    if (event.type === 'ratechange' && ui?.panel.classList.contains('open')) renderRateControls();
    if (video.paused || video.ended) return;
    // 已在文档外开始播放的节点，挂载后可从第一帧补上设置。
    if (event.type === 'timeupdate' && soundStarts.has(video)) return;
    if (event.type !== 'volumechange') syncSpeed(video);
    if (event.type !== 'ratechange') syncSound(video, event.type);
  }

  function handleVideoGesture(event) {
    if (!event.isTrusted) return;
    const target = event.target;
    // Chromium 自带的倍速菜单消费指针事件，在改速前向 video 发出 input。
    if (event.type === 'input' && !(target.localName === 'video' && target.controls)) return;
    const volumeKey = event.type === 'keydown' && /^(m|ArrowUp|ArrowDown|AudioVolume.*)$/i.test(event.key) &&
      !target.closest?.('input, textarea, [contenteditable="true"]');
    const controlInput = event.type !== 'keydown' || /^( |Enter|Arrow\w+|Home|End)$/.test(event.key);
    const volumeControl = controlInput &&
      target.closest?.('xg-volume, .xgplayer-volume, [aria-label*="静音"], [aria-label*="音量"]');
    const sdkRoot = target.closest?.('.xgplayer');
    if (sdkRoot) {
      const state = xhsState(sdkRoot);
      if (volumeControl || volumeKey) state.manualSound = true;
      const menu = target.closest?.(RATE_MENU);
      if (menu && isMainPlayer(sdkRoot)) readRateGesture(event, sdkRoot, state, menu);
    } else if (volumeKey) {
      document.querySelectorAll('.xgplayer-playing').forEach(root => { xhsState(root).manualSound = true; });
    }
    const nativeControl = event.type !== 'keydown' && target.localName === 'video' && target.controls;
    if (target.localName === 'video' && target.controls && controlInput) {
      nativeRateGestures.set(target, performance.now() + 1000);
    }
    // 原生控件会把事件的 target 显示为 video。只在真实操作紧接着修改了音量时让出控制。
    if (nativeControl || volumeControl || volumeKey) {
      const player = target.closest?.('video, .xgplayer, .player-container, .video-container');
      const videos = player ? [player.localName === 'video' ? player : player.querySelector('video')] :
        document.querySelectorAll('video');
      for (const video of videos) {
        if (!video || video.paused || video.ended || !isMainPlayer(video)) continue;
        const start = soundStarts.get(video);
        if (start) start.controlUntil = performance.now() + 800;
      }
    }
    if (!soundNeedsGesture || event.type === 'pointerdown' || navigator.userActivation?.hasBeenActive === false) return;
    soundNeedsGesture = false;
    document.querySelectorAll('video').forEach((video) => {
      if (soundStarts.get(video)?.waiting && !video.paused && !video.ended && isMainPlayer(video)) {
        syncSound(video, 'gesture');
      }
    });
  }

  function applyVideoSettings(group) {
    const videos = document.querySelectorAll('video');
    if (group !== 'sound') videos.forEach(video => manualRateSources.delete(video));
    document.querySelectorAll('.xgplayer').forEach(root => {
      const state = xhsState(root);
      if (group !== 'speed') { state.manualSound = false; state.nextVolumeAttempt = 0; }
      syncXhsPlayer(root, group);
    });
    videos.forEach((video) => {
      if (video.paused || video.ended || !isMainPlayer(video) || transportOnly(video)) return;
      if (group !== 'sound') syncSpeed(video);
      if (group !== 'speed') syncSound(video, 'settings');
    });
  }

  function initVideo() {
    watchXhsPlayers();
    // 媒体事件不冒泡。捕获阶段能在 SPA 插入或复用播放器的当次播放就生效。
    for (const type of ['play', 'playing', 'loadedmetadata', 'durationchange', 'ratechange',
      'volumechange', 'loadstart', 'emptied', 'timeupdate']) {
      document.addEventListener(type, handleMediaEvent, true);
    }
    for (const type of ['pointerdown', 'click', 'touchend', 'keydown', 'input']) {
      document.addEventListener(type, handleVideoGesture, true);
    }
    applyVideoSettings();
  }

  /* ============================================================
   * 7. 可视化设置面板（Shadow DOM，右上角，折叠分组）
   * ============================================================ */

  let shadow;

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
    .quick button[aria-pressed=false] { background: #fff; color: #ff2442; }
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
    const host = document.createElement('div');
    host.id = 'xhs-enh-host';
    shadow = host.attachShadow({ mode: 'open' });
    document.documentElement.appendChild(host);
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
          h('input', { type: 'range', id: 'rateRange', min: '0.5', max: '4', step: '0.25', 'aria-label': '播放倍速' }),
          h('span', { class: 'val', id: 'rateVal', text: '1.5x' })
        ),
        h('div', { class: 'row quick', id: 'rateButtons' }),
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
      rateButtons: shadow.querySelector('#rateButtons'),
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
  let hintTimer = null;

  function flash(msg) {
    if (!ui) return;
    try { ui.hint.textContent = msg; } catch (e) { /* ignore */ }
    if (hintTimer) clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { try { ui.hint.textContent = '修改后自动保存'; } catch (e) { /* ignore */ } }, 1600);
  }

  function savePanelChanges() {
    saveSettings();
    flash('已保存 ✓');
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
    renderRateControls();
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

  function renderRateControls() {
    if (!ui) return;
    const video = activeVideo();
    const menu = video?.closest('.xgplayer')?.querySelector(RATE_MENU);
    const options = menu ? Array.from(menu.querySelectorAll('li[cname]'), li => Number(li.getAttribute('cname')))
      .filter(rate => rate > 0).sort((a, b) => a - b) : [];
    const actual = options.length ? selectedRate(menu) : video?.playbackRate;
    const rate = actual || settings.video.rate;
    const choices = options.length ? options : [1, 1.25, 1.5, 2, 3];
    ui.rateRange.hidden = !!options.length;
    ui.rateRange.value = rate;
    const label = formatRate(rate);
    if (ui.rateVal.textContent !== label) ui.rateVal.textContent = label;
    if (ui.rateButtons.dataset.choices !== choices.join(',')) {
      ui.rateButtons.dataset.choices = choices.join(',');
      ui.rateButtons.replaceChildren(...choices.map(value =>
        h('button', { type: 'button', 'data-rate': value, text: formatRate(value), onclick: () => setRate(value) })));
    }
    for (const button of ui.rateButtons.children) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.rate) === rate));
    }
  }

  function setRate(value, video = activeVideo()) {
    const rate = Number(value);
    if (!Number.isFinite(rate) || rate < 0.5 || rate > 4) return;
    const changed = settings.video.rate !== rate;
    settings.video.rate = rate;
    if (video) {
      manualRateSources.set(video, { source: mediaSource(video), path: location.pathname });
      syncSpeed(video);
    }
    renderRateControls();
    if (changed) savePanelChanges();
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
    savePanelChanges();
  }

  function onTabKwAdd() {
    const kw = ui.tabKwInput.value.trim();
    if (!kw) return;
    if (!settings.tabs.hidden.includes(kw)) settings.tabs.hidden.push(kw);
    ui.tabKwInput.value = '';
    applyTabs();
    renderTabHiddenList();
    savePanelChanges();
  }

  function onLinkAdd() {
    settings.sidebar.customLinks.push({ emoji: '🔗', title: '', url: '' });
    renderLinkList(true);
    savePanelChanges();
  }

  function onReset() {
    if (!confirm('确定要恢复默认设置吗？')) return;
    settings = JSON.parse(JSON.stringify(DEFAULTS));
    saveSettings();
    applySidebar();
    applyTabs();
    applyVideoSettings();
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
        savePanelChanges();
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
        savePanelChanges();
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
      em.addEventListener('input', () => { link.emoji = em.value.trim(); savePanelChanges(); renderCustomLinks(); });
      ti.addEventListener('input', () => { link.title = ti.value; savePanelChanges(); renderCustomLinks(); });
      ur.addEventListener('input', () => { link.url = ur.value.trim(); savePanelChanges(); renderCustomLinks(); });
      const del = h('button', { class: 'mini danger', text: '✕', title: '删除' });
      del.addEventListener('click', () => {
        settings.sidebar.customLinks.splice(idx, 1);
        savePanelChanges();
        renderLinkList();
        renderCustomLinks();
      });
      const row = h('div', { class: 'link-row' }, em, ti, ur, del);
      ui.linkList.appendChild(row);
      if (focusNew && idx === settings.sidebar.customLinks.length - 1) em.focus();
    });
  }

  function bindEvents(u) {
    u.speedEnabled.addEventListener('change', () => {
      settings.video.speedEnabled = u.speedEnabled.checked;
      applyVideoSettings('speed');
      savePanelChanges();
    });
    u.rateRange.addEventListener('input', () => setRate(u.rateRange.value));
    u.longOnly.addEventListener('change', () => {
      settings.video.longOnly = u.longOnly.checked;
      u.longMin.disabled = !u.longOnly.checked;
      applyVideoSettings('speed');
      savePanelChanges();
    });
    u.longMin.addEventListener('input', () => {
      const n = parseInt(u.longMin.value, 10);
      settings.video.longMinSec = isFinite(n) ? clamp(n, 1, 86400) : 60;
      applyVideoSettings('speed');
      savePanelChanges();
    });
    u.unmute.addEventListener('change', () => {
      settings.video.unmuteEnabled = u.unmute.checked;
      applyVideoSettings('sound');
      savePanelChanges();
    });
    u.volRange.addEventListener('input', () => {
      settings.video.volume = parseFloat(u.volRange.value);
      u.volVal.textContent = Math.round(settings.video.volume * 100) + '%';
      applyVideoSettings('sound');
      savePanelChanges();
    });
    u.newTab.addEventListener('change', () => {
      settings.sidebar.openInNewTab = u.newTab.checked;
      savePanelChanges();
      renderCustomLinks();
    });
    u.hideAllTabs.addEventListener('change', () => {
      settings.tabs.hideAll = u.hideAllTabs.checked;
      savePanelChanges();
      applyTabs();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') togglePanel(false);
    });
  }

  /* ============================================================
   * 8. 全局监控与初始化
   * ============================================================ */

  function initPanel() {
    try {
      ui = buildPanel();
      console.log('[XHS-Enh] 面板构建完成，点击右上角 ⚙ 按钮即可展开');
    } catch (e) {
      console.error('[XHS-Enh] 面板构建失败', e);
      return;
    }

    try { bindEvents(ui); } catch (e) { console.error('[XHS-Enh] 绑定面板事件失败', e); }

    // 油猴菜单命令
    try {
      if (typeof GM_registerMenuCommand === 'function') {
        GM_registerMenuCommand('⚙ 打开设置面板', () => togglePanel(true));
        GM_registerMenuCommand('↺ 恢复默认设置', () => onReset());
      }
    } catch (e) { /* ignore */ }

    console.log('[XHS-Enh] 初始化完成');
  }

  function observeNavigation() {
    injectPageCss();
    let tabsFrame = 0;
    function scheduleTabs() {
      if (tabsFrame || !(settings.tabs.hideAll || settings.tabs.hidden.length)) return;
      tabsFrame = requestAnimationFrame(() => {
        tabsFrame = 0;
        applyTabs();
      });
    }
    const observer = new MutationObserver(records => {
      // 在浏览器绘制之前处理 Vue 新建或复用的导航行。
      if ((settings.sidebar.hidden.length || settings.sidebar.customLinks.length) && sidebarMutated(records)) {
        applySidebar();
      }
      if (records.some(record => record.type !== 'attributes')) scheduleTabs();
    });
    observer.observe(document.documentElement, {
      subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ['class', 'id', 'href', 'title', 'aria-label', 'role']
    });
    applySidebar();
    scheduleTabs();
  }

  initVideo();
  if (document.documentElement) {
    observeNavigation();
  } else {
    const documentObserver = new MutationObserver(() => {
      if (!document.documentElement) return;
      documentObserver.disconnect();
      observeNavigation();
    });
    documentObserver.observe(document, { childList: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPanel, { once: true });
  } else {
    initPanel();
  }
})();
