// Each row of a glyph is a six-bit pixel mask.
const glyphs = {
    A: [30, 51, 51, 63, 51, 51, 51], B: [62, 51, 51, 62, 51, 51, 62],
    C: [30, 51, 48, 48, 48, 51, 30], D: [62, 51, 51, 51, 51, 51, 62],
    E: [63, 48, 48, 62, 48, 48, 63], F: [63, 48, 48, 62, 48, 48, 48],
    G: [30, 51, 48, 55, 51, 51, 30], H: [51, 51, 51, 63, 51, 51, 51],
    I: [63, 12, 12, 12, 12, 12, 63], J: [15, 3, 3, 3, 3, 51, 30],
    K: [51, 51, 54, 60, 54, 51, 51], L: [48, 48, 48, 48, 48, 48, 63],
    M: [51, 63, 63, 51, 51, 51, 51], N: [51, 59, 63, 55, 51, 51, 51],
    O: [30, 51, 51, 51, 51, 51, 30], P: [62, 51, 51, 62, 48, 48, 48],
    Q: [30, 51, 51, 51, 55, 54, 29], R: [62, 51, 51, 62, 54, 51, 51],
    S: [31, 48, 48, 30, 3, 3, 62], T: [63, 12, 12, 12, 12, 12, 12],
    U: [51, 51, 51, 51, 51, 51, 30], V: [51, 51, 51, 51, 51, 30, 12],
    W: [51, 51, 51, 51, 63, 63, 51], X: [51, 51, 30, 12, 30, 51, 51],
    Y: [51, 51, 51, 30, 12, 12, 12], Z: [63, 3, 6, 12, 24, 48, 63],
    0: [30, 51, 51, 51, 51, 51, 30], 1: [12, 28, 12, 12, 12, 12, 63],
    2: [30, 51, 3, 14, 24, 48, 63], 3: [62, 3, 3, 30, 3, 3, 62],
    4: [6, 14, 30, 54, 63, 6, 6], 5: [63, 48, 48, 62, 3, 3, 62],
    6: [30, 48, 48, 62, 51, 51, 30], 7: [63, 3, 6, 12, 12, 12, 12],
    8: [30, 51, 51, 30, 51, 51, 30], 9: [30, 51, 51, 31, 3, 3, 30],
    '!': [12, 12, 12, 12, 12, 0, 12], "'": [12, 12, 8]
}
const ink = '#192440'

function pixelText(element, value) {
    const label = document.createElement('span')
    label.className = 'sr-only'
    label.textContent = value
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    const ctx = canvas.getContext('2d')
    const outlined = element.dataset.pixel !== ''
    const pixels = []
    let x = 0
    for (const letter of String(value).toUpperCase()) {
        if (letter === ' ') {
            x += 4
            continue
        }
        glyphs[letter].forEach((row, y) => {
            for (let i = 0; i < 6; i++) {
                if (row & (32 >> i)) pixels.push([x + i, y])
            }
        })
        x += 7
    }
    const scale = outlined ? 4 : 1
    const pad = outlined ? 4 : 0
    canvas.width = (x - 1) * scale + pad * 2
    canvas.height = 7 * scale + pad * 3
    ctx.translate(pad, pad)
    ctx.fillStyle = ink
    if (outlined) {
        for (const [x, y] of pixels) ctx.fillRect(x * scale - 4, y * scale - 4, 12, 16)
    }
    for (const [x, y] of pixels) {
        if (outlined) ctx.fillStyle = y < 4 ? '#ffe666' : '#ffbd3e'
        ctx.fillRect(x * scale, y * scale, scale, scale)
        if (outlined && y === 0) {
            ctx.fillStyle = '#fff5b2'
            ctx.fillRect(x * scale, 0, scale, 1)
        }
    }
    element.replaceChildren(label, canvas)
}

const icons = {
    pad: [
        '..####........####..',
        '.#aaaa########aaaa#.',
        '.#awwwwwwwwwwwwwwa#.',
        '#awww#wwwwwwwwwrwwa#',
        '#aww###wwwwwwbwwwwa#',
        '#awww#wwwwwwwwwwwwa#',
        '#awwwwwwwwwwwwwwwwa#',
        '#awwwwwaaaaaawwwwwa#',
        '#awwwa########awwwa#',
        '#awwa#........#awwa#',
        '.#aa#..........#aa#.',
        '..##............##..'
    ],
    sound: [
        '.....#......', '....##...#..', '...###....#.', '######.#..#.',
        '######..#..#', '######..#..#', '######..#..#', '######..#..#',
        '######.#..#.', '...###....#.', '....##...#..', '.....#......'
    ],
    mute: [
        '.....#......', '....##......', '...###......', '######.#...#',
        '######..#.#.', '######...#..', '######...#..', '######..#.#.',
        '######.#...#', '...###......', '....##......', '.....#......'
    ],
    reset: [
        '....#####...', '...#######..', '#.##....###.', '###......##.',
        '#####.....##', '#####.....##', '..........##', '..........##',
        '.##......##.', '.###....###.', '..########..', '....#####...'
    ]
}

