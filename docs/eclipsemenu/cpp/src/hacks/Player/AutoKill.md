# $modify

# `$modify` Hook Documentation

## Overview
`$modify` is a hook class that extends `GJBaseGameLayer` to introduce an automatic player kill mechanism (`AutoKillBGLHook`). It integrates closely with the game loop by overriding the `update` method and triggering `killPlayer()` when configurable conditions—based on level completion percentage or elapsed level time—are met. This behavior can be used to enforce auto-death in gameplay scenarios such as challenge modes or timed failsafes.

## Methods

### `void killPlayer()`
- **Purpose**: Immediately force-destroys the active player without regard for their current state, while preserving and restoring the noclip configuration to avoid unintended side effects.
- **Parameters**: None.
- **Returns**: `void`
- **Notes**:
  - The method retrieves the current `PlayLayer`, exits silently if it doesn't exist, and temporarily disables `player.noclip` so the destruction sequence behaves normally.
  - It only acts if `m_player1` exists and is not already dead.

### `void update(float p0) override`
- **Parameters**:
  - `float p0` — Delta time since the last frame (typically used for time-based logic).
- **Behavior**:
  - Calls `GJBaseGameLayer::update(p0)` to preserve base behavior.
  - Retrieves live configuration flags and comparison values:
    - `player.autokill.percentage.toggle` (default `true`)
    - `player.autokill.percentage` (default `50.0f`)
    - `player.autokill.time.toggle` (default `false`)
    - `player.autokill.time` (default `90.0f`)
  - Evaluates the current game progress (percentage) and level time against the configured thresholds.
  - Invokes `killPlayer()` if one or both active conditions are satisfied.
- **Returns**: `void`

## Exceptions / Errors
- No exceptions are thrown explicitly.
- Silent failures can occur if `PlayLayer` or the player is unavailable; the methods simply return without action. This avoids crashes but should be monitored (e.g., via logs) if auto-kill behaviors fail to trigger.

## Examples

### Example 1: Percentage-Based Auto-Kill (Default Behavior)
```cpp
// Default configuration
config::set("player.autokill.percentage.toggle", true);
config::set("player.autokill.percentage", 75.0f);
config::set("player.autokill.time.toggle", false);

// With this configuration, once the player reaches 75% of a level,
// the hook will call killPlayer() and destroy the player immediately.
```

### Example 2: Time-Based Auto-Kill
```cpp
config::set("player.autokill.percentage.toggle", false);
config::set("player.autokill.time.toggle", true);
config::set("player.autokill.time", 120.0f);

// The update loop now ignores percentage and only auto-kills the player
// when the level timer exceeds 120 seconds (2 minutes).
```

## Notes
- `killPlayer()` temporarily disables `player.noclip` to ensure the `destroyPlayer` call succeeds even if noclip was enabled elsewhere. After the destruction attempt, the original `noclip` state is restored.
- This hook requires a valid `PlayLayer`; it gracefully exits if the layer is unavailable, preventing null dereference crashes.
- The `update` override can evaluate both percentage and time conditions in the same frame; either condition triggering is sufficient to kill the player.
- Because the hook operates every frame, ensure performant getters for configuration values if the underlying system does not cache them (consider caching in a future refactor).
- Use logging or UI feedback when auto-kill conditions are active to avoid confusing players or developers during debugging.

# getId

# `getId`

---

## Overview

`getId` is a simple, `override`-qualified accessor method that returns a constant, null‑terminated C‑string identifying the class or component. It is marked `[[nodiscard]]` to encourage callers not to ignore the returned identifier.

```cpp
[[nodiscard]] const char* getId() const override { return "Auto Kill"; }
```

---

## Syntax

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters

This method takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Return Value

| Type           | Description                                                |
|----------------|------------------------------------------------------------|
| `const char*`  | A pointer to a null‑terminated string literal: `"Auto Kill"`. |

- The pointer refers to a string literal stored in read‑only memory.
- The string is guaranteed to live for the entire duration of the program.

---

## Exceptions

This function is **noexcept** in practice and will not throw any exceptions.

| Exception Condition | Description |
|---------------------|-------------|
| —                   | This function does not throw. |

---

## Examples

Below are two practical examples demonstrating how to use `getId()` in different contexts.

### Example 1: Logging the Identifier

```cpp
#include <iostream>

// Suppose MyFeature inherits from a base class that declares getId() as virtual.
class MyFeature : public BaseFeature {
public:
    [[nodiscard]] const char* getId() const override {
        return "Auto Kill";
    }
};

int main() {
    MyFeature feature;
    std::cout << "Feature initialized: " << feature.getId() << std::endl;
    // Output: Feature initialized: Auto Kill
    return 0;
}
```

