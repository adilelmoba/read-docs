# $modify

# `$modify` Hook Class (player.forceghosttrail)

> **Namespace:** (global)  
> **Inherits:** `PlayerObjectFGTHookImpl`, `PlayerObject`  
> **Hook Delegate:** `player.forceghosttrail`

---

## Overview

The `$modify` hook class intercepts calls to `PlayerObject::toggleGhostEffect(GhostType)` and enforces a “ghost trail” effect while the player is alive and the game’s play layer is active. By wiring into the `"player.forceghosttrail"` delegate, mods and scripts can hook or unhook this behavior at runtime to force-enable the ghost trail, regardless of other game logic.

---

## Method: `toggleGhostEffect`

```cpp
void toggleGhostEffect(GhostType state);
```

### Parameters

| Name    | Type       | Description                                                                                 |
|:--------|:-----------|:--------------------------------------------------------------------------------------------|
| state   | `GhostType`| The desired ghost-trail state (`Enabled`, `Disabled`, etc.). Will be overridden to `Enabled` if the player is alive and the PlayLayer is active. |

### Returns

```cpp
void
```
This method does not return a value.

### Behavior

1. **Checks player status**  
   - If the player is **not dead** (`!this->m_isDead`)  
   - **and** the game’s `PlayLayer` is currently instantiated (`utils::get<PlayLayer>() != nullptr`)  
2. **Forces** `state = GhostType::Enabled`.  
3. Calls the original `PlayerObject::toggleGhostEffect(state)` to preserve base functionality.

---

## Exceptions / Errors

This hook override does **not** throw C++ exceptions. However, be aware of:

| Condition                                                              | Outcome                                                                                                          |
|-----------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|
| `utils::get<PlayLayer>()` returns `nullptr`                           | The override will **not** force-enable the ghost effect; `state` remains as originally passed.                   |
| `this->m_isDead == true`                                              | The override will **not** force-enable the ghost effect; `state` remains as originally passed.                   |

---

## Usage Examples

### Example 1: Forcing Ghost Trail During Gameplay

> **Scenario:** You want the player’s ghost trail to always be visible while they’re alive and actively playing.

```cpp
// This registration is done once—typically at mod initialization.
// The ADD_HOOKS_DELEGATE macro wires the hook into the engine.
class $modify(PlayerObjectFGTHookImpl, PlayerObject) {
    ADD_HOOKS_DELEGATE("player.forceghosttrail");

    void toggleGhostEffect(GhostType state) {
        if (!this->m_isDead && utils::get<PlayLayer>())
            state = GhostType::Enabled;
        PlayerObject::toggleGhostEffect(state);
    }
};

// Later, in Lua/console:
//   call(player.forceghosttrail, true)   -- turns on the forced hook
//   call(player.forceghosttrail, false)  -- turns off the forced hook
```

### Example 2: Manual Override Attempt from Code

> **Scenario:** In another part of your code, you attempt to disable the ghost trail. The hook will re-enable it if the player is alive and in the play layer.

```cpp
// Somewhere else in your mod code
auto player = utils::get<PlayerObject>();
if (player) {
    // Attempt to disable ghost trail...
    player->toggleGhostEffect(GhostType::Disabled);

    // Because of the $modify hook above, 
    // toggleGhostEffect will actually re-enable it if conditions match.
}
```

### Example 3: Disabling the Hook at Runtime

> **Scenario:** You want to temporarily restore original behavior (no forced ghost trail).

```lua
-- Using the hook delegate “player.forceghosttrail” in Lua:
if call(player.forceghosttrail, false) then
    print("Forced ghost trail disabled – original behavior restored.")
else
    print("Failed to disable forced ghost trail.")
end
```

---

## Notes & Considerations

- **Hook Registration:**  
  The `ADD_HOOKS_DELEGATE("player.forceghosttrail")` macro exposes this hook to the engine’s hook-management system (console, Lua, etc.). Without it, the override will not be configurable at runtime.

- **Preserving Original Logic:**  
  Always calls `PlayerObject::toggleGhostEffect(state)` at the end to ensure no unintended side‑effects—other game systems depending on this method still work as expected.

- **Conditional Enforcement:**  
  By checking `!m_isDead` and `utils::get<PlayLayer>()`, you avoid forcing a ghost trail when the player is dead or not in an active play session (e.g., menus, cutscenes).