function drawIcon(canvas, icon) {
    const rows = icons[icon]
    const colors = { '#': ink, a: '#b5bace', w: '#fffdf2', r: '#ff666d', b: '#129d9a' }
    canvas.width = rows[0].length
    canvas.height = rows.length
    const ctx = canvas.getContext('2d')
    rows.forEach((row, y) => [...row].forEach((pixel, x) => {
        if (pixel === '.') return
        ctx.fillStyle = colors[pixel]
        ctx.fillRect(x, y, 1, 1)
    }))
}

// Paint the sprites one scan line at a time to keep diagonal edges pixel sharp.
function drawHand(canvas, move, opponent = false, upright = false) {
    const ctx = canvas.getContext('2d')
    canvas.width = upright ? 40 : 56
    canvas.height = upright ? 54 : 40
    if (upright) {
        ctx.translate(0, canvas.height)
        ctx.rotate(-Math.PI / 2)
    }
    const skin = '#ffbb83', light = '#ffe2ae', shade = '#ec865e', dark = '#b65348'
    const [cloth, trim, shine] = opponent
        ? ['#ff6267', '#c93956', '#ffa08b'] : ['#26ccad', '#128a92', '#93f6ce']

    function box(color, x, y, w, h) {
        ctx.fillStyle = color
        ctx.fillRect(x, y, w, h)
    }
    function shape(color, points) {
        const ys = points.map(p => p[1])
        const end = Math.max(...ys)
        for (let y = Math.min(...ys); y < end; y++) {
            const hits = []
            points.forEach(([x1, y1], i) => {
                const [x2, y2] = points[(i + 1) % points.length]
                if ((y1 <= y) !== (y2 <= y)) {
                    hits.push(Math.round(x1 + (y + .5 - y1) * (x2 - x1) / (y2 - y1)))
                }
            })
            hits.sort((a, b) => a - b)
            for (let i = 0; i < hits.length; i += 2) box(color, hits[i], y, hits[i + 1] - hits[i], 1)
        }
    }

    if (move === 'rock') ctx.translate(5, 0)
    if (move === 'scissor') {
        // Two extended fingers, drawn behind the palm.
        shape(ink, [[19,12],[44,1],[49,1],[52,4],[52,8],[49,11],[34,17],[51,17],[54,20],[54,24],[51,27],[23,27]])
        shape(shade, [[21,13],[45,3],[48,3],[50,5],[50,7],[48,9],[28,18]])
        shape(skin, [[21,13],[45,3],[48,3],[50,5],[47,7],[26,16]])
        shape(light, [[26,11],[45,3],[48,3],[46,4],[28,12]])
        shape(skin, [[22,17],[28,17],[30,19],[50,19],[52,21],[52,23],[50,25],[22,25]])
        box(light, 34, 19, 15, 1)
        box(shade, 31, 23, 20, 2)
    }

    if (move === 'paper') {
        shape(ink, [[11,13],[16,12],[22,6],[23,2],[26,0],[30,0],[33,3],[33,7],[31,10],
            [46,10],[49,13],[49,16],[52,16],[55,19],[55,22],[52,25],[50,25],[50,28],[47,31],[43,31],
            [43,34],[40,37],[22,37],[16,34],[10,34]])
        shape(skin, [[11,15],[17,14],[24,7],[25,3],[29,2],[31,4],[31,7],[27,12],
            [45,12],[47,14],[47,17],[51,18],[53,20],[53,21],[51,23],[48,23],[48,27],[46,29],[41,29],
            [41,33],[39,35],[22,35],[16,32],[11,32]])
        shape(shade, [[11,27],[18,27],[25,32],[41,32],[39,35],[22,35],[16,32],[11,32]])
        for (const [x, y, width] of [[31,16,18],[31,22,19],[29,28,14]]) {
            box(shade, x, y - 1, width - 2, 1)
            box(ink, x, y, width, 2)
            box(light, x + 2, y + 2, width - 4, 1)
        }
        box(light, 28, 12, 17, 2)
        shape(light, [[17,14],[24,7],[25,3],[28,3],[26,8],[19,15]])
    } else {
        // Wrist, palm and curled fingers.
        shape(ink, [[10,12],[15,12],[22,6],[30,6],[33,15],[33,23],[38,23],[41,26],
            [41,30],[38,33],[38,35],[35,38],[22,38],[15,34],[10,34]])
        shape(skin, [[11,14],[16,14],[22,8],[29,8],[31,16],[31,25],[37,25],[39,27],
            [39,29],[36,32],[36,34],[34,36],[22,36],[15,32],[11,32]])
        shape(shade, [[11,27],[17,27],[23,32],[36,32],[36,34],[34,36],[22,36],[15,32],[11,32]])
        box(dark, 24, 35, 10, 1)
        box(shade, 26, 25, 12, 7)
        box(ink, 28, 29, 10, 2)
        box(skin, 29, 31, 7, 2)
        box(ink, 26, 26, 2, 4)
        box(ink, 27, 29, 2, 2)
        box(ink, 25, 31, 2, 3)
        box(light, 29, 25, 8, 1)
        if (move === 'rock') {
            shape(ink, [[22,8],[38,8],[42,12],[42,16],[40,18],[42,20],[42,24],[39,27],[28,27],[25,24],[25,12]])
            shape(shade, [[24,10],[37,10],[40,13],[40,16],[38,18],[40,21],[40,23],[38,25],[29,25],[27,23],[27,12]])
            box(skin, 28, 12, 12, 4)
            box(skin, 27, 19, 12, 4)
            box(light, 30, 19, 8, 1)
            box(ink, 29, 17, 11, 2)
            box(ink, 25, 18, 2, 6)
            box(skin, 29, 27, 9, 2)
        }
        // Thumb folded over the fist.
        shape(ink, [[14,12],[22,4],[33,4],[36,7],[36,11],[33,14],[26,14],[23,18],[20,18],[22,10]])
        shape(skin, [[14,14],[23,6],[32,6],[34,8],[34,10],[32,12],[25,12],[21,17],[16,19]])
        shape(light, [[15,14],[23,6],[32,6],[33,8],[24,8],[18,14]])
        box(shade, 25, 11, 8, 1)
        box(shade, 21, 18, 3, 2)
        box(shade, 24, 20, 2, 3)
        box(light, 29, 8, 3, 2)
    }

    // Color-coded cuff and brass snap.
    box(ink, 2, 10, 11, 26)
    box(ink, 0, 12, 15, 22)
    box(cloth, 2, 12, 11, 22)
    box(shine, 2, 12, 11, 3)
    box(trim, 2, 29, 11, 5)
    box(trim, 10, 15, 2, 14)
    box(ink, 4, 23, 5, 5)
    box('#ffcd4d', 5, 24, 3, 3)
    box('#fff9ba', 5, 24, 2, 1)
}

