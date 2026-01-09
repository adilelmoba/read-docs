# degToRad

# `degToRad`

Convert an angle from degrees to radians using the C++20 constant `std::numbers::pi`. This utility function is useful in any application that requires trigonometric calculations (e.g., graphics, simulations, signal processing) where the angle must be provided in radians.

---

## Function Signature

```cpp
double degToRad(double degrees);
```

---

## Overview

`degToRad` takes an angle in degrees and returns the equivalent angle in radians. Under the hood, it multiplies the degree value by π / 180, leveraging the high‑precision constant `std::numbers::pi` introduced in C++20.

---

## Parameters

| Name      | Type    | Description                                   |
|:----------|:--------|:----------------------------------------------|
| `degrees` | `double`| The angle in degrees to be converted to radians. |

---

## Returns

| Type     | Description                                                                 |
|:---------|:----------------------------------------------------------------------------|
| `double` | The converted angle in radians, computed as `degrees * π / 180`.             |

---

## Exceptions / Errors

- **No exceptions thrown**  
  This function does not perform any dynamic allocations or throw exceptions.
- **Floating‑point edge cases**  
  - If `degrees` is ±∞, the result will be ±∞ (in accordance with IEEE‑754 arithmetic).
  - If `degrees` is NaN, the result will be NaN.

---

## Examples

### Example 1: Basic Conversion

Convert 180° to π radians:

```cpp
#include <iostream>
#include <numbers>   // for std::numbers::pi

double degToRad(double degrees) {
    return degrees * std::numbers::pi / 180.0;
}

int main() {
    double deg = 180.0;
    double rad = degToRad(deg);
    std::cout << deg << "° = " << rad << " rad\n";
    // Output: 180° = 3.14159 rad
    return 0;
}
```

### Example 2: Using in a Trigonometric Calculation

Compute the sine of 45°:

```cpp
#include <iostream>
#include <cmath>     // for std::sin
#include <numbers>   // for std::numbers::pi

double degToRad(double degrees) {
    return degrees * std::numbers::pi / 180.0;
}

int main() {
    double angleDeg = 45.0;
    double angleRad = degToRad(angleDeg);
    double value    = std::sin(angleRad);

    std::cout << "sin(" << angleDeg << "°) = " << value << "\n";
    // Output: sin(45°) = 0.707107
    return 0;
}
```

### Example 3: Handling Negative and Large Angles

```cpp
#include <iostream>
#include <numbers>

double degToRad(double degrees) {
    return degrees * std::numbers::pi / 180.0;
}

int main() {
    std::cout << degToRad(-90.0) << " (−90° → −π/2)\n";
    std::cout << degToRad(720.0) << " (720° → 4π)\n";
    return 0;
}
```

---

## Notes

- **C++ Standard**: Requires **C++20** or later to access `std::numbers::pi` (include `<numbers>`).
- **Precision**: Uses `double` precision. For higher precision, you may adapt the function to `long double` and use `std::numbers::pi_v<long double>`.
- **No Dependencies**: Apart from the standard library (`<numbers>`), this function has no external dependencies.
- **Edge‑Case Behavior**: The function will faithfully propagate IEEE‑754 special values (NaN, ±∞).
- **Performance**: Inlined math operation; very low overhead, suitable for performance‑sensitive loops.

---

*End of Documentation*

# getId

# `getId` Method Documentation

---

## Overview

The `getId` method is an overridden, read-only accessor that returns a unique identifier for the implementing action or component. In this specific implementation, it always returns the string literal `"Click Teleport"`. This identifier can be used for logging, debugging, comparison, or lookup in a registry of actions.

```cpp
[[nodiscard]] const char* getId() const override { return "Click Teleport"; }
```

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type   | Description                                                                 |
|---------------|-----------------------------------------------------------------------------|
| `const char*` | A pointer to a null‑terminated string literal representing the action ID.   |

- The returned C‑string is a **string literal** and has static storage duration.  
- It is not meant to be freed or modified.

---

## Exceptions / Errors

This method is guaranteed **not** to throw any exceptions:

