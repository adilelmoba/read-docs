# const

```markdown
# `const`

## Overview
`const` is a method that extends the base game loop command processing while also tracking and reporting the effective ticks-per-second (TPS) at a fixed interval. It leverages static time measurement to compute how many frames are processed over a consistent time window and exposes that result through the global `VariableManager`.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `dt` | `float` | The delta time (in seconds) since the last update. This parameter is forwarded to `GJBaseGameLayer::processCommands` without modification, ensuring the base class handles the standard command processing logic.

## Returns
This method does not return a value (`void`).

## Exceptions / Errors
This method does not explicitly throw exceptions. However, it relies on:

- `utils::getTimestamp()` returning a valid `time_t` timestamp.
- Division by zero is guarded implicitly because `diff` is only used when it is `>= interval` (250 milliseconds), so `diff / 1000.0` cannot be zero at that point.
- Calls to `VariableManager::get()` assume the manager is initialized and available.

## Notes
- Static locals `s_lastUpdate` and `s_frames` retain their values between invocations, enabling continuous TPS measurement across frames.
- The TPS is recalculated every 250 milliseconds to balance update frequency and stability.
- `s_frames` counts the number of times `processCommands` is invoked; the observed TPS reflects actual call rate rather than predetermined timing.
- The computed `tps` is stored as a variable `"tps"` in `VariableManager`, making it accessible elsewhere in the application (e.g., for UI display or diagnostics).

## Examples

### Example 1: Monitoring TPS in Game Loop
```cpp
// Inside a derived game layer
void update(float dt) override {
    // Handles input, physics, etc.
    const::processCommands(dt);

    // Other per-frame logic...
}
```
This keeps the TPS metric up to date as part of the regular update pipeline, allowing HUD widgets or telemetry to read `VariableManager::get().getVariable("tps")`.

### Example 2: Debugging Performance Spikes
```cpp
void onFrame() {
    // Call the method as part of the frame processing path
    const::processCommands(getDeltaTime());

    auto tps = VariableManager::get().getVariable("tps");
    if (tps < 30.0f) {
        logWarning("Potential performance issue: TPS dropped below 30!");
    }
}
```
This uses the recorded TPS to detect and respond to frames when the update rate falls below an acceptable threshold, aiding in performance diagnostics.
```

# if (level->m

```markdown
# `getCurrentOrbsForLevel`

## Overview
`getCurrentOrbsForLevel` is a helper function that calculates the current orb reward for a given level based on the player’s stored currency score. It pulls the appropriate currency score dictionary depending on whether the level is part of the daily rotation, a main/gauntlet level, or an online level, then computes the orb reward as a percentage of the total orbs for that level. The function caps the percentage at 125% and floors the calculated result when the percentage is less than 100%.

## Parameters

| Name     | Type              | Description |
|----------|-------------------|-------------|
| `level`  | `GJGameLevel*`    | Pointer to the level whose orb rewards are being calculated. It must be a valid, initialized level structure. |
| `levelID`| `int`             | Identifier used to look up the level’s total orb count when `m_dailyID` is not set or is non-positive. |

## Returns
`int` – The number of orbs currently granted for the level based on stored currency score.  
Returns `0` in these cases:
- The currency score string is empty.
- The score cannot be parsed as an integer.
- Any other early-exit condition such as invalid input.

## Exceptions / Errors
This function does not throw exceptions. However, the following conditions affect the result:
- Accessing `level->m_dailyID.value()` assumes the optional contains a value; if the optional is empty, behavior is undefined. The caller must ensure the level is valid.
- If the stored score string cannot be parsed as an integer (e.g., malformed data), the function returns `0`.

## Examples

```cpp
auto level = getLevelByID(1234); // Assume this returns a valid GJGameLevel*
int currentOrbs = getCurrentOrbsForLevel(level, 1234);
std::cout << "Current orb reward: " << currentOrbs << std::endl;
```

```cpp
// Example for a daily level (m_dailyID > 0)
auto dailyLevel = getDailyLevelByIndex(2);
int dailyOrbs = getCurrentOrbsForLevel(dailyLevel, 0); // levelID used as fallback if m_dailyID <= 0
if (dailyOrbs > 0) {
    // Save or display the value
}
```

## Notes
- The function determines the appropriate currency score dictionary via the level’s type (`Main`, gauntlet, online, or timely).
- It fetches the stored score string keyed by either the daily ID (if present) or the provided `levelID`.
- The parsed score represents a percentage of the level’s total orbs; values ≥ 100% earn 125% of total orbs, while values < 100% are calculated proportionally and floored.
- `getTotalOrbsForLevel` must exist and return a valid total orb count; ensure it handles invalid `levelID` values appropriately.
- The `geode::utils::numFromString<int>` helper is used for safe parsing; if parsing fails, the function safely returns `0`.
```



# "diffi

# `VariableManager::fetchLevelData`

```cpp
void VariableManager::fetchLevelData(GJGameLevel* level);
```

---

## Overview

`fetchLevelData` populates (or clears) a standardized set of level‑related variables inside the `VariableManager`’s internal storage (`m_variables`). When passed a valid `GJGameLevel*`, it extracts metadata, statistics, difficulty data, orb counts, and other properties from the level object and registers them under well‑known keys. When passed `nullptr`, it resets (removes) all previously set level variables.

---

## Parameters

| Name    | Type              | Description                                                                                      |
|---------|-------------------|--------------------------------------------------------------------------------------------------|
| `level` | `GJGameLevel*`    | Pointer to the Geometry Dash level object to read data from.                                      
|         |                   | Pass `nullptr` to clear/reset all level variables (i.e. when exiting a level or returning to menu). |

---

## Returns

| Return Type | Description                                                                                                                  |
|-------------|------------------------------------------------------------------------------------------------------------------------------|
| `void`      | No return value. Side effects only: sets or removes entries in the `VariableManager`’s internal `m_variables` map.           |

---

## Exceptions / Errors

This method itself does **not** explicitly throw C++ exceptions, but the following error conditions or undefined behaviors must be considered:

| Condition                              | Potential Issue                                                                                                                        |
|----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------|
| Invalid or dangling `level` pointer    | Dereferencing may lead to a crash or undefined behavior.                                                                                |
| Malformed Base64 in `level->m_levelDesc` | `cachedBase64Decode` may fail, return an empty string, or trigger an internal decode error (depending on its implementation).         |
| Uninitialized subsystems               | Calls to `getLevelDifficulty()`, `getTotalOrbsForLevel()`, `utils::get<GJBaseGameLayer>()`, etc., assume underlying systems are ready. |

---

## Examples

### Example 1: Populate Variables on Level Load

```cpp
#include "VariableManager.h"
#include "GJGameLevel.h"
#include "GJBaseGameLayer.h"

void onLevelLoaded(GJGameLevel* level) {
    // Obtain the singleton or instance of your VariableManager
    static VariableManager varMgr;

    // Fill in all level‑related variables
    varMgr.fetchLevelData(level);

    // Usage: retrieve and print out the level name and difficulty
    auto levelName     = varMgr.getVariable<std::string>("levelName");
    auto difficulty    = varMgr.getVariable<std::string>("difficulty");
    std::cout << "Now playing: " << levelName
              << " [" << difficulty << "]\n";
}
```

### Example 2: Clear Variables on Exit

```cpp
#include "VariableManager.h"

void onLevelExit() {
    static VariableManager varMgr;

    // Passing nullptr clears all previously set level variables
    varMgr.fetchLevelData(nullptr);

    // Ensure key is removed
    if (!varMgr.hasVariable("levelID")) {
        std::cout << "Level variables successfully cleared.\n";
    }
}
```

---

## Notes

1. **Cleared Keys**  
   When `level == nullptr`, the following keys are removed from `m_variables`:
   ```
   levelID, levelName, levelDescription, author,
   isRobtopLevel, levelAttempts, levelStars, levelRating,
   difficulty, difficultyKey, practicePercent,
   bestPercent, bestTime, best
   ```

2. **Difficulty Handling**  
   - `getLevelDifficulty(level)` returns an internal difficulty enum or code.  
   - `getLevelDifficultyString(...)` maps it to a human‑readable label (e.g., `"Insane"`).  
   - `getLevelDifficultyKey(...)` provides a machine‑friendly key (e.g., `"insane"`).

3. **The `best` Field**  
   - If the game layer is in _platformer_ mode (`m_isPlatformer == true`), `best` is set to a formatted time string (`formatTime(level->m_bestTime)`).  
   - Otherwise, it uses the percent completion (`level->m_normalPercent.value()`).

4. **Orb Calculations**  
   - `totalLevelOrbs` is computed as `static_cast<int>(getTotalOrbsForLevel(level, levelID) * 1.25)`.  
   - `levelOrbs` comes from `getCurrentOrbsForLevel(level, levelID)`.

5. **Performance Considerations**  
   Populating all these variables may involve Base64 decoding, string allocations, and calls into game‑specific utilities. Invoke sparingly (e.g., only on level load/unload) to avoid performance hitches.

6. **Extending This Method**  
   When adding new variables (e.g., `levelLength`, `passRate`, etc.), be sure to:
   - Insert them into the `m_variables[...]` assignment block.
   - Append their keys to the reset `keys` array for the `nullptr` case.
   - Update this documentation accordingly.

# case LevelDifficu

```markdown
# `case LevelDifficu`

## Overview
`getLevelDifficultyString` is a utility function that maps the `LevelDifficulty` enumeration values to their corresponding human-readable names. It is primarily used to provide descriptive text (e.g., for UI labels, logging, or tooltips) whenever a requirement arises to display the difficulty of a level in the application.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `diff` | `LevelDifficulty` | The difficulty enum value that needs to be converted into its string representation.

## Returns
| Type | Description |
|------|-------------|
| `std::string_view` | A string representing the difficulty name (e.g., `"Easy"`, `"Insane Demon"`). If `diff` does not match any known value, it returns `"Unknown"`.

## Exceptions/Errors
- This function does not throw exceptions.
- It handles undefined enum values gracefully by falling back to the `"Unknown"` string.

## Examples
```cpp
#include <iostream>

// Assuming LevelDifficulty is defined and includes LevelDifficulty::Hard
std::cout << getLevelDifficultyString(LevelDifficulty::Hard) << std::endl;
// Output: Hard

std::cout << getLevelDifficultyString(static_cast<LevelDifficulty>(999)) << std::endl;
// Output: Unknown
```

```cpp
// Displaying multiple difficulties
std::vector<LevelDifficulty> difficulties = {
    LevelDifficulty::Easy,
    LevelDifficulty::InsaneDemon,
    LevelDifficulty::Auto
};

for (auto diff : difficulties) {
    std::cout << "Level difficulty: " << getLevelDifficultyString(diff) << std::endl;
}
```

## Notes
- The function uses a `switch` statement to ensure each `LevelDifficulty` value is explicitly covered.
- Returning `std::string_view` avoids unnecessary string allocations, but requires that the returned string data is statically allocated (which is true in this implementation).
- The default case handles unexpected or future enum values by returning `"Unknown"`, preserving forward compatibility without introducing undefined behavior.
- Since it relies on `LevelDifficulty` being properly scoped, ensure the enum is defined and available before calling this function.
```

# if (obje

```markdown
# `levelComplete()`

> **Since:** 1.0.0  
> **Namespace/Class:** `PlayLayer` (overridable)

---

## Overview

`levelComplete()` is a convenience method that signals the end of the current level. It performs two key actions in sequence:

1. **Base-level completion logic**  
   Invokes `PlayLayer::levelComplete()` to trigger any built‑in end‑of‑level behavior (UI transitions, score tally, event dispatching, etc.).
2. **Persistence of performance data**  
   Calls `saveBestRun()` to record the player’s best run statistics to persistent storage (e.g., a file or database).

This ensures that both the standard completion workflow and your “best-run” saving logic are executed with a single call.

---

## Signature

```cpp
void levelComplete();
```

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —            |

---

## Returns

| Return Type | Description              |
|:-----------:|:-------------------------|
| `void`      | No return value.         |

---

## Exceptions / Errors

Although `levelComplete()` itself does not explicitly throw, the underlying calls may raise exceptions or error conditions:

| Source                         | Possible Error                                  | Handling Recommendations                              |
|--------------------------------|--------------------------------------------------|--------------------------------------------------------|
| `PlayLayer::levelComplete()`   | `std::runtime_error`, invalid game state errors  | Ensure the level is loaded and valid before calling.   |
| `saveBestRun()`                | I/O errors (disk full, permission denied, etc.)  | Catch and log errors; optionally retry or notify user. |

Wrap calls to `levelComplete()` in a `try/catch` if you need to handle persistence or state‑related exceptions gracefully.

---

## Usage Examples

### Example 1: Basic Level Completion

```cpp
#include "PlayLayer.h"

void GameController::onPlayerReachedGoal() {
    // Notify the current PlayLayer that the level is complete.
    PlayLayer* layer = getCurrentPlayLayer();
    layer->levelComplete();
}
```

### Example 2: Overriding to Insert Custom Logic

```cpp
#include "PlayLayer.h"
#include "AnalyticsManager.h"

class CustomPlayLayer : public PlayLayer {
public:
    void levelComplete() override {
        // 1) Custom analytics event
        AnalyticsManager::getInstance()
            .trackEvent("LevelCompleted", {{"level", std::to_string(getLevelIndex())}});
        
        // 2) Execute built-in end-of-level logic
        PlayLayer::levelComplete();
        
        // 3) Persist best-run stats
        saveBestRun();
    }
};
```

### Example 3: Deferring Save in Debug Mode

```cpp
void PlayLayer::levelComplete() {
    PlayLayer::levelComplete();  // base behavior

#ifndef NDEBUG
    // Skip file I/O in debug builds to speed up iteration
    Logger::debug("Skipping saveBestRun() in debug mode.");
#else
    saveBestRun();
#endif
}
```

---

## Notes

- **Call Order Matters**  
  Always invoke `PlayLayer::levelComplete()` before `saveBestRun()` (or before any custom logic that depends on the completion state) to preserve the base class behavior.
- **Thread Safety**  
  Both the base completion logic and `saveBestRun()` assume execution on the main/game thread. Offloading to worker threads must be done with care (particularly for UI updates).
- **Idempotency**  
  Avoid calling `levelComplete()` multiple times in quick succession for the same level, as this may lead to duplicate analytics events or repeated file‑writes.
- **Testing**  
  In unit tests, you can stub out `saveBestRun()` or redirect it to an in-memory stream to prevent actual disk writes.

---

*Documentation generated by your friendly neighborhood software engineer.*
```

# // when m_usePlaye

