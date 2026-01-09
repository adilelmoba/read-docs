# $modify

```markdown
# `$modify::processCommands`

## Overview
`$modify::processCommands` extends `GJBaseGameLayer::processCommands` by adding an automatic clicking toggle that simulates repeated button press/release cycles. It uses configurable intervals for hold and release durations, alternates between click states, and conditionally dispatches button events for players 1 and 2 based on the configuration. This makes it ideal for emulating auto-click behavior within the hooked game layer.

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `dt` | `float` | Frame delta time passed down from the game loop (unused directly but forwarded to `GJBaseGameLayer`). |

## Returns
`void`  
No return value. The method performs side effects (button handling) without producing data.

## Exceptions / Errors
- No explicit exceptions are thrown.
- Misconfiguration (e.g., missing keys in `config`) should be handled elsewhere; this method assumes valid configuration values exist.

## Examples

### Example 1: Configured Auto Click for Player 1
```cpp
config::set<int>("player.autoclick.intervalhold", 5);    // Hold for 5 ticks
config::set<int>("player.autoclick.intervalrelease", 3); // Release for 3 ticks
config::set<bool>("player.autoclick.p1", true);
config::set<bool>("player.autoclick.p2", false);

// Within game loop, this hook automatically toggles the player 1 button
modifyInstance.processCommands(deltaTime);
```
This setup makes the hook alternate clicks every 5 ticks, releasing for 3 ticks, acting only on player 1.

### Example 2: Dual-Player Auto Click
```cpp
config::set<int>("player.autoclick.intervalhold", 2);
config::set<int>("player.autoclick.intervalrelease", 2);
config::set<bool>("player.autoclick.p1", true);
config::set<bool>("player.autoclick.p2", true);

// The hook now keeps both players auto-clicking with equal hold/release intervals.
modifyInstance.processCommands(deltaTime);
```
Both players’ buttons receive simultaneous auto-click input, useful for synchronized testing.

## Notes
- The internal timer increments each frame and resets when it reaches the configured hold/release interval to toggle click state.
- Both button presses and releases are handled through `handleButton`, using the current `clicking` state.
- The hook respects both player toggles independently; ensure the configuration flags match intended targets.
- Always call the base class implementation (`GJBaseGameLayer::processCommands`) first to preserve existing command handling.

# getId

# `getId`

```cpp
[[nodiscard]] const char* getId() const override
{
    return "Auto Clicker";
}
```

---

## Overview

Retrieves the unique identifier string for this component (in this case, the “Auto Clicker”). This method overrides a virtual base-class function to supply a compile-time constant ID that can be used for logging, plugin registration, or any runtime lookup mechanism. The function is marked `[[nodiscard]]` to encourage callers not to ignore the returned identifier.

---

## Signature

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —            |

---

## Returns

| Return Type  | Description |
|:------------:|:------------|
| `const char*` | A pointer to a null‑terminated, static string literal representing this component’s ID. The caller must not attempt to free or modify the returned string. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions and does not perform any dynamic memory allocation or I/O operations. It simply returns a pointer to a static string literal.

---

## Examples

### Example 1: Direct Call on a Concrete Object

```cpp
#include <iostream>

// Assume AutoClicker is a subclass that implements getId().
AutoClicker clicker;
std::cout << "Component ID: " << clicker.getId() << std::endl;
// Output: Component ID: Auto Clicker
```

### Example 2: Polymorphic Usage via Base-Class Pointer

```cpp
#include <iostream>
#include <memory>

// Suppose IComponent defines the virtual getId() interface.
std::unique_ptr<IComponent> component = std::make_unique<AutoClicker>();

// Because getId() is marked [[nodiscard]], the compiler may warn if you ignore it.
const char* id = component->getId();
std::cout << "[Plugin Manager] Loaded plugin: " << id << std::endl;
// Output: [Plugin Manager] Loaded plugin: Auto Clicker
```

### Example 3: Storing the ID in an std::string

```cpp
#include <string>

