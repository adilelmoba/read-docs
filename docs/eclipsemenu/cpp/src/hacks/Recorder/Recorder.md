# $modify

# `$modify` Class Documentation

**Namespace/Module**: N/A  
**Inheritance**: `InternalRecorderSLHook`, `ShaderLayer`

---

## Overview

`$modify` is a specialized hook class that transparently inverts the vertical (Y‑axis) scale of a `ShaderLayer` whenever a global recorder is actively capturing frames. This ensures that recorded output is vertically flipped only during recording sessions, while normal rendering remains unaffected. Internally, it overrides the `visit()` method of `ShaderLayer` and applies the scale transform conditionally based on the recorder’s state.

---

## Class Members

### `void visit()`

```cpp
void visit();
```

Overrides the base `ShaderLayer::visit()` to apply a temporary Y-scale inversion when the recorder is in **recording** mode.

#### Parameters

This method does **not** take any parameters.

#### Return Type

`void`

#### Behavior

1. **Recording Active**  
   - Calls `setScaleY(-1)` to flip the vertical axis.  
   - Invokes `ShaderLayer::visit()` to perform the normal layer rendering under the inverted scale.  
   - Restores the vertical scale via `setScaleY(1)` before exiting.

2. **Recording Inactive**  
   - Directly invokes `ShaderLayer::visit()` without modifying the scale.

#### Exceptions / Errors

This method is `noexcept`-safe under normal circumstances. However, be mindful of the following possible issues:

| Condition                               | Description                                                                                     |
|-----------------------------------------|-------------------------------------------------------------------------------------------------|
| `s_recorder` not initialized            | If the global recorder object (`s_recorder`) is not properly constructed, `isRecording()` may crash. |
| Scale state side-effects                 | If other layers or transformations rely on `setScaleY()`, ensure they do not assume persistent state. |

---

## Usage Examples

### Example 1: Basic Integration in a Rendering Pipeline

```cpp
// Assume s_recorder is a globally accessible recorder instance.
extern Recorder s_recorder;

// Create an instance of $modify and attach it to the scene’s shader stack.
$modify recorderInverter;
rootShaderLayer->addChild(&recorderInverter);

// During each frame:
recorderInverter.visit();  // Inverts Y-scale only if s_recorder.isRecording()
```

### Example 2: Toggling Recorder On/Off at Runtime

```cpp
#include "Recorder.h"
#include "ShaderLayer.h"
#include "$modify.h"

int main() {
    // Setup scene and recorder
    Recorder s_recorder;
    ShaderLayer baseLayer;
    $modify recorderHook;
    baseLayer.addChild(&recorderHook);

    // Normal rendering (not recording)
    s_recorder.stop();
    recorderHook.visit();  // Renders with normal Y-axis

    // Start recording: subsequent visits get vertically flipped
    s_recorder.start();
    recorderHook.visit();  // Renders with Y-scale = -1, then resets to +1

    // Stop recording
    s_recorder.stop();
    recorderHook.visit();  // Back to normal rendering
}
```

### Example 3: Composite Layer Stack

```cpp
// Build a layered effect where only one layer is flipped during recording
ShaderLayer background;
ShaderLayer foreground;
$modify recordFlipLayer;

background.addChild(&recordFlipLayer);
recordFlipLayer.addChild(&foreground);

// Normal frame
s_recorder.stop();
background.visit();  // No flipping

// Recording frame
s_recorder.start();
background.visit();  
// - background: normal
// - recordFlipLayer: Y flipped for foreground rendering
```

---

## Notes & Implementation Details

- **State Restoration**: The call to `setScaleY(1)` after `ShaderLayer::visit()` guarantees that any further rendering or subsequent calls are not inadvertently inverted.
- **Reentrancy**: Since this hook alters a global transform state (`scaleY`), avoid nesting other scale modifications inside `ShaderLayer::visit()` that assume an absolute (non-flipped) coordinate system.
- **Performance**: The additional `isRecording()` check and two calls to `setScaleY()` introduce minimal overhead. This is typically acceptable in real-time rendering pipelines.
- **Hook Ordering**: Ensure that `$modify` is inserted at the correct position in your layer hierarchy so that only the intended drawing commands are affected by the Y-scale inversion.

---

_End of `$modify` documentation._

# applyWinSize

# `applyWinSize`

## Overview

`applyWinSize` is a utility function designed to configure the Cocos2d-x rendering view according to a custom “design resolution” and screen‐scale factors. When invoked, it:

- Checks if a non‐zero design resolution (`newDesignResolution`) has been specified.
- Updates the director’s window size in points to match the new design resolution.
- Applies the design resolution and scaling policy (`kResolutionExactFit`) to the EGL view.
- Adjusts the view’s internal scale factors (`m_fScaleX` and `m_fScaleY`) to the provided screen‐scale values (`newScreenScale`).

This function is typically called at application start (or whenever the game window/resolution must change) to ensure that all subsequent scene layouts and node placements follow a predictable coordinate system.

---

## Declaration

```cpp
void applyWinSize();
```

---

## Parameters

`applyWinSize` takes **no** direct parameters.

| Global/External Variable    | Type                      | Description                                                                 |
|:----------------------------|:--------------------------|:----------------------------------------------------------------------------|
| `newDesignResolution`       | `cocos2d::CCSize`         | Desired logical design resolution (width × height in points) to apply.       |
| `newScreenScale`            | `cocos2d::CCSize`         | Horizontal and vertical scale factors (scaleX, scaleY) for pixel‐to‐point.   |

> **Note:** Both `newDesignResolution` and `newScreenScale` must be defined and set prior to calling `applyWinSize`. If either dimension of `newDesignResolution` is zero, the function returns immediately without making changes.

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

This function does **not** throw C++ exceptions by design. However, the following runtime issues should be considered:

1. **Null Pointer Dereference**  
   If `utils::get<cocos2d::CCEGLView>()` or `utils::get<cocos2d::CCDirector>()` fails to retrieve a valid pointer (e.g., before the engine is initialized), calling methods or accessing members on a null pointer will lead to undefined behavior/crash.

2. **Invalid Resolution Values**  
   If `newDesignResolution.width` or `newDesignResolution.height` is zero, the function simply does nothing. Ensure that both dimensions are set to positive, nonzero values.

---

## Usage Examples

### Example 1: Basic Startup Configuration

In your application delegate (or initialization routine), set up a 960×640 “design resolution” and a 2× scale factor for high‐DPI screens. Then call `applyWinSize()`:
```cpp
#include "Utils.h"
#include "cocos2d.h"

// Globals (or singleton members) that the function reads
cocos2d::CCSize newDesignResolution = cocos2d::CCSize(960, 640);
cocos2d::CCSize newScreenScale      = cocos2d::CCSize(2.0f, 2.0f);

void AppDelegate::applicationDidFinishLaunching() {
    // Initialize director, create OpenGL view, etc.
    // ...

    // Apply our custom window size & scaling
    applyWinSize();

    // Proceed to run your initial scene
    cocos2d::CCDirector::sharedDirector()->runWithScene(/* yourScene */);
}
```

### Example 2: Dynamically Changing Resolution at Runtime

Suppose you want to switch between fullscreen and windowed modes on a desktop build. Update the globals, then re‐apply:
```cpp
void SettingsMenu::onToggleFullscreen(bool enableFullscreen) {
    if (enableFullscreen) {
        newDesignResolution = cocos2d::CCSize(1920, 1080);
        newScreenScale      = cocos2d::CCSize(1.0f, 1.0f);
    } else {
        newDesignResolution = cocos2d::CCSize(1280, 720);
        newScreenScale      = cocos2d::CCSize(1.0f, 1.0f);
    }

    // Resize the window & adjust scale immediately
    applyWinSize();

    // Optionally, re-layout the current scene to adapt to the new size
    cocos2d::CCDirector::sharedDirector()->getRunningScene()->setPosition(cocos2d::CCPointZero);
}
```

