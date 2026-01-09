# getClosestObject

```markdown
# `getClosestObject`

## Overview

`getClosestObject` is a utility function that, given a collection of game objects and a starting‐position object, finds the game object whose X‑coordinate is the closest one immediately “behind” a small forward threshold from that start position. In detail, the function:

1. Sorts the input vector of `GameObject*` in ascending order by each object’s X position.
2. Iterates through the sorted list and tracks the last object whose `(obj->getPositionX() - 10)` is still less than the start position’s X.
3. Stops scanning as soon as an object is found that lies more than 10 units ahead of the start position.
4. Returns the tracked object pointer (or `nullptr` if no object meets the criterion).

> **Use Case**: Quickly determine which object a player (or camera, or other “start position”) is about to encounter on the X‑axis within a 10‑unit window, by reusing an already‐collected list of scene objects.

---

## Function Signature

```cpp
static GameObject* getClosestObject(std::vector<GameObject*>& vec, StartPosObject* startPos);
```

---

## Parameters

| Parameter   | Type                               | Description                                                                                       |
|-------------|------------------------------------|---------------------------------------------------------------------------------------------------|
| `vec`       | `std::vector<GameObject*>&`        | A reference to a vector of pointers to `GameObject`. **This vector is sorted _in place_.**        |
| `startPos`  | `StartPosObject*`                  | Pointer to a `StartPosObject` providing the reference X coordinate for proximity calculations.   |

---

## Returns

`GameObject*`  
- Returns a pointer to the `GameObject` whose X position is the greatest value that still satisfies:  
  ```cpp
  obj->getPositionX() - 10 < startPos->getPositionX()
  ```
- Returns `nullptr` if no object in `vec` meets this criterion.

---

## Exceptions / Error Conditions

| Condition                      | Outcome                                                                                       |
|--------------------------------|-----------------------------------------------------------------------------------------------|
| `startPos == nullptr`          | **Undefined behavior** (dereferencing a null pointer leads to a crash).                       |
| Any element in `vec` is `nullptr` | **Undefined behavior** (dereferencing a null pointer in the loop leads to a crash).            |
| Memory allocation during sort  | May throw `std::bad_alloc` (implementation-specific allocation failure).                     |
| `getPositionX()` side effects  | Assumes that `GameObject::getPositionX()` and `StartPosObject::getPositionX()` do not throw.  |

---

## Examples

### Example 1: Finding the closest object within a 10‑unit forward window

```cpp
#include <iostream>
#include <vector>
// Assume GameObject and StartPosObject are defined as follows:

class GameObject {
public:
    GameObject(const std::string& name, float x) : m_name(name), m_x(x) {}
    float getPositionX() const { return m_x; }
    std::string getName()    const { return m_name; }
private:
    std::string m_name;
    float       m_x;
};

class StartPosObject {
public:
    StartPosObject(float x) : m_x(x) {}
    float getPositionX() const { return m_x; }
private:
    float m_x;
};

// Declaration from your codebase:
static GameObject* getClosestObject(std::vector<GameObject*>& vec, StartPosObject* startPos);

int main() {
    std::vector<GameObject*> objects = {
        new GameObject("Ally",    5.0f),
        new GameObject("Enemy",  18.0f),
        new GameObject("Neutral",25.0f),
        new GameObject("Bonus",   9.0f)
    };

    StartPosObject start(20.0f);
    GameObject* closest = getClosestObject(objects, &start);

    if (closest) {
        std::cout << "Closest object: " 
                  << closest->getName() 
                  << " at X = " 
                  << closest->getPositionX() 
                  << "\n";
    } else {
        std::cout << "No object found within the 10‑unit window.\n";
    }

    // Cleanup
    for (auto ptr : objects) delete ptr;
    return 0;
}
```

**Output** (after sorting X ascending: 5, 9, 18, 25):  
```
Closest object: Enemy at X = 18
```

---

### Example 2: No qualifying object (returns `nullptr`)

```cpp
#include <iostream>
#include <vector>

// Reuse GameObject and StartPosObject from Example 1
static GameObject* getClosestObject(std::vector<GameObject*>& vec, StartPosObject* startPos);

