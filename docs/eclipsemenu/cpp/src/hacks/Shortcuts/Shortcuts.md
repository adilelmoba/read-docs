# ToggleDevToolsEvent

# ToggleDevToolsEvent

An event type used to instruct the Geode engine (or any listening system) to toggle the in‑game Developer Tools (DevTools) UI. It inherits from `geode::Event` and carries no additional data—simply dispatching this event will cause the DevTools panel to open if closed, or close if open.

---

## Overview

`ToggleDevToolsEvent` is a simple, stateless event that signals the engine to open or close its built‑in Developer Tools overlay (commonly used for debugging, profiling, or inspecting the game scene). Because it carries no payload, listeners need only subscribe to the event to react; dispatchers need only construct and emit it.

---

## Syntax

```cpp
#include <geode/Event.hpp>

struct ToggleDevToolsEvent : geode::Event {
    ToggleDevToolsEvent();
};
```

---

## Parameters

This event’s constructor takes **no parameters**.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | This event carries no payload. |

---

## Returns

This constructor and the event itself do **not** return any value.

| Return Type | Description                  |
|:-----------:|:----------------------------|
| `void`      | No return value or payload. |

---

## Exceptions/Errors

`ToggleDevToolsEvent` does not throw exceptions. Dispatching or listening for this event may, however, fail or be ignored if:

- The event dispatch system has not been initialized.
- No listeners are registered to handle this event.
- The engine’s DevTools subsystem is unavailable or disabled at runtime.

---

## Examples

### 1. Dispatching the Event to Toggle DevTools

Manually fire the event (e.g., in response to a key‑press or menu action):

```cpp
#include <geode/EventDispatcher.hpp>
#include "ToggleDevToolsEvent.hpp"

void onKeyPressed(EventKeyboard::KeyCode keyCode, Event* event) {
    if (keyCode == EventKeyboard::KeyCode::KEY_F12) {
        // Dispatch the toggle event—DevTools will open/close automatically.
        geode::EventDispatcher::getInstance().dispatch(ToggleDevToolsEvent{});
    }
}
```

### 2. Listening for DevTools Toggling

Subscribe to the toggle event in a custom layer or component to perform additional logic when DevTools open/close:

```cpp
#include <geode/EventDispatcher.hpp>
#include <geode/listeners/EventListener.hpp>
#include "ToggleDevToolsEvent.hpp"

class MyDebugLayer : public cocos2d::Layer {
public:
    bool init() override {
        if (!Layer::init()) return false;

        // Create a listener for ToggleDevToolsEvent
        auto listener = geode::make_listener<ToggleDevToolsEvent>([](auto const& ev) {
            CCLOG("Developer Tools were toggled!");
            // You can add custom tracking, analytics, or UI adjustments here.
        });
        geode::EventDispatcher::getInstance().addListener(listener);

        return true;
    }
};
```

### 3. Integrating with a Plugin Lifecycle

Use the event in a Geode plugin to provide a configuration toggle in your mod settings:

```cpp
#include <geode/loader/Mod.hpp>
#include "ToggleDevToolsEvent.hpp"

class MyMod : public geode::Mod {
public:
    void onModEnable() override {
        // Suppose you add a menu entry "Toggle DevTools"
        this->getSettings()->addToggle(
            "toggle_devtools",
            "Show/Hide DevTools",
            false,
            [] (bool enabled) {
                if (enabled) {
                    geode::EventDispatcher::getInstance().dispatch(ToggleDevToolsEvent{});
                }
            }
        );
    }
};

extern "C" GEODE_PLUGIN_API Mod* geode_plugin_main() {
    static MyMod instance;
    return &instance;
}
```

---

## Notes

- **Stateless**: Because it carries no payload, this event is effectively a “ping” or “signal”—listeners cannot distinguish multiple toggles beyond receiving the event itself.
- **Threading**: Dispatching and listening must occur on the main (game) thread unless your EventDispatcher explicitly supports multithreading.
- **Ordering**: If multiple listeners react to this event, the order of invocation is determined by the registration order (or by listener priority if supported).
- **Extension**: You can subclass `ToggleDevToolsEvent` if you ever need to carry additional data (e.g., animation options) when toggling DevTools, but such subclasses will not be recognized by listeners strictly bound to `ToggleDevToolsEvent`.
- **No Cleanup Required**: Since there are no dynamic allocations or handles within this event, it has no special destruction or cleanup requirements.

# getId

# `getId`

## Overview
The `getId` method provides a unique identifier for the derived class at runtime. It overrides a virtual interface to supply a constant, null‑terminated string literal representing the component’s or subsystem’s name. The `[[nodiscard]]` attribute encourages callers to use the returned value rather than silently discarding it.

---

## Signature
```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters
This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns
| Return Type     | Description                                                             |
|:---------------:|:------------------------------------------------------------------------|
| `const char*`   | A pointer to a statically allocated, null‑terminated string literal.     |

- The returned C‑string is **not** to be modified or freed by the caller.
- The lifetime of the string is the entire program duration.

---

## Exceptions / Errors
This function is guaranteed **not** to throw exceptions or signal errors. Since it returns a compile‑time constant literal, there are no failure modes or dynamic allocations involved.

---

## Examples

### Example 1: Direct invocation on a concrete instance
```cpp
#include <iostream>

// Suppose MyShortcutManager derives from a common base that defines getId().
class MyShortcutManager : public ShortcutBase {
public:
    [[nodiscard]] const char* getId() const override { 
        return "Shortcuts"; 
    }
};

int main() {
    MyShortcutManager manager;
    std::cout << "Component ID: " << manager.getId() << std::endl;
    // Output: Component ID: Shortcuts
    return 0;
}
```

### Example 2: Calling through a base‑class pointer
```cpp
#include <vector>
#include <iostream>

