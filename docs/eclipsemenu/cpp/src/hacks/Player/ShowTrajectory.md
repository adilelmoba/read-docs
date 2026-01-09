# $modify

# `$modify`

A specialized PlayLayer subclass combined with the `ShowTrajectoryPLHook` functionality. This overlay ensures that trajectory simulation hooks are maintained while integrating with the standard level-play lifecycle. It protects the hooks from interfering with simulation logic by gating certain behavior (e.g., player destruction and end-animations) based on the simulation state.

---

## Overview

`$modify` is constructed to inject trajectory-related hooks into the play layer lifecycle through `ShowTrajectoryPLHook`. It initializes a shared simulation manager, applies hooks on creation, intercepts player destruction to ignore simulation-controlled deaths, defers end-of-level animations when simulations are running, and ensures proper cleanup when the layer quits.

---

## Methods

### `static void onModify(auto& self)`

**Parameters**

- `self` (auto&): The instance receiving the hook modification. Typically the `PlayLayer` subclass itself.

**Description**

Registers hook overrides for `destroyPlayer` and `playEndAnimationToPos` to toggle the `player.showtrajectory` feature on the `PlayLayer`. This hook ensures that trajectory visualization interactions remain enabled only when appropriate.

**Returns**

- `void`

---

### `bool init(GJGameLevel* level, bool useReplay, bool dontCreateObjects)`

**Parameters**

- `level` (`GJGameLevel*`): Pointer to the game level being loaded.
- `useReplay` (`bool`): Whether the layer should load from a replay.
- `dontCreateObjects` (`bool`): If true, object creation is suppressed (e.g., for previews or intros).

**Description**

Initializes the base `PlayLayer`, then initializes the shared simulation manager (`s_simulation`). Ensures that the `PlayLayer` state is ready for hook-aware simulation tracking.

**Returns**

- `bool`: `true` if initialization succeeded; `false` if base initialization failed.

**Exceptions/Errors**

- Fails gracefully (returns `false`) if `PlayLayer::init` fails. No exceptions are thrown.

---

### `void destroyPlayer(PlayerObject* player, GameObject* gameObject) override`

**Parameters**

- `player` (`PlayerObject*`): The player instance being destroyed.
- `gameObject` (`GameObject*`): The kill-triggering game object.

**Description**

Intercepts player destruction requests. If the simulation manager considers the player as already dead and the destruction originated from the anti-cheat spike, the call is ignored to avoid duplicate death handling. Otherwise, forwards to `PlayLayer::destroyPlayer`.

**Returns**

- `void`

**Exceptions/Errors**

- None. Logic relies on `s_simulation` state checks.

---

### `void playEndAnimationToPos(cocos2d::CCPoint p0)`

**Parameters**

- `p0` (`cocos2d::CCPoint`): The target point for the end animation.

**Description**

Blocks end-of-level animations while simulation replay is running. When no simulation is active, defers back to the base play layer behavior.

**Returns**

- `void`

---

### `void onQuit()`

**Parameters**

- None.

**Description**

Calls the base `PlayLayer::onQuit` handler, then stops the simulation manager to release any simulation resources or state.

**Returns**

- `void`

---

## Notes

- `s_simulation` is assumed to be a global singleton managing the hooked simulation state (e.g., whether a simulation is active or a simulated death occurred). This class relies on it to gate interactions.
- Hook toggling in `onModify` ensures that trajectory visualization is only applied when this subclass is active, preventing conflicts.
- The class mixes hook behavior (`ShowTrajectoryPLHook`) transparently with the `PlayLayer`, enabling modifications without altering the original class definition.

---

## Examples

### Example 1: Initializing the Hooked Play Layer

```cpp
auto level = GJGameLevel::createFromID(12345);
auto modifiedLayer = new $modify();

if (modifiedLayer->init(level, false, false)) {
    Director::getInstance()->replaceScene(modifiedLayer);
} else {
    CCLOG("Failed to initialize modified PlayLayer");
}
```

This snippet demonstrates creating and initializing the hooked play layer for a level (no replay, full object creation). The modified layer replaces the current scene if successful.

### Example 2: Simulation-Safe Player Destruction

```cpp
PlayerObject* player = getPlayerObject();
GameObject* spike = getValidationSpike();

modifiedLayer->destroyPlayer(player, spike);
```

If the player was flagged as dead by the simulation manager for this mutation, the call exits silently, preventing duplicate death handling. Otherwise, it behaves like the standard `PlayLayer`.

---

## Exceptions/Errors

- `init` may return `false` if the underlying `PlayLayer::init` fails (e.g., invalid level). There are no throw-based exceptions; failures are expressed via return values.

---

This documentation outlines how `$modify` wraps a `PlayLayer` with trajectory-related hooks, ensuring consistent behavior during simulations while maintaining existing gameplay functionality.

# addPoint

# `addPoint`

---

## Overview

`addPoint` is a convenience method for appending a new point to the underlying streak (or polyline) data structure, but only when the global simulation is **not** running. This guard ensures that no modifications to the streak occur while a simulation is in progress, thereby preventing inconsistencies or race‐condition issues.

---

## Prototype

```cpp
void addPoint(cocos2d::CCPoint p0);
```

---

## Parameters

| Name | Type                  | Description                                                 |
|:----:|:---------------------:|:------------------------------------------------------------|
| p0   | `cocos2d::CCPoint`    | A 2D coordinate representing the new point to be appended.  |

---

## Returns

| Type | Description                                  |
|:----:|:---------------------------------------------|
| void | Does not return a value.                      |

---

## Exceptions / Error Handling

- **No exceptions thrown.**  
- If the global simulation (`s_simulation`) is currently running, the call is silently ignored (early `return`) to avoid mutating state mid-simulation.

---

## Usage Examples

### Example 1: Basic Point Addition

Add a single point to the streak when the simulation is idle.

```cpp
#include "HardStreak.h"
#include "SimulationManager.h"

// Somewhere in your scene or controller:
cocos2d::CCPoint newPoint(150.0f, 75.0f);
myStreak->addPoint(newPoint);
// If a simulation is active, this call is ignored.
```

### Example 2: Building a Freehand Line

Collect touch/mouse input and append points as the user drags, but only when not simulating.

```cpp
// touch handler in your Layer or Node subclass:
bool MyDrawingLayer::ccTouchMoved(cocos2d::CCTouch* touch, cocos2d::CCEvent* event) {
    cocos2d::CCPoint touchLocation = this->convertTouchToNodeSpace(touch);

    // Will append the point if/only if no simulation is running.
    strokeRenderer->addPoint(touchLocation);

    // Optionally, update the display or bounding box.
    strokeRenderer->refreshDisplay();
    return true;
}
```

---

## Notes

1. **Simulation Guard**:  
   The first line of the method checks `s_simulation.isSimulating()`. If `true`, the function exits immediately, ensuring that the streak remains immutable during simulation steps.

2. **Delegation to Base Class**:  
   After passing the guard, the call is forwarded to `HardStreak::addPoint(p0)`, which contains the actual logic for handling the new point (e.g., storing it, updating buffers, etc.).

3. **Thread Safety**:  
   - This method is _not_ intrinsically thread-safe. If your application updates the streak from multiple threads, you must synchronize access externally (e.g., via mutexes).
   - The simulation guard assumes that `s_simulation` is itself thread-safe or only queried from the main/update thread.

4. **Performance Consideration**:  
   - If you are frequently calling `addPoint` in a tight loop (e.g., drawing high‐resolution curves), consider batching updates or disabling visual feedback until multiple points have been collected.

5. **Integration**:  
   - Ensure that `s_simulation` (typically a singleton or static manager) has been properly initialized before calling `addPoint`.  
   - Include the necessary headers:
     ```cpp
     #include "HardStreak.h"
     #include "SimulationManager.h"  // for s_simulation
     #include "cocos2d.h"            // for cocos2d::CCPoint
     ```

---

*Documented by [Your Name], Expert Software Engineer*

# buttonForPlayer

# `buttonForPlayer`

Synchronizes a jump‑button event (press or release) from one `PlayerObject` (the “base” player) to another `PlayerObject` (the “target” player). This is typically used in replay/ghost systems or AI‑driven clones to mirror real‑time player input and state.

```cpp
void buttonForPlayer(PlayerObject* player, PlayerObject* playerBase, bool down);
```

---

## Overview

`buttonForPlayer` performs the following steps:

1. **Null‑check**: Ensures both `player` (target) and `playerBase` (source) are valid.  
2. **Player identification**: Detects whether the base player is Player 2 by comparing against `utils::get<PlayLayer>()->m_player2`.  
3. **Attribute sync**:  
   - Copies core attributes (`position`, `velocity`, etc.) from `playerBase` to `player`.  
   - Copies gravity modifier (`m_gravityMod`).  
4. **Input mapping**: If the respective jump‑button flag (`m_player1Pressed` or `m_player2Pressed`) is active, invokes either `pushButton(PlayerButton::Jump)` or `releaseButton(PlayerButton::Jump)` on the target.  
5. **Ground state sync**: Updates `m_isOnGround` on the target to match the base.  
6. **Custom hook**: Calls `iterateForPlayer(player, down, isPlayer2)` for any additional replay/ghost logic.

---

## Parameters

| Name         | Type                | Description                                                                                       |
|:------------:|:-------------------:|:--------------------------------------------------------------------------------------------------|
| `player`     | `PlayerObject*`     | Target player object whose state will be updated (e.g., ghost/replay clone).                      |
| `playerBase` | `PlayerObject*`     | Source player object supplying the input event and attributes (e.g., actual player).             |
| `down`       | `bool`              | `true` if the jump button is pressed; `false` if the jump button is released.                     |

---

## Returns

- **Return Type:** `void`  
- **Behavior:** Performs in-place updates on the provided `PlayerObject` instances. No return value.

---

## Exceptions / Errors

- **No exceptions thrown.**  
- **Early Exit:** If `player == nullptr` **or** `playerBase == nullptr`, the function returns immediately without modifying anything.

---

## Examples

### Example 1: Mirroring Player 1’s Jump Press on a Clone
```cpp
// Assume p1Clone and p1Original are valid pointers retrieved earlier
bool jumpPressed = true;

// Mirror the jump press from p1Original to p1Clone
buttonForPlayer(p1Clone, p1Original, jumpPressed);
```

### Example 2: Releasing Jump for a Ghost Replay of Player 2
```cpp
// Assume ghostPlayer and player2Original are set up in the replay system
bool jumpReleased = false;

// Release the jump button on ghostPlayer to match player2Original’s release event
buttonForPlayer(ghostPlayer, player2Original, jumpReleased);
```

---

## Notes

- **Null‑check**  
  The very first line guards against invalid pointers:
  ```cpp
  if (!player || !playerBase) return;
  ```
- **Determining Player 2**  
  ```cpp
  bool isPlayer2 = (playerBase == utils::get<PlayLayer>()->m_player2);
  ```
  This decides whether to consult `m_player1Pressed` or `m_player2Pressed`.
- **Attribute Synchronization**  
  ```cpp
  player->copyAttributes(playerBase);
  player->m_gravityMod = playerBase->m_gravityMod;
  ```
- **Jump Button Logic**  
  Only triggers if the corresponding player‑pressed flag is set:
  ```cpp
  if ((isPlayer2 && m_player2Pressed) || (!isPlayer2 && m_player1Pressed)) {
      down
        ? player->pushButton(PlayerButton::Jump)
        : player->releaseButton(PlayerButton::Jump);
  }
  ```
- **Ground State Sync**  
  ```cpp
  player->m_isOnGround = playerBase->m_isOnGround;
  ```
- **Custom Replay/Ghost Hook**  
  ```cpp
  iterateForPlayer(player, down, isPlayer2);
  ```
  Use this to implement any frame‑by‑frame replay logic or additional side effects.

### Implementation Considerations

- **Input-Flag Accuracy:** Ensure `m_player1Pressed`/`m_player2Pressed` reflect the current physical input state before calling this function.
- **Thread Safety:** If invoking from multiple threads (e.g., two player threads), protect shared data externally.
- **Extensibility:** You can expand `iterateForPlayer(...)` to log frame data, render ghost trails, or apply AI behaviors without modifying `buttonForPlayer` itself.

# canBeActivatedByPlayer

# `canBeActivatedByPlayer`

Determine whether a given game object (e.g., a tile, effect, or obstacle) can be activated by a specific player. This override adds a global simulation‑mode check on top of the standard activation logic provided by `GJBaseGameLayer`.

---

## Overview

```cpp
bool canBeActivatedByPlayer(PlayerObject* p0, EffectGameObject* p1);
```

- First, the function checks whether the engine is currently running in “simulation” mode.  
- If simulation is active, activation is **always** disallowed (`false` is returned).  
- Otherwise, it defers to the base class implementation (`GJBaseGameLayer::canBeActivatedByPlayer`) to perform the normal validation.

This guard is useful for disabling all user-driven interactions while the game is being simulated (for example, during an auto‑solver, preview, or replay).

---

## Function Signature

| Access Modifier | Return Type | Function Name              | Parameters                              |
|-----------------|-------------|----------------------------|-----------------------------------------|
| `virtual` / `override` (implied) | `bool`      | `canBeActivatedByPlayer` | `PlayerObject* p0, EffectGameObject* p1` |

---

## Parameters

| Name | Type                  | Description                                                                                 |
|------|-----------------------|---------------------------------------------------------------------------------------------|
| `p0` | `PlayerObject*`       | Pointer to the player instance attempting to activate the object.                           |
| `p1` | `EffectGameObject*`   | Pointer to the game object (tile, effect, trap, etc.) being targeted for activation.        |

---

## Return Value

| Return Type | Description                                                                                                                                               |
|-------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `bool`      | - `false` if the global simulation mode is currently active.  
<br>- Otherwise, returns whatever `GJBaseGameLayer::canBeActivatedByPlayer(p0, p1)` returns (either `true` or `false`). |

---

## Error Handling / Exceptions

- This method does **not** throw any C++ exceptions on its own.
- **Note**: Passing a `nullptr` for either `p0` or `p1` may result in undefined behavior depending on how `GJBaseGameLayer::canBeActivatedByPlayer` handles null pointers. It is recommended to validate pointers before calling this function:
  ```cpp
  if (player == nullptr || gameObject == nullptr) {
      // handle error...
  }
  ```

---

## Examples

### Example 1: Standard Activation (No Simulation)

```cpp
// Assume we have a valid player and effect object:
PlayerObject* player = getLocalPlayer();
EffectGameObject* spikeTrap = getGameWorld()->findEffectByName("SpikeTrap");

// Simulation is not running, so we delegate to the base class:
bool canActivate = layer->canBeActivatedByPlayer(player, spikeTrap);
if (canActivate) {
    spikeTrap->activate(player);
} else {
    std::cout << "Activation blocked by game logic." << std::endl;
}
```

### Example 2: Simulation Mode Forbids Activation

```cpp
// Globally enable simulation mode (for e.g. pathfinding or AI‑driven preview)
s_simulation.enable(true);

// Even if base logic would normally allow the activation,
// canBeActivatedByPlayer() will immediately return false:
PlayerObject* player = getLocalPlayer();
EffectGameObject* coin = getGameWorld()->findEffectByName("GoldCoin");

if (!layer->canBeActivatedByPlayer(player, coin)) {
    std::cout << "Cannot activate during simulation." << std::endl;
}

// Don’t forget to turn simulation mode off when done:
s_simulation.enable(false);
```

---

## Notes

- **Subscription to Simulation State**:  
  This override relies on a global `s_simulation` object (presumably a singleton or static instance) that tracks whether the engine is in simulation mode.
- **Behavior Delegation**:  
  If not simulating, all the complex activation rules (distance checks, object states, permissions, etc.) are still handled by the original `GJBaseGameLayer::canBeActivatedByPlayer`.
- **Thread Safety**:  
  If `s_simulation.isSimulating()` can be toggled from multiple threads, ensure proper synchronization around that flag to prevent race conditions.
- **Extensibility**:  
  Additional pre‑checks (e.g., inventory requirements, cooldown timers) can be inserted here before delegating to the base class.

---

*End of Documentation*

# collisionCheckObjects

```markdown
# `collisionCheckObjects`

## Overview
`collisionCheckObjects` is a wrapper around `GJBaseGameLayer::collisionCheckObjects` that filters the provided list of objects during active simulation. When the global `s_simulation.isSimulating()` flag is true, it constructs a temporary list containing only objects that are collidable (`Solid`, `Hazard`, `AnimatedHazard`, or `Slope`) before forwarding the filtered list to the base collision handler. When not simulating, it delegates the call directly to the base implementation with the original object list.

This ensures that, during simulation, only relevant object types are considered for collision detection, which can improve performance and prevent non-collidable entities from interfering.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `player` | `PlayerObject*` | Pointer to the player object whose collisions are being checked. |
| `vec` | `gd::vector<GameObject*>*` | Pointer to a vector containing all candidate `GameObject` pointers to be tested for collisions. |
| `objectsCount` | `int` | Number of objects in `vec` to consider (typically `vec->size()`). |
| `dt` | `float` | Delta time since the last physics/collision update, used by the collision logic to maintain temporal consistency. |

## Returns
`void`  
This method does not return a value. It performs collision checks internally by invoking the base layer implementation after optional filtering.

## Exceptions / Errors
- None explicitly thrown.
- Assumes `vec` is a valid pointer and contains at least `objectsCount` entries; passing invalid pointers or counts may lead to undefined behavior.

## Examples

### Example 1: Collision check during playable simulation
```cpp
void PlayerLayer::update(float dt) {
    collisionCheckObjects(m_player, &m_gameObjects, m_gameObjects.size(), dt);
}
```
In this scenario, `collisionCheckObjects` ensures that, if the simulation mode is active, only `Solid`, `Hazard`, `AnimatedHazard`, and `Slope` objects are passed to the underlying collision system, preventing irrelevant objects from being processed.

### Example 2: Collision check triggered by level editor
```cpp
void LevelEditorLayer::simulatePlayerFrame(float dt) {
    collisionCheckObjects(editorPlayer, editorObjects.data(), editorObjects.size(), dt);
}
```
When the editor enters simulation mode, the method filters the editor objects so only genuine collision geometry affects the player, keeping the editor-only entities out of collision checks.

## Notes
- The method relies on `s_simulation.isSimulating()` to determine whether filtering is necessary; when the flag is false, it behaves identically to the base class method.
- Because Android's standard library vector implementation in this context lacks `reserve`, the temporary vector `extra` only calls `reserve()` on platforms where it is supported (`#ifndef GEODE_IS_ANDROID`).
- Filtering occurs only at the moment of invocation; if the simulation state changes between calls, the filtering logic will reflect the current state on the next call.
- `extra` is a local vector, so the filtered object list is temporary and only used within the current method call.

# create

# `TrajectoryDrawNode::create`

---

## Overview

The `create` function is a static factory method that allocates, initializes, and returns a new instance of `TrajectoryDrawNode`. It encapsulates the lifetime management idioms of Cocos2d-x by performing object creation, calling the internal `init()` routine, and setting default property values. If initialization fails, the method cleans up and returns `nullptr`.

---

## Signature

```cpp
static TrajectoryDrawNode* create();
```

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | This is a parameterless factory function. |

---

## Returns

| Return Type            | Description |
|------------------------|-------------|
| `TrajectoryDrawNode*`  | A pointer to a newly created and initialized `TrajectoryDrawNode` instance, managed by Cocos2d-x’s autorelease pool. Returns `nullptr` if object creation or initialization fails. |

---

## Errors / Exceptions

- **Initialization Failure**  
  If `init()` returns `false`, the newly allocated object is deleted immediately and the function returns `nullptr`.  
- **Out-of-Memory**  
  If `new TrajectoryDrawNode()` fails (e.g., due to insufficient memory), a standard C++ bad-allocation exception may be thrown unless the compiler/platform is configured otherwise.

> **Note**: Cocos2d-x does not throw exceptions by default. Memory allocation failures typically crash the app or can be caught by custom new-handlers.

---

## Examples

### Example 1: Adding a `TrajectoryDrawNode` to a Scene

```cpp
#include "TrajectoryDrawNode.h"
#include "cocos2d.h"

using namespace cocos2d;

Scene* GameScene::createScene()
{
    // Create a new scene
    auto scene = Scene::create();
    
    // Create and configure the trajectory node
    auto trajectoryNode = TrajectoryDrawNode::create();
    if (!trajectoryNode)
    {
        CCLOGERROR("Failed to create TrajectoryDrawNode");
        return nullptr;
    }

    trajectoryNode->setPosition(Vec2(100, 100));
    trajectoryNode->setStrokeColor(Color4F::RED);
    
    // Add to the scene graph
    scene->addChild(trajectoryNode, /* zOrder */ 10);
    return scene;
}
```

### Example 2: Using `TrajectoryDrawNode` to Visualize a Ballistic Path

```cpp
#include "TrajectoryDrawNode.h"
#include "cocos2d.h"

using namespace cocos2d;

void BallisticSimulator::showTrajectory(const Vec2& start, const Vec2& velocity)
{
    // Create the trajectory node (defaults m_bUseArea to false)
    auto traj = TrajectoryDrawNode::create();
    CCASSERT(traj, "TrajectoryDrawNode creation failed!");

    // Optionally enable area-based visualization
    traj->setUseArea(true);

    // Compute and draw trajectory segments
    std::vector<Vec2> points = calculateBallisticPath(start, velocity);
    traj->drawPoly(points.data(), static_cast<int>(points.size()), false, Color4F::GREEN);

    // Add to current layer
    this->addChild(traj);
}
```

---

## Notes

- **Memory Management**  
  - After successful initialization (`init()`), the returned object is registered with the autorelease pool (`autorelease()`), so manual release (i.e., calling `release()`) is typically **not** required unless you retain it explicitly elsewhere.
  - If initialization fails, the object is deleted to avoid memory leaks.
- **Default Property**  
  - `m_bUseArea` is set to `false` by default. Use `setUseArea(true)` or equivalent setter if an area fill is desired when drawing the trajectory.
- **Thread Safety**  
  - Do **not** call `create()` off the main Cocos2d-x thread, as `autorelease()` and scene graph operations are not thread-safe.
- **Extensibility**  
  - Override the `init()` method in subclasses if you need additional setup. Always call the parent class’s `init()` before extending behavior.

---

*End of documentation.*

# createTrajectoryPlayer

# `createTrajectoryPlayer` Function Documentation

---

## Overview

`createTrajectoryPlayer` is a convenience factory method for instantiating a hidden “trajectory” player object on the current `PlayLayer`. This off‑screen player is typically used to preview jump arcs or motion paths without affecting the main player. It initializes the object with default parameters, positions it at a fixed location off to the side, hides it from view, assigns it a unique ID, and then adds it to the object layer of the playfield.

---

## Function Signature

