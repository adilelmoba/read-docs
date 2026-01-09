# $on_mod

# `$on_mod(Loaded)`

```cpp
$on_mod(Loaded) {
    // ... initialization logic ...
}
```

---

## Overview

The `$on_mod(Loaded)` hook is the primary entry point for a Geode mod’s initialization logic. It fires **once**, immediately after the Geode Mod Manager has loaded your mod into the host application. Use this hook to:

1. **Configure rendering** (e.g. toggle legacy/VBO-based rendering).  
2. **Load and watch** user-configurable settings.  
3. **Load persisted configuration** files.  
4. **Initialize internationalization** (i18n) and language packs.  
5. **Register and initialize** your custom hacks.  
6. **Set up keybinds** via the keybind manager.  
7. **Bootstrap your GUI** (theme manager, ImGui/Cocos integration).  
8. **Register bitmap font directories** and add them to search paths.  
9. **Populate the “Interface” settings tab** with combos, toggles, color pickers, etc.  
10. **Schedule periodic updates** for hacks on the Cocos2d scheduler.  
11. **Listen for runtime changes** (e.g. switching between ImGui and Cocos2d renderers).  

This comprehensive initialization ensures your mod’s runtime environment, GUI, and hack pipeline are fully prepared before gameplay begins.

---

## Signature

```cpp
void $on_mod(Loaded);
```

> **Macro**  
> Registers a callback that runs when the mod reaches the `Loaded` phase.

---

## Parameters

| Name     | Type                | Description                                                                                 |
| -------- | ------------------- | ------------------------------------------------------------------------------------------- |
| `Loaded` | `ModEvent` (enum)   | Sentinel value indicating the “mod loaded” event. The enclosed block executes exactly once, right after the mod is loaded. |

---

## Returns

This hook does **not** return any value (`void`).

---

## Exceptions & Errors

| Source                                         | Behavior                                                                                                         |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `std::filesystem::create_directories`          | Captures failures in a `std::error_code` and logs a warning—no exception thrown.                                 |
| `config::load()`, `i18n::init()`, GUI init     | May throw if files are malformed or resources are missing. Uncaught exceptions will propagate and can abort loading. |
| Cocos2d scheduler (`CCScheduler::get()`)       | Assumes the Cocos2d runtime is up. Misuse or scheduling on invalid targets may cause runtime errors/crashes.    |

> **Tip:** Wrap critical sections in `try/catch` if you need graceful recovery or more detailed error reporting.

---

## Examples

### Example 1: Basic Mod Bootstrap

Load configuration, initialize i18n, register hacks, and define a simple keybind.

```cpp
#include <Geode/Geode.hpp>

$on_mod(Loaded) {
    // 1) Load (or create) the mod’s config file
    config::load();

    // 2) Initialize internationalization (language packs)
    i18n::init();

    // 3) Initialize all registered hacks in your mod
    hack::initializeHacks();

    // 4) Register a Ctrl+G keybind to toggle a hack named "MyHack"
    keybinds::Manager::get()->addKeybind(
        "toggle-my-hack",                           // Setting key
        { "toggle-my-hack.title", "toggle-my-hack.description" }, // i18n title & desc
        Keybind::MakeKey(geode::Key::Control, geode::Key::KeyG),
        []() {
            bool current = hack::getState("MyHack");
            hack::setState("MyHack", !current);
        }
    );
}
```

### Example 2: Extending the “Interface” Settings Tab

Add an accent-color picker and a language selector with runtime reload.

