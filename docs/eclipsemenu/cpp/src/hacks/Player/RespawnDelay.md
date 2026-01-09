# $modify

# `$modify` Class Documentation

---

## Overview

The `$modify` class is a hook implementation that customizes the player respawn delay in a Cocos2d-based game (e.g., Geometry Dash). It derives from both `RespawnDelayPLHook` and `PlayLayer`, overriding the `destroyPlayer` method to:

1. Invoke the base `PlayLayer::destroyPlayer` logic.
2. Read a dynamic respawn‐delay value from configuration (`player.respawndelay`).
3. If an existing respawn‐delay action (tagged `0x10`) is found, cancel it and schedule a new one with the updated delay.
4. Ensure that the level reset (via `delayedResetLevel`) uses the newly configured delay.

This approach allows the respawn delay to be changed at runtime without restarting the game or reloading the scene.

---

## Class Signature

```cpp
class $modify : public RespawnDelayPLHook, public PlayLayer {
    ALL_DELEGATES_AND_SAFE_PRIO("player.respawndelay.toggle")

public:
    void destroyPlayer(PlayerObject* player, GameObject* object) override;
};
```

---

## Method Detail

### `void destroyPlayer(PlayerObject* player, GameObject* object) override`

Override of `PlayLayer::destroyPlayer` to inject custom respawn-delay logic.

#### Parameters

| Name     | Type                                 | Description                                                                                     |
|:--------:|:-------------------------------------|:------------------------------------------------------------------------------------------------|
| `player` | `PlayerObject*`                      | Pointer to the `PlayerObject` that was destroyed (i.e., the player avatar in the level).       |
| `object` | `GameObject*`                        | Pointer to the `GameObject` that caused the destruction (e.g., a spike, fireball, etc.).       |

#### Return Value

This method returns `void`. It always delegates to the base implementation and then (optionally) reschedules the respawn sequence.

#### Exceptions / Errors

- **Null Pointer Dereference**: If either `player` or the internal `PlayLayer` pointer (`this`) is invalid, behavior is undefined (likely a crash). Ensure proper hooking context.
- **Invalid Action Tag**: If no action with tag `0x10` exists, the respawn sequence is not modified (no error is thrown).
- **Configuration Loading**: If `config::get<float>("player.respawndelay", 1.f)` fails to parse or the key is missing, the default value `1.0f` is used.

---

## Detailed Behavior

```cpp
void $modify::destroyPlayer(PlayerObject* player, GameObject* object) {
    // 1. Call the original destroyPlayer to handle standard player-death logic.
    PlayLayer::destroyPlayer(player, object);

    // 2. Read the current respawn delay (in seconds) from the configuration.
    float delay = config::get<float>("player.respawndelay", 1.f);

    // 3. Check if a previous respawn sequence (tagged 0x10) is still pending.
    if (auto* respawnSequence = this->getActionByTag(0x10)) {
        // 4a. Stop the old sequence.
        this->stopAction(respawnSequence);

        // 4b. Create a new sequence: delay -> reset level callback.
        auto* newSequence = cocos2d::CCSequence::create(
            cocos2d::CCDelayTime::create(delay),
            cocos2d::CCCallFunc::create(this, callfunc_selector(PlayLayer::delayedResetLevel)),
            nullptr
        );
        newSequence->setTag(0x10);

        // 4c. Run the new sequence with the updated delay.
        this->runAction(newSequence);
    }
}
```

---

## Practical Usage Examples

### Example 1: Changing Respawn Delay at Runtime

```cpp
// Assume this code is called from some menu or console command:
float newDelay = 3.5f; // seconds
config::set<float>("player.respawndelay", newDelay);
CCLOG("Player respawn delay set to %.2f seconds", newDelay);

// Next time the player dies, $modify::destroyPlayer will apply the 3.5s delay.
```

### Example 2: Toggling a Respawn Delay Plugin

```cpp
// Bind a key or menu option to toggle the custom respawn-delay hook:
void onToggleRespawnDelayPlugin() {
    static bool enabled = false;
    enabled = !enabled;
    if (enabled) {
        // Activate hook: `$modify` will intercept destroyPlayer calls.
        RespawnDelayPLHook::activate<$modify>();
        CCLOG("Respawn-delay plugin ENABLED");
    } else {
        // Deactivate hook: revert to default behavior.
        RespawnDelayPLHook::deactivate<$modify>();
        CCLOG("Respawn-delay plugin DISABLED");
    }
}
```

