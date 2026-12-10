import { resolveRandomIntGenerator } from "./random-int-generator"
import type { RandomIntGenerator, ShuffleBag } from "./types"
import { describeType } from "./describe-type"
import { EmptyBagError } from "./errors"

export * from "./errors"
export * from "./types"

const validateItems = (
    items: unknown
) => {
    if (!Array.isArray(items)) {
        throw new TypeError(`items must be an array\nReceived: ${describeType(items)}`)
    }
    if (items.length === 0) {
        throw new RangeError("items must not be empty")
    }
}

/**
 * Creates a bag that draws each item of `items` exactly once, in random order.
 * Repeated values are separate draws, so repeating an item makes it more likely.
 *
 * @param items - Non-empty array. It is copied, so later changes don't affect the bag.
 * `null` and `undefined` are valid items.
 * @param randomIntGenerator - Optional. Receives `maxInclusive` and must return an integer
 * from `0` to `maxInclusive`, both included. Defaults to a `Math.random`-based generator.
 * @throws {TypeError} If `items` is not an array or `randomIntGenerator` is not a function.
 * @throws {RangeError} If `items` is empty.
 */
export const shuffleBagOf = <T>(
    items: readonly T[],
    randomIntGenerator?: RandomIntGenerator
): ShuffleBag<T> => {
    validateItems(items)
    const generateRandomInt = resolveRandomIntGenerator(randomIntGenerator)

    const remainingItems = [...items]

    const draw = () => {
        if (remainingItems.length === 0) throw new EmptyBagError()
        const pickedIndex = generateRandomInt(remainingItems.length - 1)
        return remainingItems.splice(pickedIndex, 1)[0] as T
    }

    return {
        draw,
        getRemainingDraws: () => remainingItems.length,
        getRemainingItems: () => [...remainingItems]
    }
}
