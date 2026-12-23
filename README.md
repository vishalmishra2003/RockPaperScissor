# Rock Paper Scissors | Pixel Arcade

Play Rock Paper Scissors against the computer in a pixel-art arcade. Watch the hands count down, see both moves revealed, and celebrate a win with a burst of confetti.

## Play locally

Download or clone this repository, keep the files together, and open [`index.html`](index.html) in a modern browser. The game runs offline with plain HTML, CSS, and JavaScript. No installation or build step is required.

## Controls and scoring

Click or tap a move, or press its number key to start a round. The computer picks a move at random.

| Move | Key | Beats |
| --- | --- | --- |
| Rock | `1` | Scissors |
| Paper | `2` | Rock |
| Scissors | `3` | Paper |

The winner earns one point. Matching moves count as a draw and leave both scores unchanged. Choose another move to play the next round.

- **Sound** toggles the countdown and result tones.
- **Reset** cancels any countdown, clears both scores, and returns to round one. Reloading the page also clears the score.

## Accessibility

The layout adapts to phones and desktops. Screen readers can announce both moves, the result, and the updated score. Enable reduced motion in your device settings to skip the countdown and animations.

## Project files

| File | What it does |
| --- | --- |
| [`index.html`](index.html) | Defines the game screen, scoreboard, and controls. |
| [`game.css`](game.css) | Styles the responsive layout and animates the clouds, hands, and confetti. |
| [`art.js`](art.js) | Draws the pixel lettering, hand gestures, icons, and landscape using HTML Canvas. |
| [`game.js`](game.js) | Handles input, round timing, scoring, and sound effects using the Web Audio API. |