### Example 3: Verifying the Action Tag

```cpp
// Debugging snippet to ensure the action is correctly tagged
auto action = playLayerInstance->getActionByTag(0x10);
if (action) {
    CCLOG("Found pending respawn sequence. Tag = 0x10");
} else {
    CCLOG("No pending respawn sequence present.");
}
```

---

## Notes & Considerations

1. **Action Tag (`0x10`)**  
   The value `0x10` is an arbitrary unique tag used to identify the respawn-delay action. If other game logic uses the same tag, consider choosing a different, unique value.

2. **Cocos2d-x Action API**  
   - `CCDelayTime::create(delay)` delays execution for `delay` seconds.  
   - `CCCallFunc::create(this, callfunc_selector(PlayLayer::delayedResetLevel))` invokes the level-reset callback after the delay.

3. **Hook Priority**  
   The macro `ALL_DELEGATES_AND_SAFE_PRIO("player.respawndelay.toggle")` ensures that this hook is registered with safe priority and can be toggled via the `player.respawndelay.toggle` command or UI element.

4. **Configuration System**  
   - The `config::get<T>(key, default)` interface reads from a central settings store.  
   - If the key is missing or its value is invalid, the provided default (`1.f`) is used.

5. **Thread Safety**  
   All Cocos2d-x actions and hook callbacks execute on the main game thread. Avoid long‐running or blocking operations inside `destroyPlayer`.

6. **Extensibility**  
   You can subclass or adapt `$modify` to provide more advanced respawn logic (e.g., exponential backoff, per-level overrides, UI feedback).

---

*End of Documentation*

# destroyPlayer

# `destroyPlayer`

```cpp
void destroyPlayer(PlayerObject* player, GameObject* object) override;
```

---

## Overview

The `destroyPlayer` method is an override of `PlayLayer::destroyPlayer`. It handles the player destruction logic (delegating to the base class) and then (re)configures a delayed respawn sequence. When a player is eliminated, this function:

1. Invokes `PlayLayer::destroyPlayer` to perform the base destruction workflow.
2. Reads the respawn delay from a configuration source (`player.respawndelay`).
3. Stops any existing respawn action tagged with `0x10`.
4. Schedules a new sequence that waits for the configured delay and then calls back into `PlayLayer::delayedResetLevel` to reset or respawn the level.

---

## Parameters

| Name    | Type             | Description                                                                                          |
|:--------|:-----------------|:-----------------------------------------------------------------------------------------------------|
| `player`| `PlayerObject*`  | Pointer to the `PlayerObject` instance being destroyed.                                              |
| `object`| `GameObject*`    | Pointer to the `GameObject` (e.g., collision source or killer) responsible for the player's removal. |

---

## Returns

This method returns `void`. All respawn sequencing is scheduled internally via Cocos2d-x actions.

---

## Exceptions / Errors

- **Configuration retrieval failure**  
  - If `config::get<float>("player.respawndelay", 1.f)` cannot parse a float or the key is missing/invalid, it will fall back to the default value `1.0f`.  
  - Ensure your configuration system is robust to avoid throwing or logging configuration errors.
- **Action creation failure**  
  - In low‑memory scenarios, `cocos2d::CCSequence::create(...)` or `cocos2d::CCDelayTime::create(...)` may return `nullptr`. Production code should guard against null pointers if you have a hardened game loop.

---

## Examples

### Example 1: Default Subclass Invocation

