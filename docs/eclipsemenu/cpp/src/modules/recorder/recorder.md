# captureFrame

# `Recorder::captureFrame`

Captures the next frame for recording by synchronizing with the render pipeline. This method ensures the previous frame has finished processing before initiating a new frame capture. If recording is inactive, the call returns immediately without side effects.

---

## Overview

The `captureFrame` method performs the following steps:

1. **Synchronization**: Waits until the previous frame is fully processed to avoid race conditions.
2. **Recording Check**: Verifies that recording is currently active.
3. **Frame Capture**: Invokes the render‐texture’s capture function, passing in the current play layer, frame index, and a synchronization primitive for the next frame.

This ensures smooth, frame‐accurate video or screenshot output without dropping frames or corrupting data.

---

## Declaration

```cpp
void Recorder::captureFrame();
```

---

## Parameters

This method takes **no** explicit parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| —    | —    | —           |

---

## Returns

| Return Type | Description                                  |
|:------------|:---------------------------------------------|
| `void`      | No return value. Side effects on `m_renderTexture`. |

---

## Exceptions / Errors

Although `captureFrame` itself does not throw exceptions, underlying calls may raise errors:

| Source                          | Possible Error                | Description                                                        |
|:--------------------------------|:------------------------------|:-------------------------------------------------------------------|
| `m_frameReady.wait_for(false)`  | Timeout / SynchronizationErr  | If waiting for the previous frame to finish fails or times out.    |
| `m_renderTexture.capture(...)`  | `std::runtime_error` (or custom) | If the render texture is invalid, out of memory, or capture fails. |

> **Note:** Handle exceptions from the rendering subsystem or synchronization primitives in higher‐level code to ensure robust error recovery.

---

## Examples

### Example 1: Basic Recording Loop

```cpp
#include "Recorder.h"

int main() {
    Recorder recorder;
    recorder.start();           // Begin recording (initializes m_recording = true)

    // Main loop: capture frames at 60 FPS
    while (recorder.isRecording()) {
        // Perform game update & rendering...
        recorder.captureFrame();  // Synchronizes and captures the next frame
        std::this_thread::sleep_for(std::chrono::milliseconds(16)); // ~60 FPS
    }

    recorder.stop();            // Clean up and finalize recording
    return 0;
}
```

### Example 2: Tied to a Render Callback

```cpp
// Suppose we have a custom render loop calling onFrameRendered()
void onFrameRendered() {
    static Recorder recorder;
    static bool initialized = false;

    if (!initialized) {
        recorder.start();
        initialized = true;
    }

    // Rendering for this frame is done; capture it if recording
    recorder.captureFrame();
    
    // Stop after 300 frames (~5 seconds at 60 FPS)
    if (recorder.getFrameCount() >= 300) {
        recorder.stop();
    }
}
```

---

## Notes & Implementation Details

- **Synchronization Primitive (`m_frameReady`)**  
  - Uses a condition variable or similar wait mechanism to block until the previous frame’s processing/callback marks the condition ready.
  - Prevents overlapping calls to `m_renderTexture.capture()`, ensuring frames are captured in order.

- **Recording Flag (`m_recording`)**  
  - A boolean guard that allows early exit if recording has been paused or stopped.
  - Calling `captureFrame` when `_recording == false` is a no‐op (zero overhead).

- **Render Texture Capture**  
  - The call `m_renderTexture.capture(utils::get<PlayLayer>(), m_currentFrame, m_frameReady);`:
    - **`utils::get<PlayLayer>()`**: Retrieves the current render target (game layer).
    - **`m_currentFrame`**: Index or timestamp for naming/ordering frames.
    - **`m_frameReady`**: Passed by reference so that the capture callback can signal readiness for the **next** frame.

- **Threading Considerations**  
  - Calling `wait_for(false)` on the main thread can introduce stalls; consider offloading capture to a dedicated thread if stuttering occurs.
  - Ensure your render‐pipeline callback signals `m_frameReady` exactly once per frame to avoid deadlocks.

- **Performance Tips**  
  - Preallocate or reuse buffers in `m_renderTexture` to minimize heap allocations.
  - If capturing video, consider batching frames or using an asynchronous encoder to reduce main‐thread load.

