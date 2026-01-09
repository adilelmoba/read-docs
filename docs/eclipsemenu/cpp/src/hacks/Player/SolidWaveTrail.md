# getId

# `getId`

```cpp
[[nodiscard]] const char* getId() const override { return "Solid Wave Trail"; }
```

## Overview

`getId` is a lightweight, no-argument accessor method that returns the unique identifier string for the implementing class or effect. It overrides a virtual base-class declaration and consistently returns the literal `"Solid Wave Trail"`. The method is marked `[[nodiscard]]` to encourage callers to use (and not ignore) the returned ID.

---

## Parameters

This method takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type    | Description                                                                                     |
|----------------|-------------------------------------------------------------------------------------------------|
| `const char*`  | A pointer to a statically allocated, null‑terminated string literal (`"Solid Wave Trail"`).     |

---

## Exceptions / Errors

This function **does not** throw exceptions and **cannot** fail at runtime. The returned pointer always refers to a valid string literal embedded in the program binary.

---

## Examples

### Example 1: Printing the ID to Standard Output

```cpp
#include <iostream>

// Hypothetical derived class
class SolidWaveTrailEffect : public TrailEffectBase {
public:
    [[nodiscard]] const char* getId() const override { return "Solid Wave Trail"; }
};

int main() {
    SolidWaveTrailEffect effect;
    std::cout << "Current effect ID: " << effect.getId() << std::endl;
    // Output: Current effect ID: Solid Wave Trail
    return 0;
}
```

### Example 2: Checking the ID in a Factory or Registry

```cpp
#include <string>
#include <iostream>

// Factory function that processes effects by ID
void processEffect(const TrailEffectBase& effect) {
    std::string id = effect.getId();
    if (id == "Solid Wave Trail") {
        std::cout << "Initializing Solid Wave Trail parameters...\n";
        // Configure specific parameters...
    } else {
        std::cout << "Unknown effect: " << id << std::endl;
    }
}

int main() {
    SolidWaveTrailEffect effect;
    processEffect(effect);
    return 0;
}
```

---

## Notes

- **`[[nodiscard]]` Attribute**: Advises callers not to ignore the returned pointer. This is useful in contexts where the ID is critical (e.g., logging, factory lookups).
- **String Literal Lifetime**: The returned pointer refers to a compile-time string literal. It remains valid for the lifetime of the program—no memory allocation or deallocation is required.
- **Thread Safety**: As the method returns a constant literal, it is inherently thread-safe.
- **Override Semantics**: Being marked `override` ensures that this signature matches a virtual function in the base class, catching mismatches at compile time.
- **Immutability**: The caller must not attempt to modify or free the returned C‑string. It is read-only.

# init

```markdown
# `init` Method Documentation

---

## Overview

The `init()` method is an override hook that sets up a configuration-driven toggle in the in‑game menu and registers a callback (delegate) to enable or disable a custom **Solid Wave Trail** effect on player objects. This method is typically called once when the mod/plugin is initialized. It performs the following high‑level steps:

1. Finds the **Player** menu tab.
2. Adds a toggle entry (`player.solidwavetrail`) under that tab with a description and keybind support.
3. Registers a delegate so that whenever the `player.solidwavetrail` configuration value changes, the Solid Wave Trail effect is toggled on all active players—both in gameplay and in the main menu.

---

## Signature

```cpp
void init() override;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|-------------|
| –         | –    | –           |

---

## Returns

This method returns nothing.

| Return Type | Description |
|:-----------:|-------------|
| `void`      | No return value. The method sets up UI and configuration hooks internally. |

---

## Exceptions / Errors

This method does not explicitly throw exceptions. However, keep in mind:

- A null-pointer dereference may occur if the **Player** menu tab (`gui::MenuTab::find("tab.player")`) cannot be found.  
- If casting to `SolidWaveTrailPOHook*` fails (invalid type), behaviour is undefined.  
- It is assumed this runs on the main thread (UI/game thread), as it directly manipulates game-layer pointers.

---

## Examples

### Example 1: Typical Plugin Initialization

In your mod’s main class (e.g., derived from `geode::Mod` or `IMod`), you override `init()` to bootstrap your features:

