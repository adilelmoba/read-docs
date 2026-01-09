# $modify

# `$modify(WaveTrailOnDeathPOHook, PlayerObject)`

A C++ hook for **PlayerObject** that customizes the behavior of the player’s wave trail when the player dies. It intercepts key streak–fade methods to optionally persist the trail on death based on a configurable flag.

---

## Overview

When a player object is destroyed in the game, the default behavior is to immediately fade out its wave trail. This hook adds the ability to **persist** or **suppress** that fade‑out effect upon death by watching a static “dead” flag (`s_isDead`) and a runtime configuration option.  

- **Key Goals**  
  1. Track whether the local player has just been destroyed.  
  2. Conditionally bypass the default trail fade‑out calls if “persist trail” is enabled.  

---

## Configuration

This hook exposes one configuration key (using your game’s `config::get` system):

| Key                                        | Type    | Default | Description                                         |
|--------------------------------------------|---------|---------|-----------------------------------------------------|
| `player.wavetrailondeath.persist-trail`    | `bool`  | `false` | When `true`, the wave trail will **persist** on death instead of fading out. |

You can set this at startup (or at runtime) via:
```cpp
config::set<bool>("player.wavetrailondeath.persist-trail", true);
```

---

## Methods

### 1. `void playerDestroyed(bool shouldFade)`

Intercepts the moment a player is destroyed to set an internal “dead” flag and then delegates to the original implementation.

| Parameter     | Type   | Description                                                                 |
|---------------|--------|-----------------------------------------------------------------------------|
| `shouldFade`  | `bool` | Indicates if the base class should perform its normal death animation calls. |

**Returns:**  
`void`

**Exceptions/Errors:**  
This hook does not throw exceptions. It simply wraps the base call in a guard.

---

### 2. `void fadeOutStreak2(float duration)`

Overrides the player’s secondary streak fade‑out. If the player is dead **and** trail persistence is **disabled**, it skips the fade; otherwise, it calls the original implementation.

| Parameter  | Type    | Description                               |
|------------|---------|-------------------------------------------|
| `duration` | `float` | Duration (in seconds) over which to fade. |

**Returns:**  
`void`

**Exceptions/Errors:**  
None.

---

### 3. `void createFadeOutDartStreak()`

Overrides the creation of a dart‑style fade‑out streak on the player’s wave trail. Controlled by the same “dead” flag and configuration as `fadeOutStreak2`.

| Parameter | Type | Description               |
|-----------|------|---------------------------|
| *(none)*  | —    | —                         |

**Returns:**  
`void`

**Exceptions/Errors:**  
None.

---

## Usage Examples

Below are two practical examples showing how to leverage this hook in your game or plugin code.

### Example 1: Default Behavior (Trail Fades on Death)

By default, the wave trail will fade as soon as the player dies:

```cpp
// At plugin/game startup (uses default false):
// player.wavetrailondeath.persist-trail == false

// When the player dies:
player->playerDestroyed(true);
// Internally: s_isDead = true, calls base PlayerObject::playerDestroyed,
// then s_isDead = false. The subsequent calls to fadeOutStreak2() and
// createFadeOutDartStreak() are not bypassed, so the trail fades.
```

### Example 2: Persist Wave Trail After Death

Override the configuration so that, on death, the trail remains until its natural lifetime expires:

```cpp
// 1. Enable persistence in your init code:
config::set<bool>("player.wavetrailondeath.persist-trail", true);

// 2. Later, when the player dies:
player->playerDestroyed(true);

// 3. Any fade calls triggered by the engine will be skipped,
//    leaving the wave trail visible indefinitely (or until Cocos
//    recycles it naturally).
```

---

## Notes & Implementation Details

- **Static Death Flag (`s_isDead`)**  
  A class‑scoped static boolean tracks whether the hook is currently processing a death event for either player slot (`m_player1` or `m_player2`).

- **Config Lookup**  
  Uses `config::get<bool>("player.wavetrailondeath.persist-trail", false)` on each fade‑out invocation. If you need dynamic reloading, adjust your config system accordingly.