```cpp
PlayerObject* createTrajectoryPlayer() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | This method does not accept any arguments. It works against the internally retrieved `PlayLayer`. |

---

## Return Value

| Return Type       | Description |
|:-----------------:|:-----------:|
| `PlayerObject*`   | A pointer to the newly created (but initially invisible) `PlayerObject`, configured for trajectory previews. |

---

## Errors / Exceptions

This method does not throw C++ exceptions by itself, but callers should be aware of the following runtime failure cases:

| Condition                                             | Behavior                                                       |
|:----------------------------------------------------- |:-------------------------------------------------------------- |
| `PlayLayer` cannot be fetched via `utils::get<PlayLayer>()` | Returns `nullptr`, leading to undefined behavior when dereferenced. |
| `PlayerObject::create(...)` fails (e.g., out of memory)     | Returns `nullptr`; the subsequent calls on `player` will crash. |

> **Recommendation**: Always check the return values in your calling code if there is any risk that the layer or object creation might fail.

---

## Examples

### Example 1: Initializing in a Custom Layer’s `onEnter`

```cpp
class MyCustomLayer : public cocos2d::Layer {
public:
    void onEnter() override {
        Layer::onEnter();
        // Create a hidden trajectory player as soon as this layer is entered.
        PlayerObject* trajPlayer = this->createTrajectoryPlayer();
        if (!trajPlayer) {
            CCLOG("Error: Failed to create trajectory player!");
        }
    }
    
private:
    PlayerObject* createTrajectoryPlayer() const {
        // (Implementation as shown above)
    }
};
```

### Example 2: Toggling the Trajectory Preview in a UI Callback

```cpp
void SettingsMenu::toggleTrajectoryPreview(bool enabled) {
    PlayerObject* trajPlayer = createTrajectoryPlayer();
    if (trajPlayer) {
        trajPlayer->setVisible(enabled);
        CCLOG("Trajectory preview %s", enabled ? "enabled" : "disabled");
    }
}
```

---

## Notes & Implementation Details

- **Layer Retrieval**  
  Uses `utils::get<PlayLayer>()` to obtain the active playfield layer. Ensure that the play layer is already initialized before calling this function.
  
- **PlayerObject Creation**  
  The call to `PlayerObject::create(1, 1, pl, pl, true)` uses hard‑coded arguments:
  1. `1` (spawn type or variant)
  2. `1` (possibly player slot or configuration index)  
  3. `pl` (pointer to the active `PlayLayer`)
  4. `pl` (pointer to the record layer or replay data)
  5. `true` (flag for physics or built‑in handling)

- **Position & Visibility**  
  The new object is placed at `(0, 105)` and immediately hidden via `setVisible(false)`. You can override these defaults after creation if you wish to show or move it.

- **Unique Identifier**  
  Assigns the string ID `"show-trajectory-player"_spr` to the object. This ID can be used later for look‑ups or safe removal:
  ```cpp
  auto existing = pl->m_objectLayer->getChildByID("show-trajectory-player"_spr);
  ```

- **Ownership & Memory**  
  The line `// player->retain();` is commented out because the `addChild(...)` call will assume ownership via Cocos2d’s parent–child reference counting. If you store the pointer elsewhere, consider retaining it and releasing it when no longer needed.

---

*End of Documentation*

# destroyPlayer

```markdown
# `destroyPlayer`

Invalidate or remove a player from the current play layer, subject to an anti‑cheat and simulation‑state check.

---

## Overview

The `destroyPlayer` method overrides its base implementation in `PlayLayer` to add an additional guard: if the player’s simulation state is already marked “dead” and the triggering object is **not** the special anti‑cheat spike, the call is short‑circuited. Otherwise, it delegates to `PlayLayer::destroyPlayer` to perform the actual teardown and visual effects.

---

## Method Signature

```cpp
void destroyPlayer(PlayerObject* player, GameObject* gameObject) override;
```

---

## Parameters

| Name         | Type                     | Description                                                                                     |
|--------------|--------------------------|-------------------------------------------------------------------------------------------------|
| `player`     | `PlayerObject*`          | Pointer to the player instance to be destroyed or invalidated.                                  |
| `gameObject` | `GameObject*`            | Pointer to the game object that triggered the destroy call (e.g., an obstacle or anti‑cheat spike). |

---

## Return Value

This function returns `void`.

---

## Exceptions / Error Handling

- This method does **not** throw any C++ exceptions.
- **Undefined behavior** may occur if either `player` or `gameObject` is a null or dangling pointer. It is the caller’s responsibility to ensure valid, live references.
- No logging or error codes are produced if the call is skipped due to the simulation‑state check.

---

## Usage Examples

### Example 1: Normal obstacle collision

A standard obstacle takes out the player (only if not already dead):

```cpp
// Setup
PlayerObject* player     = level->getPlayer();
GameObject*   obstacle   = level->spawnObstacle("spikeTrap");

// Attempt to destroy the player by colliding with a regular spike
gamePlayLayer->destroyPlayer(player, obstacle);

// If the simulation already marked the player as dead, nothing happens.
// Otherwise, PlayLayer::destroyPlayer is invoked, handling visuals & cleanup.
```

### Example 2: Forced anti‑cheat elimination

An anti‑cheat spike always invokes the destruction, regardless of simulation state:

```cpp
// Setup
PlayerObject* player         = level->getPlayer();
GameObject*   anticheatSpike = gamePlayLayer->getAntiCheatSpike();

// Even if `s_simulation.isSimulationDead(player)` returns true,
// the special anti‑cheat spike bypasses the guard.
gamePlayLayer->destroyPlayer(player, anticheatSpike);
```

---

## Notes

- **Override behavior**: This method overrides `PlayLayer::destroyPlayer`. If the guard passes, the base class implementation is still responsible for effects, sound cues, score updates, and removing the player from the scene.
- **Anti‑cheat logic**: The `m_anticheatSpike` member is treated as a “force‑kill” object—useful for sanitizing corrupted or out‑of‑sync simulation states.
- **Simulation check**: `s_simulation.isSimulationDead(player)` is called to avoid double‑destroying an already dead player, reducing duplicate cleanup and potential crashes.
- **Thread safety**: Ensure all calls happen on the main (game‑loop) thread, as scene graph modifications are usually not thread‑safe.
- **Future considerations**: If additional custom death conditions arise (e.g., network‑driven respawns), extend or factor this guard logic into a helper to keep destruction logic consistent.

---
```

# drawForPlayer

```markdown
# `drawForPlayer`

## Overview
`drawForPlayer` renders the visualized hitboxes for a given `PlayerObject`. It draws two concentric rectangles representing the player’s full collision bounds and an inner scaled-down hitbox. The colors used for these rectangles are retrieved from the configuration system (`level.showhitboxes.player_color` for the outer bounds and `level.showhitboxes.player_color_inner` for the inner bounds), making this helper suitable for debugging or visualization purposes in gameplay editors or diagnostic overlays.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `player` | `PlayerObject*` | Pointer to the player whose hitboxes are being visualized. The function queries the player’s bounding rectangles via `getObjectRect` with default and scaled parameters to draw both the outer and inner hitboxes. |

## Returns
`void` — This function does not return a value; it performs rendering operations directly.

## Exceptions/Errors
- There are no explicit exceptions thrown by this function.
- Ensure that the `player` pointer is valid; dereferencing a null pointer will result in undefined behavior.
- The configuration lookups assume that the `gui::Color` values exist or fall back to defaults; however, if the configuration system itself is invalid, errors may occur upstream.

## Examples

### Example 1: Drawing hitboxes in a debug rendering pass
```cpp
void LevelEditorLayer::renderDebug()
{
    PlayerObject* player = getCurrentPlayer();
    if (player)
    {
        drawForPlayer(player);
    }
}
```
*This ensures the current player’s collision bounds are drawn every frame when debugging collision data in the level editor.*

### Example 2: Visualizing an NPC player’s hitboxes during a replay
```cpp
void ReplayVisualizer::renderFrame(FrameData const& frame)
{
    PlayerObject* replayPlayer = frame.getReplayPlayer();
    drawForPlayer(replayPlayer);
}
```
*Useful to overlay hitboxes during replay playback, making it easy to compare actual hitboxes versus expected behavior.*

## Notes
- The outer rectangle uses the full object bounds retrieved via `getObjectRect()`, while the inner rectangle is scaled down by `0.25f` on both axes (`getObjectRect(0.25f, 0.25f)`), visually distinguishing attack/defense zones.
- Both rectangles are drawn with their respective configured colors by calling `drawRectangleHitbox`.
- The function relies on the presence of a configuration system (`config::get`) that supplies `gui::Color` values for `"level.showhitboxes.player_color"` and `"level.showhitboxes.player_color_inner"`. If no configuration is provided, defaults (`{1.f, 0, 0, 1.f}` for outer and `{0, 1.f, 0, 1.f}` for inner) are used.
- Designed for debugging or visualization, so it should typically be enabled conditionally (e.g., only in debug builds or when a “show hitboxes” flag is active).
- `drawRectangleHitbox` is assumed to handle the actual rendering of rectangular outlines; no Z-ordering or batching details are handled here.

```

# drawRectangleHitbox

```markdown
# `drawRectangleHitbox`

## Overview
`drawRectangleHitbox` renders a rectangular hitbox outline using the provided colors. It is typically used for debugging collision areas or visualizing interactive zones by drawing the rectangle's border with specified colors and a translucent fill. The function computes the rectangle’s four corner points and sends them to a draw node to render the polygon.

## Parameters

| Name         | Type                         | Description |
|--------------|------------------------------|-------------|
| `rect`       | `const cocos2d::CCRect&`     | Axis-aligned rectangle defining the bounds of the hitbox. Its minimum and maximum x/y coordinates determine the four corners of the polygon to draw. |
| `color`      | `const gui::Color&`          | Fill color for the hitbox. The alpha component is overridden to `0` (transparent) in this implementation, but the RGB channels still determine the fill tint. |
| `borderColor`| `const gui::Color&`          | Border color used when rendering the rectangle outline. Alpha, RGB channels are respected for the final border stroke. |

## Returns
`void` — This function does not return a value. It solely performs drawing operations on the graphics context associated with the current draw node.

## Exceptions/Errors
- No explicit exceptions are thrown within this function.
- Ensure `getDrawNode()` returns a valid pointer; otherwise invoking `drawPolygon` may result in undefined behavior (e.g., crash). The caller is responsible for ensuring the drawing infrastructure is initialized.

## Examples

### Example 1: Debug collision boxes in a level editor
```cpp
cocos2d::CCRect playerHitbox(50, 50, 32, 48);
drawRectangleHitbox(playerHitbox, gui::Color{0, 0, 1, 128}, gui::Color{1, 0, 0, 255});
```
This draws the player's hitbox filled with a translucent blue color and a solid red border.

### Example 2: Visualizing touchable areas
```cpp
cocos2d::CCRect buttonBounds = button->getBoundingBox();
drawRectangleHitbox(buttonBounds, gui::Color{0, 1, 0, 64}, gui::Color{0, 0, 0, 200});
```
Used for debugging the tap area of a UI button, showing a light green translucent fill and charcoal border to differentiate interactive zones.

## Notes
- The function constructs the rectangle as a polygon of four vertices in the order bottom-left, top-left, top-right, bottom-right.
- The alpha component of `color` is explicitly forced to `0` before drawing, resulting in a transparent fill but allowing the RGB components to affect the polygon’s interior hue.
- The border width is fixed at `0.25f` units; adjust the draw node or method if a thicker outline is required.
- This method relies on a draw node provided by `getDrawNode()`. Ensure the draw node persists for the duration of the debug visualization and is cleared or managed as needed outside this function.
```

# flipGravity

# `flipGravity`

```cpp
void flipGravity(PlayerObject* player, bool shouldFlip, bool flipType);
```

---

## Overview

`flipGravity` attempts to invert the player’s gravity in the game world, but only when the game is _not_ running in simulation (replay/test) mode. It wraps and guards the base‐class implementation (`GJBaseGameLayer::flipGravity`) to ensure gravity flips only occur during normal gameplay, thereby avoiding interference with automated replays or simulation routines.

---

## Parameters

| Name        | Type            | Description                                                                                          |
|:------------|:----------------|:-----------------------------------------------------------------------------------------------------|
| `player`    | `PlayerObject*` | Pointer to the player whose gravity should be flipped. Must point to a valid `PlayerObject` instance. |
| `shouldFlip`| `bool`          | Flag indicating whether a gravity flip should actually be applied.                                   |
| `flipType`  | `bool`          | Secondary flag to specify the flip style or source (e.g., tap‐triggered vs. object‐triggered).       |

---

## Return Value

```cpp
void
```

This function does **not** return any value.

---

## Errors & Exceptions

- **Null Pointer**: If `player` is `nullptr`, the behavior is undefined (likely a crash).  
- **Simulation Mode**: If the global simulation manager reports that the game is simulating (`s_simulation.isSimulating() == true`), the method returns immediately without flipping gravity.  
- **No C++ Exceptions**: This function does not throw C++ exceptions.

---

## Examples

### Example 1: Flip gravity on player tap
```cpp
// In the input‐handler of your game layer:
void onPlayerTap(PlayerObject* player) {
    // The second argument 'true' indicates we want to flip gravity,
    // the third argument 'true' indicates a tap‐triggered flip style.
    flipGravity(player, true, true);
}
```

### Example 2: Flip gravity when hitting a special in-game trigger
```cpp
// Called when the player collides with a gravity-switcher object:
void onGravitySwitcherCollision(PlayerObject* player, GravitySwitcher* switcher) {
    // Only flip if the switcher is currently active.
    bool isActive = switcher->isActive();
    // Use 'false' for flipType to denote an object‐triggered flip.
    flipGravity(player, isActive, false);
}
```

### Example 3: Safeguarding a custom sequence
```cpp
// In a scripted event, ensure gravity flips only under certain game conditions.
void performCustomEvent(PlayerObject* player) {
    bool eventAllowed = (gameState == GameState::InGame && !player->isDead());
    // Prevent flips in simulation or outside real gameplay.
    flipGravity(player, eventAllowed, true);
}
```

---

## Notes

- **Simulation Guard**  
  The call to `s_simulation.isSimulating()` at the top of this function ensures that gravity remains unchanged during replay or automated test sessions. This is critical to preserve determinism in simulations.

- **Delegation to Base Class**  
  When not simulating, this method simply forwards all parameters to the base‐class implementation:
  ```cpp
  GJBaseGameLayer::flipGravity(player, shouldFlip, flipType);
  ```
  Any additional logic for handling the visuals, sound, or physics of the flip resides in `GJBaseGameLayer`.

- **Parameter Semantics**  
  - `shouldFlip`: You can use this flag to control whether the flip should occur (e.g., only flip on certain levels or under specific conditions).  
  - `flipType`: Different styles or triggers (such as tap vs. object) can be distinguished by this boolean. Consider refactoring to an enum if more styles are added in the future.

- **Thread Safety**  
  This function is not thread‐safe by itself. Ensure that `flipGravity` is invoked on the main game thread or properly synchronized if called from worker threads.

---

> **Author’s Note:**  
> This wrapper enhances the original `flipGravity` behavior by adding a simulation‐mode check. For more advanced control (e.g., queuing flips, blending gravity states), consider extending this method or overriding it in a subclass.

# getDrawNode

```markdown
# `getDrawNode`

## Overview
`getDrawNode` provides access to a singleton instance of a specialized `cocos2d::CCDrawNode` derivative (`TrajectoryDrawNode`). The method lazily instantiates the node the first time it is called, configures it for reuse, and returns the same instance on subsequent calls. This shared draw node can be used to render trajectory paths or other transient geometry without repeatedly allocating new draw node objects.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `cocos2d::CCDrawNode*`
- **Description:** A pointer to the singleton `TrajectoryDrawNode` instance. The returned draw node is initialized (via `init()`), retained to keep it alive for the lifetime of the application, and decorated with an identifier (`"show-trajectory-draw-node"_spr`). The `m_bUseArea` flag is explicitly disabled on creation, indicating it renders without considering an area fill.

## Exceptions/Errors
- The method itself does not throw exceptions.
- If the underlying `TrajectoryDrawNode::init()` fails during the first invocation, the creation will return `nullptr` and a subsequent call will retry the creation. No exceptions are raised, but callers should guard against receiving a `nullptr`.

## Examples

### Example 1: Drawing a trajectory line
```cpp
auto drawNode = getDrawNode();
if (drawNode) {
    drawNode->drawSegment(startPoint, endPoint, lineWidth, lineColor);
    this->addChild(drawNode);
}
```
This example retrieves the shared draw node, draws a line segment between two points, and adds it to the current scene graph for rendering.

### Example 2: Clearing and reusing the singleton
```cpp
auto drawNode = getDrawNode();
if (drawNode) {
    drawNode->clear();
    drawNode->drawDot(position, radius, color);
}
```
Here, the shared draw node is cleared before drawing a new dot, demonstrating how to reuse the singleton for different visual updates without reallocation.

## Notes
- The `TrajectoryDrawNode` is a nested helper class that overrides nothing but sets `m_bUseArea` to `false` once upon creation, ensuring it behaves in a stroke-only mode for trajectory rendering.
- `instance->retain()` ensures the draw node persists beyond the scope of the method and is not automatically released until the application shuts down (or manually released elsewhere).
- The identifier `"show-trajectory-draw-node"_spr` tags the node, which can help with debugging or lookup if the engine supports sprite identifiers.
- Because the instance is static and shared, this method is thread-unsafe and should be called from the main thread (or guarded) in environments where multiple threads might request the draw node.

# getId

```markdown
# `getId`

Retrieves the unique identifier for this command or object. In this implementation, it always returns the literal `"Show Trajectory"`.

---

## Overview

The `getId` method is a simple accessor that provides a constant, textual identifier for use in logging, command dispatching, user interfaces, or comparison logic. This implementation overrides a virtual base class method and is marked `[[nodiscard]]` to encourage callers to use the returned value.

---

## Declaration

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Type       | Description                                               |
|------------|-----------------------------------------------------------|
| `const char*` | A pointer to a static C‑string literal `"Show Trajectory"`. |

- The returned C‑string is null‑terminated.
- The pointer is valid for the entire program duration (string literal storage).

---

## Exceptions / Errors

This function is non‑throwing and does not perform any allocations or other operations that might fail. It will not generate exceptions or errors.

---

## Usage Examples

Below are two practical examples demonstrating how to call `getId()` in different contexts:

### Example 1: Simple Invocation and Logging

```cpp
#include <iostream>

// Suppose ShowTrajectoryCommand inherits from a base class that defines getId().
ShowTrajectoryCommand cmd;
const char* id = cmd.getId();
std::cout << "Command ID: " << id << std::endl;
// Output: Command ID: Show Trajectory
```

### Example 2: Command Routing / Comparison

```cpp
#include <string>
#include <unordered_map>

// A dispatcher that maps command IDs to handlers.
std::unordered_map<std::string, std::function<void()>> dispatcher;

// Somewhere in initialization
dispatcher["Show Trajectory"] = []() {
    // Handler logic for showing trajectory
    std::cout << "Executing trajectory display logic." << std::endl;
};

void routeCommand(const ICommand& command) {
    std::string key = command.getId();
    auto it = dispatcher.find(key);
    if (it != dispatcher.end()) {
        it->second();  // invoke the handler
    } else {
        std::cerr << "Unknown command: " << key << std::endl;
    }
}

// Usage
ShowTrajectoryCommand cmd;
routeCommand(cmd);
// Output: Executing trajectory display logic.
```

---

## Notes

- **`[[nodiscard]]` Attribute**  
  The `[[nodiscard]]` attribute warns if the caller ignores the return value. This is useful because `getId()` is intended to be used in command-dispatch or logging workflows.
  
- **String Literal Lifetime**  
  The returned pointer refers to a string literal. It is guaranteed by the C++ standard to remain valid for the entire lifetime of the program. No dynamic memory management is involved.
  
- **`override` Specifier**  
  This method overrides a virtual base‑class function. Ensure that the base class has a matching signature:
  ```cpp
  virtual const char* getId() const = 0;
  ```
  
- **Thread Safety**  
  Reading a string literal is inherently thread-safe. Multiple threads may call `getId()` concurrently without data races.

- **Immutability**  
  The returned C‑string should be treated as read‑only. Writing to it leads to undefined behavior.

---

*End of documentation for `getId`.*  
```

# handleButton

# `handleButton`

```cpp
void handleButton(bool down, bool player1);
```

---

## Overview

The `handleButton` method updates the internal button-pressed state for one of two players. It is typically used in a game or interactive application’s input handling pipeline to record whether a given player’s button is currently pressed (`down = true`) or released (`down = false`).

---

## Parameters

| Name      | Type  | Description                                                                                   |
|:----------|:------|:----------------------------------------------------------------------------------------------|
| `down`    | `bool`| `true` if the button is pressed; `false` if the button is released.                          |
| `player1` | `bool`| `true` to update Player 1’s button state; `false` to update Player 2’s button state.         |

---

## Returns

This function returns no value.

```cpp
// Return type
void
```

---

## Exceptions / Errors

This function does not throw any exceptions and assumes that the caller is responsible for synchronizing access if used in a multithreaded context. There are no error conditions or error codes.

---

## Examples

Below are two practical usage examples demonstrating how `handleButton` might be used in a game-input handling scenario.

### Example 1: Player 1 Press Event

```cpp
#include "GameInputHandler.h"

int main() {
    GameInputHandler inputHandler;

    // Simulate Player 1 pressing the action button
    bool isButtonDown    = true;
    bool isFirstPlayer   = true;

    inputHandler.handleButton(isButtonDown, isFirstPlayer);

    // Later in the game loop, you can query:
    if (inputHandler.isPlayer1ButtonPressed()) {
        // Trigger Player 1’s action (e.g., jump, shoot)
    }

    return 0;
}
```

### Example 2: Player 2 Release Event

```cpp
#include "GameInputHandler.h"

int main() {
    GameInputHandler inputHandler;

    // Simulate Player 2 releasing the action button
    bool isButtonDown    = false;
    bool isFirstPlayer   = false;

    inputHandler.handleButton(isButtonDown, isFirstPlayer);

    // Later in the game loop, you can query:
    if (!inputHandler.isPlayer2ButtonPressed()) {
        // Player 2’s button is released; perhaps stop continuous fire
    }

    return 0;
}
```

---

## Notes

- **Internal State**:  
  Internally, `handleButton` sets either `m_player1Pressed` or `m_player2Pressed` based on the value of `player1`.

- **Thread Safety**:  
  This method performs a simple assignment. If your application updates or reads these flags on multiple threads (e.g., an input thread vs. a render thread), ensure proper synchronization (mutexes or atomic flags) around calls to `handleButton` and any getters like `isPlayer1ButtonPressed()`.

- **Extensibility**:  
  - To support more than two players, consider refactoring to use an array or map keyed by player ID.  
  - To track more complex input (e.g., button repeat, duration), you could extend this method (or add overloads) to record timestamps or count press events.

- **Common Usage**:  
  Typically invoked from within a low-level input callback (e.g., SDL event loop, Win32 window message handler) and polled later in the game loop to drive gameplay logic.

---

*Documented by the Software Engineering Team.*

# handleButton

```markdown
# `handleButton`

---

## Overview

`handleButton` is a game‐layer input handler that processes button press and release events. It extends the base class `GJBaseGameLayer` behavior by forwarding a specific button event (button code `1`) to the global simulation object (`s_simulation`) before delegating all events back to the base class for standard game‑layer handling (e.g., UI navigation, menu interactions).

---

## Function Signature

```cpp
void handleButton(bool down, int button, bool isPlayer1);
```