---

## Notes

- **Design Resolution Policy**  
  This function uses `ResolutionPolicy::kResolutionExactFit`, which stretches the content to fill the entire window/screen. If you require letterboxing (`kResolutionShowAll`) or adaptive aspect ratio handling, adjust the policy in the call to `setDesignResolutionSize`.

- **Scale Factor Override**  
  Directly setting `view->m_fScaleX` and `view->m_fScaleY` ensures that touch coordinates, asset pixel density, and coordinate conversions behave consistently with your chosen design resolution. Changing these values outside of `applyWinSize()` can lead to mismatches between visual content and input handling.

- **Engine Lifecycle**  
  Always call `applyWinSize()` **after** the Cocos2d-x director and EGL view have been created but **before** running your first scene. Invoking it too early (before initialization) or too late (after heavy scene graph construction) can lead to unexpected layout or rendering artifacts.

- **Cross‐Platform Considerations**  
  On mobile platforms, resolution and scale are often tied to device DPI and aspect ratio. Consider querying the device’s screen metrics (e.g., via `CCEGLView::getFrameSize()`) before setting `newDesignResolution` and `newScreenScale` to achieve pixel-perfect results on various devices.

---

*End of Documentation*

# callback

# `callback`

Schedules an error popup on the main thread by capturing and displaying the provided error message.

---

## Overview

The `callback` function is designed to be used as an error handler in asynchronous workflows. When invoked, it captures the provided error message and enqueues a task on the main (UI) thread. Once on the main thread, it displays a localized “Error” dialog containing the original error text. This ensures that popups are always created in the correct thread context (typically required by most UI frameworks).

```cpp
void callback(std::string const& error) {
    geode::queueInMainThread([error] {
        Popup::create(i18n::get_("common.error"), error);
    });
}
```

---

## Parameters

| Name   | Type                          | Description                                                     |
| ------ | ----------------------------- | --------------------------------------------------------------- |
| error  | `std::string const &`         | The error message to display in the popup. Captured by value.   |

---

## Returns

```cpp
void
```

This function does not return a value. Its sole purpose is to enqueue a UI action.

---

## Exceptions / Errors

- **None thrown directly by `callback`.**  
  - Internally, `geode::queueInMainThread`, `i18n::get_`, or `Popup::create` may throw exceptions depending on their implementations (e.g., memory allocation failures, invalid localization keys, or UI errors).  
- **Recommendation:**  
  Wrap calls to `callback` (or the queued lambda) in appropriate try/catch blocks if you need to handle or log underlying framework exceptions.

---

## Examples

### 1. Using `callback` with an asynchronous network request

```cpp
// Simulated async network request that invokes success or error handler.
network::fetchData(
    "https://api.example.com/data",
    /* onSuccess */ [](std::string const& response) {
        // Process response...
    },
    /* onError */ callback  // Passes the error string to our popup handler
);
```

### 2. Explicit lambda adapter for different callback signatures

If your async API expects an error callback with a different signature (e.g., with an error code plus message), you can adapt it:

```cpp
// Example API: void onError(int code, std::string errorMsg);
auto errorAdapter = [](int code, std::string errorMsg) {
    // Prepend code to the error message and forward to our callback
    std::ostringstream oss;
    oss << "Error #" << code << ": " << errorMsg;
    callback(oss.str());
};

// Registering with a hypothetical async loader
resourceLoader.load(
    "texture.png",
    /* onSuccess */ [](auto texture){ /* ... */ },
    /* onError */ errorAdapter
);
```

---

## Notes

- **Thread Safety:**  
  UI frameworks generally require that UI operations run on the main thread. `geode::queueInMainThread` ensures the lambda is executed in that context.
- **Error Message Capture:**  
  The lambda captures `error` by value (`[error]`), so the original message remains valid even if the caller’s stack frame is unwound.
- **Localization Key:**  
  - The title of the popup uses `i18n::get_("common.error")`. Ensure your localization files define a `"common.error"` entry (e.g., `"Error"` in English, `"Fehler"` in German, etc.).
- **Extensibility:**  
  You can customize the popup style (icon, buttons) by extending `Popup::create` or by subclassing a custom popup manager, while still using this same queuing pattern.

---

*End of documentation*

# endPopup

# `endPopup`

## Overview
`endPopup` displays a localized informational popup to inform the user that the recording process has finished. The popup shows the total recording duration and offers two buttons: **OK** and **Open Folder**. Choosing **OK** dismisses the popup without further action, while selecting **Open Folder** opens the renders directory in the system file explorer.

## Parameters
This method does not take any parameters.

## Returns
- **Type:** `void`  
- **Description:** The method performs UI actions and does not return a value.

## Exceptions/Errors
- **UI limitations:** If the popup creation fails due to UI rendering issues or missing localization keys, the error handling depends on the underlying `Popup::create` implementation and is not handled within `endPopup`.
- **Filesystem access:** If the user clicks **Open Folder** and the renders directory cannot be opened (for example, due to permissions), any resulting error is reliant on `geode::utils::file::openFolder`.

## Examples

### Example 1: Direct usage after recording completes
```cpp
void Recorder::onStop() {
    s_recorder.stop();
    endPopup();
}
```
This ensures the user sees the completion dialog immediately after the recorder stops.

### Example 2: Triggering the popup conditionally
```cpp
if (s_recorder.hasRecording()) {
    s_recorder.save();
    endPopup();
} else {
    Popup::create("Warning", "No recording available.", "OK");
}
```
Only shows the completion popup when a recording was actually made.

## Notes
- The informational strings are localized via `i18n::get_` and `i18n::format`, making the popup language-aware.
- The callback lambda receives a boolean indicating whether the user clicked the primary action (OK). If `false`, the callback opens the renders directory.
- The renders directory path is determined by the module’s save directory appended with `"renders"`, so ensure this directory exists or is created elsewhere in the flow.

# fixUIObjects

```markdown
# `fixUIObjects`

## Overview
`fixUIObjects` resets all UI-associated game objects in the current `PlayLayer` to their originally recorded start positions and then repositions the UI. It ensures that UI elements restore their intended placement whenever the UI needs to be refreshed, such as after dynamic changes, level restarts, or graphical glitches.

## Parameters
This method does not accept any parameters.

## Returns
- `void`  
  This function does not return a value.

## Exceptions/Errors
- This function assumes that the current `PlayLayer` instance (`utils::get<PlayLayer>()`) is valid. If the `PlayLayer` cannot be retrieved (for example, if the function is called outside of a valid game session), behavior is undefined.
- The method relies on the existence of `m_uiObjectPositions`. If this map is missing or corrupt, the position reset will simply skip those entries without additional error handling.

## Examples

### Example 1: Reset UI after level reload
```cpp
// Called after the player restarts a level to ensure UI elements snap back to their original layout.
void onLevelRestart() {
    fixUIObjects();
    // Further logic for restarting level can follow.
}
```

### Example 2: Repair UI after dynamic animations
```cpp
// After a scripted animation temporarily offset UI nodes, restore them.
void onAnimationComplete() {
    fixUIObjects();
    // Proceed with post-animation logic.
}
```

## Notes
- The method iterates over all `GameObject` pointers managed by the current `PlayLayer` using `CCArrayExt`. It only resets objects that have a recorded entry in `m_uiObjectPositions`.
- The recorded positions are accessed via `m_uniqueID`, ensuring that each object is restored exactly to its stored start location.
- After resetting positions, `positionUIObjects()` is called to re-apply any layout logic or offsets the UI system requires.
- Since the implementation mutates UI object positions directly, it should be invoked on the main/UI thread to avoid race conditions.
- No explicit error handling is provided for missing entries; objects without stored positions remain untouched.

# getId

# `getId` Method Documentation

---

## Overview

The `getId` method provides a unique, static identifier for the implementing recorder class. It overrides a base-class virtual function to supply a human-readable or machine-consumable string that represents the recorder’s identity. Because the returned value is a string literal with static storage duration, it is guaranteed to remain valid for the lifetime of the program.

```cpp
[[nodiscard]] const char* getId() const override { return "Internal Recorder"; }
```

---

## Parameters

This method takes **no parameters**.

| Parameter | Type | Description |
| :-------: | :--: | :---------- |
| —         | —    | No input parameters. |

---

## Returns

| Return Type    | Description                                                                                          |
| :------------- | :--------------------------------------------------------------------------------------------------- |
| `const char*`  | A pointer to a null‑terminated, static string literal representing the recorder’s identifier.        |

---

## Exceptions / Errors

This method does **not** throw exceptions and does **not** perform any error checking. It returns a compile‑time constant string literal, so no runtime failures can occur within this function.

---

## Examples

Below are two practical usage examples demonstrating how to retrieve and use the recorder ID in different contexts.

---

### Example 1: Logging the Recorder ID

```cpp
#include <iostream>

