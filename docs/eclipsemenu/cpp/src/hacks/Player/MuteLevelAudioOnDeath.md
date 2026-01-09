# $modify

```markdown
# `$modify` (MuteLevelAudioOnDeathPOHook, PlayerObject)

> **Category:** Audio / Gameplay Hook  
> **Source:** erysedits by raydeeux (adapted and improved using 2.206’s bindings)

---

## Overview

The `$modify` hook intercepts the `PlayerObject::playerDestroyed(bool)` callback in Geometry Dash to mute or pause level audio (music and sound effects) when the player dies. It applies a number of checks (e.g. practice mode, two‑player mode, platformer vs. classic levels) to accurately reproduce or improve upon the game’s native behavior without inadvertently silencing other players’ death sounds or causing music restarts in platformer levels.

---

## Method Signature

```cpp
void PlayerObject::playerDestroyed(bool p0)
```

> **Hooked via**:  
> ```cpp
> class $modify(MuteLevelAudioOnDeathPOHook, PlayerObject) {
>     ADD_HOOKS_DELEGATE("player.mutelevelaudioondeath")
>     void playerDestroyed(bool p0) { /* … */ }
> };
> ```

---

## Parameters

| Name | Type  | Description                                                                 |
| ---- | ----- | --------------------------------------------------------------------------- |
| p0   | bool  | Original flag passed to `playerDestroyed`.<br>Typically indicates whether the player death effect should be processed in the standard way. |

---

## Return Value

```cpp
void
```

This hook does not modify the return type. In all code paths it will eventually call through to the original `PlayerObject::playerDestroyed(p0)` to ensure base‑game cleanup logic still runs.

---

## Exceptions / Errors

This hook is safe by design and does not throw exceptions. However, the following conditions are handled gracefully:

- **`PlayLayer` is null**  
  The hook bails out and forwards the call to the original method if the current `PlayLayer` cannot be obtained.
- **Unrelated PlayerObjects**  
  If the death event does not belong to `m_player1` or `m_player2`, the hook does nothing special and defers to the original logic.
- **Practice Mode without Music Sync**  
  No audio muting occurs if the level is in practice mode with music sync disabled.

---

## Behavior Details

1. **Early Exit on Missing PlayLayer**  
   If `utils::get<PlayLayer>()` returns `nullptr`, we immediately invoke the original `playerDestroyed(p0)` to avoid crashes.  
2. **Scope Restriction**  
   Only `m_player1` and `m_player2` death events are considered for muting. Deaths of other `PlayerObject` instances are ignored.  
3. **Practice Mode Handling**  
   Practice‑mode deaths do not trigger audio mute if the player has disabled practice‑music synchronization.  
4. **Music Control**  
   - **Platformer Levels:** Calls `fmod->pauseAllMusic(true)` to pause music (prevents unwanted restarts).  
   - **Classic Levels:** Calls `fmod->stopAllMusic(true)` to stop music outright.  
5. **Two‑Player Mode**  
   If `m_twoPlayerMode` is active and the death belongs to the second player (`m_player2`), we skip stopping effects a second time—this preserves the second player’s death SFX.  
6. **Sound Effects Control**  
   By default, `fmod->stopAllEffects()` is used to halt all ongoing SFX (with a note that one could revert to `stopAllEffects()` for improved accuracy).

---

## Examples

### 1. Simple Hook Initialization in Your Plugin

```cpp
#include "utils/HookMacros.hpp"
#include "PlayLayer.hpp"
#include "FMODAudioEngine.hpp"
#include "PlayerObject.hpp"

// Register the hook when your plugin initializes
void onInitialize() {
    // This macro expands to the class shown above ($modify) which hooks playerDestroyed
    ADD_HOOKS();
}
```

### 2. Customizing Behavior at Runtime

```cpp
// Suppose you want to force‑mute death audio even in practice mode
// You can override the practice‑sync flag on the PlayLayer before death occurs.

