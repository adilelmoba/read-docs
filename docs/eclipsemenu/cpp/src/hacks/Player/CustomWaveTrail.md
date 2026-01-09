# $modify

# `$modify(WaveTrailSizePLHook, PlayLayer)`

```cpp
class $modify(WaveTrailSizePLHook, PlayLayer) {
    ADD_HOOKS_DELEGATE("player.customwavetrail.outline")
    
    void resetLevel() {
        s_currentStreak = nullptr;
        s_currentStreak2 = nullptr;
        PlayLayer::resetLevel();
    }
};
```

---

## Overview

The `$modify(WaveTrailSizePLHook, PlayLayer)` class uses a modification‐hook macro to inject custom behavior into the `PlayLayer::resetLevel()` method. Its primary purpose is to clear out two static streak pointers (`s_currentStreak` and `s_currentStreak2`) used by the WaveTrail outline system before delegating back to the original `PlayLayer::resetLevel()`. This ensures that any custom wave‐trail outline is fully reset at the start of each new level.

---

## Hook Declaration

| Macro / Hook Call                 | Description                                                |
|-----------------------------------|------------------------------------------------------------|
| `ADD_HOOKS_DELEGATE("player.customwavetrail.outline")` | Registers this hook under the ID `"player.customwavetrail.outline"` to be invoked whenever `PlayLayer::resetLevel()` is called. |

---

## Method Summary

### `void resetLevel()`

Clear the global streak pointers and then invoke the original level‐reset logic.

```cpp
void resetLevel();
```

| Aspect       | Details                                                                                     |
|--------------|---------------------------------------------------------------------------------------------|
| **Purpose**  | Reset static wave‐trail outline streaks (`s_currentStreak`, `s_currentStreak2`) and call the base class implementation of `resetLevel()`. |
| **Signature**| `void resetLevel()`                                                                         |
| **Scope**    | Public (injected into `PlayLayer`)                                                         |

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | No arguments |

---

## Returns

This method does **not** return a value.

| Return Type | Description                    |
|-------------|--------------------------------|
| `void`      | Performs its operations in-place. |

---

## Exceptions / Errors

This hook does not throw any C++ exceptions under normal operation.  
However, be mindful of the following:

- **Null­-checking**: Ensure no other code assumes `s_currentStreak` or `s_currentStreak2` remain valid immediately after `resetLevel()`.
- **Hook ordering**: If multiple hooks override `resetLevel()`, verify that the call order between them and the base class is correct.

---

## Examples

### Example 1: Basic Plugin Integration

Register the hook so that the wave‐trail streaks are cleared at each level start:

```cpp
// In your plugin initialization file (e.g., MyPlugin.cpp):
#include "PlayLayerModifyMacros.h"

class MyPlugin {
public:
    static void initialize() {
        // Register the WaveTrailSizePLHook modification
        g_add_hook<$modify(WaveTrailSizePLHook, PlayLayer)>();
    }
};

// Plugin entry point
extern "C" void load() {
    MyPlugin::initialize();
}
```

### Example 2: Chaining Multiple Hooks on `resetLevel()`

You can combine this hook with other modifications to `PlayLayer::resetLevel()`.  
Here, we reset the streaks **and** set a custom wave‐trail color before proceeding:

```cpp
// First hook: Clears streaks
class $modify(WaveTrailSizePLHook, PlayLayer) {
    ADD_HOOKS_DELEGATE("player.customwavetrail.outline")
    void resetLevel() {
        s_currentStreak = nullptr;
        s_currentStreak2 = nullptr;
        PlayLayer::resetLevel();
    }
};

// Second hook: Applies a red outline color
class $modify(WaveTrailColorPLHook, PlayLayer) {
    ADD_HOOKS_DELEGATE("player.customwavetrail.color")
    void resetLevel() {
        // Reset streak pointers first
        PlayLayer::resetLevel();
        // Then override the outline color
        WaveTrailManager::get()->setOutlineColor({255, 0, 0, 255});
    }
};

// Plugin init
extern "C" void load() {
    g_add_hook<$modify(WaveTrailSizePLHook, PlayLayer)>();
    g_add_hook<$modify(WaveTrailColorPLHook, PlayLayer)>();
}
```

---

## Notes

- **Macro Magic**:  
  The `$modify` macro and `ADD_HOOKS_DELEGATE` are part of a hooking framework that patches `PlayLayer` at runtime. Ensure you include the proper headers and link against the hooking library.

- **Static Variables**:  
  `s_currentStreak` and `s_currentStreak2` are presumed to be static members in the `WaveTrail` or `PlayLayer` codebase. Resetting them to `nullptr` prevents any dangling‐pointer access when a new level begins.

