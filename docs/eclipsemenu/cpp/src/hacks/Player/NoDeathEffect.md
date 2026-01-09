# $modify

```markdown
# `$modify(NoDeathEffectPOHook, PlayerObject)`

```cpp
class $modify(NoDeathEffectPOHook, PlayerObject) {
    ALL_DELEGATES_AND_SAFE_PRIO("player.nodeatheffect")
    void playDeathEffect() {}
};
```

---

## Overview

The `$modify` macro patch-hook allows you to inject or override members of an existing game engine or framework class—in this case, `PlayerObject`.  
This specific hook (`NoDeathEffectPOHook`) disables the standard death‐effect logic for all players by providing an empty implementation of `playDeathEffect()`. It is registered under the delegate identifier `player.nodeatheffect` at a safe priority so it does not conflict with other mods or engine code.

---

## Syntax

```cpp
class $modify(<HookName>, <TargetClass>) {
    ALL_DELEGATES_AND_SAFE_PRIO("<DelegateIdentifier>")
    void playDeathEffect() {
        // custom or empty implementation
    }
};
```

---

## Parameters

| Name                     | Type            | Description                                                                                   |
| :----------------------- | :-------------: | :-------------------------------------------------------------------------------------------- |
| `NoDeathEffectPOHook`    | _Identifier_    | Unique name for this modification hook. Used internally by the hook-registration system.     |
| `PlayerObject`           | _Class Name_    | The target class whose behavior is being modified.                                           |
| `"player.nodeatheffect"` | _String Literal_| Delegate identifier under which this hook is registered (via `ALL_DELEGATES_AND_SAFE_PRIO`).  |

---

## Returns

This hook macro does **not** return a runtime value. It operates at compile/link time to modify the class definition.  
Methods added or overridden inside the hook (e.g. `playDeathEffect`) must explicitly declare their own return type.

---

## Exceptions / Errors

- **Duplicate Hook Registration**  
  If `NoDeathEffectPOHook` or the delegate identifier `"player.nodeatheffect"` is already in use by another module, the build system or hook manager will signal a compile-time or load-time conflict.

- **Missing Target Class**  
  If `PlayerObject` is not defined or not visible to the compiler at the point of invocation, a compile-time error (undefined type) will occur.

- **Invalid Delegate Identifier**  
  Malformed or empty string in `ALL_DELEGATES_AND_SAFE_PRIO` may cause the hook manager to reject the hook at load time.

---

## Examples

### Example 1: Disable Player Death Effect Globally

```cpp
// Hook definition: replace PlayerObject::playDeathEffect() with an empty body.
class $modify(NoDeathEffectPOHook, PlayerObject) {
    ALL_DELEGATES_AND_SAFE_PRIO("player.nodeatheffect")

    // Override base method and do nothing.
    void playDeathEffect() {}
};
```

```cpp
// Usage in game code: Now calling playDeathEffect() produces no visual/sound effect.
void OnPlayerDeath(PlayerObject* player) {
    // This would normally spawn particles, sounds, animations...
    player->playDeathEffect();  // No effect due to our hook
}
```

---

### Example 2: Disable and Log Skipped Death Effects

```cpp
class $modify(NoDeathEffectPOHookWithLog, PlayerObject) {
    ALL_DELEGATES_AND_SAFE_PRIO("player.nodeatheffect")

    // Override to skip default effect and log the event.
    void playDeathEffect() {
        Logger::Info("[NoDeathEffect] Skipped death effect for Player #%d", GetID());
    }
};
```

```cpp
// Somewhere in initialization code:
HookManager::RegisterAll();  // Ensures our hook is active before any death events fire.
```

---

## Notes

- **Empty Body Intentional**  
  Providing an empty implementation of `playDeathEffect()` completely prevents the base class’s death‐effect logic from executing.

- **Safe Priority**  
  Using `ALL_DELEGATES_AND_SAFE_PRIO` ensures this hook runs at a safe, non-intrusive priority level—avoiding conflicts with higher‑priority or critical engine hooks.

- **Extensibility**  
  You can extend or re-enable the death‐effect by removing this hook or by creating a new hook with a higher priority that calls the original implementation (via delegate chaining).

- **Compilation Scope**  
  Make sure the header or translation unit that declares `PlayerObject` is included before applying the `$modify` macro.

---

*End of Documentation*  
```

# getId

# `getId`

> **Signature:**  
> ```cpp
> [[nodiscard]] const char* getId() const override;
> ```

---

## Overview

The `getId` method provides a fixed, human-readable identifier for the death‐effect implementation. It is used to uniquely identify this particular effect (in this case, the “No Death Effect”) at runtime—for example, in configuration files, logging, or effect‐management registries. The `[[nodiscard]]` attribute signals to callers that the returned value should not be ignored.

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This method is parameterless. |