```cpp
#include <Geode/Geode.hpp>

$on_mod(Loaded) {
    // Ensure the theme manager is instantiated
    gui::ThemeManager::get();

    using namespace gui;
    auto interfaceTab = MenuTab::find("tab.interface");

    // Accent color picker
    auto accentPicker = interfaceTab->addColorComponent(
        "interface.accent-color", "accent", /* alpha = */ true
    );
    accentPicker->callback([](const Color& col) {
        ThemeManager::get()->applyAccentColor(col);
    });

    // Language dropdown
    auto languages    = i18n::getAvailableLanguages();
    auto currentIndex = i18n::getLanguageIndex();
    auto langCombo = interfaceTab->addCombo(
        "interface.language", "language.index",
        languages, currentIndex
    );
    langCombo->callback([langCombo](int idx) {
        // Apply and persist the new language code
        i18n::setLanguage(i18n::fetchAvailableLanguages()[idx].code);
        config::set("language", i18n::getCurrentLanguage());

        // Rebuild ImGui font atlas for the new locale
        ImGuiCocos::get().reload();

        // Update combo items in case available languages changed
        langCombo->setItems(i18n::getAvailableLanguages());
    });
}
```

---

## Notes & Considerations

- **Macro Behavior**: `$on_mod` is a compile-time macro that dispatches your code to the specified lifecycle event (`Loaded`, `Unloaded`, etc.).  
- **Execution Context**: The `Loaded` hook runs on the main thread before the game’s first scene is displayed. Avoid heavy blocking operations here.  
- **Hot‑Reloading Settings**: This implementation uses `geode::listenForSettingChanges<>()` to react immediately when users tweak settings (e.g. legacy‐render toggle, menu‐style switch).  
- **ImGui vs Cocos2d**: Switching between renderers at runtime (`gui::Engine::get().setRenderer(...)`) requires careful handling of input/state.  
- **Filesystem Permissions**: Creating a bitmap‐font directory under the mod’s config path demands write access. On locked‐down platforms (e.g. mobile), verify the path is writable.  
- **Component Flags**: UI elements such as toggles, combos, and inputs may be flagged (`DisableCocos`, `OnlyTabbed`, `StartWithKeyboardFocus`, etc.) to control their visibility and behavior in the theme editor. Refer to Geode’s GUI documentation for flag semantics.  
- **Error Handling**: Unhandled exceptions during initialization will prevent your mod from loading. Consider adding `try/catch` blocks around critical subsystems if you need fallbacks or better diagnostics.

---

By following this pattern, you ensure that your Geode mod is configured consistently, exposes user-friendly settings, and gracefully integrates with both the host application and Geode’s GUI/hacking infrastructure. Happy modding! 🎉

# create

# `HackUpdater::create`

```cpp
static HackUpdater* create();
```

---

## Overview

`HackUpdater::create()` is a static factory method that allocates a new instance of `HackUpdater`, registers it with the Cocos2d-x autorelease pool, and returns a pointer to the newly created object. This idiom streamlines object creation and memory management by combining allocation and autorelease semantics in one call.

---

## Parameters

This function does **not** take any parameters.

---

## Returns

**Type:** `HackUpdater*`  
A pointer to a newly created `HackUpdater` object. The returned instance is already added to the Cocos2d-x autorelease pool, so manual calls to `delete` or `release()` are not required—unless you decide to retain the object beyond the current frame (see **Notes**).

---

## Exceptions / Errors

| Exception / Error Type | Condition                                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| `std::bad_alloc`       | Thrown if memory allocation via `new HackUpdater()` fails.                                                 |
| No Autorelease Pool    | If called outside of a valid Cocos2d-x autorelease pool (for example, before the Director is initialized), the autorelease call will have no effect, potentially leading to a memory leak. |

---

## Examples

### Example 1: Basic Scene Integration

```cpp
#include "HackUpdater.h"

bool MainMenuScene::init() {
    if (!Scene::init()) {
        return false;
    }

    // Create and autorelease a HackUpdater instance
    auto updater = HackUpdater::create();
    updater->setPosition(Vec2(200, 150));
    this->addChild(updater);

    return true;
}
```

### Example 2: Retaining for Longer Lifetime

