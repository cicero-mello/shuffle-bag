# shuffle-bag

[![npm](https://img.shields.io/npm/v/shuffle-bag)](https://www.npmjs.com/package/shuffle-bag)
[![npm bundle size](https://img.shields.io/bundlephobia/minzip/shuffle-bag)](https://bundlephobia.com/package/shuffle-bag)

<img alt="demo" src="https://raw.githubusercontent.com/cicero-mello/shuffle-bag/refs/heads/main/demo.gif" height="240" />

Controlled randomness for drawing items from a list, one at a time, with no repeats until the bag is empty.

👾🎮 *Loot pools, loading screen tips and NPC dialogue without accidental repeats.*

---

### General Usage Example:
```typescript
import { shuffleBagOf } from "shuffle-bag"

const shuffleBag = shuffleBagOf(["sword", "shield", "potion"])

while (shuffleBag.getRemainingDraws() > 0) {
    console.log(shuffleBag.draw())
}

// → every item exactly once, in random order, e.g. potion, sword, shield
```
### Signature:
```typescript
shuffleBagOf<T>(items: readonly T[], randomIntGenerator?: RandomIntGenerator): ShuffleBag<T>

type RandomIntGenerator = (maxInclusive: number) => number

type ShuffleBag<T> = {
    draw: () => T
    getRemainingDraws: () => number
    getRemainingItems: () => T[]
}
```
- `items`: a non-empty array. It is copied on creation, so later changes to it don't affect the bag. `null` and `undefined` are valid items.
- `randomIntGenerator`: optional. Receives `maxInclusive` and must return an integer from `0` to `maxInclusive`, both included. Defaults to a `Math.random`-based generator.

### `ShuffleBag` methods:

| Method              | Description                                                                                   |
|---------------------|-----------------------------------------------------------------------------------------------|
| `draw`              | Removes a random item from the bag and returns it. Throws `EmptyBagError` when none are left. |
| `getRemainingDraws` | Number of draws left.                                                                         |
| `getRemainingItems` | A copy of the items left (not drawn yet).                                                     |


## Tips

- **Just need a yes/no chance?** If you don't need a list, only a boolean "1 in N" chance that is guaranteed to hit, use [`one-in`](https://www.npmjs.com/package/one-in) instead. It's simpler for that case.

- **Need weights?** Repeat items. In `["common", "common", "common", "rare"]`, each copy is its own draw, so `"common"` comes out three times as often as `"rare"` in the first draw.

- **Need security?** Provide a secure generator as the second argument, e.g. [`random-int-up-to`](https://www.npmjs.com/package/random-int-up-to). The default one uses `Math.random()`, a deliberate choice since games usually value performance over security.

## Notes
- **No repeats:** a drawn item leaves the bag for good. Create a new bag to start another cycle.

- **Failing generators don't cost items:** if the generator throws or returns an invalid value, no item is removed from the bag.
