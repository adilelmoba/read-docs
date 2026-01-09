# activateStreak

# `activateStreak()`

```cpp
void activateStreak();
```

---

## Overview

`activateStreak` is a member function that triggers or resets the visual “streak” (trail) effect on a game object, but only when certain game‑state conditions are met. In essence, it:

1. **Guards** against running during level transitions, in-editor mode, or when the object is hidden.
2. **Flags** the object’s current trail to fade out.
3. **If** the object is a “dart,” repositions, fully‑opaques, and resumes its wave‑trail effect.

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns

```cpp
void
```

This method does **not** return a value.

---

## Exceptions / Errors

- **No C++ exceptions** are thrown by this function.
- **Undefined behavior** may occur if:
  - `m_waveTrail` is null when `m_isDart == true`.
  - `utils::get<GameManager>()` or its `m_editorEnabled` member is invalid/uninitialized.
- It is the caller’s responsibility to ensure game objects and subsystems are properly initialized before invoking this method.

---

## Examples

### Example 1 – Activating a Player’s Streak

```cpp
// Suppose 'player' is a valid pointer to your Player or Sprite subclass.
Player* player = level->getPlayer();
player->activateStreak();
// Result: If the player is visible, not in editor mode, and the level
//         isn’t flipping, the trail begins fading out. If the player
//         is a dart, the wave trail is reset and resumed.
```

### Example 2 – Batch Activation in a Game‑Loop

```cpp
// In your game-update loop, you might conditionally trigger streaks:
for (auto& entity : level->getEntities()) {
    if (entity->shouldShowTrail()) {
        entity->activateStreak();
    }
}
```

---

## Notes

- **Early‑exit guards**  
  ```cpp
  if (this->levelFlipping()) return;
  if (utils::get<GameManager>()->m_editorEnabled) return;
  if (this->m_isHidden) return;
  ```
  These checks ensure the streak effect is only activated in normal gameplay when visible.

- **Fade‑out trigger**  
  ```cpp
  this->m_fadeOutStreak = true;
  ```
  Marks the existing trail so that rendering logic will smoothly fade it out over time.

- **Dart‑specific wave trail**  
  ```cpp
  if (this->m_isDart) {
      auto pos = this->getPosition();
      this->m_waveTrail->m_currentPoint = pos;
      this->m_waveTrail->stopAllActions();
      this->m_waveTrail->setOpacity(255);
      this->m_waveTrail->resumeStroke();
  }
  ```
  - Retrieves the object’s world position and assigns it as the new start point.
  - Halts any in‑flight actions on the wave trail.
  - Forces full opacity (255) so the trail is visible instantly.
  - Resumes the stroke to draw a fresh wave.

- **Commented code**  
  ```cpp
  // m_regularTrail->resumeStroke();
  ```
  Suggests legacy support for a “regular” trail type that is currently disabled.

- **Thread‑safety & performance**  
  This method is intended to be called on the main/game thread within your update/render cycle. Avoid calling it from worker threads without proper synchronization.

# activateStreak

# `activateStreak`

---

## Overview

`activateStreak` is a member function that enables and initializes the visual “streak” (or trail) effect behind a Dart-type player object in the game.  
- If called on a non-Dart player, it falls back to the base `PlayerObject::activateStreak()` implementation.  
- It early‑outs when the level is flipping, the in‑game editor is enabled, or the object is hidden.  
- On successful activation (and if the object is indeed a Dart), it resets and resumes the Dart’s wave‑trail effect.  

---

## Declaration

```cpp
void activateStreak();
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Return Value

| Type | Description           |
|:----:|:----------------------|
| void | No return value.      |

---

## Behavior & Side Effects

1. **Non-Dart Objects**  
   If `m_isDart` is `false`, the call is forwarded to the base class implementation:
   ```cpp
   PlayerObject::activateStreak();
   ```
2. **Early Exits**  
   The streak will **not** activate if **any** of the following conditions hold:
   - The level is currently flipping (`levelFlipping() == true`).
   - The in‑game editor is enabled (`GameManager::m_editorEnabled == true`).
   - The object is hidden (`m_isHidden == true`).
3. **Dart Streak Initialization**  
   When all checks pass and `m_isDart == true`, the function:
   - Sets `m_fadeOutStreak` to `true` to indicate the streak should later fade out.
   - Captures the current position of the Dart.
   - Resets the internal trail (`m_waveTrail`) to that position.
   - Stops any running actions on the trail, makes it fully opaque, and then resumes drawing the stroke.

---

## Exceptions / Errors

This function does **not** throw exceptions and does not report errors. It relies on internal state checks (`m_isDart`, `levelFlipping()`, etc.) to determine whether to proceed.

---

## Usage Examples

### Example 1: Basic Dart Streak Activation

```cpp
// Assume `dartPlayer` is a pointer to a Dart object that has been spawned in the level.
dartPlayer->activateStreak();
// If conditions are met, the dart's wave trail will be reset and start rendering immediately.
```

### Example 2: Non‑Dart Player Fallback

```cpp
// Assume `cubePlayer` is a pointer to a Cube player object (not a dart).
cubePlayer->activateStreak();
// Since m_isDart == false for a cube, this calls PlayerObject::activateStreak().
```

### Example 3: Guarded by Game State

```cpp
// Inside your game loop or custom ability logic:
if (!gameManager->m_editorEnabled && !player->isHidden()) {
    player->activateStreak();
}
// Ensures we don’t accidentally activate a streak while editing or if the player is hidden.
```

---

## Notes

- **Double-Check `m_isDart`**  
  The function checks `m_isDart` twice: once to decide between the Dart and base implementation, and again before operating on the wave trail. While slightly redundant, this guards against unexpected state changes mid-execution.
  
- **Wave Trail Lifetime**  
  `m_waveTrail` must be a valid, initialized trail object. Calling `activateStreak` on a Dart whose `m_waveTrail` is `nullptr` or uninitialized will lead to undefined behavior.

- **Fade‑Out Coordination**  
  Setting `m_fadeOutStreak = true` flags the streak for later fade-out logic elsewhere in the update loop or effect manager. Ensure that fade-out code checks this flag to complete the visual effect.

- **Editor Mode**  
  The streak activation is suppressed in editor mode (`GameManager::m_editorEnabled`). This prevents visual artifacts while designing or testing levels.

---

*End of Documentation*

# deactivateStreak

```markdown
# `deactivateStreak`