- **Order of Invocation**:  
  Always call `PlayLayer::resetLevel()` at the appropriate time in your override to avoid skipping core reset logic. In this hook, we clear the streaks **before** calling the base method.

- **Thread Safety**:  
  If your game engine or plugin system uses multiple threads, make sure access to `s_currentStreak` and `s_currentStreak2` is properly synchronized. This hook assumes single‐threaded execution during level reset.

---

*— End of Documentation*

# drawPolygon

# `drawPolygon`

---

## Overview

`drawPolygon` is a custom override of `CCDrawNode::drawPolygon` that adds a glowing/blurred outline effect around the player's wave‐trail polygon.  When drawing the active wave trail (identified by global pointers `s_currentStreak` or `s_currentStreak2`) with a fully opaque white fill, it renders one or more glow layers behind the filled polygon.  In all other cases (non‐active trail or non‐opaque white fill), it simply delegates to the base class implementation.

---

## Function Signature

```cpp
bool drawPolygon(
    cocos2d::CCPoint*                 verts,
    unsigned int                     count,
    const cocos2d::ccColor4F&        fillColor,
    float                            borderWidth,
    const cocos2d::ccColor4F&        borderColor
);
```

---

## Parameters

| Parameter    | Type                     | Description                                                                                                                                                 |
|--------------|--------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `verts`      | `cocos2d::CCPoint*`      | Pointer to an array of `count` points (`CCPoint`) describing the vertices of the polygon in local coordinates.                                              |
| `count`      | `unsigned int`           | Number of vertices in the `verts` array. **Must be ≥ 4** to safely draw the top and bottom segments; otherwise, out‐of‐bounds access will occur.             |
| `fillColor`  | `const ccColor4F&`       | Fill color (RGBA) for the polygon interior.  If this color is white (`r=1`, `g=1`, `b=1`) **and** `a==1`, the glow effect may be applied; otherwise, fallback. |
| `borderWidth`| `float`                  | Thickness of the polygon border when falling back to the standard `drawPolygon` rendering.                                                                  |
| `borderColor`| `const ccColor4F&`       | Color (RGBA) of the polygon border when falling back to the standard `drawPolygon`.                                                                         |

---

## Return Value

- **`bool`**  
  Returns the same boolean result as `CCDrawNode::drawPolygon`:  
  - `true` if the polygon (and any outline/glow layers) was successfully queued for drawing.  
  - `false` if the underlying draw call failed or if an early‐return condition is met.

---

## Behavior & Flow

1. **Early Fallback Conditions**  
   If **either**  
   - The fill color is white with non‑opaque alpha (`fillColor.r == 1 && fillColor.g == 1 && fillColor.b == 1 && fillColor.a != 1`),  
   - **OR** this node is *not* the current wave trail (`s_currentStreak != this && s_currentStreak2 != this`),  
   
   then simply call and return:
   ```cpp
   return CCDrawNode::drawPolygon(verts, count, fillColor, borderWidth, borderColor);
   ```

2. **Retrieve Outline Configuration**  
   ```cpp
   auto color      = config::get<"player.customwavetrail.outline.color", gui::Color>(gui::Color::BLACK);
   auto width      = config::get<"player.customwavetrail.outline.stroke", float>(2.0f);
   int  glowLayers = config::get<"player.customwavetrail.outline.blur", int>(0);
   ```
   - `color`      &rarr; Outline (glow) color, default black.
   - `width`      &rarr; Base stroke width for the outline.
   - `glowLayers` &rarr; Number of blur layers to draw (0 = no blur).

3. **Setup Blending & Z‐Order**  
   ```cpp
   this->setBlendFunc(cocos2d::CCSprite::create()->getBlendFunc());
   this->setZOrder(-1);  // draw behind the filled polygon
   ```

4. **No‐Glow Path (`glowLayers == 0`)**  
   - Copy the four polygon vertices into a temporary vector.
   - Offset the top and bottom edges by a fixed amount calculated from `width`.
   - Draw two segments (top & bottom edges) using `drawSegment`.
   - Finally, fall back to the standard polygon draw for fill + border:
     ```cpp
     return CCDrawNode::drawPolygon(verts, count, fillColor, borderWidth, borderColor);
     ```

5. **Glow Path (`glowLayers > 0`)**  
   For each glow layer `i` in `[0, glowLayers)`:
   - Increase the stroke width:  
     `layerWidth = width * (1.0f + i * 0.8f)`
   - Compute a decaying opacity factor:  
     `opacity    = std::max(0.05f, 0.8f * pow(0.7f, i))`
   - Modulate the outline color’s alpha by `opacity`.
   - Copy and offset the vertices (top & bottom edges) by `layerWidth`.
   - Draw the two segments for this layer.
   - After all glow layers, call the base `drawPolygon` to render the fill and border.