int main() {
    // All objects are too far ahead of the start position (startX = 0)
    std::vector<GameObject*> objects = {
        new GameObject("Asteroid", 15.0f),
        new GameObject("UFO",      30.0f)
    };

    StartPosObject start(0.0f);
    GameObject* closest = getClosestObject(objects, &start);

    if (!closest) {
        std::cout << "No object within 10 units ahead of startX = " 
                  << start.getPositionX() << "\n";
    }

    for (auto ptr : objects) delete ptr;
    return 0;
}
```

**Output**:
```
No object within 10 units ahead of startX = 0
```

---

## Notes

- **In‑Place Sorting**: The input vector `vec` will be reordered by ascending `getPositionX()`. If you need to preserve the original order, make a copy before calling this function.
- **Fixed Offset**: The hard‑coded offset of `10` units is baked into the logic (`obj->getPositionX() - 10`). If a different threshold is required, consider refactoring to accept a parameter.
- **Complexity**:  
  - Sorting: _O(n log n)_  
  - Linear scan: _O(n)_  
  - Total worst‑case: _O(n log n)_
- **C++ Standard**: Uses `std::ranges::sort` (C++20). If you must support older standards, replace with `std::sort` and an equivalent comparator.
- **Thread Safety**: Not thread‑safe on the same vector instance, since it sorts `vec` in place.
- **Corner Cases**:  
  - Objects exactly at `startPos->getPositionX() + 10` are ignored (neither condition matches).
  - If multiple objects share the same X position within the window, the one encountered last in sorted order is returned (i.e., the one with the highest X less than `startPosX + 10`).

---
```

# getId

# `getId`

```cpp
[[nodiscard]] const char* getId() const override { return "Smart StartPos"; }
```

---

## Overview

The `getId` method provides a unique, human-readable identifier for the implementing class or component. It is an override of a virtual interface method (often used in factory registries, logging, diagnostics, or plugin scenarios) and returns a pointer to a null‑terminated string literal describing the component as `"Smart StartPos"`. The `[[nodiscard]]` attribute encourages callers not to ignore the returned identifier.

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------|
| —    | —    | This method is parameterless. |

---

## Returns

| Type           | Description                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| `const char*`  | Pointer to a string literal (`"Smart StartPos"`) that uniquely identifies this component. The caller must **not** attempt to `delete` or modify this string. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It simply returns a pointer to a compile-time string literal.

---

## Examples

Below are two practical usage examples demonstrating how you might call `getId()` in different contexts.

### Example 1: Logging the Identifier

```cpp
#include <iostream>

// Assume MySmartStartPos implements getId()
void logComponentId(const SomeBaseClass& component) {
    std::cout << "Component ID: " << component.getId() << std::endl;
}

int main() {
    MySmartStartPos startPos;
    logComponentId(startPos);
    // Output: Component ID: Smart StartPos
    return 0;
}
```

### Example 2: Comparing Identifiers in a Factory

```cpp
#include <string>
#include <vector>
#include <algorithm>

std::vector<SomeBaseClass*> registry = { /* pointers to various components */ };

SomeBaseClass* findSmartStartPos() {
    auto it = std::find_if(registry.begin(), registry.end(),
        [](const SomeBaseClass* comp) {
            return std::string(comp->getId()) == "Smart StartPos";
        });
    return (it != registry.end()) ? *it : nullptr;
}

int main() {
    SomeBaseClass* smartStart = findSmartStartPos();
    if (smartStart) {
        // Found the Smart StartPos component
    }
    return 0;
}
```

---

## Notes

- **`[[nodiscard]]`**  
  The attribute signals to callers that the return value is important and should not be discarded. Compilers may emit a warning if you ignore the returned string.
- **String Lifetime**  
  The returned pointer refers to a static string literal embedded in the binary. It remains valid for the entire program execution and must **not** be deallocated or modified.
- **Performance**  
  This method is trivial and does not perform any heap allocations or complex logic. Calling it is effectively as cheap as returning a pointer.
- **Thread Safety**  
  Since the returned string is a compile-time constant, it is inherently thread-safe to call from multiple threads concurrently.
- **Override Contract**  
  As an `override`, this method adheres to the base class signature and contract. Ensure that any derived implementations maintain the same semantics (i.e., returning a unique, immutable identifier).

