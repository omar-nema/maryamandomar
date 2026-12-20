// ---------- Nav ----------
// Slides in once the opening screen has scrolled away,
// and underlines the section you're reading.

const nav = document.getElementById('site-nav')
const hero = document.getElementById('top')
const navLinks = [...nav.querySelectorAll('.site-nav__links a')]
const navSections = navLinks.map((link) => document.querySelector(link.getAttribute('href')))

function updateNav() {
  const pastHero = hero.getBoundingClientRect().bottom < 140
  nav.classList.toggle('is-visible', pastHero)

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
// Replies are only kept in this browser (localStorage) for now.

const RSVP_KEY = 'wedding-rsvp'
const rsvpToggle = document.getElementById('rsvp-toggle')
const rsvpForm = document.getElementById('rsvp-form')
const rsvpThanks = document.getElementById('rsvp-thanks')
const rsvpThanksTitle = document.getElementById('rsvp-thanks-title')

function showThanks(reply) {
  const first = reply.name.split(' ')[0]
  rsvpThanksTitle.textContent =
    reply.attending === 'yes' ? `See you there, ${first}!` : `We'll miss you, ${first}.`
  rsvpToggle.hidden = true
  rsvpForm.hidden = true
  rsvpThanks.hidden = false
}

rsvpToggle.addEventListener('click', () => {
  const open = rsvpForm.hidden
  rsvpForm.hidden = !open
  rsvpToggle.setAttribute('aria-expanded', String(open))
})

rsvpForm.addEventListener('submit', (e) => {
  e.preventDefault()
  const data = new FormData(rsvpForm)
  const reply = {
    name: String(data.get('name')).trim(),
    email: String(data.get('email')).trim(),
    attending: data.get('attending') === 'no' ? 'no' : 'yes',
    guests: Number(data.get('guests') || 1),
    dietary: String(data.get('dietary') || '').trim(),
    note: String(data.get('note') || '').trim(),
  }
  localStorage.setItem(RSVP_KEY, JSON.stringify(reply))
  showThanks(reply)
})

document.getElementById('rsvp-change').addEventListener('click', () => {
  localStorage.removeItem(RSVP_KEY)
  rsvpThanks.hidden = true
  rsvpToggle.hidden = false
  rsvpForm.hidden = false
  rsvpToggle.setAttribute('aria-expanded', 'true')
})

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
