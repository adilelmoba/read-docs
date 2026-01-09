# $modify

```markdown
# `$modify` Hook on `PlayLayer`

## Overview
`$modify` is a specialized hook class that extends `PlayLayer` to intercept and customize the player destruction flow (typically triggered when the player collides with a deadly object). It implements noclip-related logic such as dynamically applying a visual tint to indicate a protected state, optionally preventing the player from dying based on configurable accuracy/death limits, and tracking temporary noclip-related state for UI and other logic. The hook also provides tint lifecycle management and resets internal state whenever the level is restarted.

## Parameters
This hook has no direct parameters exposed via a single method call; instead, it responds to the `destroyPlayer`, `postUpdate`, and `resetLevel` lifecycle methods inherited from `PlayLayer`. However, it consumes the following configuration keys internally:

| Configuration Key | Type | Description |
| --- | --- | --- |
| `player.noclip` | `bool` | Whether the noclip protection is enabled globally. |
| `player.noclip.p1` / `player.noclip.p2` | `bool` | Whether noclip applies to player 1 and/or player 2. |
| `player.noclip.acclimit.toggle` | `bool` | Whether accuracy limits should gate noclip protection. |
| `player.noclip.acclimit` | `float` | The minimum accuracy required to keep noclip alive. |
| `player.noclip.deathlimit.toggle` | `bool` | Whether a death count should gate noclip protection. |
| `player.noclip.deathlimit` | `int` | The maximum number of deaths allowed before noclip is disabled. |
| `player.noclip.tint` | `bool` | Whether to show a tint when noclip would have triggered a death. |
| `player.noclip.color` | `gui::Color` | The tint color to apply. |
| `player.noclip.opacity` | `float` | Tint opacity scaling (0-100 range). |
| `player.noclip.time` | `float` | Duration over which the tint fades out. |

Temporary state values read/written via `config::getTemp`:
- `noclipAccuracy` (`float`)
- `noclipDeaths` (`int`)
- `noclipDying` (`bool`)

## Returns
Each overridden method behaves like the original `PlayLayer` implementation:
- `destroyPlayer`: Either prevents the player from dying (by returning early) or falls back to `PlayLayer::destroyPlayer`, which triggers the normal death routine.
- `postUpdate`: Returns nothing; it performs tint and noclip-state updates before calling `PlayLayer::postUpdate`.
- `resetLevel`: Returns nothing; it resets noclip state and calls `PlayLayer::resetLevel`.

## Exceptions/Errors
This hook does not explicitly throw exceptions. All interactions rely on safe configuration reads and pointer checks:
- Validates `m_anticheatSpike` to avoid anti-cheat conflicts.
- Lazily instantiates the tint layer only when tinting is enabled and ensures UI layer availability before parenting the tint node.

## Examples

### Example 1: Preventing a Death with Tint Feedback
When noclip is enabled for player 1 and a death would normally occur, `destroyPlayer` is intercepted:
```cpp
if (config::get<bool>("player.noclip", false) &&
    config::get<bool>("player.noclip.p1", true) && player == m_player1) {
    fields->m_wouldDieFrame = true;
    fields->m_wouldDie = true;
    fields->m_tintTimer = 0.f;
    // The actual PlayLayer::destroyPlayer call is skipped,
    // so the player survives and the tint is prepared in postUpdate.
}
```
`postUpdate` then reads these flags to fade the tint in/out, providing a visual cue that noclip saved the player.

### Example 2: Respecting Accuracy/Death Limits
If accuracy or death limits are configured and exceeded, the hook defers the kill to the original `PlayLayer` implementation:
```cpp
if (config::get<bool>("player.noclip.acclimit.toggle", false)) {
    auto acc = config::getTemp<float>("noclipAccuracy", 100.f);
    if (acc < config::get<float>("player.noclip.acclimit", 95.f))
        return PlayLayer::destroyPlayer(player, object);
}
if (config::get<bool>("player.noclip.deathlimit.toggle", false)) {
    auto deaths = config::getTemp<int>("noclipDeaths", 0);
    if (deaths >= config::get<int>("player.noclip.deathlimit", 2))
        return PlayLayer::destroyPlayer(player, object);
}
```
This ensures that configurable limits can still trigger a legitimate player death despite noclip being active.

## Notes
- Tint Lifecycle: The tint node is created lazily on the first relevant death event to avoid unnecessary UI nodes. It uses `cocos2d::CCLayerColor` for fast color blending and is parented to either the custom Eclipse UI layer or the default `m_uiLayer`.
- Tint Animation: Two modes exist:
  1. **Instant tint** (`player.noclip.time == 0`): Opacity ramps in/out in discrete steps of `0.25` per frame.
  2. **Timed fade** (`player.noclip.time > 0`): Opacity interpolates smoothly over the configured duration, reset once the duration elapses.
- Reset Behavior: On `resetLevel`, all noclip state is cleared, tint opacity is reset, and temporary death counters are zeroed to ensure a fresh start for the next level.
- Anti-cheat compatibility: The hook explicitly bypasses noclip logic when the triggering object is `m_anticheatSpike`, letting the base class handle the collision to prevent false positives in automated systems.
- Thread safety and hook integrity are maintained via `ENABLE_SAFE_HOOKS_ALL()` (macro assumed to provide necessary synchronization or guard logic for the hooking mechanism).
- Tint opacity values are clamped at zero to avoid unintended negative alpha, ensuring consistent rendering behavior.

This hook enables configurable noclip protections while still giving visual feedback and respecting safety limits defined by the player configuration.
```

