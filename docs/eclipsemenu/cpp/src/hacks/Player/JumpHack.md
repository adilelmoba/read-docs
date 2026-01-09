# getId

# `getId`

#### Signature
```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Overview

The `getId` method provides a unique, human-readable identifier for the containing class or feature. In this particular implementation, it always returns the literal `"Jump Hack"`. It is marked with `[[nodiscard]]` to encourage callers to handle or forward the returned identifier, and with `override` to indicate that it implements a virtual function from a base interface.

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| —         | —    | This function does not accept any parameters. |

---

## Returns

| Return Type      | Description                                                                                                                      |
| :--------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| `const char*`    | A pointer to a null‑terminated C‑string literal containing the identifier. In this implementation, the string is always `"Jump Hack"`. |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions or report errors. It simply returns a compile‑time constant string.

---

## Examples

Below are two practical scenarios demonstrating how to consume the `getId` method in client code.

### Example 1 – Logging the Identifier

```cpp
#include <iostream>

// Assume MyHack implements an interface that declares getId()
class MyHack : public IHack {
public:
    [[nodiscard]] const char* getId() const override {
        return "Jump Hack";
    }
};

int main() {
    MyHack hack;
    // Print the hack identifier to stdout
    std::cout << "Loaded hack: " << hack.getId() << std::endl;
    return 0;
}
```

**Output:**
```
Loaded hack: Jump Hack
```

---

### Example 2 – Registering the Identifier in a Manager

```cpp
#include <string>
#include <unordered_map>

class IHack {
public:
    virtual ~IHack() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

class JumpHack : public IHack {
public:
    [[nodiscard]] const char* getId() const override {
        return "Jump Hack";
    }
};

class HackManager {
public:
    void registerHack(const IHack& hack) {
        std::string id = hack.getId();
        hacks_[id] = &hack;
    }

    const IHack* findHack(const std::string& id) const {
        auto it = hacks_.find(id);
        return (it != hacks_.end() ? it->second : nullptr);
    }

private:
    std::unordered_map<std::string, const IHack*> hacks_;
};

int main() {
    JumpHack jumpHack;
    HackManager manager;
    manager.registerHack(jumpHack);

    if (auto* found = manager.findHack("Jump Hack")) {
        // Successfully retrieved the hack by its ID
    }
    return 0;
}
```

---

## Notes

- **Lifetime**: The returned C‑string is a static literal; it remains valid for the lifetime of the program. Do **not** attempt to modify or free it.
- **`[[nodiscard]]`**: By marking this function `[[nodiscard]]`, the compiler may warn if the return value is ignored. This helps ensure that callers pay attention to the hack’s identifier.
- **Override Behavior**: The `override` specifier guarantees that this method matches a virtual declaration in a base class. If the base signature changes, the compiler will emit an error here.
- **Thread Safety**: Since the returned string is a constant literal and no shared mutable state is accessed, calling `getId()` is inherently thread-safe.
- **Use Cases**:  
  - **Logging/Debugging**: Quickly identify which hack or module is active.  
  - **Registration/Lookup**: Use as a key in registries, configuration maps, or scripting bindings.

---

*End of documentation for `getId`.*


# init

# `init()` Method

```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.player");
    tab->addToggle("player.jumphack")
       ->setDescription()
       ->handleKeybinds();
}
```

---

## Overview

The `init()` method is the initialization hook for registering your module’s user interface controls. In this implementation, it locates the `"Player"` menu tab in the in‑game GUI and adds a toggle control bound to the internal configuration key `player.jumphack`. The toggle’s description is loaded automatically from the localization system, and keybind handling is enabled so users can assign a hotkey to turn the jump‑hack feature on or off.

---

## Parameters

This override does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| _N/A_ | — | This function is parameterless. |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

| Exception Type        | Condition                                                                                                     |
|-----------------------|---------------------------------------------------------------------------------------------------------------|
| `std::runtime_error`  | Thrown if `gui::MenuTab::find("tab.player")` fails to find or create the requested tab.                      |
| `std::logic_error`    | Potentially thrown if the toggle key `player.jumphack` is invalid or already registered.                      |
| `<GUI-specific>`      | Any errors arising from the GUI subsystem (e.g., invalid localization key in `setDescription()`).             |
| `<Keybind-specific>`  | Errors from the keybind manager when calling `handleKeybinds()` (e.g., failure to register or load a binding). |

> **Note:** If `MenuTab::find(...)` returns `nullptr` (in implementations where it does not throw), calling `addToggle()` will result in undefined behavior or a crash. Always ensure that a valid tab object is returned in your environment.

---

## Examples

### Example 1: Basic Jump‑Hack Module

```cpp
class JumpHackModule : public CheatModule {
public:
    void init() override {
        // Find (or create) the "Player" tab in the cheat menu
        auto tab = gui::MenuTab::find("tab.player");
        
        // Add a toggle for our jump‑hack feature, load the localized description,
        // and wire it up to the keybind system for user configuration.
        tab->addToggle("player.jumphack")
           ->setDescription()   // Loads "player.jumphack.description" from locale files
           ->handleKeybinds();  // Enables hotkey assignment in the GUI
    }

