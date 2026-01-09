# formatTime

```markdown
# `formatTime`

## Overview
`formatTime` converts a floating-point duration (in seconds) into a human-readable string. It splits the duration into hours, minutes, seconds, and milliseconds and formats the output according to whether milliseconds should be displayed. This helper is useful for logging, diagnostics, or UI displays where you need consistent time representations.

## Parameters
| Name       | Type     | Description |
|------------|----------|-------------|
| `time`     | `double` | Duration in seconds. The function truncates fractional seconds when calculating hours, minutes, and seconds, but retains fractional precision for milliseconds when requested. |
| `showMillis` | `bool`   | When `true`, the formatted string always includes milliseconds (`.###`). When `false`, the output contains only whole seconds (with hours/minutes as needed). |

## Returns
- **Type:** `std::string`
- **Description:** A formatted representation of the duration. Depending on the magnitude of `time` and `showMillis`, the output takes one of the following forms:
  - With milliseconds: `H:MM:SS.mmm`, `M:SS.mmm`, or `S.mmm`
  - Without milliseconds: `H:MM:SS`, `M:SS`, or `S`

## Exceptions / Errors
- This function does not throw exceptions and does not perform bounds checking. It assumes `time` is non-negative. Negative inputs will produce negative-looking output, which should be handled by the caller if needed.

## Examples

```cpp
#include <iostream>

int main() {
    std::cout << formatTime(3661.789, true);  // "1:01:01.789"
    std::cout << formatTime(59.123, true);    // "59.123"
}
```

```cpp
#include <iostream>

int main() {
    std::cout << formatTime(125.0, false);    // "2:05"
    std::cout << formatTime(45.0, false);     // "45"
}
```

## Notes
- The function uses integer division and modulus to break `time` into hours (`time / 3600`), minutes (`time / 60 % 60`), and seconds (`static_cast<int>(time) % 60`). Milliseconds are calculated by multiplying the original double by `1000` and taking the remainder modulo `1000`, which preserves millisecond precision derived from the fractional part.
- Formatting relies on the `fmt` library, so the calling code must include and link against `fmt`.
- For durations less than one second, the non-millisecond branch will still show `0` seconds whereas the millisecond branch makes the fractional component explicit.
- If you need to handle negative times or durations longer than typical hours, consider sanitizing the input before calling this helper.
```

# gameModeName

# `gameModeName`

Retrieves the human‑readable name of a given `PlayerMode` enumeration value.

---

## Overview

The `gameModeName` function maps a `PlayerMode` enum value to its corresponding string representation. It provides a fast, zero‑allocation way to convert game mode identifiers into user‑friendly names for logging, UI display, debugging, or any context where a textual description is required.

---

## Function Signature

```cpp
#include <string_view>

enum class PlayerMode {
    Cube,
    Ship,
    Ball,
    UFO,
    Wave,
    Robot,
    Spider,
    Swing
};

std::string_view gameModeName(PlayerMode mode);
```

---

## Parameters

| Name | Type               | Description                                          |
| ---- | ------------------ | ---------------------------------------------------- |
| mode | `PlayerMode`       | The game mode enumeration value to convert to text.  |

---

## Returns

| Type                    | Description                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| `std::string_view`      | A view into a static string literal representing the name of the passed `PlayerMode`. If the mode is unrecognized, returns `"Unknown"`. |

---

## Exceptions / Errors

This function is **no‑throw** and does **not** throw any exceptions:

```cpp
noexcept // Guaranteed not to throw
```

- There are no runtime errors or exceptions thrown by this function.
- If an undefined or future `PlayerMode` value (not covered in the `switch`) is passed, the function simply returns `"Unknown"`.

---

## Notes

- **C++ Standard**: Requires C++17 or later (`std::string_view`).
- **Performance**: Constant-time lookup (`O(1)`), no heap allocations.
- **Lifetime**: The returned `std::string_view` refers to a static string literal; it is safe to use throughout the program’s lifetime.
- **Extensibility**: Whenever `PlayerMode` is extended with new values, update the `switch` statement to return the desired string; otherwise the new values will fall back to `"Unknown"`.
- **Safety**: No dynamic memory or pointers are involved beyond the static literals; this function is thread-safe.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include <string_view>

// Assume gameModeName and PlayerMode are defined as above

int main() {
    PlayerMode mode = PlayerMode::UFO;
    std::string_view name = gameModeName(mode);

    std::cout << "Current mode: " << name << '\n';  
    // Output: Current mode: UFO

    return 0;
}
```

### Example 2: Iterating Through All Modes

```cpp
#include <iostream>
#include <array>

// Assume gameModeName and PlayerMode are defined as above

int main() {
    constexpr std::array<PlayerMode, 8> allModes = {
        PlayerMode::Cube, PlayerMode::Ship, PlayerMode::Ball, PlayerMode::UFO,
        PlayerMode::Wave, PlayerMode::Robot, PlayerMode::Spider, PlayerMode::Swing
    };

    for (auto mode : allModes) {
        std::cout << "Mode ID [" << static_cast<int>(mode) << "] = "
                  << gameModeName(mode) << '\n';
    }

    // Example output:
    // Mode ID [0] = Cube
    // Mode ID [1] = Ship
    // ...
    // Mode ID [7] = Swing

    return 0;
}
```

### Example 3: Handling an Unrecognized Value

```cpp
#include <iostream>

// A hypothetical invalid enum value cast
PlayerMode invalidMode = static_cast<PlayerMode>(999);

int main() {
    std::cout << gameModeName(invalidMode) << '\n';  // Prints "Unknown"
    return 0;
}
```

---

*Document generated on* YYYY‑MM‑DD.

# getActualProgress

```markdown
# `getActualProgress`

## Overview
`getActualProgress` calculates the current completion percentage of a level in a Geometry Dash-style game based on either elapsed timestamp or player position. It selects the most reliable progression metric available—preferring the level’s runtime if known and falling back to the player’s X position when duration information is missing. The resulting percentage is clamped between 0% and 100% to ensure sensible bounds.

## Parameters
- `GJBaseGameLayer* game`  
  Pointer to the active game layer, which contains references to the current level, player state, level length, and timing information needed to compute progress.

## Returns
- `float`  
  The computed completion percentage of the current level, guaranteed to lie between `0.0f` and `100.0f`.

## Exceptions/Errors
- None.  
  The function relies on existing members of the `game` object and assumes they are valid; invalid pointers would be undefined behavior but are not handled specifically within this function.

## Examples
### Example 1: Displaying progress in a HUD widget
```cpp
float progress = getActualProgress(currentGameLayer);
hud->setProgressBarValue(progress);
```
Here, the HUD progress bar is updated with the real-time percentage returned by `getActualProgress`.

### Example 2: Triggering an event at 100% completion
```cpp
if (getActualProgress(gameLayer) >= 100.0f) {
    onLevelComplete();
}
```
This example demonstrates using the returned progress percentage to determine when to fire level-completion logic.

## Notes
- When the level’s total timestamp (`m_level->m_timestamp`) is greater than zero, the function determines progress as the proportion of elapsed level time to the total expected duration.
- If the timestamp is zero or unavailable, the function falls back to using the player’s X position relative to the level length (`m_player1->getPositionX() / m_levelLength`) to estimate progress.
- The final result is clamped between `0.0f` and `100.0f` using `std::clamp` to avoid out-of-range values due to rounding or inconsistent data.
- The calculation assumes `m_levelLength` is non-zero; if it is zero, there would be a division-by-zero risk, so callers should ensure level length validity beforehand.
```