- It performs no dynamic allocation.
- It does no operations that can fail at runtime.

---

## Examples

Below are two practical examples showing how to use `getId()` in different scenarios.

---

### Example 1: Printing the Action ID

```cpp
#include <iostream>

// Assume Action is a base class with virtual getId()
class Action {
public:
    virtual ~Action() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

class ClickTeleportAction : public Action {
public:
    [[nodiscard]] const char* getId() const override {
        return "Click Teleport";
    }
};

int main() {
    ClickTeleportAction action;
    std::cout << "Action ID: " << action.getId() << std::endl;
    // Output: Action ID: Click Teleport
    return 0;
}
```

---

### Example 2: Comparing IDs in a Registry

```cpp
#include <iostream>
#include <vector>
#include <string>

class Action {
public:
    virtual ~Action() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

class ClickTeleportAction : public Action {
public:
    [[nodiscard]] const char* getId() const override {
        return "Click Teleport";
    }
};

class SomeOtherAction : public Action {
public:
    [[nodiscard]] const char* getId() const override {
        return "Some Other Action";
    }
};

int main() {
    std::vector<Action*> actions = {
        new ClickTeleportAction(),
        new SomeOtherAction()
    };

    const std::string targetId = "Click Teleport";
    for (auto* act : actions) {
        if (targetId == act->getId()) {
            std::cout << "Found target action: " << act->getId() << std::endl;
        }
    }

    // Clean up
    for (auto* act : actions) {
        delete act;
    }

    return 0;
}
```

---

## Notes

- **Static Lifetime**: Since the method returns a string literal, its lifetime extends for the duration of the program. The caller must **not** attempt to `free` or `delete[]` the returned pointer.
- **Thread Safety**: Reading a string literal is inherently thread-safe; `getId()` can be called concurrently from multiple threads without data races.
- **Override Contract**: Marked `override` to ensure that this method correctly implements the intended pure-virtual interface. If the base signature changes, the compiler will emit an error.
- **`[[nodiscard]]` Attribute**: Indicates that the return value should not be discarded. Compilers may warn if the caller ignores the result of `getId()`.

---

*End of documentation for `getId`.*


# init

```markdown
# `init()`

## Overview
The `init()` method is an override hook used to set up the “Click‑to‑Teleport” toggle in the Player menu tab of the GUI. When called, it locates the `Player` menu tab, adds a boolean toggle bound to the `"player.clicktp"` configuration key, applies a user‑friendly description, and wires up any associated keybinds so players can toggle ClickTP in‑game via hotkeys or the menu.

---

## Signature
```cpp
void init() override;
```

---

## Parameters
This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns
| Type | Description |
|------|-------------|
| `void` | This function does not return a value. |

---

## Exceptions / Errors
While `init()` itself does not explicitly throw, it can fail at runtime under these conditions:

| Condition | Behavior |
|-----------|----------|
| `gui::MenuTab::find("tab.player") == nullptr` | Dereferencing a null pointer when calling `tab->addToggle(...)` will lead to undefined behavior (typically a crash). |
| Invalid or missing config key (`"player.clicktp"`) | `addToggle()` may log a warning or silently fail to create the toggle, depending on your engine’s config system. |

**Recommendation:**  
Check that the `"tab.player"` and `"player.clicktp"` identifiers are registered in your GUI/config setup before calling this override.

---

## Examples

### Example 1 — Basic Module Initialization
Below is a minimal example showing how a custom module can override `init()` to register the Click‑to‑Teleport toggle when the GUI is constructed.

```cpp
#include "IModule.h"
#include "gui/MenuTab.h"

class ClickTeleportModule : public IModule {
public:
    ClickTeleportModule()
        : IModule("ClickTeleport", "Player Utilities") {}

    void init() override {
        // Find the "Player" tab in the GUI and add our toggle.
        auto tab = gui::MenuTab::find("tab.player");
        if (!tab) return;  // Safeguard against missing tab

        tab->addToggle("player.clicktp")
           ->setDescription("Enable click‑to‑teleport on left mouse click")
           ->handleKeybinds();
    }
};