# init

```markdown
# `init()`

```cpp
void init() override;
```

## Overview

The `init()` method is an override hook used to configure and register a new toggle control in the GUI’s Level menu tab. When called (typically during the GUI initialization phase), it:

1. Retrieves the **Level** menu tab via its identifier `"tab.level"`.
2. Adds a toggle control for the `"level.smartstartpos"` setting.
3. Enables key‐binding management on that toggle.
4. Associates a descriptive tooltip (or placeholder) with the control.

This toggle can be used to turn "Smart Start Position" logic on or off at runtime and lets the end user bind a hotkey to this action.

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | –           |

---

## Returns

| Return Type | Description                                |
|-------------|--------------------------------------------|
| `void`      | Does not return a value. Configures state. |

---

## Exceptions / Errors

| Exception Type    | Condition                                                                                      |
|-------------------|------------------------------------------------------------------------------------------------|
| `std::runtime_error` (or custom error) | Thrown if the GUI framework cannot find a menu tab with the ID `"tab.level"`. |
| Undefined Behavior| Dereferencing `nullptr` if `gui::MenuTab::find("tab.level")` returns `nullptr`.                 |

> **Note:** Always ensure that the menu tab `"tab.level"` exists before calling `init()`, or guard against a `nullptr` return.

---

## Examples

### Example 1: Basic Usage in a GUI Initialization Routine

```cpp
class LevelMenuConfigurator : public gui::IInitializer {
public:
    void init() override {
        // Find the "Level" tab and add the Smart Start Position toggle
        auto tab = gui::MenuTab::find("tab.level");
        if (!tab) {
            throw std::runtime_error("Level menu tab not found! Cannot initialize SmartStartPos toggle.");
        }

        tab->addToggle("level.smartstartpos")
           ->handleKeybinds()            // Enable hotkey binding support
           ->setDescription("Enable Smart Start Position");
    }
};

// Somewhere in the application startup:
LevelMenuConfigurator configurator;
configurator.init();
```

### Example 2: Custom Description and Default State

```cpp
class CustomLevelMenu : public gui::IInitializer {
public:
    void init() override {
        auto levelTab = gui::MenuTab::find("tab.level");
        if (!levelTab) {
            // Fallback or logging if the tab is missing
            LOG_ERROR("Failed to locate 'tab.level'. Skipping SmartStartPos toggle creation.");
            return;
        }

        auto smartStartToggle = levelTab->addToggle("level.smartstartpos");
        smartStartToggle->handleKeybinds()
                         ->setDescription(
                             "When enabled, the game will automatically choose a "
                             "smart starting position based on map layout."
                         );

        // Optionally set the default state in code
        smartStartToggle->setValue(true);
    }
};
```

---

## Notes

- **Chained Builder Pattern**:  
  The calls to `addToggle`, `handleKeybinds`, and `setDescription` follow a fluent interface (builder pattern). Each call returns a reference to the newly created control, allowing concise, chainable configuration.

- **Keybind Handling**:  
  `handleKeybinds()` integrates the toggle into the application’s hotkey manager. Without this call, the toggle will still appear but cannot respond to keyboard shortcuts.

- **Description Text**:  
  - Calling `setDescription()` with **no** argument may clear any existing tooltip or apply a default placeholder (implementation‐specific).  
  - It is recommended to supply a meaningful description string to enhance accessibility and user guidance.

- **Error Checking**:  
  Always verify that `gui::MenuTab::find(...)` returns a valid pointer before dereferencing. Failing to do so typically results in a null-pointer dereference and application crash.

- **Threading**:  
  This method should run on the GUI thread (or during a safe initialization phase). Invoking it from background threads may lead to race conditions or undefined behavior within the GUI subsystem.
```


# init

# `init` Method Documentation

---

## Overview

The `init` method prepares a game level for play by resetting all portal- and position-related state and then delegating the remainder of the initialization to its base class, `PlayLayer`. This ensures that any residual data from a previous play session is cleared before launching the level’s gameplay layer.

---

## Method Signature

```cpp
bool init(GJGameLevel* level, bool unk1, bool unk2);
```

---

## Parameters