- **Safe Delegation**  
  The hook macros `ALL_DELEGATES_AND_SAFE_PRIO("player.wavetrailondeath")` ensure that we forward to the original `PlayerObject` implementations in a crash‑safe and priority‑controlled manner.

- **No Additional Overhead**  
  When persistence is disabled and the player is alive, this hook imposes minimal runtime cost—just a quick boolean test plus a config check.

---

*End of Documentation*

# createFadeOutDartStreak

# `createFadeOutDartStreak`

## Overview

`createFadeOutDartStreak` conditionally spawns a fading dart‐trail effect behind the player. It first checks two conditions:

1. Whether the player is already marked as “dead” (`s_isDead`).
2. Whether the configuration flag `player.wavetrailondeath.persist-trail` is enabled.

If either condition is true, the method exits immediately without producing any effect. Otherwise, it delegates to the base `PlayerObject::createFadeOutDartStreak()` implementation to actually generate the visual streak.

---

## Syntax

```cpp
void createFadeOutDartStreak();
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                      |
|:-----------:|:-------------------------------------------------|
| `void`      | Does not return a value. Either spawns an effect or does nothing. |

---

## Exceptions / Errors

This method does **not** throw any exceptions. All failure modes are handled internally by the precondition checks:
- If `s_isDead` is `true`, no streak is spawned.
- If `player.wavetrailondeath.persist-trail` is set to `true` in the configuration, no streak is spawned.

---

## Examples

### Example 1: Called in the Player Update Loop

```cpp
void Player::update(float deltaTime) {
    // Standard movement, input handling, etc.
    handleInput(deltaTime);
    move(deltaTime);

    // Conditionally fade out the dart streak each frame.
    createFadeOutDartStreak();
}
```

### Example 2: Triggered Upon Special Ability Activation

```cpp
void Player::onDashComplete() {
    // After finishing a dash, spawn a short fade-out trail
    // unless the player is dead or the trail‑persistence flag is on.
    createFadeOutDartStreak();
}
```

---

## Notes

- **Static Death Flag (`s_isDead`)**  
  A class‐level boolean that indicates if the player has already died. Once `true`, no further visual effects should be spawned.

- **Config Flag (`player.wavetrailondeath.persist-trail`)**  
  A user‐tweakable setting (default = `false`) that—when enabled—prevents wiping existing trails on death. In this case, fading effects are suppressed to preserve the effect until fully faded.

- **Base Implementation Call**  
  The actual rendering/particle‐spawn logic resides in the parent class (`PlayerObject`). This override only guards against unwanted calls under special conditions.

- **Performance Consideration**  
  By exiting early when the player is dead or the config flag is active, this check avoids unnecessary function calls and particle allocations.

- **Extensibility**  
  If additional preconditions are required in the future (e.g., “low‐graphic mode”), insert them before delegating to `PlayerObject::createFadeOutDartStreak()`.

---

*Document generated on Demand — keep this documentation in sync with code changes to ensure accurate behavior descriptions.*

# fadeOutStreak2

# `fadeOutStreak2`

Fades out the player’s second wave‐trail streak effect over a given duration, unless the player is already dead or a “persist trail on death” configuration flag is set.

---

## Overview

`fadeOutStreak2` is a member function that gracefully fades out the second trail streak effect attached to the player object. It first checks two conditions:

1. **Player death state** (`s_isDead`) – if the player is dead, no fade is performed.
2. **Configuration override** (`player.wavetrailondeath.persist-trail`) – if set to `true`, the trail will persist on death and the fade is skipped.

If neither condition is met, the call is forwarded to the base `PlayerObject::fadeOutStreak2(float)` implementation to execute the actual fade-out animation.

---

## Prototype

```cpp
void fadeOutStreak2(float duration);
```

---

## Parameters

| Name      | Type    | Description                                                                                  |
|-----------|---------|----------------------------------------------------------------------------------------------|
| `duration`| `float` | Duration, in seconds, over which the second streak will fade out (interpolated to zero).    |

---

## Return Value

```cpp
void
```
This function does not return a value.

---

## Exceptions / Errors

- **Configuration Access**: The call to `config::get<bool>("player.wavetrailondeath.persist-trail", false)` may throw an exception or log an error if the configuration system is misconfigured or the key’s type does not match.  
- **Base Class Propagation**: Any exceptions thrown by `PlayerObject::fadeOutStreak2(duration)` will propagate up to the caller.

---

## Usage Examples

### Example 1: Simple Fade-Out

Fade out the second streak over 1.5 seconds, assuming the player is alive and no “persist trail” override is set:

```cpp
// In your game logic, e.g. when the player presses a button:
float fadeDuration = 1.5f;
player.fadeOutStreak2(fadeDuration);
```

### Example 2: Handling End-of-Level Transition

During an end-of-level transition, ensure the trail disappears smoothly unless configured to persist:

```cpp
void onLevelComplete() {
    const float levelCompleteFade = 2.0f;
    // If the player isn't dead and persisting trails is disabled,
    // fade out the second streak as part of the victory sequence.
    player.fadeOutStreak2(levelCompleteFade);
}
```

---

## Notes

- **Static Death Flag**:  
  The function uses a static member `s_isDead` to determine if the player has died. If `s_isDead == true`, the fade-out is skipped entirely.
- **Configuration Flag**:  
  The setting `"player.wavetrailondeath.persist-trail"` (defaulting to `false`) allows game designers to override the fade behavior on death. When enabled, the trail remains visible even after death.
- **Thread Safety**:  
  This function is **not** thread-safe. It should be invoked from the main game thread or the same thread that manages player rendering and config access.
- **Base Class Delegation**:  
  All actual rendering and interpolation logic is implemented in `PlayerObject::fadeOutStreak2(float)`. This override only adds guard conditions.
- **Performance Consideration**:  
  Because this function may be called frequently (e.g., in response to rapid in-game events), the guard conditions are designed to be inexpensive. The configuration lookup uses a default value to avoid unnecessary exceptions if the key is absent.

---

*Document generated by the development team – keep this in sync with engine updates.*

# getId

# `getId` Method

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Overview

The `getId` method provides a unique, human‑readable identifier for the implementing class or effect. In this particular override, it returns the string literal `"Wave Trail on Death"`, which can be used for logging, serialization, comparison, or lookup in registries.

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
| —         | —    | —           |

---

## Returns

| Return Type    | Description |
|----------------|-------------|
| `const char*`  | A pointer to a null‑terminated string literal containing the identifier. The caller must **not** attempt to modify or free this memory. |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions and does not perform any dynamic allocation. There are no error conditions to handle.

---

## Examples

### Example 1: Simple Logging

```cpp
#include <iostream>