- **Thread Safety:**  
  Ensure any calls to this hook or to `toggleGhostEffect` occur on the main game thread (where `PlayLayer` is valid), to prevent race conditions or null‑pointer access.

---

### Related Types

| Type                 | Description                                           |
|:---------------------|:------------------------------------------------------|
| `PlayerObject`       | Base class representing the in‑game player character. |
| `GhostType`          | Enumeration of possible ghost trail states.           |
| `PlayLayer`          | Core game layer where gameplay (and ghost trails) run.|
| `PlayerObjectFGTHookImpl` | Internal hook‑implementation helper base class.    |

---

*Document generated by [YourModDocTool v1.0]*

# getId

```markdown
# `getId`

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Overview

The `getId` method provides a unique, human‐readable identifier for the implementing class. In this concrete override, it always returns the literal `"Force Ghost Trail"`. This can be used for logging, debugging, or any situation where a textual ID of the object’s type or role is required.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns

| Type           | Description                                                             |
| -------------- | ----------------------------------------------------------------------- |
| `const char*`  | A pointer to the literal `"Force Ghost Trail"`. Remains valid for the life of the program. |

---

## Exceptions / Errors

This method does **not** throw any exceptions and does not perform any dynamic memory allocation or I/O. It has no error conditions.

---

## Examples

### Example 1: Printing the ID to stdout

```cpp
#include <iostream>

// Assume MyEffect inherits from a base class that declares getId().
class ForceGhostTrailEffect : public SomeBaseEffect {
public:
    [[nodiscard]] const char* getId() const override {
        return "Force Ghost Trail";
    }
};

int main() {
    ForceGhostTrailEffect effect;
    std::cout << "Effect ID: " << effect.getId() << std::endl;
    // Output: Effect ID: Force Ghost Trail
    return 0;
}
```

### Example 2: Comparing IDs in a factory or registry

```cpp
#include <string>
#include <vector>
#include <algorithm>

// Registry of effect pointers
std::vector<SomeBaseEffect*> registry;

// Finds and activates the "Force Ghost Trail" effect
void activateForceGhostTrail() {
    auto it = std::find_if(registry.begin(), registry.end(),
        [](SomeBaseEffect* e){
            return std::string(e->getId()) == "Force Ghost Trail";
        });
    if (it != registry.end()) {
        (*it)->activate();
    }
}
```

---

## Notes

- **`[[nodiscard]]` attribute**: Informs the compiler to warn if the return value is ignored, encouraging correct usage (i.e., not accidentally discarding the ID).
- **String literal lifetime**: The returned pointer references a static literal. It’s safe to use/read for the duration of the program but must **not** be `delete`d or modified.
- **Override semantics**: This signature overrides a virtual method in the base class, ensuring polymorphic behavior when using pointers or references to the base.
- **Performance**: Extremely lightweight; no allocations or runtime branching.
```

# getId

# `getId`

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Overview

The `getId` member function provides a stable, compile‑time string identifier for the derived class. This function is marked `override`, indicating it implements a virtual interface from a base class, and `[[nodiscard]]` to encourage callers to use its return value. In this particular implementation, it unconditionally returns the literal `"No Ghost Trail"`.

---

## Signature

| Component         | Description                                                                                  |
|-------------------|----------------------------------------------------------------------------------------------|
| `[[nodiscard]]`   | Offers a compiler hint to warn if the return value is ignored.                               |
| `const char*`     | Return type: pointer to a null‑terminated C‑string literal.                                  |
| `getId()`         | Function name and parameter list (empty).                                                   |
| `const`           | Promises not to modify the object’s state.                                                  |
| `override`        | Indicates this method overrides a virtual function in the base class.                       |

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type         | Description                                                                                   |
|--------------|-----------------------------------------------------------------------------------------------|
| `const char*`| A pointer to a statically allocated, null‑terminated string literal: `"No Ghost Trail"`.      |

The caller must **not** attempt to `delete[]` or `free` this pointer. It remains valid for the lifetime of the program.

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions and does not perform any dynamic allocation. There are no error conditions.

---

## Examples

### Example 1: Direct Call on an Object

```cpp
#include <iostream>

class Base {
public:
    virtual const char* getId() const = 0;
    virtual ~Base() = default;
};

class NoGhostTrail : public Base {
public:
    [[nodiscard]] const char* getId() const override {
        return "No Ghost Trail";
    }
};

int main() {
    NoGhostTrail ngr;
    std::cout << "Identifier: " << ngr.getId() << std::endl;
    // Output: Identifier: No Ghost Trail
    return 0;
}
```