| Name   | Type             | Description                                                                                 |
| ------ | ---------------- | ------------------------------------------------------------------------------------------- |
| level  | `GJGameLevel*`   | Pointer to the game level object that defines the level’s metadata, layout, and properties. |
| unk1   | `bool`           | Unlabeled boolean flag passed through to the base `PlayLayer::init`.                         |
| unk2   | `bool`           | Unlabeled boolean flag passed through to the base `PlayLayer::init`.                         |

> **Note:** The parameters `unk1` and `unk2` are forwarded directly to the base class initialization routine (`PlayLayer::init`). Their exact semantics depend on the version of the engine and game mode. They often control mode-specific toggles such as “preview only” or “enable scripts.”

---

## Returns

| Return Type | Description                                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------------------- |
| `bool`      | `true` if the level was successfully initialized (including base class init); `false` otherwise.            |

---

## Exceptions / Errors

This method does **not** throw C++ exceptions on failure. Instead, it propagates any failure status returned by the base class `PlayLayer::init`. If `PlayLayer::init` returns `false`, `init` will also return `false`, signaling that the initialization did not complete successfully.

---

## Usage Examples

Below are two practical examples demonstrating how `init` might be used in different contexts.

### Example 1: Standard Level Initialization

```cpp
#include "PlayLayer.h"
#include "GJGameLevel.h"

void launchStandardLevel(GJGameLevel* levelData) {
    PlayLayer* playLayer = PlayLayer::create();  // Assumes a static factory or constructor
    if (!playLayer->init(levelData, /*unk1=*/false, /*unk2=*/false)) {
        std::cerr << "Failed to initialize PlayLayer for standard level." << std::endl;
        // Handle initialization failure: cleanup, user prompt, fallback, etc.
        return;
    }
    director->pushScene(playLayer->getScene());
}
```

### Example 2: Quick Preview Mode

```cpp
#include "PlayLayer.h"
#include "GJGameLevel.h"

// Quick preview might disable certain gameplay features (scripts, scoring, etc.)
void launchPreviewMode(GJGameLevel* levelData) {
    PlayLayer* playLayer = PlayLayer::create();
    if (!playLayer->init(levelData, /*unk1=*/true, /*unk2=*/true)) {
        std::cerr << "Failed to initialize PlayLayer for preview mode." << std::endl;
        return;
    }
    director->pushScene(playLayer->getScene());
}
```

---

## Notes

- **State Reset:**  
  On invocation, `init` clears the following containers to ensure no leftover portal or position data remains:
  - `m_dualPortals`
  - `m_gamemodePortals`
  - `m_miniPortals`
  - `m_speedChanges`
  - `m_mirrorPortals`
  - `m_startPositions`

- **Duplicate Clear Call:**  
  In the original source, `m_miniPortals.clear()` appears twice. This is redundant; one call suffices.

- **Delegation to Base Class:**  
  After resetting internal state, the method returns the result of `PlayLayer::init(level, unk1, unk2)`. All further initialization (graphics setup, physics, event listeners, etc.) is handled by the base class.

- **Thread Safety:**  
  Ensure that calls to `init` and any prior cleanup happen on the main/game thread to avoid race conditions with rendering or input handling.

- **Error Handling:**  
  Always check the boolean return value. A failure in `PlayLayer::init` may indicate missing resources (textures, scripts), version mismatches, or invalid level data.

---

*Documentation generated by the Development Team.*

# resetLevel

# `resetLevel`

---

## Overview

`resetLevel` is a member function that reinitializes the current level’s state. It provides an optional “smart start position” feature—if enabled in the configuration, it iterates through all registered start‐position objects and calls `setupStartPos` for each. Finally, it invokes the base class (`PlayLayer`) implementation of `resetLevel` to perform the standard level‐reset procedure.

---

## Declaration

```cpp
void resetLevel();
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

While `resetLevel` itself does not explicitly throw, the following error conditions can occur indirectly:

| Source                       | Condition                                                                                      |
|------------------------------|------------------------------------------------------------------------------------------------|
| `config::get<bool>(…)`       | If the underlying configuration system fails or types do not match, it may throw an exception. |
| `m_fields->m_startPositions` | Dereferencing `m_fields` or iterating on an invalid container may lead to undefined behavior.  |
| `setupStartPos(obj)`         | Any preconditions inside `setupStartPos` (e.g., null-pointer checks) may trigger assertions or exceptions. |

---

## Usage Examples

### Example 1: Basic Level Reset

```cpp
#include "GameLayer.h"
#include "config.h"

