# init

```markdown
# `KeybindComponentNode::init`

## Overview
Initializes a `KeybindComponentNode`, a custom menu node that visually represents a keybind option in the settings UI. It configures the layout, display labels, action buttons (delete, replace key, and reset), and hooks the keybind selection logic. This function is typically called when constructing the node so it appears with the correct width and reflects the current state of the bound key.

## Parameters

| Name   | Type   | Description |
| ------ | ------ | ----------- |
| `width` | `float` | The total width (in points) allotted to the node. This determines how much horizontal space can be used for the label, key button, and optional action buttons. The content size is set to `{width, 28.f}` internally, so width should be sufficient to accommodate all expected child controls.|

## Returns
| Type   | Description |
| ------ | ----------- |
| `bool` | `true` if initialization succeeds; `false` if the underlying `CCMenu` base class fails to initialize. Failing to initialize prevents the node from being used. |

## Exceptions/Errors
- `CCMenu::init()` may fail. In that case, `init` exits early and returns `false`.
- `m_component` and related pointers are assumed to be valid. Null checks are not performed here, so if `m_component` is not set prior to calling `init`, behavior is undefined.

## Examples

### Example 1: Creating a Keybind Component in a Settings Layer
```cpp
auto node = new KeybindComponentNode(someComponent);
if (node && node->init(320.f)) {
    node->setPosition({ 10.f, 200.f });
    this->addChild(node);
} else {
    CC_SAFE_DELETE(node);
}
```
This snippet shows how to instantiate the node with a fixed width of 320 and add it to a layer. The node will display the component title, current keybind, and appropriate action buttons.

### Example 2: Pairing With a Scroll View
```cpp
auto keybindNode = KeybindComponentNode::create();
keybindNode->setComponent(keybindComponent);
if (keybindNode->init(scrollViewWidth - 20.f)) {
    scrollView->addChild(keybindNode);
    keybindNode->setPosition({ 10.f, scrollView->getContentSize().height - 50.f });
}
```
When placing inside a scroll view, pass a slightly reduced width so it fits within the scrollable content margins; the node handles layout internally.

## Notes
- The method sets the node's ID using the component’s ID, enabling automated testing or theming logic to target the node via string identifiers.
- The width parameter controls the label width (half of the width) and button spacing. Adjusting it affects the interplay between the label and keybind button.
- If the component supports deletion (`canDelete()`), a trash icon button is created and positioned to the right. This button triggers `KeybindComponentNode::onDelete`.
- The current keybind name is retrieved from configuration via `config::get` and displayed in a styled `TranslatedLabel`.
- The key selection button is created with a `CCScale9Sprite`, themed using `ThemeManager`, and opens `SelectKeybindPopup` to allow the user to choose a new key.
- When the component defines a default key, a reset button is added. Clicking it reverts the binding to the default value, updates the label, triggers the component callback, and hides the button once the default is restored.
- Position offsets are carefully calculated (`offset` variable) to ensure spacing between the right-aligned controls.
- Scaling factors (e.g., `m_keyName` scaled by 1.2, button sprite scaled by 0.6, and `m_scaleMultiplier`) are used to visually balance the button sizes within the overall node.
```

# update