AutoClicker clicker;
std::string pluginName = clicker.getId(); // Copies the literal into an std::string
// Use pluginName for further manipulations...
```

---

## Notes

- **`[[nodiscard]]`**  
  Indicates that the compiler should emit a warning if the return value is discarded. This helps prevent accidental ignoring of the identifier, which is often crucial in plugin systems or logging frameworks.
  
- **`const char*` to Static String Literal**  
  The returned pointer refers to a string literal (`"Auto Clicker"`). It remains valid for the lifetime of the program. Do **not** attempt to `delete[]`, `free()`, or modify this memory.

- **`override`**  
  Ensures at compile time that this method matches a virtual function declared in a base class. Any signature mismatch will result in a compilation error.

- **`const` Member Function**  
  Guarantees that calling `getId()` does not modify object state, allowing it to be used on `const` instances.

---

*End of documentation for `getId`.*

# init

# `init` Method

Initializes the player auto‐click feature in the GUI menu by setting up default configuration values and binding the UI controls. This method is intended to be called once—typically during module or plugin startup—to ensure that the “Auto Click” toggle and its options are available under the Player tab.

---

## Prototype

```cpp
void init() override;
```

---

## Overview

The `init` method performs two main tasks:

1. **Configuration Defaults**  
   It ensures that key configuration entries for player auto-clicking exist, initializing them to sensible default values if they are not already set:
   - `player.autoclick.p1` (enable auto-click for player 1)
   - `player.autoclick.p2` (enable auto-click for player 2)
   - `player.autoclick.intervalrelease` (default release interval)

2. **GUI Setup**  
   It locates the “Player” tab in the in‑game menu, then adds the “Auto Click” toggle control, complete with keybind handling, a description, and sub‑options for per‑player toggles and custom hold/release intervals.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Conditions

Although `init()` itself does not explicitly throw exceptions, the following error conditions may arise from its internal calls:

| Condition                                                                 | Potential Outcome                                            |
|--------------------------------------------------------------------------|--------------------------------------------------------------|
| `gui::MenuTab::find("tab.player")` returns `nullptr`                     | Subsequent calls on `tab` will lead to undefined behavior (likely a crash). Ensure the “Player” tab exists.             |
| Configuration system failures (e.g., out‑of‑memory)                       | Standard library exceptions such as `std::bad_alloc` may propagate. |

> **Tip:** It is good practice to verify that the tab pointer is valid before proceeding. If your framework supports error‑handling callbacks or logging, hook into those to catch failed lookups.

---

## Example Usage

### Example 1: Basic Module Initialization

In this example, a hypothetical `PlayerAutoClickModule` overrides `init()` to register the auto‑click settings on startup.

```cpp
#include "MenuTab.h"
#include "Config.h"

class PlayerAutoClickModule : public ModuleBase {
public:
    void init() override {
        // Find the Player menu tab (must exist)
        auto tab = gui::MenuTab::find("tab.player");
        if (!tab) {
            LOG_ERROR << "PlayerAutoClickModule: 'tab.player' not found!";
            return;
        }

        // Set default config values if not already set
        config::setIfEmpty<bool>("player.autoclick.p1", true);
        config::setIfEmpty<bool>("player.autoclick.p2", true);
        config::setIfEmpty<int>("player.autoclick.intervalrelease", 1);

        // Add the main toggle and its sub-options
        tab->addToggle("player.autoclick")
           ->handleKeybinds()
           ->setDescription("Enable automatic clicking for both players.")
           ->addOptions([](auto options) {
               options->addToggle("player.autoclick.p1");
               options->addToggle("player.autoclick.p2");
               options->addInputInt("player.autoclick.intervalhold",    1, 1000);
               options->addInputInt("player.autoclick.intervalrelease", 1, 1000);
           });
    }
};
```

### Example 2: Programmatic Configuration Override

Here we demonstrate how you might override the default config values (e.g., loading a user‑provided settings file) **before** calling `init()` to affect the initial state of the GUI controls.

```cpp
#include "MenuTab.h"
#include "Config.h"

