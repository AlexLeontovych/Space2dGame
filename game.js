import * as Tone from 'https://cdn.skypack.dev/tone@14.8.49'
import { Application, Assets, Sprite, Container, Text, Graphics } from 'https://cdn.jsdelivr.net/npm/pixi.js@8/dist/pixi.mjs'
import { bgSound, winSound, shootSound, loseRoundSound } from './main.js'

const keys = { ArrowLeft:false, ArrowRight:false, Space:false }
const speedAsteroids = 0.5;
const speedShip = 2;
const speedBullets = 5;
const speedBossBullets = -2;
const countAsteroids = 10;
const timeLimit = 60;
const asteroids = [];
const bullets = [];
const bossBullets = [];
const SHOT_COOLDOWN = 250 
const restartBtn = document.getElementById('restartButton')
const COLOR_GREEN  = 0x2ecc71
const COLOR_YELLOW = 0xf1c40f
const COLOR_RED    = 0xe74c3c
let color = COLOR_YELLOW
let isBossAlive = false;
let boss = null;
let isInitialized = false;
let countBullets = 10;
let bossHealth = 4;
let bossHealthLeft = bossHealth;
let timeLeft = timeLimit;
let bulletsLeft = countBullets;
let timerId = null;
let timerText = null;
let app = null; 
let game = null; 
let ship = null; 
let assets = null;
let bulletsCounterText = null;
let tick = null
let lastShotAt = 0
let gameOver = false
let bundleRegistered = false
let isRestarting = false
let isFirstRoundEnded = false
let bossShootIntervalId = null

const registerBundle = async () => {
  if (bundleRegistered) return;
  bundleRegistered = true;
  Assets.addBundle('main', {
    ship: 'assets/images/ship.png',
    background: 'assets/images/background.jpg',
    asteroid1: 'assets/images/asteroid1.png',
    boss: 'assets/images/boss.png',
  })
}
const initGame = async () => {
    if (isInitialized) return;
    isInitialized = true;

    resetState()

    app = new Application()
    await app.init({ width:1280, height:720, backgroundAlpha: 0 })
    document.getElementById('app').appendChild(app.canvas)

    game = new Container()
    app.stage.addChild(game)


    registerBundle()          
    assets = await Assets.loadBundle('main')

    tick = () => {
      if(gameOver) return

      if (keys.Space) {
        shoot(game)
        keys.Space = false
      }

      moveShip(app, ship)
      moveAsteroids(app, asteroids, 300, 1000)
      moveBullets(game, bullets)
      moveBossBullets(game, bossBullets)
      checkHits(game, ship, assets)
    
      checkWin(game, app)
    }
    

    initControls()
    createAsteroids({assets, game, app, count: countAsteroids, offscreenMin: 300, offscreenMax: 1000})
    createShip({assets, game})
    createTimer({game})
    createBulletsCounter({game})
    startTimer()
    app.ticker.add(tick)
}

window.initGame = initGame

function initControls() {
    addEventListener('keydown', e => {
      if (e.code === 'ArrowLeft') keys.ArrowLeft = true
      if (e.code === 'ArrowRight') keys.ArrowRight = true
      if (e.code === 'Space') keys.Space = true
    })
    addEventListener('keyup', e => {
      if (e.code === 'ArrowLeft') keys.ArrowLeft = false
      if (e.code === 'ArrowRight') keys.ArrowRight = false
      if (e.code === 'Space') keys.Space = false
    })
  }

function createShip({assets, game}) {
    ship = new Sprite(assets.ship)
    ship.width = 100
    ship.height = 100
    ship.anchor.set(0.5)
    ship.x = 600
    ship.y = 630
    game.addChild(ship)
}

function moveShip(app, ship) {
    if(!ship) return;

    const dir = (keys.ArrowRight ? 1 : 0) + (keys.ArrowLeft ? -1 : 0)
    ship.x += dir * speedShip;

    const minX = ship.width * 0.5
    const maxX = app.screen.width - ship.width * 0.5
    if (ship.x < minX) ship.x = minX
    if (ship.x > maxX) ship.x = maxX
}

