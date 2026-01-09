# $modify

```markdown
# `$modify` Hook for `GJBaseGameLayer::createPlayer`

## Overview

The `$modify` macro is part of a compile‑time hooking system that lets you inject or override code in existing methods without altering the original source. In this example, we create a hook called `NoParticlesBGLHook` that intercepts `GJBaseGameLayer::createPlayer()`. After the base implementation runs, it conditionally hides in‑game vehicle particle effects according to a user‑configurable flag (`player.novehicleparticles`).

---

## Macro Signature

```cpp
class $modify(HookName, TargetClass) { … };
```

| Argument         | Type        | Description                                                      |
|:-----------------|:------------|:-----------------------------------------------------------------|
| `HookName`       | Identifier  | Unique name for the hook class (e.g. `NoParticlesBGLHook`).      |
| `TargetClass`    | class type  | The class whose methods you want to modify (e.g. `GJBaseGameLayer`). |

---

## Hooked Method

### `void createPlayer()`

```cpp
void createPlayer();
```

**Description:**  
Overrides `GJBaseGameLayer::createPlayer()` to add a call to `onHideParticles(...)` immediately after the base class’s implementation. This allows toggling vehicle particle effects on or off based on a configuration setting.

### Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| –    | –    | –           |

### Returns

| Type | Description |
|:-----|:------------|
| `void` | No value is returned. |

### Exceptions / Errors

- **`config::get<bool>()` may throw** if the configuration system fails to parse the requested key or if there is a type mismatch.  
- **`onHideParticles()` may assert or log an error** if the game layer is not fully initialized.  
- No other exceptions are expected under normal use.

---

## Examples

Below are two practical examples showing how to use `$modify` to control particle effects in `GJBaseGameLayer`.

### Example 1: Conditional Hiding Based on Config

```cpp
#include "config.hpp"
#include "GJBaseGameLayer.hpp"

// Hook definition: hide vehicle particles if the config flag is true
class $modify(NoParticlesBGLHook, GJBaseGameLayer) {
    void createPlayer() {
        // Call original implementation first
        GJBaseGameLayer::createPlayer();

        // Read the user's preference and hide/show particles
        bool hideParticles = config::get<bool>("player.novehicleparticles", false);
        onHideParticles(hideParticles);
    }
};
```

**Usage:**  
Add or update your configuration file:

```jsonc
{
  // ... other settings ...
  "player.novehicleparticles": true
}
```

When the game loads, vehicle particles will be hidden if the user has set this flag to `true`.

---

### Example 2: Always Hide Particles (Debug Mode)

```cpp
#include "GJBaseGameLayer.hpp"

// Debug hook: force-disable all vehicle particles unconditionally
class $modify(DebugHideParticlesHook, GJBaseGameLayer) {
    void createPlayer() {
        GJBaseGameLayer::createPlayer();

        // Always hide particles for debugging
        onHideParticles(true);
    }
};
```

**Usage:**  
Compile with this hook enabled to ensure no vehicle particles ever appear, useful during performance testing or when profiling GPU usage.

---

## Notes

- **Hook Ordering:** If multiple hooks target the same method, the order of application is determined by build‑time registration sequence. Be mindful of dependencies between hooks.
- **Default Value:** `config::get<bool>("player.novehicleparticles", false)` returns `false` if the key is absent or invalid, preserving the game’s default behavior (show particles).
- **Performance Impact:** Calling `onHideParticles()` has negligible cost, but ensure heavy computations are not added inline.
- **Safety:** Always invoke the original implementation (`GJBaseGameLayer::createPlayer()`) before custom logic to maintain core game state initialization.
- **Extensibility:** You can reuse the same pattern to hook other methods in `GJBaseGameLayer` or any other class supported by the hooking system.

---

*End of documentation for `$modify(NoParticlesBGLHook, GJBaseGameLayer)::createPlayer`.*
```

# createPlayer

# `createPlayer`

```cpp
void createPlayer();
```

---

## Overview

`createPlayer` is an override of the base‐class player‐creation routine. It performs the standard initialization provided by `GJBaseGameLayer::createPlayer()`, then reads a user configuration flag (`player.novehicleparticles`) to determine whether vehicle‐related particle effects should be hidden upon player spawn. This allows modders or users to toggle vehicle particles on or off without modifying engine code directly.

---

## Declaration

