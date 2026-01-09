# $modify

```markdown
# `$modify(PlayerObjectHPHookImpl, PlayerObject)` Hook Class

A hook-based modification of the `PlayerObject` class that intercepts calls to `toggleVisibility` whenever the `"player.hideplayer"` delegate is invoked. This override forces the visibility flag to `false`—ensuring the player is always shown, regardless of the incoming parameter.

---

## Overview

The `$modify(PlayerObjectHPHookImpl, PlayerObject)` macro‑generated class installs a delegate hook on the `"player.hideplayer"` event. It overrides the original `PlayerObject::toggleVisibility(bool)` method so that every attempt to hide the player (`true`) is coerced to show them (`false`).

---

## Method Signature

```cpp
void toggleVisibility(bool p0);
```

---

## Parameters

| Name | Type   | Description                                                      |
|:----:|:------:|:-----------------------------------------------------------------|
| p0   | `bool` | The requested visibility state (`true` = hide, `false` = show). **Ignored** by this override. |

---

## Returns

**`void`**  
This method does not return a value.

---

## Exceptions / Errors

This hook implementation does **not** throw C++ exceptions.  
However, potential runtime issues include:

- **Hook registration failure:** If the `"player.hideplayer"` delegate is not recognized or registration fails, the hook will never be invoked.
- **Invalid object state:** Calling the base `PlayerObject::toggleVisibility` on an uninitialized or deleted object may lead to undefined behavior (crash).

---

## Examples

### Example 1: Basic Hook Installation

```cpp
// In your module/plugin initialization:
class $modify(PlayerObjectHPHookImpl, PlayerObject) {
    ADD_HOOKS_DELEGATE("player.hideplayer");

    // Force the player to always be visible.
    void toggleVisibility(bool p0) {
        PlayerObject::toggleVisibility(false);
    }
};
```

### Example 2: Logging the Override

```cpp
#include "Logger.h"

class $modify(PlayerObjectHPHookImpl, PlayerObject) {
    ADD_HOOKS_DELEGATE("player.hideplayer");

    void toggleVisibility(bool p0) {
        Logger::info("[Hook] toggleVisibility called with p0=%s; forcing visible",
                     p0 ? "true" : "false");
        PlayerObject::toggleVisibility(false);
    }
};
```

### Example 3: Conditionally Allow Hiding (Advanced)

```cpp
class $modify(PlayerObjectHPHookImpl, PlayerObject) {
    ADD_HOOKS_DELEGATE("player.hideplayer");

    void toggleVisibility(bool p0) {
        // Suppose we only allow hiding for admin users:
        if (this->isAdmin()) {
            PlayerObject::toggleVisibility(p0);  // honor original request
        } else {
            PlayerObject::toggleVisibility(false); // override for non‑admins
        }
    }
};
```

---

## Notes

- **Hooking Framework**  
  The `$modify(...)` and `ADD_HOOKS_DELEGATE(...)` macros rely on your engine’s hooking infrastructure. Ensure your module is loaded **before** any gameplay logic that triggers `"player.hideplayer"`.

- **Parameter Ignored by Design**  
  This override deliberately ignores the `p0` argument to enforce a single consistent outcome (player always visible). If you need more nuanced behavior (e.g. allowing hides under certain conditions), add your logic inside the override.

- **Delegate String Must Match**  
  The literal `"player.hideplayer"` must exactly match the event or delegate name used by the engine. Typos or mismatches will prevent the hook from firing.

- **Thread Safety**  
  Register hooks on the main/game thread during initialization. Avoid dynamic hook registration while gameplay code is running to prevent race conditions.

- **Performance**  
  The override adds minimal overhead (a single extra function call). If you chain many hooks, consider the cumulative cost and register only the hooks you truly need.

---

*End of Documentation*  
```

# getId

```markdown
# `getId`

## Overview
The `getId` method returns a constant, null‑terminated string that uniquely identifies this action or component at runtime. In this specific implementation, it always returns the literal `"Hide Player"`. This ID is typically used for logging, serialization, registration in factories/registries, or conditional logic based on the action’s type.

```cpp
[[nodiscard]] const char* getId() const override { 
    return "Hide Player"; 
}
```

---

## Parameters
This method does **not** take any parameters.

| Parameter | Type   | Description            |
|:---------:|:------:|:-----------------------|
| ‑‑        | ‑‑     | No parameters required |

---

## Returns
| Return Type   | Description                                                                                  |
|:-------------:|:---------------------------------------------------------------------------------------------|
| `const char*` | A pointer to a null‑terminated string literal representing the unique ID: `"Hide Player"`. |

---

## Exceptions / Error Handling
This function is guaranteed not to throw any exceptions. It simply returns a static string literal.

---

## Examples

### Example 1: Printing the Action ID
```cpp
#include <iostream>
#include <cstring>