# destroyPlayer

# `destroyPlayer`

## Overview
`destroyPlayer` is an override of the base `PlayLayer::destroyPlayer` method that selectively prevents a player from being destroyed (i.e., “dying”) under configurable noclip conditions. It adds guardrails such as anticheat checks, accuracy/death limits, and optional noclip tint visualization, while still deferring to the base implementation when noclip is disabled or constraints are exceeded.

## Parameters
| Name     | Type          | Description |
|----------|---------------|-------------|
| `player`  | `PlayerObject*` | Pointer to the player object that is about to be destroyed. |
| `object`  | `GameObject*`   | Pointer to the game object responsible for the destruction (e.g., a spike or obstacle). |

## Returns
This function returns `void`. The overridden behavior may short-circuit the destruction logic, preventing the player from being destroyed when noclip protections are active and allowed for the specific player.

## Exceptions/Errors
This function does not raise exceptions directly. Any runtime failures would stem from underlying calls such as configuration lookups or layer manipulations; those are expected to be safe within the environment it operates.

## Examples

### Example 1: Player with noclip enabled survives a spike obstacle
When noclip mode is enabled via configuration (`player.noclip = true`), any destruction triggered by spikes or other objects checks whether the targeted player is allowed to survive. If so, destruction is bypassed and visual tint effects are applied.

```cpp
// Assume player1 is hit by a spike and noclip is enabled for player1
config::set("player.noclip", true);
config::set("player.noclip.p1", true);
destroyPlayer(player1, spike);
```

If `player1` is allowed to noclip, the destruction event is ignored and the tinted overlay is activated.

### Example 2: Respecting accuracy/death limits before allowing noclip
When accuracy or death limits are configured, noclip is only allowed if those thresholds have not been breached. This example ensures that after a certain number of failures, players will once again be destroyed normally.

```cpp
config::set("player.noclip", true);
config::set("player.noclip.acclimit.toggle", true);
config::set("player.noclip.acclimit", 95.f);
config::setTemp("noclipAccuracy", 90.f);
config::set("player.noclip.deathlimit.toggle", true);
config::set("player.noclip.deathlimit", 2);
config::setTemp("noclipDeaths", 1);

destroyPlayer(player2, object);
```

The method will allow the noclip override because accuracy (90) is below the limit (95) and deaths (1) are below the limit (2).

## Notes
- **Anticheat exclusion:** If the causing object is identified as `m_anticheatSpike`, the function immediately delegates to the base implementation, ensuring anti-cheat rules cannot be bypassed.
- **Configurable limits:** The method respects runtime-configurable accuracy (`player.noclip.acclimit`) and death (`player.noclip.deathlimit`) thresholds stored in temporary configuration values (`noclipAccuracy`, `noclipDeaths`).
- **Tint overlay:** When noclip tinting is enabled (`player.noclip.tint`), a red overlay layer (`CCLayerColor`) is lazily created and attached to the UI layer for visual feedback. The overlay is stored in `m_noclipTint` to avoid duplicate creation.
- **Player-specific control:** Noclip behavior can be toggled separately for player 1 and player 2 via `player.noclip.p1` and `player.noclip.p2`. Only those players will have their deaths suppressed; others fall back to standard behavior.
- **State tracking flags:** On suppression, `fields->m_wouldDieFrame`, `fields->m_wouldDie`, and `fields->m_tintTimer` are updated to signal that the player was almost destroyed, allowing other systems to react (e.g., flashing effects).
- **Fallback layering:** The tint layer attaches to an Eclipse UI menu when available, otherwise it defaults to `m_uiLayer`, ensuring compatibility across different UI contexts.