### Example 2: Using `getId()` as a Key in a Registry

```cpp
#include <iostream>
#include <map>
#include <memory>

// Policy interface with virtual getId()
class Policy {
public:
    virtual ~Policy() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

class AutoKillPolicy : public Policy {
public:
    [[nodiscard]] const char* getId() const override {
        return "Auto Kill";
    }
};

int main() {
    std::map<std::string, std::shared_ptr<Policy>> registry;
    auto policy = std::make_shared<AutoKillPolicy>();

    // Register policy under its identifier
    registry.emplace(policy->getId(), policy);

    // Later lookup
    const std::string key = "Auto Kill";
    if (registry.count(key)) {
        std::cout << "Found policy: " << registry[key]->getId() << std::endl;
    }
    return 0;
}
```

---

## Notes

- **`[[nodiscard]]`**  
  The attribute signals to the compiler (and human readers) that the return value should not be discarded. Ignoring the identifier may indicate a logical error in client code.

- **Override of a Virtual**  
  Marking the method `override` ensures compile‑time checking against the base class signature.

- **Literal Lifetime**  
  Since `"Auto Kill"` is a string literal, its storage duration is static; the returned pointer remains valid for the entirety of program execution.

- **Thread Safety**  
  Accessing a static string literal is inherently thread‑safe. No synchronization is needed to call `getId()` concurrently.

- **Alternative Designs**  
  - If you anticipate dynamic or locale‑dependent identifiers, consider returning a `std::string` or `std::string_view`.
  - If binary size is a concern and identifiers are fixed, string literals are a compact and performant choice.

---

*End of `getId` documentation.*

# init

```markdown
# `init()` Method

```cpp
void init() override;
```

---

## Overview

The `init()` method sets up the **Player Autokill** configuration in your module or plugin. It ensures default configuration values are in place, then registers a toggle (with sub‑options) under the **Player** tab of the in‑game GUI. Once initialized, users can enable/disable automatic “kill” behavior based on their health percentage or elapsed time.

---

## Parameters

This method does **not** take any parameters.

---

## Returns

- **Return Type:** `void`  
- **Description:** This method does not return a value. It configures defaults and builds the UI elements.

---

## Exceptions / Errors

| Condition                            | Behavior                                      |
| ------------------------------------ | --------------------------------------------- |
| `gui::MenuTab::find("tab.player")` returns `nullptr` | Likely crash or undefined behavior when dereferencing. Ensure the Player tab exists. |
| Internal failures in `config::setIfEmpty()` or GUI calls | Propagates exceptions according to the underlying implementation. |

---

## Detailed Description

1. **Default Configuration**  
   Uses `config::setIfEmpty()` to write default values only if they don’t already exist:
   - `"player.autokill.percentage.toggle"` → `true`
   - `"player.autokill.percentage"`        → `50.0f`
   - `"player.autokill.time"`              → `90.0f`

2. **GUI Registration**  
   - Finds the Player tab via `gui::MenuTab::find("tab.player")`.
   - Adds a main toggle `"player.autokill"`:
     - Enables keybind handling.
     - Sets a descriptive tooltip.
     - Registers two float‑value sub‑toggles (percentage & time) via a lambda passed to `addOptions()`.

---

## Examples

### Example 1: Plugin/Module Initialization

```cpp
// In your custom module or plugin class:
class PlayerAutokillModule : public SomeBaseModule {
public:
    void init() override {
        // 1) Ensure default config values
        config::setIfEmpty("player.autokill.percentage.toggle", true);
        config::setIfEmpty("player.autokill.percentage", 50.0f);
        config::setIfEmpty("player.autokill.time", 90.0f);

        // 2) Build the UI toggle in the "Player" tab
        auto tab = gui::MenuTab::find("tab.player");
        tab->addToggle("player.autokill")
           ->handleKeybinds()
           ->setDescription("Automatically kill the player when thresholds are met")
           ->addOptions([](auto options) {
               options->addFloatToggle("player.autokill.percentage", 0.f, 100.f, "%.2f%%")
                      ->handleKeybinds()
                      ->setDescription("Kill when health falls below this percentage");
               options->addFloatToggle("player.autokill.time", 0.f, FLT_MAX, "%.2f s.")
                      ->handleKeybinds()
                      ->setDescription("Kill after this many seconds have elapsed");
           });
    }
};
```

---

### Example 2: Runtime Use of the Configured Values

```cpp
// Somewhere in your game logic update loop:
void PlayerLogic::update() {
    // 1) Percentage‐based autokill
    if (config::get<bool>("player.autokill.percentage.toggle")) {
        float currentHP   = player->getHealthPercentage();
        float thresholdHP = config::get<float>("player.autokill.percentage");
        if (currentHP <= thresholdHP) {
            player->kill();
            return;
        }
    }

    // 2) Time‐based autokill fallback
    float elapsedTime = GameTimer::getTimeSinceStart();
    float maxTime     = config::get<float>("player.autokill.time");
    if (elapsedTime >= maxTime) {
        player->kill();
    }
}
```

---

## Notes

- **`setIfEmpty` Semantics:**  
  Only writes the default if the key is not already defined in the user’s configuration file. This preserves any prior customizations.

- **Lambda for Sub‐Options:**  
  The inline lambda passed to `addOptions()` is executed immediately to register the sub‑toggles under the main “Autokill” toggle.

- **Customization & Overrides:**  
  Users can override the default values at runtime (e.g., via a console or editing the config file) without modifying code.

- **Thread Safety:**  
  These GUI and config calls should be performed on the main (UI/initialization) thread. Calling `init()` from a worker thread may lead to race conditions.

- **Error Handling:**  
  Ensure that `"tab.player"` exists before calling `init()`. If the tab is not registered, `MenuTab::find()` will return `nullptr`, which leads to undefined behavior when you attempt to use it.

---

*End of Documentation for `init()`*
```