```cpp
#include "HackUpdater.h"

class GameController {
public:
    GameController() 
    : _updater(nullptr) 
    {}

    void setup() {
        // Create and retain HackUpdater to keep it alive beyond one frame
        _updater = HackUpdater::create();
        _updater->retain();

        // Perform custom initialization
        _updater->startCheckingForUpdates();
    }

    ~GameController() {
        // Release when no longer needed
        if (_updater) {
            _updater->release();
            _updater = nullptr;
        }
    }

private:
    HackUpdater* _updater;
};
```

---

## Notes

- **Autorelease Pool**: The object is added to the autorelease pool and will be released automatically at the end of the current frame. To extend its lifetime, call `retain()` and later `release()` when done.
- **Threading**: Must be invoked on the main thread (where the Cocos2d-x autorelease pool is active). Calling it from a worker thread may result in undefined behavior.
- **Design Pattern**: Follows the common Cocos2d-x “create/autorelease” pattern. If you require parameterized construction, consider adding additional factory methods (e.g., `createWithConfig(...)`).
- **Error Handling**: Ensure the Cocos2d-x Director has been initialized before calling this function to guarantee that an autorelease pool is available. Failure to do so may lead to memory not being reclaimed.
- **Custom Cleanup**: Override `HackUpdater::onExit()` or `HackUpdater::cleanup()` if you need to perform any cleanup logic when the object is removed from its parent or when the autorelease pool drains.

# init

```markdown
# `init`

## Overview
Initializes the custom menu layer, bootstrapping Eclipse-specific GUI components and keybindings. It extends the base `MenuLayer::init()` routine by ensuring one-time initialization of graphical utilities (such as the blur shader and GUI engine), optional floating button hooks, and the `menu.toggle` keybind. After the first successful call, subsequent invocations are no-ops and immediately return `true`.

## Parameters
This method overrides the parameterless base implementation and does not accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| — | — | This method does not take any parameters. |

## Returns
| Type | Description |
|------|-------------|
| `bool` | Returns `true` if initialization succeeds (or has already been completed previously). Returns `false` if the base layer’s initialization fails. |

## Exceptions / Errors
- No exceptions are thrown directly. 
- Initialization can fail if `MenuLayer::init()` returns `false`. In that case, the method returns `false` without performing any further steps.

## Examples

### Example 1: Typical Menu Layer Initialization
```cpp
class EclipseMenuLayer : public SomeBaseLayer {
public:
    bool init() override {
        if (!MenuLayer::init()) {
            return false;
        }

        // Additional setup...
        return init();
    }
};
```
Here, `init()` is invoked during layer creation. On the first call, it sets up Eclipse’s GUI systems and keybinds; subsequent calls skip redundant work due to the `s_isInitialized` guard.

### Example 2: Deferred Initialization Safe Call
```cpp
auto layer = EclipseMenuLayer::create();
if (layer && layer->init()) {
    Director::getInstance()->pushScene(layer);
}
```
This usage pattern ensures that the layer’s initialization routine executes exactly once, with scene creation occurring only if initialization succeeds.

## Notes
- The initialization short-circuits immediately when `s_isInitialized` is already `true`, preventing redundant shader compilations and engine setups.
- The blur shader (`gui::blur::init()`) and GUI engine (`gui::Engine::get().init()`) are compiled and initialized before any keybind registration.
- When `ECLIPSE_USE_FLOATING_BUTTON` is defined, a floating button callback is configured to call `toggleMenu()`.
- Keybind registration uses the `menu.toggle` identifier, defaults to `Tab`, and persists the user’s configuration via `config::setIfEmpty`.
- `hack::lateInitializeHacks()` is invoked after keybind initialization, ensuring any additional hacks have access to fully initialized GUI subsystems.
- The commented-out `ECLIPSE_DEBUG_BUILD` block hints at debug-only renderer switching support and can be enabled in debug builds for renderer toggling UI.

# reloadAllStep5

# `reloadAllStep5`

Performs the final cleanup and UI refresh step (Step 5) in the engine’s full–reload pipeline. This function completes any lingering singletons, blur‐effect resources, and (optionally) a floating button sprite so that the application/UI is in a known, clean state after a full reload or reset.

---

## Table of Contents

1. [Overview](#overview)  
2. [Syntax](#syntax)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions & Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`reloadAllStep5` is part of a multi‐step “reload all” mechanism (Steps 1–5) used to reset and reinitialize the game/application state at runtime. In Step 5 specifically, it:

1. Invokes the core game manager’s step 5 reload routine.  
2. Purges all remaining singleton instances.  
3. Cleans up any active GUI blur effects.  
4. **Optionally** reloads the floating button’s sprite if the `ECLIPSE_USE_FLOATING_BUTTON` macro is enabled.

This ensures there are no stale resources, singletons, or graphical artifacts left over from the previous session.

---

## Syntax

```cpp
void reloadAllStep5();
```

---

## Parameters

This function does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Return Value

| Type | Description                      |
|------|----------------------------------|
| void | No return value; performs side‑effects only. |

---

## Exceptions & Errors

- **No exceptions are thrown** directly by `reloadAllStep5`.
- Under the hood, individual subsystems (e.g., sprite loading in `gui::FloatingButton`) may log errors or trigger assertions if resources fail to load.
- Be sure the application is in a valid state before calling this function; calling it at an inappropriate time (e.g., during critical rendering operations without synchronization) may result in undefined behavior.

---

## Examples

### Example 1: Game Reset After Level Failure

```cpp
#include "GameManager.h"
#include "Utilities.h"
#include "UIBlur.h"
#include "FloatingButton.h"