# getId

```markdown
# `getId`

Retrieves the unique identifier string for this class, which in this implementation always returns the literal `"Noclip"`.

---

## Overview

The `getId` method is a small, `const`‑qualified accessor that overrides a virtual function in the base class. It returns a pointer to a null‑terminated string literal identifying the class or feature (in this case, `"Noclip"`). The caller can use this identifier for logging, lookups, or comparisons when managing a collection of such objects.

---

## Function Signature

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Type         | Description                                                                |
| ------------ | -------------------------------------------------------------------------- |
| `const char*` | Pointer to a null‑terminated string literal. The string is `"Noclip"`. |

- The returned pointer refers to a static string literal. Do **not** attempt to free or modify this memory.
- Marked `[[nodiscard]]` to signal to the compiler (and reader) that the return value should not be discarded.

---

## Exceptions / Errors

This function is guaranteed **not** to throw exceptions and does **not** perform any dynamic memory allocation or I/O.

| Exception Type | Condition                                      |
| -------------- | ---------------------------------------------- |
| —              | —                                              |

---

## Examples

### Example 1: Simple retrieval and printing

```cpp
#include <iostream>

// Assume `NoclipCheat` inherits from a base class providing getId().
NoclipCheat cheat;
std::cout << "Cheat ID: " << cheat.getId() << "\n";
// Output:
// Cheat ID: Noclip
```

### Example 2: Using the ID for comparison in a manager loop

```cpp
#include <iostream>
#include <vector>
#include <memory>
#include <cstring>

// Assume ICheat is a base interface with a virtual getId().
std::vector<std::unique_ptr<ICheat>> cheatList;
cheatList.push_back(std::make_unique<NoclipCheat>());
// ... push other cheats

for (auto const& cheat : cheatList) {
    if (std::strcmp(cheat->getId(), "Noclip") == 0) {
        std::cout << "Activating Noclip mode\n";
        cheat->activate();
    }
}
```

---

## Notes

- **Static String Literal**: The returned C‑string is a compile‑time literal (`"Noclip"`). It lives in read‑only memory and is valid for the lifetime of the program.
- **Thread Safety**: Since it refers only to a static literal and does no mutation, this function is inherently thread‑safe.
- **Performance**: The call is extremely fast — essentially a single load of a pointer.
- **`[[nodiscard]]` Attribute**: Encourages callers to capture or use the return value, preventing silent omissions of the ID when it’s important.
- **Override**: Being an override, this implementation fulfills a contract in the base class or interface. Ensure the base signature matches exactly (including `const`‑qualification).

---

*End of documentation for `getId`.*
```

# init

```markdown
# `init`

## Overview
`init` is an override function responsible for initializing player-related configuration options within the game's GUI menu system. It ensures default values are populated for the noclip feature and builds a toggle-based configuration panel under the `"tab.player"` menu tab. This setup allows users to enable/disable noclip, configure tinting, opacity, duration, and other behavior parameters for player movement through the UI with keybindings supported where appropriate.

## Parameters
This function takes no parameters.

## Returns
- **Type**: `void`
- **Description**: The function performs initialization and configuration side effects; it does not return a value.

## Exceptions / Errors
- If `gui::MenuTab::find("tab.player")` fails (e.g., the tab does not exist), the returned pointer may be null. Callers must ensure the platform’s UI infrastructure guarantees the `"tab.player"` tab exists before `init` executes, or additional null checks should be introduced to prevent dereferencing a null pointer, which would result in undefined behavior.

## Examples

### Example 1: Standard Initialization
```cpp
// During module startup, the override triggers and populates defaults for player noclip controls.
module.init(); // Ensures all config keys exist and the player menu tab contains the noclip toggle block.
```

### Example 2: After Custom GUI Setup
```cpp
// If additional options were added to the player tab elsewhere, ensure init is invoked to merge defaults.
customGui.setupPlayerTab(); 
playerModule.init(); // Adds the noclip configuration section with defaults and keybind handling.
```

## Notes
- Default configuration values set by this function include enabling noclip for both players (`p1`/`p2`), setting default opacity (90%) and limit thresholds (acceleration 95%, death limit 2).
- The menu section created includes multiple option types: toggles, float/int toggles with keybind support, color components, and input floats formatted for opacity and timer settings.
- The `setDescription()` and `handleKeybinds()` calls enable richer UI behavior and quick-access controls.
- When adding new options, follow the structure used here to ensure consistent formatting, input validation (ranges and formats), and keybind integration.
- Modifying this function affects UI defaults globally, so coordinate with other systems that rely on the same config keys.
```


