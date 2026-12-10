import { EmptyBagError } from "../src/errors"
import { expect, test } from "bun:test"
import { shuffleBagOf } from "../src"

test("Must throw TypeError when items is not a number", () => {
    try {
        // @ts-expect-error
        shuffleBagOf("1000")
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe("items must be an array\nReceived: string")
        return
    }
    expect().fail()
})

test("Must throw RangeError when items have 0 length", () => {
    try {
        shuffleBagOf([])
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe("items must not be empty")
        return
    }
    expect().fail()
})

test("Must throw NoAttemptsLeftError when try attempt without attempts left", () => {
    const shuffleBag = shuffleBagOf([1, 2])

    try { shuffleBag.draw() }
    catch (error) { expect().fail() }

    try { shuffleBag.draw() }
    catch (error) { expect().fail() }

    try {
        shuffleBag.draw()
    }
    catch (error: any) {
        expect(error).toBeInstanceOf(EmptyBagError)
        expect(error.message).toBe("Cannot draw from an empty bag")
        return
    }
    expect().fail()
})

test("Must throw TypeError when customGenerator is not a function", () => {
    let thrownErrors = 0
    try {
        // @ts-expect-error
        shuffleBagOf([1], null)
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe(
            "randomIntGenerator must be a function\nReceived: null"
        )
        thrownErrors++
    }
    try {
        // @ts-expect-error
        shuffleBagOf([1], {})
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe(
            "randomIntGenerator must be a function\nReceived: object"
        )
        thrownErrors++
    }
    try {
        // @ts-expect-error
        shuffleBagOf([1], "null")
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe(
            "randomIntGenerator must be a function\nReceived: string"
        )
        thrownErrors++
    }
    try {
        // @ts-expect-error
        shuffleBagOf([1], false)
    } catch (error: any) {
        expect(error).toBeInstanceOf(TypeError)
        expect(error.message).toBe(
            "randomIntGenerator must be a function\nReceived: boolean"
        )
        thrownErrors++
    }
    expect(thrownErrors).toBe(4)
})

test("Must throw RangeError when customGenerator return invalid values", () => {
    let thrownErrors = 0
    try {
        const shuffleBag = shuffleBagOf([1, 2], () => -1)
        shuffleBag.draw()
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe(
            `The custom randomIntGenerator must return an integer between 0 and ${1}.\n` +
            `Received: ${-1}`
        )
        thrownErrors++
    }
    try {
        const shuffleBag = shuffleBagOf([1, 2, 3], () => 11)
        shuffleBag.draw()
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe(
            `The custom randomIntGenerator must return an integer between 0 and ${2}.\n` +
            `Received: ${11}`
        )
        thrownErrors++
    }
    try {
        const shuffleBag = shuffleBagOf([1, 2, 3, 4], () => 2.4)
        shuffleBag.draw()
    } catch (error: any) {
        expect(error).toBeInstanceOf(RangeError)
        expect(error.message).toBe(
            `The custom randomIntGenerator must return an integer between 0 and ${3}.\n` +
            `Received: ${2.4}`
        )
        thrownErrors++
    }
    expect(thrownErrors).toBe(3)
})