// Assume MyEffect inherits from a base class that declares virtual getId()
MyEffect effect;
std::cout << "Effect ID: " << effect.getId() << std::endl;
// Output: Effect ID: Wave Trail on Death
```

### Example 2: Registry Lookup

```cpp
#include <string>
#include <unordered_map>

// A registry mapping effect IDs to some handler objects
std::unordered_map<std::string, Handler*> handlerRegistry;

// Somewhere in initialization
handlerRegistry["Wave Trail on Death"] = createWaveTrailHandler();

// Later, retrieving the handler by ID:
MyEffect effect;
const char* id = effect.getId();
auto it = handlerRegistry.find(id);
if (it != handlerRegistry.end()) {
    it->second->execute();
}
```

---

## Notes

- **`[[nodiscard]]`**  
  The attribute encourages callers to use the returned value. Ignoring it may generate a compiler warning.
  
- **`override`**  
  Indicates that this method overrides a virtual function in the base class. A compile‑time error will occur if the base signature changes or ceases to exist.
  
- **String Literal Lifetime**  
  The returned pointer refers to a compile‑time constant string with static storage duration. It is safe to use throughout the program, but must **not** be modified or freed.
  
- **Performance**  
  This call is very lightweight (no heap allocations or runtime formatting). It simply returns a pointer to a static literal.
  
- **Thread Safety**  
  As it only reads a static string literal, it is inherently thread‑safe.

# init

# `init()` Method Documentation

---

## Overview

The `init()` method is responsible for populating the **Player** settings tab in the GUI with a toggle for the “Wave Trail on Death” feature, along with a nested sub‐option to control whether the trail persists after death. It hooks into the application’s menu system at startup (or module initialization) and wires up descriptions and key‐binding support for both toggles.

```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    tab->addToggle("player.wavetrailondeath")
       ->setDescription()
       ->handleKeybinds()
       ->addOptions([](auto options) {
           options->addToggle("player.wavetrailondeath.persist-trail")
                  ->setDescription()
                  ->handleKeybinds();
       });
}
```

---

## Declaration

```cpp
void init() override;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
| :--- | :--- | :---------- |
| —    | —    | No parameters. |