---

## Overview

The `deactivateStreak` method gracefully fades out (deactivates) the visual streak/trail effect associated with an object. It ensures that the streak is only faded out once, and applies a fade-out duration that varies depending on whether sound‐ or particle‐based effects are enabled (`m_playEffects`). If the streak is already in the process of fading out, the call is a no-op.

---

## Method Signature

```cpp
void deactivateStreak(bool stop);
```

---

## Parameters

| Name | Type  | Description                                                                                                                                         |
|:----:|:-----:|:-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `stop` | `bool` | Indicates whether the underlying stroke/trail geometry should be immediately stopped after fading out. <br>**Note:** Currently this parameter is not used in the active code path (see **Notes**). |

---

## Return Value

This method does not return a value.

```cpp
void deactivateStreak(bool stop);
```

---

## Exceptions / Errors

This function does **not** throw exceptions and does not report error codes. Internally, it guards against redundant fade-out calls; if the streak is already faded out (`m_fadeOutStreak == false`), it simply returns.

---

## Usage Examples

Below are two practical examples showing how `deactivateStreak` might be used within a game-object or particle-system context.

### Example 1: Simple Deactivation

```cpp
// Assume `player` has an active streak effect.
// We only want to fade it out without immediately stopping the geometry.
player.deactivateStreak(false);
```

### Example 2: Deactivation With Immediate Stop (Future Behavior)

```cpp
// Assume `enemy` has a trail, and we want to flag an immediate stop
// once fade-out completes. The 'stop' flag is reserved for that intent.
enemy.deactivateStreak(true);
```

---

## Notes

- **Guard Clause**:  
  The first check (`if (!this->m_fadeOutStreak) return;`) prevents multiple fade-out animations from stacking. Once `m_fadeOutStreak` is set to `false`, subsequent calls will have no effect until the streak is reactivated elsewhere.

- **Fade-out Duration**:  
  The actual fade-out duration is delegated to `fadeOutStreak2(float duration)`:
  ```cpp
  this->fadeOutStreak2(this->m_playEffects ? 0.2f : 0.6f);
  ```
  - If `m_playEffects` is `true`, a quicker fade (0.2 seconds) is used—ideal when accompanying sound/particle effects are present.
  - Otherwise, a slower fade (0.6 seconds) is applied.

- **Unused Parameter** (`stop`):
  ```cpp
  // if (m_alwaysShowStreak <= stop) m_regularTrail->stopStroke();
  ```
  A commented-out line hints at stopping the trail geometry based on the `stop` flag. Although currently disabled, this hook may be re-enabled or expanded in future refactors to immediately terminate the underlying stroke once fading completes.

- **Thread Safety**:  
  This method is **not** inherently thread-safe. Ensure calls to `deactivateStreak` are made from the main update/render thread or are otherwise synchronized if accessed from multiple threads.

---

## See Also

- `fadeOutStreak2(float duration)`: Internal helper that performs the fade-out animation over the specified duration.
- `activateStreak(...)`: Counterpart method to begin or re-enable the streak effect.
```

# getId

# `getId`

## Overview
Retrieves a unique identifier for the current object or feature. This method is typically used in frameworks or systems where each component must expose a consistent, human‑readable ID. The returned string in this implementation is a compile‑time constant: `"Always Show Trail"`.

- **Signature**: 
  ```cpp
  [[nodiscard]] const char* getId() const override;
  ```
- **Attributes**:
  - `[[nodiscard]]`: Instructs the compiler to issue a warning if the return value is ignored.
  - `const`: Does not modify object state.
  - `override`: Overrides a virtual method in a base class.

---

## Parameters
This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns
| Type       | Description                                                                                  |
|:----------:|:---------------------------------------------------------------------------------------------|
| `const char*` | A pointer to a null‑terminated, statically allocated C‑string literal containing the ID. |

---

## Exceptions / Errors
This function does **not** throw exceptions and has no error conditions. The returned pointer is always valid for the lifetime of the program (pointing to a string literal).

---

## Examples

### Example 1: Simple usage
```cpp
#include <iostream>

// Assuming MyFeature is a class that implements getId()
class MyFeature : public BaseFeature {
public:
    [[nodiscard]] const char* getId() const override {
        return "Always Show Trail";
    }
};

int main() {
    MyFeature feature;
    std::cout << "Feature ID: " << feature.getId() << std::endl;
    // Output: Feature ID: Always Show Trail
    return 0;
}
```

### Example 2: Using [[nodiscard]] to enforce checking
```cpp
#include <cassert>

void processFeature(const BaseFeature& feature) {
    const char* id = feature.getId();
    // Ensure the ID matches expected value before proceeding
    assert(std::string_view{id} == "Always Show Trail");
    // ... further processing ...
}

