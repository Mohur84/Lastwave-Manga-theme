// Manga Ink — theme.js (LastWave 3.0, apiVersion: 1)
// Runs as: new Function('LastWave', 'pluginId', source)(window.LastWave, id)

const offs = [];
const activeUnmounts = new Set();
const store = LastWave.storage(pluginId);

const prefs = {
  sfxEnabled: store.get('sfxEnabled', true),
  colorReveal: store.get('colorReveal', true),
  fpsCap: store.get('fpsCap', 30) === 60 ? 60 : 30,
  bgIntensity: store.get('bgIntensity', 55),
  barHeight: store.get('barHeight', 100), // % of the strip under the toolbar
  barGap: store.get('barGap', 20), // px between neighbouring bars
  barsMotion: store.get('barsMotion', null), // null: follow the system motion setting
};

// 0 hides the background art, 100 shows it at full strength
function applyIntensity() {
  document.documentElement.style.setProperty('--mw-art-wash', `${100 - prefs.bgIntensity}%`);
}
applyIntensity();

const prefListeners = new Set();
function notifyPrefs() {
  prefListeners.forEach((fn) => fn(prefs));
}
function savePref(key, val) {
  prefs[key] = val;
  store.set(key, val);
  syncRootAttrs();
  notifyPrefs();
}

function isReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function isPerfMode() {
  return document.documentElement.dataset.performance === 'true';
}

// --------------------------------------------------------------------------
// 1. Root attributes for CSS-driven playback state & Color-Spread reveal
// --------------------------------------------------------------------------

function syncRootAttrs() {
  const root = document.documentElement;
  root.setAttribute('data-mw-playing', LastWave.player.isPlaying() ? 'true' : 'false');
  root.setAttribute('data-mw-color-reveal', prefs.colorReveal ? 'true' : 'false');
}

syncRootAttrs();

// --------------------------------------------------------------------------
// 2. Bold Ink Icon Pack (20 verified LastWave icon names)
// --------------------------------------------------------------------------

offs.push(
  LastWave.ui.registerIconPack(
    {
      play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3l15 9-15 9V3z"/></svg>',
      pause: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>',
      next: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 4l11 8-11 8V4zM17 4h3v16h-3z"/></svg>',
      prev: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M20 4L9 12l11 8V4zM4 4h3v16H4z"/></svg>',
      shuffle: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" d="M3 7h4l10 10h4M3 17h4l4-4M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
      repeat: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" d="M4 8h14l-3-3M20 16H6l3 3M4 8v6M20 16v-6"/></svg>',
      repeatOne: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" d="M4 8h14l-3-3M20 16H6l3 3M12 10v5"/></svg>',
      heart: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="miter" d="M12 20L4 12 4 7 8 5 12 9 16 5 20 7 20 12z"/></svg>',
      queue: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 5h18v3H3zM3 11h12v3H3zM3 17h9v3H3zM17 13l5 3.5-5 3.5V13z"/></svg>',
      lyrics: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="miter" d="M3 4h18v12H10l-5 4v-4H3zM7 9h10M7 13h6"/></svg>',
      home: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="miter" d="M3 11l9-8 9 8v9h-6v-6H9v6H3z"/></svg>',
      search: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" d="M4 4h11v11H4zM15 15l5 5"/></svg>',
      library: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="miter" d="M4 4h4v16H4zM10 4h4v16h-4zM16 5l4 1-2 14-4-1z"/></svg>',
      stats: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 13h4v8H3zM10 5h4v16h-4zM17 9h4v12h-4z"/></svg>',
      settings: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="miter" d="M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1zM9 12h6v0H9z"/></svg>',
      sparkles: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8L12 1z"/></svg>',
      readingMode: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="miter" d="M3 4h8v16H3zM13 4h8v16h-8zM6 8h2M16 8h2M6 12h2M16 12h5"/></svg>',
      volumeHigh: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9h5l5-5v16l-5-5H3z"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" d="M16 8l3 4-3 4M19 5l3 7-3 7"/></svg>',
      volumeLow: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9h5l5-5v16l-5-5H3z"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" d="M16 9l2 3-2 3"/></svg>',
      volumeMute: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9h5l5-5v16l-5-5H3z"/><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" d="M16 9l6 6M22 9l-6 6"/></svg>',
    },
    pluginId
  )
);