```cpp
void createPlayer();
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This method uses internal configuration data; no external arguments are required. |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `void` | Does not return a value. All behavior is side‐effect driven on the game layer. |

---

## Exceptions / Errors

This function does not throw exceptions. Error handling is implicit:

- If the configuration key `"player.novehicleparticles"` is missing or cannot be parsed as a boolean, it defaults to `false` (i.e., particles will **not** be hidden).
- Any internal errors in `GJBaseGameLayer::createPlayer()` or `onHideParticles()` should be handled by their respective implementations (and are not propagated here).

---

## Examples

### Example 1: Default Usage in a Custom Game Layer

```cpp
class MyCustomGameLayer : public GJBaseGameLayer {
public:
    // Override to apply custom vehicle-particle behavior
    void createPlayer() override {
        // Call base implementation to set up the player
        GJBaseGameLayer::createPlayer();

        // Hide vehicle particles if user has opted out in config.json
        onHideParticles(config::get<bool>("player.novehicleparticles", false));
    }
};
```

### Example 2: Forcing Particle Effects (Ignoring Config)

If you want to always show or always hide vehicle particles regardless of the configuration file, you can bypass the config lookup:

```cpp
class AlwaysHideParticlesLayer : public GJBaseGameLayer {
public:
    void createPlayer() override {
        GJBaseGameLayer::createPlayer();

        // Force-hide particles (ignoring config)
        onHideParticles(true);
    }
};

class AlwaysShowParticlesLayer : public GJBaseGameLayer {
public:
    void createPlayer() override {
        GJBaseGameLayer::createPlayer();

        // Force-show particles (ignoring config)
        onHideParticles(false);
    }
};
```

---

## Notes

- **Configuration Key**  
  - `"player.novehicleparticles"`  
  - Type: `bool`  
  - Default: `false`  
  - Description: When set to `true`, disables/hides all vehicle-related particle effects upon player creation.

- **Order of Calls**  
  Always call the base-class implementation (`GJBaseGameLayer::createPlayer()`) first to ensure that the player object and related systems are properly initialized before applying particle-visibility logic.

- **Side Effects**  
  - `onHideParticles(bool hide)` typically toggles one or more particle emitters on the player or vehicle.  
  - Disabling particles may improve performance on lower-end hardware or provide a cleaner visual experience for speedrunners.

- **Extensibility**  
  You may extend this override with additional custom logic (e.g., audio cues, custom animations) immediately after the `onHideParticles` call or before calling the base implementation, depending on your initialization needs.

---

*End of documentation for `createPlayer`.*


# getId

# `getId`

Retrieves a constant identifier string for the “No Vehicle Particles” effect. This method overrides a virtual interface in a base class, is marked `nodiscard` to prevent accidental discarding of its return value, and always returns the same static C‑string literal.

---

## Overview

```cpp
[[nodiscard]] const char* getId() const override;
```

The `getId` member function provides a stable, null‑terminated C‑string that uniquely identifies this particular effect or module (“No Vehicle Particles”). It is typically used for logging, configuration lookups, or runtime comparisons against other effect identifiers.

---

## Parameters

This function takes **no parameters**.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| ‑         | ‑    | ‑           |

---

## Returns

| Return Type       | Description                                                                                   |
|:-----------------:|:----------------------------------------------------------------------------------------------|
| `const char*`     | A pointer to a statically allocated, null‑terminated C‑string literal: `"No Vehicle Particles"`. |

> **Note:** The returned string is a literal with static storage duration. The caller must _not_ attempt to modify or free it.

---

## Exceptions / Errors

This function is **noexcept** in practice (it does not throw exceptions) because it simply returns a constant string literal. There are no error conditions or exceptions to handle.

---

## Examples

### Example 1: Printing the Identifier

```cpp
#include <iostream>

// Assume MyEffect derives from a base interface that declares getId()
void logEffectId(const MyEffect& effect) {
    // Will not compile or emit a warning if the result is ignored (nodiscard).
    const char* id = effect.getId();
    std::cout << "Active effect ID: " << id << std::endl;
}

// Usage
// MyEffect noVehicleParticlesEffect;
// logEffectId(noVehicleParticlesEffect);
```

### Example 2: Comparing Against a Known Identifier

```cpp
#include <string_view>