---

## Parameters

| Name        | Type   | Description                                                                                         |
|:------------|:-------|:----------------------------------------------------------------------------------------------------|
| `down`      | `bool` | `true` if the button is pressed down; `false` if the button is released.                            |
| `button`    | `int`  | Numeric code identifying which button was pressed or released. Conventionally, `1` is the primary action button. |
| `isPlayer1` | `bool` | `true` if the event originates from Player 1; `false` if from Player 2 (or another secondary player). |

---

## Returns

**Type:** `void`  
This method does not return a value.

---

## Exceptions / Errors

This function is not expected to throw any C++ exceptions under normal operation. Input values are assumed to be valid (e.g., button codes in a supported range). If `s_simulation` or the base‐class handler encounters an internal error, it should handle or log it internally.

---

## Examples

### Example 1: Primary Action Button Press for Player 1

```cpp
// Simulate Player 1 pressing the primary action button (button code 1).
bool isPressed = true;
int primaryButtonCode = 1;
bool fromPlayer1 = true;

// This will forward the event to s_simulation, then to GJBaseGameLayer.
handleButton(isPressed, primaryButtonCode, fromPlayer1);
```

### Example 2: Secondary Button Release for Player 2

```cpp
// Simulate Player 2 releasing a secondary button (button code 5).
bool isReleased = false;
int secondaryButtonCode = 5;
bool fromPlayer1 = false;

// Since button != 1, s_simulation is not notified.
// Only the base class logic is executed.
handleButton(isReleased, secondaryButtonCode, fromPlayer1);
```

---

## Notes

1. **Button Code Mapping**  
   By convention in this codebase, `button == 1` represents the primary in‑game action (e.g., jump or shoot). If your game defines additional simulation buttons, extend the `if (button == 1)` check to include those codes or use a `switch` statement.

2. **Order of Invocation**  
   The call to `s_simulation.handleButton(down, isPlayer1)` precedes the base‐class call on purpose. This ensures the simulation state (physics, game logic) updates before any UI/menu logic in `GJBaseGameLayer::handleButton` potentially reacts to the same input.

3. **Global Simulation Object (`s_simulation`)**  
   - `s_simulation` is assumed to be a globally accessible instance of your simulation manager.  
   - It must provide a method `handleButton(bool down, bool isPlayer1)` that handles the simulation‑specific logic.

4. **Extensibility**  
   If you add new player inputs or multiplayer support beyond two players, consider:
   - Expanding the signature to accept a player ID instead of a `bool`.
   - Updating both the simulation handler and base class to route input appropriately.

5. **Thread Safety**  
   Ensure that `s_simulation.handleButton(...)` and the base‐class handler are invoked on the proper thread (typically the main game loop thread) to avoid race conditions in your game state.

---
```

# hide

# `hide`

## Overview
The `hide` method provides a simple way to disable rendering of the shared trajectory draw node managed by `getDrawNode`. It ensures that any previously rendered trajectory geometry is no longer visible by setting the associated draw node’s visibility flag to `false` without deallocating or altering its contents.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `void`
- **Description:** This method does not return a value. Its sole effect is to update the visibility state of the shared draw node.

## Exceptions/Errors
- This method does not throw exceptions.
- If `getDrawNode()` fails to produce a valid draw node (e.g., initialization fails and returns `nullptr`), no action is taken, so callers should ensure the draw node exists before relying on `hide` to affect visibility.

## Examples

### Example 1: Hiding the trajectory render while keeping it in memory
```cpp
auto drawNode = getDrawNode();
if (drawNode) {
    drawNode->drawSegment(startPoint, endPoint, lineWidth, lineColor);
    this->addChild(drawNode);
    // Later, when the trajectory should no longer be visible:
    hide();
}
```
This example draws a trajectory and subsequently calls `hide()` to stop rendering it, leaving the draw node ready for future reuse.

### Example 2: Temporarily disabling drawing during updates
```cpp
void updateTrajectory() {
    hide(); // Hide the current visual before recomputing
    auto drawNode = getDrawNode();
    if (drawNode) {
        drawNode->clear();
        drawNode->drawDot(newPosition, radius, color);
        // Visibility can be restored if needed by another method
    }
}
```
Here, `hide()` is used to immediately conceal the draw node while the trajectory is recomputed, preventing partial or stale visuals from appearing.

## Notes
- `hide()` operates on the singleton `TrajectoryDrawNode` returned by `getDrawNode()`, so repeated calls affect the shared instance globally.
- The method does not modify the draw node’s geometry or clear its contents; it only toggles the `visible` flag to `false`.
- Since the draw node is shared and lazily initialized, `hide()` may implicitly depend on the existence of a previously initialized node. Callers should ensure `getDrawNode()` succeeded before invoking `hide()` to avoid no-op situations.
- Visibility changes are lightweight and do not require reallocating or reconfiguring the node, making `hide()` suitable for frequently toggling renders.

# incrementJumps

```markdown
# `incrementJumps`

---

## Overview

`incrementJumps` is a member function that safely delegates to the base class jump‐counting logic (`PlayerObject::incrementJumps()`) **only when the engine is not in a simulation phase**. If the global simulation controller reports that a simulation is currently in progress, the call is suppressed and no jump count is incremented.

---

## Method Signature

```cpp
void incrementJumps();
```

---

## Parameters

This function takes **no parameters**.

---

## Returns

- **Type:** `void`  
- **Description:** Does not return a value. Either increments the jump counter (via the base class implementation) or exits early if a simulation is running.

---

## Exceptions / Errors

This function is not expected to throw any C++ exceptions. Any potential error conditions should be handled in the calling context or within the base class implementation (`PlayerObject::incrementJumps()`).

---

## Examples

### Example 1: Basic Usage in Game Logic

```cpp
// Suppose we have a player instance and the simulation is not active:
GameSimulation& sim = GameSimulation::getInstance();
sim.stop();  

PlayerObject player;
player.incrementJumps();  // Forwarded to PlayerObject::incrementJumps()
// Jump count is incremented because simulation is stopped.
```

### Example 2: No-Op During Simulation

```cpp
// While a physics or replay simulation is running, we avoid modifying the jump count:
GameSimulation& sim = GameSimulation::getInstance();
sim.start();  // Now isSimulating() == true

PlayerObject player;
player.incrementJumps();  
// No-op: simulation is active, so PlayerObject::incrementJumps() is NOT called.
```

---

## Notes

- **Simulation Guard**  
  The prefix check `if (s_simulation.isSimulating()) return;` ensures that jump counts remain unchanged during deterministic replay or physics simulations, preserving data consistency.
  
- **Inheritance**  
  This method overrides or shadows the base class (`PlayerObject`) implementation. It relies on `PlayerObject::incrementJumps()` to perform the actual jump count logic.
  
- **Thread Safety**  
  If `s_simulation.isSimulating()` can be queried from multiple threads, ensure that the simulation controller uses appropriate synchronization mechanisms.
  
- **Side Effects**  
  By design, this method has _no_ side effects when in simulation mode. All state changes occur only when `s_simulation.isSimulating() == false`.

---
```

# init

# `init`

## Overview
`init` prepares the supporting visualization infrastructure for the trajectory preview feature. It creates two hidden trajectory player objects, stores them for later use, and ensures the shared debugging draw node is inserted into the scene graph alongside the play layer’s existing debug drawing hierarchy. This setup allows other parts of the system to render trajectories using the shared draw node while leveraging the preconfigured off-screen players.

## Parameters
This method takes **no parameters**.

| Parameter | Type | Description |
|----------|------|-------------|
| — | — | The method does not accept any arguments; it operates on members of the owning class and globally accessible helpers. |

## Returns
| Return Type | Description |
|-------------|-------------|
| `void` | This method does not return a value. It performs initialization side effects only. |

## Exceptions / Errors
`init` itself does not throw C++ exceptions, but it relies on external facilities that may fail:

| Condition | Impact |
|-----------|--------|
| `utils::get<PlayLayer>()` returns `nullptr` | Dereferencing the null pointer leads to undefined behavior and likely crashes. Ensure the play layer exists before calling `init`. |
| `createTrajectoryPlayer()` fails | If the factory returns `nullptr` (e.g., due to allocation failure), subsequent usage of `m_player1`/`m_player2` will dereference null and crash. Consider guarding with null checks if the allocator might fail. |
| `getDrawNode()` returns `nullptr` | If the singleton draw node cannot be created (e.g., initialization failure), `addChild` will fail and the debug rendering cannot be registered. The caller should handle the possibility that the draw node is absent. |

## Examples

### Example 1: Initializing the Trajectory Helper in a Custom Layer
```cpp
class TrajectoryHelper : public cocos2d::CCNode {
public:
    void onEnter() override {
        CCNode::onEnter();
        init();
    }

private:
    void init() {
        PlayLayer* pl = utils::get<PlayLayer>();
        if (!pl) {
            CCLOG("PlayLayer missing, trajectory helper cannot initialize.");
            return;
        }

        m_player1 = createTrajectoryPlayer();
        m_player2 = createTrajectoryPlayer();

        if (auto drawNode = getDrawNode()) {
            pl->m_debugDrawNode->getParent()->addChild(drawNode);
            drawNode->setZOrder(pl->m_debugDrawNode->getZOrder());
        }
    }

    PlayerObject* m_player1 = nullptr;
    PlayerObject* m_player2 = nullptr;
};
```

### Example 2: Ensuring Drawing Infrastructure Before Rendering a Trajectory
```cpp
void TrajectoryRenderer::prepareForPreview() {
    init();  // ensures players and draw node exist
    if (m_player1 && m_player2 && getDrawNode()) {
        // safe to perform trajectory calculations and render preview
        drawTrajectoryPath();
    }
}
```

## Notes
- **Trajectory Players**  
  Both `m_player1` and `m_player2` are created via `createTrajectoryPlayer()`, which returns hidden player objects placed off-screen. These players allow the system to evaluate motion without interfering with the main player.

- **Debug Draw Integration**  
  The method attaches the shared `TrajectoryDrawNode` (retrieved by `getDrawNode()`) as a sibling of the play layer’s existing debug node. It sets the draw node's Z-order to match the debug node so that trajectory visuals align with other debug overlays.

- **Assumed Context**  
  `init` assumes it is called while a valid `PlayLayer` and its debug draw node already exist. Calling it too early (e.g., before the play layer is initialized) will cause null dereferences.

- **Memory Ownership**  
  The draw node is a singleton that is retained globally by `getDrawNode()`. The created trajectory players are owned through the usual Cocos2d-x parent–child hierarchy once added to a layer.

- **Threading Consideration**  
  This method should run on the main thread, where the scene graph and play layer are valid. Calling it from other threads risks race conditions with layer initialization.

By following `init`, you ensure that the trajectory preview subsystem has all of its runtime dependencies prepared in a consistent state.

# init

# `init()`

```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    auto toggle = tab->addToggle("player.showtrajectory")
                     ->setDescription()
                     ->handleKeybinds();

    config::setIfEmpty("player.showtrajectory.iterations", 300);

    toggle->addOptions([](auto options) {
        options->addInputInt("player.showtrajectory.iterations", 1, 1000);
    });

    config::addDelegate("player.showtrajectory", [] {
        auto value = config::get<bool>("player.showtrajectory", false);
        s_simulation.getDrawNode()->clear();
        s_simulation.getDrawNode()->setVisible(value);
    });
}
```

---

## Overview

The `init()` method sets up a **Show Trajectory** toggle in the **Player** tab of the in‐game GUI, binds it to a configuration flag, and hooks up a keyboard shortcut. It also exposes a numeric input for controlling the number of simulated trajectory iterations, and registers a callback (delegate) that shows or hides the trajectory drawing node in the global simulation instance (`s_simulation`) whenever the toggle’s value changes.

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                         |
|-------------|-------------------------------------|
| `void`      | No return value; sets up UI/config. |

---

## Exceptions / Error Conditions

Although this method returns `void`, the following runtime errors may occur:

| Condition                                                        | Exception / Behavior                                                               |
|------------------------------------------------------------------|------------------------------------------------------------------------------------|
| `gui::MenuTab::find("tab.player")` fails to locate the tab       | Depending on implementation, may return `nullptr` or throw an exception/assertion. |
| Invalid configuration key or type mismatch in `config::get`/`set` | May throw a `config::Exception` or trigger an assertion in debug builds.          |
| `s_simulation` not initialized or its draw node not available    | Dereferencing a null pointer or invalid object – leads to undefined behavior.      |

> **Tip:** Ensure that the GUI subsystem and the simulation singleton (`s_simulation`) are fully initialized before calling `init()`.

---

## Examples

### Example 1: Standard Module Initialization

```cpp
class PlayerDebugModule : public IModule {
public:
    PlayerDebugModule() { /* constructor logic */ }
    void init() override {
        // Registers the "Show Trajectory" toggle and associated config.
        IModule::init();  // if base implementation needed
        setupTrajectoryUI(); 
    }

private:
    void setupTrajectoryUI() {
        auto tab = gui::MenuTab::find("tab.player");
        if (!tab) {
            throw std::runtime_error("Player tab not found in GUI");
        }
        auto toggle = tab->addToggle("player.showtrajectory")
                         ->setDescription("Show the projectile trajectory")
                         ->handleKeybinds();
        
        config::setIfEmpty("player.showtrajectory.iterations", 300);

        toggle->addOptions([](auto options){
            options->addInputInt("player.showtrajectory.iterations", 1, 1000);
        });

        config::addDelegate("player.showtrajectory", []{
            bool enabled = config::get<bool>("player.showtrajectory", false);
            s_simulation.getDrawNode()->clear();
            s_simulation.getDrawNode()->setVisible(enabled);
        });
    }
};
```

### Example 2: Programmatic Toggle and Iteration Adjustment

Once `init()` has been called (for example, at application startup), the user can control the trajectory feature at runtime or via scripts:

```cpp
// Turn on trajectory drawing via console or script:
config::set("player.showtrajectory", true);

// Change the number of iterations to 500:
config::set("player.showtrajectory.iterations", 500);

// Toggle trajectory off:
config::set("player.showtrajectory", false);
```

---

## Notes

- **Order of Initialization**  
  Call `init()` **after** the GUI framework is initialized and **before** the main game loop starts rendering. Otherwise, the `MenuTab` lookup or draw‐node operations may fail.

- **Default Iterations**  
  The call to `config::setIfEmpty("player.showtrajectory.iterations", 300)` ensures that the iteration count defaults to **300** on first launch. Users can then adjust between **1** and **1000** via the GUI.

- **Keybind Handling**  
  The chained `.handleKeybinds()` instructs the GUI system to automatically bind the toggle to a user‐configurable hotkey (via the general keybind settings). No manual keybind registration is required.

- **Configuration Delegate Lifetime**  
  The lambda passed to `config::addDelegate` remains registered for the lifetime of the application (or until explicitly removed). It will be invoked whenever the `player.showtrajectory` boolean changes, ensuring the draw node is cleared and visibility is updated immediately.

- **Thread Safety**  
  Modifying GUI elements and configuration values is typically not thread‐safe; invoke `init()` and any `config::set` calls on the main/UI thread.

- **Extensibility**  
  You can extend the toggle’s options by adding more controls within the same `addOptions` lambda (e.g., color pickers, line‑width sliders) to customize trajectory rendering further.

# init

```markdown
# `init`

Initialize the play layer and its associated simulation subsystem for a given game level.

---

## Overview

The `init` method prepares the play layer to run a specific game level. It first delegates initialization to its base class (`PlayLayer`) and, upon successful base initialization, resets and initializes the global simulation manager (`s_simulation`). This ensures that both the rendering/logic layer and the underlying game‐state simulation are in a known, consistent state before gameplay (or replay) begins.

---

## Function Signature

```cpp
bool init(GJGameLevel* level, bool useReplay, bool dontCreateObjects);
```

---

## Parameters

| Name               | Type                | Description                                                                                   |
|--------------------|---------------------|-----------------------------------------------------------------------------------------------|
| `level`            | `GJGameLevel*`      | Pointer to the `GJGameLevel` instance to load. Must point to a valid, fully loaded level.   |
| `useReplay`        | `bool`              | If `true`, the play layer will operate in replay mode (input playback).                      |
| `dontCreateObjects`| `bool`              | If `true`, skip the creation of dynamic game objects (useful for previews or test harnesses).|

---

## Return Value

| Type    | Description                                                                                  |
|---------|----------------------------------------------------------------------------------------------|
| `bool`  | `true` if both the base initialization and the simulation initialization succeed;            |
|         | `false` if the base `PlayLayer::init(...)` call fails, in which case simulation is not started.|

---

## Errors & Exceptions

- This method does **not** throw C++ exceptions.
- If `level` is a null pointer or invalid, behavior is undefined (likely a crash).  
- If `PlayLayer::init(level, useReplay, dontCreateObjects)` returns `false`, this function will immediately return `false` without invoking simulation initialization.

---

## Usage Examples

### Example 1: Standard Initialization (Live Play)

```cpp
#include "PlayLayerSimulation.h"
#include "GJGameLevel.h"

int main() {
    // Load or acquire a valid level
    GJGameLevel* myLevel = GJGameLevelManager::get()->loadLevelById(42);
    if (!myLevel) {
        std::cerr << "Failed to load level 42\n";
        return -1;
    }

    // Create the simulation-enabled play layer
    PlayLayerSimulation* playLayer = PlayLayerSimulation::create();
    if (!playLayer->init(myLevel, /*useReplay=*/false, /*dontCreateObjects=*/false)) {
        std::cerr << "PlayLayer initialization failed!\n";
        return -1;
    }

    // Now safe to start the game loop...
    playLayer->start();
    return 0;
}
```

### Example 2: Replay Mode without Object Creation

```cpp
#include "PlayLayerSimulation.h"
#include "GJGameLevel.h"
#include "ReplayManager.h"

void playSavedReplay(const std::string& replayFile) {
    // Load level and recorded inputs
    GJGameLevel* level = GJGameLevelManager::get()->loadLevelByName("Nightmare Boss");
    ReplayData* replay = ReplayManager::get()->loadReplay(replayFile);

    PlayLayerSimulation* replayLayer = PlayLayerSimulation::create();
    if (!replayLayer->init(level, /*useReplay=*/true, /*dontCreateObjects=*/true)) {
        throw std::runtime_error("Failed to initialize replay layer");
    }

    // Feed replay inputs into the layer (pseudo-code)
    replayLayer->setReplayData(replay);
    replayLayer->start();
}
```

---

## Implementation Notes

1. **Base Initialization**  
   - Always calls `PlayLayer::init(level, useReplay, dontCreateObjects)`.  
   - If the base call fails, `init(...)` returns `false` immediately.

2. **Simulation Manager**  
   - `s_simulation` is assumed to be a global or singleton instance responsible for stepping through the game’s physics/state.  
   - Calling `s_simulation.init()` resets any prior state (positions, velocities, timers, etc.).

3. **Object Creation Flag**  
   - The `dontCreateObjects` flag allows bypassing of dynamic object instantiation.  
   - Useful for level previews, performance benchmarks, or running pure logic/replay without rendering overhead.

4. **Thread Safety**  
   - If your engine spawns worker threads for simulation or loading, ensure that `s_simulation.init()` is called on the main thread (or under proper synchronization).

5. **Subsequent Calls**  
   - Re‑calling `init(...)` on an already–initialized layer may reset simulation state unexpectedly.  
   - Best practice is to create a fresh instance per level or replay session.

---

## See Also

- `PlayLayer::init(GJGameLevel*, bool, bool)`
- `s_simulation` – Singleton/Game‐state simulation manager
- `GJGameLevelManager` – Level loading utilities
- `ReplayManager` – Handling of recorded gameplay sessions

---
```

# init

# `init` Method Documentation

---

## Overview

Initializes the level editor layer for a Geometry Dash custom editor context. This method wraps the base class initialization (`LevelEditorLayer::init`) and ensures that any running simulation is cleanly stopped before proceeding. It is typically called during the setup phase of a level‑editing scene or when re‑entering the editor to guarantee a fresh simulation state.

---

## Method Prototype

```cpp
bool init(GJGameLevel* level, bool unk);
```

---

## Parameters

| Name    | Type             | Description                                                                                  |
|:--------|:-----------------|:---------------------------------------------------------------------------------------------|
| `level` | `GJGameLevel*`   | Pointer to the game level object to be edited. Must point to a valid, loaded `GJGameLevel`. |
| `unk`   | `bool`           | A boolean flag passed through to the base class. Typically controls internal editor flags or modes. |

---

## Returns

**Type:** `bool`  
**Description:**  
- Returns `true` if the underlying `LevelEditorLayer` was successfully initialized with the given parameters.  
- Returns `false` if the base initialization fails (e.g., invalid level pointer or engine‑side failure).

---

## Exceptions / Errors

This method does not throw C++ exceptions by itself. However, initialization can fail under the following conditions:

- **Null or invalid `level` pointer**  
  The base class initialization (`LevelEditorLayer::init`) may perform null checks and return `false` if `level` is not valid.
- **Engine or resource errors**  
  Any resource‑loading error or internal engine failure inside `LevelEditorLayer::init` will cause a `false` return value.
- **No side‑effect on exceptions**  
  If your engine is configured to throw on certain failures (e.g., missing assets), those exceptions may propagate, but this method contains no explicit throw logic.

---

## Examples

### Example 1: Standard Editor Initialization

```cpp
#include "LevelEditorLayer.h"
#include "GJGameLevel.h"

// Somewhere in your scene setup code:
GJGameLevel* myLevel = GJGameLevel::loadFromFile("customLevel.gmd");
if (!myLevel) {
    // Handle level-loading error...
}

class MyCustomEditorLayer : public LevelEditorLayer {
public:
    static MyCustomEditorLayer* create(GJGameLevel* level) {
        MyCustomEditorLayer* ret = new MyCustomEditorLayer();
        if (ret && ret->init(level, false)) {
            ret->autorelease();
            return ret;
        }
        delete ret;
        return nullptr;
    }
};

// Create and add the editor layer to the scene
MyCustomEditorLayer* editor = MyCustomEditorLayer::create(myLevel);
if (editor) {
    this->addChild(editor);
} else {
    // Initialization failed
}
```

### Example 2: Re‑initialization After Simulation

```cpp
// Assume `currentEditor` is an existing LevelEditorLayer* in your scene:
if (currentEditor) {
    // Reset editor with the same level but with a different mode flag
    bool success = currentEditor->init(currentEditor->getLevel(), true);
    if (!success) {
        CCLOG("Editor re-initialization failed!");
    }
    // The global simulation will have been reset (s_simulation.quit()) regardless
}
```

---

## Notes

1. **Simulation Reset**  
   Internally, this method calls `s_simulation.quit()` unconditionally **after** the base init. This guarantees that any running physics or gameplay simulation is cleanly stopped whenever you (re)initialize the editor.

2. **Order of Operations**  
   - First, delegate to `LevelEditorLayer::init(level, unk)`.  
   - Then, call `s_simulation.quit()` to reset the simulation state.  
   - Finally, propagate the success/failure of the base initialization.

3. **Threading & Performance**  
   - Avoid calling `init` on a background thread since most rendering and resource-loading APIs in Geometry Dash’s engine are not thread‑safe.
   - Resetting the simulation can be a relatively quick operation, but ensure you do not call this every frame—only when you truly need to reinitialize the editor.

4. **Customization Hooks**  
   If you subclass `LevelEditorLayer`, consider overriding `onInit()` or a similarly provided hook (if available) rather than reimplementing `init` entirely. This helps keep your subclass in sync with future engine updates.

---

*End of `init` Method Documentation*

# isCheating

```markdown
# `isCheating`