// Common interface with a virtual getId()
struct IComponent {
    virtual ~IComponent() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

class ShortcutComponent : public IComponent {
public:
    [[nodiscard]] const char* getId() const override {
        return "Shortcuts";
    }
};

int main() {
    std::vector<IComponent*> components;
    components.push_back(new ShortcutComponent());

    for (auto* comp : components) {
        // [[nodiscard]] will warn if we ignore the return value of getId()
        std::cout << "Loaded component: " << comp->getId() << '\n';
    }

    for (auto* comp : components) {
        delete comp;
    }
    return 0;
}
```

---

## Notes
- **`[[nodiscard]]`**: Ensures that callers do not inadvertently ignore the returned identifier. Modern compilers will emit a warning if the return value is discarded.
- **`override`**: Confirms at compile time that this method matches a virtual declaration in the base class.
- Returns a **static string literal** (`"Shortcuts"`), so no runtime allocation or deallocation is required.
- Thread-safe by design, as it merely reads from immutable data in the program’s static storage.
- Use this identifier when logging, debugging, or performing dynamic lookups (e.g., in a component registry or factory pattern) to uniquely distinguish this subsystem.

# getLevelKey

# `getLevelKey`

Generate a concise, human‐readable “key” for a level by prepending a one‐letter prefix (based on its category) to its numeric ID. This key can be used for lookups, storage, or identifying levels in different contexts (online, daily, gauntlet, event, or other).

---

## Overview

`getLevelKey` is a `static` utility function that formats a level identifier into a string with a category‐specific prefix. The prefix is selected based on the first matching category flag in the following priority:

| Category   | Flag Checked    | Prefix |
|:----------:|:----------------|:------:|
| Online     | `isOnline`      | `c_`   |
| Daily      | `isDaily`       | `d_`   |
| Gauntlet   | `isGauntlet`    | `g_`   |
| Event      | `isEvent`       | `e_`   |
| Other/None | (fallback)      | `n_`   |

---

## Function Signature

```cpp
static std::string getLevelKey(int levelID,
                               bool isOnline,
                               bool isDaily,
                               bool isGauntlet,
                               bool isEvent);
```

---

## Parameters

| Name        | Type    | Description                                                                                                                                         |
|:-----------:|:-------:|:----------------------------------------------------------------------------------------------------------------------------------------------------|
| `levelID`   | `int`   | The numeric identifier of the level.                                                                                                                |
| `isOnline`  | `bool`  | **If** `true`, marks the level as an **online** challenge (prefix `c_`).                                                                            |
| `isDaily`   | `bool`  | **If** `true` (and not online), marks the level as a **daily** challenge (prefix `d_`).                                                             |
| `isGauntlet`| `bool`  | **If** `true` (and not online/daily), marks the level as a **gauntlet** challenge (prefix `g_`).                                                     |
| `isEvent`   | `bool`  | **If** `true` (and not online/daily/gauntlet), marks the level as an **event** challenge (prefix `e_`).                                              |

---

## Return Value

| Type                | Description                                                                                                    |
|:--------------------|:---------------------------------------------------------------------------------------------------------------|
| `std::string`       | A string of the form `"{prefix}{levelID}"`, where `{prefix}` is one of `c_`, `d_`, `g_`, `e_`, or `n_`.       |

---

## Exceptions / Errors

- **Formatting Errors**: Internally uses the [fmt](https://github.com/fmtlib/fmt) library (`fmt::format`). It may throw an exception derived from `std::runtime_error` if formatting fails.
- **Memory Allocation**: As with any `std::string` creation or `fmt::format`, a `std::bad_alloc` may be thrown on allocation failure.
- **Logic Note**: If more than one category flag is `true`, only the first in the priority order (online → daily → gauntlet → event) will be used. Remaining flags are ignored.

---

## Examples

```cpp
#include <iostream>
#include <fmt/format.h>       // Requires {fmt} library
// ... (getLevelKey definition here) ...

int main() {
    // Example 1: Online level
    std::string key1 = getLevelKey(123, /*isOnline=*/true,
                                      /*isDaily=*/false,
                                      /*isGauntlet=*/false,
                                      /*isEvent=*/false);
    // key1 == "c_123"
    std::cout << key1 << "\n";

    // Example 2: Daily level
    std::string key2 = getLevelKey(456, /*isOnline=*/false,
                                      /*isDaily=*/true,
                                      /*isGauntlet=*/false,
                                      /*isEvent=*/false);
    // key2 == "d_456"
    std::cout << key2 << "\n";

    // Example 3: Gauntlet takes precedence over event
    std::string key3 = getLevelKey(789, /*isOnline=*/false,
                                      /*isDaily=*/false,
                                      /*isGauntlet=*/true,
                                      /*isEvent=*/true);
    // key3 == "g_789"  (event flag is ignored since gauntlet has higher priority)
    std::cout << key3 << "\n";

    // Example 4: No special category → fallback to "n_"
    std::string key4 = getLevelKey(101, /*isOnline=*/false,
                                      /*isDaily=*/false,
                                      /*isGauntlet=*/false,
                                      /*isEvent=*/false);
    // key4 == "n_101"
    std::cout << key4 << "\n";

    return 0;
}
```

---

## Notes

- **Dependency**: Relies on the [fmt](https://fmt.dev/latest/index.html) library for safe and efficient formatting (`#include <fmt/format.h>`).
- **Static Method**: Can be called without an instance (e.g., `ClassName::getLevelKey(...)`) or adapted as a free function.
- **Prefix Mapping**:
  - `c_` → **C**onnected/Online
  - `d_` → **D**aily
  - `g_` → **G**auntlet
  - `e_` → **E**vent
  - `n_` → **N**ormal/Other
- **Performance**: Minimal overhead—only a single `fmt::format` call is made. If prefix logic changes frequently or more categories are added, consider using a lookup table or enum‐based dispatch for scalability.
- **Thread Safety**: Function is stateless and reentrant; safe to call from multiple threads concurrently.

# getSecretCoinsRange

```markdown
# `getSecretCoinsRange`

---

## Overview

`getSecretCoinsRange` computes the total number of secret coins collected by the player across a contiguous range of main levels. It iterates from level index **min** (inclusive) up to **max** (exclusive), checks whether each level has been completed, and, for each completed level, counts how many of its three secret coins have been obtained.

This function relies on two singleton managers under the hood:

- **GameLevelManager** (accessed via `utils::get<GameLevelManager>()`) to retrieve level metadata and coin‑key lookups.
- **GameStatsManager** (accessed via `utils::get<GameStatsManager>()`) to query completion status and collected secret coins.

---

## Function Signature

```cpp
static int getSecretCoinsRange(int min, int max);
```

---

## Parameters

| Name | Type  | Description                                                                                 |
|:----:|:-----:|:---------------------------------------------------------------------------------------------|
| min  | `int` | **Inclusive** lower bound of the main‑level index range to scan. Must be ≥ 0.                 |
| max  | `int` | **Exclusive** upper bound of the main‑level index range to scan. Must be ≥ min.              |

---

## Return Value

**Type:** `int`  
**Description:** Total count of secret coins the player has collected in all completed main levels from index `min` up to (but not including) `max`. If no levels in the range are completed or there are no secret coins collected, returns `0`.

---

## Exceptions & Error Handling

This function does **not** explicitly throw exceptions. However, invalid parameter values can lead to undefined behavior:

- **Undefined Behavior** if `min < 0` or `max < min`.  
- If the underlying managers (`GameLevelManager`/`GameStatsManager`) are not properly initialized, access to them may result in runtime faults.

**Recommendation:** Validate `0 ≤ min ≤ max` before calling to guarantee predictable results.

---

## Usage Examples

### Example 1: Count secret coins in the first 10 levels

```cpp
#include "GameLevelManager.h"
#include "GameStatsManager.h"

// Count how many secret coins were collected in levels 0 through 9.
int totalCoins = getSecretCoinsRange(0, 10);
std::cout << "Secret coins collected (levels 0–9): " << totalCoins << std::endl;
```

### Example 2: Query a subrange after a checkpoint

```cpp
// Suppose the player just unlocked level 15 and you want to see
// how many secret coins they found in levels 10 through 15:
int startLevel = 10;
int endLevel   = 15;
int coinsFound = getSecretCoinsRange(startLevel, endLevel);
printf("Coins from level %d to %d: %d\n", startLevel, endLevel - 1, coinsFound);
```

---

## Notes

- **Level Retrieval:**  
  Uses `GameLevelManager::getMainLevel(i, true)` to fetch the main-level object. The second parameter (`true`) typically indicates “include locked/hidden” levels—adjust as needed for your design.
- **Completion Check:**  
  Only levels for which `GameStatsManager::hasCompletedMainLevel(i)` returns `true` will be scanned for secret coins.
- **Fixed Coin Count:**  
  The implementation assumes each main level has exactly three secret coins indexed `1` through `3`.
- **Performance Consideration:**  
  This method runs in _O(n)_ time where _n_ = (`max` – `min`) because it queries two managers per level. If you need to call it repeatedly over overlapping ranges, consider caching results or maintaining a running total.
- **Thread Safety:**  
  The function itself is not synchronized. If your game’s stats or levels can be modified concurrently, ensure external synchronization around calls to `getSecretCoinsRange`.

---

*End of Documentation*
```

# init

# `init`

## Overview
The `init` method configures the shortcuts menu within the application, ensuring all shortcut configuration entries are initialized, constrained to valid values, and exposed through GUI elements with appropriate callbacks. On desktop targets it also adds internal keybind controls for the player 1 and player 2 jump shortcuts, guarding against rebinding those slots to built-in jump keys and registering listeners so the shortcuts queue the corresponding game inputs (player 1 or player 2 jump) at runtime.

## Parameters
This function takes no parameters.

## Returns
`void` — No return value. The method operates by side effects (config updates, menu manipulation, and listener registration).

## Exceptions / Errors
None. The method performs straightforward work such as configuration reads/writes, GUI manipulations, and listener registration, all of which are assumed to succeed in the normal application flow.

## Examples

### Example 1: Module initialization
When the module’s GUI system instantiates the shortcuts tab, it calls `init()` to wire up buttons and keybinds:

```cpp
auto shortcutsTab = std::make_unique<ShortcutsTab>();
shortcutsTab->init(); // ensures every button has its callback and keybind listener
gui::addTab(std::move(shortcutsTab));
```

### Example 2: Reinitializing after config reset
If the user resets configuration to defaults, calling `init()` again reestablishes the keybind defaults and listeners without needing to recreate the GUI tab:

```cpp
config::reset("shortcut.*");
shortcutsPage->init(); // reapply default keybind settings and re-register GUI controls
```

## Notes
- It prepopulates the `shortcut.p1jump`/`shortcut.p2jump` config entries and, on desktop builds, ensures those entries cannot be bound to existing jump keys via `isJumpKey`.
- Adds descriptive buttons for common actions (like restarting a level) with built-in callback references (e.g., `restartLevel`) and `handleKeybinds()` to support keyboard shortcuts.
- Registers listeners with `keybinds::Manager` so when the configured shortcuts are pressed, the corresponding player jump input is queued on the current `GJBaseGameLayer`.
- The implementation uses preprocessor guards (`GEODE_IS_DESKTOP`, `GEODE_IS_MACOS`, `GEODE_WINDOWS`) to conditionally compile platform-specific controls (e.g., custom keybind overrides and DLL injection options).

# injectDll

```markdown
# `injectDll`

## Overview
`injectDll` sets up a one-time file-picker listener that allows a user to select a Dynamic Link Library (DLL) from the game directory. When a DLL is picked, the method attempts to load it into the current process, invokes its `DllMain` entry point with `DLL_PROCESS_ATTACH`, and logs success or failure. This is typically used in debugging or modding scenarios where dynamic code injection is needed.

## Parameters
This function takes **no parameters**.

## Returns
- **Return Type**: `void`  
- **Description**: The function does not return a value. Its behavior is driven entirely through side effects (setting up the listener, loading the DLL, and logging).

## Exceptions/Errors
- **DLL loading failure**: When `LoadLibraryW` fails (e.g., file not found, invalid image, missing dependencies), the function logs an error `Failed to inject DLL: <path>` and aborts the injection.
- **`DllMain` lookup failure**: If `GetProcAddress` cannot locate `DllMain`, the function silently skips the entry-point invocation but does not crash.
- **Invalid file selection**: If the selected path is empty or the file does not exist, the function simply returns without logging (safe guard).

## Examples

### Example 1: Manual DLL injection via UI
```cpp
// Somewhere in initialization code
injectDll();
// When the user triggers the corresponding UI action, a file picker appears.
// Selecting a valid DLL automatically loads it and calls its DllMain(DLL_PROCESS_ATTACH).
```

### Example 2: Integrating into a mod tools menu
```cpp
menu->addItem("Inject Custom DLL", []() {
    injectDll();
});
// The listener only opens once per call, allowing the user to browse and select one DLL at a time.
```

## Notes
- The listener uses `geode::utils::file::pick` with `PickMode::OpenFile`, filtering to `*.dll` to ensure only DLLs can be selected.
- `std::filesystem::exists` is used with an `std::error_code` to safely check file existence without throwing exceptions.
- DLL injection happens synchronously after the file is selected; if `LoadLibraryW` succeeds, the code manually calls `DllMain` with `DLL_PROCESS_ATTACH` to simulate the loader’s behavior.
- The listener is stored in a `static` variable to keep it alive for the duration of the application; once bound and filtered, it will respond to file selection events triggered by the file picker dialog.
- `FreeLibrary` is called if `LoadLibraryW` returns an error (i.e., the returned module handle is not greater than `HINSTANCE_ERROR`), ensuring no invalid module remains loaded.
```

# isJumpKey

# `isJumpKey`

Determines whether a given key is one of the predefined “jump” keys in the input binding system.

---

## Overview

The `isJumpKey` function provides a quick way to check if a specific key (from the `keybinds::Keys` enumeration) should trigger a jump action in your game or application. It treats the following keys as jump keys:

- `Space`
- `Up` (arrow key)
- `W`
- `MouseLeft` (left mouse button)

Being `constexpr` and `static`, this function can be used both at compile time (e.g. in `static_assert` checks) and at run time without any per-call overhead.

---

## Function Signature

```cpp
constexpr static bool isJumpKey(keybinds::Keys key);
```

---

## Parameters

| Name | Type                   | Description                                         |
| ---- | ---------------------- | --------------------------------------------------- |
| key  | `keybinds::Keys`       | The key to test against the set of jump keys.       |

---

## Return Value

| Type   | Description                                                                 |
| ------ | --------------------------------------------------------------------------- |
| `bool` | `true` if `key` is one of `{ Space, Up, W, MouseLeft }`, otherwise `false`. |

---

## Exceptions / Errors

This function does not throw exceptions and does not perform any dynamic allocations. It makes a direct enum comparison.  

> **Note:** Passing an invalid or out‑of‑range `keybinds::Keys` value (if manually cast from an integer) results in comparisons that simply fail (`false`)—no undefined behavior or exceptions will occur, provided the enum type is well-formed.

---

## Examples

### 1. Runtime Key-Event Handling

```cpp
#include "InputHandler.hpp"  // hypothetical header for keybinds

void onKeyPress(keybinds::Keys key) {
    if (InputUtils::isJumpKey(key)) {
        character.jump();
    }
}
```

### 2. Compile-Time Assertion

Use `isJumpKey` in a compile-time context to ensure your key mapping invariants.

```cpp
static_assert(
    InputUtils::isJumpKey(keybinds::Keys::Space),
    "Space key must always be a jump key."
);

static_assert(
    !InputUtils::isJumpKey(keybinds::Keys::Escape),
    "Escape key should not be a jump key."
);
```

### 3. Filtering Input in a Loop

```cpp
std::vector<keybinds::Keys> pressedKeys = getCurrentPressedKeys();

for (auto key : pressedKeys) {
    if (InputUtils::isJumpKey(key)) {
        LOG("Jump key detected: " << static_cast<int>(key));
    }
}
```

---

## Notes

- **Adding or Removing Keys**  
  To change which keys trigger a jump action, update the boolean expression inside `isJumpKey`. For maintainability, consider using a `std::array` or `std::bitset` if the jump‑key list grows larger.

- **Performance**  
  The function is marked `constexpr` and `static`, so it typically compiles down to just a few integer comparisons with zero runtime overhead.

- **Customization / User Rebinding**  
  If your application supports user‑rebindable controls, you may want to replace or wrap this function with one that consults a runtime key‑mapping table rather than a hardcoded list.

- **Thread Safety**  
  As a pure function with no side effects and no shared state, `isJumpKey` is inherently thread‑safe.

---

*End of Documentation*

# lateInit

```markdown
# `lateInit`

## Overview
`lateInit` is a lifecycle hook invoked once the mod environment has initialized. It checks whether the optional `geode.devtools` mod is loaded and, if present, augments the shortcuts menu with a new DevTools entry. This enables a convenient UI entry point for launching the DevTools interface directly from the in-game options.

## Parameters
This method takes no parameters.

## Returns
`void` — This function does not return any value.

## Exceptions / Errors
- The function relies on `geode::Loader::get()->getLoadedMod("geode.devtools")` returning a valid pointer. If the loader subsystem is not ready, the method may behave unpredictably depending on the underlying implementation, but no exceptions are thrown explicitly.
- If the shortcuts tab (`"tab.shortcuts"`) cannot be found, `MenuTab::find` returns `nullptr`, and dereferencing it would trigger undefined behavior. The current implementation assumes the tab always exists when this hook runs.

## Examples

### Example 1: Standard Mod Initialization
```cpp
class MyMod : public Mod {
    void lateInit() override {
        auto devtools = geode::Loader::get()->getLoadedMod("geode.devtools");
        if (devtools) {
            gui::MenuTab::find("tab.shortcuts")
                ->addButton("shortcuts.devtools")
                ->setDescription("Open the Geode DevTools")
                ->callback(openDevtools)
                ->handleKeybinds();
        }
    }
};
```
*Description*: Adds a button to the shortcuts tab when DevTools is installed, allowing players to open the tools via a UI button or bound key.

### Example 2: Custom Description and Logging
```cpp
void lateInit() override {
    auto devtools = geode::Loader::get()->getLoadedMod("geode.devtools");
    if (!devtools) {
        log::info("DevTools not installed; skipping shortcut registration.");
        return;
    }

    gui::MenuTab::find("tab.shortcuts")
        ->addButton("shortcuts.devtools")
        ->setDescription("Launch DevTools for debugging and inspection")
        ->callback(openDevtools)
        ->handleKeybinds();
}
```
*Description*: Performs a graceful early exit with logging if DevTools is missing, and otherwise registers the shortcut with a custom description.

## Notes
- This hook is meant to run late in the mod loading sequence when UI elements are already available.
- The call to `handleKeybinds()` ensures that any keybindings associated with the new button (for example, a hotkey to open DevTools) are recognized by the menu system.
- Ensure `openDevtools` is implemented and accessible from this scope; otherwise, the callback will be invalid.
- The implementation assumes that `gui::MenuTab::find("tab.shortcuts")` returns a valid `MenuTab` instance. Defensive checks could be added to harden the code against missing UI tabs.
```

# openDevtools

# `openDevtools`

## Overview
`openDevtools` is a utility function that triggers the host application’s developer tools window, usually a console or inspector overlay. Internally it posts a `ToggleDevToolsEvent`, which toggles the visibility of the dev tools—opening them if they were closed and vice versa. This encapsulates the toggle logic so callers don’t need to work directly with the event system.

## Parameters
This function does not accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

## Returns
```cpp
void
```
This function does not return a value.

## Exceptions / Errors
`openDevtools` does not throw exceptions. However, if the dev tools subsystem is not initialized (e.g., the main UI thread hasn’t finished starting up), the `ToggleDevToolsEvent` may be ignored silently. Ensure the application is in a valid state before calling this function.

## Examples

### Example 1: Toggling DevTools From a Menu Layer
Call `openDevtools` when a menu item is selected to show or hide the developer controls whenever the user needs inspection tools.

```cpp
#include "YourHeader.hpp"

void MenuLayer::onDevToolsMenuItem(Ref*) {
    openDevtools();
}
```

### Example 2: Binding to a Keyboard Shortcut
Use `openDevtools` in a keyboard event handler so pressing a shortcut key toggles the developer tools.

```cpp
void InputHandler::onKeyRelease(EventKeyboard::KeyCode keyCode) {
    if (keyCode == EventKeyboard::KeyCode::KEY_F12) {
        openDevtools();
    }
}
```

## Notes
- This function is thread-safe only when invoked from the main/UI thread because the underlying `ToggleDevToolsEvent` interacts with UI components.
- The implementation previously used a hacky call to `MenuLayer::onMoreGames`, but now relies on the formal `ToggleDevToolsEvent`.
- Calling `openDevtools` repeatedly will alternate between opening and closing the dev tools, as the event simply toggles the current state.
- No arguments are ever required or forwarded; it’s a stateless trigger for the dev-tools event system.

# openGraphicSettings

# `openGraphicSettings`

Opens the game’s graphical/video settings panel (if supported) to allow users to tweak resolution, effects, and other rendering options. On platforms where graphical settings are not available or not supported, this call will safely no-op.

> **Defined in**: `VideoOptionsLayer` CGUI module (via `openGraphicSettings()` helper)  
> **Available**: All platforms **except** macOS (guarded by `GEODE_IS_MACOS`)

---

## Overview

The `openGraphicSettings` function instantiates (if not already created) the video/graphics settings layer and displays it to the user. It is typically used when the player or the application needs to present rendering options (resolution, texture quality, shaders, etc.).

---

## Declaration

```cpp
static void openGraphicSettings();
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | No parameters |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- If the underlying `VideoOptionsLayer::create()` call fails (returns `nullptr`), the function will simply do nothing.
- On macOS (when `GEODE_IS_MACOS` is defined), the entire body is excluded at compile time, so calling this function has no effect.

---

## Examples

### Example 1: Simple Button Callback

Hook up `openGraphicSettings()` to a GUI button so players can open the graphics menu at any time.

```cpp
auto* settingsButton = CCMenuItemSpriteExtra::create(
    /* normalSprite */ CCSprite::createWithSpriteFrameName("gear_icon.png"),
    /* selectedSprite */ CCSprite::createWithSpriteFrameName("gear_icon_pressed.png"),
    []() {
        // When button is clicked, show the graphic settings
        openGraphicSettings();
    }
);

auto* menu = CCMenu::createWithItem(settingsButton);
menu->setPosition({ 50, 50 });
this->addChild(menu);
```

### Example 2: Console Command Integration

Allow advanced users or developers to type a console command (in a debug console) to bring up the graphics options.

```cpp
void registerDebugCommands() {
    DebugConsole::get()->registerCommand("gfx", [](const std::vector<std::string>& args) {
        // No args needed; simply open the settings layer
        openGraphicSettings();
        return "Graphics settings opened.";
    });
}
```

---

## Notes

- **Platform Guard**:  
  The function body is wrapped in `#ifndef GEODE_IS_MACOS`. On macOS builds, graphical settings are either not available or managed differently. Calls on macOS become no-ops.

- **Layer Creation**:  
  `VideoOptionsLayer::create()` returns a pointer to a newly instantiated settings layer (or `nullptr` on failure). If successful, `options->show()` animates the settings menu into view.  

- **Threading**:  
  This function must be called from the main/UI thread. Calling it from a background thread may cause undefined behavior in the UI framework.

- **Idempotency**:  
  Repeated calls will create multiple instances if `VideoOptionsLayer::create()` always returns a fresh object. If you want to reuse the same layer instance, consider caching it outside this helper.  

---

*End of documentation*

# openSaveFolder

# `openSaveFolder`

```cpp
static void openSaveFolder();
```

---

## Overview

The `openSaveFolder` function locates the current mod’s save directory and opens it in the user’s file explorer (e.g. Windows Explorer, macOS Finder or Linux file manager). This is a convenient utility for quickly accessing saved data, configuration files, or custom assets created and used by your mod.

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns

| Return Type | Description                |
|:-----------:|:---------------------------|
| `void`      | This function does not return a value. It simply attempts to open the folder. |

---

## Exceptions / Errors

- **Null Pointer Dereference**  
  If `geode::Mod::get()` returns a null pointer (e.g. called before any mod is initialized), invoking `getSaveDir()` will result in undefined behavior.
- **Filesystem Errors**  
  If the save directory path cannot be resolved or does not exist, or if there are insufficient permissions to open it, `geode::utils::file::openFolder(path)` may throw a `std::runtime_error` (or a platform‐specific exception).  
- **Platform Limitations**  
  On some headless or restricted environments (servers without a GUI, sandboxed applications), opening a file manager may simply fail silently.

**Recommendation:** Wrap calls in a try/catch block if you need to handle failures gracefully.

---

## Examples

### Example 1: Open the save folder on mod initialization

```cpp
#include <Geode/Geode.hpp>

class MyMod : public geode::Mod {
public:
    void onInitialize() override {
        // As soon as the mod is initialized, open its save directory
        try {
            openSaveFolder();
        } catch (const std::exception& e) {
            geode::log::error("Failed to open save folder: {}", e.what());
        }
    }
};

// Required registration macro
GEODE_REGISTER_MOD(MyMod);
```

### Example 2: Attach to a UI button in a custom menu

```cpp
#include <Geode/Geode.hpp>
#include <3rdParty/ogg/CCMenuItemLabel.h>
#include <cocos2d.h>

void addOpenSaveFolderButton(cocos2d::CCMenu* menu) {
    using namespace cocos2d;
    using namespace geode;

    // Create a label and wrap it in a menu item
    auto label = CCLabelTTF::create("Open Save Folder", "Arial", 24);
    auto button = CCMenuItemLabel::create(label, [](CCObject*) {
        try {
            openSaveFolder();
        } catch (const std::exception& e) {
            log::error("Could not open save folder: {}", e.what());
        }
    });

    // Position and add to the menu
    button->setPosition({ 0, -50 });
    menu->addChild(button);
}
```

---

## Notes

- **Implementation Details**  
  Internally, `openSaveFolder` does two simple things:
  1. Retrieves the save directory for the current mod via `geode::Mod::get()->getSaveDir()`.  
  2. Passes that path to `geode::utils::file::openFolder(...)`, which delegates to the host OS’s default mechanism for opening folders.
- **Cross‑Platform Behavior**  
  - **Windows**: Uses `ShellExecuteW` or similar under the hood.  
  - **macOS**: Invokes `open` via a system call.  
  - **Linux**: Tries common file managers (`xdg-open`, `gnome-open`, etc.).
- **Threading**  
  It is recommended to call this function on the main thread (or a thread that has access to the OS event loop), especially on platforms where GUI calls must originate from the main application thread.
- **Permissions**  
  Ensure your mod has permission to read the save directory. If your mod runs in a sandboxed or restricted environment, you may need to request or grant file‐system permissions in advance. 

---

*End of `openSaveFolder` documentation.*

# openSettings

```markdown
# `openSettings`

## Overview
`openSettings` is a helper function that safely creates and displays the options/settings layer within the current scene. It ensures the options layer is instantiated, attached to the scene with the highest z-order so it appears above other content, and triggers its initial display behavior.

## Parameters
This function takes no parameters.

## Returns
`void`  
Does not return a value.

## Exceptions / Errors
- If the current scene cannot be retrieved via `utils::get<cocos2d::CCScene>()`, the function returns early and no options layer is shown.
- If `OptionsLayer::create()` fails (returns `nullptr`), the function exits without modifying the scene.

## Examples

### Example 1: Opening Settings on Button Press
```cpp
void onSettingsButtonPressed() {
    // Trigger display of the options/settings overlay.
    openSettings();
}
```

### Example 2: Showing Settings from Gameplay Layer
```cpp
class GameplayLayer : public cocos2d::CCLayer {
public:
    void pauseGameAndOpenSettings() {
        this->pauseSchedulerAndActions();
        openSettings();
    }
};
```

## Notes
- The function relies on `OptionsLayer::create()` to instantiate the options UI; ensure that the options layer class is registered/available.
- It retrieves the current scene via `utils::get<cocos2d::CCScene>()`; this utility must return a valid scene pointer for the function to proceed.
- The options layer is added at `zOrder + 1`, placing it above all existing children of the scene.
- `showLayer(false)` is called to initialize or reveal the layer; this behavior assumes the options layer implements that method.
- Because `openSettings` is static, it can be invoked without an instance, making it suitable for utility or global usage contexts.
```

# placeCheckpoint

```markdown
# `placeCheckpoint`

---

## Overview

`placeCheckpoint` is a utility function designed for in‑game modding of **Geometry Dash** (or similar PlayLayer‑based games). When called, it attempts to place a practice‑mode checkpoint at the player’s current position. Internally, it:

1. Retrieves the active `PlayLayer` instance.
2. Verifies that the game is running in practice mode.
3. Invokes `markCheckpoint()` on the `PlayLayer`, thereby stamping a checkpoint at the player’s current location.

This allows modders to programmatically add practice checkpoints (equivalent to the “Set Checkpoint” button in the in‑game practice menu) without the player having to manually click.

---

## Declaration

```cpp
static void placeCheckpoint();
```

---

## Parameters

This function takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | –           |

---

## Returns

| Return Type | Description                            |
|-------------|----------------------------------------|
| `void`      | This function does not return a value. |

---

## Exceptions / Errors

This function is designed to be **no‑throw**. It silently does nothing if:

- There is **no active** `PlayLayer` instance.
- The active `PlayLayer` is **not** in practice mode (`m_isPracticeMode` is `false`).

Under normal circumstances, no exceptions or crashes should occur. However, if `utils::get<PlayLayer>()` is hooked incorrectly or the internal game memory layout changes, undefined behavior **could** result.

---

## Examples

### Example 1: Simple checkpoint placement

Call `placeCheckpoint` whenever you want to drop a practice checkpoint programmatically:

```cpp
// Somewhere in your mod’s update loop or input handler:
MyMod::placeCheckpoint();
```

### Example 2: Binding checkpoint to a key press

Here’s an example of binding the checkpoint action to the **C** key in an input handler:

```cpp
bool MyMod::onKeyDown(cocos2d::EventKeyboard::KeyCode keyCode) {
    // If the player presses 'C', place a practice checkpoint
    if (keyCode == cocos2d::EventKeyboard::KeyCode::KEY_C) {
        placeCheckpoint();
        return true; // we handled the key
    }
    return false;   // pass other keys through
}
```

---

## Notes

- **Practice mode only**: The checkpoint will only be placed if `m_isPracticeMode` is `true`. In normal mode, calling this function has no effect.
- **No duplicate checks**: `markCheckpoint()` is invoked unconditionally when in practice mode. If a checkpoint already exists at the spot, the existing one may be overwritten or ignored depending on the game’s internal logic.
- **Hooking strategy**: This helper uses `utils::get<PlayLayer>()` to access the `PlayLayer` singleton. Ensure your `utils::get<PlayLayer>()` implementation remains up to date with the game’s memory layout after updates.
- **Thread safety**: Should only be called on the game’s main thread (where rendering and input are processed). Calling from other threads may produce undefined behavior.
- **Mod compatibility**: Since this relies on internal game structures, it may break with future game updates. Always test after new versions of the game or engine changes.

---

*End of Documentation for `placeCheckpoint`*  
```

---

**Changelog**  
- *v1.0*: Initial documentation.  
```

# recountSecretCoins

# `getSecretCoinsRange`

---

## Overview

`getSecretCoinsRange` is a utility function that computes the total number of **secret coins** a player has collected across a contiguous range of main levels. It iterates through each level in the specified half‑open interval `[min, max)`, verifies completion, and tallies any collected secret coins (up to three per level).

---

## Function Signature

```cpp
static int getSecretCoinsRange(int min, int max);
```

---

## Parameters

| Parameter | Type  | Description                                                                                   |
|:---------:|:-----:|:----------------------------------------------------------------------------------------------|
| `min`     | `int` | **Inclusive** starting index of the main level range (0‑based).                               |
| `max`     | `int` | **Exclusive** ending index of the main level range. Iteration stops when `i == max`.          |

---

## Returns

**Type:** `int`  
**Description:** The total count of secret coins collected in all completed main levels from `min` up to (but not including) `max`.  
- Returns `0` if no levels in the specified range are completed or if no secret coins have been collected.  
- If `min >= max`, the function returns `0` (the loop does not execute).

---

## Exceptions / Errors

This function does **not** perform explicit parameter validation. Potential error conditions include:

| Condition                                                                                      | Potential Exception / Behavior                                                  |
|:-----------------------------------------------------------------------------------------------|:---------------------------------------------------------------------------------|
| `min < 0`, `max < 0`, or indices out of valid level bounds                                    | `glm->getMainLevel(i, true)` may throw (e.g., `std::out_of_range`) or assert.    |
| `utils::get<GameLevelManager>()` or `utils::get<GameStatsManager>()` fails                     | May throw a `std::runtime_error` or custom “not‑initialized” exception.          |
| `glm->getMainLevel(i, true)` returns `nullptr`                                                 | Dereferencing the returned level leads to undefined behavior (crash).             |
| Any internal call to `gsm->hasCompletedMainLevel` / `gsm->hasSecretCoin` throws                 | Exceptions propagate up (depending on `GameStatsManager` implementation).         |

> **Recommendation:** Validate `min`/`max` bounds and ensure game‑manager singletons are initialized before calling this function.

---

## Examples

### Example 1: Counting Secret Coins in Levels 0–3

```cpp
#include <iostream>

// Count secret coins collected in main levels [0, 4)
int coins0to3 = getSecretCoinsRange(0, 4);
std::cout << "Total secret coins in levels 0 to 3: " << coins0to3 << std::endl;
```

### Example 2: Getting Coins from a Single Level (Level 10)

```cpp
#include <cassert>

// Single level → range [10, 11)
int coinsLevel10 = getSecretCoinsRange(10, 11);
std::cout << "Secret coins collected in level 10: " << coinsLevel10 << std::endl;

// Sanity check: when min == max, no levels are checked → returns 0
assert(getSecretCoinsRange(5, 5) == 0);
```

### Example 3: Defensive Parameter Validation (Recommended)

```cpp
int safeGetCoins(int a, int b) {
    // Ensure valid indices and non-empty range
    if (a < 0 || b < 0 || a >= gameLevelManager->getTotalMainLevels() || a >= b) {
        return 0;
    }
    return getSecretCoinsRange(a, b);
}

// Usage
int collected = safeGetCoins(3, 8);
std::cout << "Collected coins in levels 3–7: " << collected << std::endl;
```

---

## Notes & Considerations

- **Range Semantics (Half‑Open Interval):**  
  Levels processed are `min, min+1, …, max−1`.  
- **Three Secret Coins Per Level:**  
  Each main level is assumed to have exactly three secret coins, typically retrieved by:
  ```cpp
  level->getCoinKey(1);
  level->getCoinKey(2);
  level->getCoinKey(3);
  ```
- **Completion Check:**  
  Only levels for which `gsm->hasCompletedMainLevel(i)` returns `true` contribute to the total; incomplete levels are ignored.
- **Manager Caching:**  
  `GameLevelManager` and `GameStatsManager` are fetched once before looping for performance.
- **Thread Safety:**  
  If your engine requires manager calls to run on the main thread, ensure this function is invoked in the correct execution context.
- **Error Handling:**  
  Since there is no built‑in bounds checking, callers must guarantee valid level indices to avoid exceptions or undefined behavior.

# removeCheckpoint

```markdown
# `removeCheckpoint`

---

## Overview

`removeCheckpoint` is a utility method designed to clear the current practice‐mode checkpoint for the active gameplay layer. Internally, it checks for a valid `PlayLayer` instance and only invokes the layer’s checkpoint removal routine if the game is in practice mode. If no `PlayLayer` exists or if the game is not in practice mode, this function silently does nothing.

---

## Signature

```cpp
static void removeCheckpoint();
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Return Value

| Return Type | Description                                   |
|-------------|-----------------------------------------------|
| `void`      | No value is returned.                         |

---

## Errors / Exceptions

This function does **not** throw exceptions.  
It performs its checks safely:

1. If `utils::get<PlayLayer>()` returns `nullptr`, the function exits immediately.
2. If the game is not in practice mode (`m_isPracticeMode == false`), it also exits without side effects.

---

## Examples

### Example 1 – Basic Key‐Press Handler

Remove the current checkpoint when the player presses a dedicated “Remove Checkpoint” hotkey (e.g., the `R` key).

```cpp
#include "Utils.hpp"
#include "PlayLayer.hpp"

// Somewhere in your input‐handling code:
void onKeyPress(EventKeyPressed* event) {
    // Suppose KeyCode::KEY_R is bound to “remove checkpoint”
    if (event->key == KeyCode::KEY_R) {
        // Attempt to remove the checkpoint if in practice mode
        removeCheckpoint();
    }
}
```

### Example 2 – Cleanup at End of Practice Session

Automatically clear any lingering practice checkpoint when a practice session ends.

```cpp
#include "Utils.hpp"
#include "PlayLayer.hpp"

// This might be called when the user exits practice mode:
void onPracticeModeExit() {
    // Ensure no stale checkpoint remains
    removeCheckpoint();
}
```

---

## Notes

- **Practice‐mode only**  
  `removeCheckpoint` delegates to `PlayLayer::removeCheckpoint(bool)` with a `false` flag. The call is gated behind `m_isPracticeMode` to avoid altering normal gameplay state.

- **Safe null checks**  
  The function uses `utils::get<PlayLayer>()` to retrieve the active layer instance. If no instance is found (e.g., no level is loaded), the function does nothing and returns immediately.

- **No side effects outside practice**  
  Calling `removeCheckpoint` in a non‐practice run has no effect and will not throw or log errors.

- **Integration**  
  This static utility can be invoked from anywhere in your codebase once you have included the proper headers for `Utils.hpp` (or your project’s equivalent) and `PlayLayer.hpp`.

---

*End of documentation.*
```

# resetBGVolume

# `resetBGVolume`

```cpp
static void resetBGVolume();
```

---

## Overview

`resetBGVolume` is a utility method that restores the background‐music volume to its default maximum level (100%). If the background volume was previously muted or set to zero, it will also automatically kick off the menu music by invoking `GameManager::playMenuMusic()`. This ensures that whenever the background music is “reset,” users will hear the appropriate menu track if the volume had been silent.

---

## Parameters

This function does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns

| Type | Description               |
|:----:|:-------------------------:|
| `void` | Does not return a value. |

---

## Exceptions / Errors

`resetBGVolume` itself does not throw C++ exceptions, but there are a few error/edge‐case considerations:

- **Uninitialized FMOD Engine**  
  If `FMODAudioEngine::sharedEngine()` has not been initialized or returns `nullptr`, calling `setBackgroundMusicVolume` or `getBackgroundMusicVolume` may lead to undefined behavior or crashes.

- **Missing GameManager**  
  If no `GameManager` instance exists (`GameManager::sharedState()` returns `nullptr`), the function will simply skip playing menu music when the volume was previously zero. No exception is thrown in this case.

---

## Detailed Behavior

```cpp
static void resetBGVolume() {
    // 1. Obtain the singleton FMOD audio engine.
    auto fmod = FMODAudioEngine::sharedEngine();

    // 2. Immediately set volume to full (1.0f).
    fmod->setBackgroundMusicVolume(1.F);

    // 3. Query the current volume after setting.
    auto backgroundVolume = fmod->getBackgroundMusicVolume();

    // 4. Re‑apply full volume to ensure it is fully enforced.
    fmod->setBackgroundMusicVolume(1.F);

    // 5. If the volume was previously silent (<= 0.0f), play the menu music.
    if (backgroundVolume <= 0.0) {
        if (auto GM = GameManager::sharedState()) {
            GM->playMenuMusic();
        }
    }
}
```

---

## Usage Examples

### Example 1: Resetting Volume When Entering Main Menu

```cpp
void MainMenuScene::onEnter() {
    // Ensure background music is audible,
    // and if it was muted, start the menu music.
    resetBGVolume();
}
```

### Example 2: Restoring Audio After Settings Change

```cpp
void AudioSettings::onVolumeRestored() {
    // After the user re‑enables or resets audio settings,
    // restore the BG music volume and
    // play menu music if it was previously muted.
    resetBGVolume();
}
```

---

## Notes

- **Double `setBackgroundMusicVolume(1.F)` Call**  
  The volume is set to 1.0f before and after reading it back. This pattern guards against potential FMOD‐internal caching or buffering issues, ensuring the engine truly settles at full volume.

- **Thread Safety**  
  This method assumes that the FMOD engine and `GameManager` are both accessed on the same thread or via thread‑safe singletons. If your application interacts with audio or game management on multiple threads, protect these calls with appropriate synchronization.

- **Platform Considerations**  
  Depending on your build (mobile, desktop, console), FMOD’s behavior on setting/getting volume may vary slightly. Always test on all target platforms to confirm consistency.

- **Silent‑Mute Detection**  
  The check `backgroundVolume <= 0.0` covers both hard mutes (0.0) and minor floating‐point underflows (very close to zero). Adjust the threshold if you want more granular silence detection.

---

**Author:** Your Name  
**Last Updated:** YYYY‑MM‑DD  
**Module:** Audio Management – FMOD Integration (C++)  
**Related:** `FMODAudioEngine`, `GameManager::playMenuMusic`

# resetSFXVolume

```markdown
# `resetSFXVolume`

---
## Overview

`resetSFXVolume` is a static utility function that restores all sound‐effects (SFX) playback volume to its default (full) level. Internally, it delegates to the singleton FMOD audio engine and calls `setEffectsVolume(1.0f)`, ensuring that any previously adjusted SFX volume (e.g., muted or lowered) returns to 100%.

---

## Declaration

```cpp
static void resetSFXVolume();
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|------------|------|-------------|
| — | — | This method has no parameters. |

---

## Return Value

| Return Type | Description |
|-------------|-------------|
| `void`      | This function does not return a value. |

---

## Exceptions / Error Handling

`resetSFXVolume` itself does not throw C++ exceptions. However, under the hood, the call to the FMODAudioEngine may fail if the audio subsystem is not initialized or if FMOD encounters a runtime error.  In such cases:

- **Error codes** from FMOD are typically logged or handled internally by `FMODAudioEngine`.
- It is recommended to ensure the audio engine has been initialized (via `FMODAudioEngine::sharedEngine()->initialize(...)`) before calling this function.

---

## Usage Examples

### Example 1: Resetting SFX Volume from a Settings Menu

```cpp
#include "AudioEngine/FMODAudioEngine.h"
#include "GameSettings.h"

void SettingsMenu::onClickResetSFX()
{
    // User clicks "Reset Sound Effects" in the settings menu:
    resetSFXVolume();

    // Update UI slider to reflect full volume (1.0f).
    GameSettings::getInstance().setSFXVolume(1.0f);
    sfxVolumeSlider->setValue(1.0f);
    
    // Optional: Provide user feedback
    UIToast::show("Sound effects volume reset to 100%.");
}
```

### Example 2: Restoring Volume After a Cutscene

```cpp
#include "AudioEngine/FMODAudioEngine.h"

// Called when a cutscene ends. During the cutscene, SFX had been muted.
void CutsceneManager::onCutsceneEnd()
{
    // Restore the player's standard SFX volume level:
    resetSFXVolume();
    
    // Resume all gameplay audio and effects
    AudioBus::unmuteAllBuses();
}
```

---

## Notes

- **Singleton FMODAudioEngine**  
  The function relies on `FMODAudioEngine::sharedEngine()` to get the global audio-engine instance. Ensure you have already created and initialized this singleton before calling `resetSFXVolume()`.
  
- **Thread Safety**  
  FMOD operations are generally safe when invoked from the main thread or the audio thread. Avoid calling this from arbitrary worker threads unless your audio engine API explicitly supports it.

- **Default Volume Value**  
  The hardcoded `1.0f` value corresponds to 100% (full) volume. If you ever need a different default (e.g., `0.8f` for a “softer” default), update this method accordingly.

- **Related Methods**  
  ```cpp
  // Set SFX volume to an arbitrary value between 0.0f and 1.0f
  FMODAudioEngine::sharedEngine()->setEffectsVolume(float volume);
  
  // Mute all sound effects
  FMODAudioEngine::sharedEngine()->setEffectsVolume(0.0f);
  ```

---

*End of documentation for `resetSFXVolume`.*
```

# restartLevel

# `restartLevel`

## Overview

`restartLevel` is a static utility function designed to reset the current game level by invoking the `resetLevel()` method on the active `PlayLayer` instance. If no `PlayLayer` is currently available, the function exits silently without taking any action. This is commonly used to immediately restart gameplay, reinitializing level data, timers, and in‐game objects to their starting states.

---

## Syntax

```cpp
static void restartLevel();
```

---

## Parameters

This function takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                       |
|-------------|---------------------------------------------------|
| `void`      | This function does not return a value.            |

---

## Exceptions / Errors

`restartLevel` does **not** throw exceptions. If the `PlayLayer` cannot be retrieved (i.e., `utils::get<PlayLayer>()` returns `nullptr`), the function simply returns without side effects.

---

## Examples

### Example 1: Restarting the Level from a Menu Callback

```cpp
#include "GameMenuLayer.h"
#include "GameUtils.h"
#include "GamePlayLayer.h"

void GameMenuLayer::onRestartButtonPressed() {
    // User tapped the "Restart" button in the pause menu.
    restartLevel();
}
```

### Example 2: Automatically Restarting After Player Death

```cpp
#include "GamePlayLayer.h"
#include "utils/GameUtils.h"

void PlayLayer::onPlayerDeath() {
    // Show game over screen, then automatically restart after 2 seconds
    showGameOverPopup();
    scheduleOnce([](float){
        restartLevel();
    }, 2.0f, "auto_restart_key");
}
```

---

## Notes

- **Retrieval of `PlayLayer`:**  
  The function relies on `utils::get<PlayLayer>()` returning a valid pointer to the active gameplay layer. Ensure that your application’s layer management system registers `PlayLayer` instances with `utils::get<T>()`.

- **Silent Failure:**  
  If no `PlayLayer` is found (e.g., the game is not currently in a playing state), `restartLevel()` does nothing. Use this behavior to your advantage or guard calls appropriately if silent failures are undesirable.

- **Threading Considerations:**  
  This function should be called on the main (game) thread. Calling it from a background thread may lead to race conditions or undefined behavior, depending on how your engine dispatches layer updates.

- **Static Convenience:**  
  Being a static function, `restartLevel()` can be invoked from anywhere in the codebase without creating an instance of a manager class. It’s a lightweight, global shortcut for level resets.

---

*End of documentation.*

# showLevelPassword

## `showLevelPassword`

### Overview
`showLevelPassword` is a utility function used within the Geometry Dash client to display the password of the currently open level through UI popups. It inspects the current scene to determine the active level via either the `PlayLayer` or `LevelInfoLayer`, validates the password (excluding trivial values such as `0` or `1`), formats it for display, and shows the result through a localized popup message. The function safeguards against missing context by gracefully handling null scenes or absent level references.

### Parameters
This method does not accept any parameters.

### Returns
- **Type:** `void`
- **Description:** The function does not return a value. Its sole effect is to present an appropriate popup message (success or error) to the user.

### Exceptions / Errors
While the function does not throw exceptions, it handles several failure states internally:
- **Null Scene:** If the current `CCScene` cannot be retrieved, the function exits early without showing any popup.
- **Missing Level Reference:** When no level is found in either `PlayLayer` or `LevelInfoLayer`, an error popup is displayed with a localized message from `shortcuts.uncomplete-level.error`.
- **Invalid Password:** If the level password is `0` or `1`, another error popup is displayed stating that the password cannot be shown. These values correspond to an uninitialized or placeholder password that should not be revealed.
  
### Examples

#### Example 1: Displaying a Level Password while Editing
```cpp
// Assume the user has a level open in PlayLayer and triggers a custom shortcut.
MyCustomShortcut::onInvoke() {
    // This will show the level password if available.
    showLevelPassword();
}
```
If the level has a valid password (e.g., `512345`), the function removes the leading digit and displays the cleaned password `12345`.

#### Example 2: Triggering from Level Info Layer
```cpp
// Within a UI button callback in the LevelInfoLayer (e.g., when reviewing level details).
void LevelInfoLayer::onShortcutShowPassword(CCObject* sender) {
    // The function internally locates this layer and fetches the level, then shows the password.
    showLevelPassword();
}
```
If the scene contains a `LevelInfoLayer`, the password display works without needing an explicit reference to that layer.

### Notes
- The function relies on utility helpers (e.g., `utils::get<T>`) to retrieve the current `CCScene`, `PlayLayer`, and `LevelInfoLayer`. These may return `nullptr` in some contexts, so the function checks and guards against that.
- Level passwords in Geometry Dash are stored as integers, but the displayed string omits the leading digit (typically a constant prefix) using `parsedPass.erase(0, 1)`.
- Successful password display is shown via `Popup::create`, using localized strings for both the message and the title (`common.info` for success, `common.error` for failures).
- The function covers common failure scenarios by showing appropriate error popups instead of crashing or doing nothing silently, which improves usability when invoked from shortcuts or hotkeys.

# togglePracticeMode

# `togglePracticeMode`

Toggles the practice mode flag on the active `PlayLayer` instance. If a `PlayLayer` is currently in use, this function flips its internal `m_isPracticeMode` state by calling `PlayLayer::togglePracticeMode(bool)`. If no `PlayLayer` is available, the call is a no-op.

---

## Overview

- **Purpose**: Provide a simple, static helper to switch between normal and practice modes for the current game/level layer.
- **Behavior**:  
  1. Attempts to retrieve the active `PlayLayer` via `utils::get<PlayLayer>()`.  
  2. If successful, inverts the `m_isPracticeMode` boolean on that layer.  
  3. Invokes `PlayLayer::togglePracticeMode(bool)` with the new mode flag.  
  4. If no `PlayLayer` is found, does nothing.

---

## Declaration

```cpp
static void togglePracticeMode();
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|:----:|-------------|
| —         | —    | No arguments are required. |

---

## Returns

| Return Type | Description |
|:-----------:|-------------|
| `void`      | This function does not return a value. |

---

## Exceptions / Errors

This function does **not** throw exceptions.  
- If `utils::get<PlayLayer>()` returns `nullptr`, the function simply returns without performing any action.
- There is no error logging or feedback in this case; it is a silent no-op.

---

## Usage Examples

### Example 1: Simple Toggle
Toggle practice mode when a specific hotkey is pressed (e.g., the “P” key).

```cpp
void onKeyPress(EventKeyboard::KeyCode keycode) {
    if (keycode == EventKeyboard::KeyCode::KEY_P) {
        // Flip between practice and normal mode
        togglePracticeMode();
    }
}
```

### Example 2: Bind to UI Button
Attach practice-mode toggling to a UI button’s callback.

```cpp
auto practiceButton = ui::Button::create("practice_normal.png", "practice_pressed.png");
practiceButton->addClickEventListener([](Ref*) {
    // When the button is clicked, toggle practice mode
    togglePracticeMode();
});
playLayer->addChild(practiceButton);
```

---

## Notes

- **Dependency**: Relies on `utils::get<PlayLayer>()` to locate the active game layer. Ensure that the layer is loaded and registered with `utils` before calling this function.
- **Internal State**:  
  - `m_isPracticeMode` is a private member of `PlayLayer` that tracks whether practice mode is active.  
  - `PlayLayer::togglePracticeMode(bool)` handles the actual enabling/disabling of practice-mode-specific features (e.g., checkpoints, death bypass).
- **Threading**: This method is intended to be called from the main (game) thread. Invoking it from background threads may lead to undefined behavior.
- **No Double-Flip**: Because it flips based on the current state (`!pl->m_isPracticeMode`), consecutive calls will alternate between entering and exiting practice mode.
- **No-op Safety**: Calling this function when no level is active (or before `PlayLayer` is initialized) is safe—there will be no crash or side effects. The function simply exits early if no layer is found.

---

*End of Documentation*

# uncompleteLevel

```markdown
# `uncompleteLevel`

## Overview
The `uncompleteLevel` function provides a quick “reset progress” utility for **saved (custom)** levels in the game. When invoked, it:

1. Locates the currently loaded level (from either the `PlayLayer` or the `LevelInfoLayer`).
2. Verifies that the level exists and is of type `GJLevelType::Saved`.
3. Displays a confirmation popup to the user.
4. If confirmed:
   - Removes the level from the player’s completed‑levels registry (including stars, demons, and coins).
   - Adjusts global statistics (completed levels count, star/moon count, demon count, coin count).
   - Clears all in‑memory progress fields on the `GJGameLevel` instance.
   - Persists the reset state by saving the level via the `GameLevelManager`.

This is especially useful for developers, testers, or power users who wish to “uncomplete” a custom level and wipe its recorded progress/statistics.

---

## Function Signature
```cpp
static void uncompleteLevel();
```

---

## Parameters

This function takes **no** parameters.

---

## Returns

| Type | Description                          |
|:----:|--------------------------------------|
| void | No return value; feedback is via UI. |

---

## Exceptions / Errors

- **Early exit (no popup)**  
  - If there is no active `cocos2d::CCScene`.  
  - If neither `PlayLayer` nor `LevelInfoLayer` yields a valid `GJGameLevel*`.  

- **Error popup**  
  If the located level pointer is `nullptr` or the level’s type is not `GJLevelType::Saved`, an error popup is displayed (title: `common.error`, message: `shortcuts.uncomplete-level.error`) and the function returns.

- **No thrown C++ exceptions**  
  The function handles all invalid‑state cases internally via early returns or popups. It does not propagate exceptions.

---

## Examples

### Example 1: Keyboard Shortcut for Test Builds
Bind `uncompleteLevel()` to a key combination so testers can quickly reset a custom level during gameplay.
```cpp
// Inside your input handler (pseudo‐code):
if (isKeyPressed(KEY_U) && isCtrlDown()) {
    Shortcuts::uncompleteLevel();
}
```

### Example 2: Developer Menu Item
Add a menu entry in a debug or developer overlay to trigger the reset dialog.
```cpp
auto debugMenu = Menu::create();
debugMenu->addChild(
    MenuItemFont::create("Reset Level Progress", []() {
        Shortcuts::uncompleteLevel();
    })
);
this->addChild(debugMenu);
```

---

## Notes & Implementation Details

1. **Level Detection**  
   - Checks `utils::get<PlayLayer>()->m_level` first.  
   - Falls back to `scene->getChildByType<LevelInfoLayer>(0)->m_level`.

2. **Type Guard**  
   Only levels of type `GJLevelType::Saved` are eligible. Main/Online/Daily/Gauntlet levels are ignored.

3. **Statistic Adjustments**  
   - **Completed Levels**: decrements stat `"4"`.  
   - **Stars/Moons**: decrements stat `"6"` (stars) or `"28"` (moons) based on `level->isPlatformer()`.  
   - **Demons**: decrements stat `"5"` if the level was demon‑rated.  
   - **Coins**: decrements stat `"12"` for each verified user coin.  
   - Removes corresponding keys from `GameStatsManager::m_completedLevels`, `m_verifiedUserCoins`, and `m_pendingUserCoins`.

4. **Key Generation**  
   Uses the helper `getLevelKey(...)` to compute the completion key. See the `getLevelKey` documentation for prefix logic.

5. **Progress Fields Reset**  
   Clears on the `GJGameLevel` instance:  
   `m_practicePercent`, `m_normalPercent`, `m_newNormalPercent2`,  
   `m_orbCompletion`, `m_54`, `m_platformerSeed`,  
   `m_bestPoints`, `m_bestTime`.

6. **Persistence**  
   Calls `GameLevelManager::saveLevel(level)` to write the cleared state to disk.

7. **User Confirmation Popup**  
   - **Title:** `shortcuts.uncomplete-level.title`  
   - **Message:** `shortcuts.uncomplete-level.msg` (formatted with the level’s name)  
   - **Buttons:** `common.yes` / `common.no`

---

*End of `uncompleteLevel` documentation.*
```