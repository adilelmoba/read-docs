# $modify

```markdown
# `$modify` Hook: StopTriggersOnDeathGJBGLHook

## Overview
The `$modify` macro allows you to inject or override methods in an existing class—in this case, `GJBaseGameLayer`.  
This specific hook, **StopTriggersOnDeathGJBGLHook**, intercepts the `update` call of `GJBaseGameLayer` and prevents in‐level triggers (spikes, jump pads, switches, etc.) from firing once the player has died. As soon as any player character is marked dead, the hook returns early and skips the base update logic, effectively “freezing” triggers until the next respawn.

---

## Syntax
```cpp
class $modify(HookName, TargetClass) {
    ALL_DELEGATES_AND_SAFE_PRIO("delegate.identifier")

    // Overridden or new methods...
};
```

---

## Modified Method

### `void update(float dt)`

Overrides the original `GJBaseGameLayer::update` method.

#### Parameters

| Name | Type   | Description                                          |
|:----:|:------:|:-----------------------------------------------------|
| dt   | float  | Time elapsed since the last frame (delta time).      |

#### Returns
- `void`  
  No return value. Control either falls through to the base implementation or returns early.

#### Exceptions / Errors
- **Compile-time**  
  - Signature mismatch with the original `update` method will cause a compilation error.
- **Runtime**  
  - None. This hook does not throw or propagate exceptions.

#### Behavior Breakdown
1. **PlayLayer Check**  
   ```cpp
   if (!utils::get<PlayLayer>())
       return GJBaseGameLayer::update(dt);
   ```
   If the current scene is not a `PlayLayer`, simply call the original update and exit.

2. **Player Death Check**  
   ```cpp
   if ((m_player1 && m_player1->m_isDead) ||
       (m_player2 && m_player2->m_isDead))
       return;
   ```
   If either player is present **and** flagged as dead, return immediately—skipping the base update and halting all triggers.

3. **Default Path**  
   ```cpp
   GJBaseGameLayer::update(dt);
   ```
   When no player is dead, proceed with the normal update logic (triggers, animations, physics, etc.).

---

## Examples

### Example 1: Basic “Stop Triggers on Death” Hook
```cpp
class $modify(StopTriggersOnDeathGJBGLHook, GJBaseGameLayer) {
    ALL_DELEGATES_AND_SAFE_PRIO("level.stoptrigondeath")

    void update(float dt) {
        // If we’re not in gameplay, fallback to default update
        if (!utils::get<PlayLayer>()) 
            return GJBaseGameLayer::update(dt);

        // If any player is dead, skip further updates (no triggers)
        if ((m_player1 && m_player1->m_isDead) ||
            (m_player2 && m_player2->m_isDead))
            return;

        // Otherwise, run the normal update routine
        GJBaseGameLayer::update(dt);
    }
};
```

### Example 2: Chaining Multiple Hooks Safely
```cpp
// Hook A: Log every update call for debugging
class $modify(LogUpdateHook, GJBaseGameLayer) {
    ALL_DELEGATES_AND_SAFE_PRIO("level.logupdate")

    void update(float dt) {
        CCLOG("[Debug] GJBaseGameLayer::update called (dt = %f)", dt);
        GJBaseGameLayer::update(dt);
    }
};

// Hook B: Stop triggers when the player is dead
class $modify(StopTriggersOnDeathGJBGLHook, GJBaseGameLayer) {
    ALL_DELEGATES_AND_SAFE_PRIO("level.stoptrigondeath")

    void update(float dt) {
        if (!utils::get<PlayLayer>())
            return GJBaseGameLayer::update(dt);

        if ((m_player1 && m_player1->m_isDead) ||
            (m_player2 && m_player2->m_isDead))
            return;

        GJBaseGameLayer::update(dt);
    }
};
```
*In this setup, both hooks coexist safely: first logging occurs, then the death‐check hook may short‐circuit triggers.*

---

## Notes & Considerations
- **Hook Priority**:  
  `ALL_DELEGATES_AND_SAFE_PRIO("level.stoptrigondeath")` registers the hook under a unique delegate string with safe priority ordering, avoiding conflicts with other mods.
- **Performance**:  
  The `update` method executes every frame. Keep any added logic minimal to prevent frame drops.
- **Maintain Base Behavior**:  
  Always call `GJBaseGameLayer::update(dt)` unless you explicitly intend to halt or alter default processing.
- **Extensibility**:  
  You can extend this hook to re-enable triggers after a respawn timer or condition by inserting additional flags/logic before calling the base method.
- **Safety**:  
  Early returns must be deliberate. Skipping the base update stops **all** trigger and physics updates in the level, so ensure this meets your gameplay requirements.

---

*End of Documentation*
```