### Example 2: Polymorphic Usage via Pointer

```cpp
#include <vector>
#include <memory>
#include <iostream>

void printId(const Base* obj) {
    // If we accidentally ignore the nodiscard return value,
    // some compilers can warn us.
    std::cout << "Object ID is: " << obj->getId() << "\n";
}

int main() {
    std::vector<std::unique_ptr<Base>> objects;
    objects.push_back(std::make_unique<NoGhostTrail>());

    for (const auto& ptr : objects) {
        printId(ptr.get());
    }
    // Output: Object ID is: No Ghost Trail

    return 0;
}
```

---

## Notes

- **Static Lifetime**  
  The returned string is a literal embedded in the program’s read-only data segment. It is valid for the entire lifetime of the application.

- **`[[nodiscard]]` Attribute**  
  Encourages users to handle the return value. Some compilers will generate a warning if the result of `getId()` is ignored, helping to avoid logical oversights.

- **No Side Effects**  
  This function does not modify object state, allocate memory, or perform I/O. It is thread-safe as it simply returns a constant string.

- **Override Contract**  
  Ensure the base class has a virtual method with the exact signature (including cv‑qualifiers) to properly override. Mismatching signatures will prevent overriding and may lead to unexpected behavior.

# init

# `init`

## Overview
Initializes the player interface menu entry for forcing the ghost trail visualization feature. When the toggle is activated, the configuration is updated to disable the “no ghost trail” setting and the current ghost effect for the active player(s) is recalculated. This ensures that in both single-player and dual-player modes the ghost trail is enforced immediately after the toggle is engaged.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `void`  
- **Description:** This method does not return a value; it performs menu setup and registers a callback.

## Exceptions/Errors
- None explicitly thrown.  
- Safety relies on `gui::MenuTab::find` returning a valid pointer and on `utils::get<PlayLayer>()` successfully resolving to a live `PlayLayer`. If those pointers are `nullptr`, the function gracefully returns without performing the toggle update.

## Examples

### Example 1: Custom `init` override in a mod
```cpp
class PlayerMenuManager : public BaseMenuManager {
    void init() override {
        auto tab = gui::MenuTab::find("tab.player");
        tab->addToggle("player.forceghosttrail")->setDescription("Force ghost trail")->handleKeybinds()
           ->callback([](bool enabled) {
               config::set("player.noghosttrail", false);
               auto* playLayer = utils::get<PlayLayer>();
               if (!playLayer) return;

               auto player1 = static_cast<PlayerObjectGTHook*>(playLayer->m_player1);
               player1->toggleGhostEffect(player1->m_fields->m_curGhostType);
               if (playLayer->m_gameState.m_isDualMode) {
                   auto player2 = static_cast<PlayerObjectGTHook*>(playLayer->m_player2);
                   player2->toggleGhostEffect(player2->m_fields->m_curGhostType);
               }
           });
    }
};
```

### Example 2: Triggering from a lifecycle hook
```cpp
void MyMod::onMenuReady() {
    auto menuManager = new PlayerMenuManager();
    menuManager->init();  // Registers the ghost trail toggle in the player tab
}
```

## Notes
- The toggle created in this method is part of the `"tab.player"` GUI tab and is configured to handle keybinds automatically.
- Inside the callback, the `player.noghosttrail` configuration key is set to `false` to ensure that forcing the ghost trail overrides any “no ghost trail” setting.
- The ghost effect is toggled by casting `m_player1`/`m_player2` to `PlayerObjectGTHook*`, so this override depends on the custom player hook implementation being available and properly initialized.
- Dual-mode handling checks `pl->m_gameState.m_isDualMode` before processing the second player to avoid dereferencing a null pointer in single-player mode.

# init

