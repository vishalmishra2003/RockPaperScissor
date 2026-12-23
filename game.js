const buttons = Array.from(document.querySelectorAll('.move'))
const user = document.getElementById('user')
const bot = document.getElementById('bot')
const winner = document.getElementById('winner')
const roundLabel = document.getElementById('round')
const versus = document.getElementById('vs')
const sound = document.getElementById('sound')
const statusLabel = document.getElementById('status')
const scores = [document.getElementById('youScore'), document.getElementById('cpuScore')]
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const beats = { rock: 'scissor', paper: 'rock', scissor: 'paper' }
const names = { rock: 'Rock', paper: 'Paper', scissor: 'Scissors' }
let points = [0, 0]
let round = 0
let timer
let audio

function tone(frequency, duration = .08) {
    if (sound.getAttribute('aria-pressed') !== 'true' || !window.AudioContext) return
    audio ??= new AudioContext()
    const note = audio.createOscillator()
    const gain = audio.createGain()
    note.type = 'square'
    note.frequency.value = frequency
    gain.gain.setValueAtTime(.035, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + duration)
    note.connect(gain).connect(audio.destination)
    note.start()
    note.stop(audio.currentTime + duration)
}

function burst() {
    const result = document.getElementById('result')
    for (let i = 0; i < 22; i++) {
        const angle = i * Math.PI * 2 / 22
        const distance = result.clientWidth * (.13 + Math.random() * .15)
        const spark = document.createElement('i')
        spark.className = 'spark'
        spark.style.background = ['#ff6b74', '#ffb02a', '#12b78c', '#fff'][i % 4]
        spark.style.setProperty('--x', Math.cos(angle) * distance + 'px')
        spark.style.setProperty('--y', Math.sin(angle) * distance + 'px')
        result.append(spark)
        spark.addEventListener('animationend', () => spark.remove(), { once: true })
    }
}

function showHands(playerMove = 'rock', cpuMove = 'rock') {
    drawHand(user, playerMove)
    drawHand(bot, cpuMove, true)
}

function clearRound() {
    document.body.classList.remove('playing', 'reveal')
    scores.forEach(score => score.classList.remove('point'))
    buttons.forEach(button => button.classList.remove('selected'))
    document.querySelectorAll('.spark').forEach(spark => spark.remove())
    showHands()
}

// Keep the focused button in the tab order during the countdown.
function lockMoves(locked) {
    buttons.forEach(button => button.setAttribute('aria-disabled', String(locked)))
}

function reveal(move) {
    const cpuMove = buttons[Math.floor(Math.random() * buttons.length)].id
    const draw = cpuMove === move
    const win = beats[move] === cpuMove
    const message = draw ? "It's a draw!" : win ? 'You win!' : 'CPU wins!'
    showHands(move, cpuMove)
    if (!draw) {
        const side = win ? 0 : 1
        points[side]++
        pixelText(scores[side], points[side])
        scores[side].classList.add('point')
    }
    document.body.classList.replace('playing', 'reveal')
    pixelText(versus, 'VS')
    pixelText(winner, message)
    statusLabel.textContent = 'Round ' + round + '. You chose ' + names[move] + '. CPU chose ' +
        names[cpuMove] + '. ' + message + ' Score ' + points.join(' to ') + '.'
    lockMoves(false)
    if (win && !reducedMotion.matches) burst()
    tone(draw ? 330 : win ? 880 : 147, .32)
}

function play(button) {
    if (button.getAttribute('aria-disabled') === 'true') return
    clearRound()
    round++
    pixelText(roundLabel, 'Round ' + String(round).padStart(2, '0'))
    document.body.classList.add('playing')
    button.classList.add('selected')
    lockMoves(true)
    let count = reducedMotion.matches ? 0 : 3
    function tick() {
        if (!count) {
            reveal(button.id)
            return
        }
        pixelText(versus, count)
        pixelText(winner, ['Scissors!', 'Paper', 'Rock'][count - 1])
        tone(440 - count * 55)
        count--
        timer = setTimeout(tick, 340)
    }
    tick()
}

function resetGame() {
    clearTimeout(timer)
    round = 0
    points = [0, 0]
    clearRound()
    lockMoves(false)
    scores.forEach(score => pixelText(score, 0))
    pixelText(roundLabel, 'Round 01')
    pixelText(versus, 'VS')
    pixelText(winner, 'Choose your move')
    statusLabel.textContent = 'Game reset. Choose your move.'
}

buttons.forEach(button => {
    drawHand(button.querySelector('canvas'), button.id, false, true)
    button.addEventListener('click', () => play(button))
})
document.addEventListener('keydown', event => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (['1', '2', '3'].includes(event.key)) play(buttons[Number(event.key) - 1])
})
document.getElementById('reset').addEventListener('click', resetGame)
sound.addEventListener('click', () => {
    const enabled = sound.getAttribute('aria-pressed') !== 'true'
    sound.setAttribute('aria-pressed', String(enabled))
    sound.title = enabled ? 'Mute sound' : 'Enable sound'
    drawIcon(sound.querySelector('canvas'), enabled ? 'sound' : 'mute')
    tone(660)
})
showHands()