// --------------------------------------------------------------------------
// 3. SFX Onomatopoeia Overlay (ドンッ / パッ / シーン)
// --------------------------------------------------------------------------

const sfxStage = document.createElement('div');
sfxStage.id = 'mw-sfx-stage';
sfxStage.setAttribute('aria-hidden', 'true');
document.body.appendChild(sfxStage);

let sfxTimer = 0;
let lastSfxAt = 0;

function fireSfx(kana, romanji, force) {
  if (!prefs.sfxEnabled || isPerfMode() || isReducedMotion()) return;
  if (LastWave.window?.isMiniPlayer?.()) return;
  const now = Date.now();
  if (!force && now - lastSfxAt < 350) return;
  lastSfxAt = now;

  clearTimeout(sfxTimer);
  while (sfxStage.firstChild) sfxStage.removeChild(sfxStage.firstChild);

  const badge = document.createElement('div');
  badge.className = 'mw-sfx-pop';
  badge.textContent = kana;

  if (romanji) {
    const sub = document.createElement('span');
    sub.className = 'mw-sfx-sub';
    sub.textContent = romanji;
    badge.appendChild(sub);
  }

  sfxStage.appendChild(badge);
  sfxTimer = setTimeout(() => {
    badge.remove();
  }, 820);
}

// --------------------------------------------------------------------------
// 4. Live Audio-Reactive CSS Variables (--mw-bass, --mw-rms)
// --------------------------------------------------------------------------

let smoothBass = 0;
let smoothRms = 0;

offs.push(
  LastWave.player.onSpectrum((frame) => {
    if (isPerfMode() || isReducedMotion()) {
      document.documentElement.style.setProperty('--mw-bass', '0');
      document.documentElement.style.setProperty('--mw-rms', '0');
      return;
    }
    const bins = frame && frame.bins ? frame.bins : [];
    const bassRaw =
      ((bins[0] || 0) + (bins[1] || 0) + (bins[2] || 0) + (bins[3] || 0) + (bins[4] || 0)) / 5;
    smoothBass += (bassRaw - smoothBass) * 0.3;
    smoothRms += (((frame && frame.rms) || 0) - smoothRms) * 0.22;

    document.documentElement.style.setProperty('--mw-bass', smoothBass.toFixed(3));
    document.documentElement.style.setProperty('--mw-rms', smoothRms.toFixed(3));
  })
);

let lastTrackId = LastWave.player.getCurrentTrack()?.id;
let lastPlaying = LastWave.player.isPlaying();
let lastTrackAt = 0;
let stateTimer = 0;

offs.push(
  LastWave.events.on('trackChange', (track) => {
    syncRootAttrs();
    if (!track || track.id === lastTrackId) return;
    lastTrackId = track.id;
    lastTrackAt = Date.now();
    fireSfx('ドンッ', 'NEXT CHAPTER', true);
  })
);

offs.push(
  LastWave.events.on('playState', (state) => {
    syncRootAttrs();
    if (!(state && state.isPlaying)) {
      smoothBass = 0;
      smoothRms = 0;
      document.documentElement.style.setProperty('--mw-bass', '0');
      document.documentElement.style.setProperty('--mw-rms', '0');
    }
    // A skip reports pause then play: wait, then stamp only a real change
    clearTimeout(stateTimer);
    stateTimer = setTimeout(() => {
      const playing = LastWave.player.isPlaying();
      if (playing === lastPlaying) return;
      lastPlaying = playing;
      if (Date.now() - lastTrackAt < 1200) return;
      fireSfx(playing ? 'パッ' : 'シーン', playing ? 'PLAY' : 'PAUSE');
    }, 250);
  })
);

// --------------------------------------------------------------------------
// 5. Sidebar Route, Player Bar Toggle & Track Context Menu Action
// --------------------------------------------------------------------------

offs.push(
  LastWave.ui.registerSidebarItem(
    {
      id: 'manga-spread-nav',
      label: 'Manga Panel',
      route: '/app/manga-spread',
      icon: 'readingMode',
    },
    pluginId
  )
);

offs.push(
  LastWave.ui.registerPlayerBarControl(
    {
      id: 'mw-sfx-toggle',
      label: 'Toggle Manga SFX',
      icon: 'sparkles',
      onClick: () => {
        const next = !prefs.sfxEnabled;
        savePref('sfxEnabled', next);
        announceSfx();
        if (next) fireSfx('ドンッ', 'SFX ON');
      },
    },
    pluginId
  )
);