---

## Return Value

| Type | Description |
| :--- | :---------- |
| `void` | This method does not return a value. |

---

## Exceptions / Error Conditions

- **MenuTab Not Found**  
  If `gui::MenuTab::find("tab.player")` fails to locate the Player tab, it may return a null pointer or throw an exception (depending on your framework’s implementation). In such a case, dereferencing the returned pointer will lead to undefined behavior (e.g., a crash).

---

## Examples

### Example 1: Basic Integration in a GUI Module

This example shows how to use `init()` within a custom module that registers a single toggle and its nested option:

```cpp
class WaveTrailModule : public IGuiModule {
public:
    WaveTrailModule() { /* constructor logic */ }
    void init() override {
        // Find the "Player" tab in the GUI
        auto tab = gui::MenuTab::find("tab.player");

        // Add the main toggle: "Wave Trail on Death"
        tab->addToggle("player.wavetrailondeath")
           ->setDescription("Enable a visual wave trail effect when the player dies")
           ->handleKeybinds()
           // Add sub‐options under the main toggle
           ->addOptions([](auto options) {
               options->addToggle("player.wavetrailondeath.persist-trail")
                      ->setDescription("Keep the wave trail persistent until manually turned off")
                      ->handleKeybinds();
           });
    }
};
```

### Example 2: Extended Customization with Default States

This example demonstrates setting default on/off states, customizing labels at runtime, and registering the same sub-option based on configuration flags:

```cpp
class AdvancedPlayerSettings : public IGuiModule {
public:
    AdvancedPlayerSettings() { /* constructor logic */ }

    void init() override {
        auto tab = gui::MenuTab::find("tab.player");

        // Main toggle with a default OFF state
        auto waveToggle = tab->addToggle("player.wavetrailondeath")
                              ->setDescription("Toggle wave trail effect upon player death")
                              ->setDefault(false)
                              ->handleKeybinds();

        // Conditionally add persistence option only if advanced mode is enabled
        if (Config::isAdvancedMode()) {
            waveToggle->addOptions([](auto options) {
                options->addToggle("player.wavetrailondeath.persist-trail")
                       ->setDescription("Keep the trail visible until you manually disable it")
                       ->setDefault(true)
                       ->handleKeybinds();
            });
        }

        // Dynamically adjust description based on user profile
        if (UserProfile::current().isProUser()) {
            waveToggle->setDescription("Pro User: Enable high-fidelity wave trails on death");
        }
    }
};
```

---

## Notes

- **Chained / Fluent Interface**  
  The calls to `addToggle()`, `setDescription()`, `handleKeybinds()`, and `addOptions()` form a fluent interface, returning references/pointers to the same or related objects for in-line configuration.
- **Lambda for Nested Options**  
  The `addOptions(...)` function takes a lambda that receives an `OptionsContainer*`, allowing you to declare any number of sub‑toggles or nested groups under the parent toggle.
- **Error Handling**  
  Always ensure that `gui::MenuTab::find("tab.player")` succeeds before chaining further calls. You may want to add a null check or catch exceptions if your GUI framework throws on missing tabs.
- **Initialization Order**  
  Call `init()` early—typically during module or application startup—so that the menu structure is in place before the GUI renders.
- **Key‑binding Support**  
  Invoking `handleKeybinds()` registers the toggle with your global input manager, enabling end‑users to bind hotkeys to quickly toggle these features.