int main() {
    MyFeature feature;
    // If someone were to ignore the return, the compiler will warn:
    //    feature.getId(); // warning: ignoring return value of ‘getId’, declared with attribute nodiscard
    processFeature(feature);
    return 0;
}
```

---

## Notes
- **Lifetime**: The returned C‑string is a compile‑time constant. Do **not** attempt to `delete[]` or modify it.
- **Thread Safety**: Since it returns an immutable string literal, `getId()` is inherently thread‑safe.
- **Performance**: Extremely fast (no dynamic allocation or I/O).
- **Customization**: If you need a runtime‑computed or localized ID, override this method in a subclass and return a dynamically generated string (ensuring its lifetime extends beyond the call).
- **Integration**: Often used in logging, diagnostics, UI registration, or plugin‑management subsystems to uniquely identify components.

# getId

# `getId`

Retrieves the compile-time constant identifier for this component.

---

## Overview

The `getId` member function returns a null‑terminated C‑string that uniquely identifies this class or component at runtime. It is marked `[[nodiscard]]` to signal that the return value should not be ignored, and it overrides a virtual method from the base class. The returned string is a compile‑time literal and remains valid for the lifetime of the program.

---

## Signature

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | N/A         |

---

## Returns

| Type         | Description                                                                                         |
|--------------|-----------------------------------------------------------------------------------------------------|
| `const char*` | A pointer to a null‑terminated C‑string literal (`"No Wave Trail Behind"`) that uniquely identifies this component. |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions and does not report error conditions. It always returns the same valid string literal.

---

## Examples

### Example 1: Basic usage

```cpp
#include <iostream>

// Assume MyComponent inherits from a base that declares getId().
struct MyComponent : public BaseComponent {
    [[nodiscard]] const char* getId() const override {
        return "No Wave Trail Behind";
    }
};

int main() {
    MyComponent component;
    std::cout << "Component ID: " << component.getId() << std::endl;
    // Output: Component ID: No Wave Trail Behind
    return 0;
}
```

### Example 2: Storing in a std::string

```cpp
#include <string>
#include <vector>

// Example container of BaseComponent pointers
std::vector<BaseComponent*> registry;

void printAllIds() {
    for (auto* comp : registry) {
        // getId() is [[nodiscard]], so we capture its result
        std::string id = comp->getId();
        std::cout << "Registered component ID: " << id << "\n";
    }
}

int main() {
    MyComponent a, b;
    registry.push_back(&a);
    registry.push_back(&b);

    printAllIds();
    // Output:
    // Registered component ID: No Wave Trail Behind
    // Registered component ID: No Wave Trail Behind
}
```

---

## Notes

- **String Literal**: The return value is a compile‑time string literal (`"No Wave Trail Behind"`). Do **not** attempt to modify or free it.
- **Thread Safety**: Accessing a string literal is inherently thread-safe; no locking is required.
- **`[[nodiscard]]` Attribute**: The attribute warns if the caller ignores the returned value, emphasizing that the ID is significant.
- **`override` Specifier**: Indicates that this method implements a virtual interface from a base class. Ensure the base class signature matches exactly.
- **Immutability**: As a `const` method, `getId()` does not modify any object state.

---

*End of `getId` documentation.*

# getId

# `getId`

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Overview

The `getId` method provides a human‐readable identifier for the implementing object. In this particular override, it always returns the literal string `"No Trail"`, signaling that no active trail or path is present. The `[[nodiscard]]` annotation encourages callers to use the returned value and not inadvertently ignore it.

---

## Parameters

This function does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | This method takes no arguments. |

---

## Returns

| Type         | Description                                                                        |
|--------------|------------------------------------------------------------------------------------|
| `const char*` | A pointer to a null‑terminated string literal identifying the object (`"No Trail"`). |

- The returned C‑string is a static string literal; it must **not** be modified or freed by the caller.
- Because of `[[nodiscard]]`, compilers may warn if the return value is discarded.

---

## Exceptions / Errors

This method is guaranteed **not** to throw any exceptions and does not perform any runtime allocations or error checks.

---

## Examples

### Example 1: Direct Invocation

```cpp
#include <iostream>

// Suppose NoTrail inherits from some base ITrail interface
class NoTrail : public ITrail {
public:
    [[nodiscard]] const char* getId() const override { return "No Trail"; }
    // ... other overrides ...
};

int main() {
    NoTrail noTrail;
    const char* id = noTrail.getId();  // id == "No Trail"
    std::cout << "Trail ID: " << id << std::endl;
    return 0;
}
```

**Output:**
```
Trail ID: No Trail
```

---

### Example 2: Polymorphic Usage via Base Pointer

```cpp
#include <iostream>
#include <memory>