---

## Exceptions / Error Conditions

- **Out‐of‐Bounds Access**  
  The code assumes at least 4 vertices (`verts[0]` through `verts[3]`).  If `count < 4`, you will experience undefined behavior (invalid memory access).
- **Null `verts` Pointer**  
  Passing `nullptr` for `verts` is invalid and will crash.
- **Configuration Fallbacks**  
  Missing or malformed config values simply result in default values (`BLACK`, `2.0f`, `0`).

---

## Practical Examples

### Example 1: Simple Custom Polygon (No Glow)

```cpp
// A trapezoid shape
cocos2d::CCPoint trapezoid[4] = {
    { -50,   0 },
    {  50,   0 },
    {  40,  40 },
    { -40,  40 }
};

// Semi-transparent white fill triggers fallback (no glow)
cocos2d::ccColor4F fill   = {1, 1, 1, 0.5f};  
cocos2d::ccColor4F border = {0, 0, 0, 1};      // black border
float borderWidth = 3.0f;

bool ok = myDrawNode->drawPolygon(trapezoid, 4, fill, borderWidth, border);
if (!ok) {
    CCLOG("drawPolygon failed for simple trapezoid");
}
```

### Example 2: Player Wave Trail with Glow

First, configure your blur/glow in your settings (or code):
```ini
# config.ini (or programmatically)
player.customwavetrail.outline.color = 0.2,0.8,1.0,1.0   # cyan-blue outline
player.customwavetrail.outline.stroke =  3.0            # base stroke width
player.customwavetrail.outline.blur   =  5              # 5 glow layers
```

Then, when drawing your wave polygon:
```cpp
// A rectangular wave segment
float w = 150, h = 80;
cocos2d::CCPoint waveVerts[4] = {
    {-w/2, 0}, { w/2, 0},
    { w/2, h}, {-w/2, h}
};

// Fully opaque white fill → triggers custom glow outline
cocos2d::ccColor4F fillColor   = {1, 1, 1, 1};
cocos2d::ccColor4F fallbackBorder = {1, 1, 1, 0.6f};
float fallbackBorderWidth = 1.5f;

// This call will draw the glow layers + the filled polygon
myDrawNode->drawPolygon(waveVerts, 4, fillColor, fallbackBorderWidth, fallbackBorder);
```

---

## Notes & Considerations

- **Active Wave‐Trail Only**  
  The glow effect runs *only* if this node equals `s_currentStreak` or `s_currentStreak2` *and* the fill color is fully opaque white.
- **Limited Edge Outlining**  
  Only the “top” and “bottom” polygon edges (indices `(0,3)` and `(1,2)`) are outlined to mimic a horizontal wave trail effect.
- **Z‐Order**  
  By forcing `ZOrder = -1`, the glow/outline is guaranteed to render behind the filled polygon.
- **Performance Impact**  
  Each glow layer issues two `drawSegment` calls.  Large `glowLayers` can degrade performance on low‐end devices.
- **Extending to N‑Gons**  
  Currently hard‑coded to offset only 4 points.  To support arbitrary polygons, generalize the offset logic across all edges.
- **Blending**  
  It adopts the blend function from a fresh `CCSprite` to ensure smooth alpha blending for glow.

---

*End of Documentation*

# getId

# `getId`

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Overview

The `getId` member function returns a unique, human-readable identifier for the implementing class—in this case, the “Custom Wave Trail” effect. It overrides a virtual method from the base class/interface and is marked `[[nodiscard]]` to encourage users not to ignore the returned identifier. This ID can be used for logging, debugging, serialization, or run‑time type checks.

---

## Parameters

This function takes **no parameters**.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | No input parameters. |

---

## Returns

| Type         | Description                                                                                          |
|--------------|------------------------------------------------------------------------------------------------------|
| `const char*`| A pointer to a null‑terminated string literal `"Custom Wave Trail"`. The pointer remains valid for the lifetime of the program. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It simply returns a compile‑time string literal.

---

## Examples

### Example 1: Printing the Trail ID

```cpp
#include <iostream>

// Assume CustomWaveTrail inherits from some IEffect or ITrail interface
CustomWaveTrail trail;
std::cout << "Trail Identifier: " << trail.getId() << std::endl;
// Output: Trail Identifier: Custom Wave Trail
```

### Example 2: Comparing Identifiers

