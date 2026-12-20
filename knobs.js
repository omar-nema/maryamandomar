// Texture knobs: a little control panel for trying out looks.
// Only shows on your own machine (localhost), or anywhere with ?knobs in the URL.
// Settings are saved in this browser only. Use "Copy settings" to keep a look
// for real: paste the copied block at the end of styles.css.

;(() => {
  const local = ['localhost', '127.0.0.1', '::1', ''].includes(location.hostname)
  if (!local && !new URLSearchParams(location.search).has('knobs')) return

  const STORE = 'wedding-knobs'
  const root = document.documentElement

  // Builds a noise texture as an SVG image, so its scale can be changed live
  const noiseImage = (freq, size, id, type = 'fractalNoise', octaves = 3) =>
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'%3E%3Cfilter id='${id}'%3E%3CfeTurbulence type='${type}' baseFrequency='${freq}' numOctaves='${octaves}' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23${id})'/%3E%3C/svg%3E")`

  const images = {
    '--grain-image': (v) => noiseImage(v, 240, 'n'),
    '--mottle-image': (v) => noiseImage(v, 900, 'm'),
    '--fibers-image': (v) => noiseImage(`${(v / 25).toFixed(4)} ${v}`, 600, 'f', 'turbulence', 2),
  }

  // kind: 'var' sets a CSS variable, 'attr' sets data-* on <html>,
  // 'image' rebuilds a noise texture (target says which one)
  const groups = [
    {
      title: 'Type',
      knobs: [
        { id: '--display-weight', label: 'Headline weight', min: 300, max: 700, step: 100, value: 600 },
        { id: '--body-weight', label: 'Text weight', min: 300, max: 700, step: 100, value: 400 },
      ],
    },
    {
      title: 'Background colours',
      knobs: [
        { id: '--lavender', label: 'Colour 1', type: 'color', value: '#eae4fb' },
        { id: '--bg-2', label: 'Colour 2', type: 'color', value: '#f7e3ee' },
        { id: 'gradient', label: 'Mix', kind: 'attr', type: 'select', options: ['none', 'linear', 'radial', 'blobs'], value: 'none' },
        { id: '--bg-mix', label: 'Colour 2 reach', min: 20, max: 160, step: 1, value: 100, unit: '%' },
        { id: '--bg-angle', label: 'Angle (linear)', min: 0, max: 360, step: 5, value: 160, unit: 'deg' },
        { id: '--bg-x', label: 'Glow X (radial, blobs)', min: 0, max: 100, step: 1, value: 80, unit: '%' },
        { id: '--bg-y', label: 'Glow Y (radial, blobs)', min: 0, max: 100, step: 1, value: 15, unit: '%' },
      ],
    },
    {
      title: 'Pattern',
      knobs: [
        { id: 'pattern', label: 'Pattern', kind: 'attr', type: 'select', options: ['none', 'dots', 'grid', 'lines', 'diagonal', 'checks'], value: 'none' },
        { id: '--pattern', label: 'Strength', min: 0, max: 0.3, step: 0.01, value: 0 },
        { id: '--pattern-size', label: 'Size', min: 6, max: 60, step: 1, value: 22, unit: 'px' },
        { id: '--pattern-color', label: 'Colour', type: 'color', value: '#111111' },
      ],
    },
    {
      title: 'Paper & grain',
      knobs: [
        { id: '--grain', label: 'Grain', min: 0, max: 0.4, step: 0.01, value: 0.04 },
        { id: 'grain-size', label: 'Grain fineness', kind: 'image', target: '--grain-image', min: 0.3, max: 1.5, step: 0.05, value: 0.7 },
        { id: '--grain-blend', label: 'Grain blend', type: 'select', options: ['multiply', 'overlay', 'soft-light', 'screen', 'normal'], value: 'soft-light' },
        { id: '--mottle', label: 'Paper blotches', min: 0, max: 0.4, step: 0.01, value: 0.17 },
        { id: 'mottle-size', label: 'Blotch size (smaller = bigger)', kind: 'image', target: '--mottle-image', min: 0.003, max: 0.04, step: 0.001, value: 0.012 },
        { id: '--fibers', label: 'Paper fibres', min: 0, max: 0.4, step: 0.01, value: 0 },
        { id: 'fibers-size', label: 'Fibre length (smaller = longer)', kind: 'image', target: '--fibers-image', min: 0.1, max: 0.8, step: 0.02, value: 0.3 },
      ],
    },
    {
      title: 'Light',
      knobs: [
        { id: '--vignette', label: 'Vignette', min: 0, max: 0.6, step: 0.01, value: 0.09 },
        { id: '--vignette-color', label: 'Vignette colour', type: 'color', value: '#111111' },
        { id: '--leak', label: 'Light leak', min: 0, max: 0.7, step: 0.01, value: 0 },
        { id: '--leak-color', label: 'Light leak colour', type: 'color', value: '#ffb36b' },
        { id: '--leak-x', label: 'Light leak X', min: 0, max: 100, step: 1, value: 100, unit: '%' },
        { id: '--leak-y', label: 'Light leak Y', min: 0, max: 100, step: 1, value: 0, unit: '%' },
      ],
    },
    {
      title: 'Opening card',
      knobs: [
        { id: '--edge-art', label: 'Line strength', min: 0, max: 1, step: 0.01, value: 0.8 },
        { id: '--edge-fill', label: 'Gold strength', min: 0, max: 1, step: 0.01, value: 0.45 },
        { id: '--edge-width', label: 'Frame thickness', min: 10, max: 120, step: 2, value: 34, unit: 'px' },
        { id: '--hero-light', label: 'Section lightness', min: 0, max: 100, step: 1, value: 65, unit: '%' },
        { id: '--card-radius', label: 'Corner roundness', min: 0, max: 48, step: 1, value: 0, unit: 'px' },
        { id: '--card-shadow', label: 'Card shadow', min: 0, max: 3, step: 0.1, value: 1.6 },
        { id: '--card-tint', label: 'Card whiteness', min: 0, max: 100, step: 1, value: 30, unit: '%' },
        { id: '--edge-color', label: 'Line colour', type: 'color', value: '#3f2f6e' },
        { id: '--edge-accent', label: 'Gold colour', type: 'color', value: '#c9a24a' },
      ],
    },
    {
      title: 'Photos',
      knobs: [
        { id: '--tilt', label: 'Tilt', min: 0, max: 2.5, step: 0.1, value: 1 },
        { id: '--shadow', label: 'Shadow', min: 0, max: 3, step: 0.1, value: 1 },
        { id: '--frame', label: 'Frame colour', type: 'color', value: '#ffffff' },
        { id: '--photo-sepia', label: 'Sepia', min: 0, max: 1, step: 0.05, value: 0 },
        { id: '--photo-saturate', label: 'Saturation', min: 0, max: 2, step: 0.05, value: 1 },
        { id: '--photo-contrast', label: 'Contrast', min: 0.5, max: 1.5, step: 0.05, value: 1 },
      ],
    },
    {
      title: 'Cursor',
      knobs: [{ id: 'cursor', label: 'Smiski cursor', kind: 'attr', type: 'select', options: ['smiski', 'normal'], value: 'smiski' }],
    },
  ]

  const all = groups.flatMap((g) => g.knobs)
  const saved = JSON.parse(localStorage.getItem(STORE) || '{}')
  if (saved.cursor === 'creature') saved.cursor = 'smiski'
  const state = Object.fromEntries(all.map((k) => [k.id, saved[k.id] ?? k.value]))

  function apply(knob, value) {
    const kind = knob.kind || 'var'
    if (kind === 'attr') root.dataset[knob.id] = value
    else if (kind === 'image') root.style.setProperty(knob.target, images[knob.target](value))
    else root.style.setProperty(knob.id, knob.unit ? value + knob.unit : value)
  }

  function save() {
    const changed = Object.fromEntries(all.filter((k) => state[k.id] !== k.value).map((k) => [k.id, state[k.id]]))
    localStorage.setItem(STORE, JSON.stringify(changed))
  }

  all.forEach((k) => apply(k, state[k.id]))

  // ---------- Panel ----------

  const css = `
    .knobs { position: fixed; left: 16px; bottom: 16px; z-index: 1000; font: 12px/1.4 'IBM Plex Mono', ui-monospace, monospace; color: #111; cursor: auto; }
    .knobs * { cursor: inherit; }
    .knobs button, .knobs select, .knobs input { cursor: pointer; }
    .knobs__toggle { background: #111; color: #fff; border: 0; border-radius: 999px; padding: 8px 14px; font: inherit; box-shadow: 0 4px 14px rgb(0 0 0 / 0.2); }
    .knobs__panel { position: absolute; left: 0; bottom: 44px; width: 280px; max-height: min(70vh, 620px); overflow: auto; background: #fff; border-radius: 12px; box-shadow: 0 12px 40px rgb(30 20 60 / 0.25); padding: 6px 14px 14px; }
    .knobs h3 { font: 500 11px/1 inherit; text-transform: uppercase; letter-spacing: 0.08em; color: #6a6480; margin: 14px 0 8px; }
    .knobs label { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 2px 8px; margin-bottom: 8px; }
    .knobs input[type=range] { grid-column: 1 / -1; width: 100%; accent-color: #111; margin: 0; }
    .knobs input[type=color] { width: 36px; height: 22px; border: 1px solid #ddd; border-radius: 4px; padding: 0; background: none; }
    .knobs select { font: inherit; padding: 2px 4px; }
    .knobs output { color: #6a6480; }
    .knobs__row { display: flex; gap: 8px; margin-top: 12px; position: sticky; bottom: -14px; background: #fff; padding: 8px 0 2px; }
    .knobs__row button { flex: 1; font: inherit; padding: 7px; border-radius: 8px; border: 1px solid #111; background: #fff; }
    .knobs__row button.primary { background: #111; color: #fff; }
  `
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`)

  const wrap = document.createElement('div')
  wrap.className = 'knobs no-print'
  wrap.innerHTML = `<div class="knobs__panel" hidden></div><button type="button" class="knobs__toggle">✦ Knobs</button>`
  document.body.appendChild(wrap)
  const panel = wrap.querySelector('.knobs__panel')
  const toggle = wrap.querySelector('.knobs__toggle')
  toggle.addEventListener('click', () => (panel.hidden = !panel.hidden))

  function render() {
    panel.innerHTML = ''
    groups.forEach((group) => {
      panel.insertAdjacentHTML('beforeend', `<h3>${group.title}</h3>`)
      group.knobs.forEach((knob) => {
        const label = document.createElement('label')
        const value = state[knob.id]
        let input
        if (knob.type === 'select') {
          input = document.createElement('select')
          knob.options.forEach((o) => input.add(new Option(o, o, false, o === value)))
          label.append(knob.label, input)
        } else if (knob.type === 'color') {
          input = document.createElement('input')
          input.type = 'color'
          input.value = value
          label.append(knob.label, input)
        } else {
          input = document.createElement('input')
          Object.assign(input, { type: 'range', min: knob.min, max: knob.max, step: knob.step, value })
          const out = document.createElement('output')
          out.textContent = value
          label.append(knob.label, out, input)
          input.addEventListener('input', () => (out.textContent = input.value))
        }
        input.addEventListener('input', () => {
          const v = knob.type === 'select' || knob.type === 'color' ? input.value : Number(input.value)
          state[knob.id] = v
          apply(knob, v)
          save()
        })
        panel.appendChild(label)
      })
    })

    const row = document.createElement('div')
    row.className = 'knobs__row'
    row.innerHTML = `<button type="button" data-act="reset">Reset</button><button type="button" class="primary" data-act="copy">Copy settings</button>`
    panel.appendChild(row)
    row.querySelector('[data-act=reset]').addEventListener('click', () => {
      all.forEach((k) => {
        state[k.id] = k.value
        apply(k, k.value)
      })
      save()
      render()
    })
    row.querySelector('[data-act=copy]').addEventListener('click', async (e) => {
      const text = settingsCss()
      try {
        await navigator.clipboard.writeText(text)
        e.target.textContent = 'Copied!'
      } catch {
        window.prompt('Copy these settings:', text)
      }
      setTimeout(() => (e.target.textContent = 'Copy settings'), 1500)
    })
  }

  // CSS for only the knobs you changed, ready to paste at the end of styles.css
  function settingsCss() {
    const changed = all.filter((k) => state[k.id] !== k.value)
    if (!changed.length) return '/* All knobs are at their defaults. */'
    const vars = []
    const attrs = []
    changed.forEach((k) => {
      const v = state[k.id]
      if (k.kind === 'attr') attrs.push(`data-${k.id}="${v}"`)
      else if (k.kind === 'image') vars.push(`  ${k.target}: ${images[k.target](v)};`)
      else vars.push(`  ${k.id}: ${k.unit ? v + k.unit : v};`)
    })
    let out = `/* Texture knobs */\n:root {\n${vars.join('\n')}\n}`
    if (attrs.length) out += `\n/* Also add to the <html> tag in index.html: ${attrs.join(' ')} */`
    return out
  }

  render()
})()