function createTimer({game}) {
    timerText = new Text(String(timeLeft), { fontSize:20, fill:0xffffff })
    timerText.position.set(1150,20)
    game.addChild(timerText)
  }

function createBulletsCounter({game}) {
    bulletsCounterText = new Text("Bullets: " + String(bulletsLeft) + "/" + String(countBullets), { fontSize:20, fill:0xffffff })
    bulletsCounterText.position.set(10,20)
    game.addChild(bulletsCounterText)
}

function updateBulletsCounter() {
    bulletsCounterText.text = "Bullets: " + String(bulletsLeft) + "/" + String(countBullets)
}


function startTimer() {
    timerId = setInterval(() => {
      timeLeft -= 1
      if (timeLeft < 0) timeLeft = 0
      if (timerText) timerText.text = String(timeLeft)
      if (timeLeft === 0) {
        clearInterval(timerId)
        timerId = null
        console.log('Time\'s up!')
      }
    }, 1000)
  }

  function createAsteroids({ assets, game, app, count = countAsteroids, offscreenMin = 300, offscreenMax = 1000 }) {
    for (let i = 0; i < count; i++) {
      const a = new Sprite(assets.asteroid1)
      a.anchor.set(0.5)
      a.width = 100
      a.height = 100
  
      const minX = a.width * 0.5
      const maxX = app.screen.width - a.width * 0.5
      a.x = minX + Math.random() * (maxX - minX)
  
      const off = offscreenMin + Math.random() * (offscreenMax - offscreenMin)
      a.y = -a.height - off
  
      game.addChild(a)
      asteroids.push(a)
    }
  }
  


  function moveAsteroids(app, asteroids, offscreenMin = 300, offscreenMax = 1000) {
    for (let i = 0; i < asteroids.length; i++) {
      const a = asteroids[i]
      a.y += speedAsteroids
      if (a.y > app.screen.height) {
        const off = offscreenMin + Math.random() * (offscreenMax - offscreenMin)
        a.y = -a.height - off
      }
    }
  }

  function moveBullets(game, bullets) {
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i]
      b.y += b.vy
      if (b.y < -20) {
        game.removeChild(b) 
        bullets.splice(i, 1)
      }
    }
  }
  
  function moveBossBullets(game, bossBullets) {
    for (let i = bossBullets.length - 1; i >= 0; i--) {
      const b = bossBullets[i]

      b.y -= speedBossBullets;
      if (b.y < -20) {
        game.removeChild(b)
        bossBullets.splice(i, 1)
      }
    }
  }

  function shoot(game) {
    if (bulletsLeft <= 0) return
    const now = performance.now()
    if (now - lastShotAt < SHOT_COOLDOWN) return
    lastShotAt = now
    shootSound.start()
  
    const bullet = new Graphics()
    bullet.beginFill(0xffe81f).drawRect(-2, -10, 4, 10).endFill()
    bullet.x = ship.x
    bullet.y = ship.y - 50
    bullet.vy = -speedBullets
    game.addChild(bullet)
    bullets.push(bullet)
  
    bulletsLeft -= 1
    updateBulletsCounter()
  }

  function isHit(a, b) {
    if (!a || !b) return false
    if (!a.parent || !b.parent) return false
    const ab = a.getBounds()
    const bb = b.getBounds()
    return ab.x + ab.width > bb.x &&
           ab.x < bb.x + bb.width &&
           ab.y + ab.height > bb.y &&
           ab.y < bb.y + bb.height
  }

  function checkHits(game, ship, assets) {
    const bossAlive = isBossAlive && boss && boss.parent
  
    if (bossAlive) {
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j]
        if (!b) continue
  
        if (isHit(b, boss)) {
          game.removeChild(b)
          bullets.splice(j, 1)
  
          const dead = updateBossHealth(boss, (boss.hp ?? boss.maxHp) - 1)
          if (dead) {
            playerWin(game, app)
            return
          }
        }
      }
  
      if (boss.hp > 0 && bulletsLeft === 0 && bullets.length === 0) {
        playerLose(game, app)
        return
      }
    }
  
    for (let i = asteroids.length - 1; i >= 0; i--) {
      const a = asteroids[i]
  
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j]
  
        if (isHit(a, b)) {
          game.removeChild(a)
          game.removeChild(b)
          asteroids.splice(i, 1)
          bullets.splice(j, 1)
  
         
          if (asteroids.length === 0 && bulletsLeft === 0 && bullets.length === 0) {
            if (!isFirstRoundEnded) {
              createBoss({ assets, game, app })
              isFirstRoundEnded = true
            } 
          }
        }
      }
    }
  
    for (let i = asteroids.length - 1; i >= 0; i--) {
      const a = asteroids[i]
      if (a && isHit(a, ship)) {
        playerLose(game, app)
        break
      }
    }

    for (let i = bossBullets.length - 1; i >= 0; i--) {
      const b = bossBullets[i]
      if (b && isHit(b, ship)) {
        playerLose(game, app)
        break
      }
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      for (let j = bossBullets.length - 1; j >= 0; j--) {
        const b = bossBullets[j]
        if (isHit(b, bullets[i])) {
          game.removeChild(b)
          game.removeChild(bullets[i])
          bossBullets.splice(j, 1)
          bullets.splice(i, 1)
        }
      }
    }
  }
  
  
  

  function checkWin(game, app) {
    if (timeLeft === 0) {
      playerLose(game, app)
      return
    }
  
    if (bulletsLeft === 0 && bullets.length === 0 && asteroids.length > 0) {
      playerLose(game, app)
      return
    }
  }

  function playerLose(game, app) {
    gameOver = true
    bgSound.stop()
    loseRoundSound.start()
    game.removeChildren()
    isBossAlive = false;
    const t = new Text('You Lose!', { fontSize:40, fill:0xffffff })
    t.anchor.set(0.5); t.x = app.screen.width/2; t.y = app.screen.height/2
    game.addChild(t)
    showRestartButton()
  }
  
  function playerWin(game, app) {
    gameOver = true
    bgSound.stop()
    winSound.start()
    game.removeChildren()
    isBossAlive = false;
    const t = new Text('You Win!', { fontSize:40, fill:0xffffff })
    t.anchor.set(0.5); t.x = app.screen.width/2; t.y = app.screen.height/2
    game.addChild(t)
    showRestartButton()
  }
   
  function resetState() {
    timeLeft = timeLimit
    bulletsLeft = countBullets
    asteroids.length = 0
    bullets.length = 0
    timerText = null
    bulletsCounterText = null
    ship = null
    isFirstRoundEnded = false;
  }
  
  function stopAllSounds() {
    try { bgSound.stop() } catch {}
    try { winSound.stop() } catch {}
    try { loseRoundSound.stop() } catch {}
    try { shootSound.stop() } catch {}
  }
  
  function restartGame() {
    if (isRestarting) return
    isRestarting = true
  
    hideRestartButton()
    clearInterval(timerId); timerId = null
    stopAllSounds()
  
    gameOver = false
    lastShotAt = 0
    game.removeChildren()
    app.render()
   
    app.ticker.remove(tick)
  
    isInitialized = false
  
    setTimeout(() => {
      bgSound.start()
      initGame()
      isRestarting = false
    }, 300)
  }

  function showRestartButton() {
    gsap.killTweensOf(restartBtn)
    gsap.set(restartBtn, { pointerEvents:'auto' })
    gsap.to(restartBtn, .6, { autoAlpha:1, scale:1 })
  }

  function hideRestartButton() {
    gsap.killTweensOf(restartBtn)
    gsap.set(restartBtn, { autoAlpha:0, scale:1, pointerEvents:'none' })
  }
  
  function createBoss({assets, game, app}) {
    isBossAlive = true;
    if(timeLeft > 0) timeLeft = 60;
    bulletsLeft = 10;
    updateBulletsCounter()
    boss = new Sprite(assets.boss)
    boss.anchor.set(0.5)
    boss.width = 200
    boss.height = 200
    boss.x = app.screen.width / 2
    boss.y = app.screen.height / 2
    game.addChild(boss)
    createBossHealthBar({boss, maxHp: bossHealth})
    gsap.fromTo(boss, { y: -boss.height }, {
      y: 140,
      duration: 1.2,
      ease: 'power2.out',
      onComplete: () => moveBoss({ app, boss, pad: 60, stepMin: 120, stepMax: 320, speed: 260, delayMs: 700, startY: 140 })
    })

    if (bossShootIntervalId) {
      clearInterval(bossShootIntervalId)
      bossShootIntervalId = null
    }
    bossShootIntervalId = setInterval(() => {
      if (!gameOver && isBossAlive) bossShoot(game)
    }, 2000)
  }

  function createBossHealthBar({ boss, maxHp = 4, pad = 12, w, h = 10 }) {
    if (!boss || !isBossAlive) return
  
    const width = w ?? Math.max(120, boss.width * 0.8)
  
    const bar = new Container()
  
    const background = new Graphics()
    background.beginFill(0x000000, 0.35).drawRoundedRect(-width / 2, 0, width, h, 4).endFill()
  
    const foreground = new Graphics()
    foreground.beginFill(0x2ecc71).drawRoundedRect(-width / 2, 0, width, h, 4).endFill()
  
    bar.addChild(background, foreground)
  
    boss.addChild(bar)
    bar.x = 0
    bar.y = -boss.height * 0.6 - pad
  
    boss.maxHp = Math.max(1, maxHp)
    boss.hp = boss.maxHp
    boss.healthBar = { container: bar, background, foreground, width, height: h }
  }

  function updateBossHealth(boss, newHp) {
    if (!boss || !boss.healthBar) return false
  
    const { foreground, width, height } = boss.healthBar
  
    const maxHp = Math.max(1, boss.maxHp || 1)
    const hp = Math.max(0, Math.min(maxHp, newHp))
    boss.hp = hp
  
    const ratio = maxHp > 0 ? hp / maxHp : 0
  
    if (hp >= 4) color = COLOR_GREEN
    else if (hp <= 1) color = COLOR_RED
  
    foreground.clear()
    foreground.beginFill(color).drawRoundedRect(-width / 2, 0, width * ratio, height, 4).endFill()
  
    return hp === 0
  }

  function moveBoss({ app, boss, pad = 60, stepMin = 120, stepMax = 320, speed = 240, delayMs = 800, startY = null }) {
    boss.stopHorizontal?.()
    gsap.killTweensOf(boss)
  
    if (startY != null) boss.y = startY
  
    let cancelled = false
    boss.stopHorizontal = () => {
      cancelled = true
      gsap.killTweensOf(boss)
    }
  
    const minX = pad
    const maxX = app.screen.width - pad
  
    const step = () => {
      if (cancelled || !boss.parent || boss.hp <= 0) return
  
      const dir = Math.random() < 0.5 ? -1 : 1
      const distance = stepMin + Math.random() * (stepMax - stepMin)
      let targetX = boss.x + dir * distance
      targetX = Math.max(minX, Math.min(maxX, targetX))
  
      const duration = Math.max(0.2, Math.abs(targetX - boss.x) / speed)
  
      gsap.to(boss, {
        x: targetX,
        duration,
        ease: 'power2.inOut',
        onComplete: () => {
          if (cancelled || boss.hp <= 0 || !boss.parent) return
          gsap.delayedCall(delayMs / 1000, step)
        }
      })
    }
  
    step()
  }

  function bossShoot(game) {
    if (!boss || !isBossAlive) return
    const bullet = new Graphics()
    bullet.beginFill(0xff0000).drawCircle(0, 0, 5).endFill()
    bullet.x = boss.x
    bullet.y = boss.y - 50
    bullet.vy = -speedBullets
    game.addChild(bullet)
    bossBullets.push(bullet)
  }
  


 restartButton.addEventListener('click', () => {
    restartGame()
    setTimeout(() => {
      initGame()
    }, 1000)
  })