```cpp
#include <cstring>
#include <iostream>

CustomWaveTrail trail;
if (std::strcmp(trail.getId(), "Custom Wave Trail") == 0) {
    std::cout << "Matched the custom wave trail!" << std::endl;
} else {
    std::cout << "Different trail effect." << std::endl;
}
```

---

## Notes

- **`[[nodiscard]]` attribute**:
  - Signals to the compiler (and to readers) that the return value should not be ignored.
  - Helps prevent accidental discarding of the ID, which might be critical for correct operation.
- **`override` specifier**:
  - Ensures this method matches a virtual declaration in the base class or interface. The compiler will emit an error if signatures do not align.
- **String literal lifetime**:
  - The returned pointer points to static storage (a string literal), so it is valid throughout the program’s execution.
  - Do **not** attempt to `delete` or `free` this pointer.
- **Thread safety**:
  - Reading a static string literal is inherently thread‑safe. No synchronization is required for `getId()`.
- **Use cases**:
  - Logging and debugging (e.g., tagging log entries with the trail’s ID).
  - Run‑time type or feature switches (e.g., comparing `getId()` to known values).
  - Serialization or configuration dumps to identify which effect is in use.

---

*End of documentation for `getId`.*


# init

# `init()`

---

## Overview

The `init()` method initializes and registers the **Custom Wave Trail** settings for the player under the “Player” GUI tab. It performs two primary tasks:

1. **Default Configuration Setup**  
   Uses `config::setIfEmpty(...)` to ensure that sensible default values for all wave‐trail options are present in the configuration store, without overwriting any existing user settings.
2. **GUI Registration**  
   Locates the “Player” menu tab (`"tab.player"`) and adds a top‐level toggle (`"player.customwavetrail"`) along with nested sub‑options (pulse, scale, rainbow, custom color, outline, etc.) to allow the end‑user to fine‑tune the wave‑trail effect.

This method overrides a base‐class or framework initialization hook (hence the `override` keyword) and is typically invoked once during module/plugin startup.

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

```cpp
void
```

This function does **not** return a value.

---

## Exceptions / Error Conditions

This method does not explicitly throw exceptions. However, possible runtime failures include:

- **Null GUI Tab**  
  If `gui::MenuTab::find("tab.player")` fails (e.g., GUI subsystem not yet initialized or the tab identifier is invalid), then `tab` may be `nullptr`. Subsequent calls to `tab->addToggle(...)` will then lead to undefined behavior (likely a crash).  
  **Mitigation**: Ensure the GUI framework is fully initialized and `"tab.player"` exists before calling `init()`.

- **Missing Headers**  
  The code uses `FLT_MAX` (from `<cfloat>`). Omitting this header may cause a compilation error on some platforms.

---

## Examples

### Example 1: Overriding `init()` in a Module

Below is a typical pattern for integrating this initialization into a custom module or plugin. The framework will call `init()` at startup to populate the settings UI and default config values.

```cpp
// CustomWaveTrailModule.h
#include "IModule.h"
#include "MenuTab.h"
#include "Config.h"
#include <cfloat>

class CustomWaveTrailModule : public IModule {
public:
    CustomWaveTrailModule()
        : IModule("Custom Wave Trail", Category::PLAYER)
    {}

protected:
    void init() override {
        // Ensure base‐class init is called (if required by your framework)
        IModule::init();

        // Set up default config values and GUI elements
        auto tab = gui::MenuTab::find("tab.player");

        config::setIfEmpty("player.customwavetrail.pulse",      true);
        config::setIfEmpty("player.customwavetrail.scale",      1.0f);
        config::setIfEmpty("player.customwavetrail.speed",      0.5f);
        config::setIfEmpty("player.customwavetrail.saturation",100.0f);
        config::setIfEmpty("player.customwavetrail.value",     100.0f);
        config::setIfEmpty("player.customwavetrail.color",      gui::Color::WHITE);
        config::setIfEmpty("player.customwavetrail.outline.color", gui::Color::BLACK);
        config::setIfEmpty("player.customwavetrail.outline.stroke", 2.0f);
        config::setIfEmpty("player.customwavetrail.outline.blur",   0);

        tab->addToggle("player.customwavetrail")
           ->handleKeybinds()
           ->setDescription("Enable custom wave trail on your player")
           ->addOptions([](auto options) {
               options->addToggle("player.customwavetrail.pulse");
               options->addInputFloat("player.customwavetrail.scale", 0.0f,   25.0f, "%.2f");
               options->addToggle("player.customwavetrail.rainbow")
                      ->addOptions([](auto opt) {
                          opt->addInputFloat("player.customwavetrail.speed",       0.0f, FLT_MAX, "%.2f");
                          opt->addInputFloat("player.customwavetrail.saturation",  0.0f, 100.0f, "%.2f");
                          opt->addInputFloat("player.customwavetrail.value",       0.0f, 100.0f, "%.2f");
                      });
               options->addToggle("player.customwavetrail.customcolor")
                      ->addOptions([](auto opt) {
                          opt->addColorComponent("player.customwavetrail.color");
                      });
               options->addToggle("player.customwavetrail.outline")
                      ->addOptions([](auto opt) {
                          opt->addInputFloat("player.customwavetrail.outline.stroke", 0.0f, 10.0f, "%.2f");
                          opt->addInputInt(  "player.customwavetrail.outline.blur",   0,    32);
                          opt->addColorComponent("player.customwavetrail.outline.color");
                      });
           });
    }
};

// Somewhere in your module registration pipeline
static CustomWaveTrailModule s_CustomWaveTrailModule;
```