---

*Document last updated: 2023‑11‑20*

# getAvailableCodecs

# `Recorder::getAvailableCodecs`

Retrieves the list of all codecs supported by the underlying FFmpeg recorder implementation.

---

## Overview

`Recorder::getAvailableCodecs` is a simple, zero‑argument convenience wrapper around the FFmpeg recorder’s static query method. It returns a `std::vector<std::string>` containing the names of every codec that FFmpeg supports for encoding/decoding in the current build. This allows client code to discover and present codec options at runtime without dealing directly with FFmpeg’s C API.

---

## Syntax

```cpp
std::vector<std::string> Recorder::getAvailableCodecs();
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type                          | Description |
|:-----------------------------:|:-----------:|
| `std::vector<std::string>`    | A list of codec names (e.g., `["h264", "hevc", "vp9", ...]`) supported by the FFmpeg recorder. If no codecs are available, the returned vector will be empty. |

---

## Exceptions / Errors

This method itself does not perform error handling; any exceptions thrown by the underlying FFmpeg recorder query will propagate to the caller. Common exceptions include:

- **`ffmpeg::Exception`**  
  Thrown if the FFmpeg library fails to enumerate codecs (e.g., initialization failure, unsupported build flags).
- **`std::bad_alloc`**  
  Thrown if memory allocation for the returned `std::vector` or its contents fails.

---

## Examples

### Example 1. Print all available codecs to standard output

```cpp
#include <iostream>
#include "Recorder.hpp"