---

## Overview

The `isCheating()` method reports whether the player’s “show trajectory” cheat/assist mode is currently enabled. Under the hood, it queries the global configuration system for the Boolean flag `player.showtrajectory`. This function is marked `override`, indicating it implements a virtual interface, and `[[nodiscard]]` to discourage discarding its return value.

---

## Signature

```cpp
[[nodiscard]] bool isCheating() const override;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns

| Type  | Description                                             |
|:-----:|:--------------------------------------------------------:|
| bool  | `true` if the “show trajectory” cheat flag is enabled; otherwise `false`. |

---

## Exceptions / Errors

- **Configuration Errors**  
  Depending on your configuration library’s policy, calling `config::get<"player.showtrajectory", bool>()` may throw if:
  - The key `"player.showtrajectory"` does not exist.
  - The stored value cannot be converted to `bool`.
  
  In many implementations, `config::get<>` either:
  - Returns a default value (e.g. `false`) when the key is missing.
  - Throws a `std::runtime_error`, `std::invalid_argument`, or a custom `ConfigException` on lookup/parse failure.

Be sure to consult your project’s config‑module documentation for exact exception types.

---

## Examples

Below are two common usage scenarios for `isCheating()`:

### Example 1: Basic Check in Game Loop

```cpp
#include "Game.h"
#include "Player.h"

void Game::updateFrame() {
    // Determine whether to render debug trajectory
    if (currentPlayer.isCheating()) {
        renderDebugTrajectory(currentPlayer);
    }
    // ... rest of the game update logic ...
}
```

### Example 2: Toggling UI Elements

```cpp
#include "UIManager.h"
#include "Player.h"
#include "Config.h"

void UIManager::refreshCheatMenu() {
    // Show or hide the trajectory-help toggle in the cheat menu
    bool cheatEnabled = currentPlayer.isCheating();

    if (cheatEnabled) {
        showWidget("TrajectoryPathSettings");
    } else {
        hideWidget("TrajectoryPathSettings");
    }
}

// Somewhere in settings UI:
void onToggleTrajectoryCheat(bool enabled) {
    config::set<"player.showtrajectory">(enabled);
    uiManager.refreshCheatMenu();
}
```

---

## Notes

- **Compile-Time Key**:  
  The key name `"player.showtrajectory"` is passed as a non‑type template parameter to `config::get<>`. This allows for:
  - Compile‑time validation of known keys (if your config system supports it).
  - Zero‑overhead string lookup at runtime, depending on implementation.

- **Virtual Override**:  
  Since the method is marked `override`, it must exist in a base class (e.g., `IPlayer`, `CheatDetector`, etc.). Ensure your class hierarchy and virtual dispatch remain consistent if you rename or refactor this method.

- **`[[nodiscard]]` Attribute**:  
  This attribute encourages callers to handle the return value. Ignoring the result could lead to unintentional lack of cheat detection.

- **Thread Safety**:  
  If your `config` system is mutable at runtime from multiple threads, ensure appropriate synchronization when reading (`get`) or writing (`set`) configuration flags.

---

*Document created by [Your Name], Expert Software Engineer*  
*Last updated: YYYY‑MM‑DD*
```

# isSimulating

# `isSimulating() const`

---

## Overview

The `isSimulating` method provides a simple, read‑only check of whether the simulation subsystem (or engine) is currently running. It queries an internal flag (`m_simulating`) and returns `true` if the simulation is active, or `false` otherwise.

---

## Signature

```cpp
bool isSimulating() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Return Value

| Type | Description                                      |
|:----:|:-------------------------------------------------|
| bool | `true` if the simulation is currently running;   |
|      | `false` otherwise.                               |

---

## Exceptions / Errors

This method is guaranteed not to throw any exceptions. It performs a simple return of an internal boolean member and has no failure modes.

---

## Examples

### Example 1: Polling in a Main Loop

```cpp
#include "SimulationEngine.h"

int main() {
    SimulationEngine engine;
    engine.start();  // begin simulation

    // Poll the simulation status in the main loop
    while (engine.isRunning()) {
        if (engine.isSimulating()) {
            // Advance the simulation by one tick/frame
            engine.stepSimulation();
        } else {
            // Perform background tasks or sleep
            std::this_thread::sleep_for(std::chrono::milliseconds(10));
        }
    }

    return 0;
}
```

### Example 2: Enabling/Disabling UI Controls

```cpp
#include "SimulationController.h"
#include <iostream>

void onSimulationButtonPressed(SimulationController& controller) {
    if (controller.isSimulating()) {
        controller.stopSimulation();
        std::cout << "Simulation stopped.\n";
    } else {
        controller.startSimulation();
        std::cout << "Simulation started.\n";
    }
}

int main() {
    SimulationController controller;
    // Initially, the simulation is not running
    std::cout << "Simulating? " 
              << (controller.isSimulating() ? "Yes" : "No") 
              << std::endl;

    // Toggle simulation via button press
    onSimulationButtonPressed(controller);
    onSimulationButtonPressed(controller);

    return 0;
}
```

---

## Notes

- **Implementation simplicity**  
  This method is typically implemented inline and simply returns the private member variable `m_simulating`.  

- **Thread safety**  
  - Reading a `bool` is generally atomic on most platforms, but if your application may start/stop the simulation from multiple threads, consider protecting `m_simulating` with a mutex or using `std::atomic<bool>`.  
  - No internal locks are taken by this getter; external synchronization is the caller's responsibility if concurrent access is possible.

- **Performance**  
  As a trivial inline accessor, `isSimulating()` has negligible overhead and is suitable for high-frequency polling (e.g., inside a render or update loop).

---

*End of `isSimulating()` documentation.*

# isSimulationDead

# `isSimulationDead`

> Marks the simulation as “dead” for a given player if the simulation is currently running and the player matches one of the two simulating players.

---

## Overview

The `isSimulationDead` method checks whether a simulation is in progress and whether the provided `PlayerObject` pointer corresponds to one of the two players currently involved in the simulation. If both conditions are met, it marks the simulation as dead and returns `true`. Otherwise, it leaves the simulation state unchanged and returns `false`.

---

## Signature

```cpp
bool isSimulationDead(PlayerObject* player);
```

---

## Parameters

| Parameter | Type              | Description                                                                             |
| --------- | ----------------- | --------------------------------------------------------------------------------------- |
| `player`  | `PlayerObject*`   | Pointer to the player to check against the two active simulation players (`m_player1` and `m_player2`). |

---

## Returns

- **`true`**:  
  The simulation was running (`m_simulating == true`) _and_ the provided `player` matches either `m_player1` or `m_player2`. In this case, the internal flag `m_simulationDead` is set to `true`.
- **`false`**:  
  Either the simulation is not running, or the provided `player` does not match any of the two simulating players. No state is modified.

---

## Exceptions / Errors

This function does **not** throw exceptions.  
- Passing a `nullptr` or an unrelated `PlayerObject*` simply yields `false` without side effects.
- There is no explicit null-check other than the pointer comparison; ensure your application logic does not rely on this method for null-pointer validation.

---

## Examples

### Example 1 – Simulation in Progress, Player Matches

```cpp
// Assume SimulationManager is a class that owns the isSimulationDead method
SimulationManager simMgr;

// Create two players and start a simulation
PlayerObject playerA("Alice");
PlayerObject playerB("Bob");
simMgr.startSimulation(&playerA, &playerB);  // internally sets m_simulating = true

// Check simulation death for playerA
bool diedA = simMgr.isSimulationDead(&playerA);
// diedA == true
// simMgr.isSimulationDead(&playerA) again would also return true
// simMgr.m_simulationDead is now true
```

### Example 2 – Simulation in Progress, Player Does Not Match

```cpp
// Continuing from the previous state, we have a third player
PlayerObject playerC("Charlie");

// playerC is not part of the simulation (m_player1 or m_player2)
bool diedC = simMgr.isSimulationDead(&playerC);
// diedC == false
// simMgr.m_simulationDead remains true from the first call, but no new change occurs here
```

### Example 3 – Simulation Not Started

```cpp
SimulationManager simMgr2;

// No call to startSimulation(), so m_simulating == false
PlayerObject playerX("Xavier");
bool diedX = simMgr2.isSimulationDead(&playerX);
// diedX == false
// simMgr2.m_simulationDead remains false
```

---

## Notes

- **Stateful Side Effect**:  
  Calling this method may modify the internal member variable `m_simulationDead`. Once set, any subsequent calls (even with the same player) will keep `m_simulationDead` at `true`.

- **Thread Safety**:  
  This implementation is **not** thread-safe. If your application is multi-threaded, guard calls to `isSimulationDead` (and related simulation-state methods) with the appropriate synchronization primitives.

- **Usage Contract**:  
  - `startSimulation(...)` (or equivalent) **must** be called before `isSimulationDead` in order to set `m_simulating` to `true`.  
  - `stopSimulation()` (or equivalent) should reset `m_simulating` and `m_simulationDead` when you intend to reuse the same `SimulationManager` instance.

- **No Additional Validation**:  
  The function assumes that `player` pointers and the internal `m_player1`/`m_player2` pointers remain valid for the lifetime of the simulation. Passing dangling or deleted pointers will lead to undefined behavior.

---

*Document generated for the `isSimulationDead` method (C++).*


# iterateForPlayer

# `iterateForPlayer`

## Overview
`iterateForPlayer` simulates a sequence of physics updates for a specific `PlayerObject` to visualize its projected trajectory. It temporarily hides the player, resets collision logging, performs a configurable number of update steps while optionally toggling the jump input once, and draws a colored trail showing the path traveled. Once the simulation loop completes or ends early due to a simulated death, the method delegates to `drawForPlayer` to render the player’s collision outlines.

This helper is ideal for debugging movement, tuning jump behavior, or previewing how a player will move in the immediate future without affecting the live game state.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `player` | `PlayerObject*` | Pointer to the player whose trajectory is being simulated. The object is temporarily hidden and stepped through multiple frames without altering persistent gameplay state. The pointer must remain valid for the duration of the method. |
| `down` | `bool` | When `true`, the method simulates pressing (or holding) the jump button once at the first opportunity; when `false`, it simulates releasing the jump button. This allows inspecting both press and release trajectories. |
| `isPlayer2` | `bool` | Indicates whether the simulation targets player two. This determines which internal jump-press flag is inspected (`m_player1Pressed` vs. `m_player2Pressed`) so that the toggle only happens if the respective player is not already in the desired button state. |

## Returns
`void` — This function does not return a value and instead performs rendering side effects using the shared draw node and `drawForPlayer`.

## Exceptions/Errors
- No explicit exceptions are thrown within this method.
- Dereferencing a null `player` pointer or accessing invalid game state may cause undefined behavior; ensure `player` remains valid.
- `config::get<int>("player.showtrajectory.iterations", 300)` assumes the configuration system is functional; if it is not available or misconfigured, the fallback value `300` is used.

## Examples

### Example 1: Visualize jump arcs when the player presses jump
```cpp
PlayerObject* player = getActivePlayer();
if (player) {
    iterateForPlayer(player, true, player->isPlayerTwo());
}
```
*Use this during level design or debugging to render the future trajectory when jump is pressed once.*

### Example 2: Preview the trajectory when releasing jump (e.g., button tap)
```cpp
PlayerObject* player = getActivePlayer();
bool isPlayerTwo = player->getPlayerId() == 2;
iterateForPlayer(player, false, isPlayerTwo);
```
*This helps inspect how a quick jump release will alter the trajectory, useful for tuning short hops.*

## Notes
- The method begins by hiding the player (`setVisible(false)`) to avoid drawing the actual sprite while the simulated trajectory is rendered.
- `resetCollisionLog(player)` clears previous collision data, and `pl->checkCollisions(player, m_frameDt, false)` simulates collisions for each iteration. If `m_simulationDead` becomes `true`, the loop exits early to reflect that the simulation reached a death state.
- `iterationActionDone` ensures that the jump button press or release happens only once, at the first iteration where the simulated player is not already in the target button state for their player index.
- After each update, it draws a line segment from the player’s previous position to their new position on the shared draw node returned by `getDrawNode()`. The line color differs based on the `down` flag (`greenish` for press, `reddish` for release) for easy visual distinction.
- Once all iterations complete, `drawForPlayer(player)` renders the player’s collision bounds, allowing the trajectory to be seen in context with hitboxes.
- The number of iterations is configurable (`"player.showtrajectory.iterations"`, default `300`), so users can increase resolution when fine-tuning movement or reduce iterations when performance is critical.
- Since this method manipulates shared state (`m_player1Pressed`, `m_player2Pressed`, `m_simulationDead`), it should be invoked from the main update loop or another context that already owns the `GameLayer`/`PlayLayer` update lock.

# onModify

# `onModify`

> **Static Method** · Part of the PlayLayer hooking module

---

## Overview

The `onModify` static method centralizes the logic for toggling two core player‐related hook callbacks—`destroyPlayer` and `playEndAnimationToPos`—on the `PlayLayer` object. It leverages the `HOOKS_TOGGLE` macro to enable or disable these hooks at runtime, based on the boolean setting keyed by `"player.showtrajectory"`. This provides a concise way to control whether the player’s end‐of‐run trajectory (and related cleanup animation) is shown in the game.

---

## Declaration

```cpp
static void onModify(auto& self);
```

---

## Parameters

| Name | Type           | Description                                                                                                                                   |
|:-----|:---------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| `self` | `auto&` (template) | A reference to the host object (typically a `PlayLayer` or wrapper thereof) that manages or dispatches hook registrations. Used internally by `HOOKS_TOGGLE` to install or remove the hooks on that instance. |

---

## Returns

```cpp
void
```

This method does not return a value. It purely installs or uninstalls hooks based on the current state of the `"player.showtrajectory"` setting.

---

## Exceptions / Errors

`onModify` itself does not throw C++ exceptions. However, runtime errors may occur if:

- The `HOOKS_TOGGLE` macro fails to resolve the target functions (`destroyPlayer` or `playEndAnimationToPos`) on the `PlayLayer` class.
- `self` is not a valid `PlayLayer` (or wrapper) object, leading to undefined behavior when attempting to hook methods.
- The game’s binary/addresses change between builds, causing hook installation to fail silently or crash.

Always ensure that:

1. The hook symbols (`destroyPlayer`, `playEndAnimationToPos`) match the actual game binary’s symbols or vtable offsets.
2. `self` points to a fully initialized layer object before calling `onModify`.

---

## Examples

### Example 1: Registering Hooks During Plugin Initialization

```cpp
#include "PlayLayerHooks.h"

// Called when the plugin is first injected into the game
void installPluginHooks() {
    // Assume `layer` is a valid PlayLayer instance or wrapper
    auto& layer = getPlayLayerInstance();
    
    // Initialize or update hooks based on the "player.showtrajectory" setting
    PlayLayerHooks::onModify(layer);
}
```

### Example 2: Toggling Hooks In-Game via a Console Command

```cpp
#include "PlayLayerHooks.h"

// Console command to toggle the trajectory display
void cmd_toggleTrajectory(const std::vector<std::string>& args) {
    bool enabled = !getSetting<bool>("player.showtrajectory");
    setSetting("player.showtrajectory", enabled);

    // Reapply hooks so that the change takes effect immediately
    auto& layer = getPlayLayerInstance();
    PlayLayerHooks::onModify(layer);

    std::cout << "Player trajectory is now " 
              << (enabled ? "enabled." : "disabled.") 
              << std::endl;
}
```

---

## Notes

- **Macro Behavior**  
  The `HOOKS_TOGGLE` macro typically expands to:
  ```cpp
  if (getSetting<bool>("player.showtrajectory")) {
      install_hook(self, PlayLayer, destroyPlayer);
      install_hook(self, PlayLayer, playEndAnimationToPos);
  } else {
      remove_hook(self, PlayLayer, destroyPlayer);
      remove_hook(self, PlayLayer, playEndAnimationToPos);
  }
  ```
  This pattern ensures that hooks are only active when the `player.showtrajectory` flag is set.

- **Performance**  
  Hook installation and removal are generally lightweight operations but should not be called every frame. Invoke `onModify` only when your settings change (e.g., on menu toggle or plugin init).

- **Threading**  
  Ensure you call `onModify` on the main game thread (or the same thread that renders/manages `PlayLayer`) to avoid race conditions in hook registration.

- **Symbol Resolution**  
  If the game updates and method signatures or vtable orders shift, you may need to update the hook definitions for `destroyPlayer` or `playEndAnimationToPos` accordingly.

---

*Document generated on:* YYYY‑MM‑DD  
*Maintainer:* Game Modding Team / Hook Utilities Module

# onQuit

# `onQuit`

> **Defined in:** `PlayLayer` subclass (C++)  
> **Signature:**  
> ```cpp
> void onQuit();
> ```

---

## Overview

The `onQuit` method is a lifecycle callback invoked when the play layer (or game screen) is being closed or exited. Its primary responsibilities are:

1. **Delegation to Base Class:** It calls the base class’s `PlayLayer::onQuit()` to perform any standard cleanup or teardown logic provided by the framework.
2. **Simulation Shutdown:** It triggers the global or static simulation manager (`s_simulation`) to gracefully terminate all ongoing simulations via `s_simulation.quit()`.

This ensures that both UI/game-layer resources and the underlying simulation engine are cleanly shut down.

---

## Parameters

This function does **not** accept any parameters.

| Name | Type | Description |
| :--- | :--- | :---------- |
| —    | —    | This function takes no arguments. |

---

## Returns

| Type | Description |
| :--- | :---------- |
| `void` | This function does not return a value. |

---

## Exceptions / Error Handling

- **No explicit exceptions thrown** by this function itself.
- Potential error conditions may arise from:
  - **Base-class cleanup** (`PlayLayer::onQuit()`) if it throws internally.
  - **Simulation shutdown** (`s_simulation.quit()`) if the simulation manager encounters an error during teardown.

It is recommended to ensure that both the base-layer quit logic and the simulation quit logic are exception-safe. If your framework uses exceptions, consider wrapping calls in a `try/catch` block:

```cpp
void onQuit() {
    try {
        PlayLayer::onQuit();
        s_simulation.quit();
    }
    catch (const std::exception& e) {
        LOG_ERROR("Error during quit: %s", e.what());
    }
}
```

---

## Examples

### 1. Basic Override in a Custom Layer

```cpp
#include "PlayLayer.h"
#include "SimulationManager.h"

class MyCustomLayer : public PlayLayer {
public:
    // Override the onQuit to add custom cleanup logic
    void onQuit() override {
        // Perform custom layer-specific cleanup
        releaseAudioResources();
        releaseTextureCaches();

        // Call the framework default cleanup
        PlayLayer::onQuit();

        // Finally, shut down the simulation
        s_simulation.quit();
    }

private:
    void releaseAudioResources() {
        // Implementation omitted
    }
    void releaseTextureCaches() {
        // Implementation omitted
    }
};
```

### 2. Connecting `onQuit()` to a UI “Quit” Button

```cpp
// Somewhere in your UI initialization code
auto quitButton = ui::Button::create("Quit");
quitButton->addClickEventListener([this](Ref* sender){
    // Calling onQuit() will cascade through base and simulation cleanup
    this->onQuit();
});

// Add the button to the scene
this->addChild(quitButton);
```

---

## Notes

- **Order of Operations:**  
  Always call `PlayLayer::onQuit()` *before* `s_simulation.quit()`.  
  This ensures that any UI- or resource-related cleanup does not rely on an already-terminated simulation subsystem.

- **Visibility / Accessibility:**  
  Depending on your class hierarchy, `onQuit()` may be `protected` or `public`.  
  Adjust your override visibility accordingly.

- **Thread Safety:**  
  If the simulation manager runs on its own thread pool or worker threads, ensure that `s_simulation.quit()` safely synchronizes and joins those threads before allowing application exit.

- **Idempotence:**  
  It is good practice to make `onQuit()` idempotent, i.e., safe to call multiple times without causing double-teardown or resource corruption.

- **Integration with Game Loop:**  
  If your engine uses a main-loop, `s_simulation.quit()` typically triggers a flag that breaks the simulation loop on the next iteration rather than immediately halting it. Document and handle this behavior so that the user experience remains smooth.

---

*End of documentation*

# playEndAnimationToPos

# `playEndAnimationToPos`

> **Header:** `void playEndAnimationToPos(cocos2d::CCPoint p0);`

---

## Overview

`playEndAnimationToPos` is a convenience wrapper that triggers the end animation of a play sequence at a specified position on the screen. Before dispatching the animation call to its base implementation (`PlayLayer::playEndAnimationToPos`), it checks if the global simulation is currently running. If the simulation is active, the method returns immediately without playing the animation.

---

## Function Signature

```cpp
void playEndAnimationToPos(cocos2d::CCPoint p0);
```

---

## Parameters

| Parameter | Type                         | Description                                                                 |
|:---------:|:-----------------------------|:----------------------------------------------------------------------------|
| `p0`      | `cocos2d::CCPoint`           | The target position (x, y) in world/screen coordinates where the end animation should be played. |

---

## Returns

| Return Type | Description                         |
|:-----------:|:------------------------------------|
| `void`      | No value is returned.               |

---

## Exceptions / Errors

This function is designed to be safe and does **not** throw any C++ exceptions. The early return handles the “simulation is active” case gracefully:

- **When `s_simulation.isSimulating() == true`:**  
  The call is ignored and no animation is played.
- **When `s_simulation.isSimulating() == false`:**  
  Delegates to `PlayLayer::playEndAnimationToPos`, which should internally handle any edge cases (e.g., invalid coordinates).

---

## Notes

- **Simulation Guard**  
  The check against `s_simulation.isSimulating()` ensures that no end-animation is triggered mid-simulation, preventing potential visual glitches or logic conflicts.
- **Delegation**  
  All actual animation logic lives in the base class (`PlayLayer`). This override only adds a guard clause.
- **Thread Safety**  
  Ensure that calls to this function (and to `s_simulation.isSimulating()`) are made on the main/game thread to avoid race conditions.
- **Coordinate Space**  
  The provided `CCPoint` is assumed to be in the same coordinate space expected by `PlayLayer`. Convert to world or UI coordinates beforehand if necessary.

---

## Examples

### 1. Playing an end animation at the location of a tapped sprite

```cpp
#include "PlayLayer.h"
#include "SimulationManager.h"

// Assume this callback gets triggered on a touch event
bool YourPlayLayer::ccTouchEnded(cocos2d::CCTouch* touch, cocos2d::CCEvent* event) {
    // Convert touch location to node space
    cocos2d::CCPoint locationInNode = this->convertToNodeSpace(touch->getLocation());
    
    // Trigger end animation at the tapped position
    playEndAnimationToPos(locationInNode);
    return true;
}
```

### 2. Centering the end animation on the screen after gameplay ends

```cpp
#include "PlayLayer.h"
#include "SimulationManager.h"