// ... assume InternalRecorder is a subclass that implements getId()

InternalRecorder recorder;
std::cout << "Recorder ID: " << recorder.getId() << std::endl;
```

**Output:**
```
Recorder ID: Internal Recorder
```

---

### Example 2: Conditional Logic Based on Recorder ID

```cpp
#include <algorithm>
#include <cstring>
#include <iostream>

// Function that performs an action only for the internal recorder
void processRecorder(const IRecorder& recorder) {
    if (std::strcmp(recorder.getId(), "Internal Recorder") == 0) {
        std::cout << "Processing internal recorder logic..." << std::endl;
        // ... specialized code path
    } else {
        std::cout << "Processing external or unknown recorder type." << std::endl;
    }
}

// Usage
InternalRecorder internalRec;
ExternalRecorder externalRec;  // Another class that overrides getId()

processRecorder(internalRec);
processRecorder(externalRec);
```

---

## Notes

- **`[[nodiscard]]` attribute**:  
  The `[[nodiscard]]` specifier instructs the compiler to emit a warning if the caller ignores the return value. This encourages proper usage of the identifier in client code.
  
- **`override` specifier**:  
  Indicates that this method overrides a virtual function `getId()` from a base interface (e.g., `IRecorder`). The compiler will check signature compatibility.

- **Static storage duration**:  
  The returned pointer refers to a string literal stored in read-only memory. It remains valid throughout the program’s execution; no deallocation or lifetime management is required.

- **Thread Safety**:  
  Since the method simply returns a constant string literal, it is inherently thread-safe and can be called concurrently from multiple threads without synchronization.

---

*End of `getId` documentation.*

# init

# `init`

---

## Overview

The `init` method is an initialization hook that is called once when an object of a derived class is first set up or activated. It provides a place for subclasses to perform any startup configuration, resource acquisition, or one‑time setup logic. This particular override has an empty implementation by default, meaning no initialization is performed unless a subclass provides its own behavior.

---

## Signature

```cpp
void init() override;
```

| Modifier | Return Type | Method Name | Parameters | Qualifiers |
|:--------:|:-----------:|:-----------:|:----------:|:----------:|
| —        | `void`      | `init`      | none       | `override` |

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | No parameters. |

---

## Returns

This method returns no value.

| Return Type | Description            |
|:-----------:|:-----------------------|
| `void`      | No return value.       |

---

## Exceptions / Errors

This default implementation does **not** throw any exceptions. Derived classes may throw exceptions if their custom initialization logic fails. If you override this method, consider documenting any exception guarantees or error codes your implementation may produce.

---

## Examples

Below are two examples demonstrating how `init` might be used in practice.

### Example 1: Overriding in a Derived Class

```cpp
#include "BaseComponent.h"

class NetworkClient : public BaseComponent {
public:
    // Override the init method to set up network resources.
    void init() override {
        // Initialize sockets, configure timeouts, etc.
        socket_ = std::make_unique<Socket>();
        socket_->open("example.com", 443);
        configureTimeouts(5000);
        isInitialized_ = true;
    }

private:
    std::unique_ptr<Socket> socket_;
    bool isInitialized_{false};
};
```

### Example 2: Invoking init Through a Framework

```cpp
#include <memory>
#include "BaseComponent.h"
#include "DatabaseClient.h"
#include "NetworkClient.h"

int main() {
    // Create components
    std::vector<std::unique_ptr<BaseComponent>> components;
    components.emplace_back(std::make_unique<DatabaseClient>());
    components.emplace_back(std::make_unique<NetworkClient>());

    // Initialize all components in a loop
    for (auto& comp : components) {
        comp->init();
    }

    // After init() calls, all components are ready for use
    // ...
    return 0;
}
```

---

## Notes

- **Empty Default Implementation**: The base class (or intermediate class) provides an empty `init()` so that subclasses are not required to call `BaseComponent::init()` if there is no shared initialization logic.
- **Override Requirement**: Marked with `override` to ensure it correctly matches a virtual function in the base class. The compiler will warn if the signature does not match.
- **Threading Considerations**: If subclasses perform multi-threaded initialization, ensure proper synchronization (e.g., mutexes or `std::call_once`) to avoid race conditions.
- **Exception Safety**: If your override performs resource allocation, strive for strong exception safety guarantees. Clean up partially initialized state if an exception is thrown.
- **Order of Calls**: In complex class hierarchies, be mindful of the order in which `init()` is called relative to constructors and other lifecycle hooks (such as `start()`, `configure()`, or `shutdown()`).

---

*End of `init` documentation.*

# lateInit

# `lateInit()`

---

## Overview

`lateInit()` is part of the recorder module’s initialization sequence. It is invoked after the primary systems are up, ensuring that all runtime dependencies (notably the `ffmpeg-api` mod) are loaded before configuring the recorder GUI, default settings, callbacks, and codec options. This method wires up the recorder’s menu tab, initializes persistent configuration values with sensible defaults, and exposes codec and recording presets to the user interface.

---

## Parameters

This method takes **no parameters**.

| Name | Type | Description |
| :--- | :--- | :---------- |
| —    | —    | —           |

---

## Returns

```cpp
void
```

`lateInit()` does not return a value.

---

## Exceptions / Errors

`lateInit()` performs runtime checks but does not throw exceptions directly. Instead, it guards against incompatible environments:

- **Dependency Check Failure**: If the `eclipse.ffmpeg-api` mod is not loaded or is below version 1.2.0, initialization stops silently (with a warning log entry) to avoid starting an unsupported recorder configuration.

No other exceptions are thrown directly by `lateInit()`. Any errors from GUI operations, configuration accessors, or `Recorder` APIs should be handled elsewhere as they are assumed to be safe (or fatal) at this stage.

---

## Examples

### Example 1: Normal Initialization Flow

This example illustrates the recorder plugin loading during application startup:

```cpp
// Called during late initialization phase of the plugin manager
void PluginManager::onLateInit() {
    RecorderPlugin::get()->lateInit();
}
```

If the required `ffmpeg-api` dependency is present and at least version 1.2.0, this call populates the recorder menu tab with buttons, inputs, codec combo, and preset buttons, and sets up configuration defaults.

---

### Example 2: Handling Missing Dependency

```cpp
void PluginManager::onLateInit() {
    RecorderPlugin::get()->lateInit();
    if (!recorderAvailable()) {
        geode::log::warn("Recorder initialization skipped because ffmpeg dependency is missing or outdated.");
    }
}
```

`lateInit()` already logs a warning if `ffmpeg-api` is absent or too old. The caller can additionally inspect the recorder state (e.g., checking `recorderAvailable()`) and react accordingly.

---

## Notes

- **Dependency Verification**: The method ensures the `eclipse.ffmpeg-api` mod is loaded and meets minimum version requirements. If either check fails, it exits early and logs a warning (`ffmpeg-api 1.2.0 or higher required`).
- **Configuration Defaults**: `config::setIfEmpty` is used to populate recorder settings (FPS, endscreen duration, bitrate, resolution, hardware type, colorspace string, etc.) only when those keys are not already set—allowing user overrides to persist.
- **GUI Setup**: Adds recorder controls to the menu tab identified by `"tab.recorder"`:
  - Buttons for starting/stopping recordings (stop button guards against invoking `stop()` while not recording).
  - Input controls for frame rate, endscreen length, bitrate, resolution, and hidden preview toggle.
  - Codec combo box populated from `recorder::Recorder::getAvailableCodecs()` sorted list, with `"libx264"` selected by default.
  - Text input for colorspace arguments.
- **Presets (Desktop-Only)**: When compiled for desktop (`GEODE_IS_DESKTOP`), adds preset buttons to quickly select CPU (`libx264`), NVIDIA (`h264_nvenc` + CUDA), or AMD (`h264_amf` + D3D11VA) configurations.
- **Callback Wiring**: `s_recorder.setCallback(callback);` ensures the recorder’s asynchronous events are handled, and the codec combo updates the `recorder.codecString` config key anytime the selection changes.
- **Commented Hardware Type Combo**: There is a preexisting but disabled block for choosing the hardware acceleration type manually; currently disabled because hardware acceleration is unstable.

This method is critical for setting up the recorder’s interactive controls and ensuring consistent defaults and dependency safety during the final phase of initialization.

---

# levelComplete

# `levelComplete()`

---

## Overview

The `levelComplete()` function marks the current level as finished by performing any base‐class completion logic and updating the local `levelDone` flag. It is typically invoked when the player meets the win conditions for a level (e.g., reaches the goal, defeats the boss, solves the final puzzle).

---

## Declaration

```cpp
void levelComplete();
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| ‑    | ‑    | This function does not accept any arguments. |