// Base interface
class ITrail {
public:
    virtual ~ITrail() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

// Derived implementation
class NoTrail : public ITrail {
public:
    [[nodiscard]] const char* getId() const override { return "No Trail"; }
};

void printTrailId(const ITrail& trail) {
    // Nodiscard encourages capture of the return value
    std::cout << "Polymorphic Trail ID: " << trail.getId() << std::endl;
}

int main() {
    std::unique_ptr<ITrail> trailPtr = std::make_unique<NoTrail>();
    printTrailId(*trailPtr);  // prints "Polymorphic Trail ID: No Trail"
    return 0;
}
```

---

## Notes

- **`[[nodiscard]]` attribute**  
  This attribute signals to the compiler (and to other developers) that the return value is significant. Ignoring it may generate a warning in supported toolchains.
  
- **Static string literal**  
  The method returns a pointer to a compile‑time constant (`"No Trail"`). This string resides in read‑only memory and remains valid for the lifetime of the program.

- **Override semantics**  
  This function overrides a virtual function in a base class (e.g., `ITrail::getId`). Ensure the signature matches exactly, including const‑qualification and attributes, to keep the override relationship intact.

- **Thread safety**  
  Since the method merely returns a constant string literal without any mutable state, it is inherently thread‑safe. Multiple threads may call it concurrently without synchronization.

---

*Document generated for `getId` method (C++).*

# init

```markdown
# `init`

---

## Overview

The `init` method sets up a user‐configurable toggle in the "Player" menu that forces both player trails to remain active (i.e., resume their stroke) whenever the toggle is enabled. This is useful in gameplay modifications or plugin systems where you want to ensure the trail visual effect is never paused once turned on.

---

## Signature

```cpp
void init() override;
```

---

## Parameters

This function takes **no parameters**.

---

## Returns

- **Return type**: `void`  
- **Description**: This method performs setup only. It does not return any value.

---

## Errors / Exceptions

- This method does not explicitly throw any C++ exceptions.
- **Potential null‐pointer considerations**:
  - If `gui::MenuTab::find("tab.player")` fails to locate the "Player" tab, it may return a null pointer and lead to undefined behavior.  
  - If `utils::get<PlayLayer>()` returns `nullptr`, the callback simply does nothing (safe‐guarded by the `if (auto pl = …)` check).

---

## Behavior in Detail

1. **Lookup Menu Tab**  
   Finds the menu tab with the ID `"tab.player"`.  
2. **Add Toggle**  
   Adds a toggle setting under that tab with the key `"player.alwaystrail"`.  
3. **Enable Keybinding Support**  
   Calls `handleKeybinds()` so users can bind a hotkey to this toggle.  
4. **Set Description**  
   (Optionally) set a human‑readable description for the toggle via `setDescription()`.  
5. **Register Callback**  
   Attaches a lambda that fires whenever the toggle changes:
   - If turned **on**, it attempts to fetch the current `PlayLayer` instance.
   - If successful, it resumes the stroke (trail) for both `m_player1` and `m_player2`.

---

## Examples

### Example 1: Basic Plugin Initialization

```cpp
class AlwaysTrailPlugin : public Plugin {
public:
    void init() override {
        auto tab = gui::MenuTab::find("tab.player");
        tab->addToggle("player.alwaystrail")
           ->handleKeybinds()
           ->setDescription("Always show player trails")
           ->callback([](bool enabled) {
               if (!enabled) return;
               if (auto pl = utils::get<PlayLayer>()) {
                   pl->m_player1->m_regularTrail->resumeStroke();
                   pl->m_player2->m_regularTrail->resumeStroke();
               }
           });
    }
};
```

### Example 2: Custom Description and Default State

```cpp
void init() override {
    auto playerTab = gui::MenuTab::find("tab.player");
    if (!playerTab) {
        // Fallback or log an error
        return;
    }

    playerTab->addToggle("player.alwaystrail")
             ->handleKeybinds()
             ->setDescription("Automatically resume trails for both players when enabled.")
             ->setDefault(true)       // Start enabled by default
             ->callback([](bool enabled) {
                 if (!enabled) return;
                 if (auto playLayer = utils::get<PlayLayer>()) {
                     playLayer->m_player1->m_regularTrail->resumeStroke();
                     playLayer->m_player2->m_regularTrail->resumeStroke();
                 }
             });
}
```

---

## Notes

- **Chaining API**:  
  The menu‐building API is designed for method chaining:  
  `addToggle()` → `handleKeybinds()` → `setDescription()` → `callback()`.
- **Safety Checks**:  
  - Always verify that `MenuTab::find(...)` returns a valid pointer before proceeding.  
  - The lambda safely checks for a valid `PlayLayer` instance before attempting to resume strokes.
- **Extensibility**:  
  You can extend this pattern to add additional toggles, sliders, or keybinds under other menu tabs using the same builder‐style API.
- **Threading**:  
  GUI/menu callbacks typically run on the main thread. Avoid long‐running operations inside the callback; defer heavy work if needed.

---

*Document generated on:* YYYY‑MM‑DD  
*Author:* Your Name / Your Team  
```

# init

# `init` Method Documentation

```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    tab->addToggle("player.nowavetrailbehind")
       ->handleKeybinds()
       ->setDescription();
}
```

---

## Overview

The `init` method hooks into the application’s GUI menu system to register a new toggle option under the **Player** tab. Specifically, it:

1. **Finds** the existing `"tab.player"` menu tab.
2. **Adds** a toggle control bound to the configuration key `"player.nowavetrailbehind"`.
3. **Enables** keybind handling on that toggle.
4. **Sets** a (default) description for the toggle.

This toggle controls whether a “wave trail” effect is rendered behind the player.

---

## Parameters

This method overrides a no‑argument base method and therefore takes **no parameters**.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This method does not accept any parameters. |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `void` | No return value. The method registers UI elements and does not produce a direct output. |

---

## Exceptions / Errors

The implementation assumes that the menu tab `"tab.player"` has already been created elsewhere. If that tab cannot be found, the behavior is undefined and most implementations will result in a dereference of a null pointer. To make this robust, you can wrap the lookup in a check or throw a descriptive exception:

```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    if (!tab) {
        throw std::runtime_error("MenuTab 'tab.player' not found – cannot add toggle for player.nowavetrailbehind");
    }
    tab->addToggle("player.nowavetrailbehind")
       ->handleKeybinds()
       ->setDescription();
}
```

---

## Examples

### Example 1: Basic Plugin Initialization

In a typical plugin, you override `init()` to register your toggles when your mod/plugin is loaded:

```cpp
class PlayerTrailPlugin : public ModBase {
public:
    void init() override {
        // Register the "No Wave Trail" toggle under the Player menu.
        auto playerTab = gui::MenuTab::find("tab.player");
        if (!playerTab) {
            getLogger().error("'tab.player' not found");
            return;
        }
        playerTab->addToggle("player.nowavetrailbehind")
                 ->handleKeybinds()
                 ->setDescription("Disables the player wave trail effect");
    }
};
```

### Example 2: Custom Description & Default Value

You can chain additional calls to customize default on/off state and supply a human-readable description:

```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    if (!tab) return;

    tab->addToggle("player.nowavetrailbehind")
       ->setDefault(false)                      // Default: wave trail is enabled
       ->handleKeybinds()                        // Allow keybinding to toggle it
       ->setDescription("Toggle the wave trail effect behind the player");
}
```

---

## Notes

- **MenuTab Lookup**:  
  Ensure that `"tab.player"` is already registered (often by a core module or an earlier plugin). Failing to do so may crash the application.

- **Configuration Key**:  
  The string `"player.nowavetrailbehind"` should correspond to a configuration entry in your settings manager. It is used to save and load the user’s preference.

- **Keybind Support**:  
  Calling `.handleKeybinds()` on the returned toggle object automatically registers a default keybinding mechanism (e.g., pressing a hotkey to toggle on/off).

- **Fluent Interface**:  
  The `addToggle()` API returns a builder-style object, allowing you to chain calls (`setDefault`, `handleKeybinds`, `setDescription`, etc.) in a single expression.

- **Thread Safety**:  
  This method should be called from the main/UI thread during initialization. Modifying UI elements from worker threads can lead to undefined behavior.

---

**End of `init()` Documentation**

# init

```markdown
# `init()`