// Rebuild the scene at the viewport's pixel scale. A fixed seed keeps the
// same pattern of leaves, flowers and grass when the window is resized.
function drawScene() {
    const sky = document.querySelector('.sky')
    const scale = Math.max(2, Math.round(Math.min(sky.clientWidth / 395, sky.clientHeight / 225)))
    const w = Math.ceil(sky.clientWidth / scale)
    const h = Math.ceil(sky.clientHeight / scale)
    const clouds = document.getElementById('clouds')
    const land = document.getElementById('land')
    clouds.width = Math.ceil(w * 1.1)
    land.width = w
    clouds.height = land.height = h
    let ctx = clouds.getContext('2d')
    let seed = 222
    function rand(n) {
        seed = (seed * 16807) % 2147483647
        return Math.floor(seed / 2147483647 * n)
    }
    function rect(color, x, y, width, height) {
        ctx.fillStyle = color
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
    }
    function puff(x, y, radius, color) {
        for (let i = -radius; i <= radius; i++) {
            const dx = Math.round(Math.sqrt(radius * radius - i * i))
            rect(color, x - dx, y + i, dx * 2 + 1, 1)
        }
    }
    function cloud(x, y, size) {
        ctx.save()
        ctx.translate(Math.round((x + .05) * w), Math.round(y * h))
        ctx.scale(size, size)
        for (const [offset, color] of [[3, '#c2edf9'], [0, '#fffef4']]) {
            rect(color, -28, offset - 2, 54, 3)
            rect(color, -24, offset - 6, 46, 6)
            rect(color, -21, offset - 8, 9, 2)
            rect(color, -14, offset - 13, 20, 9)
            rect(color, -11, offset - 16, 14, 3)
            rect(color, -8, offset - 17, 8, 1)
            rect(color, 5, offset - 10, 11, 5)
            rect(color, 7, offset - 12, 7, 2)
        }
        rect('#fffef4', 29, -2, 7, 2)
        rect('#fffef4', -35, 0, 4, 1)
        ctx.restore()
    }
    cloud(.075, .30, 1.6)
    cloud(.92, .23, 1.2)
    cloud(.82, .48, .75)
    cloud(.025, .59, 1)
    cloud(.985, .62, 1.8)
    cloud(.22, .56, .5)
    for (const [x, y] of [[.19,.18],[.13,.44],[.29,.31],[.8,.14],[.87,.32],[.95,.42],[.23,.68],[.76,.6],[.07,.51]]) {
        rect('#ffffff', (x+.05)*w-2, y*h, 5, 1)
        rect('#ffffff', (x+.05)*w, y*h-2, 1, 5)
    }

    ctx = land.getContext('2d')
    // Distant ridges descend toward the play area.
    for (let layer = 0; layer < 3; layer++) {
        for (let x = 0; x < w; x += 2) {
            const edge = Math.abs(x / w - .5) * 2
            const wave = Math.sin(x * .068 + layer * 5) * .035 + Math.sin(x * .145 + layer) * .012
            const y = h * (.84 + layer * .05 - .18 * edge ** 2 + wave)
            rect(['#92dce1', '#63c6c6', '#46b6a2'][layer], x, y, 2, h - y)
        }
    }
    const floor = Math.round(h * .91)
    function tree(x, height) {
        const top = floor - height
        rect('#216471', x - 2, top + 8, 5, height - 6)
        for (let tier = 2; tier >= 0; tier--) {
            const size = Math.round(height * (.39 + tier * .05))
            for (let y = 0; y < size; y++) {
                const width = Math.floor(y * .53) + 1
                const yy = top + y + tier * height * .2
                rect('#206e75', x - width, yy, width * 2, 1)
                if (y < size - 3) rect('#229580', x - width, yy, width * 1.5, 1)
                if (y < size - 5) rect('#48c58d', x - width, yy, width * .65, 1)
            }
        }
    }
    for (const side of [0,1]) {
        const pos = side ? .94 : .06
        tree(pos*w + (side ? -1 : 1) * .07*w, Math.round(h * .17))
        tree(pos*w, Math.round(h * (side ? .27 : .3)))
    }
    const bushes = []
    for (let x = 0; x <= w + 8; x += 7 + rand(8)) {
        const edge = Math.abs(x / w - .5) * 2
        const radius = 7 + rand(7)
        const y = floor + 4 - Math.round(edge ** 3 * (.10 * h)) - rand(5)
        bushes.push({x, y, radius})
        rect('#219578', x - radius, y, 2 * radius, floor - y)
    }
    for (const [offset, color] of [[-1, '#218d77'], [0, '#a2e86d'], [3, '#53c578'], [9, '#219578']]) {
        for (const {x, y, radius} of bushes) puff(x, y + offset, radius, color)
    }
    for (const {x, y, radius} of bushes) {
        for (let j = 0; j < 8; j++) {
            const dx = rand(radius) - radius / 2
            rect('#93e36b', x + dx, y - radius + rand(6) + 3, 2, 1)
            rect('#53c578', x + dx, y - radius + rand(8) + 8, 2, 1)
        }
    }

    rect('#a4e85b', 0, floor, w, h)
    const soil = Math.round(h * .967)
    rect('#714359', 0, soil, w, h)
    rect('#bd7050', 0, soil + 3, w, h)
    for (let x = 0; x < w; x += 3) {
        rect('#e3f87e', x, floor, 3, 1+rand(2))
        rect('#6ecc4e', x, floor + 3 + rand(soil-floor-3), 2, 1)
        rect('#2d9358', x, soil - 2, 3, 2 + rand(3))
        rect('#93514b', x, soil + 3 + rand(6), 2, 2)
    }
    for (let x = 2; x < w; x += 5 + rand(8)) {
        const y = floor + rand(4)
        rect('#319253', x - 1, y - 2, 3, 2)
        rect('#319253', x - 2, y - 3, 1, 1)
        rect('#319253', x + 1, y - 4, 1, 2)
        if (rand(3) === 0) {
            rect('#319253', x, y - 6, 1, 5)
            const petals = ['#ff7274', '#fffdee', '#ffdf54'][rand(3)]
            rect(petals, x - 2, y - 7, 5, 2)
            rect(petals, x - 1, y - 8, 3, 4)
            rect('#ff9a38', x, y - 7, 1, 2)
        }
    }
}

document.querySelectorAll('[data-pixel]').forEach(el => pixelText(el, el.textContent))
document.querySelectorAll('[data-icon]').forEach(el => drawIcon(el, el.dataset.icon))
new ResizeObserver(drawScene).observe(document.querySelector('.sky'))
