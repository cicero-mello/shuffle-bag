export type RandomIntGenerator = (maxInclusive: number) => number

export type ShuffleBag<T> = {
    /**
     * Removes a random item from the bag and returns it.
     * Throws `EmptyBagError` when none are left.
     * No item is removed if the generator fails.
     */
    draw: () => T
    /** Number of draws left. */
    getRemainingDraws: () => number
    /** A copy of the items left (not drawn yet). */
    getRemainingItems: () => T[]
}