void GameController::onGameplayEnded() {
    // Determine screen center
    cocos2d::CCSize winSize = cocos2d::CCDirector::sharedDirector()->getWinSize();
    cocos2d::CCPoint centerPos(winSize.width * 0.5f, winSize.height * 0.5f);

    // Play the end animation at the screen center
    playEndAnimationToPos(centerPos);
}
```

---

## See Also

- **`PlayLayer::playEndAnimationToPos(cocos2d::CCPoint)`** – Base-class implementation that actually performs the animation.
- **`SimulationManager::isSimulating()`** – Controls whether the game simulation is active.

---

*Document generated on* … (today’s date) *by the Software Documentation Generator*

# playShineEffect

# `playShineEffect`

---
```cpp
/// Override of GameObject::playShineEffect() that suppresses the visual
/// shine/highlight effect when the game simulation is running.
void playShineEffect() {
    if (s_simulation.isSimulating()) 
        return;

    GameObject::playShineEffect();
}
```

## Overview
`playShineEffect` triggers the standard “shine” or highlight visual effect on this game object, **unless** the global simulation is currently active. This safeguard prevents the shine effect from firing during simulation runs (e.g., automated tests, replay playback, or headless physics simulations), avoiding unwanted side‑effects or performance hits.

---

## Parameters
This method takes **no** parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| —    | —    | —            |

---

## Returns
| Return Type | Description |
|:------------|:------------|
| `void`      | No value is returned. If the simulation is active, the method simply returns without side‑effects. Otherwise, it invokes the base class’s shine effect. |

---

## Exceptions / Errors
This method does **not** throw any exceptions. It performs a simple early‑exit check; no error conditions or error codes are produced.

---

## Examples

### Example 1: Basic Usage
```cpp
// Assume 'MyGameObject' derives from GameObject and inherits this override.
MyGameObject chest;

// Normally (when not simulating), this will flash or highlight 'chest'.
chest.playShineEffect();
```

### Example 2: Guarded in a Simulation Loop
```cpp
// Somewhere in your simulation framework:
while (s_simulation.isRunning()) {
    // Advance simulation...
    s_simulation.step();

    // This call will be a no-op while simulating,
    // preventing any shine effects from launching mid‑simulation.
    myGameObject.playShineEffect();
}

// Later, when simulation has ended:
if (!s_simulation.isSimulating()) {
    // Now the shine effect will actually be rendered.
    myGameObject.playShineEffect();
}
```

---

## Notes

- **Early-exit for performance & determinism.**  
  By checking `s_simulation.isSimulating()` at the top, we avoid invoking expensive rendering or animation code during simulation runs, which may be purely headless or require frame‑by‑frame determinism.

- **Delegation to base class.**  
  The actual visual effect logic resides in `GameObject::playShineEffect()`. This override merely gates that logic on the simulation state.

- **Global simulation state.**  
  `s_simulation` is assumed to be a globally accessible manager object (or singleton) that tracks whether the game is in “simulation” mode. Ensure it is initialized before any calls to `playShineEffect()`.

- **Thread safety.**  
  If your simulation framework is multithreaded, ensure that `s_simulation.isSimulating()` is safe to call from game‑object threads or guard it with the appropriate synchronization primitives.

---

*End of documentation.*

# playSpiderDashEffect

# `playSpiderDashEffect`

## Overview

The `playSpiderDashEffect` function triggers a visual “spider dash” effect in the game world, drawing an animation from one point to another. It serves as a thin wrapper around `PlayerObject::playSpiderDashEffect`, adding a guard clause to suppress the effect when the game is running in a simulation or automated test mode.

---

## Syntax

```cpp
void playSpiderDashEffect(cocos2d::CCPoint from, cocos2d::CCPoint to);
```

---

## Parameters

| Name  | Type                | Description                                                      |
|:-----:|:-------------------:|:-----------------------------------------------------------------|
| `from` | `cocos2d::CCPoint` | The starting position of the dash effect (in world or scene coordinates). |
| `to`   | `cocos2d::CCPoint` | The ending position of the dash effect (in world or scene coordinates).   |

---

## Returns

- **Type:** `void`  
- **Description:** This function does not return any value. It either triggers the dash effect or returns early if the simulation guard is active.

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If `s_simulation.isSimulating()` evaluates to `true`, the function will **silently** return without invoking the dash effect.

---

## Examples

### Example 1: Simple Spider Dash

```cpp
#include "GameEffects.h"
#include "cocos2d.h"

void playerDidDash(const cocos2d::CCPoint& startPos, const cocos2d::CCPoint& endPos) {
    // Play a spider dash effect from the player's old position to the new one.
    playSpiderDashEffect(startPos, endPos);
}
```

### Example 2: Using CCPointMake for Convenience

```cpp
#include "GameEffects.h"
#include "cocos2d.h"

void triggerEnvironmentalDashEffect() {
    // Define two points using CCPointMake helper
    cocos2d::CCPoint origin    = cocos2d::CCPointMake(50.0f, 120.0f);
    cocos2d::CCPoint destination = cocos2d::CCPointMake(300.0f, 200.0f);

    // This will not run if we are in simulation mode.
    playSpiderDashEffect(origin, destination);
}
```

---

## Notes

- **Simulation Guard:**  
  The very first line checks `s_simulation.isSimulating()`. When the game engine is in a simulation or automated testing phase, visual effects are often suppressed for performance and determinism. This guard ensures that no dash effect is played under those circumstances.

- **Delegation:**  
  Internally, once past the simulation guard, this function simply delegates to:
  ```cpp
  PlayerObject::playSpiderDashEffect(from, to);
  ```
  Ensure that `PlayerObject::playSpiderDashEffect` is correctly implemented and visible in your build.

- **Coordinate Spaces:**  
  `cocos2d::CCPoint` is used throughout Cocos2d-x to represent 2D points. Make sure you are passing points in the same coordinate space (world vs. local) that `PlayerObject::playSpiderDashEffect` expects.

- **Threading / Concurrency:**  
  This function is **not** thread-safe by itself. Always invoke it from the main/update thread where your rendering and game logic run.

---

## See Also

- `PlayerObject::playSpiderDashEffect(cocos2d::CCPoint from, cocos2d::CCPoint to)`
- `s_simulation.isSimulating()`
- Cocos2d-x `CCPoint` documentation: https://docs.cocos2d-x.org/README.html#ccpoint


# playerTouchedRing

```markdown
# `playerTouchedRing`

---

## Overview

`playerTouchedRing` is a collision‐handler method invoked when the player character intersects (or “touches”) a ring object in the game world. Its primary responsibility is to forward the collision event to the base game‐layer logic **only** if the engine is not currently running in a simulation mode. This prevents side effects (like scoring, sound effects, or particle spawning) from occurring during physics/AI simulations or replay testing.

---

## Declaration

```cpp
void playerTouchedRing(PlayerObject* player, RingObject* ring);
```

---

## Parameters

| Name    | Type             | Description                                                                 |
|---------|------------------|-----------------------------------------------------------------------------|
| `player`| `PlayerObject*`  | Pointer to the player instance that collided with the ring. Must be valid.  |
| `ring`  | `RingObject*`    | Pointer to the ring instance that was touched. Must be valid.               |

---

## Return Value

```cpp
void
```

This function does **not** return a value.

---

## Exceptions / Errors

- This method does **not** throw C++ exceptions.
- Passing a null pointer for `player` or `ring` results in undefined behavior. It is the caller’s responsibility to ensure both pointers are valid.
- If the engine is in simulation mode (`s_simulation.isSimulating() == true`), the function returns immediately without invoking any ring‐handling logic.

---

## Examples

### Example 1: Standard Gameplay Collision

```cpp
// Assume `gameLayer` is a subclass instance that overrides playerTouchedRing.
// This code is part of the main gameplay loop when a real collision happens.
PlayerObject* mainPlayer = level->getPlayer();
RingObject* ringHit      = level->findNearestRing(mainPlayer->getPosition());

if (mainPlayer && ringHit) {
    gameLayer->playerTouchedRing(mainPlayer, ringHit);
    // Under the hood, this will call GJBaseGameLayer::playerTouchedRing(...)
    // to process the ring pickup (score increase, ring count, sound, etc.).
}
```

### Example 2: Collision During Physics/AI Simulation

```cpp
// Before running an AI/physics simulation, we enable the simulation flag.
s_simulation.start();

// Even though the player overlaps a ring during simulation,
// no ring‐touch logic (score, particles, sound) will be triggered.
gameLayer->playerTouchedRing(simPlayer, simRing);

s_simulation.stop();
// The ring collision was ignored entirely.
```

---

## Notes

- This override exists to **prevent** the normal ring‐pickup side effects when the engine is in a non‐gameplay simulation. It ensures repeatable physics/AI tests do not mutate game state.
- The real ring‐handling logic lives in `GJBaseGameLayer::playerTouchedRing(player, ring)`. By calling the base implementation conditionally, we preserve all built‑in behavior during actual gameplay.
- Make sure the global simulation flag (`s_simulation`) is correctly managed:
  - **Enable** (`start`) before running deterministic tests or AI/physics steps.
  - **Disable** (`stop`) before resuming standard gameplay to re‐enable ring pickup effects.
- If you need custom ring‐interaction behavior (e.g., special ring types), consider overriding this method in a derived class **after** the simulation check, then either calling or bypassing the base implementation as needed.

---

## See Also

- `GJBaseGameLayer::playerTouchedRing(PlayerObject* player, RingObject* ring)`
- `s_simulation` (Simulation manager for physics/AI testing)
```

# quit

# `quit()`

## Overview
The `quit()` method resets the internal player references to indicate that no game session is currently active. Specifically, it clears the stored pointers for both `m_player1` and `m_player2` by setting them to `nullptr`. Call this function when you want to terminate or clean up a game session without immediately destroying or deallocating the player objects themselves.

---

## Syntax
```cpp
void quit();
```

---

## Parameters
This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns
This function returns **void**. It purely performs an internal state change and does not produce a return value.

| Type | Description |
|:----:|:-----------:|
| `void` | No return value. |

---

## Exceptions / Errors
This method is guaranteed **not** to throw any exceptions under normal operation. It simply assigns `nullptr` to its member pointers. However, be mindful of the following:

- Calling `quit()` when the object is already in a cleaned-up or destroyed state is undefined behavior (just like dereferencing any invalid pointer).  
- If you rely on smart pointers or custom memory management, ensure you aren’t leaking memory by neglecting to release resources before calling `quit()`.

---

## Examples

### Example 1: Basic Usage in a Game Manager
```cpp
#include "GameManager.h"

int main() {
    GameManager game;
    game.start("Alice", "Bob");
    
    // ... gameplay logic ...

    // Player requests to quit the game
    game.quit();

    // At this point, game.m_player1 and game.m_player2 are nullptr
    // The GameManager is ready to start a fresh session or shut down.
    return 0;
}
```

### Example 2: Restarting a Match
```cpp
#include "MatchController.h"

void restartMatch(MatchController& controller) {
    // Safely end the current match
    controller.quit();           // Clears current players
    controller.loadDefaultDecks();// Prepare decks or AI opponents
    controller.start();           // Begin a brand new match
}

int main() {
    MatchController controller;
    restartMatch(controller);
    // Continue with the new match...
}
```

---

## Notes
- **Does not delete or deallocate** the player objects: it only clears the pointers (`m_player1` and `m_player2`). If your design uses raw pointers that own their resources, you must explicitly delete or free them _before_ or _after_ calling `quit()`, depending on your ownership policy.
- Designed for simplicity: no checks are performed to see if pointers already are `nullptr`. Repeated calls to `quit()` are harmless as long as no other code attempts to dereference the cleared pointers.
- Consider using smart pointers (e.g., `std::unique_ptr` or `std::shared_ptr`) for automatic resource management. In that case, setting them to `nullptr` will also automatically destroy the pointed-to objects.
- Typical lifecycle:  
  1. Create or initialize players  
  2. `start()` / `join()` / `setup()`  
  3. Gameplay occurs  
  4. `quit()` to clear session references  
  5. Optionally reconfigure or destroy the manager object  

---  
*End of documentation for `quit()`.*

# resetCollisionLog

```markdown
# `resetCollisionLog`

---

## Overview

`resetCollisionLog` is a helper method designed to clear all stored collision events for a given `PlayerObject`. In many physics‐driven games or simulations, collision logs track which objects a player has collided with on each side (top, bottom, left, right). Calling this function resets those logs—removing every entry—so that the next physics or collision‐detection pass starts from a clean slate.

---

## Declaration

```cpp
// In PlayerObject (or associated utility/helper class)
void resetCollisionLog(PlayerObject* self) const;
```

---

## Parameters

| Parameter | Type               | Description                                                                                   |
|:---------:|:------------------:|:----------------------------------------------------------------------------------------------|
| `self`    | `PlayerObject*`    | Pointer to the `PlayerObject` instance whose directional collision logs will be cleared.     |

- **Precondition**: `self` must not be `nullptr`.  
- The internal members `m_collisionLogTop`, `m_collisionLogBottom`, `m_collisionLogLeft`, and `m_collisionLogRight` must each be valid, non-null containers or collection objects.

---

## Return Value

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- **Undefined Behavior**  
  - If `self == nullptr`, dereferencing will lead to undefined behavior (likely a crash).
  - If any of the collision‐log pointers (`m_collisionLogTop`, `m_collisionLogBottom`, `m_collisionLogLeft`, `m_collisionLogRight`) is `nullptr`, calling `removeAllObjects()` on it also results in undefined behavior.
- **Container Exceptions**  
  - Under typical implementations, `removeAllObjects()` does not throw. However, if the underlying container or the destructors of contained objects throw, exceptions may propagate based on that container’s semantics.

---

## Usage Examples

### Example 1: Clearing collision logs each frame in the player update

```cpp
void PlayerObject::lateUpdate(float deltaTime) {
    // 1. Apply movement & physics:
    applyPhysics(deltaTime);

    // 2. Clear last frame's collision data:
    resetCollisionLog(this);

    // 3. Run new collision detection and populate logs:
    detectCollisions();
}
```

### Example 2: Resetting all active players’ logs at end of a game round

```cpp
void GameRoundManager::endRound() {
    for (PlayerObject* player : m_activePlayers) {
        if (player) {
            // Ensure no stale collisions carry over to the next round
            resetCollisionLog(player);
        }
    }

    // Continue with round cleanup...
    cleanupRoundResources();
}
```

---

## Notes

- **Thread Safety**  
  This method is **not** inherently thread-safe. If multiple threads (e.g., physics thread vs. render thread) may read or write the collision logs concurrently, external synchronization (mutexes, locks) is required.
- **Performance Considerations**  
  Each call to `removeAllObjects()` is generally O(N) in the number of logged entries. On very large logs or extremely high update rates, consider whether you need to clear all entries every frame or if a rolling buffer / timestamp‐based approach might be more efficient.
- **Memory & Ownership**  
  - Depending on your container implementation, clearing the log might free underlying memory or simply reset size counters.  
  - Ensure that object lifetime (ownership) is managed elsewhere; clearing the log should not cause unintended deletes or memory leaks.
- **Consistent Invocation Point**  
  To avoid stale data, call `resetCollisionLog` at a well-defined point in your game loop—typically right before new collision detection or immediately after processing the previous collisions.

---
```

*Generated by your friendly neighborhood documentation assistant.*

# ringJump

```markdown
# `ringJump`

## Overview

`ringJump` is a convenience wrapper that triggers the player character’s “ring jump” action, provided the game is not currently in a simulation state. It forwards the call to `PlayerObject::ringJump` when appropriate, allowing the player to perform a jump off of or onto a ring object in the game world.

---

## Declaration

```cpp
void ringJump(RingObject* ring, bool useBoost);
```

---

## Parameters

| Name       | Type           | Description                                                                 |
|------------|----------------|-----------------------------------------------------------------------------|
| `ring`     | `RingObject*`  | Pointer to the target ring object. Cannot be `nullptr`.                     |
| `useBoost` | `bool`         | If `true`, perform the ring jump with an additional speed/height boost.     |

---

## Return Value

```cpp
void
```

This function does **not** return a value.

---

## Exceptions / Errors

- **Undefined Behavior**: If `ring == nullptr`, the behavior is undefined. Always ensure the ring pointer is valid.
- **No-Op in Simulation**: If the global simulation manager (`s_simulation`) reports that the engine is currently simulating (`isSimulating() == true`), the method returns immediately without doing anything. This is by design to prevent user actions during deterministic simulation runs.

---

## Usage Examples

### Example 1: Standard Ring Jump

```cpp
#include "SimulationManager.h"
#include "RingObject.h"
#include "PlayerObject.h"

// Somewhere in your game logic:
RingObject* targetRing = world->findNearestRing(playerPosition);
if (targetRing != nullptr) {
    // Perform a normal ring jump without boost
    ringJump(targetRing, false);
}
```

### Example 2: Boosted Ring Jump

```cpp
#include "SimulationManager.h"
#include "RingObject.h"
#include "PlayerObject.h"

// Player collects a power-up and wants a high jump:
RingObject* specialRing = world->getSpecialRing();
if (specialRing) {
    // Perform a high-speed ring jump using boost
    ringJump(specialRing, true);
}
```

---

## Notes

- **Simulation Guard**  
  The first thing this function does is check `s_simulation.isSimulating()`. This prevents player-driven ring jumps while the physics or AI simulation is running in deterministic or replay mode. If the check is `true`, the call is a no-op.

- **Forwarding to PlayerObject**  
  When not simulating, the function simply delegates to `PlayerObject::ringJump(ring, useBoost)`. All core logic—such as playing animations, applying forces, and resolving collisions—is handled in that underlying implementation.

- **Thread Safety**  
  This function is **not** inherently thread-safe. It should only be invoked from the main game thread (or wherever `PlayerObject` and `RingObject` are guaranteed to be safe).

- **Null Checks**  
  Always verify that the `RingObject*` passed in is valid to avoid crashes. Consider wrapping calls in your own null-checks or assertions in debug builds.

---

### See Also

- `PlayerObject::ringJump(RingObject* ring, bool useBoost)`
- `SimulationManager::isSimulating()`
```

# setFrameDelta

```markdown
# `setFrameDelta`

## Overview
`setFrameDelta` adjusts the internal frame‐delta time (`m_frameDt`) by accounting for the current time‐warp factor stored in the game's `PlayLayer`. This ensures that all game updates (physics, animations, AI, etc.) respect any slow‐motion or fast‐forward effects configured at runtime.

---

## Syntax
```cpp
void setFrameDelta(float dt);
```

---

## Parameters

| Name | Type   | Description                                                                 |
|------|--------|-----------------------------------------------------------------------------|
| dt   | `float`| Raw delta time (in seconds) since the last frame, **before** time‐warp scaling. |

---

## Returns
- **Type:** `void`  
- **Description:** This function does not return a value; it simply updates the private member `m_frameDt`.

---

## Exceptions / Errors
Although this method does not explicitly throw exceptions, there are two runtime pitfalls to watch out for:

| Condition                                    | Result                                                   |
|----------------------------------------------|----------------------------------------------------------|
| `pl == nullptr` after `utils::get<PlayLayer>()` | Null‐pointer dereference → crash                         |
| `pl->m_gameState.m_timeWarp == 0.0f`            | Division by zero → undefined behavior / crash             |

**Recommendation:** Ensure the `PlayLayer` is properly initialized and that `m_timeWarp` is clamped to a safe, non‑zero range before calling this function.

---

## Examples

### Example 1: Integrating into the Main Game Loop
```cpp
void GameLoop::update() {
    // 1) Get the raw time that has elapsed since last frame (in seconds).
    float rawDt = Timer::getDeltaTime();

    // 2) Apply time‐warp scaling to set the internal frame delta.
    gameLogic.setFrameDelta(rawDt);

    // 3) Update game objects using the scaled delta time stored in gameLogic.m_frameDt.
    gameLogic.updateEntities();
    gameLogic.updatePhysics();
    gameLogic.updateAnimations();
}
```

### Example 2: Enabling Slow‐Motion Effect
```cpp
// 1) Fetch the PlayLayer singleton.
PlayLayer* layer = utils::get<PlayLayer>();

// 2) Set the time warp factor to 0.5 for half‐speed (slow motion).
layer->m_gameState.m_timeWarp = 0.5f;

// 3) Suppose the engine reports a raw delta of ~0.016 seconds (~60 FPS).
float rawDt = 0.016f;

// 4) Call setFrameDelta to compute the effective delta:
//    m_frameDt = 0.016f / 0.5f = 0.032f
//    Entities will now perceive each frame as twice as long.
layer->setFrameDelta(rawDt);
```

---

## Notes
- **Time‐Warp Semantics**  
  - `m_timeWarp > 1.0f` : Fast‐forward (game runs faster than real time).  
  - `m_timeWarp == 1.0f`: Normal real‐time speed.  
  - `0.0f < m_timeWarp < 1.0f`: Slow‐motion (game runs slower).  
  - `m_timeWarp == 0.0f`: Paused (but beware of division‐by‐zero).

- **Validation**: It is good practice to clamp or validate `m_timeWarp` (e.g., `[ε, maxSpeed]`) before calling `setFrameDelta` to prevent undefined behavior.

- **Centralized Logic**: By encapsulating the time‐warp adjustment in this single method, all downstream systems can uniformly consume a warp‐aware delta time (`m_frameDt`), reducing the risk of inconsistent time scaling across subsystems.

- **Initialization Order**: The call to `utils::get<PlayLayer>()` assumes that a `PlayLayer` instance has already been constructed and registered. Ensure your initialization sequence respects this dependency.
```

# simulate

```markdown
# `simulate`

## Overview
`simulate` orchestrates a visual simulation sequence for one or both players in the current `PlayLayer`. It prepares the shared draw node for rendering, runs the simulation routine for the primary player tracking data from both players’ inputs, and, if the game is in dual-mode, repeats the process for the second player. The method ensures the draw node is cleared before each simulation run and sets an internal flag to signal that simulation is in progress, preventing re-entrant updates.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `void`
- **Description:** Performs side effects only; it does not return a value.

## Exceptions/Errors
- The method implicitly depends on `utils::get<PlayLayer>()` returning a valid `PlayLayer`. If the play layer is not available (`nullptr`), the method exits early without performing any simulation.
- No explicit exceptions are thrown within `simulate`, but callers should ensure the surrounding game state remains valid while this method runs.

## Examples

### Example 1: Running a single-player simulation
```cpp
// Assume this is called from a manager that updates trajectory previews.
simulator->simulate();
```
This example triggers the simulation process for the primary player. If the game is not in dual mode, only the first player's simulation is executed, and the shared draw node is cleared beforehand.

### Example 2: Dual-mode simulation triggered externally
```cpp
auto playLayer = utils::get<PlayLayer>();
if (playLayer && playLayer->m_gameState.m_isDualMode) {
    simulator->simulate();
}
```
When the game is set to dual-player mode, calling `simulate` runs the visual capture for both players sequentially—first for player one, then for player two—using their respective input snapshots from the active `PlayLayer`.