auto layer = utils::get<PlayLayer>();
if (layer) {
    layer->m_practiceMusicSync = true;  // Force sync on practice → still mutes on death
}
```

### 3. Reverting to `stopAllEffects()` for SFX Precision

```cpp
// If you prefer to call stopAllEffects() unconditionally, modify the hook:
// (Replace fmod->stopAllEffects() call in the last block with your own logic.)
fmod->stopAllEffects();
PlayerObject::playerDestroyed(p0);
```

---

## Notes & Implementation Considerations

- **Accidental SFX Muting**: The check for two‑player mode prevents double‑muting when both players die simultaneously (especially important if future mods randomize death SFX).
- **Music Restart Quirk**: Early experiments showed that `stopAllMusic()` could force‑restart platformer level themes; hence, we pause instead of stop in platformer levels.
- **Historical Context**:  
  - The hook was originally pitched in `erysedits` by raydeeux.  
  - As of October 14, 2024, `stopAllMusic()` was restored in classic levels to address a notorious death effect in level ID 110961285.
- **Extensibility**: You can adapt or extend this hook for further audio manipulations (e.g., muting only specific channels or layers based on custom flags).

---

*End of Documentation*  
```

---

**Generated by**: Expert Software Engineer Documentation Bot  
**Version**: 1.0.0  
**Date**: YYYY‑MM‑DD

# getId

# `getId`

Retrieves the unique identifier for the “Mute Level Audio On Death” feature. This identifier can be used for registration, logging, lookups, or any other place where a stable, human‑readable feature ID is required.

---

## Overview

```cpp
[[nodiscard]] const char* getId() const override;
```

- **Purpose**: Returns the static, null‑terminated string literal `"Mute Level Audio On Death"`.  
- **Use Case**: Often used when registering system hooks, plugin features, or for logging/diagnostics to ensure consistent naming across modules.

---

## Syntax

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | None        |

---

## Return Value

| Return Type     | Description                                                                                         |
|-----------------|-----------------------------------------------------------------------------------------------------|
| `const char*`   | Pointer to a static, null‑terminated string literal identifying this feature: `"Mute Level Audio On Death"`. |

- The returned pointer references a string literal with static storage duration; it must **not** be deallocated by the caller.

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions:

- It simply returns a compile‑time constant string literal.
- It does not perform any heap allocation, I/O, or other operations that could fail.

---

## Examples

### Example 1: Registering the Feature in a Plugin System

```cpp
class AudioFeature : public IFeature {
public:
    [[nodiscard]] const char* getId() const override { 
        return "Mute Level Audio On Death"; 
    }
    void initialize() override {
        PluginRegistry::instance().registerFeature(getId(), this);
    }
};

// Usage
auto* feature = new AudioFeature();
feature->initialize();  // Registers under "Mute Level Audio On Death"
```

### Example 2: Logging the Feature Identifier for Diagnostics

```cpp
void logFeatureInfo(const IFeature& feature) {
    std::cout << "Initializing feature: " << feature.getId() << std::endl;
}

// Usage
AudioFeature muteOnDeath;
logFeatureInfo(muteOnDeath);
// Output: Initializing feature: Mute Level Audio On Death
```

---

## Notes

- **`[[nodiscard]]` Attribute**  
  Ensures callers do not accidentally ignore the returned ID:
  ```cpp
  feature.getId();  // Compiler may warn: ignoring nodiscard return value
  ```
- **`override` Specifier**  
  Makes sure the signature matches a virtual base‑class method, catching mismatches at compile time.
- **Static Storage Duration**  
  The returned C‑string is a literal baked into the binary. It remains valid for the lifetime of the program.
- **Thread Safety**  
  Safe to call from multiple threads simultaneously, as it only returns a pointer to an immutable literal.
- **No Dynamic Allocation**  
  No heap or stack allocations are performed inside this method, so it is extremely lightweight.

---

*End of Documentation*

# init

