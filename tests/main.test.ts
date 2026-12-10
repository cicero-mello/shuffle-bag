import { randomIntUpTo } from "random-int-up-to"
import { expect, test } from "bun:test"
import { shuffleBagOf } from "../dist"

const runDraws = <T>(shuffleBag: { draw: () => T }, times: number) => (
    Array.from({ length: times }, () => shuffleBag.draw())
)

const createNumbers = (length: number): number[] => (
    Array.from({ length }, (_, index) => index)
)

test("Must work correctly (1000 items)", () => {
    const items = createNumbers(1000)
    const shuffleBag = shuffleBagOf(items)

    const drawnItems = new Set<number>()

    for (let i = 1000; i > 0; i--) {
        expect(shuffleBag.getRemainingDraws()).toBe(i)
        const item = shuffleBag.draw()
        expect(items).toContain(item)
        expect(drawnItems.has(item)).toBeFalse()
        expect(shuffleBag.getRemainingItems()).not.toContain(item)
        drawnItems.add(item)
    }
    expect(drawnItems.size).toBe(1000)
})

test("Must always draw the item when there is only 1 item (1000 instances of shuffleBagOf)", () => {
    for (let i = 1000; i > 0; i--) {
        const shuffleBag = shuffleBagOf(["only"])
        expect(shuffleBag.getRemainingDraws()).toBe(1)
        expect(shuffleBag.draw()).toBe("only")
        expect(shuffleBag.getRemainingDraws()).toBe(0)
        expect(shuffleBag.getRemainingItems()).toEqual([])
    }
})

test("Must decrease remaining draws correctly (1000 items)", () => {
    const shuffleBag = shuffleBagOf(createNumbers(1000))

    let remainingDraws = 1000
    while (shuffleBag.getRemainingDraws() > 0) {
        expect(shuffleBag.getRemainingDraws()).toBe(remainingDraws--)
        shuffleBag.draw()
    }
})

test("Must work correctly with custom random int generator (1000 items)", () => {
    const items = createNumbers(1000)
    const shuffleBag = shuffleBagOf(items, randomIntUpTo)

    const drawnItems = new Set<number>()

    for (let i = 1000; i > 0; i--) {
        expect(shuffleBag.getRemainingDraws()).toBe(i)
        const item = shuffleBag.draw()
        expect(items).toContain(item)
        expect(drawnItems.has(item)).toBeFalse()
        drawnItems.add(item)
    }
    expect(drawnItems.size).toBe(1000)
})

test("Must call the generator with remainingItems.length - 1", () => {
    const calls: number[] = []
    const localGenerator = (maxInclusive: number) => {
        calls.push(maxInclusive)
        return maxInclusive
    }
    const shuffleBag = shuffleBagOf(["a", "b", "c", "d"], localGenerator)
    runDraws(shuffleBag, 4)
    expect(calls).toEqual([3, 2, 1, 0])
})

test("Must always draw every item in some moment (many sizes) (1000 instances of shuffleBagOf)", () => {
    for (let i = 1000; i > 0; i--) {
        const shuffleBag = shuffleBagOf(createNumbers(i))
        const drawnItems = new Set<number>()
        while (shuffleBag.getRemainingDraws() > 0) {
            drawnItems.add(shuffleBag.draw())
        }
        expect(drawnItems.size).toBe(i)
    }
})

test("Must always draw every item exactly once (many sizes)", () => {
    const sizes = [1, 2, 3, 10, 100, 333, 1000, 9999]
    sizes.forEach(size => {
        const items = createNumbers(size)
        const shuffleBag = shuffleBagOf(items)
        const results = runDraws(shuffleBag, size)
        expect([...results].sort((a, b) => a - b)).toEqual(items)
        expect(shuffleBag.getRemainingDraws()).toBe(0)
        expect(shuffleBag.getRemainingItems()).toEqual([])
    })
})

test("Must draw items in reverse order when the generator always returns maxInclusive", () => {
    const localGenerator = (maxInclusive: number) => maxInclusive
    const shuffleBag = shuffleBagOf(["a", "b", "c", "d", "e"], localGenerator)
    expect(runDraws(shuffleBag, 5)).toEqual(["e", "d", "c", "b", "a"])
})

test("Must draw items in the original order when the generator always returns 0", () => {
    const shuffleBag = shuffleBagOf(["a", "b", "c", "d", "e"], () => 0)
    expect(runDraws(shuffleBag, 5)).toEqual(["a", "b", "c", "d", "e"])
})