// Called when the player chooses to restart the level.
void onLevelRestart() {
    // ... perform Steps 1–4 of reloadAll pipeline ...
    reloadAllStep5();  // Final cleanup and UI refresh.
    
    // Now safely reload the initial game state and assets.
    GameManager::loadLevel(1);
    gui::FloatingButton::get()->setVisible(true);
}
```

### Example 2: Handling a Hot Reload in a Development Build

```cpp
#include "HotReloadManager.h"

#ifdef DEBUG
void onHotReloadTriggered() {
    // Hot‐reload Steps 1–4 are automatically called by HotReloadManager.
    HotReloadManager::reloadAllStepsUpTo(4);
    
    // Complete the hot‐reload process (Step 5):
    reloadAllStep5();

    // Optionally inform developers that the reload is complete.
    std::cout << "Hot reload complete: resources and UI have been reset." << std::endl;
}
#endif
```

---

## Notes

- **Macro‐controlled behavior**:  
  If `ECLIPSE_USE_FLOATING_BUTTON` is defined at compile time, `reloadAllStep5` will also call `gui::FloatingButton::get()->reloadSprite()` to refresh the floating button’s artwork. Otherwise, that step is skipped.
- **Order matters**:  
  Step 5 must be called **after** all prior reload steps (Steps 1–4). Failing to maintain the correct order may leave singletons or blur resources uncleared.
- **Thread safety**:  
  Ensure you invoke `reloadAllStep5` on the main thread (or wherever the GUI and GameManager are synchronized) to avoid race conditions.
- **Side‑effects**:  
  This function is purely procedural and has no return value—its purpose is to drive side‑effects in various subsystems (game manager, singleton registry, GUI blur, floating button).
- **Extensibility**:  
  If additional cleanup is required in future versions (e.g., clearing audio caches or physics debug overlays), augment this function by inserting the appropriate calls in the desired order.

# toggleMenu

# `toggleMenu`

Toggle the application’s GUI menu visibility and persist related configuration and theme settings.

---

## Overview

The `toggleMenu` function toggles the visibility state of the GUI menu by invoking the engine’s toggle command. After toggling, it automatically saves any configuration changes and persists the current theme via the `ThemeManager`. This ensures that menu changes and theme customizations are stored immediately.

---

## Function Signature

```cpp
static void toggleMenu(bool down = true);
```

---

## Parameters

| Name | Type    | Default | Description                                                                                              |
|:----:|:-------:|:-------:|:---------------------------------------------------------------------------------------------------------|
| down | `bool`  | `true`  | *Currently unused.* Included for potential future control over toggle direction (e.g., force open/close). |

---

## Returns

| Type    | Description                       |
|:-------:|:----------------------------------|
| `void`  | This function does not return a value. |

---

## Exceptions / Errors

Although `toggleMenu` does not explicitly throw exceptions, the underlying calls may fail:

| Source                                   | Possible Error                                    | Handling Suggestion                                                                 |
|------------------------------------------|----------------------------------------------------|-------------------------------------------------------------------------------------|
| `gui::Engine::get().toggle()`            | Engine not initialized or internal toggle failure  | Ensure the GUI engine has been initialized before calling.                          |
| `config::save()`                         | File I/O failure (permissions, disk full, etc.)    | Check return status (if available) or wrap in try/catch to log/report file errors. |
| `gui::ThemeManager::get()->saveTheme()`  | File I/O failure or invalid theme state            | Validate theme state before saving; handle exceptions to avoid application crash.  |

---

## Examples

### Example 1: Basic Toggle

```cpp
#include "MenuController.h"   // hypothetical header containing toggleMenu

