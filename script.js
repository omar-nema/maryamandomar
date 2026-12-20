// ---------- Nav ----------
// Slides in once the opening screen has scrolled away,
// and underlines the section you're reading.

const nav = document.getElementById('site-nav')
const hero = document.getElementById('top')
const themeMeta = document.querySelector('meta[name="theme-color"]')
const navLinks = [...nav.querySelectorAll('.site-nav__links a')]
const navSections = navLinks.map((link) => document.querySelector(link.getAttribute('href')))

function updateNav() {
  const pastHero = hero.getBoundingClientRect().bottom < 140
  nav.classList.toggle('is-visible', pastHero)
  if (themeMeta) {
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--lavender').trim() || '#eae4fb'
    themeMeta.content = pastHero ? bg : '#f7f5fe'
  }

  let current = null
  if (pastHero) {
    navSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = section
    })
  }
  navLinks.forEach((link, i) => {
    if (navSections[i] === current) link.setAttribute('aria-current', 'true')
    else link.removeAttribute('aria-current')
  })
}

let navQueued = false
window.addEventListener(
  'scroll',
  () => {
    if (navQueued) return
    navQueued = true
    requestAnimationFrame(() => {
      navQueued = false
      updateNav()
    })
  },
  { passive: true },
)
window.addEventListener('resize', updateNav)
updateNav()

// ---------- Print ----------

document.getElementById('print').addEventListener('click', () => window.print())

// ---------- RSVP ----------
// Replies are saved in this browser and, once GOOGLE_FORM below is filled in,
// silently submitted to a Google Form (and its linked Google Sheet) behind the scenes.
//
// How to connect your Google Form:
// 1. Create a Google Form with Short Answer fields matching the keys below.
//    (Turn OFF "Limit to 1 response" and "Require sign-in".)
// 2. Click ⋮ → "Get pre-filled link", type dummy text into each field, click "Get link".
// 3. Copy the form ID into actionUrl (ending in /formResponse) and each `entry.XXXXXXX` below.
const GOOGLE_FORM = {
  // "Maryam & Omar Wedding RSVP" form; replies land in its Responses tab
  actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSeXGHvXyB_oyRZ89lAfucY6eb7ABmVKM3Fu6xtJTyt6eOG-AQ/formResponse',
  fields: {
    name: 'entry.809158672',
    email: 'entry.1675646156',
    attending: 'entry.420750257',
    plusOne: 'entry.1341349090',
    plusOneName: 'entry.457962277',
    hasKids: 'entry.1850646556',
    kidsNames: 'entry.808909605',
    dietary: 'entry.418630876',
    note: 'entry.1085799513',
  },
}

const RSVP_KEY = 'wedding-rsvp'
const rsvpToggle = document.getElementById('rsvp-toggle')
const rsvpForm = document.getElementById('rsvp-form')
const rsvpSubmit = rsvpForm.querySelector('.rsvp__submit')
const rsvpThanks = document.getElementById('rsvp-thanks')
const rsvpThanksTitle = document.getElementById('rsvp-thanks-title')
const attendingFields = document.getElementById('rsvp-attending-fields')
const plusOneNameField = document.getElementById('plus-one-name-field')
const plusOneNameInput = plusOneNameField.querySelector('input')
const kidsNamesField = document.getElementById('kids-names-field')
const kidsNamesInput = kidsNamesField.querySelector('input')

function syncRsvpFields() {
  const attending = rsvpForm.elements.attending.value === 'yes'
  attendingFields.hidden = !attending

  const hasPlusOne = attending && rsvpForm.elements.plusOne.value === 'yes'
  plusOneNameField.hidden = !hasPlusOne
  plusOneNameInput.required = hasPlusOne
  if (!hasPlusOne) plusOneNameInput.value = ''

  const hasKids = attending && rsvpForm.elements.hasKids.value === 'yes'
  kidsNamesField.hidden = !hasKids
  kidsNamesInput.required = hasKids
  if (!hasKids) kidsNamesInput.value = ''
}

function populateRsvpForm(reply) {
  if (!reply) return
  rsvpForm.elements.name.value = reply.name || ''
  rsvpForm.elements.email.value = reply.email || ''
  rsvpForm.elements.attending.value = reply.attending === 'no' ? 'no' : 'yes'
  rsvpForm.elements.plusOne.value = reply.plusOne === 'yes' ? 'yes' : 'no'
  rsvpForm.elements.plusOneName.value = reply.plusOneName || ''
  rsvpForm.elements.hasKids.value = reply.hasKids === 'yes' ? 'yes' : 'no'
  rsvpForm.elements.kidsNames.value = reply.kidsNames || ''
  rsvpForm.elements.dietary.value = reply.dietary || ''
  rsvpForm.elements.note.value = reply.note || ''
  syncRsvpFields()
}