## Notes
- Before running any simulation steps, `simulate` clears the singleton draw node retrieved via `getDrawNode()`. This prevents stale trajectory drawings from remaining on screen between simulations.
- The boolean flag `m_simulating` is toggled to `true` at the start and reset to `false` at the end, which can be used internally to prevent concurrent simulation updates or to gate other logic until simulation completes.
- The method relies on `simulateForPlayer`, which is assumed to handle per-player prediction logic. For dual-mode play, the order of invocation ensures predictions use the correct target player state context.
- Because `getDrawNode()` returns a shared instance, all drawing performed during simulation happens on the same node, so the node must be cleared before reuse.

# simulateForPlayer

```markdown
# `simulateForPlayer`

## Overview
`simulateForPlayer` orchestrates synchronized jump-button simulations between two players in scenarios such as replays, ghost systems, or AI-driven mirroring. It delegates input/state mirroring to `buttonForPlayer`, ensuring that both the primary player (source) and the secondary player (clone/ghost) have their jump states updated in lockstep with a shared `playerBase`.

## Parameters

| Name         | Type            | Description |
|--------------|-----------------|-------------|
| `player`     | `PlayerObject*` | The first player object that should mirror `playerBase`’s jump input/state. |
| `player2`    | `PlayerObject*` | The second player object that also mirrors `playerBase`, typically representing an alternate clone or player. |
| `playerBase` | `PlayerObject*` | The source player whose jump button state and attributes are being propagated to both `player` and `player2`. |

## Returns
- **Return Type:** `void`  
- **Description:** Performs in-place synchronization; does not return a value.

## Exceptions / Errors
- **None.**  
- **Early Exit:** If any provided pointer is `nullptr`, streaming logic within `buttonForPlayer` will early exit without modifying state.

## Examples

### Example 1: Synchronize a Player and Its Clone with the Local Player’s Input
```cpp
PlayerObject* localPlayer = getPlayer1();
PlayerObject* clonePlayer = getGhostClone();
PlayerObject* playerBase = localPlayer;

simulateForPlayer(localPlayer, clonePlayer, playerBase);
```
This mirrors the jump state of `localPlayer` onto itself and its ghost clone, ensuring the clone reacts as the base player does.

### Example 2: Sync Both Players to a Single Base Player in a Replay Scenario
```cpp
PlayerObject* replayClone = getReplayClone();
PlayerObject* secondaryClone = getSecondaryClone();
PlayerObject* recordedPlayer = getRecordedPlayer();

simulateForPlayer(replayClone, secondaryClone, recordedPlayer);
```
Both replay clones adopt the recorded player's jump input/states so multiple ghost layers can be visualized simultaneously during playback.

## Notes
- `simulateForPlayer` is effectively a thin wrapper around two calls to `buttonForPlayer`, once for `player` and once for `player2`. It ensures both targets receive the same simulation trigger (`down` state) derived from `playerBase`.
- Any validation, attribute copying, and button press/release handling is offloaded to `buttonForPlayer`; ensure those dependencies remain stable and accurate.
- Use this helper when you want to broadcast a single player’s jump behavior to multiple synchronized entities (e.g., primary player + ghost, AI clone + shadow player, etc.).
```

# triggerObject

# `triggerObject`

Invoked when an in‑game object (such as a trigger block or an effect) is activated in the Geometry Dash game layer.  
This override guards against firing triggers during a simulation run; if no simulation is active, it delegates the call to its base class `EffectGameObject`.

---

## Overview

The `triggerObject` method is called whenever an object in the game layer needs to be “triggered” (for example, when a block is activated, a portal is entered, or a custom effect is executed). This override ensures that triggers are *not* executed while the engine is running in a simulation/debug mode. If the engine is not simulating, it passes the call to the base class implementation in `EffectGameObject`.

---

## Method Signature

```cpp
void triggerObject(
    GJBaseGameLayer*       p0,
    int                    p1,
    const gd::vector<int>* p2
) override;
```

---

## Parameters

| Name | Type                          | Description |
|:----:|:-----------------------------:|:------------|
| `p0` | `GJBaseGameLayer*`            | Pointer to the game layer in which the object resides. Cannot be `nullptr`. |
| `p1` | `int`                         | Unique ID of the object or trigger that is being fired. |
| `p2` | `const gd::vector<int>*`      | Optional list of target object IDs (or additional triggers) to fire. May be `nullptr` if there are no secondary targets. |

---

## Returns

| Return Type | Description |
|:-----------:|:------------|
| `void`      | Does not return a value. |

---

## Exceptions / Error Handling

- This method does **not** throw C++ exceptions.
- **Undefined Behavior** will occur if:
  - `p0` is passed in as `nullptr`.
  - The pointer `p2` is non-`nullptr` but does not point to a valid `gd::vector<int>` instance.

---

## Examples

### Example 1: Trigger a single object without additional targets

```cpp
// Assume `layer` is a valid pointer to the current game layer,
// and object ID 42 corresponds to a ground block with an on-touch trigger.
GJBaseGameLayer* layer = getCurrentGameLayer();
int objectID = 42;

// No additional targets, so we pass nullptr.
myEffectObject->triggerObject(layer, objectID, nullptr);
```

### Example 2: Trigger an object with multiple secondary targets

```cpp
// Assume object 99 should trigger objects 1, 2, and 3 in sequence.
GJBaseGameLayer* layer         = getCurrentGameLayer();
int mainTriggerID              = 99;
gd::vector<int> secondaryIDs   = { 1, 2, 3 };

// We pass the address of secondaryIDs to notify the base class
// which additional objects to fire.
myEffectObject->triggerObject(layer, mainTriggerID, &secondaryIDs);
```

---

## Notes & Implementation Details

- **Simulation Check**  
  The first line of the override checks `s_simulation.isSimulating()`. When the game is running in simulation/debug mode, this prevents actual in‑game triggers from firing, ensuring that simulated runs do not produce side‑effects.  
- **Delegation to Base Class**  
  If not simulating, the call is forwarded to `EffectGameObject::triggerObject(...)`, which contains the core logic for dispatching trigger events to the engine (playing sounds, spawning effects, sending messages to other game objects, etc.).
- **Performance**  
  The check against `s_simulation` is a trivial boolean test, so there is negligible overhead when triggers are allowed.
- **Thread Safety**  
  This method is not thread‑safe. It must be called on the main game (render/update) thread to avoid race conditions with the game state.

---

*End of Documentation*

# update

# `update`

```cpp
void update(float dt) override {
    PlayerObject::update(dt);

    if (utils::get<PlayLayer>() && !s_simulation.isSimulating())
        s_simulation.setFrameDelta(dt);
}
```

---

## Overview

The `update` method is an override of a base class (likely `GameObject` or similar) update function. It performs two primary tasks:

1. **Delegates to the parent class**: Calls `PlayerObject::update(dt)` to carry out all standard player object update routines, such as handling movement, input, animations, or physics.
2. **Synchronizes the simulation frame delta**: If the `PlayLayer` exists in the current scene and the global/static simulation manager (`s_simulation`) is _not_ currently running a simulation, it updates the simulation’s frame delta time to the same `dt` value. This ensures that any pending simulation steps remain in sync with the game loop timing.

---

## Parameters

| Name | Type   | Description                                                                                   |
|:----:|:------:|:----------------------------------------------------------------------------------------------|
| `dt` | `float`| The elapsed time in seconds since the last frame or update call. Must be a non-negative value. |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

This function does not throw any exceptions by itself. However, the following error conditions might arise indirectly:

- **Invalid `dt` value**: Passing a negative or NaN `dt` may lead to undefined behavior in downstream systems (physics, animation, simulation). Always ensure `dt >= 0.0f`.
- **Null-pointer or invalid `PlayLayer`**: If `utils::get<PlayLayer>()` returns a dangling pointer (e.g., after scene teardown), accessing it can cause a crash. The code checks the pointer for validity, but ensure your scene-management system cleans up layers properly.
- **Simulation manager state**: `s_simulation.setFrameDelta(dt)` may assert or log errors if `dt` is out of an expected range (depending on your simulation manager’s implementation).

---

## Examples

### Example 1: Basic Game Loop Integration

```cpp
// In your main game loop or engine update callback:
void GameScene::onFrameUpdate(float deltaTime) {
    // Update the player and synchronize simulation if needed
    m_player->update(deltaTime);

    // Possibly other game objects...
    for (auto& npc : m_npcs)
        npc->update(deltaTime);

    // Render, input handling, etc.
    render();
}
```

### Example 2: Custom Derived Player Class

```cpp
class MyPlayer : public PlayerObject {
public:
    // Override update to add custom logic, then call base PlayerObject update.
    void update(float dt) override {
        // Pre-update: e.g., handle UI input or debug toggles
        if (Input::isKeyPressed(KeyCode::P))
            pauseSimulation();

        // Call the documented update to keep base + simulation sync behavior
        PlayerObject::update(dt);

        // (Optional) Post-update: custom animations, effects, or trail spawning
        spawnDustTrail(dt);
    }

private:
    void pauseSimulation() {
        if (utils::get<PlayLayer>() && s_simulation.isSimulating()) {
            s_simulation.stop();
        }
    }

    void spawnDustTrail(float dt) {
        // ...
    }
};
```

---

## Notes

- **Order of operations**:  
  1. The call to `PlayerObject::update(dt)` executes all inherited update logic.  
  2. Only after the base update does the code check for an existing `PlayLayer` and a non-running simulation, to avoid interfering with an active simulation.
- **`utils::get<PlayLayer>()`**:  
  A utility that retrieves the current `PlayLayer` instance from the scene graph or layer manager. The check ensures that simulation time is only advanced when the layer is present.
- **Simulation manager (`s_simulation`)**:  
  A static or global singleton responsible for stepping your game’s physics/AI/time-of-day system. Calling `setFrameDelta(dt)` typically buffers or immediately applies the new frame delta for the next simulation step.
- **Thread Safety**:  
  If your simulation or scene-layer system runs on a separate thread, ensure proper synchronization (locks, atomic variables, message passing) before calling `s_simulation.setFrameDelta(dt)`.
- **Performance considerations**:  
  - Invoking `utils::get<PlayLayer>()` in every frame may have a minor overhead if it performs lookups or dynamic casts. Cache the pointer if appropriate.  
  - The `isSimulating()` check is cheap but be mindful of inlined function boundaries if optimizing hot paths.

---

*Documented by [Your Name], Expert Software Engineer*

# updateCamera

# `updateCamera`

---

## Overview

`updateCamera` is a method designed to advance the global simulation by one time‐step and then update the game camera accordingly. This ensures that any physics, AI, or other time‐based logic in the simulation (`s_simulation`) is processed before the camera’s position, zoom, or orientation is recalculated via the base game layer (`GJBaseGameLayer`).

---

## Declaration

```cpp
void updateCamera(float dt);
```

---

## Parameters

| Name | Type  | Description                                                                                  |
|:-----|:------|:---------------------------------------------------------------------------------------------|
| `dt` | float | The time delta (in seconds) since the last frame/update. Must be non-negative.              |

---

## Returns

```cpp
void
```

This function does not return a value. Its purpose is to update internal state (the simulation and camera) rather than produce a direct result.

---

## Exceptions / Error Handling

- **No explicit exceptions** are thrown by `updateCamera` itself.
- If `s_simulation.simulate()` fails (e.g., due to uninitialized subsystems or resource constraints), it may trigger an assertion failure or runtime error depending on how the simulation engine is configured.
- Passing a negative `dt` is undefined behavior; callers should ensure `dt >= 0`.

---

## Usage Examples

### 1. Typical Game Loop Integration

In your main game loop, you would call `updateCamera` once per frame, passing the time elapsed since the last frame:

```cpp
#include "GJBaseGameLayer.h"
#include "Simulation.h"

extern Simulation s_simulation;

class MyGameLayer : public GJBaseGameLayer {
public:
    void onFrame(float dt) {
        // Advance the simulation and update the camera in one call
        updateCamera(dt);

        // ... perform other per-frame updates such as UI, audio, etc.
    }
};
```

### 2. Custom Time‐Step for Slow‐Motion Effect

Suppose you want to slow down the simulation and camera motion to half‐speed. Simply scale `dt` before calling `updateCamera`:

```cpp
void SlowMotionLayer::onFrame(float dt) {
    constexpr float slowFactor = 0.5f;
    float slowedDt = dt * slowFactor;

    // Runs the physics and camera updates at half speed
    updateCamera(slowedDt);

    // Additional logic for slow‐motion visuals or audio...
}
```

---

## Notes

- **Order of operations**:  
  1. `s_simulation.simulate()` — steps the global simulation forward by `dt`.  
  2. `GJBaseGameLayer::updateCamera(dt)` — updates the camera transform based on the newly computed simulation state.
- **Performance considerations**:  
  - Ensure that the physics or simulation step is performant, as it will directly impact frame rate.  
  - If your simulation is expensive, consider substepping or fixed‐timestep approaches and interpolate the camera for smooth motion.
- **Extensibility**:  
  - If you need to insert custom logic before or after the simulation step (e.g., collision callbacks, debug drawing), override `updateCamera` in your subclass and invoke the base implementation at the appropriate point.
- **Threading**:  
  - `s_simulation.simulate()` should be called from the main thread (or the thread owning the simulation data). Introducing multi-threaded simulation requires careful synchronization with the camera update.
- **Error checking**:  
  - Validate that `dt` is within a reasonable range (e.g., `< 0.1f` seconds) to avoid unstable simulation results.
- **Dependency**:  
  - Relies on `s_simulation` being correctly initialized and on `GJBaseGameLayer` providing a working `updateCamera(float)` implementation.

---

*Document generated on demand to ensure clear, consistent understanding of the `updateCamera` method’s role in simulation and camera management.*

# create

# TrajectoryDrawNode::create

---

## Overview

The `TrajectoryDrawNode::create()` method is a static factory function that allocates, initializes, and returns a new instance of `TrajectoryDrawNode`. It follows the common Cocos2d-x “create‐and‐autorelease” pattern:

- Allocates a fresh `TrajectoryDrawNode`.
- Calls its `init()` method.
- If initialization succeeds, the node is put into the autorelease pool and returned.
- If initialization fails, the allocated memory is freed and `nullptr` is returned.

By default, the newly created node has its internal `m_bUseArea` flag set to `false`, disabling the “area‐fill” rendering mode until explicitly changed.

---

## Declaration

```cpp
static TrajectoryDrawNode* create();
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
| :-------: | :--: | :---------- |
| —         | —    | This method does not accept any arguments. |

---

## Returns

| Return Type             | Description                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| `TrajectoryDrawNode*`   | A pointer to the newly created `TrajectoryDrawNode` (autoreleased).<br>Returns `nullptr` if the node could not be initialized. |

---

## Exceptions / Errors

- **No C++ exceptions are thrown** by this function.
- If `init()` fails internally (for example, due to resource allocation failure), the function will:
  1. Delete the partially constructed object.
  2. Return `nullptr`.

Always check the return value before using the pointer.

---

## Examples

### Example 1: Basic Creation and Adding to a Scene

```cpp
#include "TrajectoryDrawNode.h"
using namespace cocos2d;

void MyLayer::onEnter() {
    Layer::onEnter();

    // Create a TrajectoryDrawNode and add it to this layer
    auto trajectory = TrajectoryDrawNode::create();
    if (trajectory) {
        trajectory->setPosition(Vec2(100, 100));
        this->addChild(trajectory);
    } else {
        CCLOG("Failed to create TrajectoryDrawNode");
    }
}
```

### Example 2: Enabling Area‐Fill Mode and Setting Points

```cpp
#include "TrajectoryDrawNode.h"
using namespace cocos2d;

void GameScene::spawnProjectileTrajectory(const std::vector<Vec2>& points) {
    // Create the node
    auto trajNode = TrajectoryDrawNode::create();
    CCASSERT(trajNode, "TrajectoryDrawNode creation failed");

    // Enable area mode to fill the polygonal region
    trajNode->m_bUseArea = true;

    // Set the trajectory points for drawing
    trajNode->setPoints(points);

    // Customize drawing attributes
    trajNode->setDrawColor(Color4F::YELLOW);
    trajNode->setBlendFunc({GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA});

    // Add to the scene graph
    this->addChild(trajNode, /*zOrder*/ 10);
}
```

---

## Notes

1. **Autorelease Pool**  
   - The returned `TrajectoryDrawNode*` is already autoreleased. You do not need to call `release()` on it, provided you add it to a parent node (which will retain it).  
   - If you do **not** add it to a parent, it will be cleaned up at the end of the current frame—be mindful of object lifetime.

2. **Default State**  
   - `m_bUseArea` is initialized to `false` inside `create()`. Callers who wish to draw a filled area (polygon) instead of just a line must toggle this flag **after** creation.

3. **Threading Considerations**  
   - Cocos2d-x nodes (and their `init()` methods) must be created on the main (render) thread. Do **not** call `create()` from background threads.

4. **Performance**  
   - Repeatedly creating and discarding draw nodes can incur allocation overhead. If you are drawing dynamic trajectories every frame, consider pooling or reusing a single `TrajectoryDrawNode` instance.

5. **Extensibility**  
   - You can subclass `TrajectoryDrawNode` and override `init()` or drawing methods to customize behavior prior to calling `TrajectoryDrawNode::create()`.

---

*Document generated by your friendly Cocos2d-x documentation tool.*

# buttonForPlayer

# `buttonForPlayer`

## Overview
`buttonForPlayer` synchronizes a simulated player's state with an existing player base (either player 1 or player 2), updates its button input state if appropriate, and then delegates to `iterateForPlayer` to visualize the resulting trajectory. This is useful when you want to preview how a button press/release affects movement without altering the live player in the scene.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `player` | `PlayerObject*` | The simulated player object that will copy attributes from `playerBase` and be used for trajectory visualization. Must be non-null and represent a valid player instance for the duration of the call. |
| `playerBase` | `PlayerObject*` | The real player whose current state (position, velocity, gravity modifier, on-ground flag, etc.) is copied into `player` before simulation. Typically refers to either `m_player1` or `m_player2` in `PlayLayer`. |
| `down` | `bool` | Determines whether to simulate a jump-button press (`true`) or release (`false`). The method will only toggle the button for the simulated player if the corresponding real player is currently in the opposite state. |

## Returns
`void` — Performs state synchronization and visual simulation as a side effect; no value is returned.

## Exceptions/Errors
- No explicit exceptions are thrown.
- Null pointers for either `player` or `playerBase` cause an immediate return without performing any action.
- Both pointers must remain valid; dereferencing invalid memory leads to undefined behavior.
- Relies on the shared `PlayLayer`/`GameLayer` state, so ensure it is safe to access the layer before calling.

## Examples

### Example 1: Visualize jump press trajectory for player one
```cpp
PlayerObject* simulated = createTrajectoryPlayer();
PlayerObject* realPlayer = utils::get<PlayLayer>()->m_player1;
buttonForPlayer(simulated, realPlayer, true);
```
*Copies player one’s state into the simulator, presses jump, and shows the projected arc using `iterateForPlayer`.*

### Example 2: Inspect how releasing jump early affects player two
```cpp
PlayerObject* simulated = createTrajectoryPlayer();
PlayerObject* playerTwo = utils::get<PlayLayer>()->m_player2;
buttonForPlayer(simulated, playerTwo, false);
```
*Clones player two’s state, simulates releasing the jump button, and renders the resulting trajectory, allowing the designer to tune short hops.*

## Notes
- The method immediately returns if either of the required player pointers is null, avoiding invalid memory access.
- `player->copyAttributes(playerBase)` ensures the simulated player mirrors the live player’s transform, velocity, rotation, and other critical attributes before simulation.
- Gravity modifier (`m_gravityMod`) and on-ground flag (`m_isOnGround`) are explicitly synchronized to keep the simulation tightly coupled to the current physics state.
- Jump input is toggled only when the simulated player corresponds to the player whose button state differs from the desired action (`down`). This respects existing button presses (`m_player1Pressed` / `m_player2Pressed`) and avoids redundant inputs.
- After preparing the simulated player, the method calls `iterateForPlayer(player, down, isPlayer2)` to advance the physics simulation, draw trajectory lines, and render collision outlines, as documented separately.
- Because the method touches shared flags (`m_player1Pressed`/`m_player2Pressed`) and layered rendering, it should be invoked from contexts that already own the relevant update/render lock (e.g., the main update loop).

# createTrajectoryPlayer

# `createTrajectoryPlayer()`

---

## Overview

The `createTrajectoryPlayer` method is a convenience function that instantiates and configures a hidden `PlayerObject` for trajectory‐preview purposes within a `PlayLayer`. It handles object creation, initial positioning, visibility, unique identification, and insertion into the layer’s object hierarchy, allowing your code to later animate or sample the player’s motion without interfering with the live game player.

---

## Signature

```cpp
PlayerObject* createTrajectoryPlayer() const
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type             | Description                                                                                  |
|------------------|----------------------------------------------------------------------------------------------|
| `PlayerObject*`  | Pointer to the newly created `PlayerObject`. Returns a valid pointer on success or `nullptr` if creation fails. |

---

## Errors / Exceptions

- **Invalid `PlayLayer` pointer**  
  If `utils::get<PlayLayer>()` fails (e.g., no active `PlayLayer` is present), the method may dereference a null pointer, leading to undefined behavior or a crash.
- **Allocation failure**  
  If `PlayerObject::create(...)` fails (out-of-memory or internal error), it may return `nullptr`. Always validate the return value before using the pointer.

> **Note:** This method does *not* throw C++ exceptions by default; error handling must be done by the caller.

---

## Examples

### Example 1: Basic Trajectory Preview

```cpp
// Somewhere in your PlayLayer subclass:
void MyPlayLayer::showTrajectory() {
    // Create the trajectory-only player (initially hidden)
    PlayerObject* trajPlayer = this->createTrajectoryPlayer();
    if (!trajPlayer) {
        CCLOG("Failed to create trajectory player");
        return;
    }

    // Make it visible and start sampling positions
    trajPlayer->setVisible(true);

    // Example: schedule a simple forward jump trajectory
    this->schedule([trajPlayer](float dt) {
        static float t = 0.0f;
        t += dt;
        // Basic parabolic motion: y = -4.9*t^2 + 5*t + 105
        Vec2 pos = Vec2(100.0f + 200.0f * t, -4.9f * t * t + 5.0f * t + 105.0f);
        trajPlayer->setPosition(pos);
        if (t > 1.0f) {
            trajPlayer->setVisible(false);
            trajPlayer->getParent()->removeChild(trajPlayer);
        }
    }, "trajectory_simulation_key");
}
```

---

### Example 2: Customized Appearance & Cleanup

```cpp
// Utility function to spawn and color the trajectory player
PlayerObject* MyPlayLayer::spawnColoredTrajectoryPlayer(const Color3B& color) {
    PlayerObject* player = this->createTrajectoryPlayer();
    if (!player) {
        return nullptr;
    }

    // Apply a color tint to differentiate from the main player
    player->setColor(color);
    player->setVisible(true);

    // After 5 seconds, remove the trajectory helper
    this->runAction(Sequence::create(
        DelayTime::create(5.0f),
        CallFunc::create([player]() {
            if (player->getParent()) {
                player->getParent()->removeChild(player);
            }
        }),
        nullptr
    ));

    return player;
}

// Usage:
auto greenTrajectory = this->spawnColoredTrajectoryPlayer(Color3B::GREEN);
```

