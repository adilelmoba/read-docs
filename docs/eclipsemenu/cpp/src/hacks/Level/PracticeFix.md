# CheckpointData

```markdown
# `CheckpointData` Default Constructor

## Overview
The `CheckpointData()` default constructor initializes a new instance of the `CheckpointData` class using the compiler‐generated default initialization for all of its data members. This constructor is trivial (unless custom member initialization is added later) and provides a convenient way to create an empty or zero‐initialized checkpoint data object.

---

## Syntax
```cpp
// Declaration (in class definition)
CheckpointData() = default;

// Usage
CheckpointData checkpoint;
CheckpointData anotherCheckpoint{};
```

---

## Parameters
This constructor takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Return Value
Constructors do not return a value. Upon successful execution, a new `CheckpointData` object is created and initialized to its default state.

---

## Exceptions / Errors
- This default constructor does **not** throw any exceptions.
- If all of `CheckpointData`’s member types have non‐throwing default constructors, this constructor will implicitly be `noexcept`.

---

## Examples

### Example 1: Basic Default Construction
```cpp
#include "CheckpointData.h"
#include <iostream>

int main() {
    // Create a checkpoint data object with default (empty) state
    CheckpointData checkpoint;

    // At this point, checkpoint’s members are default-initialized.
    // (e.g. numeric members are zero-initialized, std::string members are empty, etc.)
    std::cout << "Checkpoint initialized." << std::endl;
    return 0;
}
```

### Example 2: Emplacing into a Container
```cpp
#include "CheckpointData.h"
#include <vector>

void processCheckpoints(const std::vector<CheckpointData>& list);

int main() {
    std::vector<CheckpointData> checkpoints;

    // Emplace a default-constructed CheckpointData into the vector
    checkpoints.emplace_back();

    // Further processing...
    processCheckpoints(checkpoints);
    return 0;
}
```

---

## Notes
- **Triviality & Performance**  
  Because the constructor is `= default`, it is considered a _trivial_ or _aggregate_ constructor (depending on other class members). This often allows the compiler to optimize away any overhead associated with object creation.
  
- **`noexcept` Guarantee**  
  In C++11 and beyond, a defaulted constructor is `noexcept` if and only if all non‑static data members’ default constructors are `noexcept`. This makes `CheckpointData` safe to use in contexts requiring strong exception guarantees (e.g., resizing `std::vector<CheckpointData>`).

- **Future Member Initialization**  
  If new member variables are added to `CheckpointData` in the future (e.g., timestamps, IDs, metadata), their default constructors or default member initializers will be invoked automatically, preserving a consistent “empty” or “reset” state upon default construction.

---

*Document generated on __DATE__ by Documentation Generator*
```

# CheckpointData

```markdown
# `CheckpointData` Constructor

## Overview
Initializes a checkpoint snapshot for a gameplay scenario by normalizing the provided player and layer state. This constructor captures the necessary data in a safe, consistent format so it can be restored later or compared against subsequent states without mutating the live objects.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `player1` | `PlayerObject*` | Pointer to the primary player's object. The constructor records the checkpointed version of this player using `utils::FixPlayerCheckpoint`. This parameter is mandatory. |
| `player2` | `PlayerObject*` | Optional pointer to the secondary player's object. If provided, the checkpointed state for this player is captured as well. The constructor safely skips this step when `nullptr` is passed. |
| `playLayer` | `PlayLayer*` | Pointer to the current play layer. The constructor normalizes the layer state via `utils::FixPlayLayerCheckpoint` and stores it for future restoration or comparison. |

## Returns
This is a constructor and does not return a value. It initializes the internal checkpoint fields (`m_checkpointPlayLayer`, `m_checkpointPlayer1`, and conditionally `m_checkpointPlayer2`).

## Exceptions/Errors
- This implementation assumes that `utils::FixPlayLayerCheckpoint` and `utils::FixPlayerCheckpoint` handle invalid pointers and internal errors. No exceptions are explicitly thrown within this constructor. Upstream validation or the utility functions themselves must guard against null dereferences or invalid object states.

## Examples

### Example 1: Saving a Single-Player Checkpoint
```cpp
PlayLayer* currentLayer = GetCurrentPlayLayer();
PlayerObject* mainPlayer = GetMainPlayer();

CheckpointData checkpoint(mainPlayer, nullptr, currentLayer);
// The checkpoint now holds the normalized state of the play layer and the primary player.
```

### Example 2: Saving a Co-op Checkpoint
```cpp
PlayerObject* playerOne = GetPlayerOne();
PlayerObject* playerTwo = GetPlayerTwo();
PlayLayer* activeLayer = GetActiveLayer();