```markdown
# `getStatFromDictionary`

---

## Overview

`getStatFromDictionary` is a small utility function that extracts an integer “stat” value from a Cocos2d-x `CCDictionary`. It looks up a string value by a given key, attempts to parse it as an integer, and safely falls back to `0` in the event that the key is missing, the string is empty, or the conversion fails.

- **Use case**: Reading numerical stats (e.g. score, level, lives) stored as strings in a `CCDictionary` (commonly used in many Cocos2d-x/Geometry Dash plugins and mods).
- **Behavior**:
  1. Fetches the string associated with `key` in `dict`.
  2. Returns `0` if the string is empty.
  3. Attempts to parse the string into an `int`.
  4. Returns the parsed integer on success, or `0` on failure.

---

## Function Signature

```cpp
inline int getStatFromDictionary(
    cocos2d::CCDictionary* dict,
    gd::string const& key
);
```

---

## Parameters

| Name    | Type                              | Description                                                                                        |
|---------|-----------------------------------|----------------------------------------------------------------------------------------------------|
| `dict`  | `cocos2d::CCDictionary*`          | Pointer to the `CCDictionary` instance from which to read the stat. Must be a valid (non-null) dictionary. |
| `key`   | `gd::string const&`               | The dictionary key under which the stat is stored as a string.                                      |

---

## Returns

**Type:** `int`

Returns the parsed integer value if:
- The entry exists.
- Its string representation is non-empty.
- Conversion to `int` succeeds.

Otherwise, returns `0`.

---

## Exceptions / Errors

This function itself does not throw C++ exceptions, but you should be aware of the following potential issues:

| Condition                                    | Behavior / Mitigation                                                                                                                                                                     |
|----------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `dict` is `nullptr`                          | Dereferencing a null pointer (`dict->valueForKey(...)`) leads to undefined behavior (likely a crash). Ensure `dict` is valid before calling.                                               |
| `dict->valueForKey(key)` returns `nullptr`   | Dereferencing a null pointer (`->m_sString`) leads to undefined behavior. Verify the key exists or guard against missing entries.                                                         |
| The stored string is non-numeric or malformed | `geode::utils::numFromString<int>(str)` fails; the `optional<int>` is empty and the function returns `0`. No exception is thrown, but the result is a fallback zero.                    |

---

## Examples

### Example 1: Basic Usage

```cpp
#include "cocos2d.h"
#include "CCDictionary.h"
#include "CCString.h"
#include "getStatFromDictionary.hpp"  // assume this header contains our inline function

using namespace cocos2d;

void printPlayerLives(CCDictionary* statsDict) {
    // Suppose statsDict contains: { "lives": "3", "score": "1500" }
    int lives = getStatFromDictionary(statsDict, "lives");
    CCLOG("Player has %d lives remaining.", lives);
}

// Somewhere in initialization code:
auto dict = CCDictionary::create();
dict->setObject(CCString::create("3"), "lives");
dict->setObject(CCString::create("1500"), "score");

printPlayerLives(dict);
// Output: "Player has 3 lives remaining."
```

### Example 2: Handling Missing or Bad Values

```cpp
#include "cocos2d.h"
#include "CCDictionary.h"
#include "CCString.h"
#include "getStatFromDictionary.hpp"

using namespace cocos2d;

void exampleMissingAndBadValues() {
    auto dict = CCDictionary::create();
    dict->setObject(CCString::create(""),    "emptyValue");
    dict->setObject(CCString::create("N/A"), "notANumber");
    // Note: no key "undefinedKey"

    int emptyVal   = getStatFromDictionary(dict, "emptyValue");   // returns 0
    int badVal     = getStatFromDictionary(dict, "notANumber");   // returns 0
    int undefined  = getStatFromDictionary(dict, "undefinedKey"); // undefined behavior if not guarded

    CCLOG("emptyValue  -> %d", emptyVal);      // 0
    CCLOG("notANumber -> %d", badVal);         // 0
    // undefinedKey case should be guarded in production code
}
```

---

## Notes

1. **Inline Definition**:  
   The function is declared `inline` for header inclusion and to avoid multiple-definition errors. Its body must be visible at the call site.

2. **Dependency on `geode::utils::numFromString<T>`**:  
   This helper returns an `optional<T>`. If parsing fails, it returns an empty optional rather than throwing.  
   ```cpp
   auto res = geode::utils::numFromString<int>(str);
   if (res) return res.unwrap();
   ```

3. **Safety Checks**:  
   - We early-return `0` on an empty string.
   - We fallback to `0` if parsing fails.
   - **However**, the code does **not** check for `dict == nullptr` or `valueForKey(key) == nullptr`. In production, you should guard these cases to avoid null-pointer dereferences.

4. **Extensibility**:  
   You can generalize this pattern for other numeric types by templating the function:
   ```cpp
   template<typename T>
   inline T getNumericFromDictionary(CCDictionary* dict, const gd::string& key, T defaultValue = T{}) {
       // ... use numFromString<T>
   }
   ```

5. **Unicode / Locale**:  
   The conversion routine typically assumes ASCII digits and ‘-’ for negative values. Non-ASCII numerals will fail parsing and return 0.

---

*Document generated on:* `YYYY-MM-DD`
```

# case LevelDifficul

```markdown
## `getLevelDifficultyKey`

### Overview
`getLevelDifficultyKey` is a utility that maps values of the `LevelDifficulty` enumeration to their canonical string keys. These string keys can be used for serialization, configuration lookup, user interfaces, logging, or any scenario where a consistent text representation of a difficulty level is required.

### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `diff` | `LevelDifficulty` | The difficulty level for which to retrieve the corresponding string key. |

### Returns
- **Type:** `std::string_view`
- **Description:** Returns the canonical string key associated with the provided difficulty level. If the supplied value does not match any known difficulty, the function returns `"unknown"`.

### Exceptions/Errors
- This function does not throw exceptions.
- If the `LevelDifficulty` value is outside the handled enumeration cases (e.g., due to an invalid or uninitialized value), the function gracefully falls back to returning `"unknown"`.

### Examples

#### Example 1: Serializing a Difficulty Level
```cpp
LevelDifficulty difficulty = LevelDifficulty::Harder;
std::string_view difficultyKey = getLevelDifficultyKey(difficulty);
// difficultyKey == "harder"
```
This can be used when saving level metadata to a file or sending it across a network.

#### Example 2: Displaying Difficulty Labels in a UI
```cpp
LevelDifficulty difficulty = LevelDifficulty::ExtremeDemon;
std::cout << "Selected level difficulty: " << getLevelDifficultyKey(difficulty) << std::endl;
// Output: Selected level difficulty: extreme_demon
```
This ensures UI text matches the canonical naming used throughout the system.

### Notes
- The function handles every member of the `LevelDifficulty` enum explicitly, including the various demon difficulties and placeholder values like `NA` and `Auto`.
- Because it returns `std::string_view`, the returned string references static strings; no dynamic allocation occurs, making the function efficient.
- Adding new difficulties to `LevelDifficulty` requires updating this switch to maintain correct mappings. Failure to do so will cause those new values to fall through to the `"unknown"` default.
- This helper is ideal for contexts where a stable, compact string key is preferable to the enum itself (e.g., configuration files, logging tags, or worker protocols).
```

# switch (level->