# getBaseSize

```markdown
# `getBaseSize`

## Overview
`getBaseSize` returns the size (in bytes) of the main module image for the running process. It uses platform-specific mechanisms to determine the occupied address space of the executable and caches the result on the first call so subsequent calls are very cheap.

## Parameters
This function does not take any parameters.

## Returns
- **Type:** `size_t`
- **Description:** The size of the main module image/base allocation in bytes. On supported platforms, this is derived from the operating system’s module information. If the size cannot be determined (e.g., due to a failure in the system call), the function returns `0`.

## Exceptions/Errors
- The function never throws C++ exceptions.
- Failure scenarios return `0`:
  - On Windows, if `GetModuleHandle` or `GetModuleInformation` fails.
  - On Android, the current implementation always returns `0` (the intended logic is commented out because it could cause crashes on some devices).
- On unsupported platforms (neither Windows, macOS, nor Android), the code fails to compile because of a `static_assert`.

## Examples

### Example 1: Logging the base size
```cpp
#include <iostream>

int main() {
    std::cout << "Main module size: " << getBaseSize() << " bytes\n";
    return 0;
}
```

### Example 2: Conditional logic based on base size
```cpp
if (getBaseSize() > 0x800000) {
    // Perform actions that depend on a large image size
    initializeLargeModuleSupport();
} else {
    initializeCompactSupport();
}
```

## Notes
- The function uses a `static` variable initialized via a lambda to ensure the platform-specific computation occurs only once and the result persists across calls.
- On Windows, `GetModuleHandle(nullptr)` retrieves the handle to the current executable, and `GetModuleInformation` provides the `SizeOfImage`.
- On macOS, the value is hardcoded to approximate typical base sizes for Intel and ARM builds for both macOS and iOS. This is a placeholder until a proper implementation is provided.
- On Android, the logic that inspects the ELF program headers with `dl_iterate_phdr` is intentionally disabled because it has been reported to crash on certain configurations; the function currently returns `0`.
- Unsupported platforms trigger a compile-time error via `static_assert`, prompting the developer to provide a suitable implementation.
- Because the result is cached, repeated calls incur minimal overhead after the first invocation.
```

# getClock

# `getClock`

## Overview
`getClock` is a utility function that retrieves the current local time and formats it as a human-readable string. It leverages the C++ `<chrono>` facilities to obtain the current system time and the {fmt} library to produce either a 12-hour or 24-hour formatted output, depending on the caller’s preference.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `useTwelveHours` | `bool` | If `true`, the returned string uses a 12-hour clock with an AM/PM suffix; if `false`, it uses a 24-hour clock format. |

## Returns
**Type:** `std::string`  
Returns the current local time as a formatted string. The format is:
- `"{:%I:%M:%S %p}"` when `useTwelveHours` is `true` (e.g., `"07:42:15 PM"`).
- `"{:%H:%M:%S}"` when `useTwelveHours` is `false` (e.g., `"19:42:15"`).

## Exceptions/Errors
- May throw `fmt::format_error` if the format string is invalid (unlikely in typical use).
- No explicit exception handling is performed for time retrieval; the standard library functions used (`std::chrono::system_clock::now`, `std::chrono::system_clock::to_time_t`, `fmt::localtime`) are assumed to succeed under normal conditions.

## Examples

```cpp
#include <iostream>
#include <fmt/chrono.h>

int main() {
    std::cout << "12-hour clock: " << getClock(true) << "\n";
    std::cout << "24-hour clock: " << getClock(false) << "\n";
}
```

```cpp
void logTimestamp(bool useTwelveHours) {
    auto timestamp = getClock(useTwelveHours);
    std::cout << "[LOG - " << timestamp << "] Application event occurred.\n";
}
```

## Notes
- Relies on `{fmt}`’s `localtime` helper to convert `time_t` to a thread-safe `tm` structure.
- Formatting strings follow the {fmt} chrono specifiers (`%I`, `%H`, `%M`, `%S`, `%p`).
- The time is retrieved from the system clock, so its accuracy depends on the host’s clock configuration.
- Since the function returns `std::string`, it can be directly used in logging, UI output, or file writing without further conversion.
- Ensure `{fmt}` is linked properly and `fmt::localtime` is available (requires `{fmt}` ≥ 9 or appropriate configuration).

# getEclipseUILayer

```markdown
# `getEclipseUILayer`

## Overview
Retrieves the singleton Eclipse UI layer menu (`cocos2d::CCMenu`) from the current UI layer. If the menu already exists, it returns that instance; otherwise, it lazily creates the menu, registers it with the UI layer under the `"eclipse-ui"` identifier, and initializes its position to the origin. This helper simplifies access to a centralized menu node for Eclipse-specific UI elements.

## Parameters
This function takes no parameters.

## Returns
- **Type:** `cocos2d::CCMenu*`
- **Description:** Pointer to the existing or newly created Eclipse UI menu. Returns `nullptr` if the parent UI layer (`UILayer`) cannot be retrieved.

## Exceptions / Errors
- The function does not throw exceptions.
- Returns `nullptr` when the required `UILayer` is unavailable (e.g., `utils::get<UILayer>()` fails), signaling that UI operations cannot proceed.

## Examples

### Example 1: Adding a new Eclipse button
```cpp
if (auto eclipseMenu = getEclipseUILayer()) {
    auto button = cocos2d::CCMenuItemSprite::create(normalSprite, selectedSprite, callback);
    button->setPosition({100, 50});
    eclipseMenu->addChild(button);
}
```
In this example, we safely obtain the Eclipse UI menu, create a button menu item, and add it to the layer to ensure it appears within the Eclipse UI context.

### Example 2: Ensuring a top-level Eclipse layout
```cpp
auto eclipseLayer = getEclipseUILayer();
if (!eclipseLayer) {
    cocos2d::CCLOG("Failed to obtain Eclipse UI layer");
    return;
}

auto background = cocos2d::CCSprite::create("eclipse_background.png");
background->setPosition({200, 300});
eclipseLayer->addChild(background, -1);
```
Here, we check for the layer’s existence before modifying it. Once retrieved, we add a background sprite to the Eclipse UI menu, ensuring it is rendered behind other controls.

## Notes
- The `uiLayer` is retrieved through `utils::get<UILayer>()`, so the function depends on whichever subsystem populates `utils` with the current `UILayer` instance.
- The menu uses the `"eclipse-ui"` sprite ID (`_spr` literal) to avoid duplicating nodes and to allow other systems to look it up by ID.
- Newly created menus are added with a high Z-order (`1000`) so that Eclipse UI elements are rendered on top of most other nodes.
- The menu position is explicitly set to `{0, 0}` to anchor items relative to the screen origin; additional layout adjustments should be done via child nodes’ positions.
- Always check the return value for `nullptr` before attempting to manipulate the returned menu, as the UI layer might not always be available (e.g., during early initialization or teardown).
```

