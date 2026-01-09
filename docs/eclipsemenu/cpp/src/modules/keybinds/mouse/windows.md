# convertMouseKey

```markdown
## `convertMouseKey`

### Overview
`convertMouseKey` maps GLFW mouse button identifiers to the corresponding `Keys` enumeration values used within the application. It provides a centralized way to translate GLFW mouse input constants (e.g., `GLFW_MOUSE_BUTTON_LEFT`) into the internal `Keys` representation (`Keys::MouseLeft`, `Keys::MouseRight`, etc.), ensuring consistent handling of mouse button events across the codebase.

### Parameters
| Name    | Type | Description |
|---------|------|-------------|
| `button` | `int` | GLFW mouse button identifier received from input callbacks (e.g., `GLFW_MOUSE_BUTTON_LEFT`, `GLFW_MOUSE_BUTTON_RIGHT`, etc.). |

### Returns
| Type | Description |
|------|-------------|
| `Keys` | The corresponding `Keys` enum value representing the requested mouse button. If the `button` value is not recognized, `Keys::None` is returned. |

### Exceptions/Errors
- This function does not throw exceptions.
- Unsupported `button` values result in `Keys::None`, providing a safe fallback rather than raising an error.

### Examples
#### Example 1: Handling a left mouse button press
```cpp
void onMouseButton(int button, int action) {
    if (action == GLFW_PRESS) {
        Keys key = convertMouseKey(button);
        if (key == Keys::MouseLeft) {
            // Handle left mouse button press
        }
    }
}
```

#### Example 2: Logging mouse button names
```cpp
void logMouseButton(int button) {
    Keys key = convertMouseKey(button);
    switch (key) {
        case Keys::MouseLeft:
            std::cout << "Left button pressed\n";
            break;
        case Keys::MouseRight:
            std::cout << "Right button pressed\n";
            break;
        case Keys::MouseMiddle:
            std::cout << "Middle button pressed\n";
            break;
        default:
            std::cout << "Unknown mouse button\n";
    }
}
```

### Notes
- The translation covers the five standard mouse buttons recognized by GLFW: left, right, middle, and two extra buttons (`GLFW_MOUSE_BUTTON_4` and `GLFW_MOUSE_BUTTON_5`).
- Additional mouse buttons beyond those covered by GLFW (or non-standard extensions) will fall into the `default` case and return `Keys::None`. If custom button support is needed, extend the switch statement accordingly.
- The function relies on the `Keys` enumeration being defined elsewhere in the project, with members such as `MouseLeft`, `MouseRight`, `MouseMiddle`, `MouseButton4`, `MouseButton5`, and `None`.
```

# onGLFWMouseCallBack

```markdown
## `onGLFWMouseCallBack`

### Overview
`onGLFWMouseCallBack` is a GLFW mouse button callback handler that integrates the raw GLFW input events with the application's input management layer. It first forwards the event to `CCEGLView::onGLFWMouseCallBack` (ensuring any engine-level handling executes) and then maps the GLFW mouse button to the application's `Keys` enumeration using `convertMouseKey`. Depending on the action (`GLFW_PRESS` or `GLFW_RELEASE`), it informs the singleton `Manager` instance to register a key press or release, allowing the rest of the application to react to mouse input in a consistent, centralized manner.

### Parameters
| Name     | Type                   | Description |
|----------|------------------------|-------------|
| `window`  | `GLFWwindow*`          | The GLFW window that received the mouse event. |
| `button`  | `int`                  | GLFW mouse button identifier (e.g., `GLFW_MOUSE_BUTTON_LEFT`). |
| `action`  | `int`                  | GLFW action constant describing the event (`GLFW_PRESS`, `GLFW_RELEASE`, etc.). |
| `mods`    | `int`                  | Bitfield describing modifier keys held during the event (e.g., `GLFW_MOD_SHIFT`). |

### Returns
| Type | Description |
|------|-------------|
| `void` | This function does not return a value; it processes the mouse event internally. |

### Exceptions/Errors
- No exceptions are thrown.
- Invalid mouse buttons are handled gracefully because `convertMouseKey` will map unknown buttons to `Keys::None`, which results in no registration calls.

### Examples
#### Example 1: Registering a left mouse press
```cpp
void setupMouseCallback(GLFWwindow* window) {
    glfwSetMouseButtonCallback(window, [](GLFWwindow* wnd, int button, int action, int mods) {
        onGLFWMouseCallBack(wnd, button, action, mods);
    });
}
```
When the user presses the left mouse button, the callback converts it to `Keys::MouseLeft` and instructs the `Manager` to register a key press so gameplay logic or UI code listening for that key can react.

#### Example 2: Handling release for custom tooltip logic
```cpp
void onCustomMouseRelease(GLFWwindow* window, int button, int action, int mods) {
    onGLFWMouseCallBack(window, button, action, mods);
    if (action == GLFW_RELEASE && button == GLFW_MOUSE_BUTTON_RIGHT) {
        tooltipManager->hideActiveTooltip();
    }
}
```
The central callback keeps the input state consistent while allowing additional custom behavior (like hiding tooltips) after the manager processes the release.

### Notes
- This callback is meant to be set directly with `glfwSetMouseButtonCallback` so the GLFW framework drives input handling.
- The function relies on `Manager::get()` and `convertMouseKey` being properly implemented; `Manager` is expected to expose `registerKeyPress`/`registerKeyRelease` for updating the current input state.
- Modifier flags (`mods`) are passed through to the base `CCEGLView` handler, allowing engine-level code to observe keys like Shift or Control even if this function does not use them directly.
- Only `GLFW_PRESS` and `GLFW_RELEASE` actions trigger manager updates; other actions (e.g., `GLFW_REPEAT`) are ignored unless handled elsewhere.
```