int main() {
    // Suppose the user’s config file says they want 500ms hold
    config::set<int>("player.autoclick.intervalhold", 500);
    // Also disable auto-click for player 2 by default
    config::set<bool>("player.autoclick.p2", false);

    PlayerAutoClickModule plugin;
    plugin.init();

    // Now when the menu appears, the controls will reflect:
    //   * player.autoclick.intervalhold = 500
    //   * player.autoclick.p2           = false
    //   * all other defaults as in init()
    //
    // Proceed with the rest of your application…
    return 0;
}
```

---

## Notes & Implementation Details

- **Default Ranges:**  
  Both `player.autoclick.intervalhold` and `player.autoclick.intervalrelease` accept values in the range **1**–**1000** milliseconds. Adjust these limits in `addInputInt(...)` if your application requires a different interval range.

- **Keybind Handling:**  
  Calling `->handleKeybinds()` on the toggle ensures that any keybinding system you have in place will automatically pick up on the `player.autoclick` config key and let users customize hotkeys.

- **Lazy Configuration:**  
  The use of `config::setIfEmpty<>()` means that if end users have already specified their own values (e.g., in a config file), those values remain untouched. Only unset entries get initialized.

- **Error Checking:**  
  It’s strongly recommended to check the validity of the `MenuTab` pointer returned by `find(...)` before invoking chained GUI calls. This avoids dereferencing a `nullptr` if the tab identifier is ever changed or missing.

- **Thread Safety:**  
  If your configuration or GUI APIs are not thread-safe, ensure `init()` is called on the main/UI thread (or otherwise protected by appropriate synchronization primitives).

---

*Document generated on 2023‑11‑29*

# isCheating

```markdown
# `isCheating`

> **Status:** Experimental · `nodiscard` · `override`

---

## Overview

`isCheating()` is a simple const member function that checks whether the player has “autoclick” (i.e. automatic clicking or cheating) enabled in the application’s configuration. Under the hood, it reads the boolean flag `player.autoclick` from your global configuration store.

---

## Prototype

```cpp
[[nodiscard]] bool isCheating() const override;
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Type    | Description |
| ------- | ----------- |
| `bool`  | Returns `true` if the `player.autoclick` configuration flag is set (i.e. the player is “cheating”), otherwise returns `false`. |

---

## Exceptions

This function itself does not explicitly throw, but it relies on the underlying configuration subsystem. Potential exceptions (depending on your config implementation) include:

| Exception Type                | Cause                                                    |
| ----------------------------- | -------------------------------------------------------- |
| `config::KeyNotFoundException`| The key `"player.autoclick"` was not found in the config.|
| `config::TypeMismatchException` | The value stored under `"player.autoclick"` is not a boolean. |

> **Note**: Check your configuration library’s documentation for exact exception names and behaviors.

---

## Examples

### Example 1: Simple conditional check

```cpp
#include "Player.h"
#include <iostream>

void Player::update() {
    // If autoclick/cheating is enabled, grant a bonus click rate
    if (isCheating()) {
        clickRate_ *= 2;
        std::cout << "Autoclick is ON – click rate doubled!\n";
    } else {
        std::cout << "Standard click rate: " << clickRate_ << "\n";
    }
}
```

### Example 2: Logging the cheating status at startup

```cpp
#include "GameEngine.h"
#include "Logger.h"

void GameEngine::initializePlayerModule() {
    Player player;
    bool cheatingEnabled = player.isCheating();
    Logger::info("Player autoclick (cheating) is " + std::string(cheatingEnabled ? "ENABLED" : "DISABLED"));
    // Proceed with initialization...
}
```

---

## Notes & Implementation Details

- **Inline & `nodiscard`**:  
  The function is marked `[[nodiscard]]` to prevent ignoring its return value; also it’s defined inline for minimal overhead.
- **`override`**:  
  This method overrides a virtual definition in the base class (e.g., `BasePlayer` or `IPlayerConfigurable`).
- **Compile‑time key**:  
  The config key `"player.autoclick"` is passed as a template parameter, enabling compile‑time string hashing or validation.
- **Default behavior**:  
  Ensure your default configuration file (or fallback) explicitly sets `player.autoclick` to `false` if you want a safe default of no cheating.
- **Thread safety**:  
  If your config system is read/written from multiple threads, make sure it provides proper synchronization.

---

*Document generated on ⏱️ YYYY‑MM‑DD*  
```

# processCommands

