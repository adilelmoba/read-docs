# CCSceneVisit

```markdown
# `CCSceneVisit`

## Overview
`CCSceneVisit` is a rendering wrapper function designed for post-processing a `cocos2d::CCScene`. It conditionally applies a blur effect by rendering the original scene to an intermediate framebuffer, running a configurable shader pass to blur the image, and then compositing the result back to the active framebuffer bindings. If the required shader program is not initialized or the blur progress is zero, it simply delegates to the original scene visit callback without any additional processing.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `original` | `auto&` (callable) | Reference to the original `visit` function or callable that draws the `cocos2d::CCScene`. Typically, this is the unmodified scene rendering function. |
| `self` | `cocos2d::CCScene*` | Pointer to the current scene instance being visited. This is passed along to `original` so that the base scene rendering occurs before and after post-processing. |

## Returns
`void`  
This function does not return a value. It either delegates rendering entirely to `original` (when no blur is applied) or handles the full rendering pipeline including the blur effect.

## Exceptions/Errors
- This function does not explicitly throw exceptions.  
- It assumes that the OpenGL context is valid and that the global shader, VAO/RT handles (`ppShader`, `ppRt0`, `ppRt1`, `ppVao`, etc.) are properly initialized before invocation. Undefined behavior may occur if these resources are missing or invalid.

## Examples

### Example 1: Enabling blur conditionally
```cpp
void MyScene::visit() {
    extern float blurProgress; // set elsewhere (e.g., animation updates)
    CCSceneVisit([&](cocos2d::CCScene* scene) {
        // Default scene drawing
        cocos2d::CCScene::visit();
    }, this);
}
```
*Description*: In this example, the scene’s default rendering is wrapped by `CCSceneVisit`. When `blurProgress > 0`, the scene output is blurred before presenting.

### Example 2: Applying blur during a transition
```cpp
void TransitionScene::render(float dt) {
    blurProgress = std::min(1.0f, blurProgress + dt * 0.5f);
    CCSceneVisit([&](cocos2d::CCScene* scene) {
        TransitionScene::visit();
    }, this);
}
```
*Description*: During a transition, `blurProgress` is gradually increased. Each frame invokes `CCSceneVisit`, which applies progressive blur to the scene, creating a smooth depth-of-field transition effect.

## Notes
- The blur strength is computed using a cosine-based interpolation:
  ```
  float blur = 0.05f * (1.f - cos(pi * blurProgress)) * 0.5f;
  ```
  This produces an ease-in/ease-out ramp to smooth the blur animation.
- When blur is active, the function binds the first offscreen framebuffer (`ppRt0`), clears it, draws the scene, and then overlays two shader passes:
  1. First pass (`ppShaderFirst = GL_TRUE`) draws the blurred scene into `ppRt1`.
  2. Second pass draws the blurred texture back to the default framebuffer.
- The function carefully restores the original draw/read framebuffer bindings at the end to avoid disrupting the surrounding rendering context.
- `ppShaderFast` is set to `true` to enable the fast blur path in the shader, and texture bindings (`ppRt0.tex`, `ppRt1.tex`) are used to feed the blur shader with intermediate results.
- Vertex array binding is reset (`glBindVertexArray(0)`) after drawing to leave the GL state clean for other rendering code.

Ensure that the shader program (`ppShader.program`), vertex array object (`ppVao`), and render targets (`ppRt0`, `ppRt1`) exist and match the scene resolution. Failure to do so may result in graphical corruption or framebuffer binding errors.
```

# cleanup

# `Shader::cleanup`

## Overview

The `cleanup` method releases the GPU resources associated with an OpenGL shader program encapsulated by the `Shader` class. If a valid program handle exists, it deletes the OpenGL program object and resets the internal handle to zero. This helps prevent resource leaks and ensures that the shader can be safely reinitialized or goes out of scope without holding onto GPU resources.

---

## Declaration

```cpp
void Shader::cleanup();
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

| Return Type | Description                                 |
|-------------|---------------------------------------------|
| `void`      | This method does not return a value.        |

---

## Errors & Exceptions

This method does not throw C++ exceptions. However, it interacts with the OpenGL API, so the following OpenGL error conditions **may** occur:

| Error Code       | Condition                                                                                         |
|------------------|---------------------------------------------------------------------------------------------------|
| `GL_INVALID_VALUE` | If `program` does not correspond to a valid program object.                                        |
| `GL_INVALID_OPERATION` | If an OpenGL context is not current when calling `glDeleteProgram`.                             |

> **Note:** OpenGL errors can be queried by calling `glGetError()` after invoking `cleanup()`.

---

## Usage Examples

### Example 1: Basic Shader Cleanup in Destructor

Typical usage where `cleanup()` is called from the shader’s destructor to automatically free resources when the object goes out of scope.

```cpp
class Shader {
public:
    ~Shader() {
        cleanup();
    }

    void cleanup();

private:
    GLuint program = 0;
    // ... other members like shader IDs, uniform locations, etc.
};

// Somewhere in client code:
{
    Shader myShader;
    // Initialize and use myShader...
} // myShader’s destructor is called here, releasing the GPU program.
```

---

### Example 2: Explicit Cleanup Before Reinitialization

If you wish to recompile or reload a shader at runtime, call `cleanup()` first to avoid leaking the old GPU program.

```cpp
void reloadShader(Shader& shader, const std::string& vertexSrc, const std::string& fragmentSrc) {
    // Clean up the previous program
    shader.cleanup();

    // Reinitialize and compile new shaders
    shader.init(vertexSrc, fragmentSrc);
    shader.link();
    // shader.program now holds a fresh OpenGL program handle
}

// Usage:
Shader myShader;
myShader.init(vertexSource, fragmentSource);
myShader.link();

// Later on, source files change on disk:
reloadShader(myShader, newVertexSource, newFragmentSource);
```

---

## Notes

- **OpenGL Context**: Ensure an active and valid OpenGL context is bound before calling `cleanup()`. Deleting a program without a current context will trigger `GL_INVALID_OPERATION`.
- **Idempotence**: Calling `cleanup()` multiple times is safe. After the first call, `program` is set to `0`, so subsequent calls do nothing.
- **Resource Ownership**: `cleanup()` only deletes the OpenGL program object. If your `Shader` class also stored individual shader handles (e.g., vertex, fragment shaders), you should delete those separately (via `glDeleteShader`) before or after calling `cleanup()`.
- **Debugging**: For debugging purposes, you can wrap `glDeleteProgram` in macros or utility functions that check `glGetError()` immediately afterward to catch misuse early.

---

**Author:** GPU Resource Management Team  
**Last Updated:** March 2023  
**See Also:** `glDeleteProgram`, `Shader::init`, `Shader::link`

# cleanup

```markdown
# `RenderTexture::cleanup`

## Overview
The `cleanup` method releases all OpenGL resources associated with this `RenderTexture` instance (framebuffer object, texture, and renderbuffer object) and resets their handles to zero. It is typically called when the render texture is no longer needed, when the OpenGL context is about to be destroyed, or when you want to reinitialize the texture with different settings.

---

## Syntax
```cpp
void RenderTexture::cleanup();
```

---

## Parameters
This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This function does not accept any parameters. |

---

## Return Value
| Type | Description |
|:----:|:-----------:|
| `void` | This function does not return a value. |

---

## Exceptions / Errors
- **OpenGL Errors**: If there is no current OpenGL context, calls to `glDeleteFramebuffers`, `glDeleteTextures`, or `glDeleteRenderbuffers` may generate GL errors (e.g., `GL_INVALID_OPERATION`).
- **No-Op Safety**: If any of the handles (`fbo`, `tex`, or `rbo`) is already zero, the corresponding delete call is skipped.

You can check for OpenGL errors after calling this method with:
```cpp
GLenum err = glGetError();
if (err != GL_NO_ERROR) {
    // Handle or log the error
}
```

---

## Usage Examples

### Example 1: Cleanup in Destructor
When your `RenderTexture` goes out of scope or your application is shutting down, call `cleanup()` in the destructor to free GPU resources.
```cpp
class RenderTexture {
public:
    // … other methods …

    ~RenderTexture() {
        cleanup();
    }

    void cleanup() {
        if (fbo) glDeleteFramebuffers(1, &fbo);
        if (tex) glDeleteTextures(1, &tex);
        if (rbo) glDeleteRenderbuffers(1, &rbo);
        fbo = 0;
        tex = 0;
        rbo = 0;
    }

private:
    GLuint fbo = 0;
    GLuint tex = 0;
    GLuint rbo = 0;
};
```

