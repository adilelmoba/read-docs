# $modify

```markdown
# Class `modify(NoSpiderDashPOHook, PlayerObject)`

A custom hook that intercepts calls to the `PlayerObject::playSpiderDashEffect` method in order to temporarily mute or suppress visual/web‑slinging effects. This is achieved by toggling the internal `m_playEffects` flag off during the base-class call, then restoring it immediately afterward.

---

## Overview

When a player performs the “spider dash” action, the game engine normally plays a web-slingshot or spider‑web particle effect between two points. In certain modding or gameplay contexts, you may want to suppress that effect without altering the underlying dash logic. The `modify(NoSpiderDashPOHook, PlayerObject)` class provides exactly that:

1. **Saves** the current `m_playEffects` flag.
2. **Disables** particle/effect playback.
3. **Calls** the original `PlayerObject::playSpiderDashEffect`.
4. **Restores** the saved `m_playEffects` flag.

---

## Declaration

```cpp
class modify(NoSpiderDashPOHook, PlayerObject) {
    ADD_HOOKS_DELEGATE("player.nospiderdash")

    void playSpiderDashEffect(cocos2d::CCPoint from, cocos2d::CCPoint to) {
        bool playEffects = m_playEffects;
        m_playEffects = false;
        PlayerObject::playSpiderDashEffect(from, to);
        m_playEffects = playEffects;
    }
};
```

---

## Method: `playSpiderDashEffect`

```cpp
void playSpiderDashEffect(cocos2d::CCPoint from, cocos2d::CCPoint to);
```

### Parameters

| Name   | Type                  | Description                                           |
|--------|-----------------------|-------------------------------------------------------|
| `from` | `cocos2d::CCPoint`    | The starting world coordinate of the spider dash effect. |
| `to`   | `cocos2d::CCPoint`    | The ending world coordinate of the spider dash effect.   |

### Returns

| Type | Description                    |
|------|--------------------------------|
| `void` | No return value.            |

### Exceptions / Errors

This hook does not throw exceptions and does not perform any boundary checks on the points. Invalid or NaN values in `from`/`to` may lead to undefined behavior in the underlying engine code.

---

## Usage Examples

### Example 1: Disabling Spider Dash Effects Globally

In your mod initialization code, ensure hooks are registered early so that no matter when a spider dash is triggered, the effect is suppressed.

```cpp
// Somewhere in your mod setup:
void setupModHooks() {
    // This macro registers the delegate using the key "player.nospiderdash"
    ADD_HOOKS_DELEGATE("player.nospiderdash");
    
    // Now every call to PlayerObject::playSpiderDashEffect will go through our hook.
}
```

```cpp
// Gameplay loop or event:
cocos2d::CCPoint startPos(100, 200);
cocos2d::CCPoint endPos(300, 450);
playerObject->playSpiderDashEffect(startPos, endPos);
// No web-slinging visuals will appear on-screen.
```

---

### Example 2: Temporarily Re‑enabling Effects Inside a Custom Scope

If you want to sometimes show the dash effect (for debugging or special powers), you can manually toggle `m_playEffects`:

```cpp
// Assuming you have access to the PlayerObject instance:
playerObject->m_playEffects = true;  // Force effects on
playerObject->playSpiderDashEffect(cocos2d::CCPoint(0,0), cocos2d::CCPoint(50,50));
// Effects will play once. Our hook will still restore the flag afterwards.
```

---

## Notes

- **Flag Restoration**: It is critical to restore `m_playEffects` to avoid side effects in subsequent dash calls.
- **Hook Registration**: The `ADD_HOOKS_DELEGATE("player.nospiderdash")` macro must be invoked so that the engine knows to use your override.
- **Thread Safety**: This implementation is not inherently thread‑safe. If `playSpiderDashEffect` can be invoked concurrently on multiple threads, additional synchronization may be required.
- **Engine Compatibility**: The hook relies on calling the base `PlayerObject::playSpiderDashEffect`. Ensure that signature changes in future engine updates don’t break this call.
- **Coordinate Validity**: The method does not validate `from`/`to`. For robust code, verify that these points lie within the game world bounds.

---

*End of Documentation*
```

# getId