```cpp
void init() override;
```

---

## Overview

The `init()` method registers a user‐toggle in the “Player” settings tab of the in‑game GUI. When this toggle (keyed as `"player.notrail"`) is enabled, it immediately stops the current stroke/trail effect on both players’ regular trails. The toggle also supports keybind handling so that players can bind a hotkey to quickly enable or disable trail removal during gameplay.

---

## Parameters

This method does not take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | This override is parameterless. |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

This function is designed to fail quietly under normal circumstances:

- **Null PlayLayer**  
  If the `PlayLayer` is not available (e.g., the game has not yet entered a play session), the callback simply does nothing. No exceptions are thrown.
- **Invalid MenuTab**  
  If the `"tab.player"` tab cannot be found, the call to `gui::MenuTab::find` may return `nullptr`. In a well‑formed GUI environment this should not happen; if it does, you may see dereferencing errors.

---

## Examples

### Example 1: Plugin Initialization

Below is a minimal example of a custom plugin that uses `init()` to expose the “No Trails” toggle:

```cpp
#include "PluginBase.h"
#include "gui/MenuTab.h"
#include "utils/Get.h"
#include "PlayLayer.h"

class NoTrailPlugin : public PluginBase {
public:
    void init() override {
        auto tab = gui::MenuTab::find("tab.player");
        tab->addToggle("player.notrail")
            ->handleKeybinds()         // Allow binding a hotkey in settings
            ->setDescription("Disable player trails")  // Human‑readable description
            ->callback([](bool enabled) {
                if (!enabled) return;  // Only act when the toggle is turned ON

                if (auto layer = utils::get<PlayLayer>()) {
                    layer->m_player1->m_regularTrail->stopStroke();
                    layer->m_player2->m_regularTrail->stopStroke();
                }
            });
    }
};
```

### Example 2: Configuring a Keybind

In your mod’s configuration file (e.g., `config.ini`), you can bind the toggle to a specific key:

```ini
[Keybinds]
# Press F6 during gameplay to instantly stop both players' trails
player.notrail = KEY_F6
```

Once in a play session, pressing **F6** will trigger the callback and immediately end any active trail effects.

---

## Notes

- **Immediate vs. Persistent Removal**  
  This implementation only stops the **current** stroke on each player’s trail when the toggle is enabled. New strokes may still be generated by the game’s default logic. To fully suppress all future trail segments, additional hooks into trail‑creation routines are required.
- **Localization**  
  Calling `setDescription("…")` with no arguments or an empty string will fall back to a localization key derived from `"player.notrail.desc"`. Supply your own human‑readable description if you prefer.
- **Threading**  
  All GUI interactions and `PlayLayer` operations must be performed on the game’s main thread. Ensure `init()` is invoked during plugin loading or another safe point in the main loop.
- **Error Handling**  
  The code assumes that `gui::MenuTab::find("tab.player")` succeeds. In rare cases (custom or stripped GUIs), you may need to guard against a `nullptr` return value.
```

# onModify

# `onModify`

> **Defined In:** C++ Source File (e.g., `PlayerTrailHooks.cpp`)  
> **Signature:**  
> ```cpp
> static void onModify(auto& self);
> ```

---

## Overview

The `onModify` function is a static callback intended to (re)apply and configure in‑game hooks whenever the plugin’s configuration or permission state changes. Internally, it:

1. **Resets** all existing hooks via a global safe‑hook mechanism.
2. **Conditionally toggles** two player‑trail (streak) hooks based on permission nodes:
   - **`player.notrail`** → Controls whether `PlayerObject::activateStreak` is intercepted (to disable a trail).
   - **`player.alwaystrail`** → Controls whether `PlayerObject::deactivateStreak` is intercepted (to force a trail).

By doing so, you can dynamically enable or disable trail effects on players in response to runtime permission changes or config edits.

---

## Parameters

| Name | Type         | Description                                                                                           |
| ---- | ------------ | ----------------------------------------------------------------------------------------------------- |
| `self` | `auto&`    | Reference to the host/plugin context calling this modify‐hook. Typically provides logging, config, and hook‑manager APIs. |

---

## Returns

| Type | Description      |
| ---- | ---------------- |
| `void` | This function does not return a value. Its sole purpose is to register/unregister hooks. |

---

## Exceptions / Errors

- **Hook Registration Failures**  
  If any of the underlying hook macros (`SAFE_HOOKS_ALL`, `HOOKS_TOGGLE`) fail to register or deregister their hooks (e.g., invalid method name, duplicate hook, internal API failure), they may:
  - Log an error message via the host context (`self.logError` or similar).
  - Throw an exception depending on your hook‐manager’s error policy.
- **Invalid Permission Node**  
  If the permission strings (`"player.notrail"`, `"player.alwaystrail"`) are not recognized by the permission subsystem, the toggle macros will typically log a warning and skip applying that specific hook.

---

## Examples

### Example 1: Basic Plugin Registration

```cpp
// In your plugin initialization code
PluginDefinition pluginDef {
    .name     = "PlayerTrailControl",
    .version  = "1.0.0",
    .onModify = &PlayerTrailHooks::onModify
};