---

## Return Value

| Type | Description |
|:----:|:-----------:|
| `void` | Does not return a value. The function’s purpose is to trigger side‑effects (base logic and flagging). |

---

## Exceptions / Error Handling

This function does **not** throw exceptions and does not report errors. Internally, it delegates to `PlayLayer::levelComplete()` which is assumed to handle any required validation or cleanup.

---

## Examples

Below are two practical scenarios in which you might call `levelComplete()`.

---

### Example 1: Basic Level Completion

Call `levelComplete()` when the player reaches the end portal in your subclass of `PlayLayer`.

```cpp
class MyGameLayer : public PlayLayer {
public:
    void onPlayerReachEndPortal() {
        // Trigger base logic and mark the level as done
        levelComplete();
        
        // Optional: display a "Level Complete!" popup
        showLevelCompletePopup();
    }
};
```

---

### Example 2: Overriding and Extending Completion Logic

Override `levelComplete()` to add custom animations and sound effects, then call the base implementation to ensure `levelDone` is set.

```cpp
class BossLevelLayer : public PlayLayer {
public:
    void levelComplete() override {
        // Play a victory animation and sound effect
        playAnimation("BossDefeatCelebration");
        playSoundEffect("victory_fanfare.mp3");

        // Call parent logic and mark completion
        PlayLayer::levelComplete();
        levelDone = true;  // Ensure flag is set for this derived class
    }
};
```

---

## Notes

- **Calls Base Logic**: Internally invokes `PlayLayer::levelComplete()` to execute shared completion routines (e.g., stopping timers, saving progress).
- **Flags Completion**: Sets the member variable `levelDone` to `true`, indicating that the level has been successfully finished.  
- **Consistency**: Always call the base class implementation (`PlayLayer::levelComplete()`) before or after your custom behavior to maintain engine integrity.
- **Thread Safety**: This method is typically called from the main game loop or callback context; avoid invoking it from worker threads unless synchronization is handled externally.
- **Re-entry**: If `levelComplete()` is called multiple times, ensure that repeated calls do not produce unintended side effects in `PlayLayer::levelComplete()`.

---

*End of documentation for `levelComplete()`*

# onModify

# `onModify`

`onModify` is a static helper function that re‑applies hook priorities and toggles a hook based on a runtime configuration setting. It is typically used as a callback whenever your “hide preview” setting changes, ensuring that your hooks are (re)enabled or disabled immediately without restarting the game.

---

## Overview

When your user flips the **recorder.hide-preview** toggle, `onModify` will:

1. **Adjust the hook priority** for `GJBaseGameLayer::update` so that it runs immediately _after_ the standard safe hook priority.
2. **Enable or disable** the hook on `GJBaseGameLayer::visit` according to the new value of the **recorder.hide-preview** setting.

This guarantees that your preview hiding logic is installed at the correct time in the render/update pipeline and can be toggled on‑the‑fly.

---

## Function Signature

```cpp
static void onModify(auto& self);
```

---

## Parameters

| Name | Type     | Description                                                                                         |
|------|----------|-----------------------------------------------------------------------------------------------------|
| self | `auto&`  | A reference to the config‐binding or plugin instance that owns this callback. Used implicitly by the hooking macros to query the new setting value. |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

`onModify` itself does **not** throw any exceptions. However, the underlying hooking macros may:

- **Log an error** if the target function (`GJBaseGameLayer::update` or `GJBaseGameLayer::visit`) cannot be found.
- **Assert** or terminate if hooking prerequisites are not met (depending on your hook library’s configuration).

Be sure to check your log output when developing to confirm hooks succeed.

---

## Examples

### Example 1: Registering `onModify` as a config callback

Below is a typical pattern in a plugin’s initialization code. We bind the `"recorder.hide-preview"` setting to our `onModify` handler so that it automatically reconfigures hooks when the setting changes.

```cpp
// Somewhere in your plugin initialization (e.g. onLoad or constructor)
auto& hidePreviewConfig = this->config->addSetting<bool>(
    "recorder.hide-preview",     // config key
    false,                       // default value
    "Hide in-game camera preview"
);

// Whenever the user toggles recorder.hide-preview, onModify() is called:
hidePreviewConfig.onModify(onModify);

// Also run once at startup to apply the initial state:
onModify(hidePreviewConfig);
```

### Example 2: Manual reconfiguration at runtime

In some cases you may want to force‑reapply the hook logic (for instance, after hot‑reloading your plugin). You can call `onModify` directly:

```cpp
// Suppose `recorderCfg` is your config setting object instance:
extern ConfigSetting<bool> recorderCfg;

// Force re‑apply hooks right now:
onModify(recorderCfg);

// Now the visit-update hooks are set up according to the current config.
```

---

## Notes

- **Hook Macros**  
  - `SAFE_SET_PRIO(target, priority)`: Adjusts the hook priority for the named function (`GJBaseGameLayer::update`) in a safe manner (no double‑hooking).  
  - `HOOKS_TOGGLE(settingKey, ClassName, methodName)`: Reads the boolean setting identified by `settingKey` and installs or removes a hook on `ClassName::methodName` accordingly.

- **Hook Priority**  
  We add `SAFE_HOOK_PRIORITY + 1` to ensure our update hook runs **immediately after** the library’s default hooks. This ordering is critical if you rely on data prepared in earlier hooks.

- **Static Function**  
  Marked `static` so it can be passed as a callback without requiring an object instance.

- **Auto& Self**  
  The `auto& self` parameter convention is common in modern C++ plugin frameworks. It allows the hook‐toggle macros to introspect the config object (or plugin instance) without you having to write boilerplate getter code.

- **Thread Safety**  
  If your configuration system is multi‑threaded, ensure that no other thread is toggling hooks at the exact same time. Most hook libraries serialize install/uninstall internally, but your config layer may need its own locks.

---