```markdown
# `init()`

```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    tab->addToggle("player.noghosttrail")
       ->setDescription()
       ->handleKeybinds()
       ->callback([](bool v) {
           config::set("player.forceghosttrail", false);
           auto* pl = utils::get<PlayLayer>();
           if (!pl) return;

           auto p1 = static_cast<PlayerObjectGTHook*>(pl->m_player1);
           auto p2 = static_cast<PlayerObjectGTHook*>(pl->m_player2);
           p1->toggleGhostEffect(p1->m_fields->m_curGhostType);
           if (pl->m_gameState.m_isDualMode)
               p2->toggleGhostEffect(p2->m_fields->m_curGhostType);
       });
}
```

---

## Overview

The `init()` method overrides a base initialization hook to register a “No Ghost Trail” toggle in the Player menu tab of the GUI. When this toggle is flipped, it:

1. Disables any forced ghost trail in the configuration.
2. Retrieves the current game’s `PlayLayer`.
3. Toggles the ghost‐trail effect on the primary player object.
4. If the game is in dual‐player mode, toggles the ghost‐trail effect on the secondary player object as well.

This allows users to dynamically enable or disable player ghost‐trail visuals at runtime via the mod menu.

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| –    | –    | –           |

---

## Returns

| Type | Description                     |
|------|---------------------------------|
| void | No return value (side-effecting) |

---

## Exceptions / Errors

This method does **not** explicitly throw exceptions. However, note the following potential runtime pitfalls:

- **Null‐pointer dereference**  
  - If `gui::MenuTab::find("tab.player")` fails (returns `nullptr`), calling `addToggle(...)` will result in undefined behavior.
  - If `utils::get<PlayLayer>()` returns `nullptr`, the callback will early‐exit, so the ghost toggling is safely skipped.
- **Invalid cast**  
  - The code statically casts `m_player1`/`m_player2` to `PlayerObjectGTHook*`. If these pointers do not actually point to `PlayerObjectGTHook` instances, behavior is undefined.

Make sure the GUI system and game layer objects are properly initialized before `init()` is invoked.

---

## Examples

### Example 1: Basic Mod Integration

Here’s how you might call (or override) `init()` in your mod’s main class to register the No Ghost Trail toggle:

```cpp
class MyModLayer : public ModLayer {
public:
    void init() override {
        // Call base registration (if required)
        ModLayer::init();

        // Register the toggle as shown above
        auto tab = gui::MenuTab::find("tab.player");
        tab->addToggle("player.noghosttrail")
           ->setDescription("Disable the player's ghost trail effect")
           ->handleKeybinds()  // Enables hotkey control
           ->callback([](bool enabled) {
               config::set("player.forceghosttrail", false);
               auto* playLayer = utils::get<PlayLayer>();
               if (!playLayer) return;

               auto p1 = static_cast<PlayerObjectGTHook*>(playLayer->m_player1);
               auto p2 = static_cast<PlayerObjectGTHook*>(playLayer->m_player2);
               p1->toggleGhostEffect(p1->m_fields->m_curGhostType);
               if (playLayer->m_gameState.m_isDualMode)
                   p2->toggleGhostEffect(p2->m_fields->m_curGhostType);
           });
    }
};
```

### Example 2: Programmatic Toggle Control

You can also simulate toggling the option in code (e.g., for automated tests or scripting):

```cpp
// Locate the toggle widget and flip its state programmatically
auto tab = gui::MenuTab::find("tab.player");
if (auto* toggle = tab->getToggle("player.noghosttrail")) {
    // Turn off the ghost trail
    toggle->setValue(true);
    // This will invoke the callback, disabling forced trails and updating visuals
}
```

---

## Notes

- **Configuration Reset**  
  The callback always calls `config::set("player.forceghosttrail", false)` to ensure no residual forced‐on state remains in the config file. If you want to support re‐enabling forced trails, you must handle that separately.
- **Dual Mode Handling**  
  In dual‐player modes, both player 1 and player 2 ghost trails are toggled—be sure your `PlayerObjectGTHook` correctly abstracts both players.
- **Keybind Support**  
  Calling `handleKeybinds()` registers a default keybinding (if defined) so users can toggle the option without opening the menu.
- **Thread Safety**  
  The code assumes it is executed on the main thread during initialization or UI interaction. Avoid calling from background threads.
- **Dependency Ordering**  
  Ensure that `gui::MenuTab` and `PlayLayer` singletons (or retrieval mechanisms) are ready before `init()` runs. Typically this is guaranteed if you hook into the engine’s mod‐initialization sequence.

---
```

*Generated on `YYYY-MM-DD` by the Mod Documentation Generator.*

# toggleGhostEffect

# `toggleGhostEffect`

