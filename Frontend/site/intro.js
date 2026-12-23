// A WORLD IN THE MAKING — Signature opening experience for Vansh Arora.
// Principle: One line. One identity. An entire world.
//
// Explicit state machine:
//   BOOT -> INTRO -> WAITING_FOR_ASSETS -> TRANSITION_TO_HERO -> INTERACTIVE
//   Alternate exits: SKIPPED -> INTERACTIVE | FALLBACK -> INTERACTIVE
//
// Acts within INTRO (full first-visit timeline):
//   act-1-thought   (0.00 - 0.44s)  Origin point & faint drafting axis
//   act-2-signature (0.44 - 1.02s)  Shared-geometry VA monogram + disappearing guides
//   act-2-stillness (1.02 - 1.22s)  Intentional stillness & editorial label
//   act-3-blueprint (1.22 - 1.92s)  2D blueprint unfolds into 3D chessboard horizon & sky
//   act-4-enter     (1.92 - 2.65s)  Portal expands through A-counter into live cloud avatar
;(() => {
  // Creative & lifecycle configuration — edit here to tune pacing or behavior.
  const CONFIG = {
    full: {
      act2AtMs: 440,
      stillnessAtMs: 1020,
      act3AtMs: 1620,
      portalAtMs: 2680,
      portalDurationMs: 780,
      exitCleanupPadMs: 120
    },
    repeat: {
      holdMs: 560,
      portalDurationMs: 520,
      exitCleanupPadMs: 90
    },
    reduced: {
      holdMs: 850,
      fadeDurationMs: 360
    },
    skipFadeMs: 220,
    stageClickGraceMs: 120,
    assetTimeoutMs: 6500,
    hardCeilingMs: 9000,
    sessionKey: 'va-world-intro-seen',
    motionKey: 'va-journey-motion',
    criticalImages: ['./site/vansh.png', './site/cumulus.png'],
    criticalFonts: ['800 16px Bricolage', '400 16px Yellowtail'],
    portalPeakScale: 64,
    // Monogram A-counter triangle center inside 220x120 viewBox: (136, 56).
    // Offset relative to optical center (110, 61) so portal aligns to hero avatar.
    portalShiftX: -0.118,
    portalShiftY: 0.042
  }

  // Expose read-only config snapshot for tuning & automated QA inspection.
  window.VAIntroConfig = Object.freeze({
    fullDurationMs: CONFIG.full.portalAtMs + CONFIG.full.portalDurationMs,
    repeatDurationMs: CONFIG.repeat.holdMs + CONFIG.repeat.portalDurationMs,
    reducedDurationMs: CONFIG.reduced.holdMs + CONFIG.reduced.fadeDurationMs,
    acts: ['act-1-thought', 'act-2-signature', 'act-2-stillness', 'act-3-blueprint', 'act-4-enter']
  })

  const root = document.documentElement
  const motionOff = () => {
    try { return localStorage.getItem(CONFIG.motionKey) === 'off' } catch { return false }
  }
  const prefersReduced = () => {
    try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
  }
  const isDeepLink = () => Boolean(location.hash && location.hash !== '#home')
  const hasSeen = () => {
    try { return sessionStorage.getItem(CONFIG.sessionKey) === '1' } catch { return false }
  }
  const markSeen = () => {
    try { sessionStorage.setItem(CONFIG.sessionKey, '1') } catch {}
  }

  const easeInOutQuart = t => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2)
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3)

  // Runtime state protected by a monotonic runId to eliminate race conditions.
  let runId = 0
  let state = 'BOOT'
  let act = ''
  let timers = []
  let rafId = 0
  let active = false
  let waiting = false
  let currentMode = 'full'
  let stageClickReady = false
  let touchStartY = null
  let assetsReady = false
  let assetsFailed = false
  let loadProgress = 0
  let lastProgressEl = null
  let reducedQuery = null

  const setState = next => {
    state = next
    root.dataset.introState = next
  }
  const setAct = next => {
    act = next
    if (next) root.dataset.introAct = next
    else delete root.dataset.introAct
  }
  const clearTimers = () => {
    for (const id of timers) clearTimeout(id)
    timers = []
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }
  const later = (token, fn, ms) => {
    const id = setTimeout(() => {
      if (token === runId) fn()
    }, ms)
    timers.push(id)
    return id
  }

  function updateReadinessUI() {
    const fill = lastProgressEl || document.querySelector('.wm-ready-fill')
    if (!fill) return
    lastProgressEl = fill
    fill.style.transform = `scaleX(${Math.max(0.08, Math.min(1, loadProgress)).toFixed(3)})`
  }

  // Track genuinely essential assets required for the first cloud-avatar hero frame.
  // Never reports 100% until all tracked checks settle (or explicitly times out).
  function trackCriticalAssets() {
    const total = CONFIG.criticalImages.length + 1 // images + critical bundled fonts
    let settled = 0
    let failed = 0
    const tick = isError => {
      settled += 1
      if (isError) failed += 1
      loadProgress = settled / total
      updateReadinessUI()
    }

    const imageChecks = CONFIG.criticalImages.map(src => new Promise(resolve => {
      const img = new Image()
      const done = err => { tick(err); resolve() }
      img.onload = () => done(false)
      img.onerror = () => done(true)
      img.src = src
      if (img.complete) done(img.naturalWidth === 0)
    }))

    const fontCheck = (async () => {
      if (!document.fonts || !document.fonts.load) { tick(false); return }
      try {
        await Promise.allSettled(CONFIG.criticalFonts.map(spec => document.fonts.load(spec)))
        await document.fonts.ready.catch(() => {})
      } catch {
        // Non-fatal: system fallbacks remain readable.
      }
      tick(false)
    })()

    const timeout = new Promise(resolve => setTimeout(() => resolve('timeout'), CONFIG.assetTimeoutMs))
    return Promise.race([Promise.all([...imageChecks, fontCheck]).then(() => 'ok'), timeout]).then(outcome => {
      assetsReady = true
      assetsFailed = failed > 0 || outcome === 'timeout'
      if (outcome === 'ok' && failed === 0) {
        loadProgress = 1
        updateReadinessUI()
      }
      if (waiting && active) {
        const opener = document.querySelector('.intro')
        if (opener) {
          if (assetsFailed && failed === CONFIG.criticalImages.length) {
            enterHero(opener, currentMode === 'reduced', true)
          } else {
            enterHero(opener, currentMode === 'reduced', false)
          }
        }
      }
      return outcome
    })
  }

  function resetPortal(opener) {
    const sky = opener?.querySelector('.wm-sky-layer')
    const rim = opener?.querySelector('#wm-portal-rim')
    const markStage = opener?.querySelector('.wm-stage')
    const markWrap = opener?.querySelector('.wm-mark-wrap')
    if (sky) sky.style.clipPath = ''
    if (rim) {
      rim.setAttribute('points', '50,48 50,48 50,48')
      rim.setAttribute('stroke-opacity', '0')
    }
    if (markStage) markStage.style.transform = ''
    if (markWrap) {
      markWrap.style.transform = ''
      markWrap.style.opacity = ''
    }
  }

  // Smoothly expand a GPU-friendly polygon(evenodd) triangular portal directly
  // from the monogram's A counter — zero full-screen SVG <mask> re-rasterization.
  function animatePortal(opener, duration, onComplete) {
    const token = runId
    const sky = opener.querySelector('.wm-sky-layer')
    const rim = opener.querySelector('#wm-portal-rim')
    const markWrap = opener.querySelector('.wm-mark-wrap')
    if (!sky) {
      onComplete()
      return
    }
    const w = Math.max(1, innerWidth)
    const h = Math.max(1, innerHeight)
    const start = performance.now()
    const isNarrow = w < h
    const fromRepeat = currentMode === 'repeat'
    const baseRx = fromRepeat ? 0 : 8
    const baseRy = fromRepeat ? 0 : -5
    const baseScale = fromRepeat ? 1 : 1.02

    // Compute exact screen-space center of the A counter so the triangle always
    // opens from inside the monogram on any viewport aspect ratio.
    let startX = w * 0.5
    let startY = h * (isNarrow ? 0.45 : 0.44)
    if (markWrap) {
      const r = markWrap.getBoundingClientRect()
      startX = r.left + r.width * (136 / 220)
      startY = r.top + r.height * (56 / 120)
    }
    const endX = w * 0.5
    const endY = h * 0.48
    // Half-size large enough that the inscribed circle exceeds the farthest corner.
    const maxRadius = Math.hypot(w, h) * 1.18

    // Normalized equilateral-ish triangle vertices around (0, 0)
    const baseTri = [[0, -1.16], [1.04, 0.86], [-1.04, 0.86]]

    const applyFrame = p => {
      const e = easeInOutQuart(p)
      const radius = e * maxRadius
      const cx = startX + (endX - startX) * e
      const cy = startY + (endY - startY) * e
      const rad = ((1 - easeOutCubic(p)) * -4) * (Math.PI / 180)
      const cos = Math.cos(rad)
      const sin = Math.sin(rad)

      const ptsPct = baseTri.map(([tx, ty]) => {
        const px = cx + (tx * cos - ty * sin) * radius
        const py = cy + (tx * sin + ty * cos) * radius
        return [(px / w) * 100, (py / h) * 100]
      })

      sky.style.clipPath = `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${ptsPct[0][0].toFixed(2)}% ${ptsPct[0][1].toFixed(2)}%, ${ptsPct[1][0].toFixed(2)}% ${ptsPct[1][1].toFixed(2)}%, ${ptsPct[2][0].toFixed(2)}% ${ptsPct[2][1].toFixed(2)}%, ${ptsPct[0][0].toFixed(2)}% ${ptsPct[0][1].toFixed(2)}%)`

      if (rim) {
        rim.setAttribute('points', ptsPct.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' '))
        const rimOp = p < 0.14 ? (p / 0.14) * 0.72 : Math.max(0, 0.72 * (1 - (p - 0.14) / 0.56))
        rim.setAttribute('stroke-opacity', rimOp.toFixed(3))
      }
      if (markWrap) {
        const push = baseScale + easeInOutQuart(p) * 2.15
        const rx = baseRx * (1 - e)
        const ry = baseRy * (1 - e)
        const op = Math.max(0, 1 - Math.pow(p, 1.12) * 2.15)
        markWrap.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(${(e * CONFIG.portalShiftX * 90).toFixed(1)}%, ${(e * CONFIG.portalShiftY * 90).toFixed(1)}%, 0) scale(${push.toFixed(3)})`
        markWrap.style.opacity = op.toFixed(3)
      }
    }

    // Apply frame 0 synchronously so there is zero 1-frame snap when CSS fold ends.
    applyFrame(0)

    const step = now => {
      if (token !== runId || !active) return
      const p = Math.min(1, (now - start) / duration)
      applyFrame(p)
      if (p < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        rafId = 0
        onComplete()
      }
    }
    rafId = requestAnimationFrame(step)
  }

  function detachListeners() {
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
    window.removeEventListener('resize', onResize)
    if (reducedQuery && reducedQuery.removeEventListener) {
      reducedQuery.removeEventListener('change', onReducedChange)
    }
  }

  function onKey(e) {
    if (!active) return
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      skip()
    }
  }
  function onWheel() {
    if (active && stageClickReady) skip()
  }
  function onTouchStart(e) {
    if (e.touches && e.touches.length === 1) touchStartY = e.touches[0].clientY
  }
  function onTouchMove(e) {
    if (!active || touchStartY == null || !e.touches || e.touches.length !== 1) return
    if (Math.abs(touchStartY - e.touches[0].clientY) > 36) {
      touchStartY = null
      skip()
    }
  }
  function onTouchEnd() {
    touchStartY = null
  }
  function onResize() {
    // Keep portal centered cleanly on orientation change during exit or waiting.
    if (!active) return
    const opener = document.querySelector('.intro')
    if (opener && waiting) resetPortal(opener)
  }
  function onReducedChange(e) {
    if (active && e.matches) {
      const opener = document.querySelector('.intro')
      if (opener) {
        opener.classList.add('is-reduced')
        enterHero(opener, true, false)
      }
    }
  }

  function finish(finalState = 'INTERACTIVE') {
    runId += 1
    clearTimers()
    active = false
    waiting = false
    stageClickReady = false
    touchStartY = null
    detachListeners()
    const opener = document.querySelector('.intro')
    if (opener) {
      resetPortal(opener)
      opener.hidden = true
      opener.classList.remove('is-waiting', 'is-reduced', 'is-repeat', 'is-exit', 'is-fallback')
      opener.onclick = null
      const skipBtn = opener.querySelector('.intro-skip')
      if (skipBtn) skipBtn.onclick = null
    }
    delete root.dataset.intro
    delete root.dataset.introPhase
    setAct('')
    setState(finalState)
    markSeen()
  }

  function skip() {
    if (!active || state === 'SKIPPED') return
    runId += 1
    const token = runId
    clearTimers()
    waiting = false
    setState('SKIPPED')
    root.dataset.introPhase = 'reveal'
    setAct('act-4-enter')
    const opener = document.querySelector('.intro')
    if (opener) {
      opener.classList.remove('is-waiting')
      opener.classList.add('is-exit', 'is-skip')
    }
    later(token, () => {
      if (opener) opener.classList.remove('is-skip')
      finish('INTERACTIVE')
    }, CONFIG.skipFadeMs)
  }

  function enterHero(opener, isReduced, useFallback) {
    if (!active || state === 'TRANSITION_TO_HERO' || state === 'SKIPPED') return
    runId += 1
    const token = runId
    clearTimers()
    waiting = false
    opener.classList.remove('is-waiting')
    if (useFallback) opener.classList.add('is-fallback')
    opener.classList.add('is-exit')
    setState(useFallback ? 'FALLBACK' : 'TRANSITION_TO_HERO')
    setAct('act-4-enter')
    root.dataset.introPhase = 'reveal'

    if (isReduced || useFallback) {
      later(token, () => finish(useFallback ? 'FALLBACK' : 'INTERACTIVE'), CONFIG.reduced.fadeDurationMs)
      return
    }
    const duration = currentMode === 'repeat' ? CONFIG.repeat.portalDurationMs : CONFIG.full.portalDurationMs
    const pad = currentMode === 'repeat' ? CONFIG.repeat.exitCleanupPadMs : CONFIG.full.exitCleanupPadMs
    animatePortal(opener, duration, () => finish('INTERACTIVE'))
    // Deterministic backup cleanup in case background tab throttles rAF.
    later(token, () => finish('INTERACTIVE'), duration + pad)
  }

  function start(mode) {
    runId += 1
    const token = runId
    clearTimers()

    const opener = document.querySelector('.intro')
    if (!opener) {
      setState('FALLBACK')
      delete root.dataset.intro
      delete root.dataset.introPhase
      return
    }

    currentMode = mode
    lastProgressEl = opener.querySelector('.wm-ready-fill')
    updateReadinessUI()
    resetPortal(opener)

    // Remove mode classes and force reflow so replay restarts CSS keyframes cleanly.
    opener.classList.remove('is-waiting', 'is-reduced', 'is-repeat', 'is-exit', 'is-skip', 'is-fallback')
    opener.hidden = false
    void opener.offsetWidth

    active = true
    waiting = false
    stageClickReady = false
    root.dataset.intro = 'play'
    delete root.dataset.introPhase
    setState('INTRO')
    setAct('act-1-thought')

    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    try {
      reducedQuery = matchMedia('(prefers-reduced-motion: reduce)')
      reducedQuery.addEventListener?.('change', onReducedChange)
    } catch {}

    // Dedicated Skip control works immediately at 0ms — including during loading.
    const skipBtn = opener.querySelector('.intro-skip')
    if (skipBtn) {
      skipBtn.onclick = e => {
        e.stopPropagation()
        skip()
      }
    }
    opener.onclick = () => {
      if (stageClickReady) skip()
    }
    later(token, () => { stageClickReady = true }, mode === 'reduced' ? 60 : CONFIG.stageClickGraceMs)

    if (mode === 'reduced') {
      opener.classList.add('is-reduced')
      setAct('act-2-stillness')
      later(token, () => enterHero(opener, true, false), CONFIG.reduced.holdMs)
      return
    }

    if (mode === 'repeat') {
      opener.classList.add('is-repeat')
      setAct('act-2-stillness')
      later(token, () => {
        if (assetsReady) enterHero(opener, false, false)
        else {
          waiting = true
          setState('WAITING_FOR_ASSETS')
          opener.classList.add('is-waiting')
        }
      }, CONFIG.repeat.holdMs)
      later(token, () => { if (active) enterHero(opener, false, assetsFailed) }, CONFIG.hardCeilingMs)
      return
    }

    // Full 4-act choreographed sequence (first visit or explicit replay).
    later(token, () => { if (active && !waiting) setAct('act-2-signature') }, CONFIG.full.act2AtMs)
    later(token, () => { if (active && !waiting) setAct('act-2-stillness') }, CONFIG.full.stillnessAtMs)
    later(token, () => { if (active && !waiting) setAct('act-3-blueprint') }, CONFIG.full.act3AtMs)
    later(token, () => {
      if (!active || state === 'SKIPPED') return
      if (assetsReady) {
        enterHero(opener, false, false)
      } else {
        waiting = true
        setState('WAITING_FOR_ASSETS')
        opener.classList.add('is-waiting')
      }
    }, CONFIG.full.portalAtMs)

    // Safety ceiling: never trap visitors behind the loader.
    later(token, () => { if (active) enterHero(opener, false, true) }, CONFIG.hardCeilingMs)
  }

  // Zero-reload public replay API (respects user motion settings and stays cached).
  window.playVAIntro = () => {
    if (motionOff()) return
    // Assets are already in memory/cache on replay; start immediately without waiting.
    assetsReady = true
    assetsFailed = false
    loadProgress = 1
    window.scrollTo({ top: 0, behavior: 'instant' })
    start(prefersReduced() ? 'reduced' : 'full')
  }

  // Expose lightweight debug getter for QA & verification scripts.
  Object.defineProperty(window, 'VAIntroState', {
    get: () => ({ state, act, mode: currentMode, assetsReady, assetsFailed, loadProgress: Number(loadProgress.toFixed(2)) })
  })

  // Immediately bypass for deep links or explicit "Motion off" preference.
  if (isDeepLink() || motionOff()) {
    setState('INTERACTIVE')
    return
  }

  const initialMode = prefersReduced() ? 'reduced' : (hasSeen() ? 'repeat' : 'full')
  root.dataset.intro = 'play'
  setState('BOOT')

  trackCriticalAssets()

  window.addEventListener('DOMContentLoaded', () => {
    const replayLink = document.querySelector('.signoff a[href="#home"]')
    if (replayLink) {
      replayLink.addEventListener('click', e => {
        if (motionOff()) return
        e.preventDefault()
        e.stopPropagation()
        if (location.hash && location.hash !== '#home') history.replaceState(null, '', '#home')
        // Trigger smooth reset to top before revealing home again.
        window.playVAIntro()
      })
    }
    if (root.dataset.intro === 'play') start(initialMode)
  }, { once: true })
})()