```markdown
## `switch (level->`

### Overview
Retrieves the human-readable difficulty bucket of a Geometry Dash level by examining its metadata. This helper inspects automatic flag overrides, rating sums, demon flags, and explicit difficulty enums to return the most accurate `LevelDifficulty` enumeration value that corresponds to the level’s current state.

### Parameters
- `GJGameLevel* level`  
  Pointer to the level whose perceived difficulty should be computed. The function expects a valid, non-null `GJGameLevel` instance—null pointers are not checked within the implementation.

### Returns
- `LevelDifficulty`  
  A `LevelDifficulty` enum value representing the evaluated difficulty of the provided level. Possible outcomes include `LevelDifficulty::Auto`, `Easy`, `Normal`, `Hard`, `Harder`, `Insane`, `EasyDemon`, `MediumDemon`, `InsaneDemon`, `ExtremeDemon`, `HardDemon`, or `NA` when the difficulty cannot be determined.

### Exceptions/Errors
- The function does **not** perform null checking. Providing a null `level` pointer results in undefined behavior (likely a crash). It also assumes that the underlying `GJGameLevel` struct contains valid fields.
- No exceptions are thrown; it operates purely on the provided data.

### Examples
```cpp
GJGameLevel* level = GetLevelFromDatabase(id);
LevelDifficulty difficulty = LevelDifficultyHelper::getLevelDifficulty(level);
// If the level was voted as an auto level, difficulty == LevelDifficulty::Auto
```

```cpp
GJGameLevel* demonLevel = CreateTestLevel();
demonLevel->m_demon = 1;
demonLevel->m_demonDifficulty = 5;
LevelDifficulty difficulty = LevelDifficultyHelper::getLevelDifficulty(demonLevel);
// difficulty == LevelDifficulty::InsaneDemon
```

### Notes
- If `m_autoLevel` is set, the function immediately returns `LevelDifficulty::Auto`.
- When a non-zero rating sum (`m_ratingsSum`) exists, it takes precedence over the stored difficulty enum by calculating `diff = ratingsSum / 10`.
- Demon difficulties are resolved via a dedicated switch that maps the `m_demonDifficulty` value to a specific `LevelDifficulty`, defaulting to `HardDemon` if the value is outside the known range.
- For non-demon levels, the final switch converts the `GJDifficulty` enum (`diff`) into the matching `LevelDifficulty`, with `LevelDifficulty::NA` as a fallback.
- The function is static and intended for use wherever a consistent difficulty label is required, especially when the stored level metadata may be inconsistent or partially filled.
```

# it->second

```markdown
# `VariableManager::setVariable`

---

## Overview

The `setVariable` method registers or updates a named variable in the `VariableManager`’s internal store. Internally, it uses move semantics to efficiently transfer ownership of both the variable name and its associated `rift::Value`. This avoids unnecessary copies and can improve performance when storing large or complex values.

---

## Signature

```cpp
void VariableManager::setVariable(std::string name,
                                  rift::Value&& value);
```

---

## Parameters

| Name   | Type                   | Description                                                                 |
| ------ | ---------------------- | --------------------------------------------------------------------------- |
| `name` | `std::string`          | The identifier for the variable. The string is moved into the internal map. |
| `value`| `rift::Value&&`        | The value to associate with `name`. This rvalue reference is moved into the map.|

---

## Return Value

This function does not return a value. Its purpose is side‑effecting: inserting or updating an entry in the internal `m_variables` map.

---

## Exceptions

The following exceptions may be thrown:

| Exception Type            | Condition                                                       |
| ------------------------- | --------------------------------------------------------------- |
| `std::bad_alloc`          | Memory allocation fails during map insertion or rehashing.      |
| Any thrown by `rift::Value`<br>move constructor/operator      | If moving the `rift::Value` or assigning it internally throws.   |

> **Note:** Because `std::map::operator[]` (or `std::unordered_map::operator[]`) may throw on allocation or during element construction, clients should be prepared to handle these exceptions if they apply.

---

## Examples

### Example 1: Storing a Simple Integer Value

```cpp
#include "VariableManager.hpp"
#include "rift/Value.hpp"

int main() {
    VariableManager vm;
    // Create a rift::Value holding an integer
    rift::Value intValue(42);

    // Store it under the name "answer"
    vm.setVariable("answer", std::move(intValue));

    // Later retrieval (not shown): use vm.getVariable("answer")...
    return 0;
}
```

### Example 2: Overwriting an Existing Variable

```cpp
#include "VariableManager.hpp"
#include "rift/Value.hpp"

void updateConfig(VariableManager& vm) {
    // First set
    vm.setVariable("timeout", rift::Value(30));

    // Later on, update the same variable to a new value
    vm.setVariable("timeout", rift::Value(60));
    
    // The old value (30) is discarded and replaced with 60
}
```

### Example 3: Storing a Complex Object

```cpp
#include "VariableManager.hpp"
#include "rift/Value.hpp"
#include <vector>
#include <string>

int main() {
    VariableManager vm;
    
    // Suppose rift::Value can hold a vector of strings
    std::vector<std::string> fruits = {"apple", "banana", "cherry"};
    rift::Value fruitList(std::move(fruits));

    vm.setVariable("fruits", std::move(fruitList));

    return 0;
}
```

---

## Notes & Implementation Details

- **Move Semantics**  
  Both the `name` and `value` parameters are moved into the internal map (`m_variables`). This ensures minimal copying, especially beneficial for large keys or values.
  
- **Key Invalidation**  
  After calling `setVariable`, the local variable `name` is left in a valid but unspecified (usually empty) state due to `std::move`. Do not rely on its previous contents.

- **Map Access**  
  The expression `m_variables[std::move(name)] = std::move(value);` performs two operations:
  1. **Lookup/Insertion**: If `name` does not exist as a key, a new entry is default-constructed.
  2. **Assignment**: The moved `value` is assigned to the mapped element.

- **Thread Safety**  
  This method is **not** thread-safe. Concurrent calls to `setVariable` (or any other mutating operations on `VariableManager`) must be externally synchronized.

- **Performance Considerations**  
  - Pre-allocating or reserving space in `m_variables` (if it is an `unordered_map`) can reduce rehashing overhead if you know the expected number of variables in advance.
  - Avoid unnecessary temporaries by constructing your `rift::Value` in place or using `std::move` when possible.

---

*Generated by an expert software engineer for clear, maintainable, and comprehensive documentation.*
```

# return 0;

```markdown
# `getStatIndex`

## Overview
`getStatIndex` is a small helper function that computes the difference between two mapped values for a given key. It looks up the same key in two unordered maps—`rands` and `seeds`—and returns the subtraction of the seed value from the random value. This function is useful when you need to calculate a delta or offset between generated/random statistics and their seed counterparts, ensuring that both values exist before performing the arithmetic.

## Parameters
| Name    | Type                                         | Description |
|---------|----------------------------------------------|-------------|
| `i`     | `int`                                        | The key/index used to lookup corresponding values in both maps. |
| `seeds` | `gd::unordered_map<int, int> const&`         | A read-only map containing seed values associated with keys. |
| `rands` | `gd::unordered_map<int, int> const&`         | A read-only map containing generated/random values associated with keys. |

## Returns
- **Type:** `int`
- **Description:** Returns the difference `rands[i] - seeds[i]` if both entries exist. If either map does not contain the key `i`, the function returns `0` to signal that the statistic cannot be computed.

## Exceptions/Errors
- The function does not throw exceptions. It performs safe lookups and defaults to returning `0` when data is missing, avoiding undefined behavior.

## Examples

### Example 1: Calculating stat modifiers
```cpp
gd::unordered_map<int, int> seeds = {{1, 10}, {2, 5}};
gd::unordered_map<int, int> rands = {{1, 15}, {2, 8}};

int modifier = getStatIndex(1, seeds, rands); // returns 5 (15 - 10)
```
Use this to determine how much a random stat deviates from the base seed.

### Example 2: Handling missing entries gracefully
```cpp
gd::unordered_map<int, int> seeds = {{1, 10}};
gd::unordered_map<int, int> rands = {{2, 8}};

int diff = getStatIndex(2, seeds, rands); // returns 0 (key missing in seeds)
```
Even if either map lacks the requested key, the function safely returns `0` instead of crashing.

## Notes
- The function performs constant-time lookups (`O(1)` on average) because it uses `unordered_map`.
- It is `inline`, so it can be expanded at the call site to reduce function call overhead if the compiler inlines it.
- No side effects occur because the function takes constant references and does not modify the input maps.
- The default return of `0` makes it simple to integrate into logic that treats unavailable data as “no change” or “zero difference.”
```

# "shadow",

# `VariableManager::updateFPS`

## Overview
The `updateFPS` method retrieves the current frames-per-second (FPS) measurement and stores both the “raw” and the “smoothed” FPS values into the internal `m_variables` map. In most real‑time applications (e.g., games, simulations, multimedia apps), this function is called once per frame to track performance metrics.

---

## Function Signature
```cpp
void VariableManager::updateFPS();
```

---

## Parameters
This method takes **no** parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| *(none)*  | —    | —           |

---

## Return Value
| Return Type | Description |
| :---------- | :---------- |
| `void`      | This function does not return a value. |

---

## Exceptions / Error Handling
This method itself does not explicitly throw any exceptions. However, the following errors may propagate out of `updateFPS` if they occur within called routines:

| Source                  | Possible Exception         | Conditions                                                         |
| :---------------------- | :------------------------- | :----------------------------------------------------------------- |
| `getFPS()`              | Implementation-defined     | If retrieving the raw FPS fails (e.g., timer subsystem error).     |
| `accumulateFPS(double)` | Implementation-defined     | If the accumulator logic (e.g., buffer allocation) encounters an error. |

> **Note:** The use of `m_variables["key"] = value;` will default‑construct an entry if it does not exist, so it won’t throw an `out_of_range` exception—only errors from the called functions themselves need to be considered.

---

## Examples

### Example 1: Simple Per-Frame Update
```cpp
#include "VariableManager.h"

int main() {
    VariableManager vm;

    // Main loop
    while (applicationIsRunning()) {
        // Perform application logic...
        
        // Update and store FPS metrics for logging/GUI
        vm.updateFPS();

        // Optionally read back the values
        double rawFps      = vm.getVariable<double>("realFps");
        double smoothedFps = vm.getVariable<double>("fps");
        std::cout << "FPS: " << smoothedFps << " (raw: " << rawFps << ")\n";
    }

    return 0;
}
```

### Example 2: Integrating with a Performance HUD
```cpp
#include "VariableManager.h"
#include "PerformanceHUD.h"

void Game::renderFrame() {
    // ... rendering code ...

    // Track FPS in the variable manager
    m_variableManager.updateFPS();

    // Draw the HUD, which queries m_variableManager internally
    m_performanceHUD.draw(m_variableManager);
}
```

---

## Notes & Implementation Details

- **Type Deduction**  
  The local variable `fps` uses `auto` for brevity; its actual type depends on the return type of `getFPS()`, typically a floating‑point type (`float` or `double`).

- **Storing in `m_variables`**  
  - `"realFps"` stores the instantaneous frame rate from `getFPS()`.  
  - `"fps"` stores a filtered/averaged FPS via `accumulateFPS(fps)` to smooth out short-term fluctuations.

- **Thread Safety**  
  This method is **not** inherently thread-safe. If you plan to call `updateFPS()` from multiple threads (e.g., separate rendering and logic threads), protect `m_variables` (and any timing subsystem) with appropriate synchronization (mutexes, locks).

- **Performance Considerations**  
  - Calling `operator[]` on the map every frame will incur a lookup or insert cost. If FPS monitoring is critical to performance, consider:
    1. Reserving the keys in advance.
    2. Using a faster lookup structure for hot paths.
  - If you only need raw or averaged FPS in certain frames (e.g., once per second), guard `updateFPS()` calls with timing logic.

- **Extensibility**  
  You can easily extend this method to store additional metrics (e.g., frame time in ms) by adding new entries in `m_variables`:
  ```cpp
  m_variables["frameTimeMs"] = 1000.0 / fps;
  ```

---

*Document generated on `2023-10-05` by VariableManager docs module.*

# $on_mod

```markdown
# `$on_mod(Loaded)`

Registers the script‐exposed function `cfg()` for retrieving configuration values when the module is loaded.

---

## Overview

The `$on_mod(Loaded)` macro block is invoked once, immediately after the module is initialized. Inside this block, we call into the Rift configuration system to expose a native function named `"cfg"` to the scripting environment. Scripts can then call `cfg(key, defaultValue)` to read the module’s configuration entries at runtime.

---

## Syntax

```cpp
$on_mod(Loaded) {
    rift::Config::get().makeFunction("cfg", getConfigValue);
}
```

---

## Parameters

| Name   | Type             | Description                                                                                   |
| ------ | ---------------- | --------------------------------------------------------------------------------------------- |
| Loaded | **Event Trigger** | A compile‑time identifier specifying that the enclosed code runs when the module is loaded. |

> **Note:** In Rift’s macro system, `Loaded` is not a runtime variable but an event label that ensures this block executes during module initialization.

---

## Returns

This hook does **not** return a value. It configures the scripting environment and returns `void`.

---

## Exceptions / Errors

| Condition                                                     | Exception / Error Type                | Description                                                                                         |
| ------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `rift::Config::get()` fails                                    | `std::runtime_error`                  | Could be thrown if the global configuration subsystem is not yet initialized or is in an invalid state. |
| `makeFunction("cfg", getConfigValue)` fails (e.g., duplicate) | `rift::ConfigException` (or similar) | If a function with the name `"cfg"` is already registered, or if `getConfigValue` has an invalid signature. |

> **Tip:** Always catch exceptions around module initialization to prevent a crash during startup.

---

## Examples

### 1. Registering and Using `cfg()` in Lua

#### C++ Side (module initialization)

```cpp
// Declaration of the native callback:
int getConfigValue(lua_State* L);

$on_mod(Loaded) {
    // Expose `cfg(key, defaultValue)` to Lua scripts:
    rift::Config::get().makeFunction("cfg", getConfigValue);
}
```

#### Lua Script Side

```lua
-- Assume your config file (config.json) contains: { "maxPlayers": 32, "welcomeMsg": "Hello!" }

-- Retrieve an integer with default fallback:
local maxPlayers = cfg("maxPlayers", 16)
print(("Max players allowed: %d"):format(maxPlayers))  -- → Max players allowed: 32

-- Retrieve a string value with default fallback:
local welcome = cfg("welcomeMsg", "Welcome, adventurer!")
print(welcome)  -- → Hello!
```

---

### 2. Fallback Behavior in Scripts

```lua
-- Key not present in config.json; use default of `true`:
local enableFeatureX = cfg("enableFeatureX", true)
if enableFeatureX then
    print("FeatureX is turned ON by default.")
else
    print("FeatureX is turned OFF.")
end
```

---

## Notes

- **Thread Safety**: The module‐loaded hook runs on the main thread as part of initialization. No additional synchronization is required here.
- **Signature Matching**: Ensure `getConfigValue` matches the signature expected by `makeFunction`. Typically, this is a callable that takes your scripting language’s VM/context pointer and returns values on its stack.
- **Error Handling**: Wrap `makeFunction` in a try/catch if you need to handle duplicate registrations or configuration subsystem failures gracefully.
- **Ordering**: If your module also registers other script functions or resources, `$on_mod(Loaded)` is the ideal place to do so, ensuring all config‑dependent scripts have access to `cfg()` immediately.

---

*End of `$on_mod(Loaded)` Documentation*
```

# :micro

```markdown
# `:micro::getFPS`

## Overview
`getFPS` measures the instantaneous frames-per-second (FPS) by tracking the elapsed time between consecutive calls. Each invocation captures the current system time, computes the duration since the last invocation (or since the program started for the first call), and returns the reciprocal expressed as FPS. This helper is useful in rendering loops, simulations, or any recurring task where you need a quick estimate of the current update rate.

## Parameters
This method takes **no parameters**.

## Returns
- **Type:** `double`
- **Description:** The calculated FPS value, defined as 1,000,000 divided by the number of microseconds elapsed since the last call. A higher number represents a shorter elapsed interval and therefore a higher update rate.

## Exceptions / Errors
- **Division by zero / Infinite FPS:** If two consecutive `getFPS` calls occur within the same microsecond, `micros` becomes `0`, resulting in a division by zero. In this scenario, the function returns positive infinity (`+inf`) according to IEEE floating-point rules. Callers should handle or guard against this if ultra-high-frequency polling is expected.
- **First-call behavior:** On the first invocation, the static `s_lastUpdate` is default-initialized (typically the epoch). This produces a large duration and a very small FPS value. Consider calling the function once during initialization and discarding the value if you need a stable first measurement.

## Examples

### Example 1: Frame loop FPS measurement
```cpp
#include <iostream>
#include <thread>

// Assume :micro::getFPS is available
while (running) {
    double fps = :micro::getFPS();
    std::cout << "Current FPS: " << fps << std::endl;
    // Perform rendering or simulation work
    std::this_thread::sleep_for(std::chrono::milliseconds(16));
}
```

### Example 2: Logging FPS every second
```cpp
#include <iostream>
#include <chrono>
#include <thread>

int main() {
    auto lastLog = std::chrono::steady_clock::now();
    while (true) {
        double fps = :micro::getFPS();
        auto now = std::chrono::steady_clock::now();
        if (now - lastLog >= std::chrono::seconds(1)) {
            std::cout << "FPS: " << fps << std::endl;
            lastLog = now;
        }
        std::this_thread::sleep_for(std::chrono::milliseconds(5));
    }
}
```

## Notes
- The function relies on a `static` `std::chrono::time_point` to persist the timestamp between calls. In C++11 and later, static local variables are initialized in a thread-safe manner.
- It uses `std::chrono::system_clock` and measures the elapsed time in microseconds to provide fine-grained FPS calculations.
- Because `duration_cast` truncates toward zero, very short intervals might be rounded down to `0`, which results in infinite FPS. Consider clamping or smoothing the result if your application requires robust handling of such spikes.
- The method assumes it is called at a regular cadence from a single thread. If multiple threads call `getFPS` concurrently, they will overwrite the shared `s_lastUpdate`, which could lead to incorrect measurements. Use external synchronization if necessary.
```

# ; i++) {

# `playerStatsWithMaps`

## Overview
`playerStatsWithMaps` populates a provided `rift::Object` with computed player statistics sourced from the `GameStatsManager`. It maps stat indexes to human-readable keys, handles grouped statistics (like shards and paths), and leverages seed/rand maps to resolve each stat value. This method is typically used to expose player stats to scripting environments or serialization layers.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `variables` | `rift::Object&` | A mutable object serving as the container for the resulting statistics. The function adds or updates keys such as `"stats"`, `"paths"`, and nested `"shards"` entries with computed values. |

## Returns
`void` – Populates the provided `rift::Object` without returning a value.

## Exceptions / Errors
- None explicitly thrown by this function.
- Relies on the assumption that `variables["stats"]`, `variables["paths"]`, and nested objects exist or are creatable. If the `rift::Object` implementation throws on missing keys or invalid casts, those errors can propagate.

## Examples

### Example 1: Exposing stats to a scripting layer
```cpp
rift::Object variables;
// prepare variables["stats"] and variables["paths"] if required by rift::Object implementation
playerStatsWithMaps(variables);
// Now variables contains structured stats data for in-game UI bindings, e.g. variables["stats"]["health"]
```

### Example 2: Serializing stats for telemetry
```cpp
rift::Object statsPayload;
statsPayload["stats"] = rift::Object{};
statsPayload["paths"] = rift::Object{};
playerStatsWithMaps(statsPayload);
// Serialize statsPayload to JSON/XML for telemetry or cloud sync
```

## Notes
- Uses `GameStatsManager`’s `m_playerStatsSeedMap` and `m_playerStatsRandMap` to obtain deterministic stat values through `getStatIndex`.
- Iterates through `STAT_NAMES_1` to populate the primary `stats` map.
- Utilizes `const_cast` to bypass the current `rift::Object` API limitation (TODO: add mutable accessors) when writing nested stats such as `"keys"`, `"totalOrbs"`, `"shards"`, etc.
- Skips demon keys (`21`) and total orbs (`22`) when populating shard entries to avoid duplicate/reserved indexes.
- Populates `variables["paths"]` using `PATH_NAMES` between `FIRST_PATH` and `LAST_PATH`, ensuring path-based stats are accessible.
- Assumes `getStatIndex` and the maps it accesses are thread-safe or called within a proper context.

# = config::

```markdown
# `bool shouldSave()`

---

## Overview

`shouldSave()` determines whether the current game state (e.g. level progress or run data) should be persisted to disk—based on global “safe‑mode” settings and optional noclip‑mode safeguards. In particular, it prevents saving in the following cases:

- **Safe‑mode freeze**  
  When the user has enabled global safemode (or autosafemode) in combination with freezing best runs, and either cheats were detected or safemode was tripped in the previous attempt.
- **Noclip‑mode constraints**  
  While the player is noclipping mid‑level (and the level end animation has not started and the level is not yet completed), and either:
  - The noclip accuracy exceeds a configured threshold, or
  - The number of noclip deaths is below a configured minimum.

If none of these conditions are met, the function returns `true`, indicating it is safe to save.

---

## Method Signature

```cpp
bool shouldSave();
```

---

## Parameters

This method takes **no** parameters.

---

## Return Value

| Type  | Name        | Description                                                                                                                                                          |
|-------|-------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| bool  | –           | `false` if saving is suppressed by safe‑mode or noclip‑mode rules; otherwise `true`, indicating that progress may be saved.                                            |

---

## Exceptions / Errors

This function does **not** throw exceptions. All `config::get` and `config::getTemp` calls supply default values and handle missing keys internally.

---

## Usage Examples

### Example 1: Typical Save Check at Level End

```cpp
void LevelManager::onLevelComplete() {
    // ... play end‑of‑level animation, update stats, etc. ...

    if (shouldSave()) {
        saveGameProgress();
        Logger::info("Game state saved at level completion.");
    } else {
        Logger::warn("Skipped saving due to safemode or noclip restrictions.");
    }
}
```

### Example 2: Autosave in a Timed Interval

```cpp
void GameLoop::onAutosaveTimerTick() {
    // Only autosave if nothing blocks it
    if (shouldSave()) {
        config::setTemp<bool>("lastAutosaveSuccess", true);
        saveToDisk();
    } else {
        config::setTemp<bool>("lastAutosaveSuccess", false);
    }
}
```

---

## Notes

- **Global Safe‑Mode Flags**  
  - `global.safemode` (bool; default `false`)  
  - `global.autosafemode` (bool; default `false`)  
  - `global.safemode.freeze_best_run` (bool; default `false`)  
- **Temporary Flags (per attempt)**  
  - `trippedSafeMode` (bool; default `false`)  
  - `hasCheats` (bool; default `false`)  
- **Noclip‑Mode Rules**  
  - If `player.noclip` is enabled and the level end animation has **not** started and the level is **not** completed:
    1. **Accuracy limit**  
       - Toggle: `player.noclip.acclimit.toggle` (bool; default `false`)  
       - Current accuracy: `noclipAccuracy` (float; default `100.0f`)  
       - Threshold: `player.noclip.acclimit` (float; default `95.0f`)  
       - If `noclipAccuracy >= threshold`, saving is blocked.
    2. **Death limit**  
       - Toggle: `player.noclip.deathlimit.toggle` (bool; default `false`)  
       - Current death count: `noclipDeaths` (int; default `0`)  
       - Minimum required deaths: `player.noclip.deathlimit` (int; default `2`)  
       - If `noclipDeaths < minDeathLimit`, saving is blocked.

- **Default Behavior**  
  In the absence of any safemode or noclip toggle being active, `shouldSave()` will return `true`.

- **Thread Safety**  
  The function only reads from configuration singletons and temporary flags. Ensure any concurrent writes to these config values are properly synchronized if accessed from multiple threads.

---

*Document generated on [DATE].*
```

# Ship);
        m

## Overview
`VariableManager::fetchGeneralData` populates the internal `m_variables` dictionary with general player and path metadata used across the application. It gathers the player’s username, a set of player-mode icons, and statistics via the `GameStatsManager`, along with the current active path name if it is valid. This method centralizes shared data required for templating, UI rendering, or analytics.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `void`  
- **Description:** The method updates `m_variables` in place and does not return a value.

## Exceptions / Errors
- No explicit exceptions are thrown. However, the method assumes that:
  - The `GameManager` and `GameStatsManager` instances exist and are retrievable via `utils::get`.
  - `m_playerName`, player icons, and path indices are valid.
  - `PATH_NAMES` is appropriately sized for any valid path index in `[FIRST_PATH, LAST_PATH]`.

## Examples

### Example 1: Initializing UI Context
```cpp
auto variableManager = std::make_unique<VariableManager>();
variableManager->fetchGeneralData();
// m_variables now contains username, player icons, statistics, and current path info
renderHUD(variableManager->getVariables());
```
This ensures that the HUD rendering logic has access to up-to-date player metadata before drawing.

### Example 2: Preparing Template Rendering
```cpp
auto variableManager = std::make_unique<VariableManager>();
variableManager->fetchGeneralData();
rift::Value templateContext = variableManager->getVariables();
uiRenderer->renderTemplate("home_screen", templateContext);
```
Use `fetchGeneralData` right before rendering a template that requires the player’s name, icons, stats, or active path.

## Notes
- The method uses `utils::get` to retrieve singleton-like managers (`GameManager`, `GameStatsManager`), so it relies on those objects being initialized earlier during application startup.
- Player icons are retrieved for every `PlayerMode`, ensuring all modes have assets ready for UI binding regardless of the current mode.
- Statistics are populated through either `playerStatsWithCCDict` or `playerStatsWithMaps`, depending on the `m_usePlayerStatsCCDictionary` flag inside `GameStatsManager`.
- When the active path index is invalid (outside `FIRST_PATH`..`LAST_PATH`), `currentPath` is set to an empty `rift::Value`, preventing propagation of an invalid index.
- The method serves as a centralized point for user-related metadata, making it a good candidate to call whenever the application needs to refresh UI context after login, profile change, or stats update.

# VariableMan

# `VariableManager::getVariable`

Retrieves the value of a variable by name from the manager. If the variable does not exist, a default-constructed `rift::Value` is returned.

---

## Overview

The `getVariable` method provides read-only access to stored variables in a `VariableManager`. It looks up the requested variable by its string name and returns its associated `rift::Value`. If the name is not found, it returns a default-constructed `rift::Value`, effectively signaling an “empty” or “undefined” value without throwing an exception.

---

## Method Signature

```cpp
rift::Value VariableManager::getVariable(std::string const& name) const;
```

---

## Parameters

| Name   | Type                        | Description                                           |
| ------ | --------------------------- | ----------------------------------------------------- |
| `name` | `std::string const&`        | The unique identifier of the variable to retrieve.    |

---

## Returns

| Type            | Description                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------- |
| `rift::Value`   | The value associated with `name` if it exists in the manager; otherwise, a default-constructed (`{}`) `rift::Value`. |

---

## Exceptions / Errors

- **No exceptions are thrown**.  
- If the variable name is not found in the internal storage (`m_variables`), the method returns a default-constructed `rift::Value` rather than throwing or signaling an error.

---

## Usage Examples

### Example 1: Retrieving an Existing Variable

```cpp
#include "VariableManager.hpp"

// Assume VariableManager is already populated
VariableManager vars;
vars.setVariable("pi", rift::Value(3.14159));

rift::Value piValue = vars.getVariable("pi");
if (!piValue.isNull()) {
    std::cout << "Value of pi: " << piValue.asDouble() << std::endl;
} else {
    std::cout << "Variable 'pi' not found." << std::endl;
}
```

**Output:**
```
Value of pi: 3.14159
```

---

### Example 2: Handling a Missing Variable

```cpp
#include "VariableManager.hpp"

VariableManager vars;
// No variables have been set yet

rift::Value missing = vars.getVariable("username");
if (missing.isNull()) {
    std::cout << "No username defined; using default." << std::endl;
} else {
    std::cout << "Username: " << missing.asString() << std::endl;
}
```

**Output:**
```
No username defined; using default.
```

---

### Example 3: Using a Default Value Fallback

```cpp
#include "VariableManager.hpp"

VariableManager vars;
rift::Value defaultAge = rift::Value(30);

rift::Value age = vars.getVariable("age");
int userAge = age.isNull() ? defaultAge.asInt() : age.asInt();

std::cout << "User age: " << userAge << std::endl;
```

---

## Notes

- **Complexity**:  
  - Average case lookup time is _O(1)_ if `m_variables` is an `std::unordered_map`; _O(log N)_ if it is `std::map`.
- **Const-correctness**:  
  - This member function is marked `const`, ensuring that it does not modify the state of the `VariableManager`.
- **Default-constructed `rift::Value`**:  
  - The empty braces (`{}`) in the `return {}` expression rely on `rift::Value` having a default constructor. The meaning of a default-constructed value (e.g., `null`, `0`, empty string) depends on `rift::Value`’s implementation.
- **Thread Safety**:  
  - This method is not inherently thread-safe. Concurrent reads are safe if no threads are modifying `m_variables`. If modifications occur, external synchronization is required.
- **Copy Semantics**:  
  - The returned `rift::Value` is a copy of the stored object. Depending on the size and complexity of `rift::Value`, there may be performance considerations for repeated calls. Consider caching or reference-based access (if supported) for large or complex data types.

---

*Documentation generated with clarity and completeness in mind to aid developers in effectively using and understanding `VariableManager::getVariable`.*


# / GD World

```markdown
## Overview
`isRobTopLevelID` is a `constexpr` utility function that determines whether a given level identifier belongs to one of the recognized top-level categories in Geometry Dash (e.g., official levels, platformers, GD Meltdown, GD World, GD SubZero, or The Challenge). Because it evaluates predefined ID ranges, it can be used in compile-time contexts as well as at runtime.

## Parameters
| Name      | Type | Description |
|-----------|------|-------------|
| `levelID` | `int` | An identifier representing a Geometry Dash level. The function checks whether this ID falls within a known top-level range. |

## Returns
- **`bool`** – Returns `true` if `levelID` is inside any of the pre-defined top-level ranges (official levels, platformers, GD Meltdown, GD World, GD SubZero, or The Challenge). Returns `false` otherwise.

## Exceptions/Errors
- This function is `constexpr` and does not throw exceptions. It performs purely arithmetic comparisons, so it is safe for all integer inputs.

## Examples
```cpp
// Example 1: Check an official level ID
bool validOfficial = isRobTopLevelID(15); // true (Official levels range 1-22)

// Example 2: Verify a GD World level ID
bool isWorld = isRobTopLevelID(2007); // true (GD World range 2001-2010)

// Example 3: Reject an unrecognized ID
bool isInvalid = isRobTopLevelID(9999); // false (No matching range)
```

## Notes
- The function covers the following ranges:
  - `1` to `22` for official levels,
  - `5001` to `5004` for platformer levels,
  - `1001` to `1003` for GD Meltdown,
  - `2001` to `2010` for GD World,
  - `4001` to `4003` for GD SubZero,
  - `3001` for “The Challenge”.
- Being `constexpr`, the function can be evaluated at compile time when used with constant expressions, enabling it for use in compile-time assertions and array bounds.
- Because it only performs comparisons, it is very efficient and suitable for hot paths where level verification is frequent.
- This function assumes that any integer outside the specified ranges is not a recognized top-level ID; it makes no attempt to validate the ID against an external source or database.
```

# bal.speedhack"

# VariableManager::fetchHacksData

---

## Overview

`VariableManager::fetchHacksData` reads a predefined set of “hack”‑related configuration values (cheat toggles and modifiers) from the application’s configuration store and populates the internal `m_variables` map with the latest settings. This allows the rest of the system (game engine, debug tools, UI, etc.) to query whether specific hacks—such as noclip, speedhack, or framestepper—are enabled, and to retrieve any associated parameters (e.g., speed multiplier).

---

## Signature

```cpp
void VariableManager::fetchHacksData();
```

---

## Parameters

This method takes **no** arguments.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method is parameterless. It operates on internal state (`m_variables`) and the global configuration store. |

---

## Return Value

| Return Type | Description |
|-------------|-------------|
| `void`      | This function does not return a value. It updates the member variable map (`m_variables`). |

---

## Exceptions / Errors

- **Configuration Access Errors**  
  If the underlying configuration subsystem (`config::get`, `config::getTemp`) throws exceptions (for example, on file‑I/O failure or corrupted config), those exceptions will propagate through `fetchHacksData`.  
- **Key-Not-Found**  
  Each call to `config::get*` provides a default value; missing keys do **not** throw by default but return the supplied default (`false` or `1.0f`).

---

## Details of Fetched Variables

| Key in `m_variables`   | Config Key                    | Type   | Default | Meaning                                                |
|------------------------|-------------------------------|--------|---------|--------------------------------------------------------|
| `"isCheating"`         | `"hasCheats"` (temporary)     | `bool` | `false` | Indicates if any cheat mechanism has been triggered.   |
| `"noclip"`             | `"player.noclip"`             | `bool` | `false` | Enables/disables noclip mode (fly-through-walls).      |
| `"speedhack"`          | `"global.speedhack.toggle"`   | `bool` | `false` | Master toggle for the speedhack feature.               |
| `"speedhackSpeed"`     | `"global.speedhack"`          | `float`| `1.0f`  | Speed multiplier when speedhack is enabled.            |
| `"framestepper"`       | `"player.framestepper"`       | `bool` | `false` | Enables frame‑by‑frame stepping mode for debugging.    |

---

## Examples

### Example 1: Basic Usage in Game Loop

```cpp
#include "VariableManager.h"
#include "Player.h"

VariableManager varMgr;
Player player;

// Each frame, refresh hack toggles and apply if active
while (game.isRunning()) {
    varMgr.fetchHacksData();

    if (varMgr.get<bool>("speedhack")) {
        float multiplier = varMgr.get<float>("speedhackSpeed");
        player.setSpeedMultiplier(multiplier);
    } else {
        player.setSpeedMultiplier(1.0f);
    }

    if (varMgr.get<bool>("noclip")) {
        player.enableNoclipMode();
    } else {
        player.disableNoclipMode();
    }

    // Render, process input, etc.
    game.stepFrame();
}
```

### Example 2: Reacting to Cheat Mode Activation

```cpp
#include "VariableManager.h"
#include "Logger.h"

// Somewhere in initialization or settings menu:
config::set("player.framestepper", true);
config::set("global.speedhack.toggle", true);
config::set("global.speedhack", 2.5f);

VariableManager varMgr;
varMgr.fetchHacksData();

// Log active hacks for debugging
if (varMgr.get<bool>("framestepper")) {
    Logger::info("Frame‑stepper is ON");
}

if (varMgr.get<bool>("speedhack")) {
    float speed = varMgr.get<float>("speedhackSpeed");
    Logger::info("Speedhack enabled at {}x", speed);
}
```

---

## Notes & Implementation Considerations

1. **Default Values**  
   – `config::get(key, default)` returns `default` when the key is missing or invalid.  
   – `config::getTemp(key, default)` behaves similarly but may read from a transient/ephemeral store.  
2. **Overwriting Behavior**  
   Calling `fetchHacksData` repeatedly will overwrite the same entries in `m_variables`. Ensure any cached or derived state is updated accordingly.
3. **Thread Safety**  
   If `VariableManager` is accessed from multiple threads, you must synchronize calls to `fetchHacksData()` and accesses to `m_variables`.
4. **Extensibility**  
   To add a new cheat toggle or parameter:
   1. Add a new line in `fetchHacksData()` mapping the desired config key to `m_variables["yourKey"]`.  
   2. Document the new entry in this table.
5. **Integration**  
   This method depends on the global `config` namespace/module. Ensure the config system is initialized before calling `fetchHacksData()` to avoid undefined behavior or exceptions.

---

*End of documentation for `VariableManager::fetchHacksData`.*


# bedData

```markdown
# `VariableManager::refetch`

---

## Overview

The `refetch` method is a high‑level coordinator that updates all of the game’s internal variables in one shot. It sequentially invokes lower‑level fetch routines responsible for:  
1. Core game variables  
2. “Hack” or debug states  
3. Real‑time clock data  
4. Runtime gameplay state  
5. Any globally‑exposed (“globed”) variables  

This ensures that your `VariableManager` instance always has the latest snapshot of the game’s environment and state before performing logic that depends on up‑to‑date values.

---

## Signature

```cpp
void VariableManager::refetch();
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | No parameters. The method operates on the internal state of the `VariableManager` instance. |

---

## Return Value

| Return Type | Description |
|:-----------:|:------------|
| `void`      | This method does not return a value. All updated data is stored internally in the `VariableManager`. |

---

## Exceptions / Errors

Although `refetch()` itself does not throw any checked exceptions, the individual fetch routines it invokes _may_ throw if:

| Source            | Possible Error                         | Description |
|:-----------------:|:--------------------------------------:|:------------|
| `fetchGeneralData`| `std::runtime_error`                   | Failed to read core game variables from memory or file. |
| `fetchHacksData`  | `std::invalid_argument`                | Hack/debug data structures malformed or missing. |
| `fetchTimeData`   | `std::logic_error`                     | System clock queries failed or returned invalid timestamps. |
| `fetchGameplayData`| engine‑specific exceptions (e.g. null dereference) | The passed `GJBaseGameLayer*` pointer was invalid. |
| `fetchGlobedData` | `std::out_of_range` or custom errors   | Attempted to populate the global variable map with unsupported types or keys. |

> **Note:**  
> - If any sub‑fetch routine throws an exception, the state of `VariableManager` may become partially updated.  
> - It is recommended to catch exceptions at the call site or surround `refetch()` with a rollback/validation mechanism.

---

## Usage Examples

### Example 1: Basic Refresh in Game Loop

```cpp
#include "VariableManager.h"

int main() {
    VariableManager vm;

    // Main game loop
    while (game.isRunning()) {
        try {
            vm.refetch();  // Keep variables in sync each frame
        }
        catch (const std::exception &e) {
            std::cerr << "Error updating variables: " << e.what() << std::endl;
            // Handle error: fallback to last valid state or terminate
        }

        // Proceed with game logic using vm.getXXX() ...
        updateGameLogic(vm);
        renderFrame();
    }

    return 0;
}
```

### Example 2: One‑Shot Pre‑Initialization

```cpp
#include "VariableManager.h"

void initializeCheatOverlay(VariableManager &vm) {
    // Ensure we have the latest hack/debug flags before showing UI
    vm.refetch();

    if (vm.isHackEnabled("SuperSpeed")) {
        showOverlayOption("Super Speed");
    }
    // … other overlays …
}

// Somewhere during startup:
VariableManager variableManager;
initializeCheatOverlay(variableManager);
```

---

## Notes & Implementation Details

- **Order Matters**  
  The sequence of calls inside `refetch()` is deliberate. For example, time data may influence how hacks are applied, and gameplay data often depends on both general variables and hack states.
  
- **Threading Considerations**  
  If your game runs on multiple threads, ensure `refetch()` is called from a safe context (e.g., the main thread) or guard it with a mutex to prevent data races.

- **Performance**  
  On low‑powered devices, querying every subsystem every frame can be costly. Consider throttling `refetch()` to run at a fixed interval (e.g., once every 100 ms) if real‑time precision is not strictly required.

- **Extensibility**  
  You can extend `refetch()` by adding new `fetchXData()` calls. Keep each fetch routine focused on a single responsibility to maintain readability and testability.

- **Testing**  
  Unit tests for `refetch()` can be achieved by mocking each `fetch*Data()` method to inject controlled data and ensure the internal state of `VariableManager` matches expectations.

---

_This documentation is intended to help developers understand and correctly use the `VariableManager::refetch` method within the larger game‑state management system._  
```

# bestRun;

# `bestRun`

## Overview
`bestRun` records and persists a run’s best progress if certain conditions are met. It captures the current progress, compares it to any previously stored “best run,” updates the stored best values when an improvement is detected, and persists those values via a global `VariableManager`. This ensures that significant advances in progress are remembered and can be restored or referenced later.

## Parameters
This function takes no parameters.

## Returns
- **Type:** `void`  
- **Description:** Does not return a value; it updates internal state and potentially persists new best-run values.

## Exceptions / Errors
- None declared explicitly.  
- However, any issues thrown by `utils::getActualProgress`, `shouldSave`, or `VariableManager::setVariable` would propagate unless they are handled upstream.  
- If `VariableManager::get()` or variable assignments throw exceptions (e.g., due to allocation failures), those exceptions are not caught here.

## Examples

### Example 1: Standard Use During Progress Tracking
```cpp
GameSession session;
session.bestRun(); // Records and persists the session’s current run progress if it exceeds the previous best.
```
In a session loop, calling `bestRun()` after each run ensures that the best-progress metrics (`runFrom`, `bestRun`) reflect the greatest advancement achieved.

### Example 2: After Completing a Level
```cpp
LevelController level;
level.setRunFrom(startCheckpoint);
level.advanceToCheckpoint(endCheckpoint);
level.bestRun(); // Updates stored best metrics if the new end checkpoint surpasses the prior best run.
```
Use this pattern when a level or stage concludes to capture the most distant checkpoint reached.

## Notes
- `bestRun` relies on internal state accessed via `m_fields.self()`, which contains fields such as `m_bestRun`, `m_runFrom`, `m_lastBestRun`, and `m_lastRunFrom`.
- It depends on `utils::getActualProgress(this)` to determine the current run’s progress.
- Progress is only persisted when `shouldSave()` returns `true` and the new run is at least as far beyond the previous best as the previous run was beyond its best.
- When conditions are met, `VariableManager::get()` exposes a global manager used to store the new `runFrom` and `bestRun` values. These persisted variables can be used by other systems or future sessions.
- This function assumes the existence of sensible defaults for `m_lastBestRun`/`m_lastRunFrom` and that `m_runFrom` is kept up-to-date elsewhere.

# encyForLevel(level);

```markdown
# `getTotalOrbsForLevel`

Retrieves the base currency (orbs) awarded for a specific game level. To improve performance on repeated calls with the same level, it caches the result for the last requested level ID and returns the cached value if the level ID matches.

---

## Overview

`getTotalOrbsForLevel` is a utility method that queries the game’s stats manager to determine how many orbs (the base currency) a player earns upon completing a given level. It employs a simple one‐entry cache (based on `levelID`) to avoid redundant lookups when repeatedly requesting the orb count for the same level.

---

## Function Signature

```cpp
static int getTotalOrbsForLevel(GJGameLevel* level, int levelID);
```

---

## Parameters

| Name     | Type               | Description                                                                 |
|:---------|:-------------------|:----------------------------------------------------------------------------|
| `level`  | `GJGameLevel*`     | Pointer to the `GJGameLevel` instance representing the level of interest.    |
| `levelID`| `int`              | Unique identifier for the level; used to validate and manage the cache.      |

---

## Returns

**Type:** `int`  
**Description:**  
The total number of orbs (base currency) awarded for the specified level. If the same `levelID` was queried immediately before, the cached value is returned without invoking the stats manager.

---

## Exceptions / Errors

- **Null Pointer Dereference**  
  If `level` is `nullptr`, dereferencing it (internally in the stats manager call) results in undefined behavior.

- **Uninitialized GameStatsManager**  
  If the `GameStatsManager` singleton (accessed via `utils::get<GameStatsManager>()`) has not been initialized, calling `getBaseCurrencyForLevel` may throw or lead to undefined behavior depending on your implementation.

- **Thread Safety**  
  The one‐entry static cache (`s_lastLevelID`/`s_lastTotalOrbs`) is **not** thread‐safe. Concurrent calls from multiple threads may produce race conditions.

---

## Examples

### Example 1: Basic Usage & Cache Hit

```cpp
// Suppose levelManager and statsManager are properly initialized elsewhere.
GJGameLevel* tutorialLevel = LevelManager::getInstance()->getLevel(1);

// First call for levelID = 1 → fetch from stats manager and cache result.
int tutorialOrbs = getTotalOrbsForLevel(tutorialLevel, 1);
std::cout << "Tutorial level rewards: " << tutorialOrbs << " orbs\n";

// Second call for the same levelID → returns the cached value.
int cachedTutorialOrbs = getTotalOrbsForLevel(tutorialLevel, 1);
std::cout << "Cached tutorial rewards: " << cachedTutorialOrbs << " orbs\n";
```

### Example 2: Different Levels (Cache Miss → Refresh)

```cpp
GJGameLevel* bossLevel      = LevelManager::getInstance()->getLevel(5);
GJGameLevel* secretLevel    = LevelManager::getInstance()->getLevel(10);

// First request for boss level → cache is updated to levelID = 5
int bossOrbs = getTotalOrbsForLevel(bossLevel, 5);
std::cout << "Boss level orbs: " << bossOrbs << "\n";

// Next request for a different level (secret level) → cache is updated to levelID = 10
int secretOrbs = getTotalOrbsForLevel(secretLevel, 10);
std::cout << "Secret level orbs: " << secretOrbs << "\n";

// Requesting boss level again → cache miss, so stats manager is queried again.
int refreshedBossOrbs = getTotalOrbsForLevel(bossLevel, 5);
std::cout << "Refreshed boss orbs: " << refreshedBossOrbs << "\n";
```

---

## Notes

1. **One‐Entry Cache**  
   The static variables `s_lastLevelID` and `s_lastTotalOrbs` cache exactly one (the most recent) level’s orb count. If your use case frequently alternates between multiple levels, consider using a more robust caching structure (e.g., `std::unordered_map<int, int>`).

2. **Performance Considerations**  
   - Cache hits avoid the potentially expensive lookup in `GameStatsManager`.  
   - Cache misses incur one stats manager call and update the cached level ID/value.

3. **Thread Safety**  
   - Static local variables in this function are not protected by any synchronization primitives.  
   - If this function must be called from multiple threads, wrap calls in a `std::mutex` or redesign the cache to be thread-safe.

4. **Dependency**  
   Relies on `utils::get<GameStatsManager>()->getBaseCurrencyForLevel(level)`. Ensure that `GameStatsManager` is initialized before invoking this function.

---
```

# fficulty(GJGam

# `VariableManager::removeVariable`

## Overview

The `removeVariable` method deletes an existing variable from the internal variable store maintained by the `VariableManager` class. If a variable with the specified name exists, it will be erased; otherwise, the operation is a no-op.

---

## Syntax

```cpp
void VariableManager::removeVariable(std::string const& name);
```

---

## Parameters

| Name  | Type                      | Description                                                           |
|-------|---------------------------|-----------------------------------------------------------------------|
| `name`| `std::string const&`      | The identifier of the variable to remove from the manager’s container.|

---

## Returns

| Type | Description                                  |
|------|----------------------------------------------|
| `void` | This method does not return a value.       |

---

## Exceptions / Errors

- **No exceptions thrown**  
  This function performs a lookup-and-erase on an `std::unordered_map` (or `std::map`/`std::multimap` depending on your implementation). Under normal circumstances, it will not throw exceptions.

- **Potential exceptions from STL operations**  
  - If `std::string`’s move/copy constructor or destructor throws (highly unlikely in typical standard-library implementations), the call could propagate an exception.
  - If the underlying container (`m_variables`) is an `std::unordered_map` or `std::map`, its `erase()` method is guaranteed not to throw.

---

## Examples

Below are two practical examples demonstrating how to use `removeVariable`.

### Example 1: Basic Usage

```cpp
#include <iostream>
#include "VariableManager.hpp"

int main() {
    VariableManager vm;
    vm.setVariable("pi", 3.14159);
    vm.setVariable("e",  2.71828);

    // Remove the variable "pi"
    vm.removeVariable("pi");

    // Attempt to retrieve "pi" will now fail or indicate “not found”
    if (!vm.hasVariable("pi")) {
        std::cout << "\"pi\" has been successfully removed.\n";
    }
    return 0;
}
```

### Example 2: Conditional Removal

```cpp
#include <iostream>
#include "VariableManager.hpp"

void safeRemove(VariableManager& vm, std::string const& varName) {
    if (vm.hasVariable(varName)) {
        vm.removeVariable(varName);
        std::cout << "Removed variable: " << varName << "\n";
    } else {
        std::cout << "Variable \"" << varName << "\" does not exist; nothing to remove.\n";
    }
}

int main() {
    VariableManager vm;
    vm.setVariable("threshold", 10);
    
    // Attempt removal of an existing and a non-existing variable
    safeRemove(vm, "threshold");   // Expected to remove
    safeRemove(vm, "nonexistent"); // Expected to do nothing
    return 0;
}
```

---

## Notes

- **No-op if not found**  
  If the specified `name` does not correspond to any entry in the container, `erase()` will simply do nothing—no error is raised.
  
- **Thread Safety**  
  This method is not inherently thread-safe. If multiple threads may access or modify the same `VariableManager` instance, external synchronization (e.g., mutexes) is required.

- **Container Type**  
  Internally, `m_variables` is typically an associative container (e.g., `std::unordered_map<std::string, ValueType>` or `std::map<std::string, ValueType>`). The performance characteristics of `removeVariable` (amortized constant-time vs. logarithmic time) depend on the chosen container.

- **Preservation of Iterator/Reference Validity**  
  Erasing an element invalidates only iterators, pointers, or references to the erased element. Other elements remain unaffected.

---

*End of documentation for `VariableManager::removeVariable`.*

# ger.

```markdown
# `ger::init`

## Overview
Initializes the `ger` gameplay layer with the specified level context, optionally configured for replay playback and object creation control. It resets any persisted coin-tracking state and ensures the inherited `PlayLayer` setup completes successfully before applying its own run-tracking initialization.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `level` | `GJGameLevel*` | Pointer to the game level definition that the layer should prepare for. Contains level-specific configuration, metadata, and level objects. |
| `useReplay` | `bool` | When `true`, the layer should configure itself to playback a recorded replay instead of running live gameplay. |
| `dontCreateObjects` | `bool` | If `true`, prevents newly created dynamic objects from being spawned during initialization (useful when only metadata/visual state is required). |

## Returns
| Type | Description |
| --- | --- |
| `bool` | `true` if initialization succeeds (both `PlayLayer` initialization and the layer’s own setup); `false` if any part fails, preventing further use of the layer. |

## Exceptions/Errors
- No explicit exceptions are thrown.
- Initialization fails and returns `false` if `PlayLayer::init` fails (e.g., due to invalid level data or resource loading issues).
- Calling code should handle a `false` return value to avoid operating on an uninitialized layer.

## Examples

### Example 1: Standard Level Initialization
```cpp
GJGameLevel* level = LevelManager::loadLevel(1234);
if (!gerLayer.init(level, false, false)) {
    logError("Failed to initialize GER layer for live gameplay.");
}
```
This sets up the GER layer for a standard live playthrough, allowing object creation and without a replay.

### Example 2: Replay Mode with Static Objects
```cpp
GJGameLevel* replayLevel = ReplayLoader::getLevelFromFile("run1.replay");
if (!gerLayer.init(replayLevel, true, true)) {
    logError("Could not initialize GER layer for replay review.");
}
```
This initializes the layer for replay playback and suppresses the creation of new dynamic objects, focusing purely on replay state.

## Notes
- The function clears `s_coins` (presumably a static or global collection) to reset any previously tracked coin states before reinitializing gameplay variables.
- It relies on `PlayLayer::init` to handle the heavy lifting; failure there causes an early exit.
- After successful initialization, it explicitly sets `runFrom` and `bestRun` variables to `0.f` using `VariableManager`, ensuring a clean baseline for run tracking metrics.
- `VariableManager` is likely a shared state manager; modifications here persist across related gameplay systems, so ensure no unintended side effects occur if other systems rely on earlier run metrics.
- This method should be invoked before running any gameplay logic tied to the `ger` layer to guarantee consistent state.
```

# get

# `VariableManager::get`

Retrieve the singleton instance of `VariableManager`, ensuring it is initialized exactly once in a thread-safe manner. This method implements the Meyers‑Singleton pattern using a function‐local `static` variable and a lambda to perform one‑time initialization.

---

## Overview

```cpp
VariableManager& VariableManager::get();
```

- **Purpose**: Provides global access to a single, lazily‑initialized instance of `VariableManager`.
- **Behavior**:  
  1. On the first call, constructs a `VariableManager` object.
  2. Calls its `init()` method exactly once.
  3. Returns a reference to this single instance for all subsequent calls.
- **Thread Safety**: Guaranteed by C++11 (and later) for function‐local `static` initialization.

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

| Return Type               | Description                                          |
|---------------------------|------------------------------------------------------|
| `VariableManager&`        | Reference to the singleton `VariableManager` object. |

---

## Exceptions / Error Handling

- **Initialization Exceptions**  
  If `VariableManager::init()` throws an exception during the first call, the exception propagates out of `get()`. Subsequent calls will attempt initialization again (per the C++11 “magic statics” semantics).
- **No Other Exceptions**  
  The `get()` function itself does not throw other exceptions beyond those potentially thrown by `init()` or the `VariableManager` constructor.

---

## Examples

Below are two illustrative examples showing how to obtain and use the singleton `VariableManager`.

### Example 1: Basic Access and Variable Manipulation

```cpp
#include "VariableManager.h"

int main() {
    // Acquire reference to the singleton
    VariableManager& vm = VariableManager::get();

    // Set a configuration variable
    vm.set("log_level", std::string("DEBUG"));

    // Retrieve the variable later in the program
    std::string level = vm.get<std::string>("log_level");
    std::cout << "Current log level: " << level << std::endl;

    return 0;
}
```

### Example 2: Chained Initialization from a Configuration File

```cpp
#include "VariableManager.h"

int main() {
    // Chain call: load settings from JSON, then read a value
    VariableManager& vm = VariableManager::get();
    vm.loadFromFile("config.json");                // Custom method
    int maxConns = vm.get<int>("network.max_connections");
    std::cout << "Max connections allowed: " << maxConns << std::endl;

    return 0;
}
```

---

## Notes

- **Lazy Initialization**  
  The singleton instance is created only when `get()` is first called, avoiding startup overhead if the manager is never used.
- **Function‑Local `static` Semantics**  
  C++11 (and later) guarantees that initialization of a block‐scoped `static` variable is thread‑safe. There is no additional locking overhead after initialization.
- **Static Initialization Order Fiasco**  
  By leveraging a local `static`, this implementation sidesteps cross‐translation‐unit initialization order issues.
- **Destruction at Program Exit**  
  The singleton’s destructor will be invoked automatically after `main()` exits and static objects are torn down. If other globals depend on `VariableManager` during shutdown, ensure they do not outlive its cleanup.
- **Re‑initialization on Failure**  
  If `init()` throws on the first invocation, the runtime guarantees that a subsequent call to `get()` will retry the initialization.

---

*End of `VariableManager::get` documentation.*

# getConfigValue

# `getConfigValue`

Retrieves a configuration entry of arbitrary primitive type (string, boolean, integer, or float) from the global configuration store and returns it as a unified `rift::Value`. If the key does not exist or the stored type is unsupported, an empty `rift::Value` is returned.

---

## Table of Contents

1. [Function Signature](#function-signature)  
2. [Overview](#overview)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions & Error Handling](#exceptions--error-handling)  
6. [Usage Examples](#usage-examples)  
7. [Notes & Implementation Details](#notes--implementation-details)  

---

## Function Signature

```cpp
rift::Value getConfigValue(std::string const& key);
```

---

## Overview

`getConfigValue` is a convenience function that centralizes the logic for safely fetching configuration values of basic types (string, boolean, integer, float) from a JSON-backed configuration system. It:

1. Checks for the existence of the key.  
2. Determines the stored JSON value type.  
3. Extracts and returns the value wrapped in a `rift::Value`.  
4. Falls back to an “empty” `rift::Value` if the key is missing or the type is unsupported.

This function helps avoid repetitive boilerplate code when reading configuration parameters of different primitive types.

---

## Parameters

| Name | Type                    | Description                                                |
| ---- | ----------------------- | ---------------------------------------------------------- |
| key  | `std::string const&`    | The unique identifier (path) of the configuration entry.   |

---

## Return Value

| Type           | Description                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `rift::Value`  | - Contains the requested value if the key exists and is one of the supported types.                 |
|                | - Returns an empty/default-constructed `rift::Value` if the key is missing or the type is unsupported. |

---

## Exceptions & Error Handling

Although `getConfigValue` swallows missing- or unsupported-key errors by returning an empty `rift::Value`, underlying calls to `config::get<T>(key).unwrap()` may throw if:

- **Type mismatch** occurs between the requested template type `T` and the actual JSON type.
- **Other internal errors** happen inside the `config` or `nlohmann::json` library (e.g., memory allocation failure).

Clients of `getConfigValue` should be prepared to handle any exceptions thrown from:
```cpp
config::get<…>(key).unwrap();
```
—or wrap calls to `getConfigValue` in their own try/catch if they need to distinguish read failures from “key-not-found” scenarios.

---

## Usage Examples

### Example 1: Reading a String and a Boolean

```cpp
#include <iostream>
#include "config.hpp"    // hypothetical header for config::has, getType, get<>
#include "rift/Value.hpp"

int main() {
    // Assume config.json contains:
    // { "username": "alice", "notificationsEnabled": true }

    auto usernameVal = getConfigValue("username");
    if (usernameVal.isString()) {
        std::string username = usernameVal.asString();
        std::cout << "Username: " << username << "\n";
    }

    auto notifyVal = getConfigValue("notificationsEnabled");
    if (notifyVal.isBool()) {
        bool enabled = notifyVal.asBool();
        std::cout << "Notifications: " << (enabled ? "ON" : "OFF") << "\n";
    }
    return 0;
}
```

### Example 2: Reading an Integer with Fallback

```cpp
#include <iostream>

int main() {
    // Suppose config.json contains: { "maxRetries": 5 }

    auto retriesVal = getConfigValue("maxRetries");
    int maxRetries = 3;  // default fallback

    if (retriesVal.isInt()) {
        maxRetries = retriesVal.asInt();
    }

    std::cout << "Max retries = " << maxRetries << "\n";
    return 0;
}
```

### Example 3: Attempting to Read an Unsupported or Missing Key

```cpp
#include <cassert>

int main() {
    // config.json does NOT define "pi" or defines it as an array, which is unsupported
    auto piVal = getConfigValue("pi");
    assert(piVal.isNull() && "Expected empty rift::Value for missing/unsupported type");
    return 0;
}
```

---

## Notes & Implementation Details

- **Type Detection**: Internally, the function uses `config::getType(key)` (returning `nlohmann::detail::value_t`) to branch on string, boolean, integer, and float types.
- **Supported Types**:
  - `value_t::string`
  - `value_t::boolean`
  - `value_t::number_integer`
  - `value_t::number_float`
- **Unsupported Types**: Arrays, objects, null, binary, etc., will trigger the `default` case in the `switch` and yield an empty `rift::Value`.
- **Key-Existence Check**: The function first calls `config::has(key)`. If the key is absent, an empty `rift::Value` is returned immediately.
- **Error Propagation**: Any exceptions thrown by `config::get<T>(key).unwrap()` (e.g., due to type mismatch) are not caught inside `getConfigValue`, allowing callers to handle them as needed.
- **rift::Value Semantics**: Clients should inspect the returned `rift::Value` via `isNull()`, `isString()`, `isBool()`, `isInt()`, `isFloat()`, and then call the corresponding `asString()`, `asBool()`, `asInt()`, or `asFloat()` accessor.

---

*Document generated on ––––––*

# init

# `VariableManager::init()`

---

## Overview

The `VariableManager::init()` method initializes the internal variable registry (`m_variables`) of the `VariableManager` with a comprehensive set of static and dynamic values. These variables include:

- **Mod and Engine Metadata** (versions, platform, game version)
- **Mod Counts** (total and enabled mods)
- **Emoji Shortcuts** (common emojis, special grouped emojis, regional indicators)
- **Performance Metrics Placeholders** (FPS, real FPS, TPS)

After populating these values, `init()` invokes `refetch()` to update any remaining dynamic variables (e.g., actual FPS/TPS counters).

---

## Syntax

```cpp
void VariableManager::init();
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Return Value

| Type | Description |
|:----:|:-----------:|
| `void` | This function does not return a value. It populates the internal `m_variables` map. |

---

## Exceptions / Errors

`VariableManager::init()` does **not** explicitly throw exceptions. However, since it calls into other subsystems, the following may occur:

- **Memory Allocation Failure**: In low-memory scenarios, constructing large emoji structures or maps could throw `std::bad_alloc`.
- **Subsystem Errors**: If `geode::Mod::get()`, `geode::Loader::get()`, or their member functions fail (e.g., corrupted version string), they may propagate their own exceptions.
- **Range/Type Errors**: Converting counts or versions via `toNonVString()` or `static_cast<int64_t>` is generally safe but may assert in debug builds if assumptions fail.

---

## Examples

### Example 1: Basic Initialization and Retrieval

```cpp
#include <iostream>
#include "VariableManager.hpp"

int main() {
    // Create and initialize the VariableManager
    VariableManager varMgr;
    varMgr.init();

    // Retrieve some standard variables
    auto modVersion     = varMgr.getVariable("modVersion").asString();
    auto gameVersion    = varMgr.getVariable("gameVersion").asString();
    auto totalMods      = varMgr.getVariable("totalMods").asInt();
    auto enabledMods    = varMgr.getVariable("enabledMods").asInt();

    std::cout << "Mod Version: "    << modVersion  << "\n"
              << "Game Version: "   << gameVersion << "\n"
              << "Total Mods: "     << totalMods   << "\n"
              << "Enabled Mods: "   << enabledMods << std::endl;

    return 0;
}
```

### Example 2: Using Emoji Variables in UI or Logging

```cpp
#include "VariableManager.hpp"

void displayWelcomeBanner(VariableManager& varMgr) {
    // Initialize variables (if not already done)
    varMgr.init();

    // Retrieve emojis
    std::string star   = varMgr.getVariable("starEmoji").asString();
    std::string flame  = varMgr.getVariable("fireEmoji").asString();
    std::string robot  = varMgr.getVariable("robotEmoji").asString();

    std::cout << star << star << " Welcome to Geode! " << star << star << "\n"
              << flame << " Performance: " 
              << varMgr.getVariable("fps").asFloat() << " FPS " 
              << robot << std::endl;
}
```

---

## Notes and Implementation Details

- **Platform Detection Macros**  
  The code uses compile‐time macros to determine the current platform:
  ```cpp
  m_variables["platform"] = GEODE_WINDOWS("Windows")
                          GEODE_ANDROID("Android")
                          GEODE_MACOS("macOS")
                          GEODE_IOS("iOS");
  ```
  Only one of these will be selected based on the build target.

- **Emoji Organization**  
  - **Individual Emoji Variables**: Common emojis (⭐, 🌙, ❤️, etc.) are stored under readable keys (e.g., `"starEmoji"`, `"moonEmoji"`, `"heartEmoji"`).  
  - **Grouped Emoji Objects**:
    - `"emojis"`: Contains special emoji arrays/objects for coins and practice markers.
    - `"ri"` (Regional Indicators): Maps lowercase letters (`"a"`–`"z"`) to their flag-style emojis, with a nested `"num"` array for digits 0–9.

- **Deferred Dynamic Values**  
  The keys `"fps"`, `"realFps"`, and `"tps"` are initially seeded to `0.f` and updated by the subsequent call to `refetch()`. This allows consistent template lookups even before the first render/update loop.

- **Mod Count Computation**  
  ```cpp
  auto allMods = loader->getAllMods();
  m_variables["totalMods"]   = static_cast<int64_t>(allMods.size());
  m_variables["enabledMods"] = rift::Value::integer(
      std::ranges::count_if(allMods, [](auto* mod) { return mod->shouldLoad(); })
  );
  ```
  This snippet ensures accurate tracking of both installed mods and those actively loading.

- **Extensibility**  
  Users can extend or override any variable in `m_variables` **after** calling `init()`. For example, you may inject custom emojis or override version strings dynamically before rendering templates or logging.

---

*Document generated for `VariableManager::init()` – a core setup routine for populating global variables and emoji shortcuts used throughout the Geode engine/UI.*

# m_sec;

```markdown
# `VariableManager::fetchTimeData()`

## Overview
The `fetchTimeData` member function of the `VariableManager` class captures the current local date and time, formats it into human‐readable components, and stores these components in the manager’s internal `m_variables` map. This enables other parts of the system to retrieve up‑to‑date time information (hour, minute, second, day, month, etc.) as keyed variables.

---

## Signature
```cpp
void VariableManager::fetchTimeData();
```

---

## Parameters
This function does not take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | No input parameters. |

---

## Return Value
This function does not return a value.

| Return Type | Description                   |
| ----------- | ----------------------------- |
| `void`      | Populates `m_variables` map.  |

---

## Exceptions
Although `fetchTimeData()` is declared `void`, it may propagate exceptions thrown by underlying utilities:

| Source                            | Possible Exception / Error                     |
| --------------------------------- | ----------------------------------------------- |
| `std::chrono::system_clock`       | Never throws (steady clock).                   |
| `fmt::localtime(time_t)`          | May throw `fmt::format_error` on invalid input |
| `utils::getMonthName(int)`        | User‑defined; may throw on out‑of‑range month   |
| `utils::getClock(bool)`           | User‑defined; may throw formatting errors       |

> **Tip:** Wrap calls in try/catch if your application needs to handle these exceptions gracefully.

---

## Examples

### Example 1: Basic Fetch and Access
```cpp
#include "VariableManager.hpp"
#include <iostream>

int main() {
    VariableManager vm;
    vm.fetchTimeData();

    int hour   = vm.getVariable<int>("hour");
    int minute = vm.getVariable<int>("minute");
    int second = vm.getVariable<int>("second");
    std::string clock12 = vm.getVariable<std::string>("clock12");

    std::cout << "Current time (24h): "
              << hour << ":" << minute << ":" << second << "\n";
    std::cout << "Current time (12h): " << clock12 << "\n";
    return 0;
}
```

### Example 2: Periodic Time Update
```cpp
#include "VariableManager.hpp"
#include <thread>
#include <chrono>
#include <iostream>

void printClock(VariableManager& vm) {
    // Retrieve the formatted 12‑hour clock string
    std::cout << "🕑 Local clock: "
              << vm.getVariable<std::string>("clock12") << "\n";
}

int main() {
    VariableManager vm;

    // Update and display time every second for 5 seconds
    for (int i = 0; i < 5; ++i) {
        vm.fetchTimeData();
        printClock(vm);
        std::this_thread::sleep_for(std::chrono::seconds(1));
    }

    return 0;
}
```

---

## Notes & Implementation Details

1. **Time Source**  
   Uses `std::chrono::system_clock::now()` to get the current system time.

2. **Local Time Conversion**  
   Converts `time_t` to `std::tm` via `fmt::localtime`, ensuring thread‐safe local time.

3. **Field Assignments**  
   - `hour`, `minute`, `second` come directly from `tm_hour`, `tm_min`, `tm_sec`.  
   - `day` from `tm_mday`.  
   - `month` is zero‑based in `tm_mon`, so we add `1`.  
   - `monthName` is fetched via `utils::getMonthName(int tm_mon)`.  
   - `year` is offset by 1900 (`tm_year + 1900`).  

4. **Clock Formatting**  
   - `clock` returns a 24‑hour formatted string (`HH:MM:SS`).  
   - `clock12` returns a 12‑hour formatted string with AM/PM when `utils::getClock(true)` is called.

5. **Thread Safety**  
   - `std::chrono::system_clock` and `fmt::localtime` are safe for concurrent use.  
   - Ensure your `utils` functions (`getMonthName`, `getClock`) are also thread‐safe if you call `fetchTimeData()` from multiple threads.

6. **Extensibility**  
   Easily extend the map with more time‐related variables (e.g., weekday name, Julian date) by adding new entries under `m_variables`.

---

*Document generated on* `YYYY-MM-DD` *by Documentation Generator.*
```

# me", "frame",

```markdown
# `VariableManager::fetchGameplayData`

## Overview
`fetchGameplayData` synchronizes the internal variable store of `VariableManager` with the current gameplay state exposed by a `GJBaseGameLayer`. When provided with a valid `gameLayer`, this method populates the manager with a comprehensive set of gameplay metrics (attempt count, timing, progress flags, triggers, coins, etc.) pulled from both the layer and associated subsystems. When `gameLayer` is `nullptr`, the method performs a full reset of previously tracked gameplay state, clears level/player data, and removes gameplay-related variables to reflect the absence of an active session.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `gameLayer` | `GJBaseGameLayer*` | Pointer to the active game layer whose gameplay data should be fetched. If `nullptr`, the manager resets all gameplay-related variables and dependent data (level/player). |

## Returns
| Type | Description |
| --- | --- |
| `void` | This function does not return a value. It updates the internal state of `VariableManager` directly. |

## Exceptions / Errors
- **Null Pointer Handling**: The method safely handles `gameLayer == nullptr` by clearing stored variables and invoking `fetchLevelData(nullptr)` / `fetchPlayerData(nullptr, ...)`.
- **Subsystem Dependencies**: The method assumes that subsystems such as `FMODAudioEngine`, `PlayLayer`, `LevelEditorLayer`, and `GameStatsManager` are registered in the global utility registry. Missing subsystems will likely result in access violations (not handled here), so callers should ensure the required subsystems are available before invoking this method.

## Examples

### Example 1: Normal gameplay session
```cpp
auto gameLayer = utils::get<GJBaseGameLayer>();
variableManager.fetchGameplayData(gameLayer);
// Internal variables now reflect live gameplay metrics (attempt, coins, triggers, etc.).
```

### Example 2: Resetting the manager when the player exits a level
```cpp
variableManager.fetchGameplayData(nullptr);
// Gameplay-related variables are removed, and level/player data gets reset.
```

## Notes
- **Variable Coverage**: When a valid `gameLayer` is provided, the method sets variables covering attempts, modes (test/practice/platformer), timing (`levelTime`, `levelDuration`, `time`, `frame`, `frameReal`), player status (`isDead`, `isDualMode`, `gravity`), object/triggers counters, coins status, audio usage, and editor/play mode context (`editorMode`, `realProgress`, `objects`).
- **Coins Tracking**: The method inspects secret/user coins via `GameStatsManager` and recorded collected items to differentiate between saved coins (status `2`), collected coins in the current run (`1`), and untouched coins (`0`).
- **Dynamic Context Detection**: `editorMode` and `realProgress` vary based on whether the current environment is a `PlayLayer` or a `LevelEditorLayer`, ensuring context-appropriate data.
- **Helper Delegation**: After updating gameplay state, the method forwards to `fetchLevelData` and `fetchPlayerData` to synchronize additional level/player-specific information.
```

# nsane, Easy

# `VariableManager::hasVariable`

```cpp
bool VariableManager::hasVariable(std::string const& name) const {
    return m_variables.contains(name);
}
```

---

## Overview

Checks whether a variable with the given name has been registered in the `VariableManager`. This is a simple lookup operation against the internal container (`m_variables`) and returns a boolean indicating presence or absence.

---

## Parameters

| Name   | Type                       | Description                                             |
|:-------|:---------------------------|:--------------------------------------------------------|
| `name` | `std::string const&`       | The identifier (key) of the variable to search for.     |

---

## Returns

| Type   | Description                                                                     |
|:-------|:--------------------------------------------------------------------------------|
| `bool` | `true` if a variable named `name` exists in the manager; `false` otherwise.     |

---

## Exceptions / Error Conditions

- **No guaranteed exceptions**: Under normal usage, this function does not throw.
- **Possible exceptions from underlying operations**:  
  - `std::bad_alloc` if the hash table needs to reallocate and fails.  
  - Exceptions from `std::hash<std::string>` or `std::equal_to<std::string>`, if those are customized and throw.  
- **Precondition**: The `VariableManager` object must be in a valid state (i.e., properly constructed).

---

## Usage Examples

### Example 1: Basic presence check

```cpp
#include <iostream>
#include "VariableManager.hpp"

int main() {
    VariableManager vm;
    vm.addVariable("speed",  88);
    vm.addVariable("volume", 11);

    if (vm.hasVariable("speed")) {
        std::cout << "'speed' is registered.\n";
    } else {
        std::cout << "'speed' is not registered.\n";
    }
    // Output: 'speed' is registered.
    return 0;
}
```

---

### Example 2: Guarded insertion to avoid duplicates

```cpp
#include <iostream>
#include "VariableManager.hpp"

void ensureTimeout(VariableManager& vm) {
    const std::string key = "timeout";

    if (!vm.hasVariable(key)) {
        vm.addVariable(key, 3000);
        std::cout << "Inserted default 'timeout' = 3000\n";
    } else {
        std::cout << "'timeout' already set, skipping insertion\n";
    }
}

int main() {
    VariableManager vm;
    ensureTimeout(vm);
    ensureTimeout(vm);
    // Output:
    //   Inserted default 'timeout' = 3000
    //   'timeout' already set, skipping insertion
    return 0;
}
```

---

### Example 3: Conditional logic based on existence

```cpp
#include <iostream>
#include "VariableManager.hpp"

void adjustSettings(VariableManager const& vm) {
    if (vm.hasVariable("mode")) {
        std::cout << "Operating in custom mode.\n";
    } else {
        std::cout << "Operating in default mode.\n";
    }
}

int main() {
    VariableManager vm;
    adjustSettings(vm);           // default mode
    vm.addVariable("mode", "pro");
    adjustSettings(vm);           // custom mode
    return 0;
}
```

---

## Notes

- **C++ Standard Requirement**  
  The implementation uses `std::unordered_map::contains`, which is available starting from **C++20**.
  
- **Time Complexity**  
  - **Average case**: O(1) constant time lookup.  
  - **Worst case**: O(n) if many hash collisions occur (rare with a good hash function).
  
- **Thread Safety**  
  - The method is declared `const` and does not modify internal state, making it safe for concurrent reads.  
  - If other threads may be inserting or erasing variables, external synchronization is required.

- **Underlying Container**  
  Typically, `m_variables` is an instance of:
  ```cpp
  std::unordered_map<std::string, ValueType> m_variables;
  ```
  where `ValueType` is the type stored per variable (e.g., `int`, `double`, `std::string`, a custom variant, etc.).

---

*Document generated by an expert software engineer.*

# onary(playerStats, fm

# `playerStatsWithCCDict(variables)`

## Overview
`playerStatsWithCCDict` populates a provided `rift::Object` with player statistics sourced from the global `GameStatsManager`. It extracts a broad set of predefined stats, including individual stat entries, collectibles counts, shard progress, and path completions. This function centralizes stats ingestion into a form that UI components or other logic can read.

## Parameters

| Name       | Type             | Description |
|------------|------------------|-------------|
| `variables` | `rift::Object&` | A runtime object that serves as a container for stats data. Expected to contain `stats` and `paths` sub-objects. The function writes multiple stat entries into this object.

## Returns
`void`  
This function does not return a value; it mutates the supplied `variables` object in place.

## Exceptions / Errors
- Assumes that `variables["stats"]` and `variables["paths"]` exist and are valid objects. If they are missing or not objects, behavior is undefined (potential crash or runtime error).
- Uses `const_cast` to bypass constness when inserting additional keys. If the underlying API changes, this may become unsafe; monitor warnings around this section.

## Examples

### Example 1: Preparing UI data before rendering
```cpp
rift::Object screenData;
screenData["stats"] = rift::Object();
screenData["paths"] = rift::Object();

playerStatsWithCCDict(screenData);

// `screenData` now contains populated stats for UI binding,
// e.g., screenData["stats"]["keys"], screenData["paths"]["Path1"], etc.
```

### Example 2: Logging consolidated stats for debugging
```cpp
rift::Object debugContext;
debugContext["stats"] = rift::Object();
debugContext["paths"] = rift::Object();

playerStatsWithCCDict(debugContext);

// Iterate and log the stats for debugging purposes
for (auto& key : STAT_NAMES_1) {
    log(debugContext["stats"][key]);
}
```

## Notes
- The function relies on `STAT_NAMES_1`, `PATH_NAMES`, and `FIRST_PATH` constants to know which stats to pull and how to label them.
- Stats 21 (keys) and 22 (total orbs) are treated specially: they are promoted to the root of the `stats` object (via `stats2`) rather than included in the shard list.
- The shard loop skips stats 21 and 22 while mapping shard entries to `PATH_NAMES`, adjusting the index when stats fall beyond the skipped values.
- Modifying `stats2` requires a cast because the current `rift::Object` API lacks a direct way to insert new key-value pairs on a const reference. This is flagged in the source (`FIXME` comment) as something to refactor once the API supports it.
- All stats retrievals use `getStatFromDictionary`, which is expected to return a value compatible with assignment into `rift::Object`.

# red <= 0) {

```markdown
# `getLevelRatingString`

---

## Overview
`getLevelRatingString` is a static helper function that inspects a `GJGameLevel` instance and returns a human‑readable rating string based on the level’s:
- **Epic status** (`m_isEpic`)
- **Featured status** (`m_featured`)
- **Star count** (`m_stars`)

This utility centralizes the logic for mapping internal level flags to one of the following rating strings:
```
"Unknown", "Unrated", "Rated", "Featured", "Epic", "Legendary", "Mythic"
```

---

## Function Signature
```cpp
static std::string_view getLevelRatingString(GJGameLevel* level);
```

---

## Parameters

| Name    | Type               | Description                                                                                     |
|---------|--------------------|-------------------------------------------------------------------------------------------------|
| `level` | `GJGameLevel*`     | Pointer to the game level object. Contains fields for featured/epic status and star count.      |

- Passing a `nullptr` is allowed and will be handled gracefully.

---

## Return Value

| Type                   | Description                                                                                                                                     |
|------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| `std::string_view`     | A string view over one of the static literals: `"Unknown"`, `"Unrated"`, `"Rated"`, `"Featured"`, `"Epic"`, `"Legendary"`, or `"Mythic"`.         |

The returned `string_view` refers to string literals that live for the entire program duration, so there are no dangling-reference issues.

---

## Behavior & Rating Rules

| Condition                                                                                  | Returned String |
|--------------------------------------------------------------------------------------------|-----------------|
| `level == nullptr`                                                                         | `"Unknown"`     |
| `m_isEpic` == `1`                                                                           | `"Epic"`        |
| `m_isEpic` == `2`                                                                           | `"Legendary"`   |
| `m_isEpic` == `3`                                                                           | `"Mythic"`      |
| _Otherwise_ (default branch, i.e. `m_isEpic` ≤ 0):                                         | See below       |

### Default Branch (Non‑Epic Levels)
| Condition                                           | Returned String |
|-----------------------------------------------------|-----------------|
| `m_stars.value() == 0` **AND** `m_featured <= 0`     | `"Unrated"`     |
| _Else if_ `m_featured <= 0`                         | `"Rated"`       |
| _Else_ (`m_featured > 0`)                           | `"Featured"`    |

---

## Exceptions / Errors

This function does **not** throw any exceptions:
- It performs simple pointer checks and integer comparisons.
- It returns static string literals via `std::string_view`, so no dynamic allocation or error conditions are involved.

---

## Examples

### 1. Null / Unknown Level
```cpp
// Passing nullptr yields "Unknown".
std::string_view status = getLevelRatingString(nullptr);
std::cout << status; // Output: Unknown
```

### 2. Unrated vs. Rated vs. Featured
```cpp
GJGameLevel level1;
level1.m_isEpic   = 0;
level1.m_featured = 0;
level1.m_stars    = std::optional<int>{0}; 
// No stars, not featured → Unrated
assert(getLevelRatingString(&level1) == "Unrated");

GJGameLevel level2;
level2.m_isEpic   = 0;
level2.m_featured = 0;
level2.m_stars    = std::optional<int>{3};
// Has stars, not featured → Rated
assert(getLevelRatingString(&level2) == "Rated");

GJGameLevel level3;
level3.m_isEpic   = 0;
level3.m_featured = 5;
level3.m_stars    = std::optional<int>{1};
// Featured takes precedence over Rated → Featured
assert(getLevelRatingString(&level3) == "Featured");
```

### 3. Epic / Legendary / Mythic Levels
```cpp
GJGameLevel epicLevel;
epicLevel.m_isEpic   = 1;
epicLevel.m_featured = 0;  // Ignored for epic tiers
epicLevel.m_stars    = std::optional<int>{10};
assert(getLevelRatingString(&epicLevel) == "Epic");

GJGameLevel legendLevel;
legendLevel.m_isEpic   = 2;
legendLevel.m_featured = 999;
legendLevel.m_stars    = std::optional<int>{0};
assert(getLevelRatingString(&legendLevel) == "Legendary");

GJGameLevel mythicLevel;
mythicLevel.m_isEpic   = 3;
mythicLevel.m_featured = -1;
mythicLevel.m_stars    = std::optional<int>{42};
assert(getLevelRatingString(&mythicLevel) == "Mythic");
```

---

## Notes
- **`static` scope**: Because the function is declared `static`, it can be called without an instance of its enclosing class or namespace.
- **`std::string_view`**: Returns views into static string literals—no heap allocation, zero‑cost abstraction.
- **Priority order**:
  1. Null check → `"Unknown"`
  2. Epic tiers (`1..3`) → `"Epic"`, `"Legendary"`, `"Mythic"`
  3. Default branch → `"Unrated"`, `"Rated"`, or `"Featured"`
- **Extensibility**: If new epic tiers or featured criteria are added in the future, simply extend the `switch` or `if/else` blocks accordingly.
- **Thread‐safety**: Purely functional, no mutable shared state—safe to call concurrently.

---

*End of `getLevelRatingString` documentation.*
```

# se64URLDecode(str)

```markdown
# `se64URLDecode(str)`

## Overview
`se64URLDecode` is a helper function that decodes a Base64 URL‑encoded string into its original binary form, caching the most recent input/output pair. This avoids redundant decoding work when the function is called repeatedly with the same string. Internally, it delegates to `cocos2d::ZipUtils::base64URLDecode` for the actual decoding logic.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `str` | `const std::string&` | The Base64 URL‑encoded input string to decode. |

## Returns
`const std::string&` – A reference to the decoded string. This is either the cached result (if `str` matches the previously decoded input) or the newly decoded data. The reference remains valid until the next call to `se64URLDecode`.

## Exceptions / Errors
- No exceptions are thrown explicitly. Any exceptions that might originate from `cocos2d::ZipUtils::base64URLDecode` (such as malformed data handling) would propagate through.
- The function uses static variables for caching and is not thread-safe. Concurrent calls from multiple threads can lead to data races or corrupted cached state unless external synchronization is applied.

## Examples
### Example 1: Decoding a simple Base64 URL string
```cpp
#include <string>

// Assume se64URLDecode is available in the current scope.
std::string encoded = "SGVsbG8tV29ybGQ_"; // "Hello-World?" in Base64 URL form
const std::string& decoded = se64URLDecode(encoded);
std::cout << "Decoded value: " << decoded << std::endl;
```

### Example 2: Repeated calls benefit from caching
```cpp
std::string token = "VGhpcy1pcy1hLXRlc3Q_";
const std::string& firstCall = se64URLDecode(token);  // Performs actual decoding
const std::string& secondCall = se64URLDecode(token); // Returns cached result without decoding again
```

## Notes
- Caching uses two static `std::string` instances (`s_lastStr` and `s_lastDecoded`). The cache stores only the most recently decoded string and is updated on every call.
- When the input string is empty, the function returns an empty string without calling the underlying decoding utility.
- Because the return value is a reference to internal storage, callers should not store this reference beyond the next call to `se64URLDecode`.
- To ensure correct behavior in multithreaded contexts, wrap calls with appropriate synchronization primitives or avoid sharing this helper across threads.

# stem_clock

```markdown
# `formatTime`

Convert a duration in milliseconds to a human‑readable time string. If the input is zero, returns `"N/A"`. Otherwise, it converts milliseconds to seconds and delegates formatting to `utils::formatTime`.

---

## Overview

`formatTime` is a utility function that takes an integer number of milliseconds and returns a formatted string representation of that duration. It handles the special case of zero by returning `"N/A"`. For non‑zero inputs, it converts the value to seconds (as a `double`) and calls `utils::formatTime(double seconds)` to produce the final string.

---

## Function Signature

```cpp
static std::string formatTime(int millis);
```

---

## Parameters

| Name     | Type  | Description                                      |
|----------|-------|--------------------------------------------------|
| `millis` | `int` | Duration in milliseconds to be formatted.        |

---

## Returns

`std::string`  
- `"N/A"` if `millis == 0`.  
- Otherwise, the string returned by `utils::formatTime(seconds)`, where `seconds = millis / 1000.0`.

---

## Exceptions / Error Handling

- This function itself does **not** explicitly throw any exceptions.
- Any exceptions (e.g., `std::invalid_argument`, `std::out_of_range`) thrown by `utils::formatTime(double)` will propagate up to the caller.
- If your application must guard against invalid or extreme inputs, validate them **before** calling `formatTime`.

---

## Examples

```cpp
#include <iostream>
// Assume utils::formatTime(1.5) returns "00:01.500"

int main() {
    // Example 1: Zero duration
    std::cout << formatTime(0) << std::endl;
    // Output: N/A

    // Example 2: 1500 ms -> 1.5 s
    std::cout << formatTime(1500) << std::endl;
    // Output: 00:01.500

    // Example 3: Large duration
    std::cout << formatTime(3 * 3600 * 1000 + 45296) << std::endl;
    // Output: 03:00:45.296  (assuming HH:MM:SS.mmm formatting)
    
    return 0;
}
```

---

## Notes

- **Precision**: The conversion uses floating‑point division (`millis / 1000.0`) to preserve sub‑second precision.
- **Delegation**: Actual formatting logic (e.g., padding, separators, unit labels) lives in `utils::formatTime(double)`. Ensure that function meets your formatting requirements.
- **Thread Safety**: This function is `static` and stateless. It is thread‑safe as long as `utils::formatTime(double)` is thread‑safe.
- **Negative Values**: Negative durations are passed through to `utils::formatTime(double)` unmodified; handle or validate negative inputs beforehand if undesired.
- **Performance**: The overhead is minimal (one floating‑point division and one function call). Suitable for real‑time logging or UI updates.
```

# ta;

# `accumulateFPS`

A utility function to compute a smoothed (averaged) frames‑per‑second (FPS) value by accumulating instantaneous FPS measurements over a short, fixed time window (0.1 s). Calling this function once per frame yields a stable FPS reading that updates approximately every 0.1 seconds rather than fluctuating on every frame.

---

## Overview

```cpp
static double accumulateFPS(double fps);
```

- **Smoothing interval:** Internally accumulates frame times until the total exceeds 0.1 seconds, then computes an averaged FPS over that interval.
- **Purpose:** Provides a rolling average of FPS, useful for on‑screen diagnostics or logging without the jitter of per-frame FPS readings.
- **Lifetime:** Uses static internal state (`s_currentFps`, `s_fpsAccumDelta`, `s_frames`) to maintain accumulation across calls, so it must be called each frame in sequence.

---

## Parameters

| Name | Type   | Description                                                                 |
|------|--------|-----------------------------------------------------------------------------|
| `fps`| `double` | The instantaneous FPS for the current frame. This is typically computed as `1.0 / deltaTime`, where `deltaTime` is the duration (in seconds) of the last frame. |

---

## Return Value

| Type     | Description                                                                                           |
|----------|-------------------------------------------------------------------------------------------------------|
| `double` | The current smoothed FPS value. This value is updated only when the accumulated time exceeds 0.1 s; otherwise, the last computed smoothed FPS is returned. |

---

## Exceptions / Errors

- **Division by zero / invalid input:**  
  - If `fps` is zero or negative, the expression `1.0 / fps` is undefined or yields invalid results (±∞ or NaN).  
  - **Responsibility:** Caller must ensure `fps > 0`.
- **Thread safety:**  
  - The function uses internal `static` variables and is _not_ thread‑safe. Concurrent calls from multiple threads may lead to data races. Use external synchronization if needed.

---

## Examples

### Example 1: Simple loop with constant FPS

```cpp
#include <iostream>
#include <thread>

// Prototype of the function under test.
static double accumulateFPS(double fps);

int main()
{
    // Simulate a game loop running at a constant 60 FPS.
    const double simulatedFPS = 60.0;
    for (int frame = 1; frame <= 300; ++frame) {
        // Normally you would measure deltaTime; here we just pass the constant.
        double smoothed = accumulateFPS(simulatedFPS);

        // Print the smoothed FPS every 30 frames
        if (frame % 30 == 0) {
            std::cout << "Frame " << frame
                      << " | Smoothed FPS: " << smoothed << std::endl;
        }

        // Simulate frame work
        std::this_thread::sleep_for(std::chrono::milliseconds(16));
    }
    return 0;
}
```

### Example 2: Variable frame time measurements

```cpp
#include <iostream>
#include <vector>

// Assume accumulateFPS is defined elsewhere
static double accumulateFPS(double fps);

int main()
{
    // Simulated per-frame FPS measurements (could come from timing code).
    std::vector<double> frameRates = { 55.0, 57.5, 62.0, 58.0, 60.0,
                                       59.0, 61.0, 63.0, 57.0, 59.5,
                                       60.2, 58.8, 62.5, 61.1, 60.7 };

    std::cout << "Instant FPS | Smoothed FPS\n";
    std::cout << "---------------------------\n";
    for (double fps : frameRates) {
        double smoothed = accumulateFPS(fps);
        std::cout << "   " << fps
                  << "    |    " << smoothed << "\n";
    }
    return 0;
}
```

---

## Notes

1. **Rolling window of 0.1 s**  
   Internally, `s_fpsAccumDelta` accumulates the reciprocal of the instantaneous FPS (`1.0 / fps`), which equates to accumulated frame time in seconds. Once this accumulation ≥ 0.1 s, the function computes:
   ```cpp
   s_currentFps = s_frames / s_fpsAccumDelta;
   ```
   Then it resets `s_fpsAccumDelta` and `s_frames` to begin a new window.

2. **Static state**  
   - `s_currentFps`: Last computed smoothed FPS.  
   - `s_fpsAccumDelta`: Accumulated time since the last update.  
   - `s_frames`: Number of frames counted in the current window.

3. **Update frequency**  
   - The smoothed FPS value only changes when the accumulated frame time crosses 0.1 s.  
   - Between updates, the function returns the previously computed `s_currentFps`.

4. **Precision considerations**  
   - The function returns a `double` but internally uses `float` for accumulators to reduce memory footprint.  
   - On platforms where higher precision is required, consider changing static accumulators to `double`.

5. **Use in real‑time applications**  
   - Call `accumulateFPS(...)` once per rendered frame.  
   - Do _not_ reset or reinstantiate static variables externally; they are managed internally to preserve the rolling window.

---

*End of documentation for `accumulateFPS`.*

# tage);

```markdown
# `destroyPlayer`

## Overview
`destroyPlayer` handles the cleanup and bookkeeping logic when a player character is destroyed within the current play layer. It extends the base `PlayLayer::destroyPlayer` implementation by capturing the player's progress percentage via `utils::getActualProgress`, and logging that progress to a variable named `"lastDeath"`. If the destruction was not triggered by the anticheat spike object, it also persists the run’s state by calling `saveBestRun()`.

## Parameters

| Name      | Type             | Description |
|-----------|------------------|-------------|
| `player`   | `PlayerObject*`  | Pointer to the player instance that is being destroyed. Ensures any per-player cleanup or state reporting can access the terminated player. |
| `object`   | `GameObject*`    | Pointer to the object that triggered the destruction (likely a spike, hazard, or other obstacle). Used to determine if the death should affect run statistics or be ignored for anticheat scenarios. |

## Returns
This method returns `void`.

## Exceptions/Errors
- This method does not explicitly throw exceptions.
- Depends on `utils::getActualProgress`, `VariableManager::setVariable`, and `saveBestRun` not throwing; any exceptions from these dependencies will propagate to the caller.

## Examples

### Example 1: Standard death progression tracking
```cpp
auto player = level->getPlayer();
GameObject* spike = level->getFirstSpike();
layer->destroyPlayer(player, spike);
// Upon returning, "lastDeath" has been updated and the run is potentially saved.
```

### Example 2: Anticheat spike death ignored for saving
```cpp
auto player = gameLayer->getPlayer();
GameObject* anticheat = gameLayer->getAnticheatSpike();
layer->destroyPlayer(player, anticheat);
// "lastDeath" is still updated, but `saveBestRun()` is not invoked to prevent cheating logs.
```

## Notes
- The method first captures the current level progress via `utils::getActualProgress(this)` before delegating to the base class to ensure the player’s final state is recorded even as the object is destroyed.
- `VariableManager::get().setVariable("lastDeath", percentage)` stores the progress percentage for later use (e.g., for displaying the percentage on the death screen).
- The call to `saveBestRun()` only occurs when the death wasn’t caused by `m_anticheatSpike`; this prevents calibration or tooling interactions from affecting persistent run data.
- Developers overriding this method should respect the call order: gather data and call the base implementation to maintain framework behavior.

# teObjects

```markdown
# teObjects::addObject

```cpp
void teObjects::addObject(GameObject* obj) {
    PlayLayer::addObject(obj);
    auto id = obj->m_objectID;

    if (id == 142 || id == 1329)
        s_coins.push_back(static_cast<EffectGameObject*>(obj));
}
```

---

## Overview

`teObjects::addObject` is an override of the `PlayLayer::addObject` method that registers a new `GameObject` into the playing field. In addition to the base-layer behavior, it inspects the object’s ID and, if it matches one of the “coin” effect types (ID 142 or 1329), stores a pointer to it in a static collection (`s_coins`) for later processing (e.g., rendering coin effects or collecting rewards).

---

## Method Signature

```cpp
void teObjects::addObject(GameObject* obj);
```

---

## Parameters

| Name | Type             | Description                                                                                          |
|:----:|:-----------------|:-----------------------------------------------------------------------------------------------------|
| obj  | `GameObject*`    | A pointer to the newly created game object that should be added to the layer. Must not be a null pointer. |

---

## Returns

**Type:** `void`  
No value is returned. The side effects are:
- The object is handed off to the base implementation (`PlayLayer::addObject`).
- Possibly stored in the static `s_coins` list if its ID matches a coin effect.

---

## Exceptions / Errors

- **Null Pointer Dereference**  
  If `obj` is `nullptr`, dereferencing `obj->m_objectID` will trigger undefined behavior (likely a crash). It is the caller’s responsibility to ensure that `obj` is a valid pointer.
- **Invalid Cast**  
  If `obj->m_objectID` is 142 or 1329 but `obj` is **not** actually an `EffectGameObject`, the `static_cast<EffectGameObject*>` is unsafe and may lead to undefined behavior. Ensure that only valid coin‑effect objects bear those IDs.

---

## Static Data Members

```cpp
static std::vector<EffectGameObject*> s_coins;
```

- **Purpose**: Collects pointers to all coin‑effect objects added during gameplay.
- **Scope**: Shared across all instances of `teObjects`.

---

## Examples

### Example 1: Adding a Normal Enemy

```cpp
// Create a new enemy with ID = 45 (not a coin effect)
auto enemy = new EnemyGameObject(/* parameters */);
enemy->m_objectID = 45;

// Add to play layer via teObjects
teObjects layer;
layer.addObject(enemy);

// Result: 
// 1) PlayLayer::addObject registers the enemy.
// 2) The enemy ID is not 142 or 1329, so it's NOT added to s_coins.
```

### Example 2: Adding a Coin Effect

```cpp
// Create a coin effect object
auto coinEffect = new EffectGameObject(/* parameters */);
coinEffect->m_objectID = 142;

// Add to play layer via teObjects
teObjects layer;
layer.addObject(coinEffect);

// Result:
// 1) PlayLayer::addObject registers the effect.
// 2) The ID matches 142, so coinEffect is appended to s_coins.
//    Later you can iterate over s_coins to render or collect all coin effects.
```

---

## Notes

- **Ordering**  
  `PlayLayer::addObject(obj)` is invoked first to ensure the object is placed into the scene graph or collision system before any custom logic.
- **ID Values**  
  - **142**: Standard coin effect  
  - **1329**: Turbo/bonus coin effect  
  These IDs should be kept in sync with your game’s asset registry or enumeration for maintainability.
- **Thread Safety**  
  Since `s_coins` is a static vector, if your game uses multiple threads to spawn objects, protect accesses (push or iteration) with a mutex or use a thread‑safe container.
- **Memory Management**  
  The lifetime of `obj` must outlive any usage in `s_coins`. When removing objects, be sure to also remove them from `s_coins` to avoid dangling pointers.

---

*Document generated by the development team to aid future maintainers and integrators.*  
```

# ted")] = globed

```markdown
# `ted")] = globed::fetchGlobedData`

## Overview
`fetchGlobedData` populates a provided `rift::Object` with the latest state of the `globed` subsystem if the `dankmeme.globed2` mod is loaded. It ensures that the `globed` entry in the variables object contains a consistent snapshot of connectivity, performance, and player counts that other systems (such as UI bindings or logic scripts) can consume without directly calling the underlying subsystems.

## Parameters

| Name       | Type                 | Description |
|------------|----------------------|-------------|
| `variables` | `rift::Object&`       | A reference to the global variables container that will receive the `globed` data. The function expects `variables["globed"]` to resolve to an assignable object within which it stores the fetched properties. |

## Returns
This function returns `void`. It mutates the provided `variables` object as a side effect by inserting or updating the `globed` entry.

## Exceptions/Errors
- The function relies on `rift::Object` behaving like a dictionary/map. If `variables` is in an invalid state (e.g., key access throws), those exceptions will propagate from the underlying container.
- It assumes the `geode::Loader` and `globed::*` APIs are available. If the `dankmeme.globed2` mod is not loaded, the function writes only the `enabled` flag and no additional data.
- Any `unwrapOrDefault()` call could throw if `globed::net` or `globed::player` return unexpected errors. This depends on the internal implementation; typically, these calls provide a default and swallow errors, so no explicit exceptions should be thrown.

## Examples

### Example 1: Periodically updating UI variables
```cpp
rift::Object sharedVariables;
void refreshGlobedStatus() {
    ted")] = globed::fetchGlobedData(sharedVariables);
    // The UI layer can now bind to sharedVariables["globed"]["ping"], etc.
}
```

### Example 2: Preparing telemetry snapshot
```cpp
rift::Object telemetry;
telemetry["timestamp"] = std::time(nullptr);
ted")] = globed::fetchGlobedData(telemetry);

// Send telemetry["globed"]["playersOnline"] to analytics if enabled
```

## Notes
- The function sets the `enabled` property first, so downstream logic can determine whether subsequent properties (like ping or player counts) are valid.
- The `globed` data structure stores integers in `int64_t` form, which aligns with how `rift::Object` serializes numerical data safely.
- Additional fields (e.g., server or room metadata) are noted as potential future enhancements; they are not currently populated.
- This function is safe to call regardless of mod status; if the mod isn’t loaded, only the `enabled` flag is true/false and no additional network/player data is queried.
```

# y"

```markdown
# Documentation: `VariableManager::fetchPlayerData`

## Overview
`fetchPlayerData` synchronizes player-related runtime state into the `VariableManager` internal map. This method tracks positional coordinates, velocity, and gamemode-related metadata for either the primary player or player two. When the provided `PlayerObject` pointer is `nullptr`, it clears the tracked variables (and refreshes player metadata when applicable) to reflect that no player is currently active.

## Parameters
| Name        | Type          | Description |
|-------------|---------------|-------------|
| `player`    | `PlayerObject*` | Pointer to the player whose data should be fetched. If `nullptr`, the function resets stored player variables and (for the primary player) refreshes gamemode metadata. |
| `isPlayer2` | `bool`         | Flag indicating whether the data belongs to player two (`true`) or player one (`false`). Determines which set of keys (`playerX` vs `player2X`, etc.) are updated. |

## Returns
`void`  
This function does not return a value. Its effect is limited to side effects on the `VariableManager` internal map (`m_variables`).

## Exceptions / Errors
- This function does not throw exceptions on its own. It assumes that any called helper utilities (such as `utils::getGameMode`, `utils::gameModeName`, and `utils::getPlayerIcon`) handle their own errors or are safe to call in the current context.
- If `PlayerObject* player` is invalid (dangling pointer), behavior is undefined, as no validation beyond the null check is performed.

## Examples

### Example 1: Updating primary player state during gameplay
```cpp
PlayerObject* mainPlayer = level.getPrimaryPlayer();
variableManager.fetchPlayerData(mainPlayer, false);
```
Updates `playerX`, `playerY`, `playerXVelocity`, and `playerYVelocity` along with the gamemode name and player icon based on the current `PlayerObject`.

### Example 2: Resetting player two data when they exit the stage
```cpp
variableManager.fetchPlayerData(nullptr, true);
```
Clears any stored values for `player2X`, `player2Y`, `player2XVelocity`, and `player2YVelocity`, ensuring the second-player state is reset.

### Example 3: Player one becomes unavailable (e.g., game over)
```cpp
variableManager.fetchPlayerData(nullptr, false);
```
Resets all player variables and refreshes general player metadata (gamemode name and icon) to the default based on the current gamemode.

## Notes
- The method relies on `m_variables`, an associative container (e.g., `std::map` or `std::unordered_map`), to store string-keyed values representing runtime state. These values are likely queried elsewhere (e.g., in scripting, UI binding, or ECS systems).
- When `player` is `nullptr`, the method resets all eight tracking keys (`playerX`, `playerY`, `player2X`, `player2Y`, `playerXVelocity`, `playerYVelocity`, `player2XVelocity`, `player2YVelocity`), even if only player one or two is relevant. This ensures residual values are not used accidentally.
- Gamemode- and icon-related values (`gamemode`, `playerIcon`) are only refreshed when the primary player (not `player2`) is processed to avoid redundant updates.
- Player velocity is derived differently depending on whether the player is in a platformer mode (`m_isPlatformer`). Platformer X velocity is used when available; otherwise, the standard speed is used. The Y velocity is taken directly from `m_yVelocity`.
- This function must be invoked on the main game thread if `PlayerObject` and `utils` helpers are not thread-safe.