```cpp
class SolidWaveTrailMod : public geode::Mod {
public:
    // Called once when the mod is loaded
    void init() override {
        // Set up the UI toggle and config callback
        initSolidWaveTrail();
    }

private:
    void initSolidWaveTrail() {
        auto tab = gui::MenuTab::find("tab.player");
        tab->addToggle("player.solidwavetrail")
           ->setDescription("Enable/disable the solid wave trail effect")
           ->handleKeybinds();

        config::addDelegate("player.solidwavetrail", []() {
            bool enabled = config::get<"player.solidwavetrail", bool>(false);
            if (auto* gjbgl = utils::get<GJBaseGameLayer>()) {
                // Toggle effect on actual gameplay players
                static_cast<SolidWaveTrailPOHook*>(gjbgl->m_player1)->toggle(enabled);
                static_cast<SolidWaveTrailPOHook*>(gjbgl->m_player2)->toggle(enabled);
            } 
            else if (auto* ml = utils::get<MenuLayer>()) {
                // Toggle effect on player nodes in the menu preview
                using namespace geode::prelude;
                for (auto node : CCArrayExt<CCNode*>(ml->m_menuGameLayer->getChildren())) {
                    if (auto player = typeinfo_cast<PlayerObject*>(node)) {
                        static_cast<SolidWaveTrailPOHook*>(player)->toggle(enabled);
                    }
                }
            }
        });
    }
};
```

### Example 2: Dynamic Toggling at Runtime

You can programmatically change the configuration value at runtime (e.g., from a console command or another UI element) and watch the toggle callback automatically apply the effect:

```cpp
// Somewhere in your code, e.g., in a debug console handler:
void onConsoleCommand(const std::string& cmd) {
    if (cmd == "trail_on") {
        config::set("player.solidwavetrail", true);
    }
    else if (cmd == "trail_off") {
        config::set("player.solidwavetrail", false);
    }
    // The registered delegate in init() will pick this up
    // and enable/disable the trail on all player objects.
}
```

---

## Notes

- **MenuTab Lookup**: `gui::MenuTab::find("tab.player")` must succeed. If your mod changes tab identifiers or the tab isn’t registered, handle the null result or adjust the key.
- **Keybind Handling**: `.handleKeybinds()` hooks the toggle to support custom keybindings via the standard settings menu.
- **Config Delegate**: The lambda passed to `config::addDelegate` fires immediately on registration (to sync the current setting) and on every subsequent change.
- **Layer Detection**:  
  - **Gameplay**: Uses `utils::get<GJBaseGameLayer>()` to find the active game scene.  
  - **Menu**: Uses `utils::get<MenuLayer>()` and iterates children of `m_menuGameLayer` to affect preview player objects.
- **Type Safety**: Relies on `typeinfo_cast<PlayerObject*>` to filter only actual player nodes in the menu.
- **Threading**: Do **not** call this from a background thread. All UI and game‑layer access must occur on the main (UI/game) thread.

---

*End of documentation for `init()` method.*
```

# setupStreak

```markdown
# `setupStreak`

---

## Overview

`setupStreak` is a member function that initializes or resets the player’s “streak” state and ensures the streak display (or related UI indicator) is toggled on. It builds upon the base implementation in `PlayerObject` by invoking its `setupStreak` logic, then explicitly enabling the streak indicator for the derived object.

---

## Declaration

```cpp
void setupStreak();
```

---

## Parameters

This function does not accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| –    | –    | No parameters. |

---

## Return Value

| Type | Description |
|------|-------------|
| `void` | This method does not return a value. |

---

## Exceptions / Errors

This function itself does not throw any new exceptions. However, if the base-class implementation (`PlayerObject::setupStreak()`) can throw, those exceptions will propagate to the caller.

---

## Examples

### Example 1: Basic usage

```cpp
#include "DerivedPlayer.h"

int main() {
    DerivedPlayer player;
    // Initialize the player’s streak and enable its display
    player.setupStreak();

    // ... proceed with game logic ...
    return 0;
}
```

### Example 2: Resetting a streak mid‑game

```cpp
#include "GameSession.h"
#include "DerivedPlayer.h"

void onNewRound(GameSession& session) {
    DerivedPlayer& player = session.getCurrentPlayer();

    // If the player just failed the last round, reset and display their streak anew
    if (player.didFailLastRound()) {
        player.setupStreak();
        session.getHUD().showMessage("Streak reset – good luck on the next one!");
    }
}
```