---

### Example 2: Retrieving and Applying the Configuration at Runtime

After `init()` has been called and the user has adjusted settings via the GUI (or a config file), you can fetch these values in your rendering/update loop to actually draw the custom wave trail.

```cpp
// WaveTrailRenderer.cpp
#include "Config.h"
#include "ColorUtils.h"

void WaveTrailRenderer::render(const Player& player) {
    // 1) Master toggle
    if (!config::get<bool>("player.customwavetrail"))
        return;

    // 2) Core settings
    bool  pulseEnabled = config::get<bool>("player.customwavetrail.pulse");
    float scale        = config::get<float>("player.customwavetrail.scale");

    // 3) Determine trail color
    gui::Color trailColor;
    if (config::get<bool>("player.customwavetrail.rainbow")) {
        float speed = config::get<float>("player.customwavetrail.speed");
        float sat   = config::get<float>("player.customwavetrail.saturation");
        float val   = config::get<float>("player.customwavetrail.value");
        trailColor = ColorUtils::rainbow(player.getTimeAlive(), speed, sat, val);
    }
    else if (config::get<bool>("player.customwavetrail.customcolor")) {
        trailColor = config::get<gui::Color>("player.customwavetrail.color");
    }
    else {
        trailColor = gui::Color::WHITE;  // Fallback
    }

    // 4) Outline (optional)
    if (config::get<bool>("player.customwavetrail.outline")) {
        float stroke       = config::get<float>("player.customwavetrail.outline.stroke");
        int   blur         = config::get<int>("player.customwavetrail.outline.blur");
        gui::Color outline = config::get<gui::Color>("player.customwavetrail.outline.color");
        drawOutlineTrail(player.position(), scale, stroke, blur, outline);
    }

    // 5) Finally draw the wave trail
    drawWaveTrail(player.position(), scale, pulseEnabled, trailColor);
}
```

---

## Notes

- **`config::setIfEmpty` Behavior**  
  Ensures defaults are only applied if the key is not already present in the configuration store. This prevents overwriting user preferences on subsequent launches.
- **GUI Hierarchy**  
  All sub‑options (`pulse`, `scale`, `rainbow`, `customcolor`, `outline`) are nested under the main `"player.customwavetrail"` toggle. They automatically appear or hide based on their parent toggle state, thanks to the fluent interface provided by `addToggle()->addOptions(...)`.
- **C++11 Lambdas**  
  The code uses inline lambdas to build nested option blocks. Make sure your project is compiled with C++11 (or later) support.
- **Value Ranges**  
  | Key                                                        | Range                  | Format    |
  |:-----------------------------------------------------------|:-----------------------|:----------|
  | `player.customwavetrail.scale`                             | 0.0 … 25.0             | `"%.2f"`  |
  | `player.customwavetrail.speed` (rainbow)                   | 0.0 … FLT_MAX          | `"%.2f"`  |
  | `player.customwavetrail.saturation`, `value` (rainbow)      | 0.0 … 100.0            | `"%.2f"`  |
  | `player.customwavetrail.outline.stroke`                    | 0.0 … 10.0             | `"%.2f"`  |
  | `player.customwavetrail.outline.blur`                      | 0 … 32                 | —         |
- **Dependencies**  
  - **GUI**: `gui::MenuTab`, `gui::Color`, and related menu‑building helpers  
  - **Config**: `config::setIfEmpty<T>`, `config::get<T>`  
  - **Headers**: `<cfloat>` for `FLT_MAX`
- **Error Handling**  
  No explicit checks are performed for `nullptr` or config errors. In a production environment, you may wish to add guard clauses around `MenuTab::find(...)` and validate config reads.

---

*End of documentation.*

# newVerts