// Somewhere in your plugin manager:
static ClickTeleportModule s_ClickTeleportModule;
```

### Example 2 — Custom Description and Manual Keybind Override
In this scenario, we override the default description and explicitly set a keybind (e.g., `KEY_T`) for toggling ClickTP.

```cpp
#include "IModule.h"
#include "gui/MenuTab.h"
#include "KeybindManager.h"

class AdvancedClickTP : public IModule {
public:
    void init() override {
        auto tab = gui::MenuTab::find("tab.player");
        if (!tab) {
            spdlog::warn("[AdvancedClickTP] Player tab not found, skipping toggle registration.");
            return;
        }

        auto toggle = tab->addToggle("player.clicktp");
        toggle->setDescription("Toggle teleport on click (Press T in-game)")
              ->handleKeybinds();

        // Force‑override the keybind to 'T' if not already bound
        if (!toggle->hasKeybind()) {
            KeybindManager::registerBind(toggle.get(), Key::T);
        }
    }
};
```

---

## Notes
- **Threading**: `init()` must be invoked on the main/UI thread since it interacts with the GUI system.
- **Ordering**: Ensure that this override runs **after** your config system has loaded so that the `"player.clicktp"` setting is available.
- **Keybind Handling**:  
  - `handleKeybinds()` links any saved keybinds from your configuration to the new toggle.
  - To change keybind behavior, query `toggle->hasKeybind()` or use your engine’s keybind registration API.
- **Extensibility**: You can chain additional calls (e.g., `setTooltip()`, `setIcon()`) on the returned toggle pointer before or after `handleKeybinds()` to enrich the UI element.
- **Error Logging**: It is recommended to add checks and log warnings if `MenuTab::find()` fails to aid debugging in development or on user reports.

---
```


# isCheating

# `isCheating`

```cpp
[[nodiscard]] bool isCheating() const override;
```

---

## Overview

The `isCheating` method reports whether the player has enabled “click teleport” cheating functionality. Internally, it queries the global configuration store for the Boolean flag keyed by `"player.clicktp"`. This method is marked `override` and `const`, ensuring it does not modify object state, and `[[nodiscard]]` to encourage clients to handle its return value.

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type  | Description                                                                 |
|:-----:|-------------------------------------------------------------------------------|
| bool  | `true` if the player’s click-teleport cheat is enabled in the configuration; <br>`false` otherwise. |

---

## Exceptions / Errors

This function delegates to `config::get<"player.clicktp", bool>()`. Depending on your configuration system’s implementation, it may throw:

| Exception Type          | Condition                                                                    |
|:------------------------|:-----------------------------------------------------------------------------|
| `config::key_not_found` | The key `"player.clicktp"` is not present in the configuration.             |
| `config::type_error`    | The stored value for `"player.clicktp"` cannot be converted to `bool`.      |
| Any standard exception  | I/O or parsing errors while loading the configuration (e.g. `std::runtime_error`). |

If your codebase wraps or logs these exceptions internally, adjust exception handling accordingly.

---

## Examples

### Example 1 – Simple Cheat Check

```cpp
#include <iostream>
// Assume Player class inherits from a base with isCheating() override

void onPlayerAction(const Player& player) {
    if (player.isCheating()) {
        std::cout << "Warning: Click-teleport cheat is active!\n";
        // Take appropriate countermeasures…
    } else {
        std::cout << "Player is playing fair.\n";
    }
}
```

### Example 2 – Conditional Gameplay Logic

```cpp
void GameEngine::updatePlayerPosition(Player& player, int targetX, int targetY) {
    // Prevent unauthorized teleport if cheat mode is disabled
    if (!player.isCheating()) {
        // Perform normal pathfinding and movement
        player.moveTo(targetX, targetY);
    } else {
        // Cheat-enabled: allow instantaneous teleport
        player.teleportTo(targetX, targetY);
    }
}
```

---

## Notes

