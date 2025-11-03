export { startAnimation, fadeOutAnimation, restartAnimation, restartAnimationFadeOut, muteAnimationShow}

const splitText1= new SplitText('#startScreenTitle', { type: 'chars' })

gsap.set(".button", { opacity:0})

const startAnimation = gsap.timeline()
.from(splitText1.chars, .6, { autoAlpha:0, y:80, ease:'power2.out', stagger:.06 })
.fromTo("#startButton", .6, { autoAlpha:0, scale:1.5}, { autoAlpha:1, scale:1 })


const fadeOutAnimation = gsap.timeline({paused: true})
.set(splitText1.chars, { autoAlpha:0})
.set("#startButton", { autoAlpha:0}, "<")

const restartAnimation = gsap.timeline({paused: true})
.to("#restartButton", .6, { autoAlpha:1, scale:1})

const restartAnimationFadeOut = gsap.timeline({paused: true})
.to("#restartButton", .6, { autoAlpha:0 })

const muteAnimationShow = gsap.timeline({paused: true})
.to("#muteButton", .6, { autoAlpha:1 })