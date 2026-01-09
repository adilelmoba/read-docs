# getId

# `getId`

Retrieves the unique identifier string for this effect/feature implementation.

---

## Overview

`getId` is an overridden, no-argument member function that returns a constant C‑string serving as a unique identifier for the associated effect or feature. In this specific implementation, the identifier is hard‑coded to `"Mute Rewards SFX on Death"`. The function is marked with C++17’s `[[nodiscard]]` attribute to encourage callers to use its return value.

---

## Signature

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This method does not accept any arguments. |

---

## Returns

| Type          | Description                                                           |
|:-------------:|:---------------------------------------------------------------------:|
| `const char*` | A pointer to a null-terminated, static string literal identifying this effect/feature. |

---

## Exceptions / Errors

This method is guaranteed not to throw exceptions. It simply returns a pointer to a compile‑time string literal.

---

## Examples

### Example 1: Logging the Effect ID

```cpp
#include <iostream>

void logEffectId(const IEffect& effect) {
    // Since getId() is [[nodiscard]], the compiler may warn if we ignore it.
    const char* id = effect.getId();
    std::cout << "[Effect] ID = " << id << std::endl;
}

// ...
MuteRewardsSfxOnDeath effect;
logEffectId(effect);
// Output:
// [Effect] ID = Mute Rewards SFX on Death
```

### Example 2: Registering the Effect in a Factory

```cpp
#include <unordered_map>
#include <string>

// A simple factory registry mapping effect IDs to factory functions.
std::unordered_map<std::string, std::function<IEffect*()>> effectFactory;

void registerEffect(IEffect* (*creator)()) {
    IEffect* tmp = creator();
    std::string id = tmp->getId();
    delete tmp;
    effectFactory[id] = creator;
}

// Somewhere in initialization code:
registerEffect([]() -> IEffect* { return new MuteRewardsSfxOnDeath(); });

// Later, to create an effect by ID:
auto it = effectFactory.find("Mute Rewards SFX on Death");
if (it != effectFactory.end()) {
    std::unique_ptr<IEffect> effectPtr(it->second());
    // Use effectPtr...
}
```

---

## Notes

- **Static String Literal**: The returned pointer refers to a static string literal. It remains valid for the lifetime of the program—no manual deallocation is required.
- **`[[nodiscard]]` Attribute**: Encourages compile-time warnings if the return value is ignored, reinforcing that this identifier is important.
- **`const` Member**: The method is `const`-qualified, indicating it does not modify the object’s state.
- **Override**: This implementation overrides a virtual `getId()` in the base class/interface (e.g., `IEffect`), ensuring polymorphic behavior.
- **Inline One‑Liner**: Defined inline for efficiency, avoiding a separate implementation in a `.cpp` file.

---

*End of documentation for `getId`.*

# init

# `init()`
```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    tab->addToggle("player.muterewardssfx")
       ->setDescription()
       ->handleKeybinds();
}
```

---

## Overview

The `init()` function is an override hook—typically called once during the plugin or module initialization phase—to register and configure a user-interface toggle on the Player settings tab. Specifically, it:

1. Locates the “Player” menu tab (`tab.player`).
2. Adds a toggle control bound to the configuration key `player.muterewardssfx`.
3. Applies a description (fallen back to a default or localized string).
4. Enables built‑in keybinding support for that toggle.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

This method has a `void` return type and does not return any value.

| Return Type | Description |
|:-----------:|:-----------:|
| `void`      | No return value. |

---

## Exceptions / Errors

While `init()` itself does not explicitly throw, the following error conditions may occur:

| Source                               | Condition                                                          | Behavior              |
|--------------------------------------|--------------------------------------------------------------------|-----------------------|
| `gui::MenuTab::find("tab.player")`   | Tab with identifier `tab.player` is not registered or not found.   | Returns `nullptr`.    |
| `addToggle(...)` on a null `tab`     | Attempting to dereference a null pointer.                          | Undefined behavior.   |
| `setDescription()` or `handleKeybinds()` | Internal UI library errors (e.g., out-of-memory, invalid state). | May trigger assertions or exceptions depending on build flags. |

**Recommendation:**  
Always verify that `MenuTab::find(...)` returns a valid pointer before chaining further calls, or use your application’s built‑in error‑checking macros.

---

## Examples

### Example 1: Basic Toggle Registration

A minimal implementation that mutes the reward sound effects via a player‑settings toggle.  
```cpp
class MuteRewardsSfxModule : public MyPluginInterface {
public:
    void init() override {
        // Find the "Player" settings tab
        auto tab = gui::MenuTab::find("tab.player");
        if (!tab) {
            Log::error("Player tab not found; cannot register reward SFX toggle.");
            return;
        }

        // Add the toggle, use default description, enable keybinds
        tab->addToggle("player.muterewardssfx")
           ->setDescription()
           ->handleKeybinds();
    }
};
```

### Example 2: Custom Description and Conditional Keybinds

