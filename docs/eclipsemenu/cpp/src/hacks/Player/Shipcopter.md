# $modify

```markdown
# `$modify` Hook Documentation

## Overview
`$modify` is a hook subclass that extends `PlayerObject` behavior specifically for the “player.shipcopter” context. It overrides the button handling methods to modify how gravity flips while swinging, enabling finer control over gravity flips when the player is interacting with a ring (e.g., in a ship-copter hybrid or swing state). This hook ensures that gravity flips behave differently when the player is attached to a ring versus free-swinging, preventing unintentional flips and providing smoother gameplay.

## Parameters
### `pushButton(PlayerButton p0)`
- **Type:** `PlayerButton`
- **Description:** Represents the button that is currently being pressed by the player. This method should only proceed with custom logic if the game layer (`m_gameLayer`) is valid. It calls the base implementation and, if successful (`ret == true`) and the player is swinging, decides whether to toggle gravity flip logic based on whether the ring was touched and whether the player is dashing.

### `releaseButton(PlayerButton p0)`
- **Type:** `PlayerButton`
- **Description:** Represents the button that is currently being released by the player. Similar to `pushButton`, it guards against missing game context and defers to the base implementation. When swinging, it checks an internal flag (`m_doReleaseFlip`) to determine if gravity should flip upon release; if the flag indicates it should not flip, the flag is reset instead.

## Fields
- `Fields::m_doReleaseFlip`
  - **Type:** `bool`
  - **Description:** Tracks whether releasing the button should cause an automatic gravity flip. It is set to `false` when the player is swinging and touching a ring (without dashing) to prevent unintended flips, and reset to `true` when appropriate.

## Returns
### `pushButton`
- **Type:** `bool`
- **Description:** Returns the result of the base `PlayerObject::pushButton` call. This value indicates whether the button press was processed successfully by the base player object logic.

### `releaseButton`
- **Type:** `bool`
- **Description:** Returns the result of the base `PlayerObject::releaseButton` call. This value indicates whether the button release was processed successfully.

## Exceptions / Errors
- This hook does not throw exceptions directly. It relies on the base class implementations for error handling.
- If `m_gameLayer` is null, both methods simply delegate to the base class and avoid applying custom logic.

## Examples

### Example 1: Preventing Gravity Flip While Ring-Swinging
```cpp
PlayerButton button = PlayerButton::Jump;
modifyInstance.pushButton(button); // Calls base logic
// If the player is swinging and touching a ring (without dashing),
// m_doReleaseFlip is set to false. Gravity won't flip when the button is released.

modifyInstance.releaseButton(button); // Gravity remains unchanged due to flag
```

### Example 2: Allowing Gravity Flip After Dash-Swing
```cpp
// During a dash while swinging, the custom hook does not suppress flips.
modifyInstance.pushButton(PlayerButton::Jump); // If not touching ring/dashing, flips will process normally.

// On release, gravity is flipped because m_doReleaseFlip remains true.
modifyInstance.releaseButton(PlayerButton::Jump);
```

## Notes
- The hook assumes the presence of `m_gameLayer` before applying any custom behavior; otherwise, base class behavior is preserved.
- Gravity flipping is handled via `flipGravity`, which receives the desired upside-down state and a flag indicating whether the flip is already handled (`true` in this implementation).
- This hook is useful in custom player mechanics where swing interactions must avoid unintended rotations, especially when the player touches dynamic objects such as rings or transitions between swing and dash states.
- The `Fields` struct provides a simple state variable (`m_doReleaseFlip`) for keeping track of whether the next release should trigger a gravity flip, enabling fine-grained control between consecutive button events.
```

# getId

```markdown
# `getId`

```cpp
[[nodiscard]] const char* getId() const override { return "Shipcopter"; }
```

## Overview
The `getId` method provides a unique, human‑readable identifier for the class instance. In this particular override, it always returns the static string literal `"Shipcopter"`. This can be used for logging, debugging, serialization, factory registration, or any situation where a class-specific tag is required at runtime.

---

## Parameters
This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Return Type      | Description                                                                 |
|:----------------:|:----------------------------------------------------------------------------|
| `const char*`    | A null‑terminated C‑string literal containing the identifier `"Shipcopter"`. |

---

## Exceptions / Errors
This method does **not** throw any exceptions and does not produce errors. It simply returns a compile‑time constant.

---

## Examples

### Example 1: Retrieving and printing the identifier
```cpp
#include <iostream>
#include "Shipcopter.h"  // Assuming getId() is declared in this header