```cpp
// MyPlayLayer.h
class MyPlayLayer : public PlayLayer {
public:
    // Override the destroyPlayer hook
    void destroyPlayer(PlayerObject* player, GameObject* object) override;
};

// MyPlayLayer.cpp
#include "MyPlayLayer.h"
#include "config.h"

void MyPlayLayer::destroyPlayer(PlayerObject* player, GameObject* object) {
    // Call base class to handle life decrement, animations, etc.
    PlayLayer::destroyPlayer(player, object);

    // Our code: re-schedule respawn based on config
    auto delay = config::get<float>("player.respawndelay", 1.0f);
    if (auto* existingSeq = this->getActionByTag(0x10)) {
        this->stopAction(existingSeq);
        auto* newSeq = cocos2d::CCSequence::create(
            cocos2d::CCDelayTime::create(delay),
            cocos2d::CCCallFunc::create(this, callfunc_selector(PlayLayer::delayedResetLevel)),
            nullptr
        );
        newSeq->setTag(0x10);
        this->runAction(newSeq);
    }
}
```

### Example 2: Runtime Configuration Adjustment

> *Suppose you want to let players toggle respawn speed in a settings menu.*

```cpp
// Somewhere in your SettingsLayer:
void SettingsLayer::onRespawnTimeSliderChanged(float sliderValue) {
    // sliderValue ranges from 0.5 (fast) to 5.0 (slow)
    config::set("player.respawndelay", sliderValue);
}

// Later, when a player dies, destroyPlayer() will automatically pick up the new value
```

### Example 3: Manual Trigger in a Test Harness

```cpp
// Unit test or debug harness
void TestPlayLayer::simulatePlayerDeath() {
    PlayerObject* dummyPlayer = new PlayerObject();
    GameObject* killer = nullptr; // no specific killer
    this->destroyPlayer(dummyPlayer, killer);

    // Confirm that a respawn action tagged 0x10 is now scheduled
    auto* seq = this->getActionByTag(0x10);
    assert(seq != nullptr && "Respawn sequence should be scheduled after destroyPlayer()");
}
```

---

## Notes

- **Action Tag (`0x10`)**  
  We use a hard‑coded tag (`0x10`) to identify the respawn sequence. Ensure no other sequences in your game layer use the same tag, or adjust to a unique value.
- **Default Delay**  
  The fallback respawn delay is `1.0f` seconds. Change the default in `config::get<>()` if you need a different baseline.
- **Thread Safety**  
  All Cocos2d-x actions must be manipulated on the main (render) thread. Do **not** call `destroyPlayer` from a background thread.
- **Memory Considerations**  
  - The sequence and delay actions are created anew each time the player is destroyed.  
  - Stopping the old action (via `stopAction`) will release its resources if no other references remain.
- **Extensibility**  
  If you need more complex respawn logic (e.g., fade‑in/out, progress bars), replace the single `CCDelayTime` + `CCCallFunc` with a richer `CCSequence` or a custom `CCAction`.

---

> _Maintaining clear separation between base destruction logic and custom respawn scheduling simplifies future modifications (e.g., dynamic difficulty, special power-ups on respawn)._

# getId

```markdown
# `getId()`

```cpp
[[nodiscard]] const char* getId() const override;
```

## Overview
Returns the unique identifier for this setting/component — in this case, the string literal `"Respawn Delay"`.  
This ID is commonly used for display, logging, configuration lookup, or serialization.

## Parameters
This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | No parameters |

## Returns

| Return Type     | Description                                                                                       |
|:---------------:|:-------------------------------------------------------------------------------------------------:|
| `const char*`   | A pointer to the null‑terminated string literal `"Respawn Delay"`. The caller must **not** modify or free this memory. |

## Exceptions / Errors
This function is guaranteed to succeed and does **not** throw any exceptions.

## Examples

### 1. Basic Usage in a Derived Class
```cpp
#include <iostream>

// Base interface defining getId()
class BaseSetting {
public:
    virtual ~BaseSetting() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

// Derived class implementing getId()
class RespawnDelaySetting : public BaseSetting {
public:
    [[nodiscard]] const char* getId() const override {
        return "Respawn Delay";
    }
    // ... other members ...
};

int main() {
    RespawnDelaySetting setting;
    std::cout << "Setting ID: " << setting.getId() << std::endl;
    // Output: Setting ID: Respawn Delay
    return 0;
}
```

### 2. Registering Settings in a Lookup Table
```cpp
#include <iostream>
#include <unordered_map>
#include <string>

class BaseSetting {
public:
    virtual ~BaseSetting() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

class RespawnDelaySetting : public BaseSetting {
public:
    [[nodiscard]] const char* getId() const override {
        return "Respawn Delay";
    }
};

class SettingRegistry {
public:
    void registerSetting(const BaseSetting* setting) {
        registry_[setting->getId()] = setting;
    }