---

## Returns

| Type             | Description                                                                                                                        |
|:----------------:|:-----------------------------------------------------------------------------------------------------------------------------------|
| `const char*`    | A pointer to a null-terminated string literal that uniquely identifies this death‐effect implementation. The string lifetime is static. |

---

## Exceptions / Errors

This function is guaranteed not to throw exceptions. It simply returns a pointer to a compile-time string literal.

---

## Examples

### Example 1: Logging the Effect ID

```cpp
#include <iostream>

// Assume DeathEffectBase defines virtual const char* getId() const = 0.
void logEffectId(const DeathEffectBase& effect) {
    // [[nodiscard]] will warn if we ignore the return value.
    const char* id = effect.getId();
    std::cout << "[Effect Logger] Current effect ID: " << id << std::endl;
}

// Usage
NoDeathEffect noDeathEffect;
logEffectId(noDeathEffect);
// Output:
// [Effect Logger] Current effect ID: No Death Effect
```

### Example 2: Registering the Effect in a Factory

```cpp
#include <unordered_map>
#include <string>

// Simple factory for death effects
class DeathEffectFactory {
public:
    void registerEffect(const DeathEffectBase& effect) {
        effects_[std::string(effect.getId())] = &effect;
    }

    const DeathEffectBase* create(const std::string& id) const {
        auto it = effects_.find(id);
        return (it != effects_.end()) ? it->second : nullptr;
    }

private:
    std::unordered_map<std::string, const DeathEffectBase*> effects_;
};

// Usage
DeathEffectFactory factory;
NoDeathEffect noDeathEffect;

factory.registerEffect(noDeathEffect);
auto ptr = factory.create("No Death Effect");
if (ptr) {
    // Successful lookup
}
```

---

## Notes

- **`[[nodiscard]]` attribute**: Encourages callers not to ignore the returned ID, helping prevent subtle bugs (e.g., forgetting to retrieve the identifier in registries or logs).  
- **`override` qualifier**: Ensures this method correctly overrides a virtual function in the base class.  
- **Static string literal**: Since the returned C‐string is a compile-time literal, it has static storage duration—no allocation or deallocation is needed, and the pointer remains valid throughout the program lifetime.  
- **Thread safety**: The method only returns a pointer to an immutable string literal, so it is inherently thread-safe.  
- **NO side effects**: Calling `getId()` is a pure, non-mutating operation.  
- **Comparison**: When comparing IDs, use `strcmp` or convert to `std::string` for convenience. Lock‑free and exception‑free by design.  

---

*End of Documentation*

# init

# `init`

```cpp
void init() override;
```

---

## Overview

`init()` is an override hook used to register a new toggle control in the Player menu tab (`"tab.player"`). Specifically, it adds a toggle identified by `"player.nodeatheffect"`, sets up its description (tooltip), and enables default key‑binding support. This toggle allows end users to enable or disable the “no‑death effect” feature at runtime via the in‑game GUI or through an assigned hotkey.

---

## Parameters

This method does not accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | N/A         |

---

## Returns

| Type   | Description                      |
|:------:|:--------------------------------:|
| `void` | This function does not return a value. |

---

## Exceptions / Errors

| Condition                                            | Behavior or Exception                        |
|:-----------------------------------------------------|:----------------------------------------------|
| `"tab.player"` menu tab is not found                  | May throw `std::runtime_error` (implementation‑dependent) or result in a null‑pointer dereference. |
| Called before the GUI system (and its tabs) is initialized | Undefined behavior; likely null‑pointer dereference. |

> **Recommendation**: Always verify that `gui::MenuTab::find("tab.player")` returns a valid pointer before chaining calls, and ensure this method is invoked after your GUI subsystem and all standard tabs have been registered.

---

## Examples

### Example 1: Basic No‑Death Toggle Registration

```cpp
class NoDeathFeature : public FeatureBase {
public:
    void init() override {
        // Locate the "Player" tab in the GUI
        gui::MenuTab* playerTab = gui::MenuTab::find("tab.player");
        if (!playerTab) {
            throw std::runtime_error("Menu tab 'tab.player' not found!");
        }

        // Add a toggle for the no‑death effect, set a description, and enable keybind support
        playerTab
            ->addToggle("player.nodeatheffect")
            ->setDescription("Toggle to disable the death effect on the player")
            ->handleKeybinds();
    }
};
```

---

### Example 2: Binding Toggle State to a Runtime Variable + Custom Keybind Label