```markdown
# `newVerts`

---

## Overview

`newVerts` is a utility function that allocates and returns a contiguous array of 2D points (`CCPoint`) wrapped in a `std::vector`. It is typically used when you need to create a buffer of vertex positions (e.g., for meshes, polygons, polylines, or other custom geometry) of a predetermined size, with each point default‑initialized to the origin `(0,0)`.

---

## Function Signature

```cpp
#include <vector>
#include "CCPoint.h"  // or wherever CCPoint is defined

/**
 * @brief Creates a new vector of default-initialized CCPoint objects.
 * @param count The number of CCPoint instances to allocate.
 * @return std::vector<CCPoint> A vector containing `count` default-constructed CCPoint elements.
 * @throws std::bad_alloc If memory allocation for the vector fails.
 */
std::vector<CCPoint> newVerts(std::size_t count);
```

---

## Parameters

| Name    | Type           | Description                                          |
|:--------|:---------------|:-----------------------------------------------------|
| `count` | `std::size_t`  | Number of vertices (`CCPoint` objects) to create. If zero, the function returns an empty vector. |

---

## Returns

**Type:** `std::vector<CCPoint>`

A `std::vector` containing exactly `count` default-constructed `CCPoint` instances. Each `CCPoint` in the returned vector will have its `x` and `y` coordinates initialized to `0.0f` unless `CCPoint` provides a different default constructor.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if the underlying memory allocation for the vector fails (e.g., due to insufficient system memory).

- **`std::length_error`**  
  May be thrown by `std::vector` if `count` is exceedingly large (exceeding `vector::max_size()`), depending on the STL implementation.

---

## Examples

### Example 1: Creating a Quad (Rectangle) Buffer

```cpp
#include <iostream>
#include "CCPoint.h"

int main() {
    // Allocate space for 4 vertices
    std::vector<CCPoint> quad = newVerts(4);

    // Define the corners of a unit square
    quad[0] = CCPoint{ 0.0f, 0.0f };
    quad[1] = CCPoint{ 1.0f, 0.0f };
    quad[2] = CCPoint{ 1.0f, 1.0f };
    quad[3] = CCPoint{ 0.0f, 1.0f };

    // Print out points
    for (std::size_t i = 0; i < quad.size(); ++i) {
        std::cout << "Vertex " << i << ": (" 
                  << quad[i].x << ", " << quad[i].y << ")\n";
    }

    return 0;
}
```

### Example 2: Dynamic Circle Approximation

```cpp
#include <cmath>
#include <vector>
#include "CCPoint.h"

// Approximates a circle by sampling 'segments' points on its circumference
std::vector<CCPoint> makeCircle(float radius, unsigned int segments) {
    auto verts = newVerts(segments);
    const float angleStep = 2.0f * static_cast<float>(M_PI) / segments;

    for (unsigned int i = 0; i < segments; ++i) {
        float theta       = i * angleStep;
        verts[i].x        = radius * std::cos(theta);
        verts[i].y        = radius * std::sin(theta);
    }
    return verts;
}
```

---

## Notes

- **Default Initialization**  
  This function calls the `std::vector(count)` constructor, which in turn default‑constructs each `CCPoint`. Make sure `CCPoint` has a proper default constructor (typically setting `x = 0`, `y = 0`).

- **Performance**  
  By reserving and constructing all elements up front, you avoid repeated reallocations when building a buffer of known size.

- **Zero Count**  
  Passing `count = 0` returns an empty vector. There is no runtime error in this case.

- **Alternative Patterns**  
  If you need to initialize vertices with non‑zero values immediately, consider using:
  ```cpp
  std::vector<CCPoint> customVerts = {
      {x0, y0}, {x1, y1}, /* ... */
  };
  ```
  or calling `.reserve(count)`/`.emplace_back(...)` in a loop instead of default‑constructing.

---

*End of documentation.*
```

# newVerts

# `newVerts`

## Overview
`newVerts` is a utility function that creates and returns a `std::vector<CCPoint>` pre‐allocated with a specified number of default‐initialized `CCPoint` elements. This is useful when you know in advance how many points you need and want to avoid repeated allocations or push‐backs.

---

## Function Signature
```cpp
#include <vector>

// Forward declaration of CCPoint (commonly from Cocos2d‑x)
struct CCPoint { float x, y; };

/// Creates a vector of CCPoint instances with a given initial size.
/// @param count Number of CCPoint objects to allocate.
/// @return A std::vector<CCPoint> containing `count` default‐initialized points.
std::vector<CCPoint> newVerts(std::size_t count);
```

---

## Parameters

| Name    | Type             | Description                                                   |
|:-------:|:----------------:|:--------------------------------------------------------------|
| `count` | `std::size_t`    | The number of `CCPoint` instances to allocate in the vector.  |