# getId

```markdown
# `getId`

Retrieves a unique identifier string for the “Stop Triggers On Death” trigger implementation. This ID is used internally (or by client code) to differentiate this trigger from other trigger types.

---

## Overview

The `getId` method returns a constant C‑string that uniquely identifies the “Stop Triggers On Death” trigger. It overrides a pure virtual function from a base trigger interface, ensuring each trigger implementation provides its own distinct ID.

---

## Declaration

```cpp
class StopTriggersOnDeath : public ITrigger
{
public:
    [[nodiscard]] const char* getId() const override;
    // ... other members ...
};
```

---

## Parameters

This method takes no parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Type         | Description                                                     |
| ------------ | --------------------------------------------------------------- |
| `const char*`| A null-terminated, static C-string identifying the trigger.     |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions, as it simply returns a compile-time constant string.

---

## Examples

Below are two usage examples demonstrating how you might use `getId()` in client code or in a trigger registry.

### Example 1: Logging the Trigger ID

```cpp
#include <iostream>
#include "StopTriggersOnDeath.h"

void logTriggerId(const ITrigger& trigger)
{
    std::cout << "Registered Trigger ID: " << trigger.getId() << std::endl;
}

int main()
{
    StopTriggersOnDeath stopDeathTrigger;
    logTriggerId(stopDeathTrigger);
    // Output: Registered Trigger ID: Stop Triggers On Death
    return 0;
}
```

### Example 2: Registering in a Trigger Factory

```cpp
#include <unordered_map>
#include <string>
#include <memory>
#include "StopTriggersOnDeath.h"
#include "ITrigger.h"

// A simple factory storing constructors by trigger ID
using TriggerFactory = std::unordered_map<std::string, std::function<std::unique_ptr<ITrigger>()>>;

void registerStopOnDeathTrigger(TriggerFactory& factory)
{
    factory.emplace(
        StopTriggersOnDeath().getId(),
        []() -> std::unique_ptr<ITrigger> { return std::make_unique<StopTriggersOnDeath>(); }
    );
}

int main()
{
    TriggerFactory factory;
    registerStopOnDeathTrigger(factory);

    // Later: create trigger by ID
    auto it = factory.find("Stop Triggers On Death");
    if (it != factory.end())
    {
        std::unique_ptr<ITrigger> trigger = it->second();
        // use trigger...
    }

    return 0;
}
```

---

## Notes

- **Static Storage**: The returned C‑string is a compile‑time literal stored in static memory. Do **not** attempt to `delete[]` or modify it.
- **Override Requirement**: This method overrides a pure virtual function in the base `ITrigger` interface—failing to implement it will make the derived class abstract.
- **Thread Safety**: Since the returned pointer references immutable static data, it is inherently thread-safe for read‑only use.
- **Performance**: The implementation is extremely lightweight (just returning a pointer), so calling `getId()` has negligible performance overhead.

---
```

# init

```markdown
# `init()`

```cpp
void init() override;
```

---

## Overview

The `init()` method bootstraps the “Stop Triggers on Death” toggle in your mod’s **Level** menu tab. Internally, it:

1. Locates the `tab.level` menu pane.
2. Adds a new toggle control keyed to `level.stoptrigondeath`.
3. Applies a default description to the toggle.
4. Hooks up any configured key‑bindings.

This ensures that users can enable or disable the “stop triggers on death” behavior at runtime via the in‑game menu (and hotkeys).

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                           |
|-------------|---------------------------------------|
| `void`      | No return value. Side‑effects only.   |

---

## Exceptions / Errors

| Exception Type          | Condition                                                                          |
|-------------------------|------------------------------------------------------------------------------------|
| `std::runtime_error`    | Thrown if the menu tab `"tab.level"` cannot be found (missing or mis‑named tab).   |
| `std::exception`        | May be thrown on failure to allocate or register the toggle internally.            |

> **Note:** The exact exception types depend on your GUI framework’s implementation details.
> Always wrap calls in a try/catch block if you need to guarantee stability.

---

## Examples

### Example 1: Basic Module Initialization

```cpp
#include "LevelModule.hpp"
#include "gui/MenuTab.hpp"