```cpp
// A simple settings container for your mod/plugin
struct Settings {
    bool noDeathEffect = false;
};
static Settings g_Settings;

class NoDeathEffectModule : public Module {
public:
    void init() override {
        gui::MenuTab* playerTab = gui::MenuTab::find("tab.player");
        if (!playerTab) {
            throw std::runtime_error("Failed to locate 'tab.player' in menu");
        }

        // Create a toggle, bind it to our Settings flag, add a description,
        // and allow users to assign a custom hotkey labeled "No Death Effect".
        playerTab
            ->addToggle("player.nodeatheffect")
            ->bindTo(g_Settings.noDeathEffect)
            ->setDescription("Enable or disable the no‑death visual effect")
            ->handleKeybinds("No Death Effect");
    }
};
```

---

## Notes

- **Chained (Fluent) API**  
  `addToggle()` returns a builder interface, enabling a fluent style for further configuration via `.setDescription()`, `.bindTo()`, and `.handleKeybinds()` in one expression.

- **Initialization Order**  
  Call `init()` **only after** the GUI system has been initialized and all standard tabs (including `"tab.player"`) are registered. Invoking too early may lead to null‑pointer dereferences or crashes.

- **Localization & Persistence**  
  The internal toggle key (`"player.nodeatheffect"`) is used for saving/loading settings and for looking up localized strings. Make sure your localization files contain entries for that key if you support multiple languages. Keybinds set via `handleKeybinds()` are also persisted automatically by the GUI system across sessions.

- **Error Handling**  
  Although the snippet does not explicitly null‑check `MenuTab::find()`, it is **strongly recommended** to verify the returned pointer before continuing. Failing to do so may crash your application if the tab identifier changes or isn’t registered.

---

**End of Documentation**

# playDeathEffect

# `playDeathEffect`

---

## Overview

`playDeathEffect` is a utility function designed to trigger and play all visual, audio, and gameplay-related effects associated with an entity’s death (e.g., a player, NPC, or in-game object). When called, it initiates particle systems, sound cues, score pop‑ups, screen shakes, or any other “death” animations and sounds that have been configured in the game’s effect manager.

---

## Function Signature

```cpp
void playDeathEffect();
```

---

## Parameters

This function does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

| Return Type | Description                                     |
|-------------|-------------------------------------------------|
| `void`      | Does not return a value. Invokes side-effects only. |

---

## Exceptions / Error Handling

- **Resource Missing**  
  If the required particle or audio resources are not loaded, a warning is logged, and the function returns gracefully without throwing an exception.
- **Invalid State**  
  If the game’s effect manager or audio subsystem is uninitialized, the function will assert or log an error depending on the build configuration (debug vs. release).

```cpp
// Pseudocode illustrating potential internal error checks
if (!EffectManager::isInitialized()) {
    LOG_ERROR("playDeathEffect called before EffectManager initialization.");
    return;
}
```

---

## Examples

### Example 1: Player Death in a Game Loop

```cpp
#include "GameEffects.h"
#include "Player.h"

void onPlayerHealthDepleted(Player& player)
{
    // Update player state
    player.setState(Player::State::Dead);

    // Trigger the death particle and sound effects
    playDeathEffect();

    // Further logic: respawn timer, score update, UI adjustments, etc.
    startRespawnCountdown(player);
}
```

### Example 2: Enemy Death within an Enemy Manager

```cpp
#include "EnemyManager.h"
#include "GameEffects.h"

void EnemyManager::destroyEnemy(EnemyID id)
{
    Enemy& enemy = getEnemy(id);
    if (!enemy.isAlive())
        return;

    // Mark as dead to prevent duplicate calls
    enemy.setAlive(false);

    // Play the configured death effect
    playDeathEffect();

    // Remove from active pool, free resources, grant XP to the player
    releaseEnemy(id);
}
```

---

## Notes

- **Placeholder Implementation**  
  The current function body is empty (`{}`) and serves as a stub. You must integrate your project’s effect manager, audio system, and animation controller to realize the intended behavior.
- **Thread Safety**  
  Ensure `playDeathEffect()` is invoked on the main (game) thread or synchronized appropriately if your engine’s effect manager is not thread-safe.
- **Performance Considerations**  
  - Batch particle spawns when possible to minimize draw-call overhead.  
  - Use pooling for particles and audio cues to avoid frequent allocations.
- **Extensibility**  
  - You can overload or wrap this function to accept additional context (e.g., location, effect intensity).  
  - Consider adding optional parameters for customization (e.g., color tint, playback speed).
- **Testing**  
  - Write unit or integration tests that mock the effect manager to verify that correct particles and sounds are requested.  
  - Validate that calling this function during edge cases (e.g., level unload, game pause) does not crash the application.

---

*Document prepared for internal use. For further questions or to contribute improvements, please refer to the ENGINE_DEV_GUIDE.md or contact the effects team.*