// Assume HidePlayerAction implements getId()
HidePlayerAction hidePlayer;

int main() {
    std::cout << "Current action ID: " << hidePlayer.getId() << std::endl;
    // Output: Current action ID: Hide Player
    return 0;
}
```

### Example 2: Comparing IDs for Conditional Logic
```cpp
#include <iostream>
#include <cstring>

// Registry or dispatcher that handles actions by string ID
void processAction(const Action& action) {
    if (std::strcmp(action.getId(), "Hide Player") == 0) {
        std::cout << "Executing hide-player logic." << std::endl;
        // ... perform hide player operation ...
    } else {
        std::cout << "Unknown action: " << action.getId() << std::endl;
    }
}

// Usage
int main() {
    HidePlayerAction hidePlayer;
    processAction(hidePlayer);
    return 0;
}
```

---

## Notes
- **`[[nodiscard]]`**: Warns if the caller ignores the returned pointer. Since this ID is often critical for logic flow, you should not discard it.
- **`override`**: Indicates that this function overrides a virtual method in a base class.
- **String Literal Lifetime**: The returned pointer refers to a static string literal stored in read‑only memory. Do **not** attempt to `delete` or modify it.
- **Thread Safety**: Returning a static literal is inherently thread‑safe.
- **Use Cases**:
  - Registering the action in a factory or registry.
  - Logging or debugging to identify which action is being processed.
  - Conditional branching based on action type.

---
```


# getId

# `getId`

```cpp
[[nodiscard]] const char* getId() const override { 
    return "No Hide Trigger"; 
}
```

---

## Overview

The `getId` method provides a stable, human‑readable identifier for the implementing trigger (in this case, the *No Hide Trigger*). It overrides a virtual interface to return a constant C‑string. The returned value can be used for logging, debugging, comparison, or user‑facing messages.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | No parameters. |

---

## Returns

| Type            | Description                                                                                           |
|:---------------:|-------------------------------------------------------------------------------------------------------|
| `const char*`   | A pointer to a null‑terminated, static C‑string that uniquely identifies this trigger. Lifespan is the entire program run. |

---

## Exceptions / Errors

This method is guaranteed **not** to throw exceptions. It simply returns a compile‑time constant string literal.

---

## Examples

Below are two practical examples illustrating typical uses of `getId()`.

### Example 1: Logging the Trigger ID

```cpp
#include <iostream>

void logTriggerId(const YourTriggerBaseClass& trigger) {
    // getId() is annotated [[nodiscard]], so ignore warnings if you capture return
    const char* id = trigger.getId();
    std::cout << "[Trigger Log] Activated trigger: " << id << std::endl;
}

// Usage
NoHideTrigger noHide;
logTriggerId(noHide);
// Output: [Trigger Log] Activated trigger: No Hide Trigger
```

### Example 2: Comparing Trigger IDs in a Registry

```cpp
#include <string>
#include <vector>
#include <algorithm>

bool containsNoHideTrigger(const std::vector<YourTriggerBaseClass*>& allTriggers) {
    return std::any_of(allTriggers.begin(), allTriggers.end(),
        [](const YourTriggerBaseClass* trg) {
            // Compare return value of getId() to known identifier
            return std::string(trg->getId()) == "No Hide Trigger";
        });
}

// Usage
std::vector<YourTriggerBaseClass*> triggers = { &someOtherTrigger, &noHide };
bool found = containsNoHideTrigger(triggers);
// found == true
```

---

## Notes

- **`[[nodiscard]]` attribute**: The compiler will warn if the return value of `getId()` is discarded. This encourages you to actually use the ID (e.g., for logging or comparison).
- **Static string lifetime**: The returned pointer points to a string literal with static storage duration; it remains valid for the entire runtime of the application.
- **`override` specifier**: Ensures that this method matches a virtual signature in the base class/interface. Any change in the base signature will trigger a compile‑time error.
- **No hidden side‑effects**: This accessor is purely informational and does not modify any internal state.

---

*End of `getId` documentation.*

# init

## `init`

### Overview
Initializes the player-related menu toggle inside the GUI, allowing users to hide or show the player avatars. When the toggle is triggered, it disables the automatic “hide trigger” configuration, retrieves the current game layer, and toggles the visibility of the primary (and secondary, if dual-mode) player objects based on their current invisibility state.

### Parameters
This method overrides a base class method and does not accept any parameters.

