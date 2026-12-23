// CLEARED FOR TAKEOFF — God Mode Precision Shutter & Kinetic Takeoff for Vansh Arora.
//
// Explicit state machine:
//   BOOT -> INTRO -> WAITING_FOR_ASSETS -> TRANSITION_TO_HERO -> INTERACTIVE
//   Alternate exits: SKIPPED -> INTERACTIVE | FALLBACK -> INTERACTIVE
//
// Timeline (first visit):
//   act-1-thought   (0.00 - 0.26s)  Ignition spark & dual reticle lock
//   act-2-signature (0.26 - 0.88s)  VA monogram spring assembly + sheen + identity wipe
//   act-2-stillness (0.88 - 1.05s)  Intentional lock-in stillness
//   act-3-blueprint (1.05 - 1.65s)  Origami fold & curved paper-plane takeoff
//   act-4-enter     (1.65 - 2.33s)  Center-out 6-blade shutter release into live hero
;(() => {
  const CONFIG = {
    full: {
      act2AtMs: 260,
      stillnessAtMs: 880,
      act3AtMs: 1050,
      portalAtMs: 1650,
      portalDurationMs: 680,
      exitCleanupPadMs: 40
    },
    repeat: {
      holdMs: 780,
      portalDurationMs: 680,
      exitCleanupPadMs: 40
    },
    reduced: {
      holdMs: 520,
      fadeDurationMs: 260
    },
    skipFadeMs: 260,
    stageClickGraceMs: 120,
    assetTimeoutMs: 6500,
    hardCeilingMs: 9000,
    sessionKey: 'va-world-intro-seen',
    motionKey: 'va-journey-motion',
    criticalImages: ['./site/vansh.png', './site/cumulus.png'],
    criticalFonts: ['800 16px Bricolage', '400 16px Yellowtail']
  }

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
  let lastPctEl = null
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

  function updateReadinessUI(timelineRatio) {
    const fill = lastProgressEl || document.querySelector('.wm-ready-fill')
    if (fill) {
      lastProgressEl = fill
      fill.style.transform = `scaleX(${Math.max(0.08, Math.min(1, loadProgress)).toFixed(3)})`
    }
    const pctEl = lastPctEl || document.getElementById('shutter-pct')
    if (pctEl) {
      lastPctEl = pctEl
      const ratio = typeof timelineRatio === 'number'
        ? Math.min(timelineRatio, assetsReady ? 1 : Math.max(0.18, loadProgress))
        : loadProgress
      const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)))
      pctEl.textContent = `${String(pct).padStart(2, '0')}%`
    }
  }

  function startTelemetryCounter(token, durationMs) {
    if (typeof performance === 'undefined' || typeof requestAnimationFrame !== 'function') return
    const start = performance.now()
    const step = now => {
      if (token !== runId || !active) return
      const p = Math.min(1, (now - start) / durationMs)
      // Ease-out curve for crisp HUD readout
      const eased = 1 - Math.pow(1 - p, 2.2)
      updateReadinessUI(eased)
      if (p < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        rafId = 0
      }
    }
    rafId = requestAnimationFrame(step)
  }

  function trackCriticalAssets() {
    const total = CONFIG.criticalImages.length + 1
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

  function detachListeners() {
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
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
      opener.hidden = true
      opener.classList.remove('is-waiting', 'is-reduced', 'is-repeat', 'is-exit', 'is-skip', 'is-fallback')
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
      opener.classList.add('is-skip', 'is-exit')
    }
    later(token, () => finish('INTERACTIVE'), CONFIG.skipFadeMs)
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
    lastPctEl = opener.querySelector('#shutter-pct')
    updateReadinessUI(mode === 'reduced' ? 1 : 0)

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
    try {
      reducedQuery = matchMedia('(prefers-reduced-motion: reduce)')
      reducedQuery.addEventListener?.('change', onReducedChange)
    } catch {}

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
      startTelemetryCounter(token, CONFIG.repeat.holdMs - 60)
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

    // Full 4-act choreographed sequence
    startTelemetryCounter(token, CONFIG.full.portalAtMs - 100)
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

    later(token, () => { if (active) enterHero(opener, false, true) }, CONFIG.hardCeilingMs)
  }

  window.playVAIntro = () => {
    if (motionOff()) return
    assetsReady = true
    assetsFailed = false
    loadProgress = 1
    window.scrollTo({ top: 0, behavior: 'instant' })
    start(prefersReduced() ? 'reduced' : 'full')
  }

  Object.defineProperty(window, 'VAIntroState', {
    get: () => ({ state, act, mode: currentMode, assetsReady, assetsFailed, loadProgress: Number(loadProgress.toFixed(2)) })
  })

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
        window.playVAIntro()
      })
    }
    if (root.dataset.intro === 'play') start(initialMode)
  }, { once: true })
})()