test("Must consume the generator exactly once per draw", () => {
    let generatorCalls = 0
    const shuffleBag = shuffleBagOf(["a", "b", "c", "d", "e"], () => {
        generatorCalls++
        return 0
    })
    runDraws(shuffleBag, 5)
    expect(generatorCalls).toEqual(5)
})

test("Must keep decreasing remaining draws and items after each draw", () => {
    const shuffleBag = shuffleBagOf(["a", "b", "c", "d"], () => 0)
    const remainingDraws: number[] = []
    const remainingItems: string[][] = []
    for (let i = 0; i < 4; i++) {
        shuffleBag.draw()
        remainingDraws.push(shuffleBag.getRemainingDraws())
        remainingItems.push(shuffleBag.getRemainingItems())
    }
    expect(remainingDraws).toEqual([3, 2, 1, 0])
    expect(remainingItems).toEqual([["b", "c", "d"], ["c", "d"], ["d"], []])
})

test("Must accept a big array and count it down exactly", () => {
    // Generator returns maxInclusive, so splice always removes the last item (cheap).
    const bigArray = createNumbers(1_000_000)
    const shuffleBag = shuffleBagOf(bigArray, (maxInclusive) => maxInclusive)
    expect(shuffleBag.getRemainingDraws()).toBe(1_000_000)
    expect(shuffleBag.draw()).toBe(999_999)
    expect(shuffleBag.getRemainingDraws()).toBe(999_999)
    expect(shuffleBag.draw()).toBe(999_998)
    expect(shuffleBag.getRemainingDraws()).toBe(999_998)
    expect(shuffleBag.draw()).toBe(999_997)
    expect(shuffleBag.getRemainingDraws()).toBe(999_997)
})

test("Must call the generator with items.length - 1 (maxInclusive) on the first draw", () => {
    let firstMaxInclusive: number = 0
    const shuffleBag = shuffleBagOf(createNumbers(1_000_000), (maxInclusive) => {
        firstMaxInclusive = maxInclusive
        return maxInclusive
    })
    shuffleBag.draw()
    expect(firstMaxInclusive).toEqual(999_999)
})

test("Must not share state between instances", () => {
    const items = ["a", "b", "c"]
    const first = shuffleBagOf(items, () => 0)
    const second = shuffleBagOf(items, (maxInclusive) => maxInclusive)

    expect(first.draw()).toBe("a")
    expect(first.getRemainingDraws()).toBe(2)

    expect(second.getRemainingDraws()).toBe(3)
    expect(second.draw()).toBe("c")

    expect(first.getRemainingDraws()).toBe(2)
    expect(first.getRemainingItems()).toEqual(["b", "c"])
    expect(second.getRemainingItems()).toEqual(["a", "b"])
})

test("Must not lose an item when the generator throw error", () => {
    let shouldThrowError = true
    const localGenerator = (maxInclusive: number) => {
        if (shouldThrowError) throw new Error("boom")
        return maxInclusive
    }
    const shuffleBag = shuffleBagOf(["a", "b", "c"], localGenerator)

    let thrownErrors = 0
    try {
        shuffleBag.draw()
    } catch (error: any) {
        expect(error.message).toBe("boom")
        thrownErrors++
    }
    expect(thrownErrors).toBe(1)
    expect(shuffleBag.getRemainingDraws()).toBe(3)
    expect(shuffleBag.getRemainingItems()).toEqual(["a", "b", "c"])

    shouldThrowError = false
    expect(runDraws(shuffleBag, 3)).toEqual(["c", "b", "a"])
})

test("Must keep state when the generator returns an invalid value", () => {
    let shouldReturnInvalid = true
    const localGenerator = (maxInclusive: number) => (
        shouldReturnInvalid ? -1 : maxInclusive
    )
    const shuffleBag = shuffleBagOf(["a", "b", "c"], localGenerator)

    let thrownErrors = 0
    try {
        shuffleBag.draw()
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        thrownErrors++
    }
    expect(thrownErrors).toBe(1)
    expect(shuffleBag.getRemainingDraws()).toBe(3)
    expect(shuffleBag.getRemainingItems()).toEqual(["a", "b", "c"])

    shouldReturnInvalid = false
    expect(runDraws(shuffleBag, 3)).toEqual(["c", "b", "a"])
})

test("Must treat repeated items as separate draws", () => {
    const shuffleBag = shuffleBagOf(["common", "common", "common", "rare"], () => 0)
    expect(shuffleBag.getRemainingDraws()).toBe(4)
    expect(shuffleBag.draw()).toBe("common")
    expect(shuffleBag.getRemainingDraws()).toBe(3)
    expect(shuffleBag.getRemainingItems()).toEqual(["common", "common", "rare"])
})