### Example 2: Reinitializing a Render Texture
Before re-creating or resizing a render texture, first call `cleanup()` to ensure no GPU resources are leaked.
```cpp
void Application::resize(int width, int height) {
    // Assume renderTex is a member of Application
    renderTex.cleanup();               // Free old GPU resources
    renderTex.initialize(width, height); // Re-create with new dimensions
}
```

### Example 3: Conditional Cleanup on Context Loss
In multi-window or shared-context scenarios, it’s often necessary to explicitly free resources before a context is destroyed or lost.
```cpp
void onContextLost() {
    if (myRenderTexture.isValid()) {
        myRenderTexture.cleanup();
    }
}
```

---

## Notes
- **OpenGL Context**: Must be called while a valid OpenGL context is active (otherwise `glDelete*` calls will generate errors or have no effect).
- **Idempotency**: The method is safe to call multiple times; subsequent calls after the first will be no-ops since the handles are reset to zero.
- **Threading**: All OpenGL calls should occur on the thread where the OpenGL context is current. Do not call `cleanup()` from another thread unless you have made the context current there.
- **Resource Lifetime**: Always match every `initialize` or resource allocation call with a `cleanup` to avoid GPU memory leaks.
- **Performance**: Deleting and re-creating textures and framebuffers can be costly; minimize unnecessary calls by only cleaning up when truly needed (e.g., on shutdown or when resizing).

---