```markdown
# `init()` Method Documentation

---

## Overview

The `init()` method is an override hook that runs during the initialization phase of a module or feature. Its primary responsibility is to locate the **Player** tab in the in‑game GUI and register a toggle control labeled `"player.mutelevelaudioondeath"`. This toggle, once added, will:

1. Enable or disable muting of level‐specific audio when the player dies.
2. Automatically attach a tooltip/description.
3. Support user‑customizable keybindings.

---

## Signature

```cpp
void init() override;
```

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| –    | –    | –           |

---

## Returns

| Return Type | Description                       |
|-------------|-----------------------------------|
| `void`      | No return value.                  |

---

## Exceptions / Error Handling

| Condition                                                                           | Behavior                                                                                        |
|-------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------|
| `gui::MenuTab::find("tab.player")` fails to locate the `"tab.player"` tab           | May throw an exception (e.g., `std::runtime_error` or a library‑specific “TabNotFound” exception) or returns `nullptr`, leading to a null‑pointer dereference if unchecked. |
| Chaining into `addToggle(), setDescription(), handleKeybinds()` on a null pointer   | Undefined behavior (likely a crash).                                                            |

> **Recommendation:**  
> Always ensure that the `"tab.player"` tab is registered before calling `init()`. Wrap the call in a try/catch block or validate the pointer returned by `MenuTab::find()` if the API does not throw on failure.

---

## Examples

### Example 1: Basic Feature Registration

In this example, a mod registers the “Mute Level Audio on Death” toggle under the Player tab, using default localization for description and keybinding UI.

```cpp
class MuteOnDeathFeature : public IMod {
public:
    void init() override {
        // Locate the "Player" settings tab
        auto playerTab = gui::MenuTab::find("tab.player");
        if (!playerTab) {
            throw std::runtime_error("Player settings tab not found");
        }

        // Add the toggle, apply default description, and enable keybinding support
        playerTab->addToggle("player.mutelevelaudioondeath")
                 .setDescription()        // Uses default/localized tooltip
                 .handleKeybinds();       // Enables the keybinding UI
    }
};
```

### Example 2: Custom Description & Specific Keybind ID

This example shows how to supply a custom tooltip string and an explicit keybinding identifier for more control:

```cpp
class CustomAudioControl : public IMod {
public:
    void init() override {
        auto playerTab = gui::MenuTab::find("tab.player");
        if (!playerTab) {
            throw std::runtime_error("Player settings tab not found");
        }

        playerTab->addToggle("player.mutelevelaudioondeath")
                 .setDescription("Silence all level audio when your character dies")
                 .handleKeybinds("key_mute_on_death");
    }
};
```

---

## Notes

- **Tab Lookup Timing**  
  `gui::MenuTab::find("tab.player")` must be called **after** the core GUI tabs have been registered. Invoking it too early (e.g., before GUI setup) will result in lookup failures.

- **Chaining Fluent Interface**  
  The calls to `addToggle()`, `setDescription()` and `handleKeybinds()` return references to the same toggle object, allowing for a concise fluent API.

- **Default vs. Custom Description**  
  - Calling `.setDescription()` without arguments loads a pre‑configured or localized tooltip text.  
  - Supplying a string (e.g., `.setDescription("...")`) overrides the default text.

- **Keybind Identifier**  
  - `.handleKeybinds()` without arguments uses the toggle’s internal ID as the keybind identifier.  
  - Passing a string (e.g., `.handleKeybinds("customKeybindID")`) allows you to decouple the keybind from the setting name.

- **Error Safety**  
  Always validate the pointer returned by `MenuTab::find()` or handle exceptions, to avoid null‑pointer dereferences and improve stability.

---

*Document generated by an expert software engineer to facilitate clear understanding and correct usage of the `init()` method.*  
```

# playerDestroyed

```markdown
# `playerDestroyed`

## Overview
`playerDestroyed` overrides the base `PlayerObject::playerDestroyed` cleanup logic when a player character dies. It integrates additional game-layer awareness—ensuring death handling only runs for actual player instances, respecting practice mode rules, and managing audio behavior (music and sound effects) to preserve correct playback state across different level types. This allows the game to react appropriately to player deaths while maintaining intended audio behavior.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `p0` | `bool` | Indicates whether the destruction should propagate base behavior or carry out additional cleanup. Typically corresponds to whether the player death results in a full reset/respawn with sound/music treatment. |

## Returns
`void` – No value is returned. Execution either performs additional logic (audio control and base-class call) or immediately delegates back to `PlayerObject::playerDestroyed`.

## Exceptions/Errors
There are no explicit exceptions thrown. However, the function safely short-circuits if:
- `PlayLayer` cannot be retrieved (`nullptr`), avoiding dereferences.
- The current object is not one of the recognized player controllers (`m_player1` or `m_player2`).
- The game is in practice mode with practice music sync disabled, deferring to the base class.

## Examples

### Example 1: Standard level death (Platformer)
When a player dies in a platformer level, music is paused to prevent restart issues and all effects stop before base cleanup runs:
```cpp
playerDestroyed(true); // Called from within a platformer PlayLayer context.
```
This pauses all music tracks via FMOD, stops lingering sound effects, and then calls `PlayerObject::playerDestroyed(true)`.

### Example 2: Classic level two-player death
On a classic (non-platformer) level with two players, the second player’s death avoids muting sound twice:
```cpp
playerDestroyed(false); // In a classic level with two-player mode active.
```
FMOD stops all music, but on a second-player death the function returns immediately after the check for `pl->m_player2`, allowing the first player's sound effects to continue without interruption.

## Notes
- If the `PlayLayer` or player instance is invalid or not the focused player, the method simply defers to the base `PlayerObject::playerDestroyed`.
- Practice mode with disabled music syncing skips audio muting to maintain practice-specific audio flow.
- Music handling differentiates between platformer and classic levels: platformer levels pause all music to avoid unintended restarts, while classic levels stop all music completely.
- The audio engine (FMOD) now stops effects explicitly to ensure long-running sound effects don’t persist after the death event, ensuring accurate death audio playback.
- Calling `stopAllEffects` was reintroduced to allow death SFX to play without interference from previously playing effects.

# triggerObject

```markdown
# `triggerObject`

