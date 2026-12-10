import { randomIntUpTo } from "random-int-up-to"
import { expect, test } from "bun:test"
import { shuffleBagOf } from "../dist"

type Generator = (maxInclusive: number) => number

// Small seeded PRNG (mulberry32): reproducible, so seeded tests never flake.
const createSeededGenerator = (seed: number): Generator => {
    const next = () => {
        seed = (seed + 0x6D2B79F5) | 0
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    return (maxInclusive) => Math.floor(next() * (maxInclusive + 1))
}

// Counts at which draw (0-based) the first and the last item came out, over many runs.
// Tracking both ends catches index errors that could affect only one side of the array.
const countDrawPositions = (
    totalItems: number,
    runs: number,
    generator?: Generator
) => {
    const items = Array.from({ length: totalItems }, (_, index) => index)
    const firstItem = items[0]!
    const lastItem = items[totalItems - 1]!

    const first = new Array<number>(totalItems).fill(0)
    const last = new Array<number>(totalItems).fill(0)

    for (let run = 0; run < runs; run++) {
        const shuffleBag = shuffleBagOf(items, generator)
        let foundItems = 0
        for (let i = 0; i < totalItems && foundItems < 2; i++) {
            const item = shuffleBag.draw()
            if (item === firstItem) { first[i]!++; foundItems++ }
            if (item === lastItem) { last[i]!++; foundItems++ }
        }
    }
    return { first, last }
}

// Counts how many times each full draw order (permutation) happened, over many runs.
const countPermutations = (
    items: string[],
    runs: number,
    generator?: Generator
) => {
    const counts = new Map<string, number>()
    for (let run = 0; run < runs; run++) {
        const shuffleBag = shuffleBagOf(items, generator)
        const order = items.map(() => shuffleBag.draw()).join(",")
        counts.set(order, (counts.get(order) ?? 0) + 1)
    }
    return counts
}

// Tolerance = 5 standard deviations of Binomial(runs, 1 / bins).
// Chance of a false failure is about 1e-6 per bin.
const expectUniform = (counts: number[], runs: number) => {
    const bins = counts.length
    const probability = 1 / bins
    const expected = runs * probability
    const tolerance = 5 * Math.sqrt(runs * probability * (1 - probability))

    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(runs)
    for (const count of counts) {
        expect(Math.abs(count - expected)).toBeLessThan(tolerance)
    }
}

const expectEndsUniform = (
    positions: { first: number[], last: number[] },
    runs: number
) => {
    expectUniform(positions.first, runs)
    expectUniform(positions.last, runs)
}

test("Draw position of the first and last items must be uniform (seeded generator, 2 items)", () => {
    const runs = 100_000
    expectEndsUniform(countDrawPositions(2, runs, createSeededGenerator(987)), runs)
})

test("Draw position of the first and last items must be uniform (seeded generator, 10 items)", () => {
    const runs = 100_000
    expectEndsUniform(countDrawPositions(10, runs, createSeededGenerator(12345)), runs)
})

test("Draw position of the first and last items must be uniform (seeded generator, 50 items)", () => {
    const runs = 200_000
    expectEndsUniform(countDrawPositions(50, runs, createSeededGenerator(2024)), runs)
})

test("Draw position of the first and last items must be uniform (default generator, 10 items)", () => {
    const runs = 100_000
    expectEndsUniform(countDrawPositions(10, runs), runs)
})

test("Draw position of the first and last items must be uniform (randomIntUpTo, 10 items)", () => {
    const runs = 100_000
    expectEndsUniform(countDrawPositions(10, runs, randomIntUpTo), runs)
})

test("Every draw order must be equally likely (seeded generator, 3 items)", () => {
    const runs = 120_000
    const counts = countPermutations(["a", "b", "c"], runs, createSeededGenerator(777))
    expect(counts.size).toBe(6)
    expectUniform([...counts.values()], runs)
})

test("Every draw order must be equally likely (default generator, 3 items)", () => {
    const runs = 120_000
    const counts = countPermutations(["a", "b", "c"], runs)
    expect(counts.size).toBe(6)
    expectUniform([...counts.values()], runs)
})

const WEIGHTED_ITEMS = ["common", "common", "common", "rare"]

test("First draw must follow the item weights (seeded generator, 3 common + 1 rare)", () => {
    const runs = 100_000
    const generator = createSeededGenerator(31337)

    let commonCount = 0
    for (let run = 0; run < runs; run++) {
        if (shuffleBagOf(WEIGHTED_ITEMS, generator).draw() === "common") commonCount++
    }

    const probability = 3 / 4
    const expected = runs * probability
    const tolerance = 5 * Math.sqrt(runs * probability * (1 - probability))
    expect(Math.abs(commonCount - expected)).toBeLessThan(tolerance)
})

test("Draw position of the rare item must be uniform (seeded generator, 3 common + 1 rare)", () => {
    const runs = 100_000
    const generator = createSeededGenerator(4242)

    const counts = new Array<number>(WEIGHTED_ITEMS.length).fill(0)
    for (let run = 0; run < runs; run++) {
        const shuffleBag = shuffleBagOf(WEIGHTED_ITEMS, generator)
        for (let i = 0; i < WEIGHTED_ITEMS.length; i++) {
            if (shuffleBag.draw() === "rare") {
                counts[i]!++
                break
            }
        }
    }
    expectUniform(counts, runs)
})