extern "C" PLUGIN_API void registerPlugin(PluginRegistry& registry) {
    registry.registerPlugin(pluginDef);
}
```

> **What happens:**  
> Whenever the server operator updates plugin settings or reloads permissions at runtime,  
> `PlayerTrailHooks::onModify` is invoked, ensuring trail‑hooks are in sync with the new config.

---

### Example 2: Toggling Permissions at Runtime

```cpp
// Suppose an admin console command or API endpoint grants/removes permissions:
void grantNoTrailPermission(UserIDPlayer player) {
    PermissionManager::grant(player, "player.notrail");
    // Immediately reapply hooks so changes take effect without server restart:
    PlayerTrailHooks::onModify(SystemAPI::getPluginContext("PlayerTrailControl"));
}

void revokeNoTrailPermission(UserIDPlayer player) {
    PermissionManager::revoke(player, "player.notrail");
    PlayerTrailHooks::onModify(SystemAPI::getPluginContext("PlayerTrailControl"));
}
```

> **What happens:**  
> - Granting `player.notrail` will hook `activateStreak`, suppressing the trail.  
> - Revoking it will remove the hook, restoring the default streak‑activation behavior.

---

## Notes

- **Macro Order Matters**  
  - `SAFE_HOOKS_ALL()` must be called first to tear down or reset all previously installed hooks safely.  
  - Subsequent `HOOKS_TOGGLE(...)` calls then re‑install only the hooks dictated by the current permission state.
- **Performance Considerations**  
  - Since hooks typically incur a small runtime overhead, keep the total number of toggles/hooks minimal and only register what is strictly necessary.
- **Thread Safety**  
  - Ensure that `onModify` is invoked from the main thread or a thread‑safe context provided by the plugin framework. Race conditions may occur if hooks are reconfigured concurrently with game logic.
- **Extensibility**  
  - You can add more `HOOKS_TOGGLE` lines for other permissions and methods (e.g., `"player.fasttrail"`, `PlayerObject::setTrailSpeed`) following the same pattern.

---

*Document generated by an expert software engineer for clear, maintainable C++ hook‑registration code.*

# onModify

# `onModify`

```cpp
static void onModify(auto& self) {
    SAFE_HOOKS_ALL();
    HOOKS_TOGGLE("player.notrail", cocos2d::CCMotionStreak, "resumeStroke");
    HOOKS_TOGGLE("player.alwaystrail", cocos2d::CCMotionStreak, "stopStroke");
}
```

---

## Overview

The `onModify` function is a static hook‐registration callback used to set up or tear down methods on `cocos2d::CCMotionStreak` at runtime, based on user-configurable toggles. It leverages a safe hooking mechanism (`SAFE_HOOKS_ALL`) followed by two toggle macros (`HOOKS_TOGGLE`) that enable or disable the `resumeStroke` and `stopStroke` methods of `CCMotionStreak` according to the configuration keys:

- **`player.notrail`**: When enabled, calls to `resumeStroke` on `CCMotionStreak` will be skipped (i.e., no trail).
- **`player.alwaystrail`**: When enabled, calls to `stopStroke` on `CCMotionStreak` will be skipped (i.e., trail never stops).

This design allows modders or developers to dynamically control the display of player trails in a cocos2d-based game or application.

---

## Parameters

| Name `& Type`      | Description                                                                                                                |
| :----------------- | :------------------------------------------------------------------------------------------------------------------------- |
| `self` (`auto&`)    | A reference to the hook manager or plugin instance. This object/context must support the `SAFE_HOOKS_ALL` and `HOOKS_TOGGLE` macros. |

> **Note**: `auto& self` typically resolves to your module or plugin type that holds configuration state and the hooking infrastructure.

---

## Returns

```cpp
void
```

This function does **not** return a value. It registers or unregisters hooks based on the current configuration.

---

## Exceptions / Errors

- The function itself does **not** throw C++ exceptions.
- If hook registration or toggling fails, the underlying macros (`SAFE_HOOKS_ALL`, `HOOKS_TOGGLE`) may log errors or assert, depending on your hook framework’s error-handling policy.
- Ensure that the hooking framework is initialized before calling `onModify`; otherwise, hook macros may be no-ops or trigger a runtime fault.

---

## Examples

Below are two practical usage scenarios for `onModify`.

### Example 1: Plugin Initialization

```cpp
#include "HookManager.hpp"
#include "PlayerTrailConfig.hpp"

// Somewhere in your plugin setup code:
void Plugin_Init() {
    // Instantiate your hook manager or plugin context
    HookManager manager;

    // Load user configuration (player.notrail, player.alwaystrail)
    PlayerTrailConfig::loadFromFile("config.ini");

    // Register the onModify callback
    manager.setOnModifyCallback(&onModify);

    // Activate all safe hooks
    manager.applyHooks();
}
```

### Example 2: Runtime Reconfiguration

```cpp
#include "HookManager.hpp"
#include "PlayerTrailConfig.hpp"