---

## Notes & Implementation Details

1. **Retrieving the PlayLayer**  
   Uses `utils::get<PlayLayer>()` to obtain the active gameplay layer. Ensure your game context actually has a `PlayLayer` in scope.

2. **PlayerObject Creation**  
   ```cpp
   PlayerObject* player = PlayerObject::create(1, 1, pl, pl, true);
   ```
   - The parameters `(1, 1)` specify the player’s ship/jump settings (can be adjusted).
   - Passing `pl` twice assigns the layer as both the game delegate and input delegate.
   - The final `true` flags this as a “spectator” or auxiliary object.

3. **Initial Transform & Visibility**  
   ```cpp
   player->setPosition({0, 105});
   player->setVisible(false);
   ```
   - Positions the helper at the default spawn point.
   - Starts invisible so you can unhide at the right moment.

4. **Unique Identification**  
   ```cpp
   player->setID("show-trajectory-player"_spr);
   ```
   - Assigns a sprite‑style ID to avoid conflicts if you wish to query or remove it later.

5. **Layer Insertion**  
   ```cpp
   pl->m_objectLayer->addChild(player);
   ```
   - Adds the player to the object layer so it participates in the scene graph.

6. **Memory Management**  
   - The call to `player->retain()` is commented out because Cocos2d-x’s `create(...)` returns an autoreleased object. If you need permanent ownership, consider retaining it manually and releasing when done.

---

By centralizing your trajectory‐preview player creation in one method, you ensure consistency in position, layering, and identification—and simplify future maintenance or enhancements.

# drawForPlayer

```markdown
# `drawForPlayer`

## Overview
`drawForPlayer` renders debug hitboxes for a `PlayerObject` by drawing its full collision rectangle and a scaled-down inner rectangle. It queries configurable colors from the GUI configuration (`level.showhitboxes.player_color` and `level.showhitboxes.player_color_inner`) and forwards the rectangles to `drawRectangleHitbox`, allowing developers to visualize the player’s collision bounds relative to the actual physics size while debugging or profiling level interactions.

## Parameters

| Name     | Type                 | Description |
|----------|----------------------|-------------|
| `player` | `PlayerObject*`      | Pointer to the player whose hitboxes should be visualized. Must point to a valid player instance; otherwise, dereferencing the pointer causes undefined behavior. |

## Returns
`void` – This function performs drawing side effects only; it does not return a value.

## Exceptions/Errors
- None thrown explicitly.
- The caller must ensure `player` is not `nullptr` and that the drawing infrastructure (e.g., the draw node used by `drawRectangleHitbox`) is initialized. Failure to satisfy these preconditions may lead to crashes or undefined rendering behavior.

## Examples

### Example 1: Debugging player collision boxes during runtime
```cpp
// Within a level debug overlay or HUD render pass
void DebugLayer::renderPlayerHitbox(PlayerObject* player) {
    hitboxRenderer.drawForPlayer(player);
}
```
This will draw both the player’s actual hitbox and a smaller inner rectangle with colors fetched from configuration.

### Example 2: Temporarily customizing hitbox colors before rendering
```cpp
config::set<gui::Color>("level.showhitboxes.player_color", {0.5f, 0.2f, 1.0f, 1.0f});
config::set<gui::Color>("level.showhitboxes.player_color_inner", {1.0f, 1.0f, 0.0f, 1.0f});
hitboxRenderer.drawForPlayer(player);
```
Override the default color scheme at runtime to emphasize the player hitbox in a different color palette for a specific debugging session.

## Notes
- `getObjectRect()` returns the full collision rectangle, while `getObjectRect(0.25f, 0.25f)` produces a rectangle inset by 25% on each axis, which is useful for representing a “core” area or contact zone.
- Colors are retrieved from the configuration system with safe defaults of solid red for the outer hitbox and solid green for the inner hitbox; alpha values are preserved and may influence the outline via `drawRectangleHitbox`.
- Internally relies on `drawRectangleHitbox`, so any assumptions about draw node availability (e.g., a valid render context) are inherited.
- This function is `const` and does not modify the renderer state beyond issuing draw commands.
```

# drawRectangleHitbox

```markdown
# `drawRectangleHitbox`

## Overview
`drawRectangleHitbox` is a convenience helper method for visualizing a rectangular hitbox (or debug boundary) in a Cocos2d-x scene. Internally, it builds a 4‑vertex polygon from the provided `cocos2d::CCRect` and issues a draw call via a shared `CCDrawNode` (obtained through `getDrawNode()`). The interior is rendered fully transparent, while the outline is drawn with a fixed border width.

---

## Syntax
```cpp
void drawRectangleHitbox(
    const cocos2d::CCRect& rect,
    const gui::Color& color,
    const gui::Color& borderColor
) const;
```

---

## Parameters

| Name        | Type                             | Description                                                                                           |
|-------------|----------------------------------|-------------------------------------------------------------------------------------------------------|
| `rect`      | `const cocos2d::CCRect&`         | The rectangle to render. Coordinates are interpreted in the local coordinate space of the draw node.  |
| `color`     | `const gui::Color&`              | Base RGB color for the hitbox interior. **Note:** The alpha channel is forced to 0 (fully transparent). |
| `borderColor` | `const gui::Color&`            | Color (including alpha) used for the rectangle’s outline stroke.                                       |

---

## Returns
`void`

---

## Exceptions / Errors
- This method does **not** throw any C++ exceptions.
- If `getDrawNode()` fails to initialize and returns `nullptr`, dereferencing it will lead to undefined behavior. Callers should ensure that the shared draw node is successfully created before invoking this method.

---

## Examples

### Example 1: Drawing a single hitbox around a sprite
```cpp
// Suppose this code lives inside a CCNode-derived class

// 1. Define your debug colors
gui::Color fillColor{0, 1, 0};        // Green fill (alpha forced to 0 internally)
gui::Color outlineColor{0, 1, 0, 1};  // Solid green border

// 2. Get the sprite’s bounding box and draw it every frame
void MyNode::visit(cocos2d::CCDrawNode* /*unused*/) {
    // Ensure the shared draw node is in the scene
    auto drawNode = getDrawNode();
    if (drawNode && drawNode->getParent() == nullptr) {
        this->addChild(drawNode, /*z-order=*/INT_MAX);
    }

    // Clear any previously drawn shapes (optional per-frame reset)
    drawNode->clear();

    // Draw the hitbox outline
    drawRectangleHitbox(sprite->boundingBox(), fillColor, outlineColor);

    // Continue the normal visit/draw cycle
    CCNode::visit();
}
```

### Example 2: Highlighting multiple collision boxes in different colors
```cpp
// A collection of collision rects (e.g., from multiple physics bodies)
std::vector<cocos2d::CCRect> collisionRects = getCollisionBoundingBoxes();
gui::Color normalBorder{0, 0, 1, 1};   // Blue outline for non‑colliding
gui::Color collideBorder{1, 0, 0, 1};  // Red outline for colliding

// Inside your update or draw routine:
auto drawNode = getDrawNode();
if (!drawNode) return;

// Clear the previous frame’s drawings
drawNode->clear();

// Iterate and draw each box
for (auto const& box : collisionRects) {
    bool collisionDetected = checkCollision(box);
    gui::Color borderColor = collisionDetected ? collideBorder : normalBorder;
    drawRectangleHitbox(box, /*color=*/{1, 1, 1}, borderColor);
}

// Ensure it’s attached to the scene graph once
if (drawNode->getParent() == nullptr) {
    this->addChild(drawNode, INT_MAX);
}
```

---

## Notes
- **Transparent Fill:** Although you pass in a `color` (RGB), the method forces its alpha to zero so only the outline is visible.
- **Fixed Border Width:** The outline stroke thickness is hard‑coded to `0.25f`.
- **Vertex Order:** Creates a 4‑point CCPoint array in counter‑clockwise order:
  1. `(minX, minY)`
  2. `(minX, maxY)`
  3. `(maxX, maxY)`
  4. `(maxX, minY)`
- **Shared Draw Node:** Relies on `getDrawNode()` (a singleton `TrajectoryDrawNode` instance). Since that node is shared, you must call `clear()` to erase prior shapes before drawing new ones each frame.
- **Thread Safety:** `getDrawNode()` and this draw call are not thread‑safe. Invoke them only on the main (render) thread.
- **Performance:** Using a single persistent draw node avoids repeated allocations and retains GPU resources across frames, which is ideal for real‑time debug rendering.
```

# getDrawNode

## Overview
`getDrawNode` provides access to a singleton instance of a custom `cocos2d::CCDrawNode` (`TrajectoryDrawNode`) specifically configured for rendering trajectory visuals within the scene. It lazily instantiates the draw node on the first call, configures it with default parameters, and keeps it retained for reuse, ensuring that only one shared draw node exists throughout the application’s lifetime.

## Parameters
This method does not take any parameters.

## Returns
- **Type:** `cocos2d::CCDrawNode*`  
- **Description:** Returns a pointer to the shared `TrajectoryDrawNode` instance. The returned draw node can be used to draw lines, shapes, and other primitives used for visualizing trajectories.

## Exceptions / Errors
- None explicitly thrown.  
- If the internal `TrajectoryDrawNode::create()` call fails (e.g., due to initialization failure), the instance remains `nullptr`, and the method returns `nullptr`. Consumers should guard against null returns when initialization may fail.

## Examples

### Example 1: Drawing a trajectory line
```cpp
auto drawNode = getDrawNode();
if (drawNode) {
    drawNode->clear();
    cocos2d::CCPoint points[] = { startPoint, endPoint };
    drawNode->drawSegment(points[0], points[1], 1.0f, cocos2d::ccc4f(1, 0, 0, 1));
    this->addChild(drawNode);
}
```
*Explanation:* Gets the singleton draw node, clears previous drawings, and draws a red line segment representing a trajectory.

### Example 2: Visualizing multiple trajectory markers
```cpp
auto drawNode = getDrawNode();
if (drawNode) {
    drawNode->clear();
    for (const auto& position : trajectoryPositions) {
        drawNode->drawDot(position, 5.0f, cocos2d::ccc4f(0, 1, 0, 1));
    }
    drawNode->setPosition(ccp(0, 0));
    this->addChild(drawNode);
}
```
*Explanation:* Reuses the shared draw node to render a sequence of green dots corresponding to sampled trajectory points.

## Notes
- **Singleton Implementation:** `TrajectoryDrawNode` inherits from `cocos2d::CCDrawNode` and exposes a `create()` factory that sets `m_bUseArea` to `false`. The outer function maintains a static instance pointer, guaranteeing lazy initialization and a single shared draw node across the system.
- **Memory Management:** After creation, the instance is retained (`retain()`), so callers do not take ownership. The node is also assigned an ID (`"show-trajectory-draw-node"_spr`), which can be helpful for debugging or scene traversal.
- **Thread Safety:** The static local instance is not inherently thread-safe; concurrent invocations from multiple threads may require external synchronization.
- **Error Handling:** If initialization fails, the method returns `nullptr`. Callers should verify the pointer before use.
- **Usage Context:** Designed for cases where multiple systems need to render trajectory-related graphics without instantiating multiple draw nodes, reducing overhead and ensuring consistent styling.

# handleButton

# `handleButton`

---

## Overview

The `handleButton` method updates the internal pressed/released state for one of two players. When a button event occurs (press or release), this function is called with a boolean flag indicating the button state (`down`) and a boolean flag selecting which player’s state to update (`player1`). Internally, it writes to either `m_player1Pressed` or `m_player2Pressed`.

---

## Declaration

```cpp
void handleButton(bool down, bool player1);
```

---

## Parameters

| Name       | Type    | Description                                                                                       |
|:-----------|:--------|:--------------------------------------------------------------------------------------------------|
| `down`     | `bool`  | Specifies the button state:  
<br>`true`  = button has been pressed (down)  
<br>`false` = button has been released (up) |
| `player1`  | `bool`  | Selects which player’s state to update:  
<br>`true`  = update Player 1’s button state  
<br>`false` = update Player 2’s button state |

---

## Returns

```cpp
void
```
This function does not return a value.

---

## Exceptions / Errors

- **No exceptions thrown.**  
- Assumes that `player1` is a valid boolean selector; by design, any value other than `true` is treated as Player 2.  
- No bounds checking for more than two players—if you require N > 2, you must extend this interface.

---

## Examples

### Example 1: Simple press/release

```cpp
// Assume `inputHandler` is an instance of a class that has handleButton()
// and accessor methods isPlayer1Pressed(), isPlayer2Pressed().
InputHandler inputHandler;

// Player 1 presses the button
inputHandler.handleButton(true, true);
assert(inputHandler.isPlayer1Pressed() == true);

// Player 1 releases the button
inputHandler.handleButton(false, true);
assert(inputHandler.isPlayer1Pressed() == false);
```

### Example 2: Integrating into a game loop

```cpp
// Within your game loop, poll raw events and update button state.
while (gameRunning) {
    RawEvent e = pollEvent();
    if (e.type == EventType::ButtonDown || e.type == EventType::ButtonUp) {
        bool isDown    = (e.type == EventType::ButtonDown);
        bool isPlayer1 = (e.playerId == 1);
        inputManager.handleButton(isDown, isPlayer1);
    }

    // Query both players' button states for game logic
    if (inputManager.isPlayer1Pressed()) {
        // Handle Player 1 action
    }
    if (inputManager.isPlayer2Pressed()) {
        // Handle Player 2 action
    }

    // ... rest of game loop ...
}
```

---

## Notes

- **Internal State**  
  - Updates one of the two member variables: `m_player1Pressed` or `m_player2Pressed`.
- **Time Complexity**  
  - O(1): a single branch and assignment.
- **Thread Safety**  
  - Not inherently thread-safe. If multiple threads may call `handleButton` concurrently, protect calls with a mutex or other synchronization mechanism.
- **Extensibility**  
  - For more than two players, consider replacing the boolean `player1` parameter with an integer (or enum) index and an array (or map) of states.
- **Side Effects**  
  - Directly mutates the internal pressed/released state; no other side effects or external I/O.

---

*End of Documentation*

# hide

# `hide`

## Overview
`hide` is a convenience method that temporarily disables rendering for the shared trajectory draw node. Internally it obtains the singleton `TrajectoryDrawNode` instance via `getDrawNode()` and marks it as invisible. This allows callers to stop displaying any transient geometry drawn with the shared draw node without releasing or modifying the draws themselves.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `void`
- **Description:** No value is returned. The method only affects the visibility state of the shared draw node.

## Exceptions/Errors
- No exceptions are thrown explicitly.
- **Important:** `hide` assumes that `getDrawNode()` returns a valid pointer. If the draw node cannot be initialized (e.g., `TrajectoryDrawNode::init()` failed on the first call and `getDrawNode()` returns `nullptr`), calling `setVisible(false)` will dereference a null pointer and result in undefined behavior. Callers should ensure the draw node has been successfully created before invoking `hide`.

## Examples

### Example 1: Temporarily hiding the trajectory overlay
```cpp
// After drawing a trajectory path:
auto drawNode = getDrawNode();
if (drawNode) {
    drawNode->drawPoly(trajectoryPoints, pointCount, false, lineColor);
    this->addChild(drawNode);
}

// Later when the trajectory should be hidden without clearing:
hide();
```

### Example 2: Toggling visibility around gameplay events
```cpp
void onPlayerTeleport() {
    // Show teleport path
    auto drawNode = getDrawNode();
    if (drawNode) {
        drawNode->clear();
        drawNode->drawDot(targetPosition, radius, dotColor);
        drawNode->setVisible(true);
    }

    // After teleport completes
    hide(); // reuse shared draw node without freeing it
}
```

## Notes
- This method is `const` because it does not modify the logical state of the owning object; it only manipulates the shared draw node’s visibility.
- Since `getDrawNode()` returns a singleton, `hide` affects all subsequent renderings that rely on that draw node. Future draw calls will remain hidden until the caller explicitly makes the draw node visible again.
- Because the shared draw node is not thread-safe, ensure `hide()` is invoked from the main (rendering) thread unless external synchronization is provided.

# init

# `init`

## Overview
The `init` method prepares the trajectory preview subsystem by ensuring the supporting players and draw layers exist within the current `PlayLayer`. It instantiates two off-screen “trajectory” player objects (used for path simulations), integrates the shared draw node into the debug draw hierarchy, and synchronizes the draw node’s Z order with `PlayLayer`’s existing debug node so that trajectory visuals render in the intended order relative to other debug overlays.

## Parameters
This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | `init` operates purely on the enclosing object’s state, fetching the necessary layers internally. |

## Returns
| Return Type | Description |
|-------------|-------------|
| `void`      | No return value. The method performs initialization side effects on member variables and the scene graph. |

## Exceptions / Errors
| Condition | Behavior / Impact |
|-----------|-------------------|
| `utils::get<PlayLayer>()` fails (e.g., the play layer isn’t initialized yet) | `pl` becomes `nullptr`, any dereference (e.g., `pl->m_debugDrawNode`) leads to undefined behavior or a crash. |
| `createTrajectoryPlayer()` returns `nullptr` | Subsequent usage of `m_player1`/`m_player2` is invalid and may crash when the objects are referenced. |

> **Recommendation:** Ensure the play layer is fully initialized before calling `init`, and guard against `nullptr` returns from `createTrajectoryPlayer()` if you introduce additional checks outside this method.

## Examples

### Example 1: Basic setup inside a custom manager
```cpp
void TrajectoryPreviewManager::init() {
    // Ensure the shared trajectory players and draw node are ready before any preview logic runs.
    BaseTrajectoryController::init();
    if (!m_player1 || !m_player2) {
        CCLOG("Warning: Trajectory players were not created successfully.");
        return;
    }
    auto drawNode = getDrawNode();
    if (drawNode) {
        drawNode->clear();
    }
}
```
In this example, a derived controller calls `init` to create the trajectory players and attaches the draw node. Additional safeguards log warnings if creation fails.

### Example 2: Reinitializing after a level reload
```cpp
void LevelScene::reloadTrajectoryHelpers() {
    if (m_trajectoryHelper) {
        m_trajectoryHelper->init();
        CCLOG("Trajectory helpers reinitialized for the new level.");
    }
}
```
This shows how `init` can be reused after unloading and reloading a scene to recreate the hidden players and reinsert the draw node into the fresh `PlayLayer`.

## Notes
- **PlayLayer dependency:** `init` relies on `utils::get<PlayLayer>()`. The call must occur when a `PlayLayer` instance is active; otherwise, the method dereferences a `nullptr`.
- **Player creation:** Both `m_player1` and `m_player2` are assigned by calling `createTrajectoryPlayer()`, which returns hidden player objects configured for trajectory previews. These players remain off-screen and do not interfere with the actual gameplay.
- **Draw node integration:** The method attaches the shared draw node returned by `getDrawNode()` to the parent of `PlayLayer::m_debugDrawNode`, matching its Z order so trajectory visuals align correctly with other debug overlays.
- **Scene graph ownership:** The draw node is not manually retained here; it relies on Cocos2d’s parent-ownership model established by `addChild(...)`. Ensure no other code prematurely removes or releases the draw node.
- **Idempotence:** Calling `init` multiple times will reassign `m_player1`/`m_player2` and reattach the draw node. If these members were previously used elsewhere, ensure previous instances are cleaned up or safely overwritten before reinitialization to avoid leaks or double-addition to the scene graph.

# isSimulating

```markdown
# `isSimulating`

```cpp
bool isSimulating() const;
```

---

## Overview

The `isSimulating` method provides a simple, constant-time query to determine whether the simulation engine (or any class managing a simulation state) is currently running. It does not modify any internal state and will safely report the status of the private flag `m_simulating`.

---

## Declaration

```cpp
bool isSimulating() const {
    return m_simulating;
}
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| ‒         | ‒    | ‒           |

---

## Returns

| Return Type | Description                                       |
|:-----------:|:--------------------------------------------------|
| `bool`      | `true` if the simulation is active/running;        |
|             | `false` if the simulation is stopped/inactive.     |

---

## Exceptions / Errors

This method is guaranteed **not** to throw any exceptions. It is a `noexcept`-safe query (even if not explicitly marked `noexcept` in the signature) and has no failure modes.

---

## Examples

### Example 1: Guarding the Simulation Loop

```cpp
class Simulator {
public:
    void start();
    void step();
    void stop();
    bool isSimulating() const;

private:
    bool m_simulating = false;
};

// ----------------------------------------------------

Simulator engine;
engine.start();

while (engine.isSimulating()) {
    // Advance the simulation by one step
    engine.step();
}

engine.stop();
```

In this example, `isSimulating()` is used as the loop condition to drive the simulation forward until it is explicitly stopped.

---

### Example 2: Updating a GUI Status Indicator

```cpp
#include <iostream>
#include <thread>
#include <chrono>

// Assume Simulator as defined above
void renderStatus(const Simulator& sim) {
    if (sim.isSimulating()) {
        std::cout << "[Status] Simulation Running\n";
    } else {
        std::cout << "[Status] Simulation Paused/Stopped\n";
    }
}

int main() {
    Simulator sim;
    sim.start();

    // Poll and display status for 5 iterations
    for (int i = 0; i < 5; ++i) {
        renderStatus(sim);
        std::this_thread::sleep_for(std::chrono::milliseconds(500));
    }

    sim.stop();
    renderStatus(sim);
    return 0;
}
```

This example demonstrates how a UI or console application might periodically check `isSimulating()` to update a status indicator.

---

## Notes

- **Implementation simplicity**:  
  The method simply returns the private member variable `m_simulating`, making it an _inline_, constant‑time (O(1)) operation with no side effects.
  
- **Const‑correctness**:  
  Declared as `const`, it guarantees no modification to the object’s state.
  
- **Thread‑safety considerations**:  
  If `Simulator` (or the containing class) is accessed from multiple threads, ensure proper synchronization around writes and reads of `m_simulating`. In a multi‑threaded context, you may want to make `m_simulating` an `std::atomic<bool>` or protect accesses with a mutex to avoid data races.
  
- **No error conditions**:  
  Because this is a simple flag query, there are no runtime error or exception conditions to handle — it always returns a valid boolean value.

---

_End of documentation for `isSimulating`._
```

# isSimulationDead

# `isSimulationDead` Function Documentation

---

## Overview

The `isSimulationDead` method is a member of a simulation controller class (e.g., a game or physics simulator). It checks whether the simulation should be marked as “dead” for a given player. If the simulation is currently running and the specified player matches one of the two tracked players, the method sets an internal flag (`m_simulationDead`) to `true` and returns `true`. Otherwise, it returns `false` without modifying the flag.

---

## Function Signature

```cpp
bool isSimulationDead(PlayerObject* player);
```

---

## Parameters

| Parameter       | Type               | Description                                                                                   |
|-----------------|--------------------|-----------------------------------------------------------------------------------------------|
| `player`        | `PlayerObject*`    | Pointer to the player object to test. The method compares this pointer against the two players currently in the simulation (`m_player1` and `m_player2`). |

---

## Return Value

| Type    | Description                                                                                         |
|---------|-----------------------------------------------------------------------------------------------------|
| `bool`  | Returns `true` if:
  1. The simulation is active (`m_simulating == true`), **AND**
  2. The provided `player` matches either `m_player1` or `m_player2`.  
Returns `false` otherwise. |

---

## Exceptions / Errors

- **No exceptions** are thrown by this method.
- The method does **not** perform null-pointer validation on `player`.  
  - Passing a null or invalid pointer that happens to equal `m_player1` or `m_player2` leads to undefined behavior outside normal logic.
  - It is the caller’s responsibility to ensure `player` is a valid pointer or handle the null check prior to invoking `isSimulationDead`.

---

## Examples

Below are two practical usage examples. In both cases, assume this method lives inside a class named `SimulationController`, which manages simulation state and player objects.

### Example 1: Marking a Player’s Simulation as Dead

```cpp
#include "SimulationController.h"
#include "PlayerObject.h"