---

## Returns

| Type                    | Description                                                                         |
|:-----------------------:|:------------------------------------------------------------------------------------|
| `std::vector<CCPoint>`  | A vector containing exactly `count` default‐initialized `CCPoint` objects.          |

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if memory allocation for the vector fails.

---

## Examples

### Example 1: Creating a Fixed‐Size Point Buffer
```cpp
#include <iostream>
#include <vector>

// Assume CCPoint is defined as:
struct CCPoint { float x, y; };

std::vector<CCPoint> newVerts(std::size_t count);

int main() {
    // Pre‐allocate space for 100 points
    auto points = newVerts(100);

    std::cout << "Allocated " << points.size() << " points.\n";
    return 0;
}
```

### Example 2: Dynamically Determining Size
```cpp
#include <cmath>
#include <vector>

// CCPoint from the game engine
struct CCPoint { float x, y; };

std::vector<CCPoint> newVerts(std::size_t count);

int main() {
    // Suppose we want one point for each degree in a circle
    const std::size_t degrees = 360;
    auto circlePoints = newVerts(degrees);

    for (std::size_t i = 0; i < degrees; ++i) {
        float rad = static_cast<float>(i) * (3.14159265f / 180.0f);
        circlePoints[i].x = std::cos(rad);
        circlePoints[i].y = std::sin(rad);
    }

    // circlePoints now contains 360 points around the unit circle
    return 0;
}
```

---

## Notes

- **Default Initialization**  
  Each `CCPoint` in the returned vector is default‐initialized (i.e., their `x` and `y` members have indeterminate values if `CCPoint` is a POD type, or zero/constructor values if defined accordingly). You must assign meaningful coordinates before use.
  
- **Performance**  
  Pre-allocating with a known size avoids repeated memory reallocations when filling the vector. This can significantly improve performance in tight loops or real-time applications (e.g., rendering, physics).

- **Thread Safety**  
  The function itself is thread-safe as it does not use any shared state. However, concurrent writes to the returned vector must be synchronized externally.

- **Compatibility**  
  This function relies only on the C++ Standard Library and a simple `CCPoint` type. It should compile in any C++11 (or later) environment.

---

*End of Documentation*

# resetLevel

# `resetLevel`

Resets the current level state by clearing internal streak trackers and delegating to the base class’s level‐reset logic.

---

## Overview

The `resetLevel` method is responsible for reinitializing the play‐layer’s streak tracking pointers (`s_currentStreak` and `s_currentStreak2`) to `nullptr` (or `NULL`) and then calling the base class implementation (`PlayLayer::resetLevel()`) to perform any additional level reset tasks (timers, scores, level geometry, etc.). This ensures that all per‐level persistent data is cleanly reset before a new attempt or replay begins.

---

## Declaration

```cpp
// In your custom PlayLayer subclass
void resetLevel();
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `void`      | This function does not return a value. |

---

## Exceptions / Error Handling

This method does **not** throw exceptions. However, ensure that:

- Any code that relies on `s_currentStreak` or `s_currentStreak2` checks for nullity after `resetLevel` is called.
- The base class implementation (`PlayLayer::resetLevel()`) does not have preconditions that are invalidated by resetting the streak pointers.

---

## Usage Examples

Below are two practical examples illustrating how and when to call `resetLevel`.

### Example 1: Restarting the Level on Player Death

When the player character’s health reaches zero and the game transitions to a “Game Over” screen, you might want to reset the level immediately before showing the retry dialog.

```cpp
void MyPlayLayer::onPlayerDeath() {
    // Stop any ongoing music or animations.
    this->stopAllActions();
    
    // Reset streak trackers and layer state.
    this->resetLevel();

    // Show the retry dialog or menu.
    showRetryOverlay();
}
```

### Example 2: Resetting From a Menu Button

A “Restart Level” button in the in‐game menu can directly invoke `resetLevel()`.

```cpp
bool MyPlayLayer::onRestartButtonPressed(Ref* sender) {
    // Clear any UI overlays.
    this->hidePauseMenu();

    // Perform the reset.
    this->resetLevel();

    // Optionally resume the game loop.
    this->resume();
    return true;
}
```

---

## Notes

- **Pointer Reset**  
  `s_currentStreak` and `s_currentStreak2` are presumed to be static (or global) pointers used for tracking consecutive actions (e.g., hit streaks or combo multipliers). Setting them to `nullptr` ensures no stale data remains when a new level attempt begins.

- **Base Class Delegation**  
  This override calls `PlayLayer::resetLevel()`. Make sure that `PlayLayer` is indeed the direct parent class and that its `resetLevel()` implementation handles all other internal resets as needed (score, time, level geometry, etc.).

- **Thread Safety**  
  If your game engine supports multithreading, ensure that calls to `resetLevel()` are made on the main (game‐loop) thread or are protected by the appropriate synchronization primitives.

- **Subclass Extensions**  
  If you further subclass this layer and override `resetLevel()`, always call the immediate parent’s implementation (e.g., `SuperClass::resetLevel()`) to maintain the reset‐chain, unless you have a specific reason to suppress base behavior.

---

*Document version: 1.0.0*  
*Last updated: 2023-09-15*

# updateStroke

```markdown
# `void updateStroke(float dt)`