# isCheating

# `isCheating`

```cpp
[[nodiscard]] bool isCheating() const override;
```

---

## Overview

`isCheating` is a read‑only member function that determines whether the current player is “cheating” by combining two criteria:

1. **Noclip Mode Enabled**  
2. **At Least One Death in Noclip Mode**

This method is typically used in anti‑cheat systems or gameplay logic to track and respond to illicit player behavior (for example, moving through walls while invulnerable).

---

## Parameters

This method does **not** take any explicit parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | — |

> **Note**: It is a `const` method and marked `override`, indicating it implements a virtual interface and does not modify object state.

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `bool`      | Returns `true` if **both** of the following conditions are met:<br>• The `"player.noclip"` flag in the configuration is `true`.<br>• The temporary counter `"noclipDeaths"` is greater than zero.<br><br>Returns `false` otherwise. |

---

## Exceptions / Errors

- **Configuration Key Missing**  
  - `config::get<"player.noclip", bool>()` may throw an exception (e.g., `std::out_of_range` or a custom `ConfigKeyError`) if the `"player.noclip"` key is not registered in the configuration.
- **Type conversion errors**  
  - If the underlying stored value for `"player.noclip"` cannot be converted to `bool`, a parsing or type‑mismatch error may occur.
- **Safe default for deaths**  
  - `config::getTemp<int>("noclipDeaths", 0)` will **not** throw; it returns `0` when the `"noclipDeaths"` entry is absent or uninitialized.

---

## Examples

### Example 1: Logging when cheating is detected

```cpp
void GameSession::updatePlayerStatus() {
    if (player.isCheating()) {
        Logger::warn("[AntiCheat] Player {} has been flagged for noclip cheating.", player.getId());
        // Possibly trigger additional anti-cheat measures here...
    }
}
```

### Example 2: Penalize cheaters by resetting position

```cpp
void AntiCheatSystem::handlePlayerMovement(Player& player) {
    if (player.isCheating()) {
        // Teleport the player back to the last safe coordinate
        player.teleportTo(player.getLastSafePosition());
        // Reset the noclip-death counter to avoid repeated penalties in the same session
        config::setTemp<int>("noclipDeaths", 0);
        Notifications::send(player, "Cheating detected! Noclip has been disabled.");
    }
}
```

---

## Notes

- **`[[nodiscard]]`**  
  The attribute ensures callers do not accidentally ignore the return value—helpful in contexts where failing to check for cheating could be a security hole.
- **`override`**  
  Guarantees that `isCheating` matches a virtual function signature in a base class (e.g., `IGameRule` or `AntiCheatInterface`).
- **Configuration Dependence**  
  - **Persistent flag**: `"player.noclip"` is expected to be a persistent setting (e.g., read from `settings.ini` or a server configuration).  
  - **Temporary counter**: `"noclipDeaths"` is an ephemeral value that you should manually reset (via `config::setTemp`) when appropriate, such as on player respawn or session end.
- **Thread Safety**  
  Access to the configuration system (`config::get` / `config::getTemp`) must be synchronized if your engine is multithreaded and players or the config system can be accessed concurrently.

---

*Document generated on &lt;Date&gt; by [YourName], Expert Software Engineer.*

# postUpdate