// Called whenever the user updates trail settings at runtime
void onUserSettingsChanged(HookManager& manager) {
    // Re-read the config file or UI state
    PlayerTrailConfig::reload();

    // Re-apply hooks to reflect the new settings
    onModify(manager);
}
```

---

## Notes

- **SAFE_HOOKS_ALL**  
  Calls a series of guard checks to ensure hooks have not already been applied or torn down. This macro protects against double-hooking and cleans up any dangling hooks before re-registration.

- **HOOKS_TOGGLE**  
  ```cpp
  HOOKS_TOGGLE(configKey, ClassType, methodName);
  ```
  - **`configKey`** (string): The key in the configuration that controls this hook.
  - **`ClassType`**: The target class/type whose method you are toggling.
  - **`methodName`** (string): The exact name of the method to disable or enable.

- **Configuration Sources**  
  Make sure the configuration keys (`"player.notrail"`, `"player.alwaystrail"`) exist in your settings schema. Missing or misspelled keys default to “disabled.”

- **Thread Safety**  
  If your application is multithreaded, ensure that `onModify` (and by extension, your hook macros) is only called from the main thread or a thread-safe context to avoid race conditions.

- **Macro Definitions**  
  This code depends on your hooking framework’s definitions of `SAFE_HOOKS_ALL` and `HOOKS_TOGGLE`. Verify they are included via the appropriate headers before invoking `onModify`.

---

*End of documentation.*

# resumeStroke

```markdown
# `resumeStroke`

---

## Overview

`resumeStroke()` is a member function intended to continue a previously paused stroke operation on a drawing or path‑building context. In vector drawing, complex shapes or outlines can be temporarily halted (e.g., via `pauseStroke()`) to draw interior features or switch tools, and then resumed seamlessly. Calling `resumeStroke()` re‑establishes the stroke state so subsequent drawing commands are rendered as part of the original outline.

---

## Syntax

```cpp
void resumeStroke();
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| _– none_  | –    | –           |

---

## Return Value

| Return Type | Description                         |
|-------------|-------------------------------------|
| `void`      | Does not return a value.            |

---

## Exceptions / Errors

| Condition                                                     | Exception Type     | Description                                                                          |
|---------------------------------------------------------------|--------------------|--------------------------------------------------------------------------------------|
| No stroke is currently in progress (i.e., `pauseStroke()` was never called or a stroke was already resumed). | `IllegalStateException` (or your framework’s equivalent) | Indicates there is no paused stroke to resume. |

> **Note:** Since the current implementation is a stub (empty body), it will not throw or handle errors until properly implemented.

---

## Examples

Below are two practical examples demonstrating how `resumeStroke()` might be used in a typical 2D vector drawing scenario.

### Example 1: Pausing to Draw an Interior Hole

```cpp
// Assume CanvasPainter is a helper class for vector drawing:
CanvasPainter painter;

// Start drawing an outer shape
painter.beginStroke(Color::Red, 2.0f);
painter.moveTo(50, 50);
painter.lineTo(150, 50);
painter.lineTo(150, 150);
painter.lineTo(50, 150);
painter.closePath();

// Pause outer stroke to carve out an inner hole
painter.pauseStroke();
painter.beginFill(Color::White);
painter.moveTo(80, 80);
painter.arcTo(80, 80, 120, 120, 40);
painter.closePath();
painter.endFill();

// Resume the original red stroke to finish style settings
painter.resumeStroke();
painter.endStroke();
```

### Example 2: Creating a Dashed Overlay

```cpp
// Sketch a rectangle, pause to apply a fill, then resume dashed border
PathBuilder builder;

// Begin dashed border
builder.setStrokeDashPattern({5.0f, 3.0f});
builder.beginStroke(Color::Blue, 1.5f);
builder.moveTo(10, 10);
builder.lineTo(200, 10);

// Pause the dashed stroke to fill interior
builder.pauseStroke();
builder.beginFill(Color::LightGray);
builder.rectangle(10, 10, 190, 100);
builder.endFill();

// Resume dashed stroke to complete the border
builder.resumeStroke();
builder.lineTo(200, 110);
builder.lineTo(10, 110);
builder.closePath();
builder.endStroke();
```

---

## Notes

- **Stub Implementation**:  
  The current implementation of `resumeStroke()` is empty (`{}`), serving as a placeholder. You must add the logic to re‑establish stroke state (e.g., restoring brush settings, dash arrays, current path pointer, etc.) in your rendering engine or path builder.

- **State Management**:  
  Internally, you will likely need to maintain a stack or flag indicating whether a stroke is paused. On `pauseStroke()`, capture the current pen/brush state and path position. On `resumeStroke()`, restore that state so subsequent draw calls continue the same stroke seamlessly.

- **Thread Safety**:  
  If your drawing context is used from multiple threads, ensure that stroke-pause/resume operations are properly synchronized to avoid race conditions or corrupted path data.

- **API Consistency**:  
  To keep the graphics API intuitive, pairing of `pauseStroke()`/`resumeStroke()` should be well-documented and enforced. Mismatched calls (e.g., two `resumeStroke()`s in a row without a `pauseStroke()`) should raise an error.

---

*End of `resumeStroke` documentation.*
```

# stopStroke

