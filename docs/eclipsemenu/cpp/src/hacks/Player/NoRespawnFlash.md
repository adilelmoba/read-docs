# $modify

# `$modify` Hook: **NoRespawnFlashPOHook** on `PlayerObject`

---

## Overview

The `$modify(NoRespawnFlashPOHook, PlayerObject)` macro injection disables the default respawn‐flash effect of the `PlayerObject` class. By overriding its `playSpawnEffect()` method with an empty implementation and registering at a safe priority via the delegation channel `"player.norespawnflash"`, this hook provides a clean, zero‑overhead way to suppress any spawn visual effects.

---

## Macro Definition

```cpp
class $modify(NoRespawnFlashPOHook, PlayerObject) {
    ALL_DELEGATES_AND_SAFE_PRIO("player.norespawnflash")
    void playSpawnEffect() {}
};
```

### Macro Parameters

| Parameter      | Type           | Description                                                                             |
| -------------- | -------------- | --------------------------------------------------------------------------------------- |
| `NoRespawnFlashPOHook` | Identifier     | Unique name for the hook.                                                               |
| `PlayerObject` | C++ class name | The target class to modify (in this case, the in‑game player object).                   |

---

## Method Documentation: `playSpawnEffect`

```cpp
void playSpawnEffect();
```

### Parameters

> **None.** This override takes no arguments.

### Return Value

| Type | Description                               |
| ---- | ----------------------------------------- |
| void | No return value; the method is a no‑op.   |

### Exceptions / Errors

- **No exceptions** are thrown by this override.
- If the macro hooking system fails (e.g., incorrect `TargetClass` or missing delegation support), an engine‑level assertion or compile‑time error may occur (implementation‑dependent).

---

## Usage Examples

### Example 1: Global Disabling of Respawn Flash

Place the hook definition in a central module or patch file that’s compiled before any `PlayerObject` instances are created:

```cpp
// File: NoRespawnFlashPOHook.cpp
#include "GameHooks.h"  // hypothetical header that brings in $modify, ALL_DELEGATES macros

class $modify(NoRespawnFlashPOHook, PlayerObject) {
    ALL_DELEGATES_AND_SAFE_PRIO("player.norespawnflash")
    void playSpawnEffect() {}
};

// Elsewhere in your game initialization:
Game::initialize();  // From now on, no player will see a spawn flash.
```

### Example 2: Runtime Toggling via Delegation

Use the `"player.norespawnflash"` delegation channel to enable or disable the no‑flash behavior based on a config setting or in‑game event:

```cpp
// Subscribe early, e.g., in your main module init:
Delegate::subscribe("player.norespawnflash", [](DelegateArgs& args) {
    bool skipFlash = GameConfig::get().getBool("Gameplay.skipRespawnFlash");
    if (!skipFlash) {
        // Unsubscribe to restore the original playSpawnEffect behavior
        Delegate::unsubscribe("player.norespawnflash");
    }
});

// Later, toggling the config flag will automatically control the hook.
```

---

## Notes & Implementation Details

- **Hook Priority**  
  `ALL_DELEGATES_AND_SAFE_PRIO` ensures this override executes at a safe (low‑risk) priority and can co‑exist with other mods/hook layers.

- **Dynamic Control**  
  The delegation channel `"player.norespawnflash"` allows you to subscribe/unsubscribe at runtime without recompiling, offering flexible control over the spawn effect.

- **Zero Performance Overhead**  
  Because `playSpawnEffect()` is overridden to an empty implementation, the runtime cost is effectively nil.

- **Initialization Order**  
  Ensure this hook is compiled and linked **before** any `PlayerObject` instances are instantiated; otherwise the original spawn effect may execute once.

- **Compatibility**  
  If multiple hooks target `PlayerObject::playSpawnEffect()`, verify their priorities or delegation channels to avoid conflicts.

---

> **See Also:**  
> - `ALL_DELEGATES_AND_SAFE_PRIO` macro documentation  
> - Delegate system guide (`Delegate::subscribe`, `Delegate::unsubscribe`)  
> - `PlayerObject` class reference (original `playSpawnEffect()` behavior)

# getId

```markdown
# `getId()`

```cpp
[[nodiscard]] const char* getId() const override { return "No Respawn Flash"; }
```

---

## Overview

The `getId()` method returns a unique, human‑readable identifier for this feature or module. In this particular implementation, it always returns the literal `"No Respawn Flash"`. It is marked with `[[nodiscard]]` to encourage callers to use the returned value, and `override` to indicate that it implements a virtual function from a base interface.

---

## Declaration

| Signature                                      | Description                                 |
|:-----------------------------------------------|:--------------------------------------------|
| `[[nodiscard]] const char* getId() const override;` | Returns a static identifier string literal. |

---

## Parameters

This function takes **no** parameters.

---

## Returns

| Type              | Description                                                                                       |
|:------------------|:--------------------------------------------------------------------------------------------------|
| `const char*`     | A pointer to a null‑terminated string literal `"No Respawn Flash"`. The pointer refers to static storage. |

---

## Exceptions / Errors

This function:

- Does **not** throw any exceptions.
- Does **not** perform any dynamic memory allocation.
- Is effectively `noexcept` by design.

---

## Examples

### Example 1: Simple Logging

```cpp
#include <iostream>

