# $modify

```markdown
# `$modify` Macro

---

## Overview

The `$modify` macro is part of the engine’s modding/hooking framework. It allows you to inject, override, or extend methods and properties of an existing class **at compile‑time** without touching the original source code. Internally, it generates a subclass or mixin that is registered with the engine, applying your custom logic when the game or application runs.

In the example below, we use `$modify` to disable the “squish” effect that normally plays when the player jumps (`PlayerObject::animatePlatformerJump`). By providing an empty override, we remove any vertical scaling, yielding a more rigid, unsquashed jump animation.

---

## Macro Parameters

| Parameter     | Type        | Description                                                                 |
|---------------|-------------|-----------------------------------------------------------------------------|
| `HookName`    | identifier  | A unique name for this modification hook. Used internally by the framework. |
| `TargetClass` | class name  | The name of the existing class you want to patch or extend.                 |

**Signature**  
```cpp
class $modify(HookName, TargetClass) {
    // your overrides and injected members here…
};
```

---

## Overridden Method: `animatePlatformerJump`

In this hook, we override the jump‐animation routine of `PlayerObject`.

```cpp
void animatePlatformerJump(float delta);
```

| Parameter | Type    | Description                                  |
|-----------|---------|----------------------------------------------|
| `delta`   | `float` | Time elapsed since the last frame (in seconds). |

**Returns:** `void`  
This override suppresses the base class’s squish animation entirely.

---

## Returns

### `$modify` Macro
- **None (void)**  
  The macro itself does not produce a runtime value. Instead, it performs a compile‐time injection of your modifications into `TargetClass`.

### `animatePlatformerJump`
- **`void`**  
  The override has no return value.

---

## Exceptions / Errors

| Error Type      | Condition                                                                                                    |
|-----------------|--------------------------------------------------------------------------------------------------------------|
| **Compile‑time**| • Duplicate `HookName` definitions → redefinition error. <br> • Unknown `TargetClass` → “unknown type/class” error. <br> • Signature mismatch on overridden methods → warning or error depending on compiler settings. |
| **Link‑time**   | • Missing registration macros (e.g., `ALL_DELEGATES_AND_SAFE_PRIO`) → unresolved symbol errors.               |

---

## Examples

### Example 1: Disable Player Jump Squish
```cpp
class $modify(NoPlatformerJumpSquishPOHook, PlayerObject) {
    ALL_DELEGATES_AND_SAFE_PRIO("player.noplatformersquish")
    
    // Override the jump animation to remove the squash effect entirely.
    void animatePlatformerJump(float delta) {
        // Intentionally empty: skip default squish logic.
    }
};
```

### Example 2: Add Debug Logging to Enemy Updates
```cpp
class $modify(EnemyUpdateLoggingHook, EnemyObject) {
    ALL_DELEGATES_AND_SAFE_PRIO("enemy.logupdate")
    
    // Extend the existing update routine with a debug message.
    void update(float delta) {
        // Call the original update first.
        super::update(delta);
        
        // Then log current state for debugging.
        log("EnemyObject::update called; delta = " + std::to_string(delta));
    }
};
```

---

## Notes

- **`ALL_DELEGATES_AND_SAFE_PRIO`**  
  This helper macro sets up delegate chaining and assigns a safe execution priority. Consult its own documentation to understand priority levels and delegate semantics.
  
- **Unique Hook Names**  
  Always choose a descriptive, unique `HookName` to avoid collisions with other mods or built‑in hooks.
  
- **Signature Matching**  
  The overridden method’s signature must exactly match the base class’s signature. Otherwise, your override will not be applied.
  
- **Performance Considerations**  
  Hooks run in hot paths (e.g., rendering, physics). Keep your injected logic as lightweight as possible to avoid frame-rate drops.
  
- **Testing**  
  After applying hooks to core engine classes, thoroughly test all affected game states—especially loading, saving, and transitions—to ensure stability.
```

# animatePlatformerJump

```markdown
# `animatePlatformerJump`

```cpp
// Animate the vertical jump sequence of a platformer character.
// deltaTime is the elapsed time (in seconds) since the last frame/update.
void animatePlatformerJump(float deltaTime);
```

---

## Overview

`animatePlatformerJump` drives the visual jump animation for a 2D platformer character. By supplying the time elapsed since the last update, the function advances the character’s jump arc, updates the sprite frame (or skeletal pose), and optionally applies gravity/jump‐velocity logic to determine ascending, peak, and descending phases.

---

## Parameters

| Name        | Type    | Description                                                                                     |
| ----------- | ------- | ----------------------------------------------------------------------------------------------- |
| `deltaTime` | `float` | Time in **seconds** since the previous frame or update call. Must be non‑negative.              |

---

## Returns

This function does **not** return a value.

| Return Type | Description                                   |
| ----------- | --------------------------------------------- |
| `void`      | No return value; updates internal animation.  |

---

## Exceptions / Errors

- **Invalid Parameter**  
  - If `deltaTime` is negative, the function will internally clamp it to `0.0f` to avoid reversing animation/state.
- **Animation Buffer Overrun**  
  - If called without a valid animation context (e.g., no sprite or animation data bound), behavior is undefined. Be sure to initialize your character’s animation data before calling.

---

## Examples

### Example 1: Integrating into the Main Game Loop

```cpp
#include "PlatformerEngine.h"
#include "Timer.h"