*This documentation was generated to help you integrate and maintain the `onModify` callback in your C++ game‐modding environment. Happy hooking!*

# onQuit

# `onQuit()`

---

## Overview

The `onQuit()` method provides a graceful shutdown sequence for a play layer that may be recording. When invoked, it ensures that any ongoing recording session is properly stopped before delegating to the base class’s quit logic (`PlayLayer::onQuit()`). This guarantees that all recording resources are finalized and that the standard teardown steps of the play layer are executed.

---

## Signature

```cpp
void onQuit();
```

---

## Parameters

This function does **not** accept any parameters.

| Name | Type | Description |
| :--- | :--- | :---------- |
| —    | —    | —           |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

`onQuit()` itself does not perform explicit error checking, but the calls it delegates to may throw exceptions:

| Exception Type        | Condition                                                                                                                                 |
| :-------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- |
| `std::runtime_error`  | Thrown by `stop()` if the recorder is not in a state that can be stopped (e.g., was never started or already finalized).                   |
| `std::system_error`   | Thrown by `stop()` if an underlying I/O or threading operation fails during the recording shutdown.                                        |
| (Any thrown by base)  | `PlayLayer::onQuit()` may throw its own exceptions depending on the play‐layer implementation (e.g., resource cleanup failures, assertions). |

> **Tip:** It’s a good practice to catch exceptions around quit logic if you need to log or recover from shutdown errors.

---

## Examples

### Example 1: Default Usage in a Custom Layer

Here’s how you might override `onQuit()` in your own layer subclass, relying on the built‑in behavior to stop recording first and then run the parent quit logic.

```cpp
#include "PlayLayer.h"
#include "RecorderManager.h"

class MyGameLayer : public PlayLayer {
public:
    // Override to insert recording‑stop logic before quitting
    void onQuit() override {
        // Calls RecorderManager::stop() if recording is active,
        // then calls PlayLayer::onQuit() to handle the standard cleanup.
        PlayLayer::onQuit();  // Parent quit handler will be invoked after stop()
    }
};

// Elsewhere in your code, when quitting:
MyGameLayer* layer = new MyGameLayer();
layer->onQuit();
```

### Example 2: Manual Invocation in Application Shutdown

In some applications, you may want to call `onQuit()` directly when the user exits—even if you aren’t subclassing `PlayLayer`. This ensures the recorder is stopped and resources are cleaned up.

```cpp
#include "PlayLayer.h"
#include "RecorderManager.h"

int main() {
    PlayLayer* playLayer = new PlayLayer();
    
    // ... gameplay loop, user starts/stops recording, etc. ...
    
    // Before exiting the process:
    try {
        playLayer->onQuit();
        std::cout << "Layer quit successfully, recording stopped if it was active.\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Error during onQuit: " << ex.what() << "\n";
    }

    delete playLayer;
    return 0;
}
```

---

## Notes

- **Conditional Stop**  
  `onQuit()` checks `s_recorder.isRecording()` internally. It only calls `stop()` if a recording session is in progress, avoiding unnecessary operations or exceptions from repeated stops.

- **Delegation Chain**  
  1. **`stop()`**: Gracefully terminates any active recording (flushes buffers, closes files, releases hardware).  
  2. **`PlayLayer::onQuit()`**: Executes the standard layer‐shutdown sequence (unloads resources, notifies listeners, etc.).

- **Thread Safety**  
  If your recorder supports multithreaded start/stop, ensure proper synchronization around calls to `onQuit()`, especially if recording may be stopped from multiple threads concurrently.

- **Idempotence**  
  Repeated calls to `onQuit()` should be safe if `stop()` is idempotent or guarded by `s_recorder.isRecording()`. However, always consult your recorder’s implementation to confirm idempotence or handle exceptions accordingly.

- **Resource Cleanup**  
  After `onQuit()` completes, no further recording or play‐layer operations should be attempted on that instance. If you need to restart recording or reuse the layer, you must create a fresh instance and call appropriate initialization methods.

---

*End of `onQuit()` documentation.*

# resetLevel

# `resetLevel`

---

## Overview

The `resetLevel` method reinitializes the state of the current play layer to prepare for restarting or replaying a level. Specifically, it clears internal flags (`levelDone` and `popupShown`) and then delegates to the base class (`PlayLayer`) implementation of `resetLevel` to handle any additional reset logic defined at the parent level.

---

## Method Signature

```cpp
void resetLevel();
```

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This method takes no parameters. |

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `void`      | This method does not return a value. |

---

## Exceptions / Errors

This method does **not** throw any exceptions or error codes. All state changes are internal and guaranteed to succeed under normal operation.

---

## Usage Examples

### Example 1: Restarting the Level on a Button Tap

In your scene or layer subclass, you might wire up a “Restart” button to call `resetLevel()`:

```cpp
// Inside your custom layer class (inherits from PlayLayer)
void GamePlayLayer::onRestartButtonPressed(cocos2d::Ref* sender)
{
    // Reset all flags and invoke the base reset logic
    resetLevel();
}
```

### Example 2: Delay Reset After “Level Complete” Popup

You can schedule a delayed reset—e.g., after showing a “Level Complete” popup—to give players time to absorb feedback:

```cpp
void GamePlayLayer::onLevelComplete()
{
    popupShown = true;
    showLevelCompletePopup();

    // Schedule resetLevel() to execute in 2 seconds
    scheduleOnce([this](float){
        resetLevel();
    }, 2.0f, "Delayer_ResetLevel");
}
```

---

## Notes

- **Inheritance**: This method is intended to override or extend `PlayLayer::resetLevel()`. It must call the parent class’s `resetLevel()` at the end to ensure any core reset logic in `PlayLayer` is executed.
- **Internal Flags**:
  - `levelDone` – Marks whether the current level has been completed. Resetting it to `false` allows the level to be replayed.
  - `popupShown` – Indicates if any end-of-level popup has been displayed. Resetting it to `false` ensures popups can show again during a replay.
- **Thread Safety**: Invoke this method on the main/game thread. Cocos2d-x scene graph and scheduler operations are not generally thread-safe.
- **Extensibility**: If your subclass introduces additional state (e.g., score multipliers, custom timers, UI overlays), extend `resetLevel()` to clear that state as well—but always call `PlayLayer::resetLevel()` last.
- **No Side Effects on Other Layers**: This call only affects the instance on which it is invoked. Other layers or scenes remain untouched.

---

*End of documentation for `resetLevel()`*

# restoreWinSize

```markdown
# `restoreWinSize`

## Overview
`restoreWinSize` is a utility function that reverts the Cocos2d-x rendering context to a previously saved design resolution and scaling factors. It is typically used after temporarily modifying the resolution or scale for specific scenes or features (e.g., cutscenes, popups, or device-specific adaptations) to ensure the rest of the application continues rendering with the expected dimensions and DPI scaling.

The function checks whether a stored resolution (`oldDesignResolution`) is valid, and if so, it reinstates both the director’s logical window size and the EGL view’s design resolution and scale factors (`m_fScaleX` and `m_fScaleY`). This keeps rendering consistent with the application's intended layout after any temporary adjustments.

## Parameters
This function takes no parameters.

## Returns
- `void`  
  No value is returned.

## Exceptions / Errors
- No explicit exception handling is performed.
- The function guards against invalid restoration requests by ensuring `oldDesignResolution.width` and `oldDesignResolution.height` are non-zero before touching the director or view state. If either dimension is zero, the function exits silently and no restoration occurs.

## Examples

### Example 1: Restoring after a cutscene resolution tweak
```cpp
void showCinematic() {
    // Temporarily set a wide-screen resolution for the cinematic
    customScaleToWidescreen();
    playCinematic();

    // Restore the original resolution once the cinematic ends
    restoreWinSize();
}
```

### Example 2: Returning to default layout after device-specific adjustments
```cpp
void onDeviceRotation() {
    saveCurrentResolution();  // store in oldDesignResolution
    applyRotationSpecificResolution();

    // ... later, when returning to the standard UI ...
    restoreWinSize();
}
```

## Notes
- `oldDesignResolution` and `originalScreenScale` must be defined in the containing scope (likely as member variables) and populated before calling this function. Otherwise, no restoration occurs.
- The function directly manipulates internal director (`CCDirector::m_obWinSizeInPoints`) and view (`CCEGLView`) members, so it assumes the Cocos2d-x runtime is initialized and that these pointers are valid.
- Scaling is restored by writing to `CCEGLView::m_fScaleX` and `m_fScaleY`, ensuring touch/input mappings remain consistent with the visual output.
```