    // ... other hooks (e.g., onUpdate, onRender) ...
};
```

### Example 2: Custom Description and Default Keybind

```cpp
class AdvancedJumpHackModule : public CheatModule {
public:
    void init() override {
        auto playerTab = gui::MenuTab::find("tab.player");

        // Provide a hard‑coded description instead of relying on localization.
        // Also set up a default hotkey (e.g., 'J') for quick toggling.
        playerTab->addToggle("player.jumphack")
                 ->setDescription("Grants infinite mid‑air jumps.")
                 ->handleKeybinds('J');
    }

    // ... additional logic ...
};
```

---

## Notes

- **MenuTab Lookup**  
  `gui::MenuTab::find(tabKey)` returns an existing tab or creates a new one if none exists. Using `"tab.player"` ensures your toggle appears under the *Player* category in the cheat menu.

- **Localization (`setDescription()`)**  
  - **No-arg version**: Automatically fetches `<toggleKey>.description` (here, `"player.jumphack.description"`) from the locale files.  
  - **Arg version**: You can pass a custom string to override the default.

- **Keybind Handling (`handleKeybinds()`)**  
  Connects the toggle to your framework’s keybinding manager:
  - Without arguments, it reads/writes the user’s saved hotkey for `player.jumphack`.  
  - With a `char` or keycode argument, it sets a default key the first time the mod loads.

- **Threading & Timing**  
  Always invoke `init()` on the main or GUI thread during module registration to avoid data races or rendering glitches.

- **Error Safety**  
  Check for valid pointers (or catch exceptions) if your GUI/backend implementation might return `nullptr` or throw when a resource is missing. Proper error handling ensures your mod does not crash the host application.

---

*End of Documentation*

# isCheating

# `isCheating`

```cpp
[[nodiscard]] bool isCheating() const override;
```

---

## Overview

`isCheating()` is a utility method that reports whether the “jump hack” cheat is currently enabled for the player. Internally, it queries the global configuration store for the boolean flag `"player.jumphack"`. Because cheating detection is critical, the method is marked `[[nodiscard]]` to ensure callers do not inadvertently ignore its return value. It also `override`s a virtual definition in the base/parent interface.

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Return Value

| Return Type | Description                                                                 |
|-------------|-----------------------------------------------------------------------------|
| `bool`      | `true` if the configuration flag `"player.jumphack"` is set (cheating); <br>`false` otherwise. |

---

## Exceptions / Errors

This method delegates to `config::get<"player.jumphack", bool>()`, so any exceptions thrown by the configuration subsystem may propagate:

| Exception Type                   | Condition                                                                    |
|----------------------------------|------------------------------------------------------------------------------|
| `config::KeyNotFoundError`       | The key `"player.jumphack"` does not exist in the configuration store.       |
| `config::TypeMismatchError`      | The value at `"player.jumphack"` is not a `bool`.                            |
| Other `std::exception` derivatives | Any other runtime/configuration errors encountered by `config::get`.         |

---

## Examples

### Example 1: Simple Cheat Check

```cpp
#include "PlayerCheatDetector.h"
#include <iostream>

void onPlayerSpawn(const Player& player)
{
    PlayerCheatDetector detector{ player };
    if (detector.isCheating()) {
        std::cerr << "[Warning] Jump hack detected! Applying penalty...\n";
        detector.applyPenalty();
    }
}
```

### Example 2: Unit Testing the Cheat Flag

```cpp
#include <cassert>
#include "config/System.h"
#include "PlayerCheatDetector.h"

void testJumpHackFlag()
{
    // Enable jump hack in config for testing
    config::set<"player.jumphack", bool>(true);
    assert(PlayerCheatDetector().isCheating() == true);

    // Disable jump hack in config
    config::set<"player.jumphack", bool>(false);
    assert(PlayerCheatDetector().isCheating() == false);

    std::cout << "testJumpHackFlag passed.\n";
}
```

### Example 3: Cached Lookup (Performance Consideration)

```cpp
#include "PlayerCheatDetector.h"