# getGameMode

**getGameMode**

---

### Overview
`getGameMode` determines the current gameplay mode for a player by inspecting either the provided `PlayerObject` instance or, if no player reference is supplied, the global `GameManager`'s selected player icon. It maps icon and state flags to a `PlayerMode` value, ensuring consistent mode resolution throughout gameplay logic.

---

### Parameters

| Name     | Type           | Description |
|----------|----------------|-------------|
| `player` | `PlayerObject*` | Pointer to a `PlayerObject` instance whose active mode should be determined. If `nullptr`, the function falls back to the `GameManager`'s `m_playerIconType` value. |

---

### Returns
**Type:** `PlayerMode`  
**Description:** The resolved player mode (e.g., `Cube`, `Ship`, `Ball`, etc.) based on the provided player instance or the active icon type stored in the `GameManager`.

---

### Exceptions/Errors
This function does not throw exceptions. Callers should ensure that the provided `PlayerObject*` (if non-null) points to a valid object. When `player` is `nullptr`, the function assumes the `GameManager` singleton is available via `utils::get<GameManager>()`.

---

### Examples

```cpp
// Example 1: Resolve mode for a live player instance
PlayerObject* currentPlayer = getActivePlayer();
PlayerMode mode = getGameMode(currentPlayer);
if (mode == PlayerMode::Ship) {
    activateShipAbilities();
}
```

```cpp
// Example 2: Determine the default mode based on the global icon setting
PlayerMode defaultMode = getGameMode(nullptr);
logMode(defaultMode);
```

---

### Notes
- The mode-checking sequence for a provided `PlayerObject` inspects explicit boolean flags (`m_isShip`, `m_isBall`, etc.) in a priority order and defaults to `PlayerMode::Cube` if no specialized flag is set.
- When `player` is `nullptr`, the function retrieves the active icon type from `GameManager::m_playerIconType` and maps it to the corresponding `PlayerMode`.
- The mapping ensures consistency between UI icon selection and runtime player state interpretation.
- This helper abstracts mode resolution so that consumers no longer need to replicate icon/state checks throughout the codebase.

# getMonthName

```markdown
# `getMonthName`

## Overview
`getMonthName` is a utility function that maps a month index (0–11) to its corresponding English month name. It leverages a fixed array of `std::string_view` literals, ensuring minimal runtime overhead while returning a lightweight view of the stored string.

## Parameters

| Name   | Type | Description |
|--------|------|-------------|
| `month` | `int` | Zero-based index of the month where `0` corresponds to January and `11` to December. |

## Returns
- **Type:** `std::string_view`  
- **Description:** A read-only view into the month name string literal corresponding to the provided month index.

## Exceptions / Errors
- Throws `std::out_of_range` if `month` is not within the range `[0, 11]`. The method uses `std::array::at`, which enforces bounds checking.

## Examples

```cpp
#include <iostream>

// Example 1: Valid month index
int main() {
    std::cout << getMonthName(0);  // Outputs: January
}
```

```cpp
#include <iostream>
#include <stdexcept>

// Example 2: Guarding against invalid input
int main() {
    try {
        std::cout << getMonthName(12); // Throws std::out_of_range
    } catch (const std::out_of_range& ex) {
        std::cerr << "Error: " << ex.what() << '\n';
    }
}
```

## Notes
- Internally, the function stores month names in a `constexpr` `std::array` of `std::string_view`, which avoids dynamic allocation and keeps data in static storage.
- Because `std::string_view` does not own the data, the lifetime of the returned view is tied to the static storage duration of the literal array—making it safe for callers as long as they do not expect mutability.
- Input validation is handled via `std::array::at`, ensuring any invalid index is immediately reported through an exception.

# getPlayerIcon

```markdown
# `getPlayerIcon`

## Overview
`getPlayerIcon` retrieves the icon index associated with the current player form. It queries the global `GameManager` singleton to return the sprite ID corresponding to the requested `PlayerMode`. This function centralizes the mapping between player states (cube, ship, ball, etc.) and their visual representations.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `mode` | `PlayerMode` | The player form whose icon should be returned. Supported modes include `Cube`, `Ship`, `Ball`, `UFO`, `Wave`, `Robot`, `Spider`, and `Swing`. |

## Returns
| Type | Description |
|------|-------------|
| `int` | The texture/icon index associated with the requested `PlayerMode`. If the mode is not recognized, the function defaults to returning `1`. |

## Exceptions/Errors
- No explicit exceptions are thrown.
- If `utils::get<GameManager>()` returns `nullptr`, accessing member variables (`m_playerFrame`, etc.) results in undefined behavior. Callers should ensure the `GameManager` instance is initialized before invoking this function.

## Examples

### Example 1: Retrieve the icon for the Cube mode
```cpp
int cubeIcon = getPlayerIcon(PlayerMode::Cube);
// cubeIcon now holds the icon index used to render the cube form.
```

### Example 2: Use icon index for UI rendering
```cpp
PlayerMode currentMode = PlayerMode::Ship;
int iconIndex = getPlayerIcon(currentMode);
renderIcon(iconIndex, screenPosition);
```

## Notes
- The function directly maps each `PlayerMode` enum value to a specific member in `GameManager` (e.g., `m_playerShip` for `PlayerMode::Ship`). Any changes to `PlayerMode` or `GameManager` member names require updating this switch statement.
- A default return value of `1` is provided to guard against invalid or unsupported `PlayerMode` values, but this is a fallback and ideally should not be reached during normal execution.
- This function depends on a global `GameManager` instance retrieved through `utils::get<GameManager>()`; ensure the global utility system is initialized prior to calling `getPlayerIcon`.
```

# getRainbowColor

# `getRainbowColor`

Generate a smoothly cycling rainbow color based on the current timestamp, hue‐rotation speed, saturation, value (brightness), and an optional hue offset.

---

## Overview

`getRainbowColor` produces a `gui::Color` in HSV color space whose hue continuously cycles over time, creating a dynamic “rainbow” effect. You can control the cycling speed, color saturation, brightness (value), and an initial hue offset.

This function is particularly useful in GUI applications, visualizations, game engines, or any real‐time rendering context that requires animated color transitions.

---

## Function Signature

```cpp
gui::Color getRainbowColor(float speed, float saturation, float value, float offset);
```

---

## Parameters

| Name         | Type   | Description                                                                                                                                         |
|--------------|--------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `speed`      | `float`| The rate at which the hue cycles (degrees per millisecond).<br>- **Positive** values rotate forward through the color wheel. <br>- **Negative** values rotate backward. |
| `saturation` | `float`| Saturation component of the HSV color (0.0 → gray, 1.0 → fully saturated).                                                                          |
| `value`      | `float`| Value (brightness) component of the HSV color (0.0 → black, 1.0 → full brightness).                                                                 |
| `offset`     | `float`| Initial hue offset in degrees. Shifts the starting point on the color wheel before cycling begins.                                                  |

---

## Returns

**Type:** `gui::Color`  
**Description:** A color object constructed from the computed HSV values `(hue, saturation, value)`, where `hue` is in the range `[0, 360)`.

---

## Exceptions / Errors

This function does **not** throw exceptions under normal circumstances. However, be aware of:

- **Floating‑point precision**: Very large values of `speed` or `offset` may reduce precision in the hue calculation.
- **Division by zero**: Unlikely here, as no explicit division is performed.  
- **Thread safety**: Depends on the implementation of `getTimestamp()` and `gui::Color::fromHSV()`. If they are not thread-safe, concurrent calls may require external synchronization.

---

## Example Usage

### 1. Smooth Rainbow Background in a Render Loop

```cpp
#include "gui/Color.hpp"
#include "utils/Time.hpp"   // for getTimestamp()