---

## Notes

- **Overrides Base Logic**  
  This function calls `PlayerObject::setupStreak()` to reuse or extend the core streak‑initialization logic defined in the base class.

- **UI / Indicator Toggle**  
  Immediately after the base setup, `this->toggle(true)` is invoked to ensure any visual or mechanical indicator of an active streak is turned on. If your UI framework requires a different mechanism for enabling/disabling visuals, adjust the `toggle(...)` call accordingly.

- **Thread Safety**  
  If `setupStreak()` or `toggle()` access shared resources (e.g., game state or UI components) from multiple threads, ensure appropriate synchronization is in place.

- **Extensibility**  
  Subclasses may override this method further—just remember to call the parent implementation (`PlayerObject::setupStreak()` or `DerivedClass::setupStreak()`) if you still want the base behavior in addition to your custom logic.

---
```

# toggle

# `toggle`

## Overview

The `toggle` method enables or disables a “solid” rendering mode on a wave trail object while preserving its original solidity state. On the very first invocation, it records the trail’s original `m_isSolid` flag so that a subsequent disable (`enable = false`) call can restore the trail to exactly how it was before the first toggle. In addition to updating solidity, `toggle` also adjusts the underlying blend function to match the desired visual effect:

- **Enabled (`enable = true`)**: Solid (alpha‑blended) rendering.
- **Disabled (`enable = false`)**: Restores original solidity and switches to additive blending.

---

## Method Signature

```cpp
void toggle(bool enable);
```

---

## Parameters

| Parameter | Type   | Description                                                                                   |
|:---------:|:-------:|:----------------------------------------------------------------------------------------------|
| `enable`  | `bool`  | Pass `true` to force the wave trail into solid/alpha‑blend mode. Pass `false` to restore it to its original solidity and use additive blending. |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- **None**  
  This function does not throw exceptions on its own.
  
> **Caution:** Calling `toggle` before the wave‑trail instance (`m_waveTrail`) or its associated field storage (`m_fields`) is properly initialized will result in undefined behavior or a crash.

---

## Examples

### Example 1: Enabling Solid Mode

```cpp
// Assume waveTrailController has been properly initialized elsewhere.
WaveTrailController waveTrailController;

// Force the wave trail into solid/alpha-blend mode.
waveTrailController.toggle(true);

// Internally, this sets m_waveTrail->m_isSolid = true
// and applies ccBlendFunc{GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA}.
```

### Example 2: Disabling (Restoring Original Mode)

```cpp
// At this point, the wave trail was either default or has been previously toggled on.
WaveTrailController waveTrailController;

// Restore the trail to its original solidity and switch to additive blending.
waveTrailController.toggle(false);

// Internally, this sets m_waveTrail->m_isSolid back to whatever it was
// before the first toggle(true) call and uses ccBlendFunc{GL_SRC_ALPHA, GL_ONE}.
```

### Example 3: Toggle On/Off Sequence

```cpp
WaveTrailController controller;

// 1. First toggle on: remember original state and force solid.
controller.toggle(true);

// ... some time passes, update/render, etc.

// 2. Toggle off: revert to original solidity and additive blend.
controller.toggle(false);

// 3. Toggle on again: once disabled, re-enable solid (original value is already stored).
controller.toggle(true);
```

---

## Notes

- **Original State Preservation**  
  The first call to `toggle(...)` captures the original `m_waveTrail->m_isSolid` value in `m_fields->m_wasSolidOriginally`. Subsequent calls do not overwrite this original value, ensuring that a `toggle(false)` always restores the trail’s initial state.

- **Blend Function Choice**  
  - **Alpha Blending**: `ccBlendFunc{GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA}` (default for typical semi‑transparent rendering).  
  - **Additive Blending**: `ccBlendFunc{GL_SRC_ALPHA, GL_ONE}` (common for glow‑ or particle‑style effects).

- **Threading / Context**  
  This method manipulates Cocos2d rendering state and should be called on the main (render) thread or within a valid OpenGL/Graphics context to avoid race conditions or invalid context errors.

- **Dependencies**  
  ```cpp
  #include "cocos2d.h"
  #include <optional>
  ```
  Ensure that `m_waveTrail` and its associated fields structure (`m_fields`) are properly allocated and initialized prior to invoking `toggle`.

---

*End of documentation for `toggle`.*