int main() {
    // Assume MyGameLayer derives (directly or indirectly) from PlayLayer
    MyGameLayer layer;

    // Perform a standard reset of the current level
    layer.resetLevel();

    // ... continue game loop ...
    return 0;
}
```

### Example 2: Enabling Smart Start Positions

```cpp
#include "GameLayer.h"
#include "config.h"

int main() {
    // Enable the "smart start position" feature in the config
    config::set<bool>("level.smartstartpos", true);

    MyGameLayer layer;
    
    // This call will set up each StartPosObject before calling the base resetLevel
    layer.resetLevel();

    // ... continue game loop ...
    return 0;
}
```

### Example 3: Conditional Reset in Gameplay

```cpp
#include "GameLayer.h"
#include "config.h"

void onPlayerDeath(MyGameLayer& layer) {
    // If the player dies, we always want to reset the level
    // Smart start positions will be applied if configured.
    layer.resetLevel();
}
```

---

## Notes & Implementation Details

- **Smart Start Positions**  
  The check `config::get<bool>("level.smartstartpos", false)` determines whether the “smart” regeneration of start positions is enabled. The second argument (`false`) is the default value if the key is missing.

- **Iteration over Start Positions**  
  ```cpp
  for (StartPosObject* obj : m_fields->m_startPositions)
      setupStartPos(obj);
  ```
  Each `StartPosObject` stored in `m_fields->m_startPositions` will be passed to `setupStartPos`, allowing the game to position players or entities at contextually appropriate locations (for example, avoiding hazards).

- **Base Class Reset**  
  After optionally re‐setting start positions, the call to `PlayLayer::resetLevel()` ensures that all standard cleanup and initialization logic defined in the parent class is executed (e.g., clearing entities, resetting timers, reloading resources, etc.).

- **Thread Safety & Reentrancy**  
  This function is **not** inherently thread-safe. If your game uses multiple threads (for loading or background tasks), ensure that no data races occur on `m_fields` or shared configuration data.

- **Preconditions**  
  - `m_fields` must be a valid (non-null) pointer before calling `resetLevel`.  
  - The container `m_fields->m_startPositions` should be initialized and owned by the layer or its parent.

- **Extensibility**  
  Subclasses can override `resetLevel` again to inject additional per-level logic, but should call `Super::resetLevel()` (or `PlayLayer::resetLevel()`) to preserve the base reset behavior and smart‐start functionality.

---

*Document created by: Expert Software Engineering Documentation Team*

# setupStartPos

# `setupStartPos`

## Overview

`setupStartPos` initializes and configures a `StartPosObject`’s level settings by performing two steps:

1. **Inherit Defaults**  
   It first copies the default start settings (dual‐mode, gamemode, mini‐collider, and speed) from the current level’s global settings.

2. **Override from Nearby Portals/Triggers**  
   It then looks for special “portal” or “speed‐change” objects in close proximity to the start position (using `getClosestObject`). If any are found within the predefined X‑axis window, it overrides the inherited defaults accordingly:
   - **Dual Portals** toggle dual‐mode on/off.
   - **Gamemode Portals** force a specific game mode (cube, ship, ball, etc.).
   - **Mini Portals** toggle the mini‐collider on/off.
   - **Speed‑Change Triggers** set the starting speed (Slow → Fastest).

This allows level designers to place invisible (or visible) portal objects around a start marker to customize how a player begins a segment, without manually editing the level settings object.

---

## Function Signature

```cpp
void setupStartPos(StartPosObject* startPos);
```

---

## Parameters

| Name      | Type                    | Description                                                                                               |
|-----------|-------------------------|-----------------------------------------------------------------------------------------------------------|
| `startPos`| `StartPosObject*`       | Pointer to the start‐position object whose settings will be initialized and/or overridden.               |

---

## Returns

`void`  
This function does **not** return a value; it modifies the `m_startSettings` member of the provided `StartPosObject`.

---

## Exceptions / Error Conditions

| Condition                                                     | Outcome / Remarks                                                                                                   |
|---------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|
| `startPos == nullptr`                                         | **Undefined behavior** – dereferencing a null pointer will crash.                                                  |
| `startPos->m_startSettings == nullptr`                        | **Undefined behavior** – will crash when writing to `m_startSettings`.                                              |
| `utils::get<PlayLayer>()` or its `m_levelSettings` is null    | **Undefined behavior** – no valid level settings to copy from.                                                     |
| `m_fields` or any of its portal/speed vectors is null          | **Undefined behavior** – calling `getClosestObject` on a null vector will crash.                                   |
| Any element in a portal/speed vector is null                   | **Undefined behavior** – `getClosestObject` dereferences each `GameObject*`.                                        |
| `getClosestObject` reorders the input vectors in place         | May surprise code that expects the original order of `m_fields->m_*Portals` or `m_fields->m_speedChanges`.         |
| Sorting during `getClosestObject` may throw `std::bad_alloc`   | If the underlying container reallocates while sorting (unlikely but possible on custom allocators).                |

---

## Detailed Behavior

1. **Copy Defaults**  
   ```cpp
   LevelSettingsObject* startPosSettings = startPos->m_startSettings;
   LevelSettingsObject* levelSettings    = utils::get<PlayLayer>()->m_levelSettings;

   startPosSettings->m_startDual  = levelSettings->m_startDual;
   startPosSettings->m_startMode  = levelSettings->m_startMode;
   startPosSettings->m_startMini  = levelSettings->m_startMini;
   startPosSettings->m_startSpeed = levelSettings->m_startSpeed;
   ```

2. **Dual‑Mode Portal**  
   Searches the nearest “dual portal” (object ID 286) behind the start X:
   ```cpp
   GameObject* obj = getClosestObject(m_fields->m_dualPortals, startPos);
   if (obj)
       startPosSettings->m_startDual = (obj->m_objectID == 286);
   ```

3. **Gamemode Portal**  
   Searches the nearest gamemode portal and maps its object ID to an integer mode (0–7):
   ```cpp
   obj = getClosestObject(m_fields->m_gamemodePortals, startPos);
   if (obj) {
       switch (obj->m_objectID) {
           case  12: startPosSettings->m_startMode = 0; break;   // Cube
           case  13: startPosSettings->m_startMode = 1; break;   // Ship
           case  47: startPosSettings->m_startMode = 2; break;   // Ball
           case 111: startPosSettings->m_startMode = 3; break;   // UFO
           case 660: startPosSettings->m_startMode = 4; break;   // Spider
           case 745: startPosSettings->m_startMode = 5; break;   // (unused/wave)
           case1331: startPosSettings->m_startMode = 6; break;   // (custom)
           case1933: startPosSettings->m_startMode = 7; break;   // (custom)
           default: /* leave as-is */     break;
       }
   }
   ```

4. **Mini‑Collider Portal**  
   Searches the nearest “mini portal” (object ID 101) behind the start X:
   ```cpp
   auto fields = m_fields.self();
   obj = getClosestObject(fields->m_miniPortals, startPos);
   if (obj)
       startPosSettings->m_startMini = (obj->m_objectID == 101);
   ```

5. **Speed‑Change Trigger**  
   Searches the nearest speed‑change object and maps its object ID to a `Speed` enum:
   ```cpp
   obj = getClosestObject(fields->m_speedChanges, startPos);
   if (obj) {
       switch (obj->m_objectID) {
           case  200: startPosSettings->m_startSpeed = Speed::Slow;    break;
           case  201: startPosSettings->m_startSpeed = Speed::Normal;  break;
           case  202: startPosSettings->m_startSpeed = Speed::Fast;    break;
           case  203: startPosSettings->m_startSpeed = Speed::Faster;  break;
           case 1334: startPosSettings->m_startSpeed = Speed::Fastest; break;
           default: /* leave as-is */       break;
       }
   }
   ```

---

## Examples

> **Note:** These examples assume you have a valid game‐scene set up with `PlayLayer`, `StartPosObject`, and the relevant portal/speed objects added to `m_fields` vectors.

### Example 1: Basic Usage with No Nearby Portals

```cpp
// Given: The level’s global settings are {dual=false, mode=2, mini=true, speed=Normal}
// And no portal/speed objects are within 10 units of the startPos X position.

