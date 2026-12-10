export class EmptyBagError extends Error {
    constructor(message = "Cannot draw from an empty bag") {
        super(message)
        this.name = "EmptyBagError"
    }
}
