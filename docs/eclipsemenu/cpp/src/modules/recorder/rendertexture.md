# begin

```markdown
# `RenderTexture::begin`

## Overview
Initializes a render-to-texture workflow by creating and configuring the OpenGL texture, framebuffer (FBO), and necessary state needed for off-screen rendering. This method captures the current framebuffer and renderbuffer bindings so they can be restored later, prepares a texture with the render target dimensions, and attaches it to a newly created framebuffer, making it ready for drawing operations.

## Parameters
This method does **not** take any parameters.

## Returns
- `void`  
  This method does not return a value.

## Exceptions / Errors
While the method does not throw C++ exceptions directly, it interacts heavily with OpenGL state and can generate the following OpenGL errors:
- `GL_INVALID_ENUM`, `GL_INVALID_VALUE`, or `GL_INVALID_OPERATION` if OpenGL calls receive invalid inputs or are invoked in an incorrect context (for instance, if no valid OpenGL context is bound).
- `GL_OUT_OF_MEMORY` if texture or framebuffer creation fails due to insufficient GPU memory.
- `GL_FRAMEBUFFER_UNSUPPORTED` if the combination of attachments is not supported by the current implementation when calling `glFramebufferTexture2D`.

To detect errors programmatically, call `glGetError()` after `begin()` if error handling is required.

## Examples

### Example 1: Off-screen rendering setup
```cpp
RenderTexture renderTexture(1024, 768);
renderTexture.begin();
// ... Render scene here using the FBO bound inside begin() ...
renderTexture.end(); // Assume this method restores the old framebuffer/renderbuffer.
```
This example initializes a 1024×768 render texture, binds it for drawing, and allows subsequent rendering commands to operate on the texture rather than the default framebuffer.

### Example 2: Preparing a texture for post-processing
```cpp
RenderTexture sceneBuffer(1920, 1080);
sceneBuffer.begin();
// Render the scene into the texture
sceneBuffer.end();

// Later, bind the generated texture to apply a post-processing shader
glActiveTexture(GL_TEXTURE0);
glBindTexture(GL_TEXTURE_2D, sceneBuffer.getTexture());
applyPostProcessingShader();
```
Here, the method is used to capture an entire scene into a texture, which is later sampled by post-processing routines.

## Notes
- The method dynamically determines the appropriate `GL_UNPACK_ALIGNMENT` based on the texture width and pixel format (assumed 32 bits per pixel) to ensure correct memory alignment during texture uploads.
- Texture filtering is initially set to `GL_LINEAR` while the texture is created, then switched to `GL_NEAREST` before unbinding; this is likely intentional to produce a crisp render target while preparing for sampling or blitting later.
- Both the previous framebuffer (`m_oldFBO`) and renderbuffer (`m_oldRBO`) bindings are preserved so that the caller can restore them in a corresponding `end()` method, preventing state leakage.
- Because `glPixelStorei` alignment influences how pixel data is read from CPU memory, the logic ensures compatibility even with widths that are not multiples of 8.
- Developers should ensure that `m_width` and `m_height` are valid positive integers before calling `begin()` to avoid creating resources of invalid dimensions.
- Callers should verify framebuffer completeness (e.g., via `glCheckFramebufferStatus(GL_FRAMEBUFFER)`) if additional attachments are expected or if rendering issues arise.
```

# capture

```markdown
# `RenderTexture::capture`

## Overview
Captures the rendered output of a specified `cocos2d::CCNode` into a pre-allocated pixel buffer. This method binds the render texture’s framebuffer, forces the node to render using a custom projection, reads the resulting pixels in RGBA format, and signals when the frame data is ready. It is typically used for off-screen rendering tasks such as generating thumbnails, performing pixel-level analysis, or encoding post-processed frames.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `node` | `cocos2d::CCNode*` | Pointer to the node tree that should be rendered into the texture. The node (and its children) will be visited while the framebuffer is bound. |
| `buffer` | `std::span<uint8_t>` | A span describing a writable block of memory large enough to hold `width × height × 4` bytes of pixel data (one byte per RGBA channel). Pixels are written starting from the bottom-left corner of the render target. |
| `frameReady` | `utils::spinlock&` | A spinlock used as a lightweight signal mechanism. The lock is set to `true` once the pixel data has been fully populated, allowing other threads to safely consume the buffer contents. |

## Returns
- `void` – Completion of the method indicates that the buffer contains the latest rendered frame and the `frameReady` signal has been released.

## Exceptions / Errors
- OpenGL errors may occur if the framebuffer bindings, viewport setup, or pixel readback fail. Check `glGetError()` if capture fails or if the buffer contains corrupted data.
- Mis-sized `buffer` spans (e.g., too small for `width × height × 4`) will result in memory corruption or incomplete reads. Ensure the span matches the backing texture size.
- If `node` is `nullptr`, the method has undefined behavior and may crash. Always validate the node pointer before calling.

## Examples

### Example 1: Capturing a HUD layer into a raw buffer for serialization
```cpp
// Assume m_renderTexture is already configured with width/height.
std::vector<uint8_t> pixelBuffer(m_renderTexture.getWidth() * m_renderTexture.getHeight() * 4);
utils::spinlock frameReady;

