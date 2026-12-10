import { shuffleBagOf } from "../src"

const INTERVAL_MS = 500
const RESET_DELAY_MS = 800

// One colored marble per item. Change the list to change the bag size.
const MARBLES = [
    "\x1b[91m●\x1b[0m", // red
    "\x1b[93m●\x1b[0m", // yellow
    "\x1b[92m●\x1b[0m", // green
    "\x1b[94m●\x1b[0m"  // blue
] as const

const TOTAL_ITEMS = MARBLES.length
const ITEMS = MARBLES.map((_, index) => index)

// A slot holds the index of a marble, or null when it is empty.
type Slot = number | null

const EMPTY = " "
const TOTAL_LINES = 3
const DIVIDER = "─".repeat(TOTAL_ITEMS * 2 - 1)

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const randomInt = (maxExclusive: number) => Math.floor(Math.random() * maxExclusive)

const shuffle = <T>(items: T[]): T[] => {
    const result = [...items]
    for (let i = result.length - 1; i > 0; i--) {
        const j = randomInt(i + 1)
            ;[result[i], result[j]] = [result[j]!, result[i]!]
    }
    return result
}

const renderSlots = (slots: Slot[]) =>
    slots.map((slot) => slot === null ? EMPTY : MARBLES[slot]).join(" ")

let isFirstRender = true

const render = (top: Slot[], bottom: Slot[], draw: number) => {
    if (!isFirstRender) process.stdout.write(`\x1b[${TOTAL_LINES}A\r`)
    isFirstRender = false

    const paddedBottom: Slot[] = [
        ...bottom,
        ...Array<Slot>(TOTAL_ITEMS - bottom.length).fill(null)
    ]
    const lines = [
        renderSlots(top),
        `${DIVIDER}  Draw: ${draw}`,
        renderSlots(paddedBottom)
    ]
    for (const line of lines) process.stdout.write(`\x1b[2K${line}\n`)
}

// Removes the drawn marble from the top row, leaving a gap where it was.
const removeItem = (slots: Slot[], item: number) => {
    slots[slots.indexOf(item)] = null
}

const runCycle = async () => {
    const shuffleBag = shuffleBagOf(ITEMS)

    const top: Slot[] = shuffle(ITEMS)
    const bottom: Slot[] = []

    render(top, bottom, 0)

    for (let draw = 1; draw <= TOTAL_ITEMS; draw++) {
        await sleep(INTERVAL_MS)

        const item = shuffleBag.draw()

        removeItem(top, item)
        bottom.push(item)
        render(top, bottom, draw)
    }

    await sleep(RESET_DELAY_MS)
}

const CLEAR_SCREEN = "\x1b[2J\x1b[H"
const HIDE_CURSOR = "\x1b[?25l"
const SHOW_CURSOR = "\x1b[?25h"

// Restores the cursor however the process ends (Ctrl+C included).
process.on("exit", () => process.stdout.write(SHOW_CURSOR))
process.on("SIGINT", () => process.exit(0))

process.stdout.write(CLEAR_SCREEN + HIDE_CURSOR)

while (true) {
    await runCycle()
    isFirstRender = false // keeps redrawing over the same 3 lines on reset
}