CheckpointData coopCheckpoint(playerOne, playerTwo, activeLayer);
// Both players and the layer are stabilized for future restoration or comparison.
```

## Notes
- The constructor relies on `utils::FixPlayLayerCheckpoint` and `utils::FixPlayerCheckpoint` to create safe, immutable representations of the runtime state. Their behavior (deep copy, normalization, etc.) determines how faithfully checkpoints reflect the live objects.
- `player2` is optional; omitting it allows the constructor to be used in single-player contexts without having to pass dummy objects.
- The class stores the fixed checkpoints internally (likely in `m_checkpointPlayLayer`, `m_checkpointPlayer1`, and `m_checkpointPlayer2`), so subsequent accesses use the stored state rather than the original pointers.
- Ensure the lifetime of any objects passed to this constructor outlives the call, as the utility functions may read from the objects synchronously during construction.
```

# apply

```markdown
# `apply`

---

## Overview

The `apply` method restores a previously saved game state (or “checkpoint”) onto the current game objects. It delegates the restoration logic to three internal checkpoint objects:

1. **Play layer state** (`m_checkpointPlayLayer`)
2. **Primary player state** (`m_checkpointPlayer1`)
3. **Secondary player state** (`m_checkpointPlayer2`, optional)

In practice, you call this function when you want to roll back or “rewind” the game objects to a known checkpoint.

---

## Syntax

```cpp
void apply(PlayerObject* player1,
           PlayerObject* player2,
           PlayLayer*   playLayer);
```

---

## Parameters

| Name       | Type               | Description                                                                                       |
|:-----------|:-------------------|:--------------------------------------------------------------------------------------------------|
| `player1`  | `PlayerObject*`    | Pointer to the primary player whose state will be restored. Must not be `nullptr`.                |
| `player2`  | `PlayerObject*`    | Pointer to the secondary player. If non-null, its state will be restored; otherwise it’s skipped. |
| `playLayer`| `PlayLayer*`       | Pointer to the play layer (scene/level) whose state will be restored. Must not be `nullptr`.      |

---

## Return Value

```cpp
void
```

This function does not return a value. All state changes are applied in-place to the provided objects.

---

## Exceptions / Errors

- **Undefined Behavior**  
  - If `player1` is `nullptr`, or `playLayer` is `nullptr`, one of the internal `apply` calls will dereference a null pointer, leading to undefined behavior.  
  - The method does **not** check or throw for null pointers on `player1` or `playLayer`.
- **No C++ Exceptions Thrown**  
  - This function does not explicitly throw any exceptions itself. Any errors (e.g., assertions or internal sanity checks) will depend on the implementations of `m_checkpointPlayLayer.apply()`, `m_checkpointPlayer1.apply()`, and `m_checkpointPlayer2.apply()`.

---

## Examples

Below are two common usage scenarios.

### Example 1: Restoring a Single-Player Checkpoint

```cpp
// Assume these objects have been properly initialized elsewhere:
PlayerObject* hero      = gameScene->getHero();
PlayLayer*   currentMap = gameScene->getPlayLayer();

// 'checkpointManager' holds previously saved states for the layer & primary player.
checkpointManager.apply(hero, nullptr, currentMap);

// At this point, 'hero' and 'currentMap' reflect the saved checkpoint state.
```

### Example 2: Restoring a Two-Player Checkpoint

```cpp
// Two-player mode: both players and the level are rolled back to the same checkpoint.
PlayerObject* playerA   = gameScene->getPlayerA();
PlayerObject* playerB   = gameScene->getPlayerB();
PlayLayer*   levelLayer = gameScene->getPlayLayer();

// Apply both player states and the play layer state from the checkpoint.
checkpointManager.apply(playerA, playerB, levelLayer);
```

---

## Notes

- **Optional Second Player**  
  The `player2` pointer is optional. If you do not need to restore a second player, simply pass `nullptr` and the corresponding checkpoint logic will be skipped.
- **Order of Restoration**  
  1. **Play layer** is restored first, ensuring the environment is set up before player coordinates or states are applied.  
  2. **Primary player** state is applied next.  
  3. **Secondary player** state (if provided) is applied last.
- **Internal Checkpoints**  
  The members `m_checkpointPlayLayer`, `m_checkpointPlayer1`, and `m_checkpointPlayer2` each encapsulate their own snapshot of the state. They are responsible for writing their saved data back into the live objects.
- **Thread Safety**  
  This method is **not** inherently thread-safe. Ensure that no other thread modifies the same objects while calling `apply`.

---

*Document last updated: 2023‑11‑15*
```