frameReady.set(false);
m_renderTexture.capture(hudLayer, pixelBuffer, frameReady);

// Wait for capture to finish (polling a spinlock in this simplified context)
while (!frameReady.test()) {
    // spin or sleep briefly
}

// pixelBuffer now contains RGBA data ready for serialization
serializeFrame(pixelBuffer);
```

### Example 2: Posting a captured frame to an encoder on a worker thread
```cpp
std::vector<uint8_t> pixels(m_renderTexture.getWidth() * m_renderTexture.getHeight() * 4);
utils::spinlock frameSignal;

frameSignal.set(false);
m_renderTexture.capture(sceneRoot, pixels, frameSignal);

// Immediately hand off to encoder; encoder thread waits on the same spinlock
encoderThread.enqueue([&, pixels = std::move(pixels)]() mutable {
    frameSignal.wait(true); // pseudocode for waiting until capture sets ready
    encodeFrame(pixels.data(), m_renderTexture.getWidth(), m_renderTexture.getHeight());
});
```

## Notes
- The capture process temporarily changes the director’s projection to `kCCDirectorProjectionCustom` to ensure the node renders exactly into the framebuffer, and restores it afterward.
- `glReadPixels` reads data in bottom-up order, matching OpenGL’s coordinate system. Consumers may need to vertically flip the buffer before usage if their pipeline expects top-left origin.
- The viewport and framebuffer binding are restored after the capture to avoid side effects on the rest of the rendering pipeline.
- This method must be called on the rendering thread because it manipulates OpenGL state. Calling it from another thread will result in undefined behavior.
- Ensure the OpenGL context is current before invoking `capture`; otherwise, framebuffer operations will fail.
```

# end

# `RenderTexture::end() const`

## Overview

The `end()` method finalizes and cleans up the resources associated with a `RenderTexture` object. Specifically, it deletes the OpenGL texture and framebuffer objects that were previously created. Calling this function ensures that GPU memory is released and no longer tracked by OpenGL.

---

## Parameters

This method takes **no** parameters.

```cpp
void RenderTexture::end() const;
```

---

## Returns

- **Type:** `void`

This function does not return a value.

---

## Exceptions / Errors

- **OpenGL Errors:**  
  - If an OpenGL context is not current or invalid when `end()` is called, the calls to `glDeleteTextures` or `glDeleteFramebuffers` may generate OpenGL errors (e.g., `GL_INVALID_OPERATION`).  
  - No C++ exceptions are thrown by this method; any error handling must be done via OpenGL error checks (e.g., `glGetError()`).

---

## Examples

### Example 1: Basic Cleanup

```cpp
#include "RenderTexture.hpp"

// ... (RenderTexture is created and used earlier in code)
RenderTexture renderTex;
// Use the render texture for drawing operations...
// ...

// Once finished with the RenderTexture, release its GPU resources:
renderTex.end();
```

### Example 2: Encapsulated RAII Wrapper

Below is an example of using an RAII-style wrapper that automatically calls `end()` when going out of scope:

```cpp
#include "RenderTexture.hpp"

class ScopedRenderTexture {
public:
    explicit ScopedRenderTexture(RenderTexture& rt) : m_rt(rt) {}
    ~ScopedRenderTexture() {
        m_rt.end();
    }
private:
    RenderTexture& m_rt;
};

void renderScene() {
    RenderTexture rt;
    // Initialize and use rt...
    // ...

    // Automatically cleans up on function exit:
    ScopedRenderTexture scopeGuard(rt);

    // More rendering code...
}
```

---

## Notes

- **Idempotence:**  
  Calling `end()` multiple times is safe **only** if `m_texture` and `m_fbo` are reset to zero after deletion (not shown in snippet). Otherwise, subsequent calls may attempt to delete already-deleted resources, leading to OpenGL errors.
  
- **OpenGL Context:**  
  Ensure a valid and current OpenGL context before calling `end()`. Deleting textures or framebuffers without a valid context will fail.

- **Thread Safety:**  
  This method is **not** thread-safe. OpenGL resource creation and deletion should occur on the thread where the context is current (typically the main/render thread).

- **Performance Consideration:**  
  Deleting and recreating textures/framebuffers frequently can incur performance penalties. If you plan to reuse resources repeatedly, consider pooling or resetting them instead of destroying them outright.

---

*End of `RenderTexture::end()` documentation.*