int main() {
    // The first call toggles the menu (open if closed, close if open).
    MyApp::toggleMenu();
    return 0;
}
```

### Example 2: Binding to a Key Press

```cpp
#include "InputSystem.h"
#include "MenuController.h"

void onKeyPress(KeyCode key) {
    if (key == KeyCode::F1) {
        // Explicitly pass true/false for future use or clarity
        MyApp::toggleMenu(true);
    }
}
```

---

## Notes

- **Unused Parameter**  
  The `down` parameter is not currently used in the implementation. It exists for potential future enhancements (e.g., distinguishing between “open” vs. “close” actions). You may remove or implement its logic as your application evolves.

- **Atomic Saves**  
  Both `config::save()` and `ThemeManager::saveTheme()` are invoked unconditionally after toggling. If either save operation fails, user customizations and menu state might not persist—consider wrapping these calls in error-handling logic if robustness is required.

- **Thread Safety**  
  Ensure that `toggleMenu` is called from the main (GUI) thread or is otherwise guarded by the appropriate synchronization primitives to avoid race conditions in the engine or theme manager.

- **Extensibility**  
  To support forced open/close behavior, you could extend the implementation as follows:
  ```cpp
  static void toggleMenu(bool down = true) {
      if (down)
          gui::Engine::get().openMenu();
      else
          gui::Engine::get().closeMenu();

      config::save();
      gui::ThemeManager::get()->saveTheme();
  }
  ```
---

*End of documentation.*

# update

# `update`

---

## Overview

The `update` method drives per-frame logic by coordinating various subsystems in the engine. It performs the following high-level tasks:

1. **Hack Updates**  
   Iterates through all registered “hacks” (modules, plugins or features) and invokes their individual `update` routines.
2. **ImGui Right‑Click Capture**  
   When running with the ImGui renderer, it forwards right‑mouse‑button events into ImGui’s input system so that UI popups and context menus behave correctly.
3. **Keybind Manager Update**  
   Propagates key‐state changes to the global keybind manager.
4. **Post‑Processing Blur**  
   Advances any active blur effects based on the elapsed frame time.

Because `update` is marked `override`, it conforms to a base-class interface (for example, an engine tick or frame callback).

---

## Syntax

```cpp
void update(float dt) override;
```

---

## Parameters

| Name   | Type   | Description                                          |
|:-------|:-------|:-----------------------------------------------------|
| `dt`   | `float`| Delta time in seconds since the last frame/update.   |

---

## Return Value

This function returns nothing (`void`).

---

## Exceptions / Errors

- This method does **not** explicitly throw exceptions.
- Subsystems invoked within (e.g., `hack->update()`) **may** throw or assert if they encounter internal errors—calling code should ensure that those modules are robust or wrap calls in try/catch if needed.
- Passing a negative or zero `dt` is **not** validated; ensure `dt` represents a well-defined, positive frame interval.

---

## Detailed Behavior

```cpp
void update(float dt) override {
    // 1. Update each registered hack
    for (const auto& hack : hack::getUpdatedHacks())
        hack->update();

    // 2. Forward right-click events into ImGui (if the GUI is initialized and using ImGui)
    if (s_isInitialized && gui::Engine::getRendererType() == gui::RendererType::ImGui) {
        auto& io = ImGui::GetIO();
        if (keybinds::isKeyPressed(keybinds::Keys::MouseRight)) {
            io.AddMouseButtonEvent(1, true);
        } else if (keybinds::isKeyReleased(keybinds::Keys::MouseRight)) {
            io.AddMouseButtonEvent(1, false);
        }
    }

    // 3. Update the keybind manager (process key combinations, toggles, etc.)
    keybinds::Manager::get()->update();

    // 4. Update post-processing blur effects based on delta time
    gui::blur::update(dt);
}
```

---

## Examples

### Example 1: Integrating `update()` in the Main Loop

```cpp
#include "Engine.h"        // Provides base FrameListener with virtual update(dt)
#include "MyFrameListener.h"