---
## Overview
`updateStroke` is an override of the base `HardStreak::updateStroke` routine that drives per‐frame updates for a player’s wave trail (“stroke”) in the game. In addition to the standard streak animation, this implementation adds:

1. **Dynamic Color Logic**  
   - *Rainbow mode* — automatically cycles through the spectrum.  
   - *Custom color mode* — uses a static color configured by the user.

2. **Pulse & Scale Control**  
   - Smoothly pulsates the trail’s thickness when enabled.  
   - Applies a fixed scale when pulsing is disabled.

3. **Single‐Instance Initialization**  
   - Ensures each player’s wave trail hook is registered once via the static pointers `s_currentStreak` and `s_currentStreak2`.

Finally, it delegates to the parent `HardStreak::updateStroke(dt)` to handle the core stroke‐drawing logic.

---
## Function Signature
```cpp
void updateStroke(float dt);
```

---
## Parameters

| Name | Type  | Description |
|:----:|:------|:------------|
| `dt`  | `float` | Delta time (in seconds) since the last frame. Used to advance animations smoothly. |

---
## Returns
`void` — This function does not return a value; it updates the internal state and delegates rendering to the base class.

---
## Exceptions / Errors
- **No explicit exceptions thrown.**  
- If your `config::get<…>` calls rely on missing or malformed configuration entries, they may trigger assertions or fall back to their default values. Ensure your configuration system is initialized before calling this method.

---
## Examples

### Example 1: Enabling Rainbow Wave Trail in a Mod
```cpp
// Somewhere in your initialization code:
config::set< "player.customwavetrail.rainbow", bool >(true);
config::set< "player.customwavetrail.speed",   float>(1.0f);
config::set< "player.customwavetrail.saturation", float>(80.0f);
config::set< "player.customwavetrail.value",      float>(80.0f);

// In your game-loop override or scheduled callback:
float deltaSeconds = getFrameDelta(); 
myCustomWaveTrail->updateStroke(deltaSeconds);
```

### Example 2: Using a Fixed Custom Color and Disabling Pulse
```cpp
// Configure a static color (light-blue) and disable pulsing:
config::set< "player.customwavetrail.customcolor", bool     >(true);
config::set< "player.customwavetrail.color",       gui::Color >(gui::Color(150, 200, 255));
config::set< "player.customwavetrail.pulse",       bool       >(false);
config::set< "player.customwavetrail.scale",       float      >(1.5f);

// Each frame, simply call updateStroke:
float dt = Director::getInstance()->getDeltaTime();
playerWaveTrail->updateStroke(dt);
```

---
## Notes & Implementation Details

1. **Color Selection**
   - **Rainbow mode** uses `utils::getRainbowColor(speed/10.f, saturation/100.f, value/100.f)` and then converts to a Cocos2d `ccColor3B`.
   - **Custom mode** pulls from a `gui::Color` struct and calls `.toCCColor3B()`.

2. **Pulsing Logic**
   - If pulsing is enabled (`player.customwavetrail.pulse == true`), the code adjusts `m_pulseSize` relative to the stored old pulse size, applying the configured scale factor only when it changes.
   - If pulsing is disabled, `m_pulseSize` is reset directly to the static scale value.

3. **One‐Time Hook Registration**
   - Static pointers `s_currentStreak` and `s_currentStreak2` track whether the primary wave‐trail instances for player1/player2 have been initialized.
   - The first time `updateStroke` is called on either player’s `m_waveTrail`, it re‑invokes `updateStroke(dt)` on that same trail to ensure the hook is fully applied, then sets the static pointer to avoid repeated work.

4. **Chaining to Base Class**
   - After all custom logic completes, the function calls `HardStreak::updateStroke(dt)` to perform the actual drawing and lifetime management of the streak segments.

5. **Performance Considerations**
   - Frequent `config::get` calls can incur lookup overhead. If you observe performance issues, consider caching the config values locally and only refreshing when the user changes settings.

---
*Documented & maintained by your friendly neighborhood software engineer.*
```