async function submitToGoogleForm(reply) {
  if (!GOOGLE_FORM.actionUrl) return
  const payload = new URLSearchParams()
  const values = {
    name: reply.name,
    email: reply.email,
    attending: reply.attending === 'yes' ? 'Joyfully yes' : 'Sadly no',
    plusOne: reply.attending === 'yes' ? (reply.plusOne === 'yes' ? 'Yes' : 'No') : '',
    plusOneName: reply.attending === 'yes' && reply.plusOne === 'yes' ? reply.plusOneName : '',
    hasKids: reply.attending === 'yes' ? (reply.hasKids === 'yes' ? 'Yes' : 'No') : '',
    kidsNames: reply.attending === 'yes' && reply.hasKids === 'yes' ? reply.kidsNames : '',
    dietary: reply.attending === 'yes' ? reply.dietary : '',
    note: reply.note,
  }
  Object.entries(GOOGLE_FORM.fields).forEach(([key, entryId]) => {
    if (entryId) payload.append(entryId, values[key] ?? '')
  })
  await fetch(GOOGLE_FORM.actionUrl, {
    method: 'POST',
    mode: 'no-cors',
    body: payload,
  })
}

function showThanks(reply) {
  const first = reply.name.split(' ')[0]
  rsvpThanksTitle.textContent =
    reply.attending === 'yes' ? `See you there, ${first}!` : `We'll miss you, ${first}.`
  rsvpToggle.hidden = true
  rsvpForm.hidden = true
  rsvpThanks.hidden = false
}

rsvpForm.addEventListener('change', syncRsvpFields)

const rsvpSection = document.getElementById('rsvp')
const rsvpBackdrop = document.getElementById('rsvp-backdrop')
const phoneQuery = window.matchMedia('(max-width: 640px)')
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function openRsvp() {
  rsvpForm.hidden = false
  rsvpToggle.setAttribute('aria-expanded', 'true')
  if (phoneQuery.matches) {
    // phones: a sheet that slides up from the bottom
    rsvpBackdrop.hidden = false
    document.documentElement.classList.add('rsvp-sheet-open')
    rsvpForm.scrollTop = 0
  } else {
    // larger screens: bring the form into view below the navigation bar
    rsvpSection.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' })
  }
  rsvpForm.elements.name.focus({ preventScroll: true })
}

function closeRsvp({ animate = true } = {}) {
  rsvpToggle.setAttribute('aria-expanded', 'false')
  document.documentElement.classList.remove('rsvp-sheet-open')
  const finish = () => {
    rsvpForm.hidden = true
    rsvpBackdrop.hidden = true
    rsvpForm.classList.remove('is-closing')
    rsvpBackdrop.classList.remove('is-closing')
  }
  if (animate && phoneQuery.matches && !reduceMotion.matches && !rsvpForm.hidden) {
    rsvpForm.classList.add('is-closing')
    rsvpBackdrop.classList.add('is-closing')
    rsvpForm.addEventListener('animationend', finish, { once: true })
  } else {
    finish()
  }
}

rsvpToggle.addEventListener('click', () => {
  if (rsvpForm.hidden) openRsvp()
  else closeRsvp()
})
document.getElementById('rsvp-close').addEventListener('click', () => closeRsvp())
rsvpBackdrop.addEventListener('click', () => closeRsvp())
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !rsvpForm.hidden && phoneQuery.matches) closeRsvp()
})
// leaving phone size with the sheet open: drop the sheet-only state
phoneQuery.addEventListener('change', () => {
  rsvpBackdrop.hidden = true
  document.documentElement.classList.remove('rsvp-sheet-open')
})

rsvpForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  const data = new FormData(rsvpForm)
  const attending = data.get('attending') === 'no' ? 'no' : 'yes'
  const plusOne = attending === 'yes' && data.get('plusOne') === 'yes' ? 'yes' : 'no'
  const hasKids = attending === 'yes' && data.get('hasKids') === 'yes' ? 'yes' : 'no'
  const reply = {
    name: String(data.get('name')).trim(),
    email: String(data.get('email')).trim(),
    attending,
    plusOne,
    plusOneName: plusOne === 'yes' ? String(data.get('plusOneName') || '').trim() : '',
    hasKids,
    kidsNames: hasKids === 'yes' ? String(data.get('kidsNames') || '').trim() : '',
    dietary: attending === 'yes' ? String(data.get('dietary') || '').trim() : '',
    note: String(data.get('note') || '').trim(),
  }

  rsvpSubmit.disabled = true
  rsvpSubmit.textContent = 'Sending…'
  try {
    await submitToGoogleForm(reply)
  } catch (err) {
    console.error('Google Form submission failed:', err)
  } finally {
    rsvpSubmit.disabled = false
    rsvpSubmit.textContent = 'Send reply'
  }

  localStorage.setItem(RSVP_KEY, JSON.stringify(reply))
  closeRsvp({ animate: false })
  showThanks(reply)
  rsvpSection.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' })
})

document.getElementById('rsvp-change').addEventListener('click', () => {
  const prev = localStorage.getItem(RSVP_KEY)
  if (prev) populateRsvpForm(JSON.parse(prev))
  localStorage.removeItem(RSVP_KEY)
  rsvpThanks.hidden = true
  rsvpToggle.hidden = false
  openRsvp()
})