int main() {
    Engine gameEngine;
    MyFrameListener listener;

    // Register the listener to receive frame updates
    gameEngine.addFrameListener(&listener);
    
    // Start the game loop
    gameEngine.run(); // Internally calls listener.update(dt) each frame
    return 0;
}
```

```cpp
// MyFrameListener.h
class MyFrameListener : public FrameListener {
public:
    void update(float dt) override {
        // Calls the documented update logic
        FrameListener::update(dt);
        
        // Custom per-frame logic here
        // e.g. check for game state transitions
    }
};
```

---

### Example 2: Standalone Invocation for a Custom Tick

If you need to manually drive your tick system (for example, in a headless tool or unit test), you can call `update(dt)` directly:

```cpp
#include "UpdateManager.h"

int main() {
    UpdateManager updater; // Holds your override of update()
    const float fixedDelta = 1.0f / 60.0f; // 60 FPS
    
    // Simulate 10 frames of execution
    for (int frame = 0; frame < 10; ++frame) {
        updater.update(fixedDelta);
    }
    return 0;
}
```

---

## Notes and Implementation Details

- **Hack Ordering**  
  Hacks are processed in the order returned by `hack::getUpdatedHacks()`. Ensure dependencies between hacks are respected when registering them.
- **ImGui Integration**  
  - `s_isInitialized` must be set `true` once your GUI subsystem is ready (typically after context creation).  
  - Only the right‑mouse‑button is forwarded here; if you need to support additional mouse buttons or scroll events, extend accordingly.
- **Keybind Manager**  
  The call to `keybinds::Manager::get()->update()` flushes real‑time key states and triggers any bound callbacks or toggles.
- **Blur Post‑Processing**  
  `gui::blur::update(dt)` should be invoked last to blend any frame-rendered content with the desired blur shader based on time.
- **Threading Considerations**  
  This entire `update` sequence is expected to run on the main/render thread. Offloading any part of it to worker threads requires careful synchronization.
- **Performance**  
  Since `update` is called every frame, ensure that per-hack and blur updates are optimized to avoid frame stutters.

---

*End of Documentation*

# create

# `HackUpdater::create()`

---

## Overview

The static `create()` method is a convenient factory function for instantiating a new `HackUpdater` object with Cocos2d-x’s autorelease memory-management mechanism. Instead of manually calling `new` and `release()`, you can call `HackUpdater::create()` to get an autoreleased instance that will be cleaned up automatically at the end of the current autorelease pool’s lifetime.

---

## Declaration

```cpp
class HackUpdater : public cocos2d::Ref
{
public:
    /**
     * @brief Create and return an autoreleased HackUpdater instance.
     */
    static HackUpdater* create();
    