class LevelModule : public IMenuModule {
public:
    void init() override {
        // Add the "Stop triggers on death" toggle under the Level tab
        auto tab = gui::MenuTab::find("tab.level");
        tab
            ->addToggle("level.stoptrigondeath")
            ->setDescription()    // Uses default description from localization keys
            ->handleKeybinds();   // Enables hotkey toggling
    }
};
```

### Example 2: Handling Missing Tab Gracefully

```cpp
#include <iostream>
#include "gui/MenuTab.hpp"

void init() override {
    try {
        auto tab = gui::MenuTab::find("tab.level");
        tab
            ->addToggle("level.stoptrigondeath")
            ->setDescription("Stop all triggers when the player dies.")
            ->handleKeybinds();
    }
    catch (const std::runtime_error& e) {
        std::cerr << "[LevelModule] Failed to initialize menu toggle: " << e.what() << "\n";
        // Fallback logic or silent failure
    }
}
```

---

## Notes

- **Fluent Interface**: The calls to `addToggle()`, `setDescription()`, and `handleKeybinds()` can be chained thanks to the toggle object returning a reference to itself.
- **Localization**: Calling `setDescription()` without arguments uses a default localization key derived from `"level.stoptrigondeath"`. You can override it by passing a custom string:  
  ```cpp
  ->setDescription("Prevent triggers from firing after death.")
  ```
- **Key‑binding Support**: `handleKeybinds()` hooks this toggle into your application’s global key‑binding manager. Omit it if you want menu‑only control.
- **Initialization Phase**: `init()` must be invoked during your mod’s GUI setup phase—typically before the menu is displayed. Calling it at runtime (after menu construction) will have no effect on existing menu instances.
- **Thread Safety**: Ensure that menu construction (and therefore `init()`) occurs on the main/UI thread of your application.

---

*Document generated by OpenAI ChatGPT on your C++ GUI module.*
```

# update

# `update`

## Overview
The `update` method is part of the game layer lifecycle; it processes frame-based logic updates by delegating to `GJBaseGameLayer::update`. It ensures that updates only occur when the `PlayLayer` context is available and no players are currently marked as dead. This prevents unnecessary frame updates when the game is in an invalid state or the player is incapacitated.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `dt` | `float` | Time elapsed since the last update call, typically used to keep physics and animations frame-rate independent. |

## Returns
- **Type:** `void`
- **Description:** No value is returned.

## Exceptions/Errors
- This function does not throw exceptions.
- If the `PlayLayer` instance is not available, it safely skips any update logic by directly delegating to the base implementation to avoid dereferencing null pointers.

## Examples

### Example 1: Frame Update Processing
```cpp
float deltaTime = 0.016f; // Approx. 60 FPS
gameLayer->update(deltaTime);
// If PlayLayer is present and both players are alive, this calls GJBaseGameLayer::update(0.016f).
```

### Example 2: Early Exit when Player is Dead
```cpp
// Simulate player death
player1->m_isDead = true;
gameLayer->update(0.016f);
// Since player1 is dead, the function returns immediately and the base update is skipped.
```

## Notes
- The method first checks if a `PlayLayer` instance exists via `utils::get<PlayLayer>()`. If absent, it simply forwards the call to `GJBaseGameLayer::update`.
- Player death is determined by the `m_isDead` flag on `m_player1` or `m_player2`. If either player is dead, no update is performed to halt game logic progression until the state is resolved.
- This guard ensures the base update logic is only executed during valid play states, preventing unnecessary processing after a fail state.