```markdown
# `getId`

---

## Overview

`getId` is a simple, `nodiscard`, constant member function that provides a stable, static identifier string for the object. It overrides a virtual base‑class method and always returns the literal `"No Spider Dash"`.

---

## Declaration

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------|
| —    | —    | —           |

---

## Returns

| Type            | Description                                      |
|:---------------:|:-------------------------------------------------|
| `const char*`   | A null‑terminated, static C‑string identifier.   |

- The returned pointer refers to a statically allocated string literal (`"No Spider Dash"`).
- The caller **must not** attempt to `delete` or `free` the returned pointer.

---

## Exceptions / Error Handling

This function is guaranteed not to throw any exceptions and does not perform any dynamic allocation. It cannot fail under normal operation.

---

## Examples

Below are two practical usage examples demonstrating how to call `getId()` in different scenarios.

### Example 1 – Simple Output

Printing the identifier to standard output.

```cpp
#include <iostream>

// Assume Base is a class that declares virtual getId()
class MyClass : public Base {
public:
    [[nodiscard]] const char* getId() const override {
        return "No Spider Dash";
    }
};

int main() {
    MyClass obj;
    std::cout << "Object ID: " << obj.getId() << std::endl;
    // Output: Object ID: No Spider Dash
    return 0;
}
```

### Example 2 – Conditional Logic

Using the identifier in a conditional statement to trigger specific behavior.

```cpp
#include <string>

void processEntity(const Base& entity) {
    std::string id = entity.getId();
    if (id == "No Spider Dash") {
        // Special handling for this type of entity
        handleNoSpiderDash();
    } else {
        // Fallback for other IDs
        handleGenericEntity(id);
    }
}

void handleNoSpiderDash() {
    // ... implementation ...
}

void handleGenericEntity(const std::string& id) {
    // ... implementation ...
}
```

---

## Notes

- **`[[nodiscard]]` attribute**  
  Ensures that a compiler warning is generated if the return value is ignored. You should always inspect or store the returned ID.
- **`override` specifier**  
  Indicates that this function overrides a virtual function in the base class. The compiler will catch signature mismatches.
- **Thread safety**  
  Since the function simply returns a pointer to a read‑only literal, it is inherently thread-safe.
- **Lifetime**  
  The returned C‑string resides in static memory and remains valid for the duration of the program. There is no risk of dangling pointers.

---
```

# init

# `init` Method Documentation

---

## Overview

The `init` method is responsible for registering and configuring the “No Spider Dash” toggle option in the Player submenu of the application’s GUI. When invoked, it retrieves the Player tab (`tab.player`) from the menu system and adds a toggle entry bound to the configuration key `player.nospiderdash`. The toggle is also set up to display an in‑GUI description and handle any user-defined keybindings.

---

## Method Signature

```cpp
void init() override;
```

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | –           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `void`      | This method does not return a value. |

---

## Exceptions / Errors

This method may throw or trigger errors in the following circumstances:

| Error Condition                        | Type                    | Description                                                              |
|----------------------------------------|-------------------------|--------------------------------------------------------------------------|
| `gui::MenuTab::find("tab.player")` not found | `std::runtime_error`*   | Thrown if the `"tab.player"` tab does not exist in the GUI menu system.  |
| Toggle addition failure                | `std::logic_error`*     | Thrown if `addToggle(...)` fails (e.g., duplicate key or invalid ID).    |

> **Note:** The exact exception types depend on the GUI framework’s internal implementation. Ensure your application’s error‑handling policies match these assumptions.

---

## Examples

Below are two practical examples demonstrating how `init()` is used in different contexts.

### Example 1: Invoking `init` in a Custom Mod Loader

```cpp
#include "PlayerSettingsModule.h"

int main() {
    PlayerSettingsModule playerModule;

    try {
        // Initialize the player settings toggles (including No Spider Dash)
        playerModule.init();
        std::cout << "[INFO] Player toggles initialized successfully." << std::endl;
    }
    catch (const std::exception& e) {
        std::cerr << "[ERROR] Failed to initialize player toggles: " << e.what() << std::endl;
        return EXIT_FAILURE;
    }

    // Continue with the rest of the application startup...
    return EXIT_SUCCESS;
}
```

### Example 2: Unit Test for `init`

```cpp
#define CATCH_CONFIG_MAIN
#include <catch2/catch.hpp>
#include "PlayerSettingsModule.h"
#include "gui/MenuTab.h"

TEST_CASE("PlayerSettingsModule::init registers No Spider Dash toggle", "[PlayerSettings]") {
    // Arrange: ensure the Player tab exists in the GUI
    auto playerTab = gui::MenuTab::create("tab.player", "Player");

    PlayerSettingsModule module;

    // Act: initialize toggles
    module.init();

    // Assert: the toggle with key "player.nospiderdash" is present
    auto toggle = playerTab->getToggle("player.nospiderdash");
    REQUIRE(toggle != nullptr);
    REQUIRE(toggle->getDescription().length() > 0);
    REQUIRE(toggle->isKeybindHandled());
}
```