int main() {
    Shipcopter sc;
    std::cout << "Object ID: " << sc.getId() << std::endl;
    // Output: Object ID: Shipcopter
    return 0;
}
```

### Example 2: Using the identifier in a factory or registry
```cpp
#include <iostream>
#include <unordered_map>
#include <memory>

class ShipComponent {
public:
    virtual ~ShipComponent() = default;
    virtual const char* getId() const = 0;
};

class Shipcopter : public ShipComponent {
public:
    [[nodiscard]] const char* getId() const override { return "Shipcopter"; }
};

int main() {
    // Factory registry: map from ID string to creator function
    std::unordered_map<std::string, std::function<std::unique_ptr<ShipComponent>()>> registry;

    // Register the Shipcopter factory
    registry["Shipcopter"] = []() {
        return std::make_unique<Shipcopter>();
    };

    // Create an instance by ID
    std::string desired = "Shipcopter";
    if (registry.count(desired)) {
        auto component = registry[desired]();
        std::cout << "Created component with ID: " << component->getId() << std::endl;
    }

    return 0;
}
```

---

## Notes
- **`[[nodiscard]]`**  
  The attribute indicates that the return value should not be ignored. Static analyzers and compilers may warn if the caller discards the result of `getId()`.
- **`override`**  
  Ensures that this method matches a virtual function declared in the base class (`ShipComponent` in this example). The compiler will emit an error if the signature does not match.
- **Static storage**  
  The returned C‑string is a string literal with static storage duration. It remains valid for the lifetime of the program—no deallocation or ownership management is required.
- **Thread safety**  
  Since the method only returns a constant literal and does not modify any shared state, it is inherently thread‑safe.
```

# init

# `init()`

```cpp
void init() override;
```

---

## Overview

The `init()` method is called during module/plugin initialization to register and configure a new toggle control in the **Player** menu tab of the GUI. In this particular implementation, it locates the `tab.player` menu tab, adds a toggle for the `"player.shipcopter"` feature (commonly known as the “Shipcopter” ability), enables keybinding support on that toggle, and sets up its description text.

---

## Signature

| Modifier / Specifier     | Return Type | Name    | Parameters |
|--------------------------|-------------|---------|------------|
| `override` (C++11)       | `void`      | `init`  | —          |

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Return Type | Description                        |
|-------------|------------------------------------|
| `void`      | This method does not return a value. |

---

## Exceptions / Errors

Although the implementation does not explicitly throw exceptions, the following error conditions may arise at runtime:

| Scenario                                         | Possible Exception / Behavior                               |
|--------------------------------------------------|-------------------------------------------------------------|
| `gui::MenuTab::find("tab.player")` cannot locate the tab. | May return a null pointer or assert (depending on GUI framework), causing a crash or assertion failure. |
| `addToggle("player.shipcopter")` fails (e.g., duplicate ID). | May assert or throw an error if the toggle ID already exists or registration fails.  |

> **Recommendation:** Always ensure the `tab.player` menu tab is registered before invoking this `init()` and that your toggle ID (`"player.shipcopter"`) is unique within that tab.

---

## Examples

### Example 1: Basic Module Initialization

```cpp
#include "ModuleBase.hpp"
#include "gui/MenuTab.hpp"
#include "gui/Toggle.hpp"

class PlayerModule : public ModuleBase {
public:
    void init() override {
        // Find the player menu tab in the GUI.
        auto tab = gui::MenuTab::find("tab.player");
        // Add a new toggle with keybind support and default description.
        tab->addToggle("player.shipcopter")
           ->handleKeybinds()
           ->setDescription();
    }
};
```

### Example 2: Custom Description and Keybind Hint

```cpp
#include "ModuleBase.hpp"
#include "gui/MenuTab.hpp"
#include "gui/Toggle.hpp"

class AdvancedPlayerModule : public ModuleBase {
public:
    void init() override {
        auto tab = gui::MenuTab::find("tab.player");

        // Add the Shipcopter toggle, enable keybindings,
        // and override the description with a human‑readable string.
        tab->addToggle("player.shipcopter")
           ->handleKeybinds()
           ->setDescription("Activate the Shipcopter ability for enhanced mobility");
    }
};
```