# start

# `start`

## Overview
`start` initializes the automatic level render workflow. It verifies that a `PlayLayer` exists, prepares timing flags, configures the render directory/FFmpeg settings, adjusts the game’s design resolution and screen scaling to match the target render resolution, and finally hands control to the recorder (`s_recorder`). In short, it transitions the running level into a “rendering session” with custom output settings.

## Parameters
This method takes **no explicit parameters**, but it relies on several global/stateful objects being available:

| Name | Type | Description |
|------|------|-------------|
| `PlayLayer` | `PlayLayer*` (retrieved via `utils::get<PlayLayer>()`) | The active layer representing the currently playing level. Must be loaded before `start` is invoked. |
| `s_recorder` | `Recorder` (singleton/extern) | Must be initialized; `start` configures its `m_renderSettings` and triggers recording. |
| `config::get<>()` | Config system accessor | Used to pull user-defined rendering preferences (bitrate, fps, resolution, codec, etc.). |

## Returns
- **Type:** `void`  
- **Description:** Does not return a value. However, in failure scenarios (e.g., missing `PlayLayer`, filesystem errors) it early-exits after displaying an error `Popup`, so the rendering process is aborted.

## Exceptions / Errors
- If `utils::get<PlayLayer>()` returns `nullptr`, the method silently returns without further action.
- Directory creation may fail (e.g., due to permissions). When `std::filesystem::create_directories` reports an error, a localized error popup is shown via `Popup::create`, and the method returns without starting the recorder.
- Assumes `geode::Mod::get()` and `geode::utils::getDisplayFactor()` are valid; if they are not initialized, behavior is undefined (but such cases should not occur in the expected application lifecycle).

## Examples

### Example 1: Starting a Render During Gameplay
```cpp
void triggerRender() {
    if (!utils::get<PlayLayer>()) {
        log("Cannot start render: no active PlayLayer.");
        return;
    }

    // The config values (resolution, fps, etc.) are loaded from the mod's settings.
    start(); // Prepares directories, adjusts resolution, and starts the recorder.
}
```

### Example 2: Re-render After Adjusting Settings
```cpp
void onSettingsChanged() {
    // Update config::values externally (e.g., new codec or bitrate).
    // Reset any state that might interfere with the render session.
    s_recorder.reset();

    // Re-run start to rebuild the output path, recalc screen scale, and start recording with the new settings.
    start();
}
```

## Notes
- The function trims the level name to create a safe directory and filename, removing `/` and `\` characters and collapsing duplicate whitespace with `trimString`. The final file is named `"<LevelName> - <LevelID>.mp4"` inside `geode::Mod::get()->getSaveDir()/renders/`.
- Render settings (bitrate, fps, resolution, codec, hardware acceleration, colorspace, vertical flip) are pulled from the mod’s configuration and applied directly onto `s_recorder.m_renderSettings`.
- To ensure pixel-perfect output, the function recalculates the design resolution and screen scale based on the desired render resolution and the current Retina scaling factor (via `geode::utils::getDisplayFactor()`).
- When the computed `newDesignResolution` differs from the current one, `applyWinSize()` is called to update the EGL view and director, followed by `fixUIObjects()` to restore UI positions that might rely on the previous layout.
- `s_recorder.start()` is triggered only after all validation and configuration succeed. If any step fails (e.g., render directory creation error), the function exits before recorder startup, safeguarding against half-configured sessions.

# stop

```markdown
# `stop()`

## Overview
The `stop()` method is a simple wrapper that halts the currently running recorder instance (`s_recorder`). It delegates the stop operation to the underlying recorder implementation, ensuring that any ongoing capture or recording session is cleanly terminated.

---

## Parameters
This function does not take any parameters.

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
The `stop()` method itself does not catch or handle exceptions. Any errors raised by the underlying recorder implementation will propagate to the caller. Possible scenarios include:

| Exception Type       | Condition                                                                     |
| -------------------- | ----------------------------------------------------------------------------- |
| `std::runtime_error` | Thrown if the recorder fails to stop due to an I/O error or device unavailability. |
| `std::logic_error`   | Thrown if `stop()` is called in an invalid state (e.g., when nothing is recording). |

*Note:* The exact exception types depend on the implementation of `s_recorder.stop()`.

---

## Examples

### Example 1: Basic Usage
```cpp
#include "AudioRecorderManager.h"

int main() {
    // Start recording audio
    AudioRecorderManager::instance().start("output.wav");
    
    // ... capture some audio for 5 seconds ...
    
    // Stop the recorder
    AudioRecorderManager::instance().stop();
    return 0;
}
```

### Example 2: Error Handling
```cpp
#include <iostream>
#include <stdexcept>
#include "AudioRecorderManager.h"

int main() {
    try {
        // Attempt to stop the recorder even if it might not be running
        AudioRecorderManager::instance().stop();
        std::cout << "Recorder stopped successfully.\n";
    }
    catch (const std::logic_error& e) {
        std::cerr << "Logic error when stopping recorder: " << e.what() << "\n";
    }
    catch (const std::runtime_error& e) {
        std::cerr << "Runtime error when stopping recorder: " << e.what() << "\n";
    }
    return 0;
}
```

---

## Notes
- **Delegation:** Internally, this method simply calls `s_recorder.stop()`. All state management and cleanup logic live in the recorder implementation.
- **Thread Safety:** Ensure that no other thread is invoking `start()`, `pause()`, or additional recorder operations concurrently, unless the recorder implementation itself is thread-safe.
- **Idempotency:** Depending on `s_recorder`’s design, calling `stop()` multiple times may throw an exception or be a no-op. Always consult the recorder’s API to understand its state model.
- **Resource Management:** Once stopped, resources such as file handles or device contexts are typically released. To resume recording, a new `start()` call is required.
```

# trimString

# `trimString`

```cpp
#include <string>
#include <algorithm>
#include <ranges>
#include <cctype>

inline void trimString(std::string& str) {
    str.erase(
        std::ranges::unique(
            str,
            [](char a, char b) {
                return std::isspace(static_cast<unsigned char>(a))
                    && std::isspace(static_cast<unsigned char>(b));
            }
        ).begin(),
        str.end()
    );
}
```

---

## Overview

`trimString` normalizes whitespace in a given `std::string` by collapsing any sequence of consecutive whitespace characters (spaces, tabs, newlines, etc.) into a single instance. The operation is performed **in place** and does **not** remove whitespace entirely—only reduces runs of whitespace to one character.

---

## Parameters

| Name | Type           | Description                                              |
|:----:|:--------------:|:---------------------------------------------------------|
| str  | `std::string&` | The string to be processed. Consecutive whitespace runs within this string will be collapsed. |

---

## Returns

**Return Type:** `void`  
This function does not return a value; it modifies the input string directly.

---

## Exceptions / Errors

While `trimString` itself does not explicitly throw exceptions, the following may occur:

- **`std::bad_alloc`**: If memory allocation fails during the call to `erase`.
- **Undefined Behavior**: Calling `std::isspace(char)` with a negative `char` (on platforms where `char` is signed) is undefined. This implementation casts to `unsigned char` to avoid that issue.

---

## Examples

### Example 1: Collapsing Spaces and Tabs

```cpp
#include <iostream>
#include <string>