    // ... other members ...
};
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | This method does not accept any arguments. |

---

## Returns

| Return Type    | Description                                                                                   |
|:--------------:|:---------------------------------------------------------------------------------------------|
| `HackUpdater*` | A pointer to a newly created `HackUpdater` object. This object has been added to the autorelease pool and will be released automatically. |

---

## Exceptions / Errors

| Condition                                          | Behavior / Exception                                     |
|:--------------------------------------------------:|:---------------------------------------------------------|
| Memory allocation failure (operator `new`)         | May throw `std::bad_alloc` (unless `new(nothrow)` is used)|  
| Autorelease pool not initialized (rare in Cocos2d) | Undefined behavior—object might leak or crash at runtime. |

> **Note:** By default, if memory allocation fails, `new` throws a `std::bad_alloc` exception. If you require non‑throwing behavior, you must use an alternative allocation strategy (e.g., `new (std::nothrow)`).

---

## Usage Examples

### Example 1: Basic Instantiation and Start

```cpp
#include "HackUpdater.h"
#include "cocos2d.h"

using namespace cocos2d;

class GameScene : public Scene
{
public:
    virtual bool init() override
    {
        // Create an autoreleased HackUpdater instance
        HackUpdater* updater = HackUpdater::create();
        
        // Optionally configure or start the updater
        updater->start();  // e.g., begin polling for hack updates
        
        // Add to the scene so it can schedule updates / callbacks
        this->addChild(updater);
        
        return true;
    }
    
    CREATE_FUNC(GameScene);
};
```

---

### Example 2: Managing with `RefPtr` (Cocos2d-x Smart Reference)

```cpp
#include "HackUpdater.h"
#include "cocos2d.h"

using namespace cocos2d;

void someFunction()
{
    // Wrap the autoreleased pointer in a RefPtr to ensure it stays alive
    RefPtr<HackUpdater> safeUpdater(HackUpdater::create());
    
    // The updater will remain valid as long as safeUpdater is in scope,
    // even after the autorelease pool drains at the end of the frame.
    safeUpdater->enableLogging(true);
    safeUpdater->checkForUpdates();
    
    // When safeUpdater goes out of scope, it will automatically call release().
}
```

---

## Notes

- **Memory Management**  
  `create()` uses `new` + `autorelease()`, following the Cocos2d-x pattern. You do **not** need to manually call `delete` or `release()`, unless you explicitly retain the object later with `retain()`.
  
- **Thread Safety**  
  As with most Cocos2d-x objects, `HackUpdater` assumes it is used on the main thread or within a properly locked context if manipulated across threads.
  
- **Customization**  
  If you need to pass custom parameters or perform additional setup, consider subclassing `HackUpdater` and adding your own static factory or initialization methods (e.g., `createWithConfig(const Config& cfg)`).

- **Lifecycle**  
  Ensure that your scene/parent node outlives the `HackUpdater` if you add it to the node hierarchy. Otherwise, callbacks or scheduled updates may be called on a destroyed object, leading to undefined behavior.

---

*End of documentation for `HackUpdater::create()`*

# update

# `update`

---

## Overview

The `update` method is the core per-frame tick handler responsible for:

1. **Executing registered hacks** – Iterates through all active “hacks” (feature modules) and invokes their individual `update()` routines.
2. **Forwarding right-click events to ImGui** – If the engine is initialized and using the ImGui renderer, the method captures right mouse-button presses/releases and feeds them into ImGui’s input system.
3. **Updating the keybind manager** – Propagates all keybind state changes (presses/releases) to the central `keybinds::Manager`.
4. **Applying GUI blur effects** – Advances any active blur effects in the ImGui-based GUI by the elapsed delta-time.