---

## Notes

- **Chaining Calls**  
  - `addToggle(const std::string& id)`  
    Returns a `gui::Toggle*` pointing to the newly created toggle control.
  - `handleKeybinds()`  
    Configures the toggle to display and manage a keybinding (e.g., press a key to toggle).
  - `setDescription([const std::string& text])`  
    - **Without argument**: Attempts to fetch a localized description using a translation key derived from the toggle ID (`player.shipcopter.description`).  
    - **With string argument**: Overrides the default lookup and uses the provided text verbatim.

- **Override Semantics**  
  - This `init()` method overrides a virtual base‐class implementation (e.g., in `ModuleBase`) and is automatically called by the module/plugin framework at startup.

- **Error Handling**  
  - Ensure `tab.player` exists prior to calling `init()`.  
  - Toggle IDs must be unique within their parent tab; duplicate IDs may lead to assertion failures or undefined behavior.

- **Threading & Lifetime**  
  - `init()` is typically invoked on the main/UI thread during application startup or module load.  
  - Avoid calling GUI‐related methods from background threads without proper dispatch to the UI thread.

---

<sub>Generated by the development documentation guidelines. Last reviewed: 2023-10-12</sub>

# isCheating

# `isCheating`

```cpp
[[nodiscard]] bool isCheating() const override;
```

---

## Overview

The `isCheating` method reports whether the “Shipcopter” cheat flag is enabled for the current player. Internally, it queries the game’s configuration system under the key `"player.shipcopter"` and returns the configured boolean value. This method is marked `override`, so it provides a specific implementation for a virtual function declared in a base class (e.g., `IPlayerStatus` or similar). The `[[nodiscard]]` attribute signals to callers that the return value should not be ignored.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `bool` | `true` if the player’s Shipcopter cheat is enabled in the configuration; otherwise `false`. |

---

## Exceptions / Errors

Although `isCheating()` itself does not explicitly throw, it relies on the `config::get<…>` function template. Depending on your configuration subsystem’s behavior, any of the following may occur:

- **`config::KeyNotFound`** (or equivalent) if the `"player.shipcopter"` key is missing and no default is provided.
- **`config::BadType`** if the stored value cannot be converted to a `bool`.
- **`config::Exception`** (or a catch‑all configuration error) if the configuration system is not yet initialized.

Be sure to handle or document these exceptions at the call site if your project’s config API is non‑terminating.

---

## Examples

### Example 1: Basic Cheat Check

```cpp
#include "PlayerController.h"

void GameLoop(PlayerController& playerCtrl)
{
    // Before awarding any extra points, verify cheat status
    if (playerCtrl.isCheating()) {
        // If cheating, disable score accumulation
        logger.warn("Cheat mode detected: disabling scoring.");
    } else {
        // Normal scoring path
        playerCtrl.addScore(100);
    }
}
```

### Example 2: Debugging / Logging

```cpp
#include "Logger.h"
#include "IPlayerStatus.h"

void debugPlayerStatus(const IPlayerStatus& status)
{
    bool cheatEnabled = status.isCheating();
    Logger::get().info(
        "Player cheat flag (Shipcopter) is set to: {}", 
        cheatEnabled ? "ENABLED" : "DISABLED"
    );
}
```

### Example 3: Reacting to Configuration Changes

```cpp
#include "ConfigWatcher.h"
#include "Player.h"

void onConfigReload(Player& player)
{
    // After reloading config, re‑evaluate cheat status in real time.
    if (player.isCheating()) {
        player.enableGodMode();   // hypothetical method
    } else {
        player.disableGodMode();
    }
}
```

---

## Notes

- **Configuration Key**: This method fetches the value from the compile-time literal key `<"player.shipcopter", bool>`. Changing the key in the source code must coincide with any default settings or user config files.
- **Performance**: The config lookup is typically cached or optimized; however, if your implementation re‑reads from disk on each call, consider caching the result if `isCheating()` is invoked frequently (e.g., in a tight game loop).
- **Thread Safety**: Ensure your configuration system is thread‑safe if `isCheating()` is called from multiple threads simultaneously.
- **Override Guarantee**: The `override` keyword enforces that this signature matches a virtual method in the base class; compilation will fail if the base signature changes.
- **`[[nodiscard]]`**: Helps prevent overlooking the cheat‑enabled flag when calling this method. Calls that ignore the return value may trigger a warning under modern compilers.