```markdown
# `update(float)` Method Documentation

## Overview
The `update` method serves as the per-frame input handler for a key-binding dialog or widget. It continuously monitors the relevant key inputs and reacts when the user presses a key to bind. While running, it also respects the state of a close button and temporarily ignores input until the user releases the mouse button. Once a valid key is detected, it commits the binding change and closes the dialog.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `float` | `float` | Delta time since the last update call, typically used for time-based logic. In this implementation, the parameter is unused but preserved to match the overridden interface signature. |

## Returns
The method returns `void`. It performs side effects (input handling, binding changes, and closing) without producing a return value.

## Exceptions/Errors
This method does not throw exceptions or report errors directly. It assumes that dependent members (`m_closeBtn`, `m_ignoreInput`, `keybinds`, etc.) are properly initialized.

## Examples

### Example 1: Binding a Key
When the binding dialog is open and the close button is not selected:
1. The user presses the `Keyboard::A` key.
2. The `update` method detects this key press.
3. It clears the waiting state, calls `triggerChange` with `Keys::A` to record the binding, and invokes `onClose(nullptr)` to close the dialog.

### Example 2: Waiting for Mouse Button Release
If the user has clicked the close button, `m_ignoreInput` becomes `true`:
1. The next `update` call sees `m_ignoreInput == true`.
2. It checks whether the left mouse button is still held down. If it is, the method keeps ignoring input until release.
3. Once the button is released, normal input handling resumes on subsequent frames.

## Notes
- The method overrides a base-class `update` and follows the typical game loop pattern, so it is expected to be called every frame with the elapsed time.
- Input is ignored while the close button is selected to prevent accidental key bindings.
- A dedicated guard (`m_ignoreInput`) ensures that once input has been ignored (e.g., due to a mouse click), no new binding is triggered until the mouse button is fully released.
- On mobile builds, the left mouse button (`Keys::MouseLeft`) is skipped to avoid treating taps as binding changes, since screen taps typically correspond to mouse input on touch devices.
- The key scan range loops from `Keys::A` to `Keys::LastKey`, relying on the underlying `keybinds::isKeyDown` function for detection.
- Once a valid key press is detected, the dialog stops waiting for new input (`m_waitingForInput = false`), triggers the new binding, and calls the close handler to dismiss the dialog.

# update

# `update`

## Overview
The `update` method handles real-time input polling for rebinding custom keybinds within a UI context. It ensures that input is only accepted when no close button is selected and mouse buttons are released, then scans through all keys to detect user selection. Once a valid keypress is detected, it updates the binding, exits the waiting state, and closes the binding dialog.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| _unnamed_ | `float` | Delta time or frame time provided by the caller. Although not used directly in this implementation, it allows the method to conform to the expected update interface and may be required for future timing-related logic. |

## Returns
`void` — This method performs its side effects (input handling and binding updates) and does not return a value.

## Exceptions/Errors
This method does not throw exceptions or produce error codes. However, it implicitly ignores input while:
- The close button is selected (`m_closeBtn->m_bSelected`),
- The left mouse button remains pressed (`m_ignoreInput` is `true` while `keybinds::Keys::MouseLeft` is down).

## Examples

### Example 1: Handling Input in a Keybinding Dialog
```cpp
void KeybindDialog::update(float dt) {
    m_keyBindInput->update(dt);
    // Additional UI logic...
}
```
When the user enters the keybind dialog, `update` is invoked every frame so that each keypress is captured. If the user selects the close button or holds down the mouse button, further input is temporarily ignored to prevent accidental binding.

### Example 2: Rebinding an Input Action
```cpp
void JumpAction::pollForRebind(float dt) {
    m_keybindField->update(dt);
    if (!m_keybindField->isWaiting()) {
        std::cout << "Jump action bound to: " << m_keybindField->getBoundKey() << std::endl;
    }
}
```
During a rebind operation, the dialog calls `update` continuously. When the player presses a key (excluding the left mouse click for touchscreen devices), the dialog exits the waiting state, triggers the binding change, and closes.

## Notes
- Input is ignored while the close button is highlighted to prevent any accidental rebinding during close interactions.
- To prevent unwanted touches on touchscreen devices from interfering, the left mouse button (`MouseLeft`) is skipped during the key scan.
- Once a keypress is detected, the dialog exits the “waiting for input” state, calls `triggerChange` with the selected key, invokes `onClose`, and finishes processing for that frame.
- The method relies on global input helpers (e.g., `keybinds::isKeyDown`) and assumes `m_closeBtn`, `m_ignoreInput`, `m_waitingForInput`, `triggerChange`, and `onClose` are properly initialized elsewhere in the class.
- This function is intended to be called every frame within an update loop (e.g., a scene or UI manager) and should be executed before key handling in other systems to ensure the most recently pressed key is captured.