Toggles or changes the “ghost” visual effect on a player object by updating its current ghost‐type field and delegating to the base `PlayerObject` implementation.

---

## Syntax

```cpp
void toggleGhostEffect(GhostType p0);
```

---

## Overview

`toggleGhostEffect` is a member function that:

1. Updates the internal field `m_curGhostType` to the new ghost effect type (`p0`).
2. Invokes the base‐class implementation `PlayerObject::toggleGhostEffect(p0)` to actually apply or remove the visual effect.

This method is typically used in gameplay code to make a player character appear translucent, spectral, invisible, or otherwise “ghostly.”

---

## Parameters

| Parameter | Type       | Description                                                                                 |
|-----------|------------|---------------------------------------------------------------------------------------------|
| `p0`      | `GhostType`| The new ghost‐effect type to apply. Controls appearance/behavior such as invisibility, spectral aura, etc. |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **Null‐pointer dereference**: If `m_fields` is not properly initialized, accessing `m_fields->m_curGhostType` will lead to undefined behavior (likely a crash).
- **Base‐class errors**: If `PlayerObject::toggleGhostEffect(p0)` throws (for example, on invalid ghost‐type transitions or low‐level renderer errors), this will propagate to the caller.
- **Invalid `GhostType`**: Passing an out‐of‐range or unsupported enum value for `GhostType` may trigger assertions or undefined behavior, depending on the base‐class implementation.

---

## Examples

Below are two usage scenarios. These snippets assume you have a valid pointer or reference to a player‐object instance.

### Example 1: Enable a spectral ghost effect

```cpp
#include "PlayerObject.h"
#include "GhostType.h"

void makePlayerSpectral(PlayerObject* player) {
    if (!player) return;

    // Apply a spectral aura effect:
    player->toggleGhostEffect(GhostType::Spectral);
}
```

### Example 2: Switch from invisibility back to normal

```cpp
#include "PlayerObject.h"
#include "GhostType.h"

void restorePlayerVisibility(PlayerObject& player) {
    // Suppose player is currently invisible; reset them to “None”:
    player.toggleGhostEffect(GhostType::None);
}
```

---

## Notes

- **Field Update**:  
  Internally, `toggleGhostEffect` writes to `m_fields->m_curGhostType`. The `m_fields` struct holds runtime‐modifiable properties for the player object.
  
- **Delegation to Base Class**:  
  After updating the local field, it calls `PlayerObject::toggleGhostEffect(p0)`. The base class is responsible for the actual rendering update, physics tweaks, and network synchronization.
  
- **Thread Safety**:  
  This method is **not** inherently thread‐safe. All calls should be serialized through your game’s main update or render thread.
  
- **Extending Behavior**:  
  If you subclass `PlayerObject`, you can override `toggleGhostEffect` to inject custom logic (sound, particles) before or after calling `PlayerObject::toggleGhostEffect(p0)`.

---

*End of `toggleGhostEffect` documentation.*

# toggleGhostEffect

# `toggleGhostEffect`

```cpp
void toggleGhostEffect(GhostType p0);
```

---

## Overview

`toggleGhostEffect` is a convenience wrapper around the base `PlayerObject::toggleGhostEffect` method. It ensures that whenever the player is alive **and** the game’s `PlayLayer` is active, the ghost effect is forcibly set to `Enabled`, regardless of the input parameter. Otherwise, it passes the caller’s desired `GhostType` through to the underlying implementation.

---

## Parameters

| Name | Type       | Description                                                                                     |
| ---- | ---------- | ----------------------------------------------------------------------------------------------- |
| p0   | `GhostType` | The desired ghost‐effect state. If the player is not dead and the PlayLayer exists, this value is overridden to `GhostType::Enabled`. |

---

## Return Value

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

This function does **not** throw exceptions directly. However, be mindful of:

- **Null or invalid `PlayLayer`**: If `utils::get<PlayLayer>()` internally fails (e.g. the layer is not initialized), the ghost effect override simply will not occur.
- **Uninitialized `this` pointer**: Calling this method on a destroyed or uninitialized player object is undefined behavior.

---

## Usage Examples

### Example 1: Forcing a Ghost Fade-In on Respawn

When the player respawns, you might want to give them a brief “ghost” fade‑in effect to indicate invulnerability:

```cpp
// Somewhere in your respawn logic...
if (player->isRespawning()) {
    // Attempt to fade in the ghost effect; if alive & in PlayLayer, this will be Enabled.
    player->toggleGhostEffect(GhostType::FadeIn);
}
```

### Example 2: Explicitly Disabling the Ghost Effect

When the player gains a permanent power-up that cancels any ghost effect, you can explicitly disable it. Note that if the player is alive and the game layer is active, disabling will be overridden to Enabled:

```cpp
// Trying to remove any ghosting. But if the player is alive & in PlayLayer,
// it'll re-enable automatically.
player->toggleGhostEffect(GhostType::Disabled);
```

---

## Notes

- **Automatic Override**  
  If `!this->m_isDead && utils::get<PlayLayer>()` evaluates to `true`, then `p0` is forcibly set to `GhostType::Enabled`. This ensures that an active player in the main game scene always shows the ghost effect when calling this method.

- **Delegation to Base Class**  
  After applying the override logic, the call is delegated to `PlayerObject::toggleGhostEffect(GhostType)`. Any additional behavior (animation curves, shader switches, timers) resides in the base implementation.

- **Typical GhostType Enumeration**  
  The `GhostType` enum often includes values such as:
  ```cpp
  enum class GhostType {
      Disabled,    // No ghost effect
      Enabled,     // Full ghost effect (e.g. semi‑transparent)
      FadeIn,      // Gradually increase transparency
      FadeOut      // Gradually remove transparency
  };
  ```
  Ensure your project’s definition matches.

- **Thread Safety**  
  This method is intended to be called from the main game thread (typically the Cocos2d-x or equivalent engine loop). Calling it from other threads may lead to race conditions when checking `m_isDead` or retrieving `PlayLayer`.

---

*End of documentation.*

# toggleGhostEffect

# `toggleGhostEffect`

Toggles the “ghost” visual effect on a player object. Although this method accepts a `GhostType` parameter, the current implementation forcibly disables the ghost effect (by resetting the parameter to `GhostType::Disabled`) before delegating the call to the base class. This effectively only turns _off_ any active ghost effect.

---

## Overview

```cpp
void toggleGhostEffect(GhostType p0) {
    p0 = GhostType::Disabled;                  // Force-disable ghost effect
    PlayerObject::toggleGhostEffect(p0);       // Delegate to base implementation
}
```

In its present form, calling `toggleGhostEffect` will **always** disable the ghost effect, regardless of the argument passed. This may be intentional (e.g., as a temporary stub or a hard “off” switch), or it may be an implementation oversight.

---

## Parameters

| Name | Type       | Description                                                                                   |
|:----:|:-----------|:----------------------------------------------------------------------------------------------|
| p0   | `GhostType` | The ghost effect mode to apply. *Currently ignored* — it will always be reset to `Disabled`. |

---

## Returns

```cpp
void
```
This function does not return a value.

---

## Exceptions / Errors

This method does not throw exceptions. Any errors or invalid states should be handled (or asserted) in the base class implementation of `PlayerObject::toggleGhostEffect(GhostType)`.

---

## Examples

### Example 1: Attempt to enable the ghost effect

```cpp
#include "PlayerObject.h"
#include "GhostType.h"

// Even though we pass GhostType::Enabled, the effect will be disabled.
player.toggleGhostEffect(GhostType::Enabled);
// -> Internally calls PlayerObject::toggleGhostEffect(GhostType::Disabled);
```

### Example 2: Explicitly disabling the ghost effect

```cpp
#include "PlayerObject.h"
#include "GhostType.h"

// Clear any existing ghost effect.
player.toggleGhostEffect(GhostType::Disabled);
// -> Internally calls PlayerObject::toggleGhostEffect(GhostType::Disabled);
```

---

## Notes

- **Forced Disable:** The assignment `p0 = GhostType::Disabled;` overrides any caller‑provided mode. If the intention is to respect the passed parameter, remove or adjust that line.
- **Delegation:** After forcing the mode, the method delegates to `PlayerObject::toggleGhostEffect`, which contains the actual logic for toggling the effect.
- **Potential Bug/Stub:** If you expected this method to toggle or switch between different ghost modes, you may need to update the implementation to use the incoming `p0` value rather than unconditionally disabling it.
- **Enum Reference:** See the `GhostType` enumeration for available modes (e.g., `Disabled`, `Enabled`, `Flicker`, `Outline`, etc.).

---

*Document generated by an expert software engineer.*