void renderFrame() {
    // Cycle through the color wheel every 5 seconds (360° / 5000ms = 0.072°/ms)
    float speed      = 360.0f / 5000.0f;
    float saturation = 1.0f;
    float value      = 1.0f;
    float offset     = 0.0f;

    gui::Color bgColor = getRainbowColor(speed, saturation, value, offset);
    gui::drawRect({0,0, windowWidth, windowHeight}, bgColor);
}
```

### 2. Offset Variations for Multiple UI Elements

```cpp
#include "gui/Color.hpp"
#include "utils/Time.hpp"

void drawWidgets() {
    // Base speed and color parameters
    float speed      = 0.05f;  // slow cycle
    float saturation = 0.9f;
    float value      = 0.8f;

    // Each widget offset by 120° for a triadic color scheme
    gui::Color c1 = getRainbowColor(speed, saturation, value,   0.0f);
    gui::Color c2 = getRainbowColor(speed, saturation, value, 120.0f);
    gui::Color c3 = getRainbowColor(speed, saturation, value, 240.0f);

    drawButton({10, 10}, "Play",    c1);
    drawButton({10, 60}, "Pause",   c2);
    drawButton({10, 110},"Stop",    c3);
}
```

---

## Notes

1. **Hue Wrapping**  
   The hue (`h`) is computed as:
   ```cpp
   time_t ms = getTimestamp();                 // Current time in milliseconds
   float h   = std::fmod(ms * speed + offset, 360.0f);
   ```
   - `std::fmod` ensures `h` stays within the `[0, 360)` range.
   - If `h` becomes negative, `std::fmod` will also yield a negative result. In that case, you may want to add 360°:
     ```cpp
     if (h < 0.0f) h += 360.0f;
     ```

2. **Timestamp Resolution**  
   - Ensure `getTimestamp()` returns a sufficiently high-resolution timestamp (e.g., milliseconds). Lower resolutions (e.g., seconds) will make the color jump in large steps.

3. **Performance**  
   - This function is lightweight (one `fmod` and one HSV→RGB conversion). It is safe to call per‐frame in real‐time applications.
   - If you need multiple rainbow colors with the same time basis, call `getTimestamp()` once externally and pass a “virtual time” to avoid repeated system calls.

4. **Customization**  
   - To freeze the rainbow effect, set `speed` to `0.0f`.
   - To reduce CPU usage, you can cache the result and update only when a frame time threshold is reached.

---

*End of Documentation*

# getRng

# `getRng`

Returns a single, lazily‑initialized, high‑quality 64‑bit Mersenne Twister random number engine. This function ensures that all parts of your application share the same seeded generator instance without global‐scope initialization order issues.

---

## Table of Contents

- [Overview](#overview)  
- [Header & Signature](#header--signature)  
- [Parameters](#parameters)  
- [Returns](#returns)  
- [Exceptions/Errors](#exceptionserrors)  
- [Examples](#examples)  
- [Notes](#notes)  

---

## Overview

`getRng` provides a thread‑safe, function‑local static instance of `std::mt19937_64`, seeded exactly once by `std::random_device`. It is ideal for any module or function in your C++ application that requires a single, shared pseudo‑random number generator (PRNG) with uniform seeding.

By centralizing the generator:

- You avoid multiple seeds (and the pitfalls of time‑based seeding in tight loops).  
- You prevent the “static‐initialization‐order fiasco.”  
- You guarantee that the RNG is seeded exactly once per program execution.  

---

## Header & Signature

```cpp
#include <random>

/// Returns a reference to a shared, seeded 64‑bit Mersenne Twister engine.
std::mt19937_64& getRng();
```

---

## Parameters

This function takes **no parameters**.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns

| Return Type             | Description                                                                         |
|:------------------------|:------------------------------------------------------------------------------------|
| `std::mt19937_64&`      | Reference to a function‑local static 64‑bit Mersenne Twister PRNG engine (`mt19937_64`). |

---

## Exceptions/Errors

- **`std::random_device` may throw**:  
  - If the underlying entropy source (e.g., `/dev/urandom` on UNIX) cannot be properly accessed or initialised, `std::random_device{}` can throw an implementation‑defined exception (often `std::system_error`).  
- **Static initialization failure**:  
  - If the one‑time initialization of the static variable throws, that exception will propagate out of `getRng()`. Subsequent calls will retry initialization until it succeeds or the program terminates.

---

## Examples

### Example 1: Generating Uniform Integers (Dice Roll)

```cpp
#include <iostream>
#include <random>

// Roll a fair six‑sided die
int rollDie() {
    static std::uniform_int_distribution<int> dist(1, 6);
    return dist(getRng());
}

int main() {
    for (int i = 0; i < 5; ++i) {
        std::cout << "Die roll #" << (i + 1) << ": " << rollDie() << "\n";
    }
    return 0;
}
```

### Example 2: Generating Uniform Real Numbers in [0,1)

```cpp
#include <iostream>
#include <random>

// Generate a uniform real number in the interval [0.0, 1.0)
double randomUnit() {
    static std::uniform_real_distribution<double> dist(0.0, 1.0);
    return dist(getRng());
}

int main() {
    std::cout << "Random value in [0,1): " << randomUnit() << std::endl;
    return 0;
}
```

### Example 3: Shuffling a Container

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> deck{1,2,3,4,5,6,7,8,9,10};
    std::shuffle(deck.begin(), deck.end(), getRng());

    std::cout << "Shuffled deck: ";
    for (int card : deck) {
        std::cout << card << ' ';
    }
    std::cout << std::endl;
    return 0;
}
```

---

## Notes

- **Lazy Initialization (C++11 and later)**:  
  Local `static` variables are initialized in a thread-safe manner on first use. This guarantees that the RNG is seeded exactly once, even in multithreaded contexts.
  
- **Thread Safety of the Generator**:  
  - **Initialization** is thread-safe (per the C++11 standard).  
  - **Concurrent calls** to the returned engine’s member functions (e.g., `operator()`, distributions) are **not** inherently safe. If you use the generator from multiple threads simultaneously, protect access with a mutex or use thread‑local RNGs.
  
- **Seeding Source**:  
  Seeding via `std::random_device` attempts to use non‑deterministic hardware or system entropy. If unavailable, the behavior is implementation‑defined; you may observe repeatable sequences on some platforms.