---

## Notes

- **Override Semantics**  
  This method uses the `override` specifier, indicating it overrides a virtual method in a base class (likely an `IModule` or similar interface). Ensure consistency with the base class’s method signature.

- **MenuTab Lookup**  
  - `gui::MenuTab::find("tab.player")` must be called **after** the GUI system has registered all tabs. Invoking this too early (e.g., before GUI initialization) may result in a null pointer or exception.

- **Chaining Fluent API**  
  - The call to `addToggle("player.nospiderdash")` returns a reference to the newly created toggle.  
  - `setDescription()` and `handleKeybinds()` are chained immediately to configure that toggle. You may pass a custom string to `setDescription("Your description")` if you need a more specific tooltip.

- **Configuration Key**  
  - The string `"player.nospiderdash"` is used as the unique configuration key.  
  - Consistency in naming across code, config files, and keybinding profiles is critical to avoid conflicts or missing settings.

- **Thread Safety**  
  - If your GUI/menu system is not thread‑safe, ensure `init()` is always called from the main/UI thread.

---

*The exact exception types depend on your application’s error‑handling strategy and the underlying GUI framework. Adjust documentation accordingly.*

# playSpiderDashEffect

# `playSpiderDashEffect`

```cpp
void playSpiderDashEffect(cocos2d::CCPoint from, cocos2d::CCPoint to);
```

---

## Overview

`playSpiderDashEffect` is a convenience wrapper around the base class (`PlayerObject`) implementation of the spider dash visual effect. It temporarily disables the local `m_playEffects` flag to ensure that only the core dash animation and sound are triggered—preventing any additional side‑effects or duplicated visuals—then restores the original flag state once the effect has been played.

---

## Parameters

| Name | Type                            | Description                                                                 |
|:----:|:--------------------------------|:----------------------------------------------------------------------------|
| `from` | `cocos2d::CCPoint`            | The starting point (screen/world coordinates) of the spider dash effect.     |
| `to`   | `cocos2d::CCPoint`            | The ending point (screen/world coordinates) of the spider dash effect.       |

---

## Returns

`void`

This method does not return a value.

---

## Exceptions / Errors

- This method itself does not throw exceptions.
- Any errors or exceptions that occur during the call to `PlayerObject::playSpiderDashEffect(from, to)` will propagate according to the base class’s error‑handling strategy.
- Ensure that `m_playEffects` is properly initialized prior to calling this method; otherwise, undefined behavior may occur when restoring its original state.

---

## Examples

### Example 1: Basic Usage

```cpp
// Assume `this` is a subclass of PlayerObject with playSpiderDashEffect method
cocos2d::CCPoint start(50, 100);
cocos2d::CCPoint end(200, 100);

// Play the spider dash effect from (50,100) to (200,100),
// suppressing any extra side-effect visuals or sounds.
this->playSpiderDashEffect(start, end);
```

### Example 2: Chaining Multiple Dash Effects

```cpp
// Chain two dash effects in quick succession:
// 1) Dash forward
// 2) Dash upward from the landing position

cocos2d::CCPoint posA(10, 20);
cocos2d::CCPoint posB(150, 20);
cocos2d::CCPoint posC(150, 120);

// First dash: horizontal
this->playSpiderDashEffect(posA, posB);

// Second dash: vertical, immediately after landing
this->playSpiderDashEffect(posB, posC);
```

---

## Notes

- **State Preservation**  
  The local flag `m_playEffects` is preserved across the call. If `m_playEffects` was `true`, it will be restored to `true`; if it was `false`, it will remain `false`. This ensures that any global or per-object effect toggles outside of this method remain consistent.
  
- **Base Implementation**  
  Internally, this method delegates to `PlayerObject::playSpiderDashEffect(from, to)`. Any customization (e.g., special shaders, sound cues) should be handled within the base class implementation or by extending this override.

- **Thread Safety**  
  If your game’s effect system is not thread-safe, ensure that calls to this method are made on the main game thread (or the thread responsible for rendering/effects) to avoid race conditions.

- **Extensibility**  
  Subclasses may override `playSpiderDashEffect` again for further customization, but should call the parent implementation (this method) if they wish to preserve the “temporary suppression” behavior.

---

*Document generated on [YYYY-MM-DD] by the Documentation System.*