```markdown
# `stopStroke`

```cpp
void stopStroke();
```

---

## Overview

`stopStroke` halts the current free‑hand drawing operation (stroke) on a canvas or drawing context. After invoking this method, no additional points will be recorded for the current stroke, and the drawing engine finalizes the rendered path.

---

## Parameters

This function does not accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

```cpp
void
```
This function does not return a value.

---

## Exceptions / Errors

`stopStroke` is designed to be safe and will **not** throw exceptions under normal operation. If the underlying drawing subsystem is in an unrecoverable error state (e.g., out‑of‑memory or I/O failure when persisting the stroke), you may want to wrap calls to `stopStroke` in your own error‑handling logic, but the function itself does not report errors.

---

## Examples

### Example 1: Basic Free‑hand Drawing Flow

```cpp
#include "Canvas.h"

int main() {
    Canvas canvas(800, 600);

    // Begin a new stroke at (100,100)
    canvas.startStroke(100, 100);

    // Simulate moving the pointer and adding points
    canvas.addStrokePoint(120, 110);
    canvas.addStrokePoint(140, 130);
    canvas.addStrokePoint(160, 150);

    // Finalize the stroke
    canvas.stopStroke();

    // Render to screen or save to disk
    canvas.render();
    canvas.saveToFile("sketch.png");

    return 0;
}
```

### Example 2: Guarding Against Multiple Stops

In some scenarios, repeated calls to `stopStroke()` should be idempotent (harmless if no stroke is active):

```cpp
#include "DrawingTool.h"

void finishStrokeSafely(DrawingTool& tool) {
    // If a stroke is in progress, stop it. Otherwise, do nothing.
    if (tool.isStrokeActive()) {
        tool.stopStroke();
    }
}

int main() {
    DrawingTool tool;
    tool.startStroke(10, 10);

    // ... user moves mouse, adds points ...

    finishStrokeSafely(tool);
    finishStrokeSafely(tool);  // safe—no second stroke in progress

    return 0;
}
```

---

## Notes

- **Idempotence**: Calling `stopStroke()` when there is no active stroke should have no effect.
- **Thread Safety**: Typically not thread‑safe; all drawing calls (start/add/stop) should be made from the same thread or guarded by your own synchronization.
- **Integration**: Often paired with `startStroke()` and `addStrokePoint()` (or similar methods) to form the full free‑hand drawing workflow.
- **Future Extensions**:
  - You may extend this method to return a handle or object representing the completed stroke.
  - Consider emitting events or callbacks (e.g., `onStrokeCompleted`) for real‑time UI updates or analytics.
- **Performance**: Stopping a stroke may trigger batching or rasterization of vector data—ensure you call it at appropriate intervals to balance responsiveness and rendering cost.

---

> **See Also**  
> - `startStroke(x, y)`  
> - `addStrokePoint(x, y)`  
> - `Canvas::render()`  
> - `Canvas::saveToFile(const std::string& path)`
```

# toggleDartMode

# `toggleDartMode`

Toggles the “dart mode” state on a player object. When entering dart mode, any existing regular movement trail is stopped to prevent visual artifacts. This method overrides the base-class implementation, forwarding both parameters to `PlayerObject::toggleDartMode` before applying its own trail‑cleanup logic.

---

## Signature

```cpp
void toggleDartMode(bool enable, bool immediate);
```

### Parameters

| Name       | Type   | Description                                                                                                                                             |
| :--------- | :----- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `enable`   | `bool` | `true` to activate dart mode; `false` to deactivate dart mode.                                                                                           |
| `immediate`| `bool` | Passed through to the base class (`PlayerObject::toggleDartMode`), controlling whether the state change should occur immediately (e.g., notify listeners, update network). |

### Returns

`void`  
This method does not return a value.

### Exceptions / Errors

- This function does **not** throw exceptions.  
- If `m_regularTrail` is a null pointer, the internal call to `stopStroke()` is safely skipped (no-op).

---

## Detailed Behavior

1. **Forward to Base Class**  
   Calls `PlayerObject::toggleDartMode(enable, immediate)` to perform the core mode switch and any associated notifications/updates.

2. **Stop Regular Trail on Entering Dart Mode**  
   After the base-class toggle, if the player is now in dart mode (`m_isDart == true`) **and** has a valid `m_regularTrail` object, this method invokes:
   ```cpp
   m_regularTrail->stopStroke();
   ```
   This prevents the standard trail effect from continuing while in dart mode.

---

## Examples

### Example 1 – Simple On/Off Toggle

```cpp
Player player;

// Enter dart mode immediately (e.g., notify network/UI right away)
player.toggleDartMode(true, true);

// ... gameplay in dart mode ...

// Exit dart mode without immediate notification (defer update)
player.toggleDartMode(false, false);
```

### Example 2 – Conditional Activation

```cpp
Player player;

// Only enable dart mode if the player has loaded a dart projectile
if (!player.isInDartMode() && player.hasLoadedDart()) {
    // Do not force notifications if we are still offline
    bool forceNotify = player.isConnectedToServer();
    player.toggleDartMode(true, forceNotify);
}
```

---

## Notes

- **Base-Class Semantics**  
  The meaning of the `immediate` flag (second parameter) is defined in `PlayerObject::toggleDartMode`. This override does **not** reinterpret that flag—it simply forwards it.
- **Trail Cleanup**  
  The regular trail (`m_regularTrail`) is only stopped when **entering** dart mode. Exiting dart mode does _not_ restart or resume the old trail; you must handle trail re‑initialization separately if desired.
- **Pointer Safety**  
  Make sure `m_regularTrail` is initialized (non-null) before enabling dart mode, or rely on the built-in null‑check to skip `stopStroke()`.
- **Thread Safety**  
  This method is **not** thread‑safe; ensure all calls occur on the game’s main thread or with proper synchronization if used in a multithreaded context.