This function is typically called once per frame by the engine or application’s main loop.

---

## Function Signature

```cpp
void update(float dt) override;
```

---

## Parameters

| Name | Type  | Description                                                                                         |
|:----:|:-----:|:----------------------------------------------------------------------------------------------------|
| dt   | float | The time elapsed (in seconds) since the last frame/update call. Used for time-based animations (e.g., GUI blur). |

---

## Return Value

| Type | Description                       |
|:----:|:----------------------------------|
| void | This method does not return a value. |

---

## Exceptions / Error Handling

This method does not throw any C++ exceptions by design. However, the following runtime considerations apply:

- **Engine Initialization** (`s_isInitialized`):  
  If the GUI system or engine renderer has not been initialized properly, the ImGui input forwarding block is simply skipped (no-op).
- **Null/Invalid Pointers in Hacks**:  
  It is assumed that `hack::getUpdatedHacks()` returns only valid, non-null pointers. Dereferencing null or stale pointers here would lead to undefined behavior.
- **Thread Safety**:  
  All called subsystems (`hack`, `keybinds`, `gui::blur`, ImGui) are expected to be invoked on the main (render) thread.

---

## Usage Examples

### Example 1: Integrating into the Game Loop

```cpp
#include "Engine.h"
#include "MyFrameListener.h"  // Defines a subclass that overrides update()

int main()
{
    Engine engine;
    MyFrameListener frameListener;

    engine.registerFrameListener(&frameListener);
    engine.initialize();

    // Main loop
    while (engine.isRunning()) {
        float deltaTime = engine.getDeltaTime();
        engine.dispatchFrameUpdate(deltaTime);
        engine.renderFrame();
    }

    engine.shutdown();
    return 0;
}
```

In this example, `MyFrameListener::update(float dt)` will be invoked each frame. The base implementation (shown above) will handle hacks, ImGui right-click, keybinds, and GUI blur updates.

---

### Example 2: Custom FrameListener Derivation

```cpp
class CustomOverlay : public gui::FrameListener {
public:
    void update(float dt) override {
        // 1) Call base to handle hacks, input, keybinds, blur
        gui::FrameListener::update(dt);

        // 2) Custom overlay logic
        drawCustomHUD(dt);
    }

private:
    void drawCustomHUD(float dt) {
        // Perform per-frame drawing of custom heads-up display
        ImGui::Begin("Custom HUD");
        ImGui::Text("FPS: %.1f", 1.0f / dt);
        ImGui::End();
    }
};
```

Here, `CustomOverlay` extends the base `update` logic, preserving hack updates and GUI input handling, then layers on its own HUD drawing code.

---

## Notes & Implementation Details

- **Hack Update Order**  
  The call to `hack::getUpdatedHacks()` returns a container of pointers to active hack modules. The order in which hacks are updated is determined by that container.
  
- **ImGui Right-Click Capture**  
  The block guarded by `s_isInitialized` &mdash; and checking `gui::Engine::getRendererType() == gui::RendererType::ImGui` &mdash; ensures that right-click input events are only forwarded when ImGui is the active renderer.  
  - Press events → `io.AddMouseButtonEvent(1, true)`
  - Release events → `io.AddMouseButtonEvent(1, false)`

- **Keybind Manager**  
  `keybinds::Manager::get()->update()` must be called after raw input polling so that any custom key-to-action mappings are resolved before hacks or other subsystems query them.

- **GUI Blur**  
  The `gui::blur::update(dt)` invocation animates any active blur overlays (e.g., for menus or transitions) using the frame delta-time for smooth interpolation.

- **Threading**  
  All subsystems (hack updates, ImGui, keybinds, blur) assume single-threaded usage on the main rendering thread.

---

*Document generated by [YourDocumentationTool v1.0]*