# killPlayer

# `killPlayer`

```cpp
void killPlayer();
```

---

## Overview

`killPlayer` is a helper method designed to safely terminate (destroy) the current primary player instance (`m_player1`) within the game’s play layer (`PlayLayer`). It temporarily disables the "noclip" configuration flag—if enabled—to ensure the player can be properly destroyed, then restores the original "noclip" state once the destruction routine has completed.

---

## Signature

| Modifier | Return Type | Name       | Parameters |
|----------|-------------|------------|------------|
| `void`   | `void`      | `killPlayer` | None       |

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Return Type | Description                                      |
|-------------|--------------------------------------------------|
| `void`      | This function does not return a value.           |

---

## Exceptions / Error Handling

This function is **no-throw** and will not raise any C++ exceptions. It handles error conditions gracefully:

- **Missing PlayLayer**:  
  If the `PlayLayer` instance cannot be retrieved (`utils::get<PlayLayer>()` returns `nullptr`), the method will simply return without side effects.

- **Null or Already-Dead Player**:  
  If `m_player1` is `nullptr` or the player’s `m_isDead` flag is already set to `true`, the destroy routine is skipped and the original configuration is restored.

---

## Behavior Details

1. **Acquire PlayLayer**  
   Fetches the current `PlayLayer` object via `utils::get<PlayLayer>()`.  
2. **Backup & Disable Noclip**  
   Reads the existing `"player.noclip"` setting and temporarily disables it to guarantee collision-based destruction.  
3. **Destroy Player**  
   Invokes the base-class `PlayLayer::destroyPlayer(m_player1, m_player1)` only if `m_player1` exists and is alive.  
4. **Restore Noclip**  
   Restores the `"player.noclip"` configuration to its original value.

---

## Examples

### Example 1: Basic Usage in Game Controller

```cpp
#include "GameController.h"

void GameController::onPlayerDeathTriggered() {
    // Forcefully terminate the player if a special death condition is met.
    killPlayer();
}
```

### Example 2: Tying into a Keyboard Shortcut

```cpp
#include "CheatManager.h"
#include "InputHandler.h"

void CheatManager::onKeyComboDetected() {
    // E.g., pressing Ctrl+K kills the player instantly.
    killPlayer();
}

// Somewhere in the input setup:
inputHandler.registerShortcut(
    { Key::Ctrl, Key::K },
    std::bind(&CheatManager::onKeyComboDetected, this)
);
```

---

## Notes

- **Base-Class Call**:  
  The call to `PlayLayer::destroyPlayer` is fully qualified to ensure the base implementation is invoked, even if `PlayLayer` or a derived class overrides `destroyPlayer`.

- **Thread Safety**:  
  Modifying and restoring the config flag is not thread-safe by itself. Ensure that `config::get`/`config::set` calls are only made from the main game thread or are otherwise synchronized.

- **Single-Player Focus**:  
  This routine only targets `m_player1`. If your game supports multiple players, extend or overload this function as needed.