// Assume MyFeature inherits from an interface that declares getId().
void logFeature(const IFeature& feature) {
    // [[nodiscard]] encourages us not to ignore this return value.
    const char* id = feature.getId();
    std::cout << "Feature ID: " << id << "\n";
}

int main() {
    MyFeature noRespawnFlash;
    logFeature(noRespawnFlash);
    // Output:
    // Feature ID: No Respawn Flash
    return 0;
}
```

---

### Example 2: Registering Features in a Manager

```cpp
#include <iostream>
#include <unordered_map>
#include <string>

// Simplified base interface
class IFeature {
public:
    virtual ~IFeature() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

// Feature manager that indexes features by their getId() string
class FeatureManager {
public:
    bool registerFeature(IFeature* feature) {
        const char* id = feature->getId();
        // Prevent duplicate registration
        if (features_.count(id) != 0) {
            return false;
        }
        features_.emplace(id, feature);
        return true;
    }

private:
    std::unordered_map<std::string, IFeature*> features_;
};

int main() {
    FeatureManager manager;
    MyFeature noRespawnFlash;

    if (manager.registerFeature(&noRespawnFlash)) {
        std::cout << noRespawnFlash.getId() << " registered successfully.\n";
    } else {
        std::cout << "Feature registration failed (duplicate ID?).\n";
    }

    return 0;
}
```

---

## Notes

- **Static Storage**  
  The returned C‑string is a string literal with static storage duration. You must **not** attempt to `delete` or `free` it.

- **Thread Safety**  
  Since the method returns a constant string literal without side effects, it is inherently thread-safe.

- **`[[nodiscard]]` Attribute**  
  Applying `[[nodiscard]]` signals to users and certain compilers that ignoring the return value is likely a programming mistake.

- **`override` Specifier**  
  Ensures the compiler checks that this signature matches a virtual function in the base class, preventing accidental mismatches.

- **Lightweight Implementation**  
  The call is effectively a direct return of a compile‑time constant, so there is no runtime overhead beyond returning a pointer.
```

---

*End of documentation.*

# init

# `init()`

```cpp
void init() override;
```

---

## Overview

The `init()` method is responsible for registering and configuring the **No Respawn Flash** toggle in the Player tab of the in‑game GUI menu. When called (typically at startup or when the GUI is being constructed), it locates the `"tab.player"` menu tab, adds a toggle control keyed by `"player.norespawnflash"`, sets up its description text, and enables keybind handling for that toggle.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| _–_  | –    | This method does not accept any arguments. |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Error Conditions

| Exception / Error    | Condition                                                                                     |
|----------------------|-----------------------------------------------------------------------------------------------|
| `std::runtime_error` | Thrown if the `"tab.player"` menu tab cannot be found (e.g. if `MenuTab::find(...)` returns `nullptr`). |
| –                    | Misusing or calling this method outside of the GUI initialization phase may lead to undefined behavior or crashes. |

---

## Examples

### Example 1: Basic Toggle Registration

```cpp
class PlayerMenuSection : public GUISection {
public:
    // Called automatically when the GUI is built
    void init() override {
        // Find (or create) the Player tab in the menu
        auto tab = gui::MenuTab::find("tab.player");
        if (!tab) {
            throw std::runtime_error("Player tab not found");
        }

        // Add the "No Respawn Flash" toggle, auto‑load its description, enable keybinds
        tab->addToggle("player.norespawnflash")
           ->setDescription()
           ->handleKeybinds();
    }
};
```

### Example 2: Customizing the Description Text

If you prefer to provide a custom description string (overriding the default localization key):

```cpp
void PlayerMenuSection::init() {
    auto tab = gui::MenuTab::find("tab.player");
    if (!tab) {
        throw std::runtime_error("Player tab not found");
    }

    tab->addToggle("player.norespawnflash")
       ->setDescription("Disables the blinding flash effect when your character respawns.")
       ->handleKeybinds();
}
```

---

## Notes

1. **`override` Keyword**  
   This method overrides a virtual function in the base GUI section class. Ensure your class inherits from the proper interface (e.g., `GUISection` or similar).

2. **MenuTab Lookup**  
   - `gui::MenuTab::find("tab.player")` returns a pointer to the existing Player tab.  
   - If no such tab exists, `find()` will return `nullptr`, so it’s good practice to check and handle the error (or let it propagate as an exception).

3. **Chained API Calls**  
   - `.addToggle("player.norespawnflash")` registers a new toggle with a unique identifier, used for internal state and localization look‑ups.  
   - `.setDescription()` with no arguments auto‑loads a description based on the toggle’s ID (requires a matching entry in your localization/resource files).  
   - `.handleKeybinds()` sets up the toggle to respond to user‑configured keybinds in the settings.

4. **Initialization Timing**  
   Call `init()` during the GUI/menu initialization phase—before rendering begins—to ensure all controls appear correctly and keybinds are applied.

5. **Extensibility**  
   You can further customize the toggle (e.g., default on/off state, tooltip text, grouping) by extending the fluent interface returned by `addToggle(...)` prior to calling `.setDescription()` and `.handleKeybinds()`. For example:
   ```cpp
   tab->addToggle("player.norespawnflash")
      ->setDefault(true)
      ->setTooltip("Toggle respawn flash effect")
      ->setDescription()
      ->handleKeybinds();
   ```
---
<sub>Generated on — &lt;date&gt;</sub>

# playSpawnEffect

# `playSpawnEffect`

---

## Overview

```cpp
void playSpawnEffect();
```

The `playSpawnEffect` method is responsible for triggering the visual and audio effects associated with an entity “spawning” into the game world. When called, it dispatches the necessary animations, particle systems, and sound cues so that the player sees and hears the entity’s arrival. By default, this function is a no‑operation (stub) in the base implementation and is intended to be overridden by derived classes to provide entity‑specific spawn behavior.

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | No parameters |

---

## Returns

| Type | Description |
| ---- | ----------- |
| `void` | This function does not return a value. |

---

## Exceptions / Errors

The base implementation does not explicitly throw exceptions. However, concrete overrides or underlying engine subsystems invoked by this method _may_ propagate exceptions if something goes wrong during effect loading or playback:

| Exception Type        | Condition                                                                 |
| --------------------- | ------------------------------------------------------------------------- |
| `std::runtime_error`  | Effect asset fails to load (e.g., missing file or corrupted data).        |
| `GraphicsException`   | Rendering subsystem fails to initialize or render the spawn animation.    |
| `AudioException`      | Audio subsystem fails to play the spawn sound cue.                        |

> **Note:** If your engine uses a different error‑handling strategy (error codes, logging, etc.), adapt accordingly.

---

## Examples

### Example 1: Basic usage in an entity constructor

```cpp
class Enemy : public GameEntity {
public:
    Enemy(const std::string& type, Vector3 position)
      : GameEntity(type, position)
    {
        // Standard initialization...
        playSpawnEffect();  // Trigger the default spawn effect upon creation
    }
};
```

### Example 2: Conditional spawn effect in a spawner

```cpp
class Spawner {
public:
    void spawnEntity(std::shared_ptr<GameEntity> entity) {
        if (!entity->isAlive()) {
            entity->respawn();
            entity->playSpawnEffect();  // Play effect only when (re)spawning
        }
    }
};
```

### Example 3: Overriding in a derived class for custom behavior

```cpp
class BossEnemy : public Enemy {
public:
    BossEnemy(const std::string& type, Vector3 position)
      : Enemy(type, position)
    {}

    // Override to add boss‑specific visuals and sounds
    void playSpawnEffect() override {
        // Optionally call base to keep standard enemy spawn effects
        Enemy::playSpawnEffect();

        // Extra camera shake
        CameraEffects::shake(/* intensity */ 1.5f, /* duration */ 0.75f);

        // Emit a special aura particle system around the boss
        ParticleSystem::emit("BossSpawnAura", getPosition());

        // Play a custom roar sound
        AudioSystem::playSound("BossRoar.ogg", getPosition());
    }
};
```

---

## Notes

- **Intended for Override**: The base version is empty—override it in subclasses to implement actual spawn visuals/audio.
- **Thread Safety**: Do **not** call on worker threads unless your engine’s rendering/audio systems are explicitly thread‑safe. Prefer invoking on the main (game) thread.
- **Performance**: Spawn effects can be CPU/GPU/audio intensive. Consider pooling particle emitters and reusing sound instances to minimize allocations and load stalls.
- **Resource Management**: Cache effect assets (textures, particle templates, sound cues) up front to avoid run‑time loading hitches.
- **Cross‑Platform**: Leverage your engine’s abstracted effect system to ensure consistent behavior across PC, consoles, and mobile devices.
- **Sequencing**: If you need to delay or sequence multiple effects (e.g., staggered particle bursts), consider chaining callbacks or using a timeline/animation scheduler.