- **Configuration Key**: The string literal `"player.clicktp"` is a compile-time key used by `config::get`. Ensure the key matches exactly what is stored in your configuration file.
- **`[[nodiscard]]` Attribute**: The compiler will warn if the return value is discarded. Always check the return value to respect cheat policy.
- **`override` Specifier**: Indicates this method overrides a virtual method from a base class (e.g., `IPlayerCheatDetector`).
- **Thread Safety**: If `config::get` is not thread-safe, ensure proper synchronization when calling `isCheating` concurrently.
- **Performance**: Configuration lookups can be cached at startup. If you observe performance issues, consider reading the value once and storing it in a member variable.

---

*Document generated by the Software Engineering Documentation Team.*

# rotateVector

# `rotateVector`

Rotates a 2D vector by a specified angle (in radians) around the origin and returns the resulting vector. This utility is commonly used in game development (e.g., with Cocos2d-x) for steering behaviors, projectile trajectories, sprite orientation, and more.

---

## Overview

`rotateVector` takes an input 2D vector (`cocos2d::CCPoint`) and an angle in radians, applies a counter‑clockwise rotation matrix, and returns a new `CCPoint` representing the rotated vector.

---

## Function Signature

```cpp
cocos2d::CCPoint rotateVector(const cocos2d::CCPoint& vector,
                              double angle);
```

---

## Parameters

| Name     | Type                    | Description                                                                                   |
|:---------|:------------------------|:----------------------------------------------------------------------------------------------|
| `vector` | `const cocos2d::CCPoint&` | The original 2D vector to rotate. Contains `x` and `y` components.                            |
| `angle`  | `double`                | Rotation angle in **radians**. Positive values rotate the vector counter‑clockwise.          |

---

## Returns

| Type                   | Description                                                                                               |
|:-----------------------|:----------------------------------------------------------------------------------------------------------|
| `cocos2d::CCPoint`     | A new `CCPoint` representing the input vector after rotation by the given angle around the origin (0,0). |

---

## Exceptions / Errors

This function does **not** throw C++ exceptions.  
However, be aware of the following:

- Passing `NaN` or infinite values in `vector` components or `angle` will yield undefined or NaN/infinite results.
- Floating‑point rounding errors are inherent to `std::cos`/`std::sin` computations.

---

## Examples

### Example 1: Rotate a unit vector by 90° (π/2 radians)

```cpp
#include "cocos2d.h"
#include <cmath>

using namespace cocos2d;

int main() {
    CCPoint original(1.0f, 0.0f);            // Unit vector pointing right
    double angleRad = M_PI / 2.0;            // 90 degrees in radians
    CCPoint rotated = rotateVector(original, angleRad);

    // Expected approx. (0.0, 1.0)
    CCLOG("Rotated Vector: x=%.3f, y=%.3f", rotated.x, rotated.y);
    return 0;
}
```

### Example 2: Rotate an arbitrary vector by −45° (clockwise rotation)

```cpp
#include "cocos2d.h"
#include <cmath>

using namespace cocos2d;

int main() {
    CCPoint original(-1.0f, 1.0f);
    double angleDeg = -45.0;                             // Negative for clockwise
    double angleRad = CC_DEGREES_TO_RADIANS(angleDeg);   // Cocos2d-x macro

    CCPoint result = rotateVector(original, angleRad);
    
    // Log the result
    CCLOG("Original: (%.2f, %.2f)  Rotated: (%.2f, %.2f)",
          original.x, original.y, result.x, result.y);
    return 0;
}
```

---

## Notes

- **Radians vs Degrees**:  
  The function expects `angle` in **radians**. If you have degrees, convert via `angleRad = angleDeg * M_PI / 180.0` or use the Cocos2d-x macro `CC_DEGREES_TO_RADIANS`.
- **Rotation Direction**:  
  Positive `angle` rotates the vector **counter‑clockwise** (standard Cartesian convention).
- **Pivot Point**:  
  This rotates around the origin `(0,0)`. To rotate around another point, subtract the pivot, rotate, then add the pivot back.
- **Math Library**:  
  Ensure you include `<cmath>` (or `<math.h>`) for `std::cos` and `std::sin`.