// ... somewhere in your application ...

SimulationController simCtrl;
PlayerObject* alice = new PlayerObject("Alice");
PlayerObject* bob   = new PlayerObject("Bob");

// Initialize simulation with two players
simCtrl.startSimulation(alice, bob);

// Later in game logic, check if Alice’s simulation should die
if (simCtrl.isSimulationDead(alice)) {
    std::cout << "Alice's simulation has died. Cleaning up...\n";
    simCtrl.handlePlayerExit(alice);
}
```

### Example 2: No Effect When Simulation Is Not Active or Player Is Untracked

```cpp
#include "SimulationController.h"
#include "PlayerObject.h"

SimulationController simCtrl;
PlayerObject* charlie = new PlayerObject("Charlie");

// Simulation not started yet, or Charlie is not one of the tracked players
bool wasDead = simCtrl.isSimulationDead(charlie);

if (!wasDead) {
    std::cout << "Simulation still running or player not tracked.\n";
}
```

---

## Notes

- **Side Effect**  
  Calling `isSimulationDead` may modify the internal flag `m_simulationDead` if the conditions are met. Subsequent calls or status checks can observe this change.
  
- **Member Variables Used**  
  - `m_simulating` (bool): Indicates whether the simulation is currently active.  
  - `m_player1`, `m_player2` (`PlayerObject*`): The two players involved in the simulation.  
  - `m_simulationDead` (bool): Internal flag set to `true` when the simulation for a valid player is marked dead.
  
- **Thread Safety**  
  This method is **not** thread-safe. If your application is multithreaded, ensure external synchronization when calling `isSimulationDead` or when reading/writing related member variables.
  
- **Null-Check Responsibility**  
  The caller should ensure `player` is valid (non-null and properly initialized) before invocation. This function assumes that pointers are compared only for identity, not ownership or lifetime management.

---

*Document Version: 1.0*  
*Last Updated: YYYY-MM-DD*

# iterateForPlayer

```markdown
# `iterateForPlayer`

## Overview
`iterateForPlayer` simulates a player's movement for a fixed number of physics steps and visualizes the resulting trajectory. It temporarily hides the player, advances the simulation while optionally applying a jump button press/release once, logs movement segments into a shared trajectory draw node, and finally renders any additional debugging overlays associated with that player. This helper is typically used for visualizing prospective player movement (e.g., to show how a jump will arc) or for debugging collision responses over a short simulated span.

## Parameters

| Name        | Type            | Description |
|-------------|-----------------|-------------|
| `player`    | `PlayerObject*` | Pointer to the player whose trajectory should be simulated. The function assumes the object is valid and manages its visibility, collision logging, and updates for the duration of the simulation. |
| `down`      | `bool`          | Determines whether a jump button press (`true`) or release (`false`) should be simulated during this trajectory. The action is applied exactly once in the simulation loop, when no other button press is currently tracked for the specified player. |
| `isPlayer2` | `bool`          | Indicates whether `player` represents the second player (versus player one). This flag controls which internal player-button-press state (`m_player1Pressed` vs. `m_player2Pressed`) is checked before injecting the simulated jump action. |

## Returns
- **Type:** `void`
- **Description:** This function performs its work through side effects (updating the given player, drawing segments, and invoking `drawForPlayer` for debug rendering). It does not return a value.

## Exceptions / Errors
- **Null pointer dereference:** If `player == nullptr`, the function will crash when attempting to access player methods (`setVisible`, `getPosition`, `update`, etc.). Callers must ensure the pointer is valid.
- **Simulation dependencies:** The method assumes `utils::get<PlayLayer>()` successfully returns a valid `PlayLayer*`. If this lookup fails, the subsequent `checkCollisions` call will lead to undefined behavior.
- **Fatal simulation flag:** If `m_simulationDead` becomes `true` (set elsewhere by collision handling or player state), the loop terminates early. This is not an exception but a built-in safety check to stop drawing once the simulated player would have “died”.

## Examples

### Example 1: Showing a jump trajectory preview for player one
```cpp
void HUDLayer::showJumpPreview(PlayerObject* player)
{
    if (!player)
        return;

    // Simulate a jump trajectory to show on-screen
    iterateForPlayer(player, true /* down */, false /* player one */);
}
```
*Use case: draw a preview arc when the player is about to jump, enabling the user to anticipate landing positions.*

### Example 2: Comparing button states for both players
```cpp
void DebugLayer::visualizePlayerButtons(PlayerObject* playerOne, PlayerObject* playerTwo)
{
    iterateForPlayer(playerOne, true, false);  // simulate jump press for player one
    iterateForPlayer(playerTwo, false, true);  // simulate jump release for player two
}
```
*Use case: simultaneously visualize how toggling button states affects each player’s trajectory without disrupting the real game state.*

## Notes
- The simulation runs for a configurable number of iterations (`player.showtrajectory.iterations`, defaulting to 300), using a shared `PlayLayer` retrieved via `utils::get`.
- Each loop iteration:
  1. Captures the player’s current position for drawing purposes.
  2. Clears prior collision logs through `resetCollisionLog`.
  3. Runs `checkCollisions` for updated physics/collision state.
  4. Optionally injects a single press or release of the jump button if no player button input is already tracked.
  5. Advances the player state using `player->update(m_frameDt)`.
  6. Appends a line segment between the initial and updated positions to the shared trajectory draw node (`getDrawNode`), color-coded green for simulated button presses and red for releases.
- When `m_simulationDead` becomes `true`, the loop exits immediately to avoid drawing invalid trajectories (e.g., after a simulated death caused by collisions).
- After the loop completes, `drawForPlayer` is invoked to render any additional hitbox overlays, ensuring the trajectory visualization is accompanied by context-aware debug information.
- The shared draw node (`getDrawNode()`) is expected to persist between calls; the function relies on that singleton to batch trajectory segments without reallocating draw nodes every frame.
- Because the player is hidden at the start (`setVisible(false)`), this method is suitable for off-screen or overlay rendering, but it must be used carefully if the real player should remain visible.

# quit

# `quit`

---

## Overview

The `quit` member function cleanly resets the internal player pointers of a game/session object, effectively removing any references to the current players without deallocating the underlying memory. After calling `quit()`, both `m_player1` and `m_player2` are set to `nullptr`, putting the object into a “no active players” state.

```cpp
void quit() {
    m_player1 = nullptr;
    m_player2 = nullptr;
}
```

---

## Function Signature

```cpp
void quit();
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| *(none)*  | —    | This function does not accept any arguments. |

---

## Returns

| Return Type | Description                           |
| ----------- | ------------------------------------- |
| `void`      | Does not return a value.              |

---

## Exceptions / Errors

This function does not throw exceptions and does not perform any error checking:

- **No null-checks needed:** Setting a raw or smart pointer to `nullptr` is safe even if it was already `nullptr`.  
- **No side-effects on memory:** It does not deallocate or delete the memory pointed to by `m_player1`/`m_player2`. If you need to free resources, ensure you handle that separately (e.g., via smart pointers or explicit `delete`).

---

## Examples

### Example 1: Basic Usage in a Game Session

```cpp
class GameSession {
public:
    GameSession(Player* p1, Player* p2)
        : m_player1(p1), m_player2(p2) {}

    void quit() {
        m_player1 = nullptr;
        m_player2 = nullptr;
    }

    bool hasActivePlayers() const {
        return m_player1 != nullptr && m_player2 != nullptr;
    }

private:
    Player* m_player1;
    Player* m_player2;
};

// Usage:
Player* alice = new Player("Alice");
Player* bob   = new Player("Bob");
GameSession session(alice, bob);

if (session.hasActivePlayers()) {
    // Players are in the session
    session.quit();  // Remove both players from the session
}

delete alice;
delete bob;
```

### Example 2: Calling `quit()` in a Cleanup Routine

```cpp
void shutdownGame(GameSession& session) {
    // Perform any logging or score-saving here...
    // Finally, remove player references to mark session as closed.
    session.quit();

    // Now session.hasActivePlayers() == false
    // Safe to destroy or reuse the session object
}

int main() {
    Player* p1 = new Player("Carol");
    Player* p2 = new Player("Dave");
    GameSession game(p1, p2);

    // ... gameplay happens ...

    shutdownGame(game);

    delete p1;
    delete p2;
    return 0;
}
```

---

## Notes

- **Idempotency:** Calling `quit()` multiple times is safe. Once the pointers are `nullptr`, subsequent calls have no effect.
- **Resource Management:** `quit()` does **not** delete or free the memory for `m_player1`/`m_player2`. If your design requires automatic lifetime management, consider using smart pointers (e.g., `std::unique_ptr` or `std::shared_ptr`) and resetting them instead.
- **Thread Safety:** If your class is accessed from multiple threads, ensure proper synchronization around `quit()` and any functions that read or write `m_player1`/`m_player2`.
- **State Implications:** After `quit()` is called, any method relying on valid player pointers should either:
  1. Check for `nullptr` before use, or  
  2. Require re-initialization of the players via a factory/reset method.

---

*End of Documentation*

# resetCollisionLog

# resetCollisionLog

```cpp
/// Clears all recorded collision entries in each directional log of the PlayerObject.
void resetCollisionLog(PlayerObject* self) const;
```

---

## Overview

The `resetCollisionLog` function clears all stored collision records for a given `PlayerObject`. It removes every entry in each of the four directional collision logs (top, bottom, left, right), effectively resetting the collision history for the player. This can be useful when restarting a level, respawning the player, or whenever you want to purge past collision data before processing new physics or game‑logic events.

---

## Function Signature

| Access Specifier | Return Type | Method Name         | Parameters               | Qualifier |
|:----------------:|:-----------:|:--------------------|:-------------------------|:---------:|
|   `public`       | `void`      | `resetCollisionLog` | `PlayerObject* self`     | `const`   |

---

## Parameters

| Parameter         | Type               | Description                                                                 |
|-------------------|--------------------|-----------------------------------------------------------------------------|
| `self`            | `PlayerObject*`    | A pointer to the `PlayerObject` instance whose collision logs will be cleared. Must not be `nullptr`.            |

---

## Returns

| Return Type | Description                      |
|:-----------:|:---------------------------------|
| `void`      | This function does not return a value. |

---

## Exceptions / Errors

This function does **not** explicitly throw any exceptions. However, to avoid undefined behavior:

- **Precondition**: `self` must be a valid pointer to a properly constructed `PlayerObject` instance.
- **Null‐check**: Invoking this method with `self == nullptr` will result in undefined behavior (likely a crash). It is the caller’s responsibility to ensure that `self` is not null.

---

## Examples

### Example 1: Resetting Logs on Level Restart

```cpp
#include "PlayerObject.h"

void onLevelRestart(PlayerObject* player)
{
    if (!player) {
        // Handle error: invalid player pointer
        return;
    }

    // Clear any previous collision history before starting fresh
    player->resetCollisionLog(player);

    // Continue with level initialization...
}
```

### Example 2: Clearing Collision History on Player Respawn

```cpp
#include "GameEvents.h"
#include "PlayerObject.h"

// Event handler that fires when the player respawns
void onPlayerRespawn(GameEventContext& context)
{
    PlayerObject* player = context.GetPlayerObject();
    if (player)
    {
        // Reset all directional collision logs so old contacts aren't processed
        player->resetCollisionLog(player);

        // Additional respawn logic (reset position, health, etc.)
        player->setPosition(startingPosition);
        player->setHealth(player->getMaxHealth());
    }
}
```

---

## Notes

- **Directional Logs**: Internally, the `PlayerObject` maintains four separate collision logs:
  - `m_collisionLogTop`
  - `m_collisionLogBottom`
  - `m_collisionLogLeft`
  - `m_collisionLogRight`
- Each of these is typically a container (e.g., a list or vector of collision entries). Calling `removeAllObjects()` on each clears out old collision entries.
- Because this method is marked `const`, it does not modify the logical state of the object beyond clearing its collision logs (which are considered auxiliary or cache data).
- Use this function sparingly in performance‑critical loops; clearing large logs frequently can incur allocation/deallocation overhead. If collision logs grow large, consider batching or throttling reset calls.
- Always ensure that there are no outstanding pointers or references into the cleared logs before calling this method to avoid dangling references.

# setFrameDelta

# `setFrameDelta`

Adjusts the internal frame‐delta (`m_frameDt`) based on the raw delta time (`dt`) and the current game’s time‑warp factor. This allows the game logic to run at variable speeds (e.g., slow motion, fast forward) by scaling the reported frame time.

---

## Synopsis

```cpp
void setFrameDelta(float dt);
```

---

## Overview

`setFrameDelta` fetches the global `PlayLayer` instance, reads its `m_gameState.m_timeWarp` factor, and divides the provided raw delta time (`dt`) by that factor. The result is stored in the class member `m_frameDt`, which is subsequently used throughout the game loop to advance animations, physics, and other time‐dependent systems at the adjusted speed.

---

## Parameters

| Name | Type  | Description                                                                                   |
|:-----|:------|:----------------------------------------------------------------------------------------------|
| `dt` | `float` | The unmodified elapsed time (in seconds) since the last frame or update call.                |

---

## Returns

| Type  | Description                                           |
|:------|:------------------------------------------------------|
| `void` | Does not return a value; updates internal `m_frameDt`. |

---

## Exceptions / Errors

Although this function does not use C++ exception semantics, be aware of the following potential runtime issues:

| Condition                                  | Possible Consequence                     |
|:-------------------------------------------|:-----------------------------------------|
| `PlayLayer` instance not yet initialized   | Dereferencing a null pointer ⇒ crash      |
| `pl->m_gameState.m_timeWarp == 0.0f`       | Division by zero ⇒ undefined behavior      |
| `pl->m_gameState.m_timeWarp < 0.0f`        | Negative time scaling ⇒ unexpected logic   |

**Recommendation:** Ensure that the `PlayLayer` and its `m_gameState.m_timeWarp` factor are properly initialized and strictly positive before calling `setFrameDelta`.  

---

## Usage Examples

### Example 1: Standard 60 FPS Update

```cpp
// Assuming this is called once per frame in your main loop:
float rawDelta = 1.0f / 60.0f;  // ~0.0166667 seconds (60 FPS)
frameManager.setFrameDelta(rawDelta);

// Internally, if m_timeWarp == 1.0f (normal speed),
// frameManager.m_frameDt will be ~0.0166667.
updateGameLogic(frameManager.getFrameDelta());
renderFrame();
```

### Example 2: Slow‐Motion (0.5× Speed) Effect

```cpp
// Enable slow motion (half speed)
PlayLayer* pl = utils::get<PlayLayer>();
pl->m_gameState.m_timeWarp = 0.5f;

float rawDelta = 1.0f / 60.0f;
frameManager.setFrameDelta(rawDelta);

// Internally, dt is divided by 0.5, so m_frameDt becomes ~0.0333334
// (twice the real‐time step), producing slow‐motion visuals.
updateGameLogic(frameManager.getFrameDelta());
```

### Example 3: Fast‐Forward (2× Speed) Effect

```cpp
// Enable fast-forward (double speed)
utils::get<PlayLayer>()->m_gameState.m_timeWarp = 2.0f;

float rawDelta = 1.0f / 60.0f;
frameManager.setFrameDelta(rawDelta);

// Internally, dt is divided by 2.0, so m_frameDt becomes ~0.0083333,
// making game logic run twice as fast.
updateGameLogic(frameManager.getFrameDelta());
```

---

## Notes & Implementation Details

- **Global Access**:  
  This function relies on a global (or singleton) access pattern via `utils::get<PlayLayer>()`. Ensure that `PlayLayer` is created and registered with `utils` before invoking `setFrameDelta`.

- **Time‐Warp Factor**:  
  The `m_timeWarp` variable in `m_gameState` controls how game time is scaled:
  - `1.0f` → Normal speed  
  - `< 1.0f` → Slow motion  
  - `> 1.0f` → Fast forward  

- **Precision Considerations**:  
  Extreme `m_timeWarp` values (very close to zero or very large) may lead to floating‑point precision issues. It is advisable to clamp the time‑warp factor to a reasonable range (e.g., `[0.1f, 5.0f]`).

- **Thread Safety**:  
  If your game engine is multi‑threaded, ensure proper synchronization around reads/writes to `m_gameState.m_timeWarp` and `m_frameDt`.

- **Integration**:  
  After calling `setFrameDelta`, use `m_frameDt` (or a getter) consistently throughout your update logic to preserve a coherent time scale across animations, physics steps, and AI routines.

---

*Document generated by the Engineering Documentation Team.*

# simulate

```markdown
# `simulate`

## Overview
The `simulate` method drives an in-place, frame‑accurate jump‑simulation for one or two players by propagating “jump” inputs and rendering their predicted trajectories. It is typically used to preview jump arcs, drive ghost/replay mechanics, or mirror AI/player input without committing to the actual game state. Internally, it:

1. Retrieves the active `PlayLayer`.
2. Sets a simulation flag to disable side‑effects on actual gameplay.
3. Clears any previous trajectory drawings.
4. Invokes `simulateForPlayer` for the primary player (and, if in dual mode, the secondary player).
5. Restores the simulation flag.

---

## Declaration
```cpp
void simulate();
```

---

## Parameters
This method takes **no** parameters.

---

## Returns
- **Return Type:** `void`  
- **Description:** Does not return a value; all work is performed via side‑effects on member state and the shared draw node.

---

## Exceptions / Errors
- **Early Exit:**  
  - If no `PlayLayer` can be retrieved (`utils::get<PlayLayer>()` returns `nullptr`), the method returns immediately with no effect.
- **No Exceptions:**  
  - This function does not throw C++ exceptions; callers can safely invoke it without try/catch blocks.

---

## Examples

### Example 1: Basic trajectory preview in a single‑player context
```cpp
// Within your game loop or input‑handling update:
void MyController::update(float dt) {
    // Preview the jump trajectory before the player actually presses “jump”
    m_trajectorySimulator->simulate();
    
    // ... other update logic ...
}
```
This example shows how to call `simulate()` each frame to continuously update the anticipated jump path for the local player.

---

### Example 2: Dual‑mode (split‑screen or ghost) trajectory simulation
```cpp
void GhostModeManager::updateTrajectories() {
    // In dual‑player or replay mode, we want to preview both players' jumps
    m_trajectorySimulator->simulate();
    
    // The simulator will automatically detect dual mode in PlayLayer
    // and run simulateForPlayer for both primary and secondary players.
}
```
Here, if `PlayLayer::m_gameState.m_isDualMode` is `true`, `simulate()` will drive both player trajectories in one call.

---

## Notes
- **Simulation Flag (`m_simulating`):**  
  Setting `m_simulating = true` informs dependent subsystems (e.g., input handlers) that all state changes are for preview/ghost purposes and should not alter live gameplay state. It is reset to `false` at the end.
- **Draw Node Usage:**  
  Before each simulation pass, `getDrawNode()->clear()` wipes the shared `TrajectoryDrawNode`. Trajectories rendered by `simulateForPlayer` will be drawn onto this node.
- **Dependence on `simulateForPlayer`:**  
  The heavy lifting of mirroring jump inputs and rendering per‑player trajectories is performed by `simulateForPlayer`. Ensure that remains stable and correctly handles `nullptr` guards.
- **Main‑Thread Requirement:**  
  Both `utils::get<PlayLayer>()` and `getDrawNode()` are not thread‑safe. Call `simulate()` only on the game’s main/update thread.
- **Non‑Persistent:**  
  All simulation effects (button presses, trajectory lines) are transient. No permanent game logic is advanced by this method.

---

*See also:*  
- [simulateForPlayer](#simulateforplayer)  
- [getDrawNode](#getdrawnode)  
```

# simulateForPlayer

# `simulateForPlayer`

## Overview
`simulateForPlayer` is a thin helper that mirrors a single player’s jump button state onto two other `PlayerObject` instances, typically used for replay, ghost, or AI systems that need to remain in sync with an active player. Internally, it calls `buttonForPlayer` twice: once to push the button on the first replicated player (passing `true` for the `down` flag) and once to release it on the second replicated player (`down` = `false`). This arrangement lets you simultaneously simulate press and release actions for two observers while relying on `buttonForPlayer` to synchronize positions, velocities, gravity modifiers, ground state, and any custom hooks.

## Parameters

| Name        | Type             | Description |
|-------------|------------------|-------------|
| `player`    | `PlayerObject*`  | Primary target player whose state will be driven by `playerBase` (e.g., a ghost or clone that should jump). |
| `player2`   | `PlayerObject*`  | Secondary target player that should mirror the release state of `playerBase` (e.g., an alternating view or another ghost). |
| `playerBase`| `PlayerObject*`  | Source player whose attributes and jump input are being simulated. |

## Returns
- **Type:** `void`  
- **Description:** Performs in-place synchronization via `buttonForPlayer`. No value is returned.

## Exceptions / Errors
- This function does not throw exceptions.
- Any null-pointer protection happens inside `buttonForPlayer`, so if any of the pointers are `nullptr`, no action is taken and no state changes occur.

## Examples

### Example 1: Driving Replays for Two Ghosts
```cpp
PlayerObject* recordedPlayer = utils::get<PlayLayer>()->m_player1;
PlayerObject* ghostA = /* retrieved replay clone */;
PlayerObject* ghostB = /* another clone */;

// Synchronize both ghosts with the live input for visualization or debugging.
simulateForPlayer(ghostA, ghostB, recordedPlayer);
```

### Example 2: AI Training Harness
```cpp
PlayerObject* aiCandidate = aiLayer->getCandidatePlayer();
PlayerObject* monitorClone = monitoringLayer->getMonitorPlayer();
PlayerObject* humanPlayer = utils::get<PlayLayer>()->m_player1;

// Mirror the human player’s jump press and release onto the AI candidate and monitor clone.
simulateForPlayer(aiCandidate, monitorClone, humanPlayer);
```

## Notes
- `simulateForPlayer` is entirely dependent on `buttonForPlayer`, so all attribute synchronization (position, velocity, gravity, ground state) and jump-button logic originates from that function.
- Because `buttonForPlayer` checks whether `playerBase` is Player 2 (using `utils::get<PlayLayer>()->m_player2`) to determine which input flags to evaluate, ensure `playerBase` references the correct player before calling `simulateForPlayer`.
- The two calls (`down = true` and `down = false`) allow you to simulate both press and release logic in a single frame; adjust usage if you only need one of those actions.
- Any extended behavior—such as logging, frame-by-frame playback, or rendering ghost trails—can be implemented via the `iterateForPlayer` hook that `buttonForPlayer` invokes.