# pushButton

```markdown
# `pushButton`

## Overview
`pushButton` handles the logic for responding to a player's button press, delegating to the base `PlayerObject` behavior and extending it with swing-specific gravity handling. If the player is currently attached to a swing (`m_isSwing`), the method ensures the correct gravity state based on whether the player has touched a swing ring, is dashing, or simply needs to flip gravity when airborne.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `p0` | `PlayerButton` | The button that was pressed (e.g., jump, dash, etc.). Determines the action to be executed by the player. |

## Returns
| Type | Description |
|------|-------------|
| `bool` | `true` if the button press resulted in an action being queued/executed by the base `PlayerObject`, otherwise `false`. |

## Exceptions/Errors
- None. The function relies on internal state checks and base class results without throwing exceptions.

## Examples
### Example 1: Basic Button Press
```cpp
PlayerButton jumpButton = PlayerButton::Jump;
if (player.pushButton(jumpButton)) {
    // The player successfully triggered the jump action.
    // Additional game logic such as playing sound effects can go here.
}
```

### Example 2: Swing-Specific Gravity Handling
```cpp
PlayerButton flipButton = PlayerButton::Flip;
player.setIsSwing(true);
player.setTouchedRing(true);
player.setIsDashing(false);

if (player.pushButton(flipButton)) {
    // Because the player is swinging and has touched a ring without dashing,
    // `m_doReleaseFlip` will be cleared instead of flipping gravity.
}
```

## Notes
- If `m_gameLayer` is not initialized (`nullptr`), the method simply defers to `PlayerObject::pushButton` without extra processing.
- When `m_isSwing` is true and the base button handling succeeded:
  - If the character has touched a swing ring and is not dashing, the method prevents any pending gravity flip by clearing `m_fields->m_doReleaseFlip`.
  - Otherwise, it explicitly calls `flipGravity` with the current orientation (`m_isUpsideDown`) to ensure gravity is inverted when appropriate.
- The method assumes that gravity behavior is controlled elsewhere (e.g., `flipGravity` implementation) and only intervenes when swing conditions are met.
```

# releaseButton

```markdown
# `releaseButton`

## Overview
`releaseButton` handles the logic that should occur when the player releases a control mapped to a `PlayerButton`. It first delegates the release handling to the base `PlayerObject`. If the release succeeds and the player is currently swinging, it either triggers a gravity flip or arms the next flip, depending on the `m_doReleaseFlip` flag stored in `m_fields`. This ensures the gravity-flip mechanics tied to swinging are synchronized with input releases.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `p0` | `PlayerButton` | The button that has been released. Represents the control action the player just stopped performing (e.g., jump, swing release, etc.). |

## Returns
- **Type:** `bool`  
- **Description:** Returns `true` if the underlying `PlayerObject::releaseButton(p0)` action succeeded; otherwise, returns `false`. The post-release gravity-flip logic only runs when `true` is returned.

## Exceptions/Errors
- This method does not throw exceptions. It defensively checks for a valid `m_gameLayer` before proceeding, returning the base functionality’s result if the game layer is absent.

## Examples

### Example 1: Standard Swing Release
```cpp
// Assume `player` is a valid instance with m_gameLayer and swinging state set.
if (player.releaseButton(PlayerButton::Swing)) {
    // The player release has been acknowledged,
    // any required gravity-flip logic is handled internally.
}
```

### Example 2: Handling Release Without Game Layer
```cpp
// Simulating a scenario where the game layer is not yet initialized.
player.m_gameLayer = nullptr;
bool result = player.releaseButton(PlayerButton::Jump);
// result mirrors PlayerObject::releaseButton, and no gravity flip logic runs.
```

## Notes
- When `m_gameLayer` is null, the method bypasses the swing-specific logic and directly calls the base `PlayerObject::releaseButton`, ensuring stability during initialization or teardown.
- The gravity-flip mechanism is guarded by `m_fields->m_doReleaseFlip`. On the first qualifying release, it sets the flag; on subsequent releases with the flag already true, it performs the actual gravity flip via `flipGravity`.
- It is presumed that `m_isSwing`, `m_isUpsideDown`, and related state members are maintained elsewhere in the class to reflect current player physics and orientation.
```