- **Lifetime**:  
  The `std::mt19937_64` instance lives until program termination. No cleanup is required.

---

*Document generated on demand for a clear, concise, and thread-aware random number generator utility.*

# getTPS

# `getTPS`

Retrieves the current “ticks per second” (TPS) value from the global configuration, applying an optional bypass override when enabled.

---

## Overview

```cpp
float getTPS();
```

`getTPS` checks a dedicated configuration flag (`global.tpsbypass.toggle`). If this flag is enabled (`true`), it returns a user‑defined TPS override stored under `global.tpsbypass`. Otherwise, it falls back to a hardcoded default of `240.0f`. Both configuration lookups use safe default values to guarantee a valid float is always returned.

---

## Parameters

This function takes **no** parameters.

---

## Returns

| Type  | Description                                                                                  |
|-------|----------------------------------------------------------------------------------------------|
| `float` | The effective TPS value. Either the overridden value from `global.tpsbypass` (if toggled on), or the default `240.0f`. |

---

## Exceptions / Error Handling

- **No direct exceptions thrown** by `getTPS()` itself.
- Configuration access is performed via `config::get<...>(defaultValue)`, which guarantees a fallback default in case:
  - The key is missing.
  - The stored value cannot be converted to the requested type.
- If your configuration subsystem logs or throws on other errors (e.g. I/O failures when loading/saving), those would surface outside of `getTPS()`.

---

## Examples

### Example 1: Basic Retrieval

```cpp
#include "config.hpp"   // Your configuration header
#include "tps.hpp"      // Declaration of getTPS()

int main() {
    // By default, the bypass toggle is disabled → returns the hardcoded 240.0f.
    float tps = getTPS();
    std::cout << "Current TPS: " << tps << std::endl; // e.g. "Current TPS: 240"
    return 0;
}
```

### Example 2: Enabling the Bypass Override

```cpp
#include "config.hpp"
#include "tps.hpp"

int main() {
    // 1) Enable the override toggle
    config::set<"global.tpsbypass.toggle">(true);

    // 2) Set a custom TPS override
    config::set<"global.tpsbypass">(120.0f);

    // Now getTPS() returns 120.0f instead of the default 240.0f.
    float tps = getTPS();
    std::cout << "Overridden TPS: " << tps << std::endl; // "Overridden TPS: 120"
    return 0;
}
```

---

## Notes

- **Default Values**  
  - Bypass toggle default: `false`  
  - Bypass TPS default: `240.0f`  
  - Hardcoded TPS fallback: `240.0f`
- **Compile-Time String Literals**  
  The `config::get<"key", T>(defaultValue)` API uses string literals as template parameters. This ensures zero runtime string hashing for lookups, but requires that all keys be known at compile time.
- **Thread Safety**  
  Ensure your configuration system is thread-safe if you call `getTPS()` concurrently from multiple threads.
- **Extensibility**  
  You can adjust the hardcoded fallback (240.0f) or make it configurable if you need a different global default in the future.
- **Performance**  
  The function is a trivial inline-style getter; it incurs only the cost of two `config::get` lookups (the second lookup only executes when the bypass toggle is on).

---

*Generated by your friendly neighborhood documentation author.*

# getTimestamp

# `getTimestamp`

```cpp
time_t getTimestamp() {
    if constexpr (std::is_same_v<D, std::chrono::seconds>) {
        return std::chrono::duration_cast<D>(
            std::chrono::system_clock::now().time_since_epoch()
        ).count();
    } else {
        return std::chrono::duration_cast<D>(
            std::chrono::high_resolution_clock::now().time_since_epoch()
        ).count();
    }
}
```

---

## Overview

`getTimestamp` returns the number of ticks of a specified `std::chrono::duration` type **D** that have elapsed since the clock’s epoch. It uses:

- **`std::chrono::system_clock`** when **D** is exactly `std::chrono::seconds` (to reflect wall‑clock time).  
- **`std::chrono::high_resolution_clock`** for all other duration types (to maximize resolution for sub‑second units).

This function is typically provided as part of a class or a template that carries the duration type **D**.

---

## Template Parameters

| Name | Type                              | Description                                                                                          |
|:----:|:----------------------------------|:-----------------------------------------------------------------------------------------------------|
| **D** | `std::chrono::duration<Rep,Period>` | The chrono duration representing the time unit of the returned timestamp (e.g., `seconds`, `milliseconds`, `microseconds`, etc.). |

---

## Parameters

This function does **not** accept any runtime parameters.

---

## Returns

**Type:** `time_t`  
**Description:**  
Count of duration **D** units elapsed since the chosen clock’s epoch:

- If **D** = `std::chrono::seconds`: seconds since the **system_clock** epoch.
- Otherwise: **D** units since the **high_resolution_clock** epoch.

---

## Exceptions / Error Conditions

- **No exceptions are thrown at runtime** by this function itself.
- **Compile‑time constraints:**
  - **D** must be a specialization of `std::chrono::duration`; otherwise, the code will fail to compile.
- **Potential runtime pitfalls (not exceptions):**
  - Overflow when converting `D::rep` to `time_t` if the tick count exceeds `time_t`’s representable range.
  - Underflow/overflow or non‑monotonic readings on certain platforms’ `high_resolution_clock`.

---

## Examples

### Example 1: Seconds since Unix Epoch (Wall‑Clock Time)

```cpp
#include <iostream>
#include <chrono>

// Suppose D = std::chrono::seconds
struct TimestampProvider {
    using D = std::chrono::seconds;
    time_t getTimestamp() {
        if constexpr (std::is_same_v<D, std::chrono::seconds>) {
            return std::chrono::duration_cast<D>(
                std::chrono::system_clock::now().time_since_epoch()
            ).count();
        } else {
            return std::chrono::duration_cast<D>(
                std::chrono::high_resolution_clock::now().time_since_epoch()
            ).count();
        }
    }
};

int main() {
    TimestampProvider tp;
    time_t nowSec = tp.getTimestamp();
    std::cout << "Seconds since epoch: " << nowSec << "\n";
    return 0;
}
```

### Example 2: Milliseconds since High‑Resolution Clock Epoch

```cpp
#include <iostream>
#include <chrono>

// Suppose D = std::chrono::milliseconds
struct TimestampProvider {
    using D = std::chrono::milliseconds;
    time_t getTimestamp() {
        if constexpr (std::is_same_v<D, std::chrono::seconds>) {
            return std::chrono::duration_cast<D>(
                std::chrono::system_clock::now().time_since_epoch()
            ).count();
        } else {
            return std::chrono::duration_cast<D>(
                std::chrono::high_resolution_clock::now().time_since_epoch()
            ).count();
        }
    }
};

int main() {
    TimestampProvider tp;
    time_t nowMs = tp.getTimestamp();
    std::cout << "Milliseconds since high_resolution_clock epoch: " << nowMs << "\n";
    return 0;
}
```

---

## Notes