### Returns
`void`  
Does not return a value. It performs initialization side effects only.

### Exceptions/Errors
- If the `GJBaseGameLayer` instance is not available (`nullptr`), the method exits early without attempting to toggle player visibility.
- No explicit exceptions are thrown here, but this method assumes that the menu tab and player objects exist; if they do not, this could lead to undefined behavior.

### Examples
1. **Player Toggle Initialization during Mod Startup**
   ```cpp
   void MyMod::init() {
       // Calls the overridden init to ensure the player toggle is registered
       PlayerToggle::init();
       // Additional initialization...
   }
   ```
   This ensures that when the mod initializes, the “Hide Player” toggle is available in the player menu.

2. **Responding to Toggle Activation at Runtime**
   ```cpp
   // User activates the toggle in-game:
   // - config::set ensures no automatic re-hide occurs
   // - Visibility toggles for each player that exists
   ```
   The code executed when the user toggles visibility handles both single and dual mode seamlessly without requiring extra logic elsewhere.

### Notes
- The toggle is located under the “player” menu tab (`tab.player`), so the GUI must already contain this tab when `init` is called.
- `config::set("player.nohidetrigger", false);` prevents other systems from automatically re-hiding the player, ensuring the user’s manual action is respected.
- Player visibility toggling uses the `PlayerObjectTVHook` wrapper and relies on the current invisibility state (`m_isPlayerInvis`) to determine the action.
- Dual-mode support is handled by checking `gjbgl->m_gameState.m_isDualMode` before accessing the second player.
- Guard clauses ensure no null access occurs when the game layer or player objects are missing.
- Any initialization mistakes (missing tabs or hooks) could lead to null dereferences, so this method should be called only after the GUI and game layer are fully initialized.

# init

```markdown
# `init`

## Overview
Initializes the player-related GUI controls when the module loads. This method registers a toggle under the player tab that forces player sprites to become visible whenever the user activates the option. It also ensures that visibility is reapplied for both player slots, supporting dual-mode gameplay.

## Parameters
This method takes no parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| — | — | — |

## Returns
| Type | Description |
|------|-------------|
| `void` | Does not return a value. Sets up the GUI toggle and its associated behavior. |

## Exceptions / Errors
This method performs null checks before interacting with the game layer (e.g., `GJBaseGameLayer`). If the game layer is unavailable (`nullptr`), the method simply returns without taking any action. No exceptions are thrown.

## Examples

### Example 1: Basic Initialization
Call `init()` during your module’s startup sequence (e.g., in `Module::init()`), ensuring the “Show Player” toggle is available as soon as the GUI is displayed.
```cpp
void Module::init() {
    PlayerVisibilityController::init();
}
```

### Example 2: Debugging Visibility Toggles
Use the toggle in the GUI to force the player sprites to reappear whenever you need to verify that both single- and dual-player visibility logic works.
```cpp
// From the GUI, enable "player.nohidetrigger" to re-render player objects.
```

## Notes
- The toggle is added to `gui::MenuTab::find("tab.player")` and is labeled `"player.nohidetrigger"`, with keybind handling enabled.
- Activating the toggle forces the configuration key `"player.hideplayer"` to `false`, preventing the player character from hiding.
- Player visibility is toggled by calling `toggleVisibility` on `PlayerObjectTVHook`, using the current invisibility flag to determine the new state.
- Supports both single-player and dual-mode by checking `gjbgl->m_gameState.m_isDualMode`.
- This method overrides a base implementation (`override` keyword), indicating polymorphic behavior in a derived GUI controller class.

# isCheating

# `isCheating`

```cpp
[[nodiscard]] bool isCheating() const override;
```

---

## Overview

The `isCheating` method queries the global configuration to determine whether the player has enabled the “no hide trigger” cheat mode (`player.nohidetrigger`).  
This flag can be used by game logic, UI components or subsystems (e.g. achievements, physics) to alter behavior when cheat mode is active.

---

## Parameters

This method takes **no** parameters.

---

## Returns

**bool**  
- Returns `true` if the configuration key `player.nohidetrigger` is set to `true` (cheat mode enabled).  
- Returns `false` otherwise.

---

## Exceptions / Errors

Although `isCheating` itself does not explicitly throw, the underlying `config::get` call may generate errors if:  

| Condition                                                                  | Behavior                                        |
|----------------------------------------------------------------------------|-------------------------------------------------|
| The key `"player.nohidetrigger"` is missing from the configuration store. | May throw a `config::ConfigError` (or similar). |
| The stored value cannot be converted to a `bool`.                          | May throw a `config::ConfigError` or `std::runtime_error`. |
| Configuration subsystem is uninitialized.                                  | Undefined behavior (assertion failure or exception). |

---

## Examples

### Example 1: Disabling achievements when cheats are active

```cpp
#include "GameSession.h"
#include "Logger.h"