int main() {
    std::string text = "This   is   \t a    test.";
    trimString(text);
    std::cout << '[' << text << ']'
              << "  // Outputs: [This is \t a test.]" << std::endl;
    return 0;
}
```

### Example 2: Collapsing Multiple Newlines

```cpp
#include <iostream>
#include <string>

int main() {
    std::string logMessage = "Line1\n\nLine2\n\n\nLine3";
    trimString(logMessage);
    std::cout << ">>>\n" << logMessage << "\n<<<" << std::endl;
    // Outputs:
    // >>>
    // Line1
    // Line2
    // Line3
    // <<<
    return 0;
}
```

---

## Notes

- **C++20 Required**: Leverages `<ranges>` and `std::ranges::unique`.
- **Whitespace Definition**: Uses `std::isspace`, which considers all C locale whitespace characters (`' '`, `'\t'`, `'\n'`, `'\v'`, `'\f'`, `'\r'`).
- **Safety**: To avoid undefined behavior when calling `std::isspace` on potentially negative `char` values, the characters are cast to `unsigned char`.
- **In-Place Modification**: No additional string is created; the input `str` is modified directly.
- **No Trimming of Ends**: Leading and trailing whitespace are **not** removed entirely—only consecutive runs are collapsed. If full trimming of ends is required, consider combining with `std::string::erase`/`find_first_not_of` or a dedicated trim utility.

# update

# `update`

## Overview
`update` is a frame-advancement helper that integrates the standard Cocos2d-x scheduler (`CCScheduler`) with the application’s custom recording subsystem (`s_recorder`). It forwards the delta time (`dt`) to the scheduler during normal execution, but when a recording session is active it overrides the timing and temporarily adjusts the EGL view to match the recorder’s desired resolution and frame rate before updating the scheduler. After the scheduler runs with the recording time-step, it restores the previous window size so that the rest of the engine continues to use the original configuration.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `dt` | `float` | The delta time (in seconds) since the last frame. When a recording session is active, this value is ignored in favor of a frame rate derived from the recorder configuration. |

## Returns
- **Type:** `void`  
- **Description:** This function does not return a value; it simply triggers `CCScheduler::update` with the appropriate delta time and manages temporary window sizing when needed.

## Exceptions / Errors
- The method does **not** throw exceptions.
- All dependent singletons (e.g., `config`, `utils`, `CCScheduler`) must be valid and initialized; otherwise, undefined behavior may result, but no explicit error is raised within `update`.
- If the computed recorder frame rate is less than 1, it is clamped to `1` to avoid division by zero.

## Examples

### Example 1: Normal Frame Update
```cpp
void GameScene::tick(float dt)
{
    // Regular update path: no recording, so dt is passed through unchanged.
    update(dt);
    // Other game logic follows...
}
```

### Example 2: Recording Session, Forced Frame Rate
```cpp
void RecordingManager::onFrame()
{
    // When s_recorder.isRecording() == true, update() overrides dt to match recorder FPS/TPS.
    float engineDt = cocos2d::CCDirector::sharedDirector()->getDeltaTime();
    update(engineDt); // applyWinSize + scheduler update + restoreWinSize are invoked internally
}
```

## Notes
- `s_recorder.isRecording()`: When recording is active, the function:
  1. Fetches `recorder.fps` from the configuration (defaulting to `60` and clamping it to `>= 1`).
  2. Retrieves the current TPS (`ticks per second`) via `utils::getTPS()` to synchronize logic updates with the rendering rate.
  3. Overrides `dt` to `1 / framerate` and scales it by `framerate / tps`, ensuring consistent pacing for the scheduler.
  4. Temporarily calls `applyWinSize()` before `CCScheduler::update(dt)` and `restoreWinSize()` after so that the renderer matches the recorder’s designed resolution and scale during the frame.

- When recording is not active, the original `dt` parameter is passed through untouched, avoiding any unnecessary adjustments to the EGL view.

- `applyWinSize()` / `restoreWinSize()` must themselves be implemented correctly and rely on a stored design resolution/scale. Any mismatches in the global state they depend on can lead to visual artifacts if not managed carefully.

- Threading: `update` (and the functions it calls) must run on the main thread where the Cocos2d-x Director and EGL view are valid.

# update

# `update`

```cpp
void update(float dt) override;
```

---

## Overview

`update` is an override of the base game‐layer’s per‐frame logic that integrates frame‐based video recording. When a recording session is active, it:

1. Enforces a target frames‑per‑second (FPS) by accumulating elapsed time (`dt`) and capturing frames at regular intervals.
2. Applies any configured time‑warp (slow‑motion or speed‑up) to the capture rate.
3. Monitors level completion and, after a configurable “end‐screen” delay, stops the recorder and shows a completion popup.
4. Defers to the standard `GJBaseGameLayer::update(dt)` behavior whenever recording is inactive or once finalization has occurred.

---

## Parameters

| Name | Type   | Description                                     |
| :--- | :----- | :---------------------------------------------- |
| dt   | `float` | Delta time in seconds since the last frame.     |

---

## Returns

```cpp
void
```

This function does not return a value. Internally, it may early‑return from the override by invoking `GJBaseGameLayer::update(dt)`.

---

## Exceptions / Errors

`update` does not explicitly throw exceptions. However, the following underlying calls might:

| Source                                       | Potential Issue                                                                           |
| :------------------------------------------- | :---------------------------------------------------------------------------------------- |
| `config::get<...>`                           | If configuration infrastructure is unavailable or corrupted, a lookup might fail.         |
| `eclipse::config::set<...>`                  | If the config registry is locked or in an invalid state.                                  |
| `s_recorder.captureFrame()`                  | If the recorder’s I/O or GPU context fails during frame grab.                             |
| `DSPRecorder::get()->tryUnpause(...)`        | If the audio subsystem cannot resume due to internal errors.                               |
| `stop()` / `endPopup()`<sup>†</sup>           | Any exceptions documented by those helper methods (see their respective docs).            |

<sup>†</sup> See **Dependency Documentation** for `stop()` and `endPopup()`.

---

## Examples

### Example 1: Basic Game Loop with Recording Enabled

In this example, we simulate a simple game loop where the recording is active. The `update` method will automatically capture frames at the configured FPS and handle end‑of‑level behavior.

```cpp
#include "MyRecordingGameLayer.h"
#include "RecorderManager.h"

// Assume MyRecordingGameLayer inherits from GJBaseGameLayer and uses the `update` override.
int main() {
    MyRecordingGameLayer layer;
    layer.onEnter();                   // Initialize the layer and recorder.
    RecorderManager::start();          // Begin the recording session.

    // Simulate a 60 FPS game loop for 10 seconds
    const float targetFPS = 60.f;
    const float dt = 1.f / targetFPS;
    for (int i = 0; i < int(10.f * targetFPS); ++i) {
        layer.update(dt);               // Internally captures frames every 1/60th of a second.
        // ... other game logic ...
    }

    // The layer.update call will automatically stop() and endPopup()
    // once the level ends and the end-screen delay has elapsed.
    return 0;
}
```

### Example 2: Custom FPS, Time‑Warp, and End‑Screen Delay

Here we override the default settings to record at 30 FPS, enable a 2× slow‑motion effect, and extend the post‑level “end‑screen” display to 8 seconds.

```cpp
#include "MyRecordingGameLayer.h"
#include <eclipse/config.hpp>