- **`if constexpr`** ensures that the branch for `std::chrono::seconds` is eliminated at compile time when **D** ≠ `std::chrono::seconds`.
- **`system_clock`** provides wall‑clock (calendar) time, typically tied to real‑world UTC.
- **`high_resolution_clock`** offers the finest granularity available on the platform but may not correspond to system/UTC time or be monotonic.
- The function returns a `time_t`, so for sub‑second durations with extremely large counts (e.g., nanoseconds since epoch), precision or range may be limited by `time_t`.
- The epoch for `system_clock` is implementation‑defined (commonly Unix 1970‐01‐01T00:00Z).  
- The epoch for `high_resolution_clock` is unspecified by the standard.
- Ensure **D** satisfies the `std::chrono::duration` concept to avoid compilation errors.

# hasOpenGLExtension

# `hasOpenGLExtension`

A small utility function to query whether a given OpenGL extension is supported by the current context. It fetches the full extension string once and caches it to optimize subsequent lookups.

---

## Prototype

```cpp
bool hasOpenGLExtension(std::string_view extension);
```

---

## Overview

`hasOpenGLExtension` checks if the specified OpenGL extension name appears in the list of extensions reported by `glGetString(GL_EXTENSIONS)`. On the first invocation, it retrieves and caches the entire extension string. Subsequent calls perform a fast substring search against the cached data, avoiding repeated calls to the driver.

---

## Parameters

| Name        | Type                 | Description                                                                 |
|:------------|:---------------------|:----------------------------------------------------------------------------|
| `extension` | `std::string_view`   | The name of the OpenGL extension to test for (e.g. `"GL_ARB_multitexture"`). |

---

## Return Value

| Type   | Description                                                                                          |
|:-------|:-----------------------------------------------------------------------------------------------------|
| `bool` | `true` if the extension name was found in the cached extension string; otherwise `false`.            |

---

## Errors & Exceptions

- This function does **not** throw C++ exceptions.
- If `glGetString(GL_EXTENSIONS)` returns `nullptr` (e.g. no current OpenGL context or invalid state), the function immediately returns `false`.
- No other error conditions are surfaced.

---

## Examples

### Example 1: Checking for Multisample Support

```cpp
#include <iostream>

// ... initialize OpenGL context here ...

if (hasOpenGLExtension("GL_ARB_multisample")) {
    std::cout << "Multisample is supported!" << std::endl;
} else {
    std::cout << "Multisample not supported." << std::endl;
}
```

### Example 2: Enabling Anisotropic Filtering

```cpp
// ... after creating an OpenGL context and binding a texture ...

if (hasOpenGLExtension("GL_EXT_texture_filter_anisotropic")) {
    GLfloat maxAniso = 0.0f;
    glGetFloatv(GL_MAX_TEXTURE_MAX_ANISOTROPY_EXT, &maxAniso);
    glTexParameterf(GL_TEXTURE_2D, 
                    GL_TEXTURE_MAX_ANISOTROPY_EXT, 
                    maxAniso);
    // Now the bound texture has the highest supported anisotropy.
}
```

---

## Notes & Implementation Details

1. **Caching**  
   The extension string is fetched only once via:
   ```cpp
   static auto extensions =
       reinterpret_cast<const char*>(glGetString(GL_EXTENSIONS));
   static std::string_view extensionsString = extensions;
   ```
   and reused for all future calls.

2. **Thread Safety**  
   - C++11 guarantees that function‐local `static` variables are initialized in a thread-safe manner.  
   - If you call this function concurrently during application startup, the one-time initialization of `extensions` and `extensionsString` is safe.

3. **Context Requirements**  
   - An active and valid OpenGL context must exist before calling `glGetString(GL_EXTENSIONS)`.  
   - If called without a context, `glGetString` will return `nullptr`, causing `hasOpenGLExtension` to return `false`.

4. **Modern OpenGL (Core Profile) Considerations**  
   - In OpenGL 3.0+ core profiles, `glGetString(GL_EXTENSIONS)` is **deprecated**. The recommended approach is to use `glGetStringi` in combination with `GL_NUM_EXTENSIONS`.  
   - This helper remains convenient for compatibility profiles or legacy contexts. For core‐profile-only applications, consider adapting it to:
     ```cpp
     GLint nExt = 0;
     glGetIntegerv(GL_NUM_EXTENSIONS, &nExt);
     for (GLint i = 0; i < nExt; ++i) {
         const char* ext = reinterpret_cast<const char*>(glGetStringi(GL_EXTENSIONS, i));
         if (extension == ext) return true;
     }
     return false;
     ```

5. **Substring Matching**  
   - The function uses a simple `std::string_view::find()` lookup.  
   - Ensure you provide the exact extension name (no extra spaces) to avoid false positives or negatives.

---

## Full Source Listing

```cpp
#include <string_view>
#include <GL/gl.h>

bool hasOpenGLExtension(std::string_view extension) {
    static auto extensions = reinterpret_cast<const char*>(glGetString(GL_EXTENSIONS));
    if (!extensions) 
        return false;

    static std::string_view extensionsString = extensions;
    return extensionsString.find(extension) != std::string_view::npos;
}
```

---

*End of documentation.*

# matchesStringFuzzy

# `matchesStringFuzzy`

```cpp
#include <string_view>
#include <ranges>
#include <cctype>

bool matchesStringFuzzy(std::string_view haystack,
                        std::string_view needle);
```

---

## Overview

Performs a **case‑insensitive** substring search.  
Returns `true` if the sequence of characters in `needle` can be found anywhere within `haystack`, ignoring differences in letter case; otherwise returns `false`.

---

## Parameters

| Name      | Type                 | Description                                                             |
|:---------:|:--------------------:|:------------------------------------------------------------------------|
| haystack  | `std::string_view`   | The string (or character sequence) to search **within**.                |
| needle    | `std::string_view`   | The substring (or character sequence) to search **for** inside `haystack`. |

---

## Returns

`bool`  
- **`true`** if `needle` is found in `haystack` in a case‑insensitive manner.  
- **`false`** otherwise.

> **Note:** By definition of `std::ranges::search`, an empty `needle` is considered to be found at the beginning of `haystack`, so this function returns `true` when `needle.empty()`.

---

## Exceptions / Errors

- This function itself does **not** throw any standard C++ exceptions.
- **Undefined behavior warning**:  
  `std::toupper(char)` expects its argument to be representable as `unsigned char` (or `EOF`).  
  If `char` is signed on your platform and you pass a negative value, the behavior of `std::toupper` is undefined.  
  To safely handle arbitrary byte data or extended ASCII, cast characters to `unsigned char` before calling `std::toupper`.
- No checks are performed on the validity of the `std::string_view` inputs; ensure they refer to valid character sequences.

---

## Examples

### Example 1: Basic usage

```cpp
#include <iostream>
#include <string_view>

// (Implementation of matchesStringFuzzy goes here)

int main() {
    std::string text = "HelloWorld";
    std::string_view needle = "world";

    if (matchesStringFuzzy(text, needle)) {
        std::cout << "Found '" << needle
                  << "' in '" << text
                  << "' (case‑insensitive)\n";
    } else {
        std::cout << "'" << needle
                  << "' was NOT found in '" << text << "'\n";
    }

    return 0;
}
```

**Output:**
```
Found 'world' in 'HelloWorld' (case‑insensitive)
```

