# convertGlfwKey

```markdown
# `convertGlfwKey`

## Overview
`convertGlfwKey` translates GLFW key codes into the application's internal `Keys` enumeration. This function acts as a mapping layer between GLFW’s key constants (used for input callbacks) and the engine’s own key representation, ensuring consistent handling of keyboard input across the codebase.

## Parameters
- `key` (`int`): The GLFW key code received from an input callback (e.g., `GLFW_KEY_SPACE`, `GLFW_KEY_A`). This value is matched against known GLFW key constants to find the corresponding `Keys` enum member.

## Returns
- `Keys`: The corresponding value from the internal `Keys` enumeration that represents the same physical key. If the provided GLFW key code is not recognized, the function returns `Keys::Unknown`.

## Exceptions / Errors
- This function does not throw exceptions. It defaults to returning `Keys::Unknown` when the `key` value is not covered by the switch statement, gracefully handling unsupported GLFW keys.

## Examples

### Example 1: Handling a key press in a GLFW key callback
```cpp
void keyCallback(GLFWwindow* window, int key, int scancode, int action, int mods) {
    if (action == GLFW_PRESS) {
        Keys mappedKey = convertGlfwKey(key);
        if (mappedKey != Keys::Unknown) {
            inputHandler.onKeyPressed(mappedKey);
        }
    }
}
```

### Example 2: Logging the internal key representation for debugging
```cpp
void logKey(int glfwKey) {
    Keys internalKey = convertGlfwKey(glfwKey);
    std::cout << "GLFW key " << glfwKey << " mapped to internal key "
              << static_cast<int>(internalKey) << std::endl;
}
```

## Notes
- The switch covers letters, digits, function keys, keypad keys, and common modifiers; any GLFW keys added later must be appended to maintain coverage.
- For unrecognized GLFW keys (e.g., custom platform-specific keys), the fallback `Keys::Unknown` enables calling code to ignore or specially handle them without crashing.
- Since the function only performs a simple mapping, it is efficient and suitable for use in performance-sensitive input loops.
```

# onGLFWKeyCallback

```markdown
# `onGLFWKeyCallback`

## Overview
`onGLFWKeyCallback` is the key event handler invoked by GLFW whenever a keyboard key changes state. It forwards the raw GLFW key codes through `convertGlfwKey` into the application’s internal `Keys` enumeration and notifies the `Manager` singleton about presses and releases. After handling application-specific input, it delegates to `CCEGLView::onGLFWKeyCallback` to allow the underlying framework to process the same event.

## Parameters
| Name       | Type             | Description |
|------------|------------------|-------------|
| `window`   | `GLFWwindow*`    | Pointer to the GLFW window that received the input event. |
| `key`      | `int`            | GLFW key code of the key that changed state (e.g., `GLFW_KEY_A`). |
| `scancode` | `int`            | Platform-specific scancode for the key. |
| `action`   | `int`            | Action representing the key state (`GLFW_PRESS`, `GLFW_RELEASE`, `GLFW_REPEAT`). |
| `mods`     | `int`            | Bitfield describing modifier keys held down (e.g., `GLFW_MOD_SHIFT`). |

## Returns
- `void`

## Exceptions / Errors
- This function does not throw exceptions. All operations (key conversion, manager notification, delegation) are guaranteed to succeed assuming the underlying GLFW and manager APIs are functional.

## Examples

### Example 1: Registering the callback with GLFW
```cpp
GLFWwindow* window = glfwCreateWindow(1024, 768, "App", nullptr, nullptr);
glfwSetKeyCallback(window, [](GLFWwindow* w, int key, int scancode, int action, int mods) {
    onGLFWKeyCallback(w, key, scancode, action, mods);
});
```
This registers `onGLFWKeyCallback` as the GLFW key callback so that every key press and release is routed through the application’s input handling pipeline.

### Example 2: Custom processing before or after delegation
```cpp
void customOnKey(GLFWwindow* window, int key, int scancode, int action, int mods) {
    if (key == GLFW_KEY_ESCAPE && action == GLFW_PRESS) {
        pauseGame();
    }
    onGLFWKeyCallback(window, key, scancode, action, mods);
}
```
Here, `customOnKey` performs application-specific logic (e.g., pausing on Escape) and then relies on `onGLFWKeyCallback` to handle the standard key registration and framework callback.

## Notes
- Only `GLFW_PRESS` and `GLFW_RELEASE` actions trigger `Manager` notifications; `GLFW_REPEAT` is passed through to `CCEGLView` but not registered as a distinct press or release.
- `convertGlfwKey` ensures compatibility between GLFW’s key codes and the engine’s internal `Keys` enum, so manager logic remains consistent regardless of GLFW changes.
- After application-level handling, the function always calls `CCEGLView::onGLFWKeyCallback`, ensuring any default or extended behaviors provided by the framework are preserved.
- This callback should be set once during initialization, and it assumes `Manager::get()` returns a valid singleton instance.