int main() {
    try {
        Recorder recorder;
        auto codecs = recorder.getAvailableCodecs();

        std::cout << "Supported codecs (" << codecs.size() << "):\n";
        for (const auto &codecName : codecs) {
            std::cout << "  - " << codecName << "\n";
        }
    }
    catch (const ffmpeg::Exception &ex) {
        std::cerr << "FFmpeg error while fetching codecs: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }
    catch (const std::exception &ex) {
        std::cerr << "Unexpected error: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

### Example 2. Filter and select a specific codec

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include "Recorder.hpp"

int main() {
    Recorder recorder;
    auto codecs = recorder.getAvailableCodecs();

    const std::string preferred = "h264";
    if (std::find(codecs.begin(), codecs.end(), preferred) != codecs.end()) {
        std::cout << "Preferred codec \"" << preferred << "\" is available.\n";
        // You can now pass "h264" to Recorder::setCodec() or similar.
    } else {
        std::cout << "Preferred codec \"" << preferred << "\" is not supported.\n";
        // Fallback logic...
    }

    return 0;
}
```

---

## Notes

- **Wrapper Implementation**  
  This method simply forwards the call to `ffmpeg::Recorder::getAvailableCodecs()`. No caching or filtering is applied here; each invocation queries FFmpeg’s internal registry anew.
- **Thread Safety**  
  FFmpeg itself is generally thread‑safe when properly initialized. However, concurrent calls to `getAvailableCodecs()` should be guarded if other parts of your application reconfigure FFmpeg at runtime.
- **Portability**  
  The exact set of returned codecs depends on how FFmpeg was built (enabled/disabled libraries, external dependencies, platform-specific constraints). The results may vary between operating systems and FFmpeg versions.
- **Performance**  
  Enumerating codecs is relatively fast but not free—avoid calling this method in tight loops. Cache the results in your application if you only need them once per session.

---

*End of documentation.*

# getRecordingDuration

```markdown
# `Recorder::getRecordingDuration`

Returns the human‑readable duration of the last recording session.

---

## Overview

`getRecordingDuration` is a constant member function of the `Recorder` class that converts the recorded time (stored internally in nanoseconds) into a formatted string (hours, minutes, seconds, …) by delegating to `utils::formatTime(double seconds)`.  

This method is typically called after stopping the recording to retrieve a user‑friendly representation of how long the recording lasted.

---

## Signature

```cpp
// In Recorder.h
class Recorder {
public:
    // ...
    std::string getRecordingDuration() const;
    // ...
};
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:-----|:------------|
| —    | —    | No input parameters. |

---

## Returns

| Return Type     | Description                                                                                  |
|:---------------:|:---------------------------------------------------------------------------------------------|
| `std::string`   | A string representing the formatted duration of the last recording session.                  |

The exact format of the returned string (for example, `"HH:MM:SS"`, `"MM:SS"`, etc.) is determined by `utils::formatTime(double seconds)`.

---

## Exceptions / Errors

This function itself does not throw. However, be aware of:

| Exception                     | Condition                                                                                                     |
|:-----------------------------:|:--------------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`              | If memory allocation fails inside `std::string` or `utils::formatTime`.                                        |
| (Any exception from `utils::formatTime`) | If `utils::formatTime` is documented to throw (e.g., on invalid input).                                       |

---

## Examples

### 1. Typical Usage: Start → Stop → Query Duration

```cpp
#include "Recorder.h"
#include <iostream>

int main() {
    Recorder recorder;

    // Begin recording
    recorder.start();

    // ... do some recording work ...
    
    // Stop recording
    recorder.stop();

    // Get and print the formatted duration
    std::string duration = recorder.getRecordingDuration();
    std::cout << "Recording duration: " << duration << std::endl;
    // e.g. Output: Recording duration: 00:02:35
    return 0;
}
```

---

### 2. Unit‑Test / Synthetic Example: Injecting a Known Duration

For unit testing or validation, you may subclass or friend‑inject a value into `m_recordingDuration`:

```cpp
#include "Recorder.h"
#include <cassert>

// Subclass to expose m_recordingDuration for testing
class TestRecorder : public Recorder {
public:
    void setDurationNanoseconds(uint64_t ns) {
        m_recordingDuration = ns;
    }
};

int main() {
    TestRecorder testRec;

    // 3,725 seconds = 1 hour, 2 minutes, 5 seconds = 3,725,000,000,000 ns
    testRec.setDurationNanoseconds(3'725'000'000'000ULL);

    std::string formatted = testRec.getRecordingDuration();
    assert(formatted == "01:02:05"); 
    // (Assumes utils::formatTime outputs "HH:MM:SS" when hours > 0)

    return 0;
}
```

---

## Notes & Implementation Details

- **Internal Storage**  
  - `m_recordingDuration` is stored in **nanoseconds** (`uint64_t` or similar).  
  - This method converts nanoseconds to seconds via  
    ```cpp
    double inSeconds = m_recordingDuration / 1'000'000'000.0;
    ```
- **Formatting**  
  - Delegates to `utils::formatTime(double seconds)`.  
  - The formatting policy (zero‑padding, hours‑suppressing if zero, sub‑second precision, etc.) is controlled by `utils::formatTime`.
- **Precision & Range**  
  - Using a `double` for the seconds value can represent large durations (up to ~10⁷–10⁸ seconds) with sub‑millisecond precision.  
  - For extremely long recordings (multi‑day), be mindful of floating‑point precision loss in the fractional part.
- **Thread Safety**  
  - `getRecordingDuration()` is a `const` method and does not modify any members.  
  - If `m_recordingDuration` is updated by another thread (e.g., real‑time recording), ensure proper synchronization (e.g., atomic or mutex) to avoid data races.
- **No Side Effects**  
  - Calling `getRecordingDuration()` does **not** start, stop, or reset the recorder. It simply reads the last recorded duration.

---

*Document generated on ⟨DATE⟩.*
```

# recordThread

# `Recorder::recordThread()`

```cpp
void Recorder::recordThread();
```

---

## Overview

`Recorder::recordThread` is the internal worker routine responsible for capturing video frames via FFmpeg, synchronizing with the main/render thread, measuring the recording duration, and finally muxing the recorded raw video with audio into the target output file. This method is designed to run on its own dedicated thread and handles all phases of a recording session:

1. **Initialization** of the FFmpeg recorder  
2. **Frame‑by‑frame** writing loop  
3. **Error handling** and callbacks  
4. **Stopping** of both video and DSP (audio) recorders  
5. **Audio mixing** and **cleanup** of temporary files  

---

## Parameters

This method takes **no** parameters. All required state (settings, callbacks, frame buffers, etc.) is provided via member variables of the `Recorder` instance (e.g. `m_renderSettings`, `m_callback`, `m_currentFrame`, `m_frameReady`, etc.).

| Name | Type | Description |
| :--- | :--- | :---------- |
| —    | —    | No parameters. |

---

## Returns

```cpp
void
```

This method does **not** return a value. All errors encountered during its execution are reported asynchronously via the user-supplied error callback (`m_callback`).

---

## Exceptions / Error Handling

`recordThread` itself does not throw exceptions to its caller. Instead, it handles errors in one of two ways:

1. **FFmpeg / DSP Errors**  
   When FFmpeg initialization, frame writing, or audio mixing fails, the routine:
   - Invokes `stop()` to halt any ongoing operations.
   - Calls the error callback (`m_callback`) with an explanatory message.
   - Logs the error and exits the recording loop or thread.

2. **Filesystem Errors**  
   During the remove/rename steps at the end, it checks for errors via `std::error_code`. If a file‐operation fails, the error callback is invoked with a user‑friendly message:
   - `"Failed to remove old video file."`
   - `"Failed to rename temporary video file."`

> **Note:** Underlying subsystems (FFmpeg, DSPRecorder, or the C++ filesystem API) may raise exceptions such as `std::runtime_error`, `std::filesystem::filesystem_error`, or `std::system_error`. If your application requires strict exception safety, consider wrapping calls in a `try/catch` block around `start()`/`recordThread()` or augmenting the error callback with exception handling.

---

## Examples

### Example 1 – High‑Level Recording Workflow

```cpp
#include "Recorder.h"

int main() {
    // 1. Prepare rendering & recording settings
    RenderSettings settings{};
    settings.m_resolution    = {1920, 1080};
    settings.m_framerate     = 60;
    settings.m_outputFile    = "output/video_no_audio.mp4";

    // 2. Create Recorder with an error callback
    Recorder recorder(
        settings,
        [](const std::string& errMsg) {
            std::cerr << "[Recorder Error] " << errMsg << std::endl;
        }
    );

    // 3. Start recording (spawns recordThread internally)
    recorder.start();

    // 4. In your render loop: push frames and signal readiness
    while (shouldKeepRendering()) {
        auto frame = captureFrame();           // e.g. grab OpenGL framebuffer
        recorder.pushFrame(frame);             // store frame in m_currentFrame
        recorder.signalFrameReady();           // calls m_frameReady.set(true)
    }

    // 5. Stop recording and wait for the thread to finish cleanup
    recorder.stop();
    recorder.join();

    return 0;
}
```

### Example 2 – Handling Errors and Cleanup

```cpp
#include "Recorder.h"
#include <iostream>

// Custom error handler to alert user or attempt recovery
void onRecordingError(const std::string& msg) {
    std::cerr << "Recording failed: " << msg << std::endl;
    // e.g. display dialog, release resources, restart UI, etc.
}

void performCaptureSession(const RenderSettings& settings) {
    Recorder recorder(settings, onRecordingError);
    recorder.start();

    try {
        while (recorder.isRecording()) {
            auto frame = captureNextFrame();
            recorder.pushFrame(frame);
            recorder.signalFrameReady();
        }
    } catch (const std::exception& ex) {
        // Catch unexpected exceptions from underlying APIs
        std::cerr << "Unexpected error: " << ex.what() << std::endl;
        recorder.stop();
    }

    recorder.join();
}
```

---

## Notes

- **Threading & Synchronization**  
  `recordThread` blocks on a synchronization primitive (`m_frameReady.wait_for(true)`), ensuring it only attempts to write a new frame after the main/render thread signals availability (`m_frameReady.set(true)`).

- **Recording Duration**  
  A `debug::Timer` measures the elapsed recording time and stores it in `m_recordingDuration` for later reporting (e.g. UI display or logs).

- **Graceful Shutdown**  
  On any error or when `stop()` is invoked:
  1. The `m_recording` flag is cleared.
  2. The loop exits safely.
  3. FFmpeg & DSP recorders are stopped.
  4. Audio is mixed, and temporary files are cleaned up.

- **Audio Mixing**  
  After capturing raw video, the routine stops the `DSPRecorder`, retrieves raw PCM data, and calls `ffmpeg::AudioMixer::mixVideoRaw()` to mux audio/video into a temporary file (`music.mp4`). It then replaces the original video file with the mixed one, reporting any filesystem errors via the callback.

- **See Also**  
  - [`Recorder::stop()`](#) — Gracefully terminates an ongoing recording session.  
  - [`RenderSettings`](#) — Configuration structure used to initialize the recorder.  
  - [`ffmpeg::Recorder`](#) & [`ffmpeg::AudioMixer`](#) — Underlying FFmpeg abstractions.  

---

*End of `Recorder::recordThread` documentation.*

# start

# `Recorder::start`

## Overview
Initializes and begins the recording workflow for the `Recorder` instance. This method prepares the output buffer, sets up the render target, signals the renderer to begin capturing frames, enables audio recording via `DSPRecorder`, replaces the projection delegate for custom rendering, and launches a separate thread to process the actual recording loop.

## Parameters
This method takes **no parameters**.

## Returns
- `void`

## Exceptions/Errors
- This method does not explicitly throw exceptions. However, ensure that:
  - `m_renderSettings` contains valid dimensions; invalid dimensions may lead to undefined behavior when allocating the frame buffer or creating the render texture.
  - `RenderTexture` and `DSPRecorder::get()` succeed in their respective initializations; failures may be propagated internally depending on these classes’ implementations.

## Examples

### Example 1: Starting a recording after configuring render settings
```cpp
Recorder recorder;
recorder.m_renderSettings.m_width = 1920;
recorder.m_renderSettings.m_height = 1080;
recorder.start(); // Begins buffering frames and audio for recording
```

### Example 2: Starting recording as part of a gameplay capture session
```cpp
void GameScene::captureGameplay() {
    if (!recorder.isRecording()) {
        recorder.prepareRenderSettings(1280, 720);
        recorder.start();
        // Recording runs asynchronously – gameplay continues uninterrupted
    }
}
```

## Notes
- The frame buffer `m_currentFrame` is resized to accommodate `width × height × 4` bytes (RGBA), and zero-initialized.
- A new `RenderTexture` matching the render dimensions is created and activated to capture the rendered scene.
- The method sets `m_recording` to `true` and forwards the callback to `DSPRecorder` to begin audio capture.
- `ProjectionDelegate` is installed on the director to customize the projection during recording; ensure this delegate manages its lifetime appropriately.
- The actual recording work is handled in a detached thread via `recordThread`, so callers do not block. Ensure the `Recorder` instance remains valid for the duration of the recording process.

# stop

## Overview
`Recorder::stop` terminates an ongoing recording session. It safely shuts down the recording system by signaling the recording thread, releasing associated resources, and restoring the director’s projection to the default 2D state. This ensures that any rendering used for recording is finalized and that background audio capture is stopped.

## Parameters
This method takes no parameters.

## Returns
`void` – The method does not return a value.

## Exceptions/Errors
- No explicit exceptions are thrown by the implementation. However, it assumes that:
  - A valid `Recorder` instance exists.
  - `m_renderTexture` was previously initialized and is currently recording.
  - `cocos2d::CCDirector` and its projection delegate are valid; deleting the delegate assumes ownership semantics are correct.

## Examples
```cpp
// Example 1: Stopping a recording after capturing gameplay
auto recorder = Recorder::getInstance();
recorder->start();
// ... gameplay capture in progress ...
recorder->stop();  // Stops recording and resets the director projection
```

```cpp
// Example 2: Conditional stop, e.g., when user presses a “stop recording” button
void onStopButtonPressed() {
    auto recorder = Recorder::getInstance();
    recorder->stop();
    // Additional cleanup such as saving the recorded file can follow here
}
```

## Notes
- If the recorder was not actively recording (`m_recording == false`), the method immediately returns without side effects.
- `m_frameReady.set(true)` notifies the recording thread that shutdown is requested, preventing potential deadlocks.
- `m_renderTexture.end()` finalizes the render target used for capture, ensuring no dangling GPU resources.
- `DSPRecorder::get()->stop()` halts audio capture so that recorded media remains synchronized and clean.
- The method deletes the custom projection delegate (if present) to avoid leaks and explicitly resets the director’s projection to `kCCDirectorProjection2D`, guaranteeing consistent rendering for the rest of the application.
- It relies on the `utils::get` helper to access singleton-like components; these must be properly initialized before calling `stop`.

# updateProjection

```markdown
# `updateProjection`

## Overview
`updateProjection` resets and configures the OpenGL projection and modelview matrices to match the current window dimensions in points. This method is typically invoked when the view size changes or when initializing rendering to ensure that the projection matrix correctly maps game coordinates to screen space using an orthographic projection.

## Parameters
This method does not accept any parameters.

## Returns
This method does not return a value.

## Exceptions/Errors
- This method relies on the availability of a valid `cocos2d::CCDirector` instance and its window size (`m_obWinSizeInPoints`). If the director is not initialized or the pointer is null, calling this method may lead to undefined behavior or a crash.
- OpenGL errors may be generated if the underlying context is not current when matrix state functions are called (e.g., `kmGLMatrixMode`, `kmGLLoadIdentity`, `kmGLMultMatrix`). Proper OpenGL context management is required.

## Examples

### Example 1: Resize handling in a custom scene
```cpp
void MyScene::onResize() {
    // Update projection whenever the window size changes
    updateProjection();
    // Continue with other resize handling logic...
}
```

### Example 2: Initializing rendering state during scene setup
```cpp
bool MyScene::init() {
    if (!Scene::init()) return false;

    // Reset projection/modelview matrices before adding nodes
    updateProjection();

    // Now safe to add sprites and UI elements
    return true;
}
```

## Notes
- The method switches to the projection matrix stack, loads the identity matrix, and multiplies it by an orthographic projection that spans from `(0,0)` in the top-left to `(width,height)` in the bottom-right of the window in points, with a depth range of [-1024, 1024].
- After setting up the projection matrix, it switches back to the modelview matrix and resets it to the identity, ensuring subsequent rendering starts from a clean transform state.
- The method uses the Kazmath (`km`) matrix utility functions, which are common in cocos2d-x for low-level matrix manipulation.
- This approach assumes a 2D rendering pipeline; no perspective projection is applied.
- Since OpenGL matrix functions operate on the current context, ensure `updateProjection` is called on the rendering thread (typically the main thread) where the GL context is active.
```

# updateProjection

# `updateProjection`

## Overview
`updateProjection` is a rendering helper method responsible for setting up an orthogonal projection matrix that matches the current director’s window size. It switches the OpenGL matrix mode to projection, resets it to identity, creates an orthographic projection that spans the window in pixel space, applies the matrix, and then resets the matrix mode to model-view with an identity matrix. This ensures subsequent rendering uses a pixel-accurate coordinate system with the origin in the top-left corner.

## Parameters
This method does not take any parameters.

## Returns
- **Type**: `void`  
- **Description**: No value is returned. The method performs state changes on the underlying OpenGL rendering context.

## Exceptions/Errors
This method does not throw exceptions, but it assumes:
- A valid OpenGL rendering context is active.
- `utils::get<cocos2d::CCDirector>()` successfully returns a pointer with a valid `m_obWinSizeInPoints`. If the director is unavailable, dereferencing may result in undefined behavior (e.g., segmentation fault).

## Examples

### Example 1: Call `updateProjection` in a custom rendering loop
```cpp
class MyRenderer : public RendererBase {
    void renderScene() override {
        updateProjection(); // Ensure orthographic projection matches window size
        drawSprites();
    }
};
```

### Example 2: Update projection before drawing a UI layer
```cpp
void MyUILayer::visit() {
    updateProjection();
    drawUIElements();
}
```

## Notes
- The method makes use of the Kazmath helper functions (`kmGLMatrixMode`, `kmGLLoadIdentity`, `kmMat4OrthographicProjection`, `kmGLMultMatrix`) commonly used in Cocos2d-x integrations.
- The orthographic volume is defined with near plane at `-1024` and far plane at `1024`, which ensures 2D content renders correctly without depth clipping for typical UI depths.
- After configuring the projection matrix, it immediately switches back to `KM_GL_MODELVIEW` mode and resets it, preparing it for object-specific transformations.