void processEffect(const MyEffect& effect) {
    // Compare using std::string_view to avoid dynamic allocation
    std::string_view idView{ effect.getId() };

    if (idView == "No Vehicle Particles") {
        // Special handling for this effect
        disableAllParticleEmitters();
    } else {
        // Handle other effects
        applyDefaultParticleBehavior();
    }
}
```

---

## Notes

- **`[[nodiscard]]` attribute**  
  Forces the compiler to warn if the return value is ignored. This helps prevent subtle bugs where an effect’s identity might accidentally be discarded.

- **`override` specifier**  
  Indicates that this function overrides a virtual function declared in a base class (e.g., `IEffect::getId()`).

- **Static storage**  
  The returned C‑string is a compile‑time literal. It remains valid for the lifetime of the program and must **not** be freed or modified.

- **Thread safety**  
  Because this method returns a constant literal and does not modify any state, it is inherently thread‑safe.

- **Performance**  
  Very low overhead: a single pointer return. Suitable for hot‑path code where effect identifiers may be queried frequently.

---

*End of documentation for `getId`.*


# init

# `init()`

---

## Overview

The `init()` method is responsible for setting up the **No Vehicle Particles** toggle in the **Player** settings tab of the in‑game GUI. When invoked (typically during plugin or module initialization), it:

1. Locates the `"tab.player"` menu tab.
2. Adds a new toggle control identified by the key `"player.novehicleparticles"`.
3. Configures the toggle to handle keybind assignments.
4. Sets a user‑friendly description (pulled from the localization system or default text).
5. Binds the `onHideParticles` callback to respond when the toggle state changes.

---

## Declaration

```cpp
void init() override;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| –         | –    | –            |

---

## Return Value

| Return Type | Description                        |
|:-----------:|:----------------------------------:|
| `void`      | Does not return a value.           |

---

## Exceptions / Errors

| Condition                                                                                     | Behavior / Exception                       |
|:----------------------------------------------------------------------------------------------|:--------------------------------------------|
| `gui::MenuTab::find("tab.player")` fails to locate the tab (returns `nullptr` or invalid ref) | May lead to a null‑pointer dereference or throw a runtime exception, depending on implementation. |
| Underlying GUI builder errors (invalid keys, duplicate toggle IDs)                             | May assert or raise a configuration error during development builds.            |

> **Tip:** Always ensure that `"tab.player"` is a valid, registered tab before calling `init()`. Use `gui::MenuTab::ensure()` if you need to create or verify the tab’s existence.

---

## Examples

### Example 1: Basic Plugin Integration

```cpp
#include "PluginBase.hpp"
#include "MenuTab.hpp"
#include "ToggleControl.hpp"

// Forward declaration of your callback
static void onHideParticles(bool enabled);

class VehicleParticlesPlugin : public PluginBase {
public:
    void init() override {
        // Call base initialization if required
        PluginBase::init();

        // Find the "Player" settings tab
        auto tab = gui::MenuTab::find("tab.player");
        if (!tab) {
            throw std::runtime_error("Failed to find 'tab.player' in GUI");
        }

        // Add the "No Vehicle Particles" toggle
        tab->addToggle("player.novehicleparticles")
           ->handleKeybinds()         // Allow users to bind keys
           ->setDescription()         // Use default/localized description
           ->callback(onHideParticles);
    }
};

static void onHideParticles(bool enabled) {
    // This function is called whenever the user toggles the setting.
    // 'enabled' == true  → hide all vehicle particles
    // 'enabled' == false → show vehicle particles again
    GameEffects::Get().SetVehicleParticlesEnabled(!enabled);
}
```

---

### Example 2: Lambda Callback & Custom Description

```cpp
#include "MenuTab.hpp"
#include "ToggleControl.hpp"

class CustomGraphicsModule {
public:
    void init() override {
        // Ensure the "Graphics" tab is available (creates if missing)
        auto tab = gui::MenuTab::ensure("tab.graphics");

        // Add a new toggle for HDR rendering with custom description
        tab->addToggle("graphics.enableHDR")
           ->handleKeybinds()
           ->setDescription("Toggle High Dynamic Range (HDR) rendering for improved visuals.")
           ->callback([](bool enabled) {
               Renderer::Get().EnableHDR(enabled);
           });
    }
};
```

---

## Notes

- **Threading**: Call `init()` on the main/UI thread before the GUI is rendered to avoid race conditions.
- **Localization**:  
  - `addToggle("player.novehicleparticles")` uses the key to look up both the display name and default description in your localization files (e.g., `en_US.json`).  
  - Overriding `.setDescription()` without arguments will pick up a string like `player.novehicleparticles.desc`.