```markdown
# `postUpdate`

## Overview
`postUpdate` is an overridden update hook invoked once per frame that finalizes the state of the player layer after the main update logic has run. It manages noclip-related visual cues—specifically tint opacity—based on player death conditions, and ensures the game's transient configuration flag `noclipDying` is kept in sync with the player’s imminent death state. After handling the noclip behavior, it delegates to the base class `PlayLayer::postUpdate` to maintain standard post-update semantics.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `dt` | `float` | Time elapsed since the last frame, used to interpolate tint transitions when a noclip event occurs with a non-zero tint duration. |

## Returns
`void`  
No return value. The method performs side effects on player and configuration state.

## Exceptions / Errors
There are no explicit exceptions thrown by this method. However, it assumes that the following pointers and configuration entries are valid:
- `m_fields.self()` must return a valid struct/object containing the necessary state (e.g., `m_wouldDie`, `m_noclipTint`).
- `m_player1` must be non-null and accessible.
- Config values for keys like `"player.noclip.opacity"` and `"player.noclip.time"` must be retrievable; missing keys fall back to provided defaults.

## Examples

### Example 1: Real-time tint fade when noclip death is triggered instantly
When `player.noclip.time` is configured as `0`, `postUpdate` will begin incrementing or decrementing `fields->m_tintOpacity` by `0.25` per frame depending on whether `fields->m_wouldDie` is true. This makes the screen tint instantly visible upon entering noclip with immediate fade-in/out transitions.

```cpp
config::set<float>("player.noclip.opacity", 90.f);
config::set<float>("player.noclip.time", 0.f);
// On every frame, postUpdate will now step the tint opacity up/down in chunks
// and reset m_wouldDie once the tint reaches its target opacity.
```

### Example 2: Time-based tint fade for smoother noclip transitions
By configuring a non-zero `"player.noclip.time"`, `postUpdate` will interpolate tint opacity over that duration. This allows you to have a smooth, time-based fade when the player would otherwise die while in noclip mode.

```cpp
config::set<float>("player.noclip.opacity", 80.f);
config::set<float>("player.noclip.time", 2.0f);
// postUpdate now uses dt to interpolate fields->m_tintOpacity over 2 seconds
// and resets the noclip tint state once the duration elapses.
```

## Notes
- The method sets the temporary configuration flag `"noclipDying"` to true if the player either just died or is about to die, ensuring downstream logic can react appropriately.
- Tint handling is gated by several conditions: noclip tint must be enabled via `"player.noclip.tint"`, the tint object must exist (`fields->m_noclipTint`), the player must not have completed the level, and the player must still be alive (`!m_player1->m_isDead`).
- When `player.noclip.time == 0`, opacity adjustments occur in discrete increments of `0.25`, and `fields->m_wouldDie` is immediately reset upon saturation. Otherwise, the tint fades out linearly over the configured duration, ensuring `fields->m_tintTimer` and `fields->m_tintOpacity` are reset once the transition completes.
- The method relies on `fields->m_tintOpacity` range [0, 1], but multiplies it by the configured percentage for actual opacity values. Negative values are clamped to zero to avoid invalid opacity states.
- After noclip-specific handling, `PlayLayer::postUpdate(dt)` is invoked to preserve the rest of the update chain.
```

# processCommands

## `processCommands`

### Overview
Handles noclip gameplay statistics and death-tracking logic within the `PlayLayer` context. It delegates standard command processing to the base layer, enforces reset logic when the `PlayLayer` is unavailable, tracks consecutive death frames, increments noclip death counters, enforces configurable death limits, and continuously updates noclip accuracy. This method is intended to be called once per frame to ensure accurate realtime tracking for noclip gameplay sessions.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `dt` | `float` | The delta time (in seconds) since the last frame. Used to maintain frame-independent processing and usually passed from the game loop. |

### Returns
`void`  
This method does not return a value.

### Exceptions / Errors
This method does not throw exceptions. However, it assumes:
- A valid `PlayLayer` instance can be retrieved via `utils::get<PlayLayer>()` when gameplay is active.
- Config keys such as `"player.noclip.deathlimit.toggle"` exist and are correctly typed.
No explicit error handling beyond the early exit when `PlayLayer` is unavailable.

### Examples

**Example 1: Default Frame Processing**
```cpp
float deltaTime = 0.016f; // 60 FPS
playerLayer->processCommands(deltaTime);
```
This is the typical usage within the main game loop: each frame, the `processCommands` method manages noclip-related stats while still invoking the base `GJBaseGameLayer` processing logic.

**Example 2: During Level Restart**
```cpp
void NoClipPLHook::onLevelRestart() {
    config::setTemp<int>("noclipDeaths", 0);
    config::setTemp<float>("noclipAccuracy", 100.f);
    processCommands(0.0f); // ensures stats stay reset even before next frame
}
```
Calling `processCommands` immediately after resetting stats ensures the early return logic triggers and the stats remain consistent before the next actual frame occurs.