void handleEndOfGame(GameSession& session)
{
    if (session.player.isCheating()) {
        Logger::warn("Cheat mode detected! Disabling achievements for this session.");
        session.achievements.disableAll();
    } else {
        Logger::info("Normal gameplay. Achievements remain enabled.");
    }
}
```

### Example 2: Printing cheat status to console

```cpp
#include <iostream>
#include <iomanip>
#include "Player.h"

void printCheatStatus(const Player& player)
{
    bool cheating = player.isCheating();
    std::cout << std::boolalpha
              << "Cheat mode ('player.nohidetrigger') is "
              << (cheating ? "ON" : "OFF") << std::endl;
}
```

---

## Notes

- **Implementation detail**:  
  ```cpp
  [[nodiscard]] bool isCheating() const override {
      return config::get<"player.nohidetrigger", bool>();
  }
  ```
  A compile‑time string literal (`"player.nohidetrigger"`) is used as the key for type‑safe retrieval.
- The `[[nodiscard]]` attribute encourages callers to handle the returned value; ignoring it may indicate a logic oversight.
- Being marked `override` ensures this signature matches a virtual function in the base class or interface.
- **Precondition**: The configuration system must be initialized (e.g. loaded from file or defaults) before calling this method to avoid runtime errors.

# toggleVisibility

# `toggleVisibility`

Toggles the invisibility state of a player object by updating its internal flag and invoking the base-class visibility logic.

---

## Prototype

```cpp
void toggleVisibility(bool invisible);
```

---

## Overview

The `toggleVisibility` method sets the player’s invisibility flag (`m_isPlayerInvis`) and then calls the base-class implementation (`PlayerObject::toggleVisibility`) to propagate the change (e.g., updating rendering layers, network state, AI awareness, etc.). Use this method when you need to programmatically hide or reveal a player character in the game world.

---

## Parameters

| Name       | Type   | Description                                                             |
|------------|--------|-------------------------------------------------------------------------|
| `invisible` | `bool` | Pass `true` to make the player invisible (stealth mode), or `false` to make the player visible. |

---

## Returns

This function does **not** return a value.

---

## Exceptions / Errors

- **Null‐pointer dereference**: If `m_fields` is not initialized prior to calling this method, dereferencing `m_fields->m_isPlayerInvis` may lead to undefined behavior or a crash.
- No exceptions are thrown by this function under normal operation.

---

## Examples

```cpp
#include "PlayerCharacter.h"

// Example 1: Enter stealth mode (player becomes invisible).
PlayerCharacter* player = getLocalPlayer();
if (player) {
    player->toggleVisibility(true);
    // Now the player is hidden from rendering, AI perception, and other players.
}
```

```cpp
#include "PlayerCharacter.h"