syncRsvpFields()
const savedReply = localStorage.getItem(RSVP_KEY)
if (savedReply) showThanks(JSON.parse(savedReply))

// ---------- Heart game ----------
// Catch the falling pixel hearts. Miss three and it's over.

const canvas = document.getElementById('game-canvas')
const ctx = canvas.getContext('2d')
const overlay = document.getElementById('game-overlay')
const startButton = document.getElementById('game-start')
const resultText = document.getElementById('game-result')
const scoreText = document.getElementById('game-score')
const livesText = document.getElementById('game-lives')
const bestText = document.getElementById('game-best')

const W = canvas.width
const H = canvas.height
const PX = 8
const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
const HEART_W = HEART[0].length * PX
const HEART_H = HEART.length * PX
const PADDLE_W = 12 * PX
const PADDLE_H = 3 * PX
const PADDLE_Y = H - PADDLE_H - PX * 2
const BEST_KEY = 'wedding-heart-best'

const game = {
  playing: false,
  paddleX: W / 2 - PADDLE_W / 2,
  hearts: [],
  spawnIn: 0,
  score: 0,
  lives: 3,
  best: Number(localStorage.getItem(BEST_KEY) || 0),
  left: false,
  right: false,
}

function updateHud() {
  scoreText.textContent = game.score
  livesText.textContent = '♥'.repeat(game.lives) + '♡'.repeat(3 - game.lives)
  livesText.setAttribute('aria-label', `${game.lives} lives left`)
  bestText.textContent = game.best
}

function startGame() {
  Object.assign(game, {
    playing: true,
    paddleX: W / 2 - PADDLE_W / 2,
    hearts: [],
    spawnIn: 0,
    score: 0,
    lives: 3,
  })
  overlay.hidden = true
  updateHud()
}

function endGame() {
  game.playing = false
  game.best = Math.max(game.best, game.score)
  localStorage.setItem(BEST_KEY, String(game.best))
  resultText.textContent = `You caught ${game.score} ${game.score === 1 ? 'heart' : 'hearts'}.`
  resultText.hidden = false
  startButton.textContent = '[ again ]'
  overlay.hidden = false
  updateHud()
}

function drawHeart(x, y) {
  ctx.fillStyle = '#111111'
  HEART.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '#') ctx.fillRect(Math.round(x + c * PX), Math.round(y + r * PX), PX, PX)
    }
  })
}

let last = performance.now()

function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.05)
  last = now

  if (game.playing) {
    if (game.left) game.paddleX -= 420 * dt
    if (game.right) game.paddleX += 420 * dt
    game.paddleX = Math.max(0, Math.min(W - PADDLE_W, game.paddleX))

    game.spawnIn -= dt
    if (game.spawnIn <= 0) {
      game.hearts.push({
        x: Math.floor(Math.random() * ((W - HEART_W) / PX)) * PX,
        y: -HEART_H,
        vy: (90 + Math.random() * 60) * (1 + game.score * 0.06),
      })
      game.spawnIn = Math.max(0.35, 1.1 - game.score * 0.03)
    }

    let caught = 0
    let missed = 0
    game.hearts = game.hearts.filter((h) => {
      h.y += h.vy * dt
      const bottom = h.y + HEART_H
      if (
        bottom >= PADDLE_Y &&
        bottom <= PADDLE_Y + PADDLE_H + 12 &&
        h.x + HEART_W > game.paddleX &&
        h.x < game.paddleX + PADDLE_W
      ) {
        caught++
        return false
      }
      if (h.y > H) {
        missed++
        return false
      }
      return true
    })

    if (caught || missed) {
      game.score += caught
      game.lives = Math.max(0, game.lives - missed)
      updateHud()
      if (game.lives === 0) endGame()
    }
  }

  ctx.clearRect(0, 0, W, H)
  game.hearts.forEach((h) => drawHeart(h.x, h.y))
  const px = Math.round(game.paddleX)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(px, PADDLE_Y, PADDLE_W, PADDLE_H)
  ctx.fillRect(px - PX, PADDLE_Y - PX * 2, PX, PX * 3)
  ctx.fillRect(px + PADDLE_W, PADDLE_Y - PX * 2, PX, PX * 3)

  requestAnimationFrame(tick)
}

function onKey(e, down) {
  if (!game.playing) return
  if (e.key === 'ArrowLeft' || e.key === 'a') game.left = down
  else if (e.key === 'ArrowRight' || e.key === 'd') game.right = down
  else return
  e.preventDefault()
}

function onPointer(e) {
  const rect = canvas.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * W
  game.paddleX = Math.max(0, Math.min(W - PADDLE_W, x - PADDLE_W / 2))
}

window.addEventListener('keydown', (e) => onKey(e, true))
window.addEventListener('keyup', (e) => onKey(e, false))
canvas.addEventListener('pointermove', onPointer)
canvas.addEventListener('pointerdown', onPointer)
startButton.addEventListener('click', startGame)

updateHud()
requestAnimationFrame(tick)