int main() {
    PlatformerEngine engine;
    Timer timer;

    // Main game loop
    while (engine.isRunning()) {
        float deltaTime = timer.restart();   // time since last frame

        engine.handleInput();
        engine.applyPhysics(deltaTime);

        // Advance jump animation (if the player is currently jumping)
        animatePlatformerJump(deltaTime);

        engine.render();
    }

    return 0;
}
```

---

### Example 2: Triggering a Jump and Animating It

```cpp
#include "Player.h"
#include "AnimationController.h"

Player player;
AnimationController animCtrl;

// Called when the player presses the jump button
void onJumpButtonPressed() {
    if (player.isOnGround()) {
        player.velocity.y = player.getJumpVelocity();  // launch upwards
        animCtrl.play("jump_start");                   // start jump animation
    }
}

// Called once per frame/update
void updateFrame(float deltaTime) {
    // Update physics first so we know where in the jump arc we are
    player.updatePhysics(deltaTime);

    // Now animate the jump based on updated physics state
    animatePlatformerJump(deltaTime);

    // Continue with other updates…
    animCtrl.update(deltaTime);
    renderScene();
}
```

---

## Notes

- **Implementation Stub**  
  The current function signature is a placeholder. You must implement:
  - Frame selection (e.g., ascending vs. descending sprite).
  - Interpolation of sprite sheets or blend trees for skeletal rigs.
  - Integration with your physics system’s gravity and vertical velocity.
- **Ordering Matters**  
  Always call physics updates **before** `animatePlatformerJump` to ensure the animation state matches the true jump arc.
- **Performance Tips**  
  - Cache pointers/references to sprite/animation data to avoid costly lookups each frame.
  - If your engine supports it, use delta‑time–based easing curves or blend‑factor interpolation to smooth transitions.
- **Extensibility**  
  You can overload or extend this function to accept additional parameters (e.g., custom gravity, jump height modifiers, double‑jump flags) as your game’s feature set grows.
```

# getId

# `getId`

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Overview

`getId` returns a unique, human‑readable identifier for the animation action. In this particular implementation, it indicates that no platformer jump animation is available or used. This identifier can be leveraged for:

- **Logging** and **debugging** purposes  
- **Serialization** or **configuration** lookups  
- **Runtime action registration** and **dispatch**

Because it is marked `[[nodiscard]]`, callers are encouraged not to ignore its return value.

---

## Parameters

This method takes **no parameters**.

---

## Returns

| Type         | Description                                                                                       |
|--------------|---------------------------------------------------------------------------------------------------|
| `const char*`| A null‑terminated string literal representing the unique ID of this animation action. Never null. |

---

## Exceptions / Errors

This method is exception‑safe and does **not** throw. There are no runtime error conditions (it simply returns a compile‑time string literal).

---

## Usage Examples

### Example 1: Simple Logging

```cpp
#include <iostream>

// Assume AnimationAction is the base interface with getId() declared.
void logAnimationId(const AnimationAction& action) {
    std::cout << "[Animation] ID = " << action.getId() << std::endl;
}

int main() {
    NoPlatformerJumpAnim jumpAnim;
    logAnimationId(jumpAnim);
    // Output: [Animation] ID = No Platformer Jump Anim
    return 0;
}
```

---

### Example 2: Conditional Handling

```cpp
#include <cstring>  // for std::strcmp

void handleAction(const AnimationAction& action) {
    if (std::strcmp(action.getId(), "No Platformer Jump Anim") == 0) {
        // Special case: no jump animation available
        // e.g., fall back to default idle animation
        // ...
    } else {
        // Process other animations
        // ...
    }
}

int main() {
    NoPlatformerJumpAnim jumpAnim;
    handleAction(jumpAnim);
    return 0;
}
```

---

### Example 3: Populating a Registry / Map

```cpp
#include <map>
#include <string>

int main() {
    std::map<std::string, AnimationAction*> actionRegistry;
    
    NoPlatformerJumpAnim jumpAnim;
    // Store actions in a registry keyed by their ID
    actionRegistry.emplace(jumpAnim.getId(), &jumpAnim);

    // Later lookup:
    auto it = actionRegistry.find("No Platformer Jump Anim");
    if (it != actionRegistry.end()) {
        // Found it!
        AnimationAction* act = it->second;
        // ...
    }
    return 0;
}
```