int main() {
    // Customize recording parameters before starting
    eclipse::config::set<float>("recorder.fps", 30.f);
    eclipse::config::set<float>("recorder.endscreen", 8.f);

    MyRecordingGameLayer layer;
    layer.onEnter();
    RecorderManager::start();

    // Simulate a game loop where the game itself runs at normal speed,
    // but recording happens at half speed (time warp = 0.5).
    layer.getGameState().m_timeWarp = 0.5f;

    while (!layer.isLevelComplete()) {
        float dt = layer.calculateDeltaTime();
        layer.update(dt);
        // ... actual game update and rendering ...
    }

    // Once levelComplete is true, update(dt) will wait the configured 8 seconds,
    // then call stop() and endPopup() for you.
    return 0;
}
```

---

## Notes

- **Early Exit Conditions**  
  - If recording is **not** active (`!s_recorder.isRecording()`) or the level hasn’t started (`m_gameState.m_currentProgress <= 0`), the method simply delegates to `GJBaseGameLayer::update(dt)` without capturing.
  - After the level is done, it waits for an **end-screen** timer (default **5 s**) before invoking `stop()` and `endPopup()` one last time.
- **Frame‑Rate Enforcement**  
  - Reads `recorder.fps` (default **60 FPS**) and uses the game’s `m_timeWarp` factor to compute `frameDt = (1 / fps) * timeWarp`.
  - Accumulates any leftover time (`extraTime`) to ensure smooth and consistent capture intervals.
- **Global TPS Bypass**  
  - Immediately after confirming a recording session, it sets `global.tpsbypass.toggle = true` to keep the game’s ticks/unprocessed frames in sync with the recorder.
- **Audio Synchronization**  
  - Calls `DSPRecorder::get()->tryUnpause(totalTime)` each frame, ensuring the audio recorder resumes at the correct timestamp.
- **Threading & Performance**  
  - Capturing frames can be I/O or GPU intensive; ensure the recorder backend and game loop can handle occasional hitches without dropping critical game logic.
- **Idempotence**  
  - Repeated calls to `update(dt)` before and after recording start/stop are safe, as the logic gates all capture behavior behind `s_recorder.isRecording()` and `levelDone` checks.

---

*End of `update` documentation.*

# visit

# `visit()`

```cpp
void visit();
```

---

## Overview

The `visit()` method is an override of the drawing/traversal routine in a subclass of `ShaderLayer`. It ensures that, when a global recorder (`s_recorder`) is actively recording, the content is flipped vertically (Y‑axis inversion) before invoking the base class’s `visit()` and then restored to its original scale. When no recording is in progress, it simply delegates to `ShaderLayer::visit()` without modifying any transforms.

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                 |
|-------------|---------------------------------------------|
| `void`      | Does not return a value. Performs drawing.  |

---

## Exceptions / Errors

This function does not throw exceptions under normal operation. Potential error scenarios include:

- **Invalid `s_recorder` state**:  
  If `s_recorder` is not properly initialized or in an inconsistent state, `isRecording()` may produce undefined behavior.
- **Transform overflow**:  
  Extremely large or small scale values (outside reasonable float/double range) could lead to floating-point overflow or precision loss. However, this method only sets the scale to `-1` or `1`, so it is inherently safe.

---

## Usage Examples

### Example 1: Regular Rendering (No Recording)

When the recorder is not active, calling `visit()` simply delegates to the base `ShaderLayer` implementation:

```cpp
// Somewhere in your rendering loop:
if (!s_recorder.isRecording()) {
    myShaderLayer.visit();  // Renders normally without flipping
}
```

### Example 2: Recording Mode (Vertical Flip)

When `s_recorder` is recording, `visit()` flips the layer vertically, performs the traversal/render, and then restores the original scale:

```cpp
// Begin recording (internally sets s_recorder to recording state)
s_recorder.startRecording();

// Later in the draw/update cycle:
myShaderLayer.visit();  
// Internally does:
//   setScaleY(-1);      // Flip Y
//   ShaderLayer::visit(); // Draws flipped content
//   setScaleY(1);       // Restore original Y scale

// End recording
s_recorder.stopRecording();
```

---

## Notes

- **Y‐Axis Inversion**  
  - `setScaleY(-1)` flips the coordinate system along the Y‑axis, effectively mirroring the layer vertically.
  - After drawing, `setScaleY(1)` restores the original scale so subsequent operations are unaffected.
- **Delegation to Base Class**  
  - Calling `ShaderLayer::visit()` invokes the standard visit/draw logic, ensuring any custom shaders or child nodes are processed correctly.
- **Reentrancy & Nesting**  
  - If nested calls to `visit()` occur while recording, each invocation independently flips and restores the Y scale. Ensure that no other code path changes the scale unexpectedly.
- **Performance Impact**  
  - The extra conditional check and two quick scale assignments introduce minimal overhead. It is suitable for real-time rendering scenarios.
- **Thread Safety**  
  - If your application is multi-threaded and `s_recorder` is shared across threads, ensure that calls to `isRecording()`, `startRecording()`, and `stopRecording()` are properly synchronized.

---

*End of `visit()` documentation.*

# visit

# `visit`

```cpp
// In your subclass of GJBaseGameLayer
void visit() override {
    if (s_recorder.isRecording() && !capturing) 
        return;
    GJBaseGameLayer::visit();
}
```

---

## Overview

The `visit` method is an override of the `GJBaseGameLayer::visit()` routine. It conditionally suppresses the normal rendering pass when a global recorder is actively recording, unless this layer has explicitly been marked for capture. This allows you to:

- **Skip drawing** of non‑essential layers during video recording (improving performance).  
- **Include only selected layers** in the final capture by toggling the `capturing` flag on those layers.

---

## Declaration

```cpp
virtual void visit() override;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| _None_    | —    | —           |

---

## Return Value

| Return Type | Description              |
|-------------|--------------------------|
| `void`      | No return value.         |

---

## Exceptions / Error Handling

This function does **not** throw C++ exceptions under normal operation. Ensure that:

- `s_recorder` is properly initialized before calling `visit()`.
- The flag `capturing` is declared and initialized in your subclass.

---

## Usage Examples

### Example 1: Basic Layer Override

In this example, we create a custom game layer that will automatically skip rendering whenever the recorder is active _and_ the layer’s `capturing` flag is `false`.

```cpp
class MyGameLayer : public GJBaseGameLayer {
public:
    bool capturing = false;  // Default: do not capture

    void visit() override {
        // If we're recording but not capturing this layer, skip drawing
        if (s_recorder.isRecording() && !capturing)
            return;

        // Otherwise, perform the normal render pass
        GJBaseGameLayer::visit();
    }
};
```

### Example 2: Toggling the Capture Flag at Runtime

Here’s how you might toggle which layers get drawn during a recording session:

```cpp
// Assume layer1 and layer2 are pointers to your custom layers:
auto layer1 = new MyGameLayer();
auto layer2 = new MyGameLayer();

// Start recording
s_recorder.startRecording();

// Only capture layer1 in the recording:
layer1->capturing = true;
layer2->capturing = false;

// Both layers' visit() get called by the scene graph,
// but layer2 will skip its rendering pass.
scene->addChild(layer1);
scene->addChild(layer2);

// ...later, stop recording
s_recorder.stopRecording();
```

---

## Notes

- **`s_recorder`**  
  A (typically singleton) recorder object providing:
  ```cpp
  bool isRecording() const;
  void startRecording();
  void stopRecording();
  ```
- **`capturing` flag**  
  A boolean member in your layer class. When `true`, the layer will still be drawn even if a recording session is active.
- **Performance considerations**  
  Suppressing unnecessary draw calls can significantly reduce CPU/GPU load during video capture, resulting in smoother frame rates and lighter output files.
- **Order of operations**  
  Always call the base class’s `visit()` method (`GJBaseGameLayer::visit()`) to maintain the normal rendering pipeline when you do want the layer to draw.
- **Thread safety**  
  Ensure all recorder operations (`startRecording`, `stopRecording`, and `isRecording`) are invoked on the same thread that drives the rendering loop.

---

*Document version: 1.0 · Last updated: 2023-10-20*