StartPosObject* startPos = scene.spawnStartPosition({ x: 150.0f, y: 50.0f });
setupStartPos(startPos);

// Since there are no nearby overrides, we simply copied level defaults:
assert(startPos->m_startSettings->m_startDual  == false);
assert(startPos->m_startSettings->m_startMode  == 2);
assert(startPos->m_startSettings->m_startMini  == true);
assert(startPos->m_startSettings->m_startSpeed == Speed::Normal);
```

### Example 2: Override with Dual and Gamemode Portals

```cpp
// 1. Place a dual portal (ID 286) at X = 295
// 2. Place a gamemode portal (ID 47 ⇒ Ball mode) at X = 292
// 3. Spawn the startPos at X = 300

auto dualPortal    = scene.spawnObject(286, { 295.0f, 100.0f });
auto gamemodePortal= scene.spawnObject( 47, { 292.0f, 100.0f });
StartPosObject* startPos = scene.spawnStartPosition({ 300.0f, 100.0f });

// 4. Set global defaults to something else
utils::get<PlayLayer>()->m_levelSettings->m_startDual  = false;
utils::get<PlayLayer>()->m_levelSettings->m_startMode  = 0;  // Cube
utils::get<PlayLayer>()->m_levelSettings->m_startMini  = false;
utils::get<PlayLayer>()->m_levelSettings->m_startSpeed = Speed::Slow;