Here we provide a custom description string and only enable keybinds in a debug build.
```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    if (!tab) {
        Log::warn("Missing player tab; skipping reward SFX toggle.");
        return;
    }

    auto toggle = tab->addToggle("player.muterewardssfx");
    toggle->setDescription("Mute reward sound effects to reduce audio clutter during gameplay.");

#if DEBUG_BUILD
    // Only enable keybind handling during development to test binding logic
    toggle->handleKeybinds();
#endif
}
```

---

## Notes

- **Chaining API Calls**:  
  The UI library supports method chaining—`addToggle()` returns a pointer to the newly created toggle widget, on which you can immediately call `setDescription()` and `handleKeybinds()`.
- **Default Description Localization**:  
  When `setDescription()` is called without parameters, the system will attempt to look up a localized description based on the config key (`player.muterewardssfx`). If no entry is found, it falls back to a generic placeholder.
- **Keybinding Support**:  
  The `handleKeybinds()` call registers the toggle for automatic keybind display and input handling. Omitting this call will still create the toggle, but the user won’t be able to assign or view a hotkey in the UI.
- **Error Handling**:  
  If `MenuTab::find(...)` returns `nullptr`, any subsequent chaining will lead to undefined behavior. Always guard against missing tabs if your plugin may run in multiple contexts or versions where the tab identifier could differ.
- **Threading Considerations**:  
  Ensure that `init()` is invoked on the main/UI thread if the underlying GUI framework is not thread-safe.

---

**See Also:**  
- `gui::MenuTab::find(const std::string& id)`  
- `gui::ToggleWidget::setDescription(const std::string& text)`  
- `gui::ToggleWidget::handleKeybinds()`  
- Plugin or module lifecycle documentation for your application/framework.

# onModify

# `onModify`

```cpp
static void onModify(auto& self);
```

## Overview

The `onModify` function is a static callback intended to configure hook priority and toggle audio-related hooks when a mod’s settings change. Specifically, it ensures that the `FMODAudioEngine::playEffect` hook runs at the highest (`FIRST_PRIORITY`) level—preventing conflicts with other mods such as ControlVanillaSFX—and then enables or disables all registered hooks associated with the `"player.muterewardssfx"` configuration key.

---

## Parameters

| Name | Type      | Description                                                                                   |
| ---- | --------- | --------------------------------------------------------------------------------------------- |
| self | `auto&`   | Reference to the current mod or hook registration context. Provides access to hook flags, settings, and registry functions. |

> **Note:** The exact type of `self` is determined by the hook/mod framework in use. It generally exposes methods and macros like `FIRST_PRIORITY` and `HOOKS_TOGGLE_ALL`.

---

## Returns

```cpp
void
```

This function does not return a value. It performs in-place configuration of hook priority and toggles.

---

## Exceptions / Errors

`onModify` itself does **not** throw C++ exceptions. However, misuse of its macros may trigger assertions or runtime errors depending on your hook framework:

- **Invalid Hook Name**  
  If the string passed to `FIRST_PRIORITY` or `HOOKS_TOGGLE_ALL` does not correspond to a registered hook target, your framework’s assertion or error-handling policy may raise an error.
- **Macro Misordering**  
  Calling `HOOKS_TOGGLE_ALL` before setting the proper priority could lead to inconsistent hook states or conflicts with other mods.

---

## Examples

### Example 1: Basic Registration of the Mute Reward SFX Mod

In this example, we register a small “Mute Reward SFX” mod. It adds a boolean option `player.muterewardssfx` to the settings and binds `onModify` so that toggling this option will enable/disable all related sound-effect hooks.

```cpp
struct MuteRewardSfxMod {
    static void onModify(auto& self) {
        // Ensure our hook on FMODAudioEngine::playEffect runs first,
        // so no other mods can override or conflict.
        FIRST_PRIORITY("FMODAudioEngine::playEffect");

        // Toggle all hooks that reference the "player.muterewardssfx" setting.
        HOOKS_TOGGLE_ALL("player.muterewardssfx");
    }
};

// Register the mod with one boolean setting.
REGISTER_MOD("MuteRewardSfx")
    .addBool("player.muterewardssfx", /* defaultValue = */ true)
    .onModify(&MuteRewardSfxMod::onModify);
```

### Example 2: Swapping to First Priority for a Different Audio Hook

This example shows how you might adapt `onModify` to a different configuration key (e.g., muting ambient sounds). The pattern remains the same: bump your hook to the front of the queue, then toggle all hooks under your custom key.

```cpp
class AmbientSoundController {
public:
    static void onModify(auto& self) {
        // Give our ambient-sound hook top priority.
        FIRST_PRIORITY("FMODAudioEngine::playEffect");

        // Enable/disable ambient sound hooks based on "audio.disableAmbient".
        HOOKS_TOGGLE_ALL("audio.disableAmbient");
    }
};

REGISTER_MOD("AmbientSoundControl")
    .addBool("audio.disableAmbient", /* default = */ false)
    .onModify(&AmbientSoundController::onModify);
```

---

## Notes

- **Macro Order Matters**  
  Always call `FIRST_PRIORITY(...)` **before** `HOOKS_TOGGLE_ALL(...)`. This ensures the hook system updates priorities prior to enabling or disabling any hooks.
  