# playerDestroyed

# `playerDestroyed`

## Overview
Handles the destruction event for a player object within the game layer, sets a temporary “is-dead” flag for downstream logic, delegates the actual destruction logic to the base `PlayerObject::playerDestroyed` implementation, and then clears the flag. This ensures that during the base-class destruction routine, the system knows that a player (as opposed to some other object) is being destroyed.

---

## Syntax
```cpp
void playerDestroyed(bool p0);
```

---

## Parameters

| Name | Type    | Description                                                                                  |
|:----:|:-------:|:---------------------------------------------------------------------------------------------|
| p0   | `bool`  | Flag passed through to `PlayerObject::playerDestroyed`. Its meaning is determined by the base-class implementation (e.g., whether to trigger a respawn or special cleanup). |

---

## Returns
**Return Type:** `void`  
This method does not return a value.

---

## Exceptions / Errors
- This method does **not** throw any exceptions.
- If `utils::get<PlayLayer>()` returns `nullptr`, the “is-dead” flag (`s_isDead`) is simply not set, but no error is raised.

---

## Examples

### Example 1: Basic Override in a Custom Player Class
```cpp
#include "PlayLayer.h"
#include "PlayerObject.h"
#include "utils.h"

class MyPlayer : public PlayerObject {
public:
    // Override playerDestroyed to hook into our global death flag logic
    void playerDestroyed(bool p0) override {
        if (auto* pl = utils::get<PlayLayer>()) {
            // Mark that one of the main players went down
            s_isDead = (this == pl->m_player1 || this == pl->m_player2);
        }
        // Call the base class destruction routine
        PlayerObject::playerDestroyed(p0);
        // Clear the flag so it only applies during the base logic
        s_isDead = false;
    }
};
```

### Example 2: Handling a Custom Respawn Workflow
```cpp
#include "PlayLayer.h"
#include "PlayerObject.h"
#include "utils.h"

class RespawnablePlayer : public PlayerObject {
public:
    void playerDestroyed(bool forceNoRespawn) override {
        // Check which player died and log it
        if (auto* layer = utils::get<PlayLayer>()) {
            bool primary = (this == layer->m_player1);
            bool secondary = (this == layer->m_player2);
            s_isDead = primary || secondary;
            if (s_isDead) {
                std::cout << (primary ? "Primary" : "Secondary")
                          << " player has been destroyed.\n";
            }
        }

        // Proceed with standard destruction logic
        PlayerObject::playerDestroyed(forceNoRespawn);

        // If we want to automatically respawn (forceNoRespawn == false),
        // schedule a respawn task after a brief delay
        if (!forceNoRespawn && s_isDead) {
            scheduleRespawn(this, /*delay=*/2.0f);
        }

        // Always clear the static flag afterwards
        s_isDead = false;
    }

private:
    void scheduleRespawn(PlayerObject* ply, float delay);
};
```

---

## Notes
- **Static Flag**: `s_isDead` is a static/global variable used internally to let downstream code know that *a player* (and not some other object) is in the process of destruction. It is set **only** during the call to the base-class destructor and cleared immediately afterward.
- **Thread Safety**: Because `s_isDead` is a global/static flag, concurrent calls on multiple threads may race. Ensure you invoke `playerDestroyed` on the main game thread or otherwise protect access to `s_isDead`.
- **Base-Class Behavior**: The boolean parameter (`p0`) is passed untouched to `PlayerObject::playerDestroyed`. Consult the base-class documentation to understand how different boolean values affect destruction (e.g., whether to queue a respawn, play special effects, etc.).
- **Layer Lookup**: If `utils::get<PlayLayer>()` returns `nullptr`, no player-dead flag is set. This typically only happens if called outside the context of an active play layer.
- **Override Requirement**: If you subclass `PlayerObject` and wish to maintain the global “player is dying” semantics, **always** call `PlayerObject::playerDestroyed(p0)` and clear `s_isDead` afterward, as shown in the examples. Otherwise, you may disrupt other systems relying on this flag.