// 5. Call setupStartPos to pick up nearby overrides
setupStartPos(startPos);

// 6. Verify overrides
assert(startPos->m_startSettings->m_startDual  == true);        // From dualPortal ID 286
assert(startPos->m_startSettings->m_startMode  == 2);           // From gamemodePortal ID 47 -> Ball
assert(startPos->m_startSettings->m_startMini  == false);       // No mini portal nearby
assert(startPos->m_startSettings->m_startSpeed == Speed::Slow); // No speed trigger nearby
```

### Example 3: Mini and Speed Overrides

```cpp
// Mini portal (ID 101) at X = 49
// Speed triggers (ID 202 = Fast) at X = 45
StartPosObject* startPos = scene.spawnStartPosition({ 50.0f,  0.0f });

scene.spawnObject(101, { 49.0f, 5.0f });   // mini
scene.spawnObject(202, { 45.0f, 5.0f });   // fast speed

// Copy some level defaults (we don’t care here)
setupStartPos(startPos);

// After setup:
assert(startPos->m_startSettings->m_startMini  == true);
assert(startPos->m_startSettings->m_startSpeed == Speed::Fast);
```

---

## Notes

- **Dependency on `getClosestObject`**  
  This method relies on the helper `getClosestObject(std::vector<GameObject*>&, StartPosObject*)`. That function sorts the input vector in place and returns the object whose X position is the greatest value still within 10 units behind the start X.  

- **In‑Place Sorting**  
  Calling `setupStartPos` will reorder your `m_fields->m_*` vectors. If any other code assumes those vectors retain their original order, make a copy before invoking this function.

- **Portal ID Mapping**  
  | Portal Type      | Object ID(s)                                      | Effect                                                   |
  |------------------|---------------------------------------------------|----------------------------------------------------------|
  | Dual             | `286`                                             | Toggle `m_startDual`                                     |
  | Gamemode         | `12,13,47,111,660,745,1331,1933`                  | Set `m_startMode` = 0…7                                  |
  | Mini             | `101`                                             | Toggle `m_startMini`                                     |
  | Speed‑Change     | `200,201,202,203,1334`                            | Set `m_startSpeed` = `Slow, Normal, Fast, Faster, Fastest` |

- **Threshold**  
  The hardcoded −10‑to‑0 offset in `getClosestObject` (i.e. `obj->getPositionX() - 10 < startPosX`) defines what “nearby” means. Objects too far ahead or behind this window are ignored.

- **Thread Safety**  
  Not thread‑safe when called concurrently on the same `m_fields` vectors (due to in‑place sorting).

- **Customization**  
  If you need a different proximity threshold or different object‑ID mappings, consider refactoring either this function or `getClosestObject` to accept parameters for the offset and object‑ID ⇒ setting mapping.