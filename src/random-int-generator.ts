import type { RandomIntGenerator } from "./types"
import { describeType } from "./describe-type"

const defaultRandomIntGenerator = (maxInclusive: number) => (
    Math.floor(Math.random() * (maxInclusive + 1))
)

export const resolveRandomIntGenerator = (
    customGenerator?: RandomIntGenerator
): RandomIntGenerator => {
    if (customGenerator === undefined) return defaultRandomIntGenerator
    if (typeof customGenerator !== "function") throw new TypeError(
        `randomIntGenerator must be a function\nReceived: ${describeType(customGenerator)}`
    )

    const validatedGenerator = (
        maxInclusive: number
    ): number => {
        const generatedValue = customGenerator(maxInclusive)
        const isGeneratedValueInvalid = (
            !Number.isInteger(generatedValue) ||
            generatedValue < 0 ||
            generatedValue > maxInclusive
        )
        if (isGeneratedValueInvalid) throw new RangeError(
            `The custom randomIntGenerator must return an integer between 0 and ${maxInclusive}.\n` +
            `Received: ${generatedValue}`
        )
        return generatedValue
    }

    return validatedGenerator
}