- **Keybind Handling**:  
  - `.handleKeybinds()` automatically exposes the toggle state to the keybind manager so users can assign hotkeys (e.g., pressing a button to toggle vehicle particles).
- **Callback Signature**:  
  - The callback must match the signature `void f(bool enabled)`.  
  - It is invoked immediately when the toggle state changes, with the new `enabled` state.
- **Error Handling**:  
  - If the specified menu tab or toggle key is invalid, the GUI system may assert or throw in debug builds.  
  - Always validate returned pointers (e.g., `tab`) if you cannot guarantee the tab’s prior registration.

---

*Document generated by your friendly neighborhood software engineer.*

# onHideParticles

# `onHideParticles`

Toggles the visibility of all player-related particle emitters (dash effects, landing bursts, ground dust, swing bursts, etc.) for both players in the current `GJBaseGameLayer` instance.  
This is useful for reducing visual clutter or improving performance by hiding/unhiding particle effects during gameplay.

---

## Prototype

```cpp
void onHideParticles(bool state);
```

---

## Overview

The `onHideParticles` function retrieves the active `GJBaseGameLayer` (the main gameplay layer) via the `utils::get` helper. It then enables or disables the visibility of various `PlayerObject` particle systems for both `m_player1` and `m_player2`. Internally, it inverts the `state` flag when calling `setVisible`, so:

- Passing `state = true` hides all targeted particle effects.
- Passing `state = false` shows them again.

---

## Parameters

| Name   | Type  | Description                                                                                     |
|:-------|:------|:------------------------------------------------------------------------------------------------|
| state  | bool  | `true` to hide player-related particle emitters; `false` to show (unhide) them.                 |

---

## Return Value

```cpp
void
```
This function does not return a value.

---

## Errors & Exceptions

- **Early return on null layer**  
  If `utils::get<GJBaseGameLayer>()` returns `nullptr` (e.g., the gameplay layer is not yet initialized), the function will simply return without modifying anything.
- **Potential null-pointer dereference**  
  This implementation assumes that:
  - `m_player1` and `m_player2` are valid pointers.
  - All particle emitter members on each `PlayerObject` (such as `m_dashParticles`, `m_landParticles0`, etc.) are initialized.
  
  Invoking this function in contexts where those pointers are uninitialized or `nullptr` can lead to undefined behavior (access violations).

---

## Usage Examples

Below are two practical examples demonstrating how you might invoke `onHideParticles` in a mod or gameplay hook.

### Example 1: Toggling via a Hotkey in Gameplay

```cpp
// Global flag to track current particle visibility state
bool g_hideParticles = false;

// Called whenever the user presses a custom hotkey (e.g., 'P')
void onHotkeyPress() {
    // Flip the flag
    g_hideParticles = !g_hideParticles;
    // Hide/show particles accordingly
    onHideParticles(g_hideParticles);
}
```

### Example 2: Binding to a Settings Menu Toggle

```cpp
// Suppose you have a settings UI with a toggle switch
void setupSettingsMenu(SettingsMenu* menu) {
    // Create a toggle for hiding particles (default: off)
    auto toggle = menu->addToggle("Hide Particles", false);
    
    // When the toggle value changes, call onHideParticles
    toggle->onValueChanged = [](bool enabled) {
        onHideParticles(enabled);
    };
}
```

---

## Notes & Implementation Details

- **Lambda helper**  
  A small lambda `change_particles_state` is used to avoid repeating the same `setVisible` calls for each particle emitter on the player.
  
- **Inversion logic**  
  The function calls `change_particles_state(..., !state);` because passing `true` to `setVisible` *shows* particles. To *hide* them when `state` is `true`, we invert the flag.
  
- **Affected particle systems**  
  ```cpp
  m_playerGroundParticles
  m_ufoClickParticles
  m_dashParticles
  m_robotBurstParticles
  m_trailingParticles
  m_shipClickParticles
  m_vehicleGroundParticles
  m_landParticles0
  m_landParticles1
  m_swingBurstParticles1
  m_swingBurstParticles2
  ```
  
- **Two-player support**  
  Both `m_player1` and `m_player2` are processed. If your game mode only uses one player, ensure `m_player2` is valid or modify the function to guard against a null second player.

---

*End of Documentation*