---

## Notes

- **Lifetime**: The returned pointer refers to a static string literal. It remains valid for the entire program duration—do **not** attempt to `delete` or modify it.
- **[[nodiscard]]**: The attribute helps catch mistakes where the returned ID might be ignored inadvertently.
- **Override Contract**: As an override of a virtual interface, each derived animation class should supply its own unique, descriptive ID.
- **Thread Safety**: Since the ID is a constant literal, concurrent calls by multiple threads are safe.
- **Conversion**: If you need a mutable or owned string, wrap it in an `std::string`, e.g.  
  ```cpp
  std::string id = jumpAnim.getId();
  ```
- **Performance**: Returning a pointer to a literal incurs zero allocation/copy overhead.

---

*End of Documentation*

# init

# `init`

```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    tab->addToggle("player.noplatformersquish")
       ->setDescription()
       ->handleKeybinds();
}
```

---

## Overview

The `init` method registers and configures a new toggle in the Player menu tab of the GUI. Specifically, it:

1. **Locates** the “Player” tab in the menu system by calling `gui::MenuTab::find("tab.player")`.
2. **Adds** a toggle control identified by the key `"player.noplatformersquish"`.
3. **Automatically sets** its description by looking up the localization key `player.noplatformersquish.description`.
4. **Enables** built‑in keybinding support so that the toggle can be altered via configured hotkeys.

This toggle typically prevents the player from being “squished” by moving platforms or similar in-game mechanics.

---

## Signature

```cpp
void init() override;
```

---

## Parameters

This method takes **no parameters**.

---

## Returns

- **Type:** `void`  
- **Description:** This method does not return any value.

---

## Exceptions / Error Handling

While `init()` itself does not explicitly throw, the following conditions may lead to undefined behavior or exceptions in your application if they occur:

| Condition                                                      | Possible Outcome                                                                             |
|----------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| `gui::MenuTab::find("tab.player")` returns `nullptr`           | Dereferencing `tab` will result in a crash (null‑pointer dereference).                       |
| The toggle ID `"player.noplatformersquish"` is invalid or taken | `addToggle(...)` may throw an exception (e.g., `std::invalid_argument`) or assert in debug.  |
| GUI subsystem not initialized before calling `init()`          | Underlying menu infrastructure may be unavailable, leading to errors or a no‑op.             |

**Recommendation:** Always ensure that your GUI/menu manager is initialized **before** invoking `init()` on modules or plugins that register controls.

---

## Examples

### Example 1: Basic Module Initialization

In this example, a mod or plugin class overrides `init()` to register the “No Platformer Squish” toggle during startup.

```cpp
class NoSquishMod : public Module {
public:
    void init() override {
        // Ensure base initialization (if applicable)
        Module::init();

        // Register the toggle in the Player menu
        auto playerTab = gui::MenuTab::find("tab.player");
        playerTab->addToggle("player.noplatformersquish")
                 ->setDescription()    // auto‑fetch "player.noplatformersquish.description"
                 ->handleKeybinds();   // enable default keybind UI
    }
};
```

### Example 2: Custom Description & Default State

Here, we customize the description text at runtime and enable the toggle by default.

```cpp
void init() override {
    gui::MenuTab* playerTab = gui::MenuTab::find("tab.player");
    auto toggle = playerTab->addToggle("player.noplatformersquish");

    // Override the auto‐generated description
    toggle->setDescription("Toggle to prevent player from being squished by moving platforms");

    // Make the toggle enabled on first load, then register keybind handling
    toggle->setEnabledByDefault(true)
          ->handleKeybinds();
}
```

---

## Notes

- **Idempotency:** Calling `addToggle("player.noplatformersquish")` multiple times will return the existing toggle instead of creating duplicates.
- **Localization:**  
  The parameterless `setDescription()` helper will look up the translation key  
  ```
  player.noplatformersquish.description
  ```  
  from your locale files. You may override it by passing a custom string to `setDescription(const std::string&)`.
- **Keybind Handling:**  
  Invoking `handleKeybinds()` wires the toggle into the global keybind system (e.g., reads/writes `key.player.noplatformersquish` settings). Omit this call if you plan to handle shortcut processing manually.
- **Initialization Order:**  
  Ensure this method is called **after** your GUI manager (or mod framework) has finished its own initialization. Otherwise, `MenuTab::find` may not locate the desired tab.
- **Override Semantics:**  
  The `override` keyword indicates that this `init()` replaces a virtual base‐class implementation—be sure to call the base implementation if required by your framework (e.g., `Module::init()`).

---

*End of Documentation*