- **Precision**:  
  Results depend on floating‑point precision. For very small or very large vectors, consider normalizing or clamping if necessary.

---

## Implementation

```cpp
#include <cmath>
#include "cocos2d.h"

using namespace cocos2d;

cocos2d::CCPoint rotateVector(const cocos2d::CCPoint& vector, double angle) {
    auto x = vector.x * std::cos(angle) - vector.y * std::sin(angle);
    auto y = vector.x * std::sin(angle) + vector.y * std::cos(angle);
    return ccp(x, y);
}
```

---

*End of Documentation*

# screenToFrame

```markdown
## `screenToFrame`

### Overview
`screenToFrame` converts a position expressed in screen (framebuffer) coordinates—such as those coming from a UI framework like ImGui—into the coordinate space used by `cocos2d::CCNode` objects. It scales the provided point from the current OpenGL view’s frame buffer size to the director’s logical window size and flips the Y-axis to match Cocos2d’s coordinate origin (bottom-left).

### Parameters

| Name | Type | Description |
| --- | --- | --- |
| `pos` | `const ImVec2&` | The position in screen coordinates. `pos.x` and `pos.y` are assumed to be in pixels relative to the top-left of the frame buffer (as returned by typical GUI input systems). |

### Returns
`cocos2d::CCPoint`

The converted point in Cocos2d’s coordinate space, where `(0,0)` is the bottom-left corner of the `CCScene` window.

### Exceptions / Errors
- The function assumes a valid `cocos2d::CCDirector` instance and an initialized OpenGL view. If either is `nullptr`, dereferencing them will lead to undefined behavior (typically a crash). No explicit error handling is performed within the function itself.

### Examples

```cpp
// Example 1: Converting an ImGui mouse click to a node position
ImVec2 mousePos = ImGui::GetMousePos();
cocos2d::CCPoint worldPos = screenToFrame(mousePos);
mySprite->setPosition(worldPos);
```

```cpp
// Example 2: Positioning a debug label to follow the mouse cursor
void drawMouseCoordinates() {
    ImVec2 mousePos = ImGui::GetMousePos();
    cocos2d::CCPoint labelPos = screenToFrame(mousePos);
    debugLabel->setPosition(labelPos);
    debugLabel->setString("Mouse here");
}
```

### Notes
- The function multiplies `pos.x` by the ratio of the window width to the frame buffer width and similarly adjusts the `y` value, including an inversion (`1.f - ...`) because ImGui and Cocos2d use different vertical origins.
- It is intended for use in environments where UI events (e.g., from ImGui) need to interact with the game world rendered by Cocos2d.
- Ensure that the `CCDirector` and OpenGL view are fully initialized before calling this function to avoid null dereferences.

# screenToGame

# `screenToGame`

## Overview
`screenToGame` maps a point from **screen space** (pixels relative to the viewport) into the **game/world space** by reversing the camera transformations currently applied in `PlayLayer`. It accounts for the camera's rotation, zoom (scale), and translation to produce the coordinate that corresponds to a location in the actual game world. This is typically used to convert touch/mouse input or UI coordinates into gameplay logic (e.g., aiming, movement, placement).

## Parameters

| Name       | Type                                  | Description                                                                                                                                       |
|------------|---------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `screenPos` | `const cocos2d::CCPoint&`             | The input position in screen coordinates, usually coming directly from user input or UI components. Contains `x` and `y` in pixels relative to the viewport. |
| `playLayer` | `PlayLayer*`                          | Pointer to the active `PlayLayer`, which exposes the current game state (`m_gameState`) including camera transform data (position, zoom, angle).    |

## Returns
| Type                    | Description                                                                                                                                         |
|-------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `cocos2d::CCPoint`      | The converted point in **world/game space**; i.e., what screenPos represents after undoing the camera translation, rotation, and scaling.             |

## Exceptions / Errors
- No C++ exceptions are thrown by this function.
- The function assumes `playLayer` is non-null and that its `m_gameState` member contains valid camera data. Passing a null pointer or corrupted state leads to undefined behavior.
- Floating-point rounding errors may exist when dealing with extremely large/small camera zoom values or positions; this is inherent to the trigonometric and division operations involved.

## Examples

### Example 1: Converting a touch point to a world position
```cpp
void PlayLayer::ccTouchesEnded(cocos2d::CCSet* touches, cocos2d::CCEvent* event) {
    auto touch = static_cast<cocos2d::CCTouch*>(touches->anyObject());
    auto screenPos = touch->getLocation();
    auto worldPos = screenToGame(screenPos, this);

    // Use worldPos to spawn an effect or aim a projectile
    spawnProjectileAt(worldPos);
}
```

### Example 2: Aligning a UI cursor with the game world
```cpp
void UIManager::updateCursor(const cocos2d::CCPoint& localCursor, PlayLayer* playLayer) {
    auto cursorInWorld = screenToGame(localCursor, playLayer);

    // Attach the cursor sprite to the world coordinate system
    worldCursorSprite->setPosition(cursorInWorld);
}
```

### Example 3: Validating if a screen-space rectangle overlaps a world object
```cpp
bool HitTestWorldObject(const cocos2d::CCPoint& screenPos, PlayLayer* layer, const cocos2d::CCRect& objectBounds) {
    cocos2d::CCPoint worldPos = screenToGame(screenPos, layer);
    return objectBounds.containsPoint(worldPos);
}
```

## Notes
- The function internally:
  1. Converts the camera angle from degrees to radians via `degToRad`.
  2. Rotates the screen vector by the negative camera rotation using `rotateVector`.
  3. Scales the rotated vector down by the camera zoom (inverse of what rendering does).
  4. Offsets by the camera’s world position to align with the game space origin.
- `rotateVector` applies a rotation around `(0,0)`; thus the order of operations (rotation -> scaling -> translation) matches the inverse of the camera’s render pipeline.
- Ensure that `playLayer->m_gameState` and its camera attributes are kept synchronized with the actual rendering camera; otherwise, transformed points may drift.
- The function assumes a right-handed coordinate system consistent with Cocos2d-x, and that positive rotation values in `cameraAngle` indicate counter-clockwise rotation.
- The screen-to-world conversion is useful for gameplay mechanics that must interact with camera movement, such as targeting, object placement, or physics queries driven by user input.

# update

# `update`

## Overview
`update` is a per-frame hook that enables instant teleportation of the player to the current mouse cursor position when a specific configuration flag and keybind are active. It ensures the cursor is visible, checks whether the right mouse button is pressed, converts the screen-space mouse coordinates into the game world using `screenToGame`, and finally repositions the player avatar by directly setting `m_player1->m_position` to the computed world point.

## Parameters
This method does not take any parameters.

## Returns
`void` – the method performs side effects only (teleporting the player if conditions are met).

## Exceptions / Errors
- No C++ exceptions are thrown explicitly.
- The method assumes `PlayLayer` and `m_player1` exist and are valid. If either pointer is null, the method safely aborts.
- Floating point precision limits apply to the world coordinates returned by `screenToGame`.

## Examples

### Example 1: Enabling click teleportation during runtime
```cpp
// Assume config::get<bool>("player.clicktp", false) is true
// and the right mouse button is held down.
gameLayer->update(); // The player's position snaps to the cursor's world position.
```

### Example 2: Temporary override for debugging
```cpp
// Developer toggles the config option to test obstacle avoidance.
// While running the game, pressing and holding the right mouse button
// instantly teleports the player under the cursor for quick traversal checks.
```

## Notes
- Early exits guard the feature: the method returns immediately if `player.clicktp` is disabled, or if no `PlayLayer` instance is available.
- The cursor is explicitly shown via `PlatformToolbox::showCursor()` to guarantee visual feedback when the teleportation state is engaged.
- Input handling relies on `keybinds::isKeyPressed(Keys::MouseRight)`, so only the right mouse button triggers the behavior.
- `screenToGame` performs the necessary conversion from screen coordinates to world coordinates before updating the player position.
- Directly setting `m_player1->m_position` allows immediate teleportation without any physics interpolation or movement smoothing.