---

### Example 2: Empty needle and no match

```cpp
#include <iostream>
#include <string_view>

// (Implementation of matchesStringFuzzy goes here)

int main() {
    std::string_view haystack = "OpenAI Chatbot";

    std::cout << std::boolalpha
              << "Searching for \"OpenAI\": "
              << matchesStringFuzzy(haystack, "OpenAI") << '\n'
              << "Searching for \"\": "
              << matchesStringFuzzy(haystack, "") << '\n'
              << "Searching for \"GPT\": "
              << matchesStringFuzzy(haystack, "GPT") << '\n';
    return 0;
}
```

**Output:**
```
Searching for "OpenAI": true
Searching for "": true
Searching for "GPT": false
```

---

## Notes

1. **C++ Standard & Headers**  
   - Requires **C++20** (for `<ranges>` and `std::ranges::search`).  
   - Include headers:
     ```cpp
     #include <string_view>  // std::string_view
     #include <ranges>       // std::ranges::search
     #include <cctype>       // std::toupper
     ```
2. **Implementation Details**  
   - Uses `std::ranges::search` with a custom predicate that applies `std::toupper` to both characters before comparison.  
   - Complexity: O(N·M) in the worst case (where N = haystack length, M = needle length).
3. **Locale Considerations**  
   - `std::toupper` uses the global C locale. For locale‑aware or Unicode‐aware comparisons, consider converting strings with `std::locale`, ICU, Boost.Locale, or another dedicated library.
4. **Empty Needle Behavior**  
   - An empty `needle` always yields `true`—an empty sequence is defined to be contained in every sequence by `std::ranges::search`.
5. **Signed `char` Caveat**  
   - If your input may include non‑ASCII or extended characters, cast to `unsigned char` in the predicate to avoid undefined behavior:
     ```cpp
     auto ci_equal = [](char a, char b) {
         return std::toupper(static_cast<unsigned char>(a))
              == std::toupper(static_cast<unsigned char>(b));
     };
     ```
6. **Alternative Approaches**  
   - For very large texts or high‑performance needs, consider:
     - Converting both strings to lowercase/uppercase once (e.g., via `std::transform`) and then using a standard search.
     - Using a more advanced string‐search algorithm or third‑party library optimized for fuzzy matching.
---

*End of Documentation*

# shouldUseLegacyDraw

# `shouldUseLegacyDraw`

```cpp
bool shouldUseLegacyDraw();
```

## Overview

`shouldUseLegacyDraw` decides whether the application should fall back to a legacy (non‑VAO) drawing path instead of using modern Vertex Array Objects (VAOs). It returns **true** if either:

1. The current OpenGL context does **not** support VAOs (checked via the appropriate extension for each platform), or  
2. The user has explicitly enabled legacy rendering through the Geode mod setting `"legacy-render"`.

---

## Function Signature

```cpp
bool shouldUseLegacyDraw() {
    #ifdef __APPLE__
    static bool hasVAO = hasOpenGLExtension("GL_APPLE_vertex_array_object");
    #else
    static bool hasVAO = hasOpenGLExtension("GL_ARB_vertex_array_object");
    #endif

    auto useLegacy = geode::Mod::get()->getSettingValue<bool>("legacy-render");
    return !hasVAO || useLegacy;
}
```

---

## Parameters

This function does **not** take any parameters.

---

## Return Value

| Type   | Description                                                                                  |
|:-------|:---------------------------------------------------------------------------------------------|
| `bool` | `true` if the legacy drawing path should be used (no VAO support _or_ user‐requested legacy); otherwise `false`. |

---

## Exceptions & Errors

- **No C++ exceptions are thrown** by this function.
- If there is **no active OpenGL context** (causing `glGetString(GL_EXTENSIONS)` to return `nullptr`), the underlying call to `hasOpenGLExtension` will return `false`, forcing a legacy‐draw fallback.
- Any errors in retrieving the `"legacy-render"` setting (e.g. misconfiguration) are assumed to be handled internally by `geode::Mod::get()->getSettingValue`.

---

## Examples

### Example 1: Switching Between VAO and Legacy Rendering

```cpp
if (shouldUseLegacyDraw()) {
    // Legacy immediate‐mode rendering
    legacyDrawMesh(vertices, indices);
} else {
    // Modern VAO‐based rendering
    glBindVertexArray(meshVAO);
    glDrawElements(GL_TRIANGLES, indexCount, GL_UNSIGNED_INT, nullptr);
}
```

### Example 2: Logging the Active Rendering Mode

```cpp
std::cout << "[Renderer] "
          << (shouldUseLegacyDraw()
                ? "Using legacy draw path (no VAOs)."
                : "Using VAO‐based draw path.")
          << std::endl;
```

---

## Notes & Implementation Details

- **Platform‑specific extension check**  
  - On Apple (`__APPLE__`), it queries the `"GL_APPLE_vertex_array_object"` extension.  
  - On other platforms, it queries `"GL_ARB_vertex_array_object"`.  
  This is handled by the `hasOpenGLExtension` utility.

- **Static caching**  
  The result of the VAO‐support check is stored in a function‑local `static bool hasVAO`, ensuring the extension query happens **only once**.

- **Runtime configuration**  
  The setting `"legacy-render"` is fetched on every invocation via  
  ```cpp
  geode::Mod::get()->getSettingValue<bool>("legacy-render");
  ```
  allowing users to toggle legacy rendering at runtime.

- **Thread safety**  
  Per C++11 and later, initialization of function‑local `static` variables is thread‑safe. Concurrent calls on startup will properly synchronize the one‑time extension check.

- **Core Profile Consideration**  
  The helper `hasOpenGLExtension` uses `glGetString(GL_EXTENSIONS)`, which is deprecated in OpenGL 3.0+ core profiles. For pure core‐profile applications, consider updating `hasOpenGLExtension` to use `glGetStringi` and `GL_NUM_EXTENSIONS`.

---

## See Also

- **`hasOpenGLExtension(std::string_view extension)`**  
  Utility to query and cache OpenGL extension support.

- **`geode::Mod::get()->getSettingValue<bool>(const std::string& key)`**  
  Fetches a user‐configurable setting from the Geode mod.

# updateCursorState

# `updateCursorState`

---

## Overview

`updateCursorState` is a utility function designed to control the visibility of the mouse cursor within the game/application. It takes into account the caller’s explicit request (`visible`) as well as the current game state (e.g., whether a level is paused, completed, or a special debugging flag is enabled) to decide whether to **show** or **hide** the cursor via the platform-specific `PlatformToolbox` API.

---

## Syntax

```cpp
void updateCursorState(bool visible);
```

---

## Parameters

| Name      | Type  | Description                                                                                                                   |
|-----------|-------|-------------------------------------------------------------------------------------------------------------------------------|
| `visible` | bool  | A hint from the caller indicating whether the cursor **should** be visible (`true`) or hidden (`false`). Final visibility also depends on the in‐game state. |

---

## Returns

```cpp
void
```

This function does not return a value. It directly invokes the platform-level routines to show or hide the cursor.

---

## Exceptions / Errors