    void listSettings() const {
        for (const auto& kv : registry_) {
            std::cout << "Registered setting: " << kv.first << std::endl;
        }
    }

private:
    std::unordered_map<std::string, const BaseSetting*> registry_;
};

int main() {
    RespawnDelaySetting respawnSetting;
    SettingRegistry registry;
    registry.registerSetting(&respawnSetting);
    registry.listSettings();
    // Output: Registered setting: Respawn Delay
    return 0;
}
```

## Notes
- **`[[nodiscard]]`**  
  Advises the compiler to warn if the return value is ignored, helping prevent logic errors where the ID is expected but not used.
- **String Literal Lifetime**  
  The returned pointer refers to a compile‑time constant string literal, which remains valid for the entire program execution.
- **Thread Safety**  
  Returning a read‑only string literal is inherently thread‑safe.
- **Override Contract**  
  This implementation fulfills a pure virtual contract from a base class or interface, ensuring every derived setting provides a consistent identifier.
```

# getPriority

# `getPriority`

Retrieves the static priority level of this object. This method is typically used in scheduling, ordering, or initialization routines to determine the execution or load order of multiple components implementing the same interface.

---

## Overview

```cpp
[[nodiscard]] int32_t getPriority() const override { return 1; }
```

- **Purpose**: Returns the (fixed) priority level for the current component/instance.
- **Use Case**: When multiple handlers, plugins, or tasks must be ordered, `getPriority()` informs the system which items to run first (or last) based on their numeric priority value.
- **Behavior**: Always returns a constant value of `1`.

---

## Parameters

This method takes **no parameters**.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Return Type | Description                                                        |
| ----------- | ------------------------------------------------------------------ |
| `int32_t`   | The priority level of this object. Higher or lower numbers may be used by callers to influence sort order. This implementation always returns `1`. |

---

## Exceptions / Errors

This function is **`noexcept`-equivalent** and **does not throw** any exceptions. It simply returns a constant integer.

---

## Examples

### Example 1 – Retrieving priority from a derived class instance

```cpp
#include <iostream>

// Base interface defining getPriority()
class IPrioritizable {
public:
    virtual ~IPrioritizable() = default;
    [[nodiscard]] virtual int32_t getPriority() const = 0;
};

// Derived class with fixed priority of 1
class MyTask : public IPrioritizable {
public:
    [[nodiscard]] int32_t getPriority() const override { return 1; }
};

int main() {
    MyTask task;
    std::cout << "Task priority: " << task.getPriority() << std::endl;  // Outputs: 1
    return 0;
}
```

### Example 2 – Sorting a collection of handlers by priority

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

class IPrioritizable {
public:
    virtual ~IPrioritizable() = default;
    [[nodiscard]] virtual int32_t getPriority() const = 0;
};

class HighPriorityHandler : public IPrioritizable {
public:
    [[nodiscard]] int32_t getPriority() const override { return 10; }
};

class DefaultPriorityHandler : public IPrioritizable {
public:
    [[nodiscard]] int32_t getPriority() const override { return 1; }
};

class LowPriorityHandler : public IPrioritizable {
public:
    [[nodiscard]] int32_t getPriority() const override { return -5; }
};

int main() {
    std::vector<IPrioritizable*> handlers = {
        new DefaultPriorityHandler(),
        new HighPriorityHandler(),
        new LowPriorityHandler()
    };

    // Sort descending: highest priority value first
    std::sort(handlers.begin(), handlers.end(),
              [](IPrioritizable* a, IPrioritizable* b) {
                  return a->getPriority() > b->getPriority();
              });

    for (auto* handler : handlers) {
        std::cout << "Handler priority: " << handler->getPriority() << "\n";
    }

    // Clean up
    for (auto* handler : handlers) {
        delete handler;
    }
    return 0;
}
```

---

## Notes

- **`[[nodiscard]]`**  
  The attribute indicates that callers should not ignore the returned integer, as it conveys meaningful ordering information.
- **`override`**  
  Ensures this method correctly overrides a virtual base method. A compilation error will occur if the signature does not match.
- **`const`**  
  Guarantees no modification of the object’s state when querying its priority.
- **Fixed return value**  
  This implementation always returns `1`. To provide dynamic or configurable priorities, override this method in a subclass and return the desired value based on context (e.g., configuration files, runtime parameters, or internal state).

---

*End of documentation.*

# init

```markdown
# `init`

```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");

    config::setIfEmpty("player.respawndelay.toggle", false);
    config::setIfEmpty("player.respawndelay", 1.f);

    tab->addFloatToggle("player.respawndelay", 0.f, 120.f, "%.2f s.")->handleKeybinds();
}
```

---

## Overview

`init` is an override hook responsible for wiring up the **Player** menu tab in your GUI. It ensures that configuration entries controlling the player’s respawn delay exist (with sane defaults) and then registers a floating‑point toggle (slider + checkbox) in the “Player” tab. The control allows users to enable/disable a custom respawn delay and set its value (in seconds), complete with key‑binding support.

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns

```cpp
void
```

This function does not return a value. It purely sets up configuration defaults and GUI elements.

---

## Exceptions / Error Conditions

While `init()` itself does not explicitly throw, the following runtime issues may arise:

| Condition                                           | Consequence                                    |
|:----------------------------------------------------|:-----------------------------------------------|
| `gui::MenuTab::find("tab.player")` returns `nullptr` | Dereferencing `tab` will trigger undefined behavior. Ensure the “tab.player” tab is registered before calling `init()`. |
| Invalid format string in `addFloatToggle`           | May trigger an assertion or formatting error in the GUI subsystem. |
| Out‑of‑range values passed to `addFloatToggle`      | The GUI layer may clamp or assert, depending on implementation. |

---

## Examples

### Example 1: Typical Module Initialization

In your mod or feature class, simply call `init()` during startup to register the respawn‑delay control.

```cpp
class PlayerRespawnModule : public IModule {
public:
    void init() override {
        // Registers the player respawn delay toggle and slider in the GUI.
        IModule::init();      // Base-class initialization (if any).
        // Our override:
        auto tab = gui::MenuTab::find("tab.player");
        config::setIfEmpty("player.respawndelay.toggle", false);
        config::setIfEmpty("player.respawndelay", 1.0f);
        tab->addFloatToggle("player.respawndelay", 0.0f, 120.0f, "%.2f s.")
            ->handleKeybinds();
    }
};
```

### Example 2: Manual GUI & Config Setup

If you need to replicate only the config defaults (e.g. in a test harness) without the GUI, you can call the `config` helpers directly:

```cpp
#include "ConfigManager.h"
#include <cassert>

int main() {
    // Ensure default config values exist for testing.
    config::setIfEmpty("player.respawndelay.toggle", false);
    config::setIfEmpty("player.respawndelay", 1.0f);

    // Verify defaults:
    assert(config::get<bool>("player.respawndelay.toggle") == false);
    assert(fabs(config::get<float>("player.respawndelay") - 1.0f) < 1e-6);

    // (Optional) Now launch the GUI and call `init()` if needed.
    return 0;
}
```

---

## Notes

1. **Configuration Keys**  
   - **`player.respawndelay.toggle`**  
     A boolean indicating whether the custom respawn‑delay feature is enabled.  
   - **`player.respawndelay`**  
     A float in seconds (default 1.0) specifying how long the player must wait before respawning.

2. **Value Range**  
   - The slider’s valid range is **0.00 s** through **120.00 s**.  
   - Format string `"%.2f s."` enforces two decimal places in the GUI label.

3. **Key‑binding Support**  
   - Calling `.handleKeybinds()` on the returned `FloatToggle` control hooks up the user’s configured hotkeys to enable/disable or adjust the respawn delay.

4. **Initialization Order**  
   - Ensure that the GUI system has already registered a tab with ID `"tab.player"`.  
   - Calling `init()` too early (before the tab registration) may result in a null pointer or missing UI element.

5. **Threading**  
   - This method is intended for the UI/main thread. Do **not** call it from a rendering or worker thread.

---

*Document generated on: YYYY‑MM‑DD • Version: 1.0.0*  
```