# `processCommands`

```cpp
void processCommands(float dt);
```

---
## Overview

`processCommands` extends the base-game-layer command-processing routine (`GJBaseGameLayer::processCommands`) by adding an “auto-click” feature for one or two players. On each invocation, it:

1. Calls the parent class’s `processCommands(dt)` to ensure standard input handling.
2. Increments an internal frame-based timer.
3. Checks whether the timer has reached either the configured “hold” interval (when not clicking) or the “release” interval (when clicking).
4. Toggles the clicking state and, if enabled, dispatches button-press/release events for Player 1 and/or Player 2 via `handleButton(...)`.
5. Resets the timer so the cycle can repeat.

This is typically invoked once per frame (or tick) to simulate continuous pressing and releasing of a game button according to user-configurable intervals.

---

## Parameters

| Name | Type    | Description                                                                                      |
|:----:|:-------:|:-------------------------------------------------------------------------------------------------|
| `dt` | `float` | The time (in seconds) elapsed since the last frame/tick. **Note:** Currently unused; the timer is frame‑based. |

---

## Returns

**Return Type:** `void`  
This function does not return a value; it operates by side effects (calling the base class and potentially `handleButton`).

---

## Exceptions / Errors

This method itself does not throw. However, be aware of the following potential error sources:

| Source                      | Behavior                                                                                       |
|-----------------------------|------------------------------------------------------------------------------------------------|
| `config::get<T>(key, def)`  | If the configuration system cannot parse the stored value, it will fall back to `def` (no exception). |
| `handleButton(...)`         | Assumes valid button indices and internal state. Any misconfiguration of `m_fields` or invalid parameters could lead to undefined behavior. |

---

## Examples

### Example 1: Integrating into the Game Loop

```cpp
class MyGameLayer : public GJBaseGameLayer {
public:
    // Called every frame/tick by the engine
    void update(float dt) override {
        // Perform standard and auto-click command processing
        processCommands(dt);

        // ... other per-frame logic ...
    }
};
```

### Example 2: Customizing Auto‑Click Intervals at Runtime

```cpp
// Somewhere in your initialization code:
config::set<int>("player.autoclick.intervalhold",   5);    // Hold press for 5 frames
config::set<int>("player.autoclick.intervalrelease", 10);   // Release for 10 frames
config::set<bool>("player.autoclick.p1", true);            // Enable auto-click for player 1 only
config::set<bool>("player.autoclick.p2", false);           // Disable for player 2

// In the main loop, processCommands will respect these settings automatically:
gameLayer->processCommands(deltaTime);
```

---

## Notes

- **Frame‑Based Timer**  
  The internal timer (`m_fields->timer`) is incremented by one each call, **not** by the actual delta time. As such, the “hold” and “release” intervals are specified in frames, not seconds.

- **Configuration Keys**  
  | Key                                 | Type     | Default | Description                                     |
  |-------------------------------------|----------|:-------:|-------------------------------------------------|
  | `player.autoclick.intervalhold`     | `int`    |   `1`   | Number of frames to hold the button down.       |
  | `player.autoclick.intervalrelease`  | `int`    |   `1`   | Number of frames to release the button.         |
  | `player.autoclick.p1`               | `bool`   | `false` | Enable auto‑click for Player 1.                  |
  | `player.autoclick.p2`               | `bool`   | `false` | Enable auto‑click for Player 2.                  |

- **Toggle Logic**  
  - When `m_fields->clicking == false` and `timer >= intervalHold`, it toggles to `true` (press).
  - When `m_fields->clicking == true` and `timer >= intervalRelease`, it toggles to `false` (release).

- **Button Handling**  
  Internally calls:
  ```cpp
  handleButton(bool pressed, int button, bool isPrimary);
  ```
  depending on which players are enabled (`p1`, `p2`). The second parameter (`1`) represents the button index; the third selects “primary” vs. “secondary” input channels.

- **Potential Improvement**  
  If you require time-based intervals (e.g., seconds rather than frames), consider accumulating `dt` in `m_fields->timer` and comparing against float-configured thresholds.

---

*Document generated to assist developers in understanding and integrating the `processCommands` auto‑click feature.*