### Notes
- The method casts `this` to `NoClipPLHook*` and accesses private/per-instance fields (such as `m_hasCompletedLevel`, `m_levelEndAnimationStarted`, and `m_fields`). Make sure `processCommands` is only invoked in the context of the expected derived class to avoid undefined behavior.
- Death tracking increments only when `m_wouldDieFrame` is true and the player was not already marked `m_deadLastFrame`; this prevents double-counting within the same death event.
- Configurable limits:
  - `"noclipDeaths"` and `"noclipAccuracy"` are temporary runtime statistics.
  - `"player.noclip.deathlimit.toggle"` and `"player.noclip.deathlimit"` control whether the player should be forcefully destroyed when a death limit is exceeded.
  - Accuracy is computed as `100 * (frames survived / total frames)` and is updated frame-by-frame when any progress has been made.
- Additional commented-out logic hints at future constraints based on accuracy (`"player.noclip.acclimit"`), but it is currently inactive.
- The method relies on the global `utils::get<PlayLayer>()` utility and assumes `m_player1`/`m_player2` pointers are valid if the players are present in the level.



# resetLevel

# `resetLevel`

---
Resets the current level’s runtime state back to its initial configuration.  
This method clears death flags, reset frame counters, removes any “noclip” tint, and zeroes the temporary “noclipDeaths” counter in the configuration. It also invokes the base class implementation (`PlayLayer::resetLevel`) to perform any framework‑level reset logic.

---

## Table of Contents

1. [Signature](#signature)  
2. [Overview](#overview)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  
8. [See Also](#see-also)  

---

## Signature

```cpp
void resetLevel();
```

---

## Overview

When a level is (re)started—either by the player retrying, moving to the next stage, or upon game-over—`resetLevel()` ensures that all transient stateful data is cleared. Specifically, it:

1. Calls the base class (`PlayLayer::resetLevel`) to perform any generic reset logic.  
2. Clears death‑related flags (`m_wouldDie`, `m_wouldDieFrame`) and resets the dead‑frame counter (`m_deadFrames`).  
3. If a “noclip” tint overlay is present, it sets its opacity to 0 and resets the tint timers/opacity trackers.  
4. Updates the temporary configuration key `"noclipDeaths"` back to 0.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | N/A         |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **None thrown explicitly.**  
- Internally, calls into `config::setTemp<int>()`; if the configuration system is uninitialized, this could trigger an assertion or runtime error depending on your engine’s config implementation.  
- Ensure that `m_fields.self()` is valid before calling — in standard usage within the PlayLayer lifecycle, it always should be.

---

## Examples

### Example 1: Simple Invocation

```cpp
// Somewhere in your game controller or state manager:
auto playLayer = GameScene::getInstance()->getPlayLayer();
if (playLayer) {
    // Restart the current level from scratch.
    playLayer->resetLevel();
}
```

### Example 2: Overriding in a Custom Subclass

```cpp
class CustomPlayLayer : public DefaultPlayLayer {
public:
    // Override to inject custom behavior before/after the default reset.
    void resetLevel() override {
        // Pre-reset logic: disable cheats, stop timers, etc.
        disableAllCheatModes();

        // Call the original reset to clear built-in state.
        DefaultPlayLayer::resetLevel();

        // Post-reset logic: log the reset event, re‑apply certain effects, etc.
        logEvent("Level was reset at game time: " + std::to_string(getGameTime()));
        applyInitialPowerUps();
    }
};
```

---

## Notes

- **Order Matters**  
  Always calls the base `PlayLayer::resetLevel()` first to ensure that any essential framework or engine‑level resets occur prior to your subclass’s logic.

- **`m_fields.self()`**  
  The code retrieves a pointer to the layer’s internal data structure (`PlayLayerFields`) via `m_fields.self()`. All field modifications (death flags, tint settings) apply to that struct.

- **Noclip Tint**  
  The check `if (fields->m_noclipTint != nullptr)` ensures safety if no tint overlay has been attached. When present, we immediately hide it by setting its opacity to 0 and resetting related timers.

- **Temporary Config**  
  Uses `config::setTemp<int>("noclipDeaths", 0)` to zero out a per‑session counter of noclip deaths. This does **not** persist across application restarts; it is strictly an in‑memory/session value.

---

## See Also

- [`PlayLayer::resetLevel()`](#) – Base implementation in the play layer hierarchy.  
- [`config::setTemp<T>(const std::string& key, T value)`](#) – Utility to set temporary configuration values.  
- [`m_fields`](#) – Container for per-instance layer data, including gameplay flags and UI overlays.  

---

*Document generated on* 2023‑10‑17 *by the Game Engine Documentation Generator.*