- **No exceptions are thrown** by `updateCursorState` itself.
- **Potential runtime issues**:
  - If `utils::get<PlayLayer>()` or `utils::get<GameManager>()` returns `nullptr`, dereferencing them would lead to undefined behavior. It is the caller’s responsibility to ensure the game subsystems are initialized before invoking this function.

---

## Examples

### Example 1: Hiding the Cursor During Active Gameplay

In normal gameplay (level started, not paused, not completed, and debug‐flag off), you typically want to hide the cursor:

```cpp
// Player pressed a “start game” button; begin the level and hide the cursor.
void onLevelStart() {
    // `false` indicates we would like the cursor hidden if allowed by level state.
    updateCursorState(false);
}
```

### Example 2: Forcing the Cursor Visible When Paused

When the player pauses the game, you often display menus and want the cursor visible:

```cpp
// Called when the player toggles the pause menu.
void onPauseToggled(bool isPaused) {
    // Pass `true` to request cursor visibility. Since the game is now paused,
    // updateCursorState will honor this and show the cursor.
    updateCursorState(true);
}
```

### Example 3: Debug/Editor Mode

Suppose you have an in‐game editor or a debug shortcut that sets a game variable (`"0024"`) to always show the cursor. Even if `visible` is `false`, the cursor will remain visible:

```cpp
// Somewhere in debug code
utils::get<GameManager>()->setGameVariable("0024", true);

// Later, even if we call updateCursorState(false), the debug flag forces the cursor visible.
updateCursorState(false);  // Cursor remains shown because getGameVariable("0024") == true
```

---

## Notes

- **Game State Checks**  
  The function will show the cursor if **any** of these conditions is true:
  1. The caller explicitly requests it (`visible == true`), **or**
  2. The current level is **completed**, **or**
  3. The game is **paused**, **or**
  4. A special game variable (`"0024"`) is set to `true` (e.g., for debug/editor mode).

  Otherwise, the cursor is hidden.

- **Default Behavior Outside of a Play Layer**  
  If no `PlayLayer` instance exists (e.g., you are in a main menu before any level loads), the function defaults to `canShowInLevel = true`. In this scenario, the cursor will be **shown** regardless of the `visible` parameter.

- **Platform Abstraction**  
  The actual showing/hiding of the cursor is delegated to `PlatformToolbox::showCursor()` and `PlatformToolbox::hideCursor()`. Make sure those routines are implemented appropriately for each target platform.

- **Threading & Context**  
  Be sure to call `updateCursorState` from the main/game thread or in a context where GUI operations are valid. Calling it from a background thread may lead to undefined behavior on some platforms.

---

*Document generated by the development team to clarify cursor‐management logic and ensure consistent behavior throughout the application.*

# random

# `random`

Uniformly generates a random value of an integral or floating‑point type within a specified range, using a shared Mersenne Twister engine (`std::mt19937_64`) provided by `getRng()`.

---

## Table of Contents

- [Overview](#overview)  
- [Header & Signature](#header--signature)  
- [Parameters](#parameters)  
- [Returns](#returns)  
- [Exceptions / Errors](#exceptions--errors)  
- [Examples](#examples)  
- [Notes](#notes)  
- [Dependency](#dependency)  

---

## Overview

The function template `random<T>(min, max)` dispatches at compile time between:

- `std::uniform_int_distribution<T>` for integral types ⇒ produces values in **[min, max]** (inclusive), or  
- `std::uniform_real_distribution<T>` for floating‑point types ⇒ produces values in **[min, max)** (half‑open).

If `T` is not an integral or floating‑point type, a compile‑time `static_assert` fires.

---

## Header & Signature

```cpp
#include <random>
#include <type_traits>

/// Returns a uniformly distributed random number in the specified range.
/// - Integral T ⇒ [min, max] (inclusive)
/// - Floating‑point T ⇒ [min, max) (closed‑open)
template <typename T>
T random(T min, T max);
```

---

## Parameters

| Name  | Type | Description                                                                                  |
|:-----:|:----:|:---------------------------------------------------------------------------------------------|
| `min` | `T`  | Lower bound of the distribution. Must be ≤ `max`.                                            |
| `max` | `T`  | Upper bound of the distribution. Inclusive for integrals, exclusive for floating‑point types. |

---

## Returns

| Type | Description                                                                                   |
|:----:|:----------------------------------------------------------------------------------------------|
| `T`  | A random value of type `T` drawn uniformly from the specified interval.                      |

---

## Exceptions / Errors

### Compile‑time Errors
- **`static_assert`**  
  Fires if `T` is neither an integral nor a floating‑point type:
  ```cpp
  static_assert(!sizeof(T*),
                "T must be an integral or floating point type.");
  ```

### Runtime Exceptions
- **`std::invalid_argument`**  
  Thrown by the underlying distribution constructors if `min > max`.  
- **Exceptions from `getRng()` initialization**  
  e.g. `std::system_error` (or implementation‑defined) if the underlying entropy source cannot be accessed during seeding.

---

## Examples

### Example 1: Rolling a Fair Six‑Sided Die

```cpp
#include <iostream>

// Returns an integer in [1, 6]
int rollDie() {
    return random<int>(1, 6);
}

int main() {
    for (int i = 1; i <= 5; ++i) {
        std::cout << "Roll #" << i << ": " << rollDie() << "\n";
    }
    return 0;
}
```

### Example 2: Generating a Random Double in [0.0, 1.0)

```cpp
#include <iostream>

// Returns a double in [0.0, 1.0)
double randomUnit() {
    return random<double>(0.0, 1.0);
}

int main() {
    std::cout << "Random [0,1): " << randomUnit() << "\n";
    return 0;
}
```

### Example 3: Offset in a Floating‑Point Range

```cpp
#include <iostream>

// Returns a random offset between -0.5 and +0.5
double jitter() {
    return random<double>(-0.5, 0.5);
}

int main() {
    std::cout << "Jitter offset: " << jitter() << "\n";
    return 0;
}
```

---

## Notes

- **Compile‑Time Dispatch**  
  Utilizes `if constexpr` (C++17+) to select between integer and real distributions without runtime overhead.
- **Distribution Ranges**  
  - Integral types ⇒ **inclusive** lower and upper bounds.  
  - Floating‑point types ⇒ **inclusive** lower bound, **exclusive** upper bound.
- **Thread Safety**  
  - `getRng()`’s one‑time initialization is thread‑safe (C++11 and later).  
  - Concurrent access to the same engine instance is **not** inherently safe; protect with a mutex or use thread‑local engines if needed.
- **Header Dependencies**  
  Ensure inclusion of:
  ```cpp
  #include <random>
  #include <type_traits>
  // plus the header declaring getRng()
  ```
- **Caution on Seeding**  
  If the underlying entropy source (`std::random_device`) is unavailable, `getRng()` behavior is implementation‑defined and may yield deterministic sequences.

---

## Dependency

### `getRng()`

Returns a reference to a shared, lazily‑initialized `std::mt19937_64` engine seeded once via `std::random_device`. See the `getRng` documentation for full details on seeding, lifetime, and thread‑safety.