## See Also
- [`glDeleteFramebuffers`](https://www.khronos.org/registry/OpenGL-Refpages/gl4/html/glDeleteFramebuffers.xhtml)
- [`glDeleteTextures`](https://www.khronos.org/registry/OpenGL-Refpages/gl4/html/glDeleteTextures.xhtml)
- [`glDeleteRenderbuffers`](https://www.khronos.org/registry/OpenGL-Refpages/gl4/html/glDeleteRenderbuffers.xhtml)
- [`glGetError`](https://www.khronos.org/registry/OpenGL-Refpages/gl4/html/glGetError.xhtml)
```

# cleanup

```markdown
# `cleanup`

---

## Overview

The `cleanup` method is responsible for resetting and reinitializing the post‑processing subsystem. Internally, it sequentially tears down any existing post‑processing state by calling `cleanupPostProcess()`, then reestablishes a fresh state via `setupPostProcess()`. This is typically used when you need to clear any accumulated post‑processing artifacts and start anew without fully restarting the application or rendering pipeline.

---

## Syntax

```cpp
void cleanup();
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `void` | This function does not return a value. |

---

## Exceptions / Error Handling

While `cleanup()` itself does not explicitly throw, it may propagate exceptions thrown by the underlying calls:

| Source Function        | Possible Exception Type      | Description                                                                 |
|:-----------------------|:----------------------------:|:----------------------------------------------------------------------------|
| `cleanupPostProcess()` | `std::runtime_error`<br>`std::exception` | If tearing down post‑processing fails due to invalid state or resource issues. |
| `setupPostProcess()`   | `std::runtime_error`<br>`std::exception` | If reinitialization fails (e.g., missing shaders, invalid configuration).    |

> **Note:** If you want to guard against exceptions, wrap calls to `cleanup()` in a `try`/`catch` block.

---

## Examples

### Example 1: Basic Usage in a Rendering Loop

```cpp
#include "PostProcessManager.h"

int main() {
    PostProcessManager manager;

    // Perform rendering setup...
    manager.initializeScene();

    // At some point, we want to reset post-processing effects:
    manager.cleanup();    // Calls cleanupPostProcess() then setupPostProcess()

    // Continue with fresh post-processing configuration...
    manager.renderFrame();

    return 0;
}
```

---

### Example 2: Exception‑Safe Invocation

```cpp
#include <iostream>
#include "PostProcessManager.h"

void safeCleanup(PostProcessManager& mgr) {
    try {
        mgr.cleanup();
        std::cout << "Post-processing reset successfully.\n";
    }
    catch (const std::runtime_error& e) {
        std::cerr << "Runtime error during cleanup: " << e.what() << "\n";
        // Fallback or recovery logic...
    }
    catch (const std::exception& e) {
        std::cerr << "General error during cleanup: " << e.what() << "\n";
        // Additional error handling...
    }
}

int main() {
    PostProcessManager manager;
    // ... setup code ...

    safeCleanup(manager);
    // ... continue application logic ...

    return 0;
}
```

---

## Notes

- **Order Matters**  
  The call to `cleanupPostProcess()` **must** come before `setupPostProcess()`. Reversing these calls could lead to resource conflicts or undefined behavior.
- **Idempotence**  
  Although it is generally safe to call `cleanup()` multiple times, ensure that any global or static resources used by your post‑processing pipeline can tolerate repeated teardown/setup cycles.
- **Threading Considerations**  
  If your application uses multiple threads for rendering or post‑processing, ensure proper synchronization around `cleanup()`. Concurrent calls without locks may lead to race conditions.
- **Performance Impact**  
  Reinitializing post‑processing can be expensive (shader recompilation, texture reallocations, etc.). Use `cleanup()` sparingly—only when a full reset of the post‑processing pipeline is required.
- **Logging**  
  It may be helpful to log output at each stage (`cleanupPostProcess()` and `setupPostProcess()`) for debugging or performance profiling.

---

## See Also

- `cleanupPostProcess()` — tear down the existing post‑processing pipeline  
- `setupPostProcess()` — initialize or reinitialize the post‑processing pipeline  
- `initializeScene()` — example of pre‐render setup routine  
- `renderFrame()` — example of post‐cleanup rendering loop

```cpp
// End of cleanup() documentation
```
```

# cleanup

# `cleanup`

## Overview
The `cleanup` function is designed to perform application-wide or module-specific shutdown tasks, such as releasing resources, closing open handles, resetting global state, and performing any necessary finalization steps before program termination or module unloading. It ensures that the environment is left in a consistent state and that no resource leaks remain.

---

## Syntax
```cpp
void cleanup();
```

---

## Parameters
> **None**

This function does not accept any parameters.

---

## Returns
> **Type:** `void`  
> **Description:** This function does not return a value.

---

## Exceptions / Errors
- **No exceptions thrown**  
  By contract, `cleanup()` is guaranteed not to throw. If any cleanup operation internally fails, errors should be handled/logged internally rather than propagating exceptions.
- **Error logging**  
  It is recommended that implementations log any failures encountered during cleanup (e.g., inability to close a file handle) rather than allowing exceptions to unwind through application code.

---

## Examples

### Example 1: Calling `cleanup()` at program shutdown
```cpp
#include <iostream>

// Forward declaration of cleanup (could be in a header)
void cleanup();

int main() {
    // ... application logic here ...

    std::cout << "Shutting down application..." << std::endl;
    cleanup();  // Perform global resource cleanup before exit

    std::cout << "Cleanup complete. Exiting now." << std::endl;
    return 0;
}

// Definition of cleanup
void cleanup() {
    // Close open file handles, release memory pools, etc.
    std::cout << "[cleanup] Releasing global resources." << std::endl;
    // (Actual resource-release code goes here)
}
```

### Example 2: Integrating `cleanup()` into an RAII wrapper
```cpp
#include <mutex>
#include <iostream>

// Simulated global resource
static std::mutex gResourceMutex;
bool isResourceInitialized = false;

void initializeResource() {
    gResourceMutex.lock();
    // ... allocate or initialize resource ...
    isResourceInitialized = true;
    std::cout << "[init] Resource initialized.\n";
}

void cleanup() {
    if (isResourceInitialized) {
        // ... deallocate or finalize resource ...
        std::cout << "[cleanup] Resource finalized." << std::endl;
        isResourceInitialized = false;
    }
    gResourceMutex.unlock();
}

class ResourceGuard {
public:
    ResourceGuard() {
        initializeResource();
    }
    ~ResourceGuard() {
        // Ensure cleanup on scope exit or exception
        cleanup();
    }
};

int main() {
    {
        ResourceGuard guard;
        // Use the resource safely here
        std::cout << "Using the protected resource.\n";
    }   // guard goes out of scope → cleanup() is automatically invoked

    std::cout << "ResourceGuard scope ended; resources cleaned up.\n";
    return 0;
}
```

---

## Notes
- **Idempotency**  
  `cleanup()` should be safe to call multiple times without adverse side effects (e.g., double-freeing memory or closing an already closed handle). Internally, use flags or checks to ensure each resource is released exactly once.
- **Thread Safety**  
  If your application is multithreaded, protect shared resources with appropriate synchronization primitives (mutexes, locks) so that concurrent calls to `cleanup()` cannot lead to race conditions.
- **No-throw Guarantee**  
  Marking `cleanup()` as `noexcept` in your implementation can help enforce the guarantee that it will not propagate exceptions:
  ```cpp
  void cleanup() noexcept {
      // ...
  }
  ```
- **Scope of Cleanup**  
  Decide whether `cleanup()` covers:
  1. **Global/Static** cleanup (singleton resources, loggers, global caches)
  2. **Module-level** cleanup (resources loaded by a specific plugin or subsystem)
- **Logging and Diagnostics**  
  It is often useful to log each step within `cleanup()` to diagnose shutdown issues in production environments. Consider integrating with your application’s logging framework.

---

*Document generated on [YYYY-MM-DD].*

# cleanupPostProcess

# `cleanupPostProcess`

Cleans up and releases all GPU and local resources associated with the post‑processing stage. This function is typically called when shutting down the renderer, recreating framebuffers, or otherwise tearing down the post‑processing pipeline to avoid resource leaks.

---

## Overview

`cleanupPostProcess` performs the following steps in order:

1. Releases any frame‑buffer/render‑target resources via their own `cleanup()` methods.  
2. Deletes the OpenGL Vertex Array Object (VAO) and Vertex Buffer Object (VBO) if they have been created.  
3. Resets the VAO and VBO handles to `0` to avoid dangling references.  
4. Cleans up the post‑processing shader program.  
5. Resets all related shader‑program handles to `0`.

By the end of this call, all GPU-side resources used by the post‑processing pass are freed, and all local identifiers/handles are reset to a safe “null” state.

---

## Function Signature

```cpp
void cleanupPostProcess();
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | No parameters. |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `void` | Does not return a value. All resources are released via side effects. |

---

## Exceptions / Errors

- This function itself does **not** throw C++ exceptions.
- OpenGL calls (`glDeleteVertexArrays`, `glDeleteBuffers`) may generate OpenGL errors if called without a current context or with invalid handles:
  - `GL_INVALID_OPERATION` if no context is bound.
  - `GL_INVALID_VALUE` if an invalid name is passed.
- Under normal usage (i.e., after proper initialization of the post-processing pipeline and within a valid GL context), no errors should occur.

---

## Usage Examples

### Example 1: Shutting Down the Renderer

Call `cleanupPostProcess()` when tearing down your renderer, such as in the destructor of a `Renderer` or `PostProcessor` class.

```cpp
class PostProcessor {
public:
    // ... initialization, render passes, etc.

    ~PostProcessor() {
        // Release all post-processing resources before shutting down the GL context.
        cleanupPostProcess();
    }
};
```

### Example 2: Window Resize / Pipeline Re-Initialization

If the window or framebuffer size changes, you may need to rebuild your framebuffers.  
First clean up existing resources, then reinitialize with the new dimensions.

```cpp
void onWindowResized(int newWidth, int newHeight) {
    // 1. Release current post-processing targets
    cleanupPostProcess();

    // 2. Resize or recreate render targets
    ppRt0.init(newWidth, newHeight);
    ppRt1.init(newWidth, newHeight);

    // 3. (Re)create VAO/VBO for full-screen quad
    setupPostProcessGeometry();

    // 4. (Re)compile or reload post-process shader
    ppShader.init("postprocess.vert", "postprocess.frag");
    ppShaderFirst    = ppShader.getProgramID();
    ppShaderFast     = ppShader.getFastPathID();
    ppShaderRadius   = ppShader.getRadiusID();
}
```

---

## Notes

- **Order of Cleanup**:  
  1. Call `cleanup()` on dependent objects (`ppRt0`, `ppRt1`, `ppShader`).  
  2. Delete GL objects (`ppVao`, `ppVbo`) while a valid OpenGL context is bound.  
  3. Reset handles to `0` to avoid accidental reuse.
- **Safety**: The `if (ppVao)` / `if (ppVbo)` checks ensure that `glDelete*` is only called for non-zero handles.
- **Context Requirements**: Must be invoked when a valid OpenGL context is current. Invoking it after the context has been destroyed will lead to OpenGL errors.
- **Handle Reset**: After cleanup, all member variables (`ppVao`, `ppVbo`, `ppShaderFast`, `ppShaderFirst`, `ppShaderRadius`) are set to zero. This explicitly marks them as “no longer valid.”
- **No-Op Reentrancy**: Calling this routine multiple times in a row is safe—subsequent calls will simply find zeroed handles and skip deletion.

---

*End of `cleanupPostProcess` documentation.*

# compile

# `Shader::compile`

```cpp
geode::Result<std::string> Shader::compile(
    std::filesystem::path const& vertexPath,
    std::filesystem::path const& fragmentPath
);
```

---

## Overview

The `compile` method of the `Shader` class loads, compiles, and attaches a vertex shader and a fragment shader into an OpenGL program. It reads the GLSL source code from disk, invokes the OpenGL compilation pipeline, collects any compiler logs, and returns a detailed success or error message. On success, the internal `vertex`, `fragment`, and `program` members of the `Shader` object are initialized and ready for linking (note that linking must be performed separately).

---

## Parameters

| Name          | Type                                          | Description                                         |
|---------------|-----------------------------------------------|-----------------------------------------------------|
| `vertexPath`  | `std::filesystem::path const&`               | Path to the vertex shader source file (`.vert`).    |
| `fragmentPath`| `std::filesystem::path const&`               | Path to the fragment shader source file (`.frag`/`.frag`). |

---

## Return Value

```cpp
geode::Result<std::string>
```

- **On success**: Returns `geode::Ok(logs)` where `logs` is a string containing the compilation logs for both the vertex and fragment shaders.
- **On failure**: Returns `geode::Err(errorMessage)` indicating why the compilation (or file I/O) failed.

---

## Errors

Although this function does not throw C++ exceptions directly, it can fail in several ways and will return an error via `geode::Result`:

| Failure Type                    | Error Message Format                                                                 |
|---------------------------------|--------------------------------------------------------------------------------------|
| **Vertex file read failure**    | `"failed to read vertex shader at path {}: {}"` (path + I/O error)                   |
| **Fragment file read failure**  | `"failed to read fragment shader at path {}: {}"` (path + I/O error)                 |
| **Vertex compile failure**      | `"vertex shader compilation failed:\n{}"` (compiler log)                             |
| **Fragment compile failure**    | `"fragment shader compilation failed:\n{}"` (compiler log)                           |

> **Note:** Underlying file I/O or memory allocation errors (e.g., `std::bad_alloc`) may still propagate as C++ exceptions according to the standard library and your platform.

---

## Examples

### Example 1: Basic Compilation and Error Handling

```cpp
#include <iostream>
#include <geode/utils/file.hpp>
#include <Shader.hpp> // Assume this header declares Shader::compile

int main() {
    Shader myShader;
    auto result = myShader.compile(
        "assets/shaders/basic.vert",
        "assets/shaders/basic.frag"
    );

    if (!result) {
        // Compilation or file-read failed
        std::cerr << "Shader compile error: " 
                  << result.unwrapErr() << std::endl;
        return EXIT_FAILURE;
    }

    // Success: print compiler logs (warnings, info)
    std::cout << result.unwrap() << std::endl;

    // TODO: link the program, set up uniforms, etc.
    return EXIT_SUCCESS;
}
```

### Example 2: Hot‑Reloading Shaders at Runtime

```cpp
#include <chrono>
#include <thread>
#include <iostream>
#include <Shader.hpp>

void hotReloadLoop(Shader& shader,
                   std::filesystem::path vertPath,
                   std::filesystem::path fragPath) {
    while (true) {
        auto res = shader.compile(vertPath, fragPath);
        if (res) {
            std::cout << "[Shader] Compiled successfully:\n"
                      << res.unwrap() << std::endl;
            // After compile, you will still have to link the program:
            // shader.link();
        } else {
            std::cerr << "[Shader] Compile failed:\n"
                      << res.unwrapErr() << std::endl;
        }

        // Check for file changes every 2 seconds
        std::this_thread::sleep_for(std::chrono::seconds(2));
    }
}

int main() {
    Shader dynamicShader;
    hotReloadLoop(dynamicShader,
                  "shaders/dynamic.vert",
                  "shaders/dynamic.frag");
    return 0;
}
```

---

## Notes & Implementation Details

1. **File I/O**  
   Uses `geode::utils::file::readString(path)` to read the entire shader source into a `std::string`. Any failure returns a `geode::Result<std::string>` containing the I/O error.

2. **Shader Compilation**  
   - Calls `glCreateShader(GL_VERTEX_SHADER)` / `glCreateShader(GL_FRAGMENT_SHADER)`.  
   - Supplies the source via `glShaderSource` and invokes `glCompileShader`.  
   - Retrieves the compiler log (warnings, errors) with `glGetShaderInfoLog`.

3. **Error Cleanup**  
   On compilation failure, the method deletes any created shader objects (`glDeleteShader`) and resets the corresponding member handles to `0`.

4. **Program Creation**  
   The method creates an OpenGL program object (`glCreateProgram`) and attaches both shaders.  
   **However, linking (`glLinkProgram`) is _not_ performed here**—you must call your own link/validate routine (e.g., `shader.link()`) after a successful compile.

5. **Result Payload**  
   - **Success**: Returns a formatted string containing both the vertex and fragment shader logs.
   - **Failure**: Returns a descriptive error message pinpointing the stage and containing the raw GLSL compiler output.

6. **OpenGL Context**  
   A valid OpenGL context must be current before calling `compile()`. Otherwise, GL calls will fail.

---

> **See Also:**  
> - `Shader::link()` – to link the compiled shaders into a final program.  
> - `Shader::use()` – to bind the program once linked.  
> - `geode::utils::file::readString()` – for file-loading semantics and error handling.

# init

```markdown
## `init`

### Overview
Initializes the rendering helper by ensuring the “legacy render” setting triggers a cleanup and by synchronizing the current blur preference with the rendering mode. The method listens for changes to the `legacy-render` toggle so that a reconfiguration (via `cleanup`) runs on the main thread whenever the user switches modes, and it immediately enqueues a cleanup to ensure the renderer starts in a known good state. After scheduling cleanups, it queries the `ThemeManager` to determine whether blur is currently enabled and calls `toggle` to apply the appropriate rendering configuration.

### Parameters
This function takes **no parameters**.

### Returns
`void`  
This method does not return a value.

### Exceptions / Errors
- **None**  
  `init` itself does not throw, but it assumes that `geode::listenForSettingChanges`, `geode::queueInMainThread`, `cleanup`, and `ThemeManager::get()` are all safe to call during initialization. Any issues with those dependencies (for example, if `ThemeManager::get()` returns `nullptr`) should be handled by their own implementations.

### Examples

#### Example 1: Initialization Within Plugin Startup
```cpp
void PluginMain::onLoad() {
    init();
    // At this point the legacy-render change listener is registered,
    // a cleanup is enqueued, and toggle() has applied the blur state.
}
```

#### Example 2: Ensuring Cleanup on User Setting Change
```cpp
void PluginMain::onModsLoaded() {
    init();
    // If the user later toggles "legacy-render" in settings,
    // the registered listenForSettingChanges callback will enqueue cleanup on the main thread.
}
```

### Notes
- `init` relies heavily on Geode’s threading utilities (`geode::queueInMainThread`) to ensure `cleanup` always runs on the main thread, both immediately and whenever `legacy-render` is toggled by the user.
- The listener captures the `cleanup` function by reference so the latest cleanup logic will execute in response to setting changes.
- `toggle` is called once during initialization with the current blur preference (`ThemeManager::get()->getBlurEnabled()`), ensuring the wave trail’s rendering mode aligns with the user’s theme settings from the start.
- Any cleanup logic invoked by this method should itself be safe to call multiple times, as it may run during init and again whenever the setting changes.
```

# init

```markdown
# `init`

---

## Overview

`init` is a zero-parameter, void-returning function intended to perform any global or library-wide initialization before the rest of your application or subsystem begins execution. In its default form, it is implemented as a no-op (no operation), serving as a placeholder or extension point for future initialization logic.

---

## Syntax

```cpp
void init();
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | None        |

---

## Returns

This function returns **void**. It does not produce any return value.

| Return Type | Description             |
|-------------|-------------------------|
| `void`      | No return value.        |

---

## Exceptions / Errors

`init` is guaranteed **not** to throw any exceptions and will not signal errors in its current implementation. If you extend it in the future, ensure you document any new exception or error codes here.

---

## Examples

Below are two typical usage scenarios for `init()`:

### Example 1: Basic Application Startup

```cpp
#include <iostream>

// Forward-declaration or header that declares init()
void init();

int main() {
    // Perform global initialization before anything else
    init();

    std::cout << "Application started successfully." << std::endl;
    // ... rest of your application logic ...

    return 0;
}
```

### Example 2: Integrating init() into a Subsystem Manager

```cpp
#include <iostream>
#include <vector>

// Suppose we have a collection of subsystems to initialize
using InitFunc = void(*)();
static std::vector<InitFunc> subsystemList;

// Register a custom subsystem initializer
void registerSubsystem(InitFunc fn) {
    subsystemList.push_back(fn);
}

// Our base init() acts as a hook to run all registered initializers
void init() {
    for (auto& fn : subsystemList) {
        fn();
    }
}

// Sample custom subsystem initializers
void initGraphics() {
    std::cout << "[Graphics] Initialized." << std::endl;
}

void initAudio() {
    std::cout << "[Audio] Initialized." << std::endl;
}

int main() {
    registerSubsystem(initGraphics);
    registerSubsystem(initAudio);

    // Run our extended initialization
    init();

    std::cout << "All subsystems initialized." << std::endl;
    return 0;
}
```

---

## Notes

- **No-op by Default**: The provided implementation of `init()` is empty. It exists primarily as a stub or hook for future expansion or to maintain a consistent API.
- **Idempotence**: Because `init()` has no side effects in its default form, calling it multiple times is safe. If you add actual initialization code later, ensure idempotence or document any limitations on repeated calls.
- **Thread Safety**: In its current no-op state, `init()` is thread-safe. If you extend `init()` with real logic, consider synchronization mechanisms (e.g., mutexes) if multiple threads may invoke it concurrently.
- **Linker Extensibility**: Some projects use a pattern where custom implementations of `init()` are provided in separate translation units (or dynamically loaded modules). The empty stub ensures a default behavior if no custom version is linked.
- **Documentation Maintenance**: If you modify `init()` to accept parameters, return a status code, or throw exceptions, be sure to update the **Parameters**, **Returns**, and **Exceptions/Errors** sections accordingly.

---
```

# link

# `Shader::link`

## Overview
`Shader::link` finalizes a shader program by linking the previously compiled vertex and fragment shaders. It performs the OpenGL linking step, captures any log output, deletes the individual shader objects once they are no longer needed, and returns a descriptive result indicating success or failure. This function ensures the shader program is ready for use after the link operation completes.

## Parameters
This method takes no parameters.

## Returns
- **Type**: `geode::Result<std::string>`
- **Description**: On success, returns `geode::Ok` containing a success message with the program log. On failure, returns `geode::Err` with an error message that includes the linking log.

## Exceptions / Errors
- Returns `geode::Err("vertex shader not compiled")` if the vertex shader has not been compiled yet.
- Returns `geode::Err("fragment shader not compiled")` if the fragment shader has not been compiled yet.
- If the OpenGL link operation fails, deletes the shader program and returns `geode::Err("shader link failed:\n" + log)`, where `log` contains the detailed log from OpenGL.
- Any OpenGL errors reported via the program info log are surfaced in the returned `Err` or `Ok` message.

## Examples

### Example 1: Linking after compiling shaders
```cpp
Shader shader;
shader.compileVertex(vertexSource);
shader.compileFragment(fragmentSource);
auto result = shader.link();
if (!result) {
    logError("Shader failed to link: {}", result.unwrapErr());
} else {
    logInfo("Shader linked successfully: {}", result.unwrap());
}
```

### Example 2: Checking the log for warnings
```cpp
Shader shader;
shader.compileVertex(legacyVertexSrc);
shader.compileFragment(legacyFragmentSrc);
auto result = shader.link();
std::cout << result.unwrapOr("Shader linking failed and no log was provided.");
```

## Notes
- Even if linking fails, the method ensures the individual shader objects are deleted to avoid resource leaks.
- The internal lambda `getProgramLog` queries the OpenGL program log length and captures the log string for diagnostics.
- The method explicitly checks for both vertex and fragment shader presence before attempting to link, providing early and descriptive error handling.
- After successful linking, owning code can assume the shader program is in a valid state for rendering operations.

# resize

# `RenderTexture::resize`

Resize the underlying OpenGL texture and renderbuffer attachments to match a new viewport or render-target dimensions.

---

## Overview

The `resize` method updates the size of the off-screen render target by reallocating:

1. **Color texture** (`GL_TEXTURE_2D`) with an RGB format.
2. **Depth + stencil renderbuffer** (`GL_RENDERBUFFER`) with a 24-bit depth and 8-bit stencil.

This is typically used when the application window or framebuffer dimensions change, ensuring the render target always matches the current size.

---

## Function Signature

```cpp
void RenderTexture::resize(GLsizei width, GLsizei height) const;
```

---

## Parameters

| Name    | Type      | Description                                                                                  |
|:--------|:----------|:---------------------------------------------------------------------------------------------|
| `width` | `GLsizei` | The new width (in pixels) for the texture and renderbuffer. Must be greater than zero.      |
| `height`| `GLsizei` | The new height (in pixels) for the texture and renderbuffer. Must be greater than zero.     |

---

## Returns

`void`

This function does not return a value. On failure, OpenGL errors may be generated (see **Exceptions / Errors** below).

---

## Exceptions / Errors

This method itself does not throw C++ exceptions, but OpenGL errors can occur under the following conditions:

| Error                        | Condition                                                                                     |
|:-----------------------------|:----------------------------------------------------------------------------------------------|
| `GL_INVALID_VALUE`           | If `width` or `height` is negative or zero (on some implementations)                          |
| `GL_INVALID_OPERATION`       | If no valid OpenGL context is current when calling this method                                |
| `GL_OUT_OF_MEMORY`           | If the GPU cannot allocate the requested texture or renderbuffer storage                      |

You can query errors using `glGetError()` after calling `resize()` to determine if the resize operation succeeded.

---

## Examples

### 1. Resizing on Window Resize Callback

In many applications, you want the off-screen render target to match the window size. For example, in a GLFW framebuffer-size callback:

```cpp
// Global or member variable:
RenderTexture sceneTexture;

// GLFW framebuffer size callback:
void framebuffer_size_callback(GLFWwindow* window, int width, int height)
{
    // Update the viewport for on-screen rendering
    glViewport(0, 0, width, height);

    // Resize our off-screen render texture
    sceneTexture.resize(width, height);
}
```

### 2. Dynamically Adapting to Render-Pass Requirements

Suppose you need a higher-resolution off-screen pass (e.g., for supersampling). You can call `resize()` before rendering:

```cpp
// Desired supersampled resolution (2× window size)
int supWidth  = windowWidth  * 2;
int supHeight = windowHeight * 2;

// Ensure the render texture matches the supersample requirements
sceneTexture.resize(supWidth, supHeight);

// Bind FBO and render scene at higher resolution
framebuffer.bind();
renderScene();
framebuffer.unbind();

// ... then downsample or post-process as needed ...
```

---

## Notes

- **State changes**:  
  - Binds and unbinds the texture (`GL_TEXTURE_2D`) before/after re-specification.  
  - Binds the renderbuffer (`GL_RENDERBUFFER`) but does **not** unbind it. If you require a clean state, unbind explicitly with `glBindRenderbuffer(GL_RENDERBUFFER, 0)` afterward.
- **Internal format**:  
  - Color buffer: `GL_RGB`, 8 bits per component.  
  - Depth + stencil buffer: `GL_DEPTH24_STENCIL8`.
- **Threading / Context**: Must be called on the OpenGL context to which the texture (`tex`) and renderbuffer (`rbo`) are bound.
- **Const correctness**: Although marked `const`, this method mutates GPU-side resources rather than the logical state of the `RenderTexture` object.

---

*End of `RenderTexture::resize` documentation.*

# setFrameSize

# `setFrameSize`

```cpp
void setFrameSize(float width, float height) override;
```

---

## Overview

`setFrameSize` overrides the base EGL‑view implementation to update the rendering surface dimensions and ensure that internal post‑processing render targets always match the new frame size. Internally, it:

1. Calls the base class to update the design resolution and viewport.
2. Verifies that an OpenGL view is present.
3. Resizes two ping‑pong render targets (`ppRt0` and `ppRt1`) to the specified dimensions.

---

## Parameters

| Parameter | Type   | Description                                                  |
|:---------:|:------:|:-------------------------------------------------------------|
| `width`   | float  | The new frame width in pixels.                               |
| `height`  | float  | The new frame height in pixels.                              |

---

## Returns

`void`  
This method does not return a value.

---

## Exceptions / Errors

- **No OpenGL View**  
  If `CCDirector::get()->getOpenGLView()` returns `nullptr`, the method exits early. In this state, the frame size is updated at the protocol level, but the off‑screen buffers (`ppRt0`/`ppRt1`) will **not** be resized.

- **Invalid Dimensions**  
  There is no explicit check against non‑positive or extremely large values for `width`/`height`. Supplying zero, negative, or excessively large dimensions may lead to undefined behavior or GL errors when the render targets are resized.

> **Note:** This function does not throw C++ exceptions.

---

## Examples

### Example 1 – Resizing to Match Window Dimensions

```cpp
// Suppose 'eglView' is your custom CCEGLView subclass instance.
float windowWidth  = 1280.0f;
float windowHeight = 720.0f;

eglView->setFrameSize(windowWidth, windowHeight);
// After this call, both ppRt0 and ppRt1 are resized to 1280×720.
```

### Example 2 – Handling a Desktop Window Resize Event

```cpp
void MyApp::onWindowResized(int newWidth, int newHeight) {
    // Convert to float because setFrameSize expects floats.
    float w = static_cast<float>(newWidth);
    float h = static_cast<float>(newHeight);

    // Update the EGL view and its off-screen buffers.
    _eglView->setFrameSize(w, h);

    // Optionally, update the GL viewport or UI layout here:
    // glViewport(0, 0, newWidth, newHeight);
    // rearrangeUIElements(newWidth, newHeight);
}
```

---

## Notes

- **Base‑class behavior**  
  The call to `CCEGLViewProtocol::setFrameSize(width, height)` updates the design resolution, notifies the director to reset the projection matrix, and adjusts the viewport to the new size.

- **Ping‑pong Render Targets**  
  The members `ppRt0` and `ppRt1` typically represent two off‑screen frame buffers used in post‑processing chains (e.g., bloom, blur). Keeping them in sync with the viewport size is critical to avoid stretch or misaligned rendering artifacts.

- **Casting to `GLsizei`**  
  The float-to-`GLsizei` cast truncates any fractional component. To ensure pixel‐perfect results, pass whole‐pixel values for `width` and `height`.

- **When to call**  
  Invoke `setFrameSize` whenever the window or screen dimensions change (e.g., desktop window resize, device orientation change, enabling/disabling high‑DPI modes). This guarantees that both on‑screen and off‑screen surfaces remain consistent with the display size.

# setup

```markdown
# `RenderTexture::setup`

---

## Overview

The `RenderTexture::setup` method initializes an off‐screen framebuffer object (FBO) along with an associated color texture and a depth‐stencil renderbuffer. After calling this function, your `RenderTexture` instance will be ready to capture rendering results at the specified resolution. Internally, it also preserves and restores any previously bound draw/read framebuffers to avoid disrupting the global OpenGL state.

---

## Function Signature

```cpp
/// Sets up the internal framebuffer, texture, and renderbuffer for rendering.
/// @param width  The width of the texture and renderbuffer in pixels.
/// @param height The height of the texture and renderbuffer in pixels.
void RenderTexture::setup(GLsizei width, GLsizei height);
```

---

## Parameters

| Name    | Type     | Description                                                                              |
|:--------|:---------|:-----------------------------------------------------------------------------------------|
| `width` | `GLsizei`| The horizontal dimension (in pixels) of the color texture and the depth‑stencil buffer. |
| `height`| `GLsizei`| The vertical dimension (in pixels) of the color texture and the depth‑stencil buffer.   |

---

## Return Value

```cpp
void
```

This function does not return a value. It configures the internal members (`fbo`, `tex`, `rbo`) of the `RenderTexture` object.

---

## Errors / Exceptions

- If the newly created framebuffer is not complete (i.e. `glCheckFramebufferStatus(GL_FRAMEBUFFER) != GL_FRAMEBUFFER_COMPLETE`), an error is logged via:

  ```cpp
  geode::log::error("pp fbo not complete, uh oh! i guess i will have to cut off ur pp now");
  ```

- **Note**: The function itself does not throw C++ exceptions. It relies on OpenGL error states and a logging facility for failure reporting.

---

## Detailed Behavior

1. **Save previous framebuffer bindings**  
   Retrieves the currently bound draw and read FBOs (`GL_DRAW_FRAMEBUFFER_BINDING` and `GL_READ_FRAMEBUFFER_BINDING`) so they can be restored later.

2. **Generate and bind a new FBO**  
   Creates one framebuffer (`glGenFramebuffers`) and binds it to `GL_FRAMEBUFFER` for both read/write operations.

3. **Create and attach a color texture**  
   - Generates one texture (`glGenTextures`) and binds it to `GL_TEXTURE_2D`.  
   - Allocates an empty `GL_RGB` image of the specified size (`glTexImage2D`).  
   - Sets common filtering (`GL_LINEAR`) and wrapping (`GL_CLAMP_TO_EDGE`) parameters.  
   - Attaches it as `GL_COLOR_ATTACHMENT0` to the bound FBO.

4. **Create and attach a depth‑stencil renderbuffer**  
   - Generates one renderbuffer (`glGenRenderbuffers`) and binds it to `GL_RENDERBUFFER`.  
   - Allocates storage for `GL_DEPTH24_STENCIL8` of the same size as the texture.  
   - Attaches it to `GL_DEPTH_STENCIL_ATTACHMENT`.

5. **Check framebuffer completeness**  
   Validates the FBO. On failure, logs an error message.

6. **Restore previous FBO bindings**  
   Rebinds the originally bound draw and read framebuffers to avoid side effects on the rest of the application.

---

## Examples

### Example 1: Basic Initialization

```cpp
#include "RenderTexture.hpp"

// Suppose you have a valid OpenGL context here...

// Create a RenderTexture instance
RenderTexture offscreenBuffer;

// Initialize it at 800×600 for off-screen rendering
offscreenBuffer.setup(800, 600);

// Now you can bind offscreenBuffer.getFBO() to render any scene off-screen,
// and later sample offscreenBuffer.getTexture() as a 2D texture.
```

### Example 2: Resizing on Window Stretch

```cpp
#include "RenderTexture.hpp"

RenderTexture sceneTexture;

// Initial setup
sceneTexture.setup(windowWidth, windowHeight);

// GLFW window resize callback
void onWindowResize(int newWidth, int newHeight) {
    // Re-create FBO and attachments to match new resolution
    sceneTexture.setup(newWidth, newHeight);
}

// In your render loop:
glBindFramebuffer(GL_FRAMEBUFFER, sceneTexture.getFBO());
glViewport(0, 0, sceneTexture.getWidth(), sceneTexture.getHeight());

// Render scene here...

// Back to default framebuffer
glBindFramebuffer(GL_FRAMEBUFFER, 0);
glViewport(0, 0, windowWidth, windowHeight);
```

---

## Notes & Considerations

- **OpenGL Context**: Must be called after a valid OpenGL context has been created.
- **State Preservation**: The method saves and restores the draw/read framebuffer bindings—no need to manually rebind your previous FBO.
- **Texture Format**: Uses `GL_RGB` with `GL_UNSIGNED_BYTE`. For HDR or alpha support, you may need to adjust the internal format (e.g. `GL_RGBA16F`) and pixel format accordingly.
- **Depth & Stencil**: Combines depth and stencil in one `GL_DEPTH24_STENCIL8` renderbuffer. If you only need depth, you can modify this to `GL_DEPTH_COMPONENT24` or an alternative.
- **Performance**: Changing the texture size at runtime (e.g. on window resize) can be expensive; do so sparingly.
- **Error Checking**: For production code, you may want to augment this function with `glGetError()` checks around each GL call.

---

## See Also

- [glGenFramebuffers](https://www.khronos.org/registry/OpenGL-Refpages/gl4/html/glGenFramebuffers.xhtml)
- [glFramebufferTexture2D](https://www.khronos.org/registry/OpenGL-Refpages/gl4/html/glFramebufferTexture2D.xhtml)
- [glGenRenderbuffers](https://www.khronos.org/registry/OpenGL-Refpages/gl4/html/glGenRenderbuffers.xhtml)
- [glRenderbufferStorage](https://www.khronos.org/registry/OpenGL-Refpages/gl4/html/glRenderbufferStorage.xhtml)
- [glCheckFramebufferStatus](https://www.khronos.org/registry/OpenGL-Refpages/gl4/html/glCheckFramebufferStatus.xhtml)
```

# setupPostProcess

# `setupPostProcess`

Initializes and configures all the GPU resources (frame buffers, vertex buffers, shaders, uniforms, etc.) required to perform full‑screen post‑processing effects in a Cocos2d‑x/Geode mod. It creates two render targets, sets up a screen‐space quad, compiles & links the custom GLSL shaders, and caches uniform locations for later use.

---

## Overview

`setupPostProcess` is responsible for:
1. Early‑exit if the engine is using legacy drawing.
2. Creating two off‑screen frame buffers (`ppRt0`, `ppRt1`) sized to the current viewport.
3. Generating and uploading a full‑screen quad (`ppVao`, `ppVbo`) that covers the normalized device coordinates (NDC) space (−1..+1).
4. Compiling and linking a vertex/fragment shader pair (`pp-vert.glsl` & `pp-frag.glsl`).
5. Binding attribute locations (`aPosition`, `aTexCoords`) and setting up the initial uniform state (`screen`, `screenSize`, plus custom uniforms `fast`, `first`, and `radius`).

---

## Function Signature

```cpp
void setupPostProcess();
```

---

## Parameters

This function does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns

```cpp
void
```

This function does not return a value. However, on shader compilation or linking failure, it will log an error message and return early.

---

## Errors & Logging

| Condition                        | Action                                                                                               |
|:---------------------------------|:-----------------------------------------------------------------------------------------------------|
| `utils::shouldUseLegacyDraw() == true` | Immediately returns without setting up post‑processing (legacy rendering pipeline in use).         |
| Shader compilation failure       | Logs `Failed to compile shader: <error>` and returns early.                                           |
| Shader linking failure           | Logs `Failed to link shader: <error>` and returns early.                                              |

Both errors use `geode::log::error(...)` for reporting. No exceptions are thrown.

---

## Examples

### Example 1: Basic Initialization in a Custom Layer

```cpp
class MyGameLayer : public cocos2d::CCLayer {
public:
    bool init() override {
        if (!CCLayer::init()) return false;

        // Set up post-processing resources once.
        setupPostProcess();

        // ... your other initialization ...
        return true;
    }
};
```

### Example 2: Reconfiguring on Window Resize

If your mod supports runtime window resizing or display‑factor changes, call `setupPostProcess()` again to recreate the render targets and update viewport‑dependent uniforms:

```cpp
void MyMod::onWindowResize(cocos2d::CCEGLView* view) {
    // Reinitialize all post‑processing resources to the new size.
    setupPostProcess();
}
```

---

## Notes & Implementation Details

- **Legacy Draw Check**  
  The call to `utils::shouldUseLegacyDraw()` ensures compatibility with older drawing pipelines. If legacy draw is active, post‑processing is skipped entirely.
- **Viewport Size & Display Factor**  
  The render target size is fetched from `cocos2d::CCEGLView::getFrameSize()` and scaled by `geode::utils::getDisplayFactor()` to handle high‑DPI (Retina) displays correctly.
- **Double Render Targets (`ppRt0`, `ppRt1`)**  
  Two frame buffers are created to allow ping‑pong rendering (e.g., for multi‑pass blur or bloom effects).
- **Full‑Screen Quad**  
  The static array `ppVertices` contains two triangles (6 vertices) with interleaved position `(x, y)` and texture coordinates `(u, v)`.
- **Shader Files**  
  The GLSL source files are expected in the mod’s resource directory:
  - `<mod_resources>/pp-vert.glsl` (vertex shader)
  - `<mod_resources>/pp-frag.glsl` (fragment shader)
- **Attribute Binding**  
  Attributes are forced to locations 0 (`aPosition`) and 1 (`aTexCoords`) before linking to match the VBO layout.
- **Uniforms**  
  On successful linking, the following uniform locations are cached:
  - `screen`     → texture unit sampler (set to 0)
  - `screenSize` → the current viewport size
  - `fast`, `first`, `radius` → custom effect controls (to be set per‑frame as needed)
- **Error Handling**  
  If shader compilation or linking fails, an error is logged and the function returns early. Downstream rendering must check that the shader was successfully built before using it.
- **Best Practice**  
  Always invoke `setupPostProcess()` **after** the GL context is created and whenever the frame size or display scaling changes to keep everything in sync.

---

_By following the above documentation and examples, you should be able to reliably initialize and manage your post‑processing pipeline in a Cocos2d‑x/Geode environment._

# toggle

# `toggle`

## Overview

The `toggle` method enables or disables a custom hook on the `cocos2d::CCScene::visit` virtual method. Internally, it leverages the `utils::VMTHooker` utility to swap in (or restore) your `CCSceneVisit` callback in place of the original `CCNode::visit` implementation for `CCScene` objects. This is commonly used to inject custom rendering or debugging logic into every scene traversal.

---

## Syntax

```cpp
void toggle(bool enabled);
```

---

## Parameters

| Name      | Type  | Description                                                                                   |
|-----------|-------|-----------------------------------------------------------------------------------------------|
| `enabled` | `bool`| Pass `true` to install (enable) the custom `CCSceneVisit` hook; pass `false` to remove it.   |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Handling

- **Hook Installation/Removal Failure**  
  If the underlying virtual‑table patching fails (for example, due to memory protection or an invalid vtable entry), `utils::VMTHooker` may throw a `std::runtime_error` (or a more specific exception, depending on your implementation).  
  Be prepared to catch exceptions if you wish to handle hook‑related errors gracefully.

---

## Examples

### Example 1: Enable Hook at Application Startup

```cpp
#include "SceneHookManager.h"    // Contains your toggle(...)
#include "cocos2d.h"

int main(int argc, char** argv) {
    // Enable the custom CCSceneVisit hook before running the app
    SceneHookManager::getInstance().toggle(true);

    // Start the Cocos2d-x application loop
    cocos2d::Application::getInstance()->run();
    return 0;
}
```

### Example 2: Disable Hook on Shutdown

```cpp
#include "SceneHookManager.h"

void onApplicationWillTerminate() {
    // Restore the original CCScene::visit behavior before exiting
    SceneHookManager::getInstance().toggle(false);
}
```

### Example 3: Toggle Hook Dynamically at Runtime

```cpp
#include "SceneHookManager.h"

// Somewhere in a settings menu callback:
void SettingsLayer::onHookToggleClicked(bool isChecked) {
    // Dynamically enable or disable scene hooking
    SceneHookManager::getInstance().toggle(isChecked);
}
```

---

## Notes

1. **Hook Signature Must Match**  
   Your hook function `CCSceneVisit` must have the same signature as `cocos2d::CCNode::visit` (i.e., accept a `cocos2d::CCNode*` or `cocos2d::CCScene*`, depending on your cast). For example:
   ```cpp
   void CCSceneVisit(cocos2d::CCScene* scene) {
       // Pre-visit logic (e.g., custom profiling)
       originalVisit(scene);    // Call the original method
       // Post-visit logic (e.g., debug overlays)
   }
   ```
   Ensure you store a pointer to the original function (often provided by `VMTHooker`) so you can invoke it inside your hook.

2. **Thread Safety**  
   Modifying virtual tables is generally **not** thread-safe. Always call `toggle(true/false)` on the main thread or before any scene rendering begins to avoid race conditions.

3. **Lifecycle Considerations**  
   - Enable the hook **before** creating or running any scenes to guarantee your callback is used consistently.  
   - If you disable the hook after scenes have already been constructed, be aware that some scenes may still hold stale vtable pointers until they are reloaded.

4. **Dependency**  
   This method depends on:
   - `utils::VMTHooker<&cocos2d::CCNode::visit, cocos2d::CCScene>`  
   - A properly defined `CCSceneVisit` function  
   - `cocos2d::CCScene` inheriting from `cocos2d::CCNode`

---

> **See Also:**  
> - `utils::VMTHooker`  
> - `cocos2d::CCNode::visit`  
> - `cocos2d::CCScene`  
> - Your custom `CCSceneVisit` callback implementation.

# toggle

```markdown
# `toggle`

## Overview
`toggle` is a simple utility function that sets or clears an internal boolean flag (for example, enabling or disabling a feature, a UI element, or a hardware line). Calling `toggle(true)` will switch the flag **on**, while `toggle(false)` will switch it **off**. This function does not return a value.

---

## Function Signature

```cpp
void toggle(bool flag);
```

---

## Parameters

| Name | Type  | Description                                                   |
|:----:|:-----:|:--------------------------------------------------------------|
| flag | bool  | The desired state:<br>- `true` to turn the feature **on**.<br>- `false` to turn the feature **off**. |

---

## Returns

This function has a **void** return type; it does not return any value.

---

## Exceptions / Errors

This implementation does **not** throw exceptions and does **not** return error codes. It is assumed that toggling can never fail under normal circumstances. If your use‑case may fail (e.g., hardware errors, invalid state), wrap this call in your own error‑handling logic or extend `toggle` accordingly.

---

## Examples

### Example 1: Toggling a Debug Mode
```cpp
#include <iostream>

// Assume toggle internally flips a debug flag used by logging routines.
void toggle(bool flag) {
    static bool debugMode = false;
    debugMode = flag;
    std::cout << "Debug mode is now " 
              << (debugMode ? "ENABLED" : "DISABLED") 
              << std::endl;
}

int main() {
    // Enable debug mode
    toggle(true);
    
    // ... perform operations with verbose logging ...
    
    // Disable debug mode when done
    toggle(false);
    return 0;
}
```

### Example 2: Toggling a UI LED Indicator
```cpp
#include "led_controller.h"  // Hypothetical hardware interface

// Toggle a status LED on or off
void toggle(bool flag) {
    // Underlying API call to turn LED on (true) or off (false)
    LedController::instance().setStatusLed(flag);
}

int main() {
    // Blink: turn LED on
    toggle(true);
    std::this_thread::sleep_for(std::chrono::milliseconds(500));

    // Then turn LED off
    toggle(false);
    return 0;
}
```

---

## Notes

- **Idempotence**: Calling `toggle(true)` multiple times in a row has the same effect as calling it once (same for `toggle(false)`).
- **Thread Safety**: The current implementation is **not** guaranteed to be thread‑safe. If you need to call `toggle` from multiple threads, protect it with a mutex or other synchronization mechanism.
- **Extension Points**:
  - If toggling can fail due to external factors (e.g., hardware faults), consider returning a status code or throwing an exception.
  - You may overload or template this function for more complex state objects.
- **Naming**: Although called `toggle`, this function does **not** “flip” the current state. Instead, it **sets** the state to exactly the boolean value passed in. If you need a true “flip” behavior (no parameters), you can overload it:
  ```cpp
  void toggle() {
      toggle(!currentState());
  }
  ```

---
```

# toggleFullScreen

```markdown
# `toggleFullScreen`

## Overview
`toggleFullScreen` is a helper wrapper that transitions the application between full-screen and windowed modes while safely resetting the post-processing stage. It ensures that GPU resources used for post-processing are torn down before the underlying view toggles full-screen (via `CCEGLView::toggleFullScreen`) and then rebuilt afterward. This sequence avoids dangling framebuffers, shaders, and GL objects that might otherwise become invalid during the display mode change.

Internally, the function performs the following steps:
1. Calls `cleanupPostProcess()` to release all post-processing framebuffers, shaders, and GL handles.
2. Invokes `CCEGLView::toggleFullScreen(value, borderless, fix)` to perform the actual display transition.
3. Calls `setupPostProcess()` to reinitialize all post-processing resources in the new window context.

This pattern is crucial when the GL context or framebuffer dimensions change during a full-screen toggle, since most GPU resources need to be recreated on the new surface.

## Parameters

| Name        | Type   | Description |
|-------------|--------|-------------|
| `value`     | `bool` | `true` to enter full-screen mode, `false` to exit. |
| `borderless` | `bool` | When `true`, switches to a borderless full-screen window (if supported). When `false`, uses the default bordered window style. |
| `fix`       | `bool` | Indicates whether to apply any platform-specific fixes (such as restoring view bounds) after toggling. |

## Returns
| Type | Description |
|------|-------------|
| `void` | Does not return a value; the function operates via side effects (resource cleanup, display mode change, resource setup). |

## Exceptions / Errors
- `toggleFullScreen` itself does not throw C++ exceptions.
- Errors may originate from the underlying calls:
  - `cleanupPostProcess()` may log OpenGL errors if called without a valid context (e.g., `GL_INVALID_OPERATION`) or with invalid handles (e.g., `GL_INVALID_VALUE`), but it defensively checks handles before deleting.
  - `setupPostProcess()` logs errors if shader compilation/linking fails or when legacy drawing mode forces an early return. No exceptions are thrown; failure is communicated via logged messages.
  - `CCEGLView::toggleFullScreen(...)` may fail silently depending on the platform/windowing system; error handling is implementation-defined by Cocos2d-x.

To minimize errors, ensure that a valid OpenGL context is current before calling `toggleFullScreen` and that your shader source files are available when `setupPostProcess()` runs.

## Examples

### Example 1: Toggling Full-screen from a Custom Layer Button
```cpp
void MyLayer::onFullScreenButtonPressed() {
    // Enter borderless full-screen mode and reinitialize the post-process stack safely.
    toggleFullScreen(true, true, true);
}
```

### Example 2: Restoring Windowed Mode in Settings Menu
```cpp
void SettingsManager::restoreWindowedMode() {
    // Exiting full-screen while ensuring post-processing resources are recreated afterwards.
    toggleFullScreen(false, false, true);
}
```

### Example 3: Responding to Display Configuration Change
```cpp
void MyApp::onDisplayChanged(bool enableFullScreen) {
    // Some platforms require a fix flag to realign the view bounds.
    toggleFullScreen(enableFullScreen, true, true);
}
```

## Notes
- **Resource Safety**: Always cleans up post-processing resources before toggling full-screen to avoid using stale framebuffers or shaders after the display surface changes.
- **Reinitialization**: Rebuilding the post-processing pipeline after the toggle ensures framebuffers are recreated with the correct size and updated uniforms (via `setupPostProcess()`).
- **Platform Variations**: The `fix` parameter is provided to handle platform-specific quirks (e.g., resizing glitches on Windows or macOS). Its exact behavior depends on the Cocos2d-x backend implementation.
- **Borderless Windowing**: The `borderless` flag is appealed to when emulating a “true” full-screen experience without the window chrome, but it still runs in a window. Use `borderless = false` if you need standard OS borders.
- **Legacy Draw Compatibility**: If `setupPostProcess()` detects that legacy drawing is active, it will exit early and skip post-processing reinitialization. In such scenarios, full-screen toggles still occur, but no post-processing re-setup happens.
- **Call Context**: You must call `toggleFullScreen` from a context where both the renderer and the GL context are valid. Invoking it after the context has been destroyed may lead to OpenGL errors during `cleanupPostProcess()` or `setupPostProcess()`.

By wrapping the full-screen transition between `cleanupPostProcess()` and `setupPostProcess()`, this function encapsulates a safe pattern for mode changes that could otherwise corrupt your rendering pipeline.
```

# update

```markdown
## `update`

### Overview
Updates the blur animation state based on the current engine toggle state, blur settings, and elapsed time. This method adjusts an internal blur timer, clamps it within valid bounds, and computes the blur progress factor used by the renderer. It ensures blur transitions respond smoothly to user toggling and respects the configured blur speed and renderer capabilities.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `_` (unnamed) | `float` | Placeholder parameter typically representing the elapsed delta time. Although unused directly, it maintains compatibility with the expected update callback signature. |

### Returns
- `void`  
  This function does not return a value; it updates internal member variables (`blurTimer` and `blurProgress`) as side effects.

### Exceptions / Errors
- None.  
  The method performs internal bounds checking and does not throw exceptions.

### Examples

1. **Standard engine update loop**
   ```cpp
   void GuiManager::update(float delta) {
       blurEffect.update(delta); // Keeps blur timer synchronized with the frame updates.
   }
   ```
   In this usage, `update` is invoked each frame with the delta time. Even though the parameter is unused, the method advances or retracts the blur animation depending on whether the engine is toggled.

2. **Conditional blur control**
   ```cpp
   void SettingsPanel::onToggleBlur(bool enabled) {
       Engine::get().setToggled(enabled);
       blurEffect.update(0.f); // Immediately refresh blur progress to reflect new state.
   }
   ```
   After toggling blur in the settings panel, calling `update` ensures the blur progress is recalculated instantly so that the UI renderer can respond without waiting for the next frame.

### Notes
- The function queries the global `ThemeManager` to determine the current blur speed and whether blur effects are enabled. If blur is disabled or using a renderer that does not support it (e.g., `RendererType::Cocos2d`), `blurProgress` is reset to `0`.
- `blurTimer` is clamped between `0` and the configured blur duration to prevent overflow or negative values.
- When the duration is zero, the method treats the blur transition as instantaneous: progress snaps to `1` when toggled on and `0` when toggled off.
- Although a float parameter is part of the signature (to match the expected updater interface), it is not used internally; the method relies on the actual delta time obtained from `CCDirector` to keep animations consistent with the engine’s timing.
```

# update

# `update`

```cpp
void update(float /*deltaTime*/) {}
```

---

## Overview

The `update` function provides a hook for advancing or refreshing an object’s state based on a time step or any other continuous parameter. Although the base implementation is empty, it is intended to be overridden by derived classes (e.g., game entities, simulations, animations) to perform per-frame or per-tick updates.

---

## Parameters

| Name       | Type   | Description                                                     |
|------------|--------|-----------------------------------------------------------------|
| `deltaTime` | `float` | The elapsed time (in seconds) or step value used to drive the update logic. |

> **Note:** In the provided source code the parameter is unnamed, but conceptually it represents the time delta or step for the update.

---

## Returns

This function does **not** return a value.

| Return Type | Description                |
|-------------|----------------------------|
| `void`      | No return value.           |

---

## Exceptions / Errors

This implementation does **not** throw any exceptions or produce errors. Derived or overriding implementations should document any exceptions they may raise (for example, on invalid state or resource failures).

---

## Examples

### Example 1: Simple Subclass Override

```cpp
#include <iostream>

class Entity {
public:
    // Base implementation does nothing.
    virtual void update(float /*deltaTime*/) {}
};

class Player : public Entity {
public:
    float position = 0.0f;
    float speed = 5.0f;

    void update(float deltaTime) override {
        // Move the player in the +X direction.
        position += speed * deltaTime;
        std::cout << "Player position: " << position << std::endl;
    }
};

int main() {
    Player player;
    player.update(0.016f); // Simulate ~60 FPS frame time.
    return 0;
}
```

### Example 2: Game Loop Usage

```cpp
#include <chrono>
#include <thread>
#include <iostream>

// Stand‑in for some game or simulation system
void update(float deltaTime) {
    // User‑provided update logic goes here.
    std::cout << "Updating systems with dt = " << deltaTime << "s\n";
}

int main() {
    using clock = std::chrono::high_resolution_clock;
    auto lastTime = clock::now();

    bool running = true;
    while (running) {
        auto currentTime = clock::now();
        std::chrono::duration<float> elapsed = currentTime - lastTime;
        lastTime = currentTime;

        float deltaTime = elapsed.count();
        update(deltaTime);

        // Break after one iteration for demonstration purposes.
        running = false;
        std::this_thread::sleep_for(std::chrono::milliseconds(16));
    }
    return 0;
}
```

---

## Notes

- **Empty Base Implementation**  
  The base `update(float)` does nothing by default. It is designed to be overridden in subclasses or by user code.
  
- **Parameter Naming**  
  Although the example signature omits the parameter name, you should give it a meaningful identifier (e.g., `deltaTime`, `elapsed`, `step`) to clarify its intended purpose.

- **Precision & Accumulation**  
  When using floating‑point delta times, be mindful of precision and potential drift over long runtimes. For critical simulations, consider fixed‑point or double‑precision accumulators.

- **Threading & Timing**  
  In multi-threaded or high-frequency systems, ensure that `update`’s workload is thread-safe and that timing measurements are consistent across frames.

- **Overriding Advice**  
  Always call the base implementation (`Entity::update(deltaTime)`) if it contains essential logic—otherwise, omit it if the base method is purely a stub.