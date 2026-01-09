# $modify

# `$modify` Hook for Zero‑Percent Practice in PlayLayer

A C++ hook class that integrates with the GD C++ plugin framework to automatically disable practice mode when a level started from 0 % progress is completed. By tracking whether the player began the run at zero percent (`fromZero`), this hook prevents “zeropercent practice” runs from remaining in practice mode once the level is beaten.

---

## Table of Contents

1. [Overview](#overview)  
2. [Inheritance & Registration](#inheritance--registration)  
3. [Fields](#fields)  
4. [Methods](#methods)  
   - [`void resetLevel()`](#void-resetlevel)  
   - [`void levelComplete()`](#void-levelcomplete)  
5. [Parameters](#parameters)  
6. [Returns](#returns)  
7. [Exceptions/Errors](#exceptionserrors)  
8. [Examples](#examples)  
9. [Notes](#notes)  

---

## Overview

The `$modify` class hooks into the `PlayLayer` lifecycle to detect runs that start from zero progress in practice mode. If a run is detected as “zero‐percent” (i.e., the level’s progress was 0 % at start), then upon level completion this hook automatically turns off practice mode. This ensures that such runs count as legitimate completions and are not left in practice mode.

---

## Inheritance & Registration

```cpp
class $modify : public ZeroPercentPracticePLHook, public PlayLayer {
    ADD_HOOKS_DELEGATE("level.zeropercentpractice")
    …
};
```

- **Base Hooks Class**: `ZeroPercentPracticePLHook` (provides common hook machinery for zero-percent practice).  
- **Target Class**: `PlayLayer` (the game layer responsible for running and completing levels).  
- **Registration Macro**: `ADD_HOOKS_DELEGATE("level.zeropercentpractice")`  
  - Registers this hook under the identifier `"level.zeropercentpractice"` so the plugin framework invokes it at runtime.

---

## Fields

| Name       | Type | Default | Description                                                        |
|:----------:|:----:|:-------:|:-------------------------------------------------------------------|
| `fromZero` | `bool` | `true`  | Set to `true` if the current run started with 0 % progress; otherwise `false`. |

Defined inside a nested `Fields` struct to maintain per-instance state:

```cpp
struct Fields {
    bool fromZero = true;
};
```

---

## Methods

### `void resetLevel()`

```cpp
void resetLevel();
```

**Description:**  
Overrides `PlayLayer::resetLevel`. Sets the `fromZero` flag based on whether the level’s current progress is zero, then delegates to the original `resetLevel()` implementation.

---

### `void levelComplete()`

```cpp
void levelComplete();
```

**Description:**  
Overrides `PlayLayer::levelComplete`. If the run started from zero percent _and_ the layer is currently in practice mode (`m_isPracticeMode`), toggles off practice mode (`m_isPracticeMode = false`). Finally, calls the base `levelComplete()` to finish processing.

---

## Parameters

Both `resetLevel()` and `levelComplete()` override base methods and accept no parameters:

| Method            | Parameters | Description               |
|:------------------|:----------:|:--------------------------|
| `resetLevel()`    | None       | Resets per-run tracking.  |
| `levelComplete()` | None       | Completes the level logic.|

---

## Returns

| Method            | Return Type | Description                                   |
|:------------------|:-----------:|:----------------------------------------------|
| `resetLevel()`    | `void`      | No return value; side-effects internal state. |
| `levelComplete()` | `void`      | No return value; side-effects practice mode.  |

---

## Exceptions/Errors

This hook does not explicitly throw exceptions. All error handling delegates to the underlying `PlayLayer` and plugin framework. Typical engine/runtime errors (e.g., invalid pointers, out-of-memory) are not handled here and will bubble up as usual.

---

## Examples

### Example 1: Including the Hook in Your Plugin

```cpp
// In your plugin's source file
#include "ZeroPercentPracticePLHook.hpp"
#include "PlayLayer.hpp"

// Define and register the hook
class $modify : public ZeroPercentPracticePLHook, public PlayLayer {
    ADD_HOOKS_DELEGATE("level.zeropercentpractice")

    struct Fields {
        bool fromZero = true;
    };

    void resetLevel() override {
        m_fields->fromZero = (m_gameState.m_currentProgress == 0);
        PlayLayer::resetLevel();
    }

    void levelComplete() override {
        if (m_fields->fromZero && m_isPracticeMode) {
            m_isPracticeMode = false;
        }
        PlayLayer::levelComplete();
    }
};
```

Compile your plugin as usual. Upon loading, any level begun at 0 % progress in practice mode will exit practice mode once the level is completed.

---

### Example 2: Behavior Verification in Practice Mode

```cpp
// Pseudocode for a test scenario:

// 1. Start level in practice mode with 0% progress.
gameLayer.enterPracticeMode();
gameLayer.setProgress(0);
gameLayer.resetLevel();          // fromZero = true

// 2. Complete the level.
gameLayer.levelComplete();       // fromZero && m_isPracticeMode => m_isPracticeMode = false

assert(!gameLayer.isPracticeMode());
// The level complete flow now proceeds in normal (non-practice) mode.
```

---

## Notes

- **Per-Run State**: The `fromZero` flag is stored in a nested `Fields` struct (`m_fields->fromZero`), ensuring that multiple instances or parallel hooks do not interfere.
- **Hook Ordering**: Ensure this hook is registered **before** any other hooks that might override `resetLevel()` or `levelComplete()`, so your logic executes at the correct time.
- **Compatibility**: Depends on the `ZeroPercentPracticePLHook` base class. Confirm your plugin framework provides this hook scaffolding.
- **Performance**: The overhead is minimal—two boolean checks and one assignment per level start/complete.
- **Edge Cases**:  
  - If the player resumes at > 0% progress, practice mode remains unchanged.  
  - If `resetLevel()` is called mid-run (e.g., replay events), `fromZero` is recalculated strictly from `m_currentProgress`.
- **Macro Details**:  
  - `ADD_HOOKS_DELEGATE("level.zeropercentpractice")` is a convenience macro that binds your class to the hook ID. Changing the string will register under a different hook name.

---

*End of `$modify` Hook Documentation*

# getId

# `getId` Method Reference

```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Overview

The `getId` method provides a unique, human-readable identifier for the `"0% Practice Completion"` state. It overrides a pure virtual interface in the base class and returns a pointer to a static, null‑terminated string literal. The `[[nodiscard]]` attribute signals to the compiler (and to the developer) that the return value should not be ignored.

---

## Parameters

This method does not accept any parameters.

| Name | Type | Description               |
|:----:|:----:|:-------------------------:|
| —    | —    | No parameters are needed. |

---

## Returns

| Type         | Description                                                                                       |
|:------------:|:-------------------------------------------------------------------------------------------------|
| `const char*`| Pointer to a statically allocated, null‑terminated C‑string: `"0% Practice Completion"`.          |

- **Static storage duration**: Caller must not attempt to modify or free the returned string.
- **`[[nodiscard]]`**: Encourages the caller to handle/use the returned identifier.

---

## Exceptions / Errors

This function is non‑throwing and does not report errors. It will always return the same constant string.

---

## Examples

### Example 1: Simple Printing

```cpp
#include <iostream>

// Example derived class
class PracticeStateBase {
public:
    virtual ~PracticeStateBase() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

class MyPracticeState : public PracticeStateBase {
public:
    [[nodiscard]] const char* getId() const override {
        return "0% Practice Completion";
    }
};

int main() {
    MyPracticeState state;
    std::cout << "Current State ID: " << state.getId() << std::endl;
    return 0;
}
```

**Output:**
```
Current State ID: 0% Practice Completion
```

---

### Example 2: Registering and Looking Up States in a Map

```cpp
#include <iostream>
#include <map>
#include <string>

// Base interface for practice states
class PracticeStateBase {
public:
    virtual ~PracticeStateBase() = default;
    [[nodiscard]] virtual const char* getId() const = 0;
};

class MyPracticeState : public PracticeStateBase {
public:
    [[nodiscard]] const char* getId() const override {
        return "0% Practice Completion";
    }
};

int main() {
    MyPracticeState state;
    std::map<std::string, PracticeStateBase*> registry;

    // Register the state by its ID
    registry[state.getId()] = &state;

    // Later, retrieve it by the same ID
    const char* lookupId = "0% Practice Completion";
    auto it = registry.find(lookupId);
    if (it != registry.end()) {
        std::cout << "Found state: " << it->second->getId() << std::endl;
    } else {
        std::cout << "State not found for ID: " << lookupId << std::endl;
    }

    return 0;
}
```

**Possible Output:**
```
Found state: 0% Practice Completion
```

---

## Notes

- **Static String Literal**  
  The returned C‑string lives in static storage. No allocation or deallocation is performed at runtime.

- **Thread Safety**  
  Immutable, stateless implementation makes this method inherently safe to call from multiple threads concurrently.

- **`[[nodiscard]]` Attribute**  
  If the caller ignores the return value, the compiler will issue a warning, emphasizing that the identifier is significant.

- **Override Guarantee**  
  Using `override` ensures this signature matches the base class’s virtual function. Mismatches are detected at compile time.

- **Immutability**  
  Attempting to modify the returned string (e.g., via `const_cast`) results in undefined behavior.

- **Integration**  
  This identifier is ideal for logging, state‑machine transitions, plugin/registry keying, or UI display where a stable, human‑readable label is required.

---

*End of `getId` documentation.*

# init

# `init()`
```cpp
void init() override {
    auto tab = gui::MenuTab::find("tab.level");
    tab->addToggle("level.zeropercentpractice")
       ->handleKeybinds()
       ->setDescription();
}
```

---

## Overview

The `init()` method overrides a base GUI‐initialization hook to inject a **Zero Percent Practice** toggle into the **Level** menu tab. Specifically, it:

1. Retrieves the menu tab identified by `"tab.level"`.  
2. Adds a toggle control with the ID `"level.zeropercentpractice"`.  
3. Enables keybind handling for the toggle.  
4. Assigns a tooltip/description to the toggle (by default, pulled from the localization system if no argument is provided).

This setup is typically executed once during your GUI/plugin initialization phase to expose “Zero Percent Practice” functionality to end users.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | (none)      |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Error Conditions

| Condition                                            | Behavior                                                         |
|:-----------------------------------------------------|:-----------------------------------------------------------------|
| `gui::MenuTab::find("tab.level")` cannot locate tab  | Depending on the engine’s implementation, you may get a `nullptr` or a thrown exception (e.g. `std::runtime_error` or a custom `MenuTabNotFoundException`). Dereferencing a null pointer will lead to undefined behavior or a crash. |
| Failure to register a toggle with the given ID       | Some engines will assert or log an error if `"level.zeropercentpractice"` is already registered. |

> **Tip:** Always verify that `MenuTab::find` succeeded (not null) before adding controls in production code.

---

## Examples

### Example 1: Basic Toggle Initialization

```cpp
class LevelMenuPlugin : public IGuiPlugin {
public:
    void init() override {
        // Locate the "Level" menu tab
        auto levelTab = gui::MenuTab::find("tab.level");
        if (!levelTab) {
            throw std::runtime_error("Failed to find 'tab.level' menu tab");
        }

        // Add the Zero Percent Practice toggle, enable keybinds, and set a default description
        levelTab
            ->addToggle("level.zeropercentpractice")
            ->handleKeybinds()
            ->setDescription();  // pulls from localization files
    }
};
```

### Example 2: Custom Description and Chained Calls

```cpp
void init() override {
    auto levelTab = gui::MenuTab::find("tab.level");
    if (!levelTab) {
        // Fallback logging instead of throwing in this context
        LOG_ERROR("Level tab not found; skipping Zero Percent Practice toggle");
        return;
    }

    // Create the toggle control
    auto practiceToggle = levelTab->addToggle("level.zeropercentpractice");

    // Configure keybind support
    practiceToggle->handleKeybinds();

    // Provide a manual description override (e.g. localized string)
    std::string desc = Localization::get("desc.zeropercentpractice", "Start level at 0% progress.");
    practiceToggle->setDescription(desc);
}
```

---

## Notes

- **Caching**: If your plugin frequently manipulates the same tab, consider caching the `MenuTab*` instead of calling `find()` each time.
- **Localization**: Calling `setDescription()` without parameters typically triggers a lookup in your localization system (using the toggle’s ID).
- **Override Safety**: Ensure you call `init()` at the correct phase of your GUI lifecycle (commonly before the main loop or rendering begins).
- **Error Handling**: It’s best practice to guard against missing tabs or duplicate IDs to avoid crashes or silent failures.

---

*Document generated by an expert software engineer to ensure maintainable, clear, and robust integration of the Zero Percent Practice toggle into the Level menu UI.*

# levelComplete

```markdown
# `levelComplete`

## Overview
`levelComplete` is a member function that finalizes a level’s completion state in a gameplay layer. Before delegating to the base `PlayLayer::levelComplete()` functionality, it ensures that if the level was started “from zero” (i.e., a fresh restart) _and_ the game is currently in practice mode, practice mode is turned off. This hooks additional behavior into the standard level‑completion routine.

---

## Signature
```cpp
void levelComplete();
```

---

## Parameters
This function does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns
| Return Type | Description                 |
|-------------|-----------------------------|
| `void`      | No return value.            |

---

## Exceptions / Errors
This function does not throw C++ exceptions by design, but it does assume certain invariants:

1. **`m_fields` must be non-null**  
   Dereferencing `m_fields->fromZero` when `m_fields` is `nullptr` leads to undefined behavior (likely a crash).

2. **Base-class contract**  
   Any preconditions expected by `PlayLayer::levelComplete()` (such as valid internal state) must hold, since this function unconditionally delegates to the base implementation.

---

## Examples

### Example 1: Calling from a custom game layer
```cpp
class MyGameLayer : public PlayLayer {
public:
    void onUserFinishedLevel() {
        // Perform any pre‑cleanup or analytics...
        logLevelStats();

        // Finalize the level, disabling practice mode if appropriate.
        levelComplete();
        
        // Proceed to next scene or show score screen
        transitionToScoreScreen();
    }
};
```

### Example 2: Overriding in a specialized subclass
```cpp
class TutorialLayer : public PlayLayer {
public:
    TutorialLayer() {
        // Ensure tutorial always starts in practice mode
        m_fields->fromZero = true;
        m_isPracticeMode = true;
    }

    // Extend default behavior with custom tutorial flow
    void levelComplete() override {
        // Call base logic—including the practice‑mode toggle
        PlayLayer::levelComplete();

        // Show a “Congratulations” pop‑up specific to tutorial levels
        showTutorialCongratsPopup();
    }
};
```

---

## Notes
- **Practice Mode Toggle**  
  The condition `if (m_fields->fromZero && m_isPracticeMode)` ensures that practice mode is only disabled when the level began as a “from-zero” restart. Subsequent restarts or play‑throughs (where `fromZero == false`) will retain practice mode until explicitly turned off elsewhere.
  
- **Delegation to Base**  
  After handling the practice-mode logic, `PlayLayer::levelComplete()` is invoked to perform the standard end‑of‑level tasks (such as score calculation, UI transitions, saving progress, etc.).  
- **Null‑pointer Safety**  
  Guarantee that `m_fields` is properly initialized before calling this method. You may want to add an assertion or guard if there is any chance `m_fields` could be null.

- **Side Effects**  
  - Potentially changes `m_isPracticeMode` from `true` to `false`.  
  - Relies on base‑class side effects (animations, audio cues, level unlocking).

---

*End of documentation for `levelComplete`.*
```

# resetLevel

# `resetLevel`

Resets the current game level state, flagging whether this is a fresh start (from zero progress) before delegating to the base class implementation.

---

## Overview

The `resetLevel` method prepares the level for a new play session. It updates an internal flag indicating if the player’s progress is at the very beginning (i.e., progress equals zero) and then invokes the parent class’s `resetLevel` to perform the actual reset logic (clearing timers, repositioning game objects, etc.).

---

## Declaration

```cpp
void resetLevel();
```

---

## Parameters

This method takes **no parameters**.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type | Description                                  |
|:----:|:---------------------------------------------|
| void | Does not return a value. Resets internal state. |

---

## Exceptions / Errors

This function does **not** throw exceptions directly. However, the following considerations apply:

- **Pointer Validity**  
  - `m_fields` and `m_gameState` must be valid, initialized objects prior to calling this method.  
  - If either pointer/reference is null or in an invalid state, undefined behavior (e.g., segmentation fault) may occur.
- **Base-Class Behavior**  
  - Any exceptions or errors thrown by `PlayLayer::resetLevel()` will propagate to the caller.

---

## Examples

### Example 1: Fresh Level Start

```cpp
#include "GameLayer.h"

// Assume GameLayer derives from PlayLayer and holds m_fields, m_gameState
GameLayer myGame;

// Simulate starting the game for the first time:
myGame.getGameState().m_currentProgress = 0;

// Reset the level — internal flag `fromZero` becomes true,
// then calls PlayLayer::resetLevel().
myGame.resetLevel();
```

### Example 2: Mid-Game Retry

```cpp
#include "GameLayer.h"

GameLayer myGame;

// Simulate that the player has made some progress:
myGame.getGameState().m_currentProgress = 5;

// Attempting a level retry; `fromZero` becomes false
// since m_currentProgress != 0
myGame.resetLevel();
```

---

## Notes

- **Internal Flag (`fromZero`)**  
  - This boolean flag indicates whether the level is being started from scratch (`true`) or being retried mid-progress (`false`).
- **Delegation to `PlayLayer`**  
  - After updating `m_fields->fromZero`, the method calls `PlayLayer::resetLevel()`.  
  - All core reset logic—such as resetting timers, lives, scores, and repositioning sprites—is handled in the base class.
- **Usage Context**  
  - This function is typically part of a game engine’s play layer or level manager class.  
  - Ensure the containing object is fully initialized (including `m_fields` and `m_gameState`) before invoking this method.
- **Extensibility**  
  - Subclasses overriding `resetLevel` should call the base implementation to maintain consistent reset behavior.

---

*End of Documentation*