```cpp
void triggerObject(GJBaseGameLayer* p0, int p1, gd::vector<int> const* p2);
```

---

## Overview

`triggerObject` is an override of `EffectGameObject::triggerObject` that conditionally delegates to the base‐class implementation based on three factors:

1. **PlayLayer availability** – if there is no valid `PlayLayer`, it falls back to the default behavior.  
2. **Player’s alive/dead status** – it only suppresses or forwards the effect when the player is dead or alive.  
3. **Object ID filtering** – when the player is dead, only two special object IDs (`3602`, `1934`) are _suppressed_; all other IDs still trigger the base effect.

In short, this method prevents certain effect objects (IDs 3602 and 1934) from firing once the player has died, while preserving the normal trigger logic in every other case.

---

## Parameters

| Name | Type                                      | Description                                                                 |
|:-----|:------------------------------------------|:----------------------------------------------------------------------------|
| `p0`  | `GJBaseGameLayer*`                        | Pointer to the current game layer (`GJBaseGameLayer`) that initiated the trigger. |
| `p1`  | `int`                                     | Numeric trigger/state code (often represents interaction type, event index, etc.). |
| `p2`  | `const gd::vector<int>*`                  | Optional list of integer parameters (collision IDs, flags, extra data).     |

---

## Returns

**Return Type:** `void`

This method does not return a value. Instead, it either:

- Forwards the call to `EffectGameObject::triggerObject(p0, p1, p2);`  
- Or silently _does nothing_ (i.e., suppresses the base-class trigger) when the player is dead **and** the object’s ID is 3602 or 1934.

---

## Exceptions / Errors

This function does **not** explicitly throw exceptions. However, be aware of:

- **Null dereference risk** if `utils::get<PlayLayer>()` unexpectedly yields an invalid pointer outside of this guarded call.  
- Any errors in the base-class `EffectGameObject::triggerObject` may propagate (assertion failures, runtime errors, etc.).

---

## Examples

### Example 1: Player Alive or No PlayLayer

```cpp
// Assume we have an effect object with ID = 1000
// and the player is currently alive (m_isDead == false).
// It will simply forward to the base-class implementation.

effectObject->triggerObject(currentLayer, /*state=*/0, &collisionList);
// → Calls EffectGameObject::triggerObject(currentLayer, 0, &collisionList)
```

### Example 2: Player Dead with Special IDs (3602, 1934)

```cpp
// Assume the player has just died (m_isDead == true),
// and this object’s m_objectID == 3602.
// The effect is intentionally suppressed (no base-class call).

effectObject3602->triggerObject(currentLayer, /*state=*/1, nullptr);
// → Does nothing (no call to EffectGameObject::triggerObject)
```

### Example 3: Player Dead with Other IDs

```cpp
// Player is dead (m_isDead == true),
// but m_objectID == 5000 (not one of the special IDs).
// The base-class effect still fires.

effectObject5000->triggerObject(currentLayer, /*state=*/2, &extraData);
// → Calls EffectGameObject::triggerObject(currentLayer, 2, &extraData)
```

---

## Notes

- **PlayLayer Retrieval**  
  Uses `utils::get<PlayLayer>()` to fetch the active `PlayLayer`. If that singleton/global accessor returns `nullptr`, the method delegates immediately to the base class.
  
- **PlayerObject Check**  
  The code examines `pl->m_player1` and its `m_isDead` flag to decide whether the player is alive or dead.

- **ID Filtering**  
  Only object IDs **3602** and **1934** are special‑cased for suppression. Any other ID (or any state where the player isn’t dead) retains the normal trigger behavior.

- **Extensibility**  
  If you need to suppress additional effect IDs under different conditions, augment the final `if` check accordingly.

- **No Return Value**  
  Although this function uses `return` statements, it ultimately returns `void`. The `return` statements simply short‑circuit the override and call the superclass method instead (or do nothing for the special‑ID case).

---

_End of documentation for `triggerObject`._
```