offs.push(
  LastWave.ui.registerTrackMenuItem(
    {
      id: 'mw-open-panel',
      label: 'Open in Manga Panel',
      onClick: (track) => {
        LastWave.nav.navigate('/app/manga-spread');
        if (track && track.title) {
          fireSfx('ズンッ', 'PANEL OPEN');
        }
      },
    },
    pluginId
  )
);

// --------------------------------------------------------------------------
// 6. Custom App Page — /app/manga-spread (Focus-Line Visualiser + Chapters)
// --------------------------------------------------------------------------

function announceSfx() {
  const on = prefs.sfxEnabled;
  const why = isPerfMode() ? 'Performance Mode is on' : isReducedMotion() ? 'reduced motion is on in your system' : '';
  LastWave.ui.showToast(
    on ? 'Manga SFX: ON' : 'Manga SFX: OFF',
    !on ? 'SFX stamps muted.' : why ? `Stamps stay hidden while ${why}.` : 'Stamps appear on track changes.',
    on && why ? 'warning' : 'info'
  );
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function readCanvasColors() {
  const cs = getComputedStyle(document.documentElement);
  return {
    paper: cs.getPropertyValue('--mw-paper').trim() || '#f7f5ee',
    ink: cs.getPropertyValue('--mw-ink').trim() || '#111111',
    accent: cs.getPropertyValue('--lw-accent').trim() || '#e63946',
  };
}

offs.push(
  LastWave.ui.registerCustomApp(
    {
      id: 'manga-spread-page',
      route: '/app/manga-spread',
      title: 'Manga Panel',
      mount(container) {
        container.innerHTML = '';

        const root = el('div', 'mw-spread-root');
        const grid = el('div', 'mw-spread-grid');

        // LEFT: Hero Focus-Line Panel
        const heroPanel = el('section', 'mw-panel');
        const heroStage = el('div', 'mw-hero-stage');

        const canvas = el('canvas', 'mw-speed-canvas');
        heroStage.appendChild(canvas);

        const stampBadge = el('div', 'mw-stamp-badge', '一時停止 // PAUSED');
        heroStage.appendChild(stampBadge);

        const artFrame = el('div', 'mw-art-frame');
        const artImg = document.createElement('img');
        artImg.className = 'mw-art-img';
        artImg.alt = 'Current album artwork';
        const artFallback = el('div', 'mw-art-fallback', 'NO INK');
        artFrame.appendChild(artImg);
        artFrame.appendChild(artFallback);
        heroStage.appendChild(artFrame);

        const heroFooter = el('div', 'mw-hero-footer');
        const metaRow = el('div', 'mw-track-meta');
        const metaText = el('div');
        metaText.style.minWidth = '0';
        const titleEl = el('div', 'mw-track-title', 'No Chapter Loaded');
        const artistEl = el('div', 'mw-track-artist', 'Play a track to open the spread');
        metaText.appendChild(titleEl);
        metaText.appendChild(artistEl);
        const codecEl = el('div', 'mw-codec-pill', 'READY');
        metaRow.appendChild(metaText);
        metaRow.appendChild(codecEl);

        // Progress bar
        const progWrap = el('div', 'mw-progress-wrap');
        const curTimeEl = el('span', '', '0:00');
        const progTrack = el('div', 'mw-progress-track');
        const progFill = el('div', 'mw-progress-fill');
        progTrack.appendChild(progFill);
        const durTimeEl = el('span', '', '0:00');
        progWrap.appendChild(curTimeEl);
        progWrap.appendChild(progTrack);
        progWrap.appendChild(durTimeEl);

        // Transport controls
        const ctrlRow = el('div', 'mw-controls-row');
        const prevBtn = el('button', 'mw-btn', 'Prev');
        const playBtn = el('button', 'mw-btn is-primary', 'Play');
        const nextBtn = el('button', 'mw-btn', 'Next');
        const likeBtn = el('button', 'mw-btn', 'Like');
        const lyricsBtn = el('button', 'mw-btn', 'Speech Lyrics');
        ctrlRow.append(prevBtn, playBtn, nextBtn, likeBtn, lyricsBtn);

        heroFooter.append(metaRow, progWrap, ctrlRow);
        heroPanel.append(heroStage, heroFooter);

        // RIGHT: Numbered Chapter Queue Panel
        const queuePanel = el('aside', 'mw-panel');
        const queueHeader = el('div', 'mw-queue-header');
        const qHeadLeft = el('span', '', 'INDEX // CHAPTERS');
        const qHeadCount = el('span', '', '00');
        queueHeader.append(qHeadLeft, qHeadCount);

        const queueList = el('div', 'mw-queue-list');
        queuePanel.append(queueHeader, queueList);

        grid.append(heroPanel, queuePanel);

        // BOTTOM: Live Settings Toolbar
        const toolbar = el('div', 'mw-toolbar');
        const toggleGroup = el('div', 'mw-toolbar-group');
        const sfxToggle = el('button', 'mw-btn');
        const colorToggle = el('button', 'mw-btn');
        const fpsToggle = el('button', 'mw-btn');
        const bgControl = el('label', 'mw-intensity');
        const bgLabel = el('span');
        const bgInput = document.createElement('input');
        bgInput.type = 'range';
        bgInput.min = '0';
        bgInput.max = '100';
        bgInput.step = '5';
        bgControl.append(bgLabel, bgInput);
        let peekTimer = 0;
        const barsToggle = el('button', 'mw-btn');
        const barsMoving = () => !isPerfMode() && (prefs.barsMotion ?? !isReducedMotion());
        const barSlider = (key, label, unit, min, max, step) => {
          const control = el('label', 'mw-intensity mw-bar-control');
          const text = el('span');
          const input = document.createElement('input');
          Object.assign(input, { type: 'range', min, max, step });
          control.append(text, input);
          const sync = () => {
            input.value = String(prefs[key]);
            text.textContent = `${label} ${prefs[key]}${unit}`;
          };
          input.addEventListener('input', () => {
            prefs[key] = Number(input.value);
            store.set(key, prefs[key]);
            sync();
          });
          return { control, sync };
        };
        const heightControl = barSlider('barHeight', 'Height', '%', 10, 100, 5);
        const gapControl = barSlider('barGap', 'Gap', 'px', 0, 40, 2);
        toggleGroup.append(sfxToggle, colorToggle, fpsToggle, barsToggle, bgControl, heightControl.control, gapControl.control);
        barsToggle.addEventListener('click', () => {
          prefs.barsMotion = !barsMoving();
          store.set('barsMotion', prefs.barsMotion);
          updateToolbar();
        });

        const variantChip = el('div', 'mw-variant-chip');
        toolbar.append(toggleGroup, variantChip);

        const eqCanvas = el('canvas', 'mw-eq');
        eqCanvas.setAttribute('aria-hidden', 'true');
        root.append(grid, toolbar, eqCanvas);
        container.appendChild(root);

        // The app gives this view no fixed height, so measure down to the player bar
        const stage = container.closest('[data-lw="main-stage"]');
        const fitRoot = () => {
          if (!stage) return;
          const pad = parseFloat(getComputedStyle(stage).paddingBottom) || 0;
          const space = stage.getBoundingClientRect().bottom - pad - container.getBoundingClientRect().top;
          root.style.minHeight = `${Math.floor(Math.min(space, stage.clientHeight))}px`;
        };
        const stageRo = new ResizeObserver(fitRoot);
        if (stage) stageRo.observe(stage);
        fitRoot();

        // Sync UI helpers
        function updateToolbar() {
          sfxToggle.textContent = prefs.sfxEnabled ? 'SFX: ON (ドンッ)' : 'SFX: OFF';
          sfxToggle.classList.toggle('is-active', prefs.sfxEnabled);

          colorToggle.textContent = prefs.colorReveal ? 'Color Spread: ON' : 'Color Spread: OFF';
          colorToggle.classList.toggle('is-active', prefs.colorReveal);

          fpsToggle.textContent = `Visualiser: ${prefs.fpsCap} FPS`;
          barsToggle.textContent = `Bars: ${barsMoving() ? 'Moving' : 'Still'}`;
          barsToggle.classList.toggle('is-active', barsMoving());
          heightControl.sync();
          gapControl.sync();
          bgInput.value = String(prefs.bgIntensity);
          bgLabel.textContent = `Background ${prefs.bgIntensity}%`;

          const v =
            LastWave.theme?.getVariant?.() || document.documentElement.dataset.lwThemeVariant || 'color-spread';
          variantChip.textContent = `EDITION: ${String(v).replace(/-/g, ' ')}`;
        }

        function updateTrackUI() {
          const track = LastWave.player.getCurrentTrack();
          const playing = LastWave.player.isPlaying();

          stampBadge.textContent = playing ? '再生中 // PLAYING' : '一時停止 // PAUSED';
          playBtn.textContent = playing ? 'Pause' : 'Play';

          if (!track) {
            titleEl.textContent = 'No Chapter Loaded';
            artistEl.textContent = 'Play a track to open the spread';
            codecEl.textContent = 'READY';
            artImg.style.display = 'none';
            artImg.removeAttribute('src');
            artFallback.style.display = 'block';
            likeBtn.textContent = 'Like';
            likeBtn.classList.remove('is-active');
            return;
          }

          titleEl.textContent = track.title || 'Untitled';
          artistEl.textContent = [track.artist, track.album].filter(Boolean).join(' — ');

          const spec = [
            track.codec ? String(track.codec).toUpperCase() : '',
            track.bitDepth ? `${track.bitDepth}-bit` : '',
            track.sampleRateHz ? `${Math.round(track.sampleRateHz / 100) / 10}kHz` : '',
          ]
            .filter(Boolean)
            .join(' · ');
          codecEl.textContent = spec || 'AUDIO';

          if (track.artworkUrl) {
            artImg.src = track.artworkUrl;
            artImg.style.display = 'block';
            artFallback.style.display = 'none';
          } else {
            artImg.style.display = 'none';
            artImg.removeAttribute('src');
            artFallback.style.display = 'block';
          }

          artImg.classList.toggle('is-mono', prefs.colorReveal && !playing);

          const liked = LastWave.library.isLiked(track.id);
          likeBtn.textContent = liked ? 'Liked ★' : 'Like';
          likeBtn.classList.toggle('is-active', liked);
        }

        function updateQueueUI() {
          const queue = LastWave.player.getQueue() || [];
          const current = LastWave.player.getCurrentTrack();
          qHeadCount.textContent = String(queue.length).padStart(2, '0');
          while (queueList.firstChild) queueList.removeChild(queueList.firstChild);

          if (!queue.length) {
            const empty = el('div', 'mw-chapter-artist', 'Queue is empty — add tracks to read chapters.');
            empty.style.padding = '12px';
            queueList.appendChild(empty);
            return;
          }

          queue.forEach((item, idx) => {
            const row = el('button', 'mw-chapter-row');
            const isCurrent = current && item.id === current.id;
            if (isCurrent) row.classList.add('is-current');

            const numStr = `CH.${String(idx + 1).padStart(3, '0')}`;
            const num = el('span', 'mw-chapter-num', numStr);

            const info = el('div', 'mw-chapter-info');
            info.append(
              el('div', 'mw-chapter-title', item.title || 'Untitled'),
              el('div', 'mw-chapter-artist', item.artist || 'Unknown Artist')
            );

            row.append(num, info);
            row.addEventListener('click', () => {
              LastWave.player.playAt(idx);
            });
            queueList.appendChild(row);
          });
        }

        // Control bindings
        prevBtn.addEventListener('click', () => LastWave.player.previous());
        playBtn.addEventListener('click', () => LastWave.player.togglePlay());
        nextBtn.addEventListener('click', () => LastWave.player.next());
        likeBtn.addEventListener('click', () => {
          const cur = LastWave.player.getCurrentTrack();
          if (!cur) return;
          LastWave.library.toggleLike(cur);
          setTimeout(updateTrackUI, 40);
        });
        lyricsBtn.addEventListener('click', () => LastWave.nav.navigate('/now-playing'));

        progTrack.addEventListener('click', (e) => {
          const dur = LastWave.player.getDuration();
          if (!dur || dur <= 0) return;
          const rect = progTrack.getBoundingClientRect();
          const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
          LastWave.player.seek(ratio * dur);
        });

        sfxToggle.addEventListener('click', () => {
          savePref('sfxEnabled', !prefs.sfxEnabled);
          announceSfx();
          if (prefs.sfxEnabled) fireSfx('ドンッ', 'SFX ON');
        });
        colorToggle.addEventListener('click', () => {
          savePref('colorReveal', !prefs.colorReveal);
          updateTrackUI();
        });
        fpsToggle.addEventListener('click', () => {
          savePref('fpsCap', prefs.fpsCap === 30 ? 60 : 30);
        });

        bgInput.addEventListener('input', () => {
          prefs.bgIntensity = Number(bgInput.value);
          store.set('bgIntensity', prefs.bgIntensity);
          applyIntensity();
          updateToolbar();
          root.classList.add('is-peeking');
          clearTimeout(peekTimer);
          peekTimer = setTimeout(() => root.classList.remove('is-peeking'), 900);
        });

        // High-DPI Focus-Line Canvas Visualiser
        const ctx = canvas.getContext('2d');
        const peaks = new Array(48).fill(0);
        let bins = new Array(48).fill(0);
        let colors = readCanvasColors();

        const resizeCanvas = () => {
          const dpr = window.devicePixelRatio || 1;
          canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
          canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
        };
        const ro = new ResizeObserver(resizeCanvas);
        ro.observe(canvas);
        resizeCanvas();

        const pageOffs = [];
        pageOffs.push(
          LastWave.player.onSpectrum((frame) => {
            bins = frame && frame.bins ? frame.bins : bins;
          })
        );
        pageOffs.push(LastWave.events.on('trackChange', () => { updateTrackUI(); updateQueueUI(); }));
        pageOffs.push(LastWave.events.on('playState', updateTrackUI));
        pageOffs.push(LastWave.events.on('queueUpdate', updateQueueUI));

        if (LastWave.theme && typeof LastWave.theme.onVariantChange === 'function') {
          pageOffs.push(
            LastWave.theme.onVariantChange(() => {
              requestAnimationFrame(() => {
                colors = readCanvasColors();
                updateToolbar();
              });
            })
          );
        }

        const onPrefUpdate = () => {
          updateToolbar();
          updateTrackUI();
        };
        prefListeners.add(onPrefUpdate);

        let raf = 0;
        let lastDraw = 0;
        let checkedAt = 0;
        let seen = '';

        // Equaliser bars along the bottom, in the edition's accent colour
        const eqCtx = eqCanvas.getContext('2d');
        const levels = [];
        const drawBars = (playing) => {
          const dpr = window.devicePixelRatio || 1;
          const w = eqCanvas.clientWidth;
          const h = eqCanvas.clientHeight;
          if (!w || !h) return;
          if (eqCanvas.width !== Math.round(w * dpr) || eqCanvas.height !== Math.round(h * dpr)) {
            eqCanvas.width = Math.round(w * dpr);
            eqCanvas.height = Math.round(h * dpr);
          }
          eqCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          eqCtx.clearRect(0, 0, w, h);
          const count = Math.max(12, Math.min(48, Math.floor(w / 52)));
          const slot = w / count;
          const bar = Math.max(4, Math.round(slot - prefs.barGap));
          const rects = [];
          const live = playing && barsMoving();
          eqCtx.fillStyle = colors.accent;
          for (let i = 0; i < count; i++) {
            const bin = Math.floor((i / count) * bins.length * 0.75);
            const rest = 0.2 + 0.18 * Math.abs(Math.sin(i * 1.7));
            const target = live ? 0.08 + 0.92 * Math.min(1, bins[bin] || 0) : rest;
            const last = levels[i] ?? rest;
            levels[i] = live ? last + (target - last) * (target > last ? 0.6 : 0.18) : target;
            const height = Math.max(6, levels[i] * (h - 6) * (prefs.barHeight / 100));
            const x = Math.round(i * slot + (slot - bar) / 2);
            const y = Math.round(h - height);
            rects.push([x, y, bar, h - y + 10]); // bottom edge sits off-canvas
          }
          // All paper halos first, so a narrow gap never paints over the next bar
          eqCtx.strokeStyle = colors.paper;
          eqCtx.lineWidth = 10;
          rects.forEach((r) => eqCtx.strokeRect(...r));
          // Then an ink edge like the panels, and the fill
          eqCtx.strokeStyle = colors.ink;
          eqCtx.lineWidth = 5;
          rects.forEach((r) => {
            eqCtx.strokeRect(...r);
            eqCtx.fillRect(...r);
          });
        };

        const drawFrame = (ts) => {
          // Catch likes made elsewhere and likes that save late
          if (ts - checkedAt > 500) {
            checkedAt = ts;
            const t = LastWave.player.getCurrentTrack();
            const now = `${t?.id}|${LastWave.player.isPlaying()}|${t ? LastWave.library.isLiked(t.id) : ''}`;
            if (now !== seen) {
              seen = now;
              updateTrackUI();
            }
          }

          // Smooth progress readout via getPosition() inside rAF
          const pos = LastWave.player.getPosition() || 0;
          const dur = LastWave.player.getDuration() || 0;
          const pct = dur > 0 ? Math.min(100, Math.max(0, (pos / dur) * 100)) : 0;
          progFill.style.width = `${pct.toFixed(2)}%`;
          curTimeEl.textContent = fmtTime(pos);
          durTimeEl.textContent = fmtTime(dur);

          const minInterval = 1000 / prefs.fpsCap - 2; // allow frame jitter
          if (ts - lastDraw >= minInterval) {
            lastDraw = ts;
            const w = canvas.width;
            const h = canvas.height;
            const cx = w / 2;
            const cy = h / 2;
            const outerR = Math.hypot(cx, cy) * 1.05;
            const playing = LastWave.player.isPlaying();
            const staticMode = isPerfMode() || isReducedMotion() || !playing;
            drawBars(playing);

            ctx.fillStyle = colors.paper;
            ctx.fillRect(0, 0, w, h);

            // Subtle breathing zoom on the album frame (skip in perf/reduced motion)
            const bassScale = staticMode ? 1 : 1 + Math.min(0.05, smoothBass * 0.06);
            artFrame.style.transform = `scale(${bassScale.toFixed(3)})`;

            const artRadius = (Math.min(artFrame.offsetWidth, artFrame.offsetHeight) * (window.devicePixelRatio || 1)) / 2;

            for (let i = 0; i < 48; i++) {
              const raw = staticMode ? 0.14 : Math.min(1, bins[i] || 0);
              peaks[i] = staticMode ? 0.14 : Math.max(raw, peaks[i] - 0.012);

              const angle = (i / 48) * Math.PI * 2;
              const innerReach = Math.max(
                artRadius * 1.08,
                outerR - (outerR - artRadius * 1.08) * (0.28 + peaks[i] * 0.72)
              );
              const halfSpread = (0.008 + raw * 0.022);

              ctx.beginPath();
              ctx.moveTo(cx + Math.cos(angle - halfSpread) * outerR, cy + Math.sin(angle - halfSpread) * outerR);
              ctx.lineTo(cx + Math.cos(angle + halfSpread) * outerR, cy + Math.sin(angle + halfSpread) * outerR);
              ctx.lineTo(cx + Math.cos(angle) * innerReach, cy + Math.sin(angle) * innerReach);
              ctx.closePath();

              // Sub-bass kick wedges flash the spot accent color
              if (!staticMode && i < 9 && raw > 0.62) {
                ctx.fillStyle = colors.accent;
              } else {
                ctx.globalAlpha = staticMode ? 0.18 : 0.28 + raw * 0.68;
                ctx.fillStyle = colors.ink;
              }
              ctx.fill();
              ctx.globalAlpha = 1;
            }
          }

          raf = requestAnimationFrame(drawFrame);
        };

        updateToolbar();
        updateTrackUI();
        updateQueueUI();
        raf = requestAnimationFrame(drawFrame);

        const unmount = () => {
          cancelAnimationFrame(raf);
          clearTimeout(peekTimer);
          ro.disconnect();
          stageRo.disconnect();
          prefListeners.delete(onPrefUpdate);
          while (pageOffs.length) {
            const off = pageOffs.pop();
            if (typeof off === 'function') off();
          }
          container.innerHTML = '';
          activeUnmounts.delete(unmount);
        };
        activeUnmounts.add(unmount);
        return unmount;
      },
    },
    pluginId
  )
);

// --------------------------------------------------------------------------
// Cleanup returned to LastWave when theme is disabled, updated or removed
// --------------------------------------------------------------------------

return () => {
  clearTimeout(sfxTimer);
  clearTimeout(stateTimer);
  sfxStage.remove();

  Array.from(activeUnmounts).forEach((fn) => fn());
  while (offs.length) {
    const off = offs.pop();
    if (typeof off === 'function') off();
  }

  document.documentElement.removeAttribute('data-mw-playing');
  document.documentElement.removeAttribute('data-mw-color-reveal');
  document.documentElement.style.removeProperty('--mw-bass');
  document.documentElement.style.removeProperty('--mw-rms');
  document.documentElement.style.removeProperty('--mw-art-wash');
};