- **Conflict Avoidance**  
  The comment in the source—“change to FIRST_PRIORITY so ControlVanillaSFX (also by RayDeeUx) doesn’t bork”—highlights why this function escalates the hook. If your mod interacts with a widely used engine function (like `playEffect`), setting first priority avoids unpredictable interactions with other mods.

- **Hook Toggle Mechanism**  
  `HOOKS_TOGGLE_ALL("player.muterewardssfx")` typically iterates through all hooks whose registration key or metadata matches `"player.muterewardssfx"` and enables or disables them based on the current config. Ensure your hook registrations use the same key for consistent behavior.

- **Extensibility**  
  You can replicate this pattern to control any subset of hooks in your mod—just replace the hook target string in `FIRST_PRIORITY` and the configuration key in `HOOKS_TOGGLE_ALL`.

---

*End of documentation for `onModify`.*

# playEffect

# `playEffect`

Plays a sound effect via the FMOD audio engine, with additional game‑specific logic: when the player is dead and the game is active (i.e., not paused), certain “bad” sound effects are suppressed. Otherwise, it forwards the request directly to `FMODAudioEngine::playEffect`.

---

## Syntax

```cpp
int playEffect(
    gd::string path,
    float     speed,
    float     p2,
    float     volume
);
```

---

## Overview

`playEffect` is a wrapper around `FMODAudioEngine::playEffect` that adds game‑state checks. It obtains the current `PlayLayer` and enforces the following rules:

1. **Not in a PlayLayer**, **player alive**, or **play layer paused**:  
   The call is passed straight to the FMOD audio engine.

2. **Player dead and not paused**:  
   If the requested sound effect is listed in `badSFX`, the effect is suppressed (no audio) and the function returns `0`. Otherwise, it plays normally via FMOD.

This behavior prevents certain audio cues (“bad” sound effects) from playing after the player dies, enhancing the in‑game audio experience.

---

## Parameters

| Name    | Type        | Description                                                                                 |
|:--------|:------------|:--------------------------------------------------------------------------------------------|
| `path`  | `gd::string`| Filesystem path or identifier of the sound effect asset to play.                            |
| `speed` | `float`     | Playback speed multiplier (1.0 = normal speed, <1.0 = slower, >1.0 = faster).               |
| `p2`    | `float`     | Pitch/parameter delta used internally by FMOD (often left at `1.0f` for default behavior).  |
| `volume`| `float`     | Playback volume (0.0 = silent, 1.0 = full volume).                                          |

---

## Return Value

**Type:** `int`

- **> 0** — A unique identifier (channel/effect handle) returned by the FMOD engine.  
- **0**   — Effect was **not** played (either suppressed due to game logic or failed to start).

---

## Errors & Exceptions

- **Return Code**: A return value of `0` indicates that the effect was suppressed by game logic or failed to initialize.
- **Exceptions**:  
  - The function itself does **not** throw any custom exceptions.  
  - Underlying calls to `FMODAudioEngine::playEffect` _may_ throw if the FMOD library is misconfigured or if the audio device fails; consult FMOD’s documentation for details.

---

## Examples

### Example 1: Play a Generic Sound Effect

```cpp
#include "AudioManager.h"   // Declares playEffect
#include "gd.h"

// Play a coin pickup sound at normal speed and full volume
int sfxId = playEffect("res/sfx/coin_pickup.wav", 1.0f, 1.0f, 1.0f);
if (sfxId == 0) {
    // Either the effect failed or was suppressed (e.g., player just died)
    std::cerr << "Warning: Coin SFX did not play.\n";
}
```

### Example 2: Play a Fast, Low‑Volume Background Effect

```cpp
#include "AudioManager.h"
#include "gd.h"

// Rapid, subtle ambient wind effect in the background
int windSfx = playEffect("res/sfx/wind_loop.ogg", 1.5f, 1.0f, 0.3f);

// We can adjust the volume later using the returned ID (windSfx),
// provided it’s non-zero and managed by FMODAudioEngine.
```

---

## Notes

- **`badSFX` List**  
  Internally, a static container (e.g. `std::array<std::string_view, N> badSFX`) defines sound-effect paths to suppress when the player is dead. To modify this behavior, update that container.

- **Game‑State Checks**  
  ```cpp
  auto* pl = utils::get<PlayLayer>();
  if (!pl || !pl->m_player1->m_isDead || pl->m_isPaused) {
      // Not in active “dead‑player” mode → always play
      return FMODAudioEngine::playEffect(path, speed, p2, volume);
  }
  ```
  Only when `pl` exists, the player **is** dead, and the layer is **not** paused does suppression logic apply.

- **Threading & Performance**  
  Sound‑effect playback is typically thread‑safe in FMOD, but avoid calling heavy I/O operations on the main game thread. Preload common effects where possible.

- **Error Handling**  
  Always check the return value. A non‑zero ID enables future control (stop, volume fade, etc.). A `0` return value means no valid channel was created.

---

*Document generated on* `YYYY-MM-DD` *(replace with current date)*.