// If checking repeatedly in a tight loop, cache the result:
void updateFrame(const Player& player)
{
    PlayerCheatDetector detector{ player };
    static const bool cheatActive = detector.isCheating();

    if (cheatActive) {
        // Avoid expensive config lookups every frame
        detector.notifyCheat();
    }
}
```

---

## Notes

- **No side effects**: This method only reads the configuration; it does not modify any state.
- **`[[nodiscard]]`**: Encourages callers to actually handle the cheating state.
- **`override`**: Implements a virtual interface, ensuring uniform cheat‑checking across different player types.
- **Compile‑time key**: Uses a `config::get<"player.jumphack", bool>()` overload, enabling compile‑time verification of the key literal.
- **Thread safety**: Depends on the thread-safety guarantees of the underlying `config::` system; if your application is multithreaded, ensure the config subsystem is appropriately synchronized.
- **Performance**: Frequent calls may incur lookup overhead—consider caching the result if the cheat flag won’t change during a session.

# pushButton

# `pushButton`

## Overview
The `pushButton` method handles a player’s button press event by marking the player as performing a jump action and delegating the actual button‑press logic to its base class (`PlayerObject`). This allows the derived `Player` (or other subclass) to inject custom behavior (i.e., setting the `jump` flag) while reusing the existing button‑handling implementation provided by `PlayerObject`.

```cpp
bool pushButton(PlayerButton p0) {
    jump = true;
    return PlayerObject::pushButton(p0);
}
```

---

## Declaration

```cpp
bool pushButton(PlayerButton p0);
```

---

## Parameters

| Name | Type           | Description                                                                 |
|:----:|:--------------:|:----------------------------------------------------------------------------|
| `p0` | `PlayerButton` | The identifier of the button that was pressed (e.g., `PlayerButton::Jump`). |

---

## Returns

**Type:** `bool`

**Description:**  
- Returns `true` if the button press was successfully processed by the base class (`PlayerObject::pushButton`).  
- Returns `false` if the base class handled the event as invalid or if processing failed.

---

## Exceptions / Errors

This function does not throw exceptions. However, callers should be aware of the following:

- **Invalid `PlayerButton` value:** If `p0` is not a valid enumeration value, behavior is undefined; ensure you pass a valid `PlayerButton`.
- **Base‑class failure:** If `PlayerObject::pushButton(p0)` fails (returns `false`), no exception is thrown, but the caller will receive `false` to indicate the failure.

---

## Examples

### Example 1: Triggering a Jump

```cpp
#include "Player.h"
#include "PlayerButton.h"

int main() {
    Player myPlayer;
    
    // Simulate pressing the Jump button
    bool handled = myPlayer.pushButton(PlayerButton::Jump);
    
    if (handled) {
        std::cout << "Jump initiated successfully!\n";
    } else {
        std::cout << "Failed to initiate jump.\n";
    }

    return 0;
}
```

### Example 2: Mapping Multiple Button Presses

```cpp
#include "Player.h"
#include "PlayerButton.h"
#include <vector>

void handleInput(Player& player, const std::vector<PlayerButton>& inputs) {
    for (auto btn : inputs) {
        if (player.pushButton(btn)) {
            std::cout << "Button " << static_cast<int>(btn) 
                      << " was handled.\n";
        } else {
            std::cout << "Button " << static_cast<int>(btn) 
                      << " could not be handled.\n";
        }
    }
}

int main() {
    Player hero;
    std::vector<PlayerButton> commands = {
        PlayerButton::MoveLeft,
        PlayerButton::MoveRight,
        PlayerButton::Jump,
        PlayerButton::Fire
    };

    handleInput(hero, commands);
    return 0;
}
```

---

## Notes

- **Side effect:** This override sets the `jump` member flag to `true` before invoking the base‑class logic.
- **Base‑class delegation:** After marking the jump flag, it calls `PlayerObject::pushButton(p0)` to perform standard button processing (collision checks, event queuing, etc.).
- **Extensibility:** If additional button types or custom behaviors are needed (e.g., playing a sound on button press), extend this method accordingly before or after the base‑class call.
- **Thread safety:** Ensure that `pushButton` is called from the game’s main thread or otherwise synchronized, since it mutates the `jump` flag and relies on the base class’s internal state.

# update

```markdown
## `update`

### Overview
The `update` method advances the state of the game layer for a single frame, with special handling for jump resets. If a jump was initiated (`jump` flag is true), both player entities are forcibly marked as being on the ground before and after the base class update to ensure consistent physics state. After the base update, the method clears the `jump` flag to avoid repeated processing.

### Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `dt` | `float` | Elapsed time (delta time) since the last frame. Used by the inherited `GJBaseGameLayer::update` implementation for time-based calculations. |

### Returns
`void`  
This method does not return a value.

### Exceptions/Errors
- This method assumes that `m_player1`, `m_player2`, and the `GJBaseGameLayer` infrastructure are valid. If any of these pointers are `nullptr`, the null checks prevent dereferencing and no exception is thrown.
- No explicit exceptions are raised by this method.

### Examples

**Example 1: Standard frame update**
```cpp
GameLayer layer;
float deltaTime = 1.0f / 60.0f;
layer.update(deltaTime);
```
During each game loop iteration you would call `update(dt)` to refresh the scene, ensuring player ground states are synchronized if a jump occurred.

**Example 2: Handling a jump event**
```cpp
layer.jump = true;
layer.update(0.016f);
```
After setting `jump` to true (e.g., when a player initiates a jump), calling `update` ensures both player objects are marked as being on solid ground before and after the base update. The flag is cleared automatically, preventing repeated resets.

### Notes
- The method overrides or extends `GJBaseGameLayer::update(float)`; derived layers should call the base implementation as shown to retain normal update behavior.
- The double ground-state assignment (before and after the base update) guards against any intermediate logic that might temporarily clear the `m_isOnGround` flag during the inherited update sequence.
- The `jump` flag acts as a one-shot signal; it is reset to `false` after the method finishes to avoid reapplying the ground-state correction on subsequent frames.
- This method relies on `m_player1` and `m_player2` being valid player instances. Null checks are performed to avoid dereferencing invalid pointers, but callers should ensure players are initialized when jumps are expected.
```