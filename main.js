import { fadeOutAnimation, startAnimation, muteAnimationShow } from './gsapAnimations.js'
export { winSound, shootSound, loseRoundSound, bgSound } 

const bgSound = new Tone.Player({
    url: 'assets/sounds/bg.mp3',
    loop: true,
    autostart: false
  }).toDestination()
  bgSound.volume.value = Tone.gainToDb(0.5)

const winSound = new Tone.Player({
    url: 'assets/sounds/win.mp3',
    autostart: false
  }).toDestination()
  winSound.volume.value = Tone.gainToDb(0.75)
  
  
const shootSound = new Tone.Player({
    url: 'assets/sounds/shoot.mp3',
    autostart: false
  }).toDestination()
  shootSound.volume.value = Tone.gainToDb(0.5)
  
  
const loseRoundSound = new Tone.Player({
    url: 'assets/sounds/loseRound.mp3',
    autostart: false
  }).toDestination()
  loseRoundSound.volume.value = Tone.gainToDb(0.6)

const sounds = [
  bgSound,
  winSound,
  shootSound,
  loseRoundSound
]

let isMuted = false


function setMuted(muted) {
  isMuted = muted
  sounds.forEach(sound => sound.mute = muted)
  const soundOnBtn  = document.getElementById('muteButton')
  const soundOffBtn = document.getElementById('unmuteButton')
  if (!soundOnBtn || !soundOffBtn) return
  soundOnBtn.style.display  = muted ? 'none'  : 'block'
  soundOffBtn.style.display = muted ? 'block' : 'none'
}

setMuted(false) 

export function toggleMute() {
  setMuted(!isMuted)
}

const startGame = async () => {
    await Tone.start()
    bgSound.start()
    fadeOutAnimation.play()
    muteAnimationShow.play()
    setTimeout(() => {
        initGame()
    }, 2000)
}

document.getElementById('startButton').addEventListener('click', startGame)
document.getElementById('muteButton').addEventListener('click', toggleMute)   
document.getElementById('unmuteButton').addEventListener('click', toggleMute)