- **No-Op on Already-Dead**:  
  Calling `killPlayer` when the player is already marked dead will have no additional effect (apart from a very brief config toggle).

---

*© [Your Company / Team], All rights reserved.*

# update

# `update`

```cpp
void update(float p0) override;
```

---

## Overview

The `update` method extends the standard game‐layer update loop to automatically terminate (“kill”) the primary player based on two configurable thresholds:

1. **Completion Percentage**: Kills the player once they reach or exceed a specified level-completion percentage.  
2. **Elapsed Time**: Kills the player once the level’s elapsed time surpasses a specified duration.

At each frame, `update`:

1. Calls the base-class `GJBaseGameLayer::update(p0)` to preserve normal game behavior.
2. Retrieves the active `PlayLayer` instance. If unavailable, it returns immediately.
3. Reads four configuration options:
   - A toggle and threshold for the percentage-based kill.
   - A toggle and threshold for the time-based kill.
4. Determines whether **either** condition is met, and if so, invokes `killPlayer()` to terminate the player.

---

## Method Signature

| Modifier | Return Type | Name     | Parameters   |
|----------|-------------|----------|--------------|
| `void`   | `void`      | `update` | `float p0`   |

---

## Parameters

| Name | Type    | Description                                                  |
|------|---------|--------------------------------------------------------------|
| p0   | `float` | Delta time (in seconds) since the last frame; passed to the base update call. |

---

## Returns

This method does **not** return a value.

| Return Type | Description                |
|-------------|----------------------------|
| `void`      | No return value.           |

---

## Configuration Keys

| Key                                     | Type    | Default   | Description                                   |
|-----------------------------------------|---------|-----------|-----------------------------------------------|
| `player.autokill.percentage.toggle`     | `bool`  | `true`    | Enable/disable percentage-based autokill.     |
| `player.autokill.percentage`            | `float` | `50.0f`   | Completion percentage threshold (0–100).      |
| `player.autokill.time.toggle`           | `bool`  | `false`   | Enable/disable time-based autokill.           |
| `player.autokill.time`                  | `float` | `90.0f`   | Time threshold in seconds.                    |

---

## Error Handling

- **Missing PlayLayer**  
  If `utils::get<PlayLayer>()` returns `nullptr`, the method exits early without side effects.
- **Configuration Retrieval**  
  If any config key is absent or malformed, its default value (as listed above) is used.
- **Exceptions**  
  This method does not throw C++ exceptions.

---

## Examples

### Example 1: Default Behavior

With no changes to the configuration, the player will be auto‑killed once they reach **50%** completion of the level.

```cpp
// Somewhere in your custom GameLayer subclass:
void MyAutoKillLayer::update(float dt) {
    // Inherit normal update logic
    GJBaseGameLayer::update(dt);

    // Our override will automatically apply the 50% kill.
    update(dt);
}
```

### Example 2: Enabling Time-Based Kill

Before entering the level, enable the time-based autokill at 30 seconds:

```cpp
// Configure autokill settings at game startup or in a settings menu:
config::set<bool>("player.autokill.percentage.toggle", false);
config::set<bool>("player.autokill.time.toggle", true);
config::set<float>("player.autokill.time", 30.0f);

// Now, in the game loop, update() will kill after 30 seconds:
void MyAutoKillLayer::update(float dt) {
    GJBaseGameLayer::update(dt);
    update(dt);
}
```

### Example 3: Combined Percentage & Time Kill

Enable both mechanisms, with a 75% completion threshold *or* 120‑second limit:

```cpp
config::set<bool>("player.autokill.percentage.toggle", true);
config::set<float>("player.autokill.percentage", 75.0f);
config::set<bool>("player.autokill.time.toggle", true);
config::set<float>("player.autokill.time", 120.0f);
```

---

## Notes

- **Base-Class Invocation**  
  Always call `GJBaseGameLayer::update(p0)` before your override logic to maintain standard frame updates.
- **Per-Frame Configuration**  
  Retrieving config values each frame is flexible but may incur a small performance cost. Cache thresholds if you require maximum efficiency.
- **Dependency on `killPlayer`**  
  This method delegates the actual player termination to `killPlayer()`. Ensure that function is available and behaves as expected (e.g., handles “noclip” flags).
- **Non-Blocking**  
  If neither threshold is enabled or met, `update` has zero side effects beyond the normal game update.
- **Extensibility**  
  You can extend this pattern to add more autokill criteria (e.g., lives, score) by reading additional config flags and augmenting the `shouldKill` logic.

---

*© [Your Team/Company], All rights reserved.*