// Example 2: Exit stealth mode (player becomes visible again).
PlayerCharacter* player = findPlayerById(42);
if (player && player->isInvisible()) {
    player->toggleVisibility(false);
    // Player is now visible to all systems (render, AI, network updates).
}
```

---

## Notes

- This method **overrides** `PlayerObject::toggleVisibility(bool)` in order to synchronize the derived‐class field `m_fields->m_isPlayerInvis`.
- Internally:
  ```cpp
  void toggleVisibility(bool p0) {
      m_fields->m_isPlayerInvis = p0;
      PlayerObject::toggleVisibility(p0);
  }
  ```
- Ensure that calls to `toggleVisibility` occur in your game’s main or logic thread to prevent race conditions.
- No additional cleanup is required after toggling; the base-class call handles any event firing, network updates, or rendering‑layer adjustments needed.

# toggleVisibility

# `toggleVisibility`

## Overview
The `toggleVisibility` method is intended to control the visibility state of the current `PlayerObject`.  
In its current implementation, **it will always hide** the player (i.e., set visibility to `false`), regardless of the boolean parameter passed. This function wraps the underlying `PlayerObject::toggleVisibility(bool)` call.

---

## Syntax
```cpp
void toggleVisibility(bool visible);
```

---

## Parameters

| Name    | Type   | Description                                                                                         |
|---------|--------|-----------------------------------------------------------------------------------------------------|
| visible | `bool` | Desired visibility state. When `true`, the player **should** be shown; when `false`, the player **should** be hidden. **Note:** currently ignored (always hides). |

---

## Returns
`void`  
> This method does not return a value.

---

## Exceptions / Errors
This function does **not** throw any exceptions.  
However, you must ensure that the `PlayerObject` instance on which it is invoked is valid.

---

## Examples

### Example 1: Hiding the player (passing `true`)
```cpp
// Assume 'player' is a valid object derived from PlayerObject.
player.toggleVisibility(true);
// Despite passing 'true', the internal implementation always hides the player (visibility = false).
```

### Example 2: Hiding the player (passing `false`)
```cpp
// You might expect this to hide the player, which it does.
// But note: it behaves identically to passing 'true' due to the hardcoded false.
player.toggleVisibility(false);
```

### Example 3: Correctly showing and hiding via the base method
```cpp
// Workaround for proper toggling—call the base class method directly:
player.PlayerObject::toggleVisibility(true);   // Show the player
player.PlayerObject::toggleVisibility(false);  // Hide the player
```

---

## Notes
- **Parameter Ignored**: The `visible` parameter is currently not used. Internally, this method unconditionally calls:
  ```cpp
  PlayerObject::toggleVisibility(false);
  ```
  causing the player to always be hidden.
- **Likely Placeholder/Bug**: If the original intent was to respect the `visible` flag, the implementation should be updated to:
  ```cpp
  void toggleVisibility(bool visible) {
      PlayerObject::toggleVisibility(visible);
  }
  ```
- **Recommendation**: Until the above change is made, use the direct `PlayerObject::toggleVisibility(bool)` call for correct show/hide behavior at runtime.

# toggleVisibility

# `toggleVisibility`

---

## Overview

The `toggleVisibility` method is a convenience wrapper around the `PlayerObject::toggleVisibility` base‐class call. Although it accepts a boolean parameter indicating the desired visibility state, it unconditionally forces the player object to become visible by always passing `true` to the underlying implementation.

---

## Function Signature

```cpp
void toggleVisibility(bool p0);
```

---

## Parameters

| Name | Type  | Description                                                                                   |
|:-----|:------|:----------------------------------------------------------------------------------------------|
| p0   | bool  | Desired visibility state. **Ignored** by this implementation — the object will always become visible. |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions & Error Handling

- This method itself does not throw any exceptions.
- Any exceptions or errors thrown by `PlayerObject::toggleVisibility(bool)` (the base‐class function) will propagate to the caller.
- If the underlying visibility toggle involves rendering or resource loads, runtime errors may occur according to that subsystem’s error‑reporting strategy.

---

## Usage Examples

Below are two practical examples demonstrating how to call `toggleVisibility`. In both cases, the player object will be made visible regardless of the boolean value passed in.

### Example 1: Simple Visibility Toggle Call

```cpp
#include "PlayerObject.h"

int main() {
    PlayerObject player;

    // Attempt to hide the player (p0 = false).
    // Implementation override causes the player to remain visible.
    player.toggleVisibility(false);

    // Verify or update UI based on the expected visible state...
    // e.g., HUD::showPlayerIcon(player.isVisible());
    
    return 0;
}
```

### Example 2: Conditional Logic Around Visibility

```cpp
#include "PlayerObject.h"

void onRespawn(PlayerObject &player) {
    // Game logic might decide to spawn players invisibly for a fade‑in effect:
    bool shouldBeInvisible = true;

    // toggleVisibility ignores the flag and always sets visibility to true,
    // so you may need to implement your own fade-in if you actually want invisibility.
    player.toggleVisibility(shouldBeInvisible);

    // Continue other respawn logic...
    // e.g., player.resetHealth();
    //       player.startFadeIn(1.0f);
}
```

---

## Notes

- **Parameter Ignored**  
  The `p0` parameter is never used; the method always calls:
  ```cpp
  PlayerObject::toggleVisibility(true);
  ```
  As a result, calling `toggleVisibility(false)` has the same effect as `toggleVisibility(true)`.

- **Possible Bug or By‑Design?**  
  If the intent was to allow both showing and hiding, consider updating the implementation to forward the actual `p0` value:
  ```cpp
  void toggleVisibility(bool p0) {
      PlayerObject::toggleVisibility(p0);
  }
  ```
  Otherwise, document clearly that this wrapper only ever forces visibility on.

- **Rendering & Resource Impact**  
  Toggling visibility often triggers rendering or resource‐loading operations. Ensure that repeated calls do not introduce performance bottlenecks, especially in tight game loops.

- **Thread Safety**  
  If your game engine supports multithreaded rendering or object updates, ensure that this call is made on the appropriate thread/context as required by the rendering pipeline.

---

*End of Documentation for `toggleVisibility`*