# create

```markdown
# `ModalPopup::create`

## Overview
Constructs and initializes a new `ModalPopup` instance using the provided popup configuration. The function allocates the object, attempts to initialize it with standard dimensions and styling, and returns an autoreleased pointer for use within the application’s UI layer. It provides a safe factory-style entry point that ensures failed initialization results in a clean, null state rather than a partially constructed object.

## Parameters
| Name      | Type                     | Description |
|-----------|--------------------------|-------------|
| `settings` | `eclipse::Popup&&`      | Rvalue reference to a configured `eclipse::Popup` object describing the modal content, transitions, callbacks, and appearance. Ownership is transferred into the new `ModalPopup` instance via move semantics.

## Returns
| Type | Description |
|------|-------------|
| `ModalPopup*` | Autoreleased pointer to a fully initialized `ModalPopup` instance. Returns `nullptr` if initialization fails (e.g., if `initAnchored` cannot configure the popup with the predefined resources).

## Exceptions/Errors
- No exceptions are thrown. Instead, initialization failures (e.g., resource loading errors inside `initAnchored`) are handled by returning `nullptr` after deleting the partially created object.
- Caller should always check for a `nullptr` return before using the popup.

## Examples

### Example 1: Basic usage
```cpp
eclipse::Popup settings;
settings.setTitle("Warning");
settings.setContent("This action cannot be undone.");
settings.setButtons({{"Cancel", cancelCallback}, {"OK", okCallback}});

auto popup = ModalPopup::create(std::move(settings));
if (popup) {
    popup->show();
} else {
    logWarning("Failed to create warning popup");
}
```

### Example 2: Reusable configuration
```cpp
auto buildConfirmationPopup = [](const std::string& message) {
    eclipse::Popup settings;
    settings.setTitle("Confirm");
    settings.setContent(message);
    settings.setButtons({{"No", []{}}, {"Yes", []{ /* confirm */ }}});
    return ModalPopup::create(std::move(settings));
};

auto deletePopup = buildConfirmationPopup("Delete selected items?");
if (deletePopup) {
    deletePopup->show();
}
```

## Notes
- The popup is initialized with fixed dimensions (`260.f` width, `160.f` height) and uses `"GJ_square04.png"` as its background texture, which implies a consistent visual style across all such popups.
- Ownership of the popup settings is transferred via `std::move`, so the caller should not reuse the moved-from `settings` object after calling `create`.
- The return value is autoreleased; ensure that the popup is retained by the calling context (e.g., adding it to a scene) if it needs to outlive the current scope.

# createButtonSprite

# `ModalPopup::createButtonSprite`

Creates a stylized, center‑aligned button sprite (a 9‑patch background with a text label) suitable for use in modal popups. The method automatically sizes the button to the text content and applies a default visual style.

---

## Overview

`createButtonSprite` constructs a `CCScale9Sprite` button background and places a `TranslatedLabel` at its center. The returned `CCNode*` can be used as a clickable button in a modal popup or any other UI layer. Internally, it uses a Scale9 sprite asset (`GE_button_05.png`) and applies a small padding around the label.

---

## Signature

```cpp
cocos2d::CCNode* ModalPopup::createButtonSprite(std::string_view text) const;
```

---

## Parameters

| Name | Type                 | Description                                                |
|:----:|----------------------|------------------------------------------------------------|
| text | `std::string_view`   | The button’s label text. This string will be translated via `TranslatedLabel::createRaw`. |

---

## Returns

| Type                    | Description                                                           |
|:-----------------------:|-----------------------------------------------------------------------|
| `cocos2d::CCNode*`      | A pointer to the newly created button sprite (specifically a `CCScale9Sprite` with a child label).<br>Returns `nullptr` if the sprite or label creation fails. |

---

## Exceptions / Error Handling

This function does not throw standard C++ exceptions. However, in a typical Cocos2d-x / Geode environment:

- If the image asset (`"geode.loader/GE_button_05.png"`) is missing or corrupted, `CCScale9Sprite::create(...)` may return `nullptr`, leading to a crash if not checked.
- If `TranslatedLabel::createRaw(text)` fails (e.g., missing font or translation), it may return `nullptr`, which will also cause undefined behavior when dereferenced.
- **Recommendation**: Check the returned pointer for `nullptr` before using the sprite in production code.

---

## Examples

### Example 1: Simple “OK” Button in a Modal Popup

```cpp
auto popup = ModalPopup::create("Confirmation");
auto okButton = popup->createButtonSprite("OK");
if (okButton) {
    // Position the button at the bottom center of the popup
    okButton->setPosition(popup->getContentSize().width / 2, 40.0f);
    popup->addChild(okButton);

    // Add a touch/click listener (pseudo-code)
    okButton->setTouchEnabled(true);
    okButton->onTouch([] {
        // Handle OK action
        popup->close();
    });
}
```

### Example 2: Cancel and Confirm Buttons with Custom Spacing

```cpp
auto popup = ModalPopup::create("Delete Item");
float spacing = 20.0f;

// Create Cancel button
auto cancelBtn = popup->createButtonSprite("Cancel");
cancelBtn->setPosition(80.0f, 36.0f);
popup->addChild(cancelBtn);
cancelBtn->setTouchEnabled(true);
cancelBtn->onTouch([popup] {
    popup->close();  // Dismiss without action
});

// Create Confirm button
auto confirmBtn = popup->createButtonSprite("Delete");
confirmBtn->setPosition(cancelBtn->getPositionX() + cancelBtn->getContentSize().width + spacing, 36.0f);
popup->addChild(confirmBtn);
confirmBtn->setTouchEnabled(true);
confirmBtn->onTouch([] {
    // Perform delete operation
    DataManager::get()->removeSelectedItem();
});
```

---

## Notes

- **Scale9 Sprite**: Uses a 9‑patch (`Scale9Sprite`) so the button can expand horizontally to accommodate varying text lengths while preserving corner graphics.
- **Padding**: Adds a fixed horizontal padding of `20.f` units around the text and sets the button height to `28.f`.
- **Label Scaling**: The label is scaled to `0.9f` of its original size for a tighter fit within the button.
- **Anchor & ID**:
  - Anchor point is set to `(0.5, 0.5)`, centering both horizontally and vertically.
  - Internal node ID is set to `"bg"` (via a string literal with `_spr`), which can be used for CSS‑like styling or theme overrides.
- **Translation Support**: Relies on `TranslatedLabel::createRaw(text)`, so text strings should be keys in your translation files if localization is enabled.
- **Error Checking**: For robustness, verify that neither the label nor the scale9 sprite is `nullptr` before using the returned node.

---

*End of Documentation*

# keyBackClicked

# `ModalPopup::keyBackClicked`

---

## Overview

The `keyBackClicked` method handles the “back” (or “cancel”) key event for a modal popup. When the popup is marked as cancelable, this method:

1. Calls the base class (`Popup`) implementation of `keyBackClicked()` to perform any built‑in closing/cleanup logic.
2. Invokes the user‑provided callback, signaling that the popup was canceled via the back key.

If the popup is *not* cancelable, the method is a no‑op.

---

## Declaration

```cpp
// In ModalPopup.h / ModalPopup.cpp
void ModalPopup::keyBackClicked();
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions

| Exception Type              | Condition                                                                              |
|-----------------------------|----------------------------------------------------------------------------------------|
| `std::bad_function_call`    | Thrown if no valid callback is set in `m_settings` and the code attempts to invoke it. |

> **Note:** `m_settings.getCallback()` is expected to return a valid `std::function<void(bool)>`. If it is empty, invoking it will throw.

---

## Usage Examples

### Example 1: Basic Cancelable Modal Popup

```cpp
#include "ModalPopup.h"

// Somewhere in your UI setup code
ModalPopup popup;

// Configure the popup to be cancelable (respond to the back key)
popup.setCancelable(true);

// Provide a callback to handle the cancellation event
popup.setCallback([](bool wasCancelled) {
    if (wasCancelled) {
        std::cout << "Popup was canceled via back key.\n";
    } else {
        std::cout << "Popup closed normally.\n";
    }
});

// Simulate user pressing the back key:
popup.keyBackClicked();
// Output:
//   Popup was canceled via back key.
```

### Example 2: Non-Cancelable Popup Ignoring Back Key

```cpp
#include "ModalPopup.h"

void onPopupClosed(bool wasCancelled) {
    if (wasCancelled) {
        std::cout << "Canceled!\n";
    } else {
        std::cout << "Closed!\n";
    }
}

int main() {
    ModalPopup infoDialog;
    infoDialog.setCancelable(false);     // User cannot cancel via back key
    infoDialog.setCallback(onPopupClosed);

    // Attempt to cancel via back key
    infoDialog.keyBackClicked();         // NO-OP: base logic and callback are not invoked
    // No output.

    // Now close it programmatically
    infoDialog.close();                  // Hypothetical close function
    // onPopupClosed(false) would be invoked inside close()
}
```

---

## Notes

- **Cancelable Flag (`m_cancelable`)**  
  Controls whether the popup responds to the back key. If `false`, this method does nothing.
  
- **Base Class Invocation**  
  The first action—`Popup::keyBackClicked()`—ensures any built‑in cleanup or animations defined in the base `Popup` class are executed before firing the user callback.
  
- **Callback Signature**  
  The callback retrieved via `m_settings.getCallback()` must be of type `std::function<void(bool)>`, where the boolean parameter is `true` if the back key triggered the close, and `false` otherwise.

- **Exception Safety**  
  Ensure you have set a valid callback before allowing cancellation, or guard against `std::bad_function_call`.
  
- **Threading & UI Context**  
  This method is designed to be called on the UI/main thread in response to user input. Do not invoke it from background threads unless proper synchronization with the UI event loop is performed.

---

*End of Documentation*

# onBtn1

```markdown
# `ModalPopup::onBtn1`

---

## Overview

`ModalPopup::onBtn1` is an internal event handler that is invoked when the first (primary) button in a `ModalPopup` dialog is pressed. Depending on whether the popup is configured as a “prompt” (i.e., expects a value as well as a boolean response), it will dispatch one of two user‑provided callbacks:

- **Prompt mode**: Calls the prompt callback with a boolean `true` and the prompt’s current value.  
- **Normal mode**: Calls the simple callback with a boolean `true`.

After invoking the appropriate callback, the method closes the popup by calling `onClose(nullptr)`.

---

## Signature

```cpp
void ModalPopup::onBtn1(cocos2d::CCObject* sender);
```

---

## Parameters

| Name     | Type                         | Description                                                                 |
|:---------|:-----------------------------|:----------------------------------------------------------------------------|
| `sender` | `cocos2d::CCObject*`         | The Cocos2d-x object that triggered the event (typically the button).       |

---

## Returns

This function does not return a value.

```cpp
void
```

---

## Exceptions / Error Conditions

This method does not throw exceptions itself, but the callbacks invoked by it may:

- **Null/Uninitialized Callback**  
  If `m_settings.getCallback()` or `m_settings.getPromptCallback()` returns an empty or invalid `std::function`, dereferencing it will lead to undefined behavior (segfault).
- **User‑Callback Thrown Exception**  
  Any exception thrown inside the user-provided callback will propagate unless caught by the caller.
  
**Recommendation:** Ensure callbacks are valid before showing the popup, and wrap your callback bodies in try/catch if they might throw.

---

## Examples

### Example 1: Simple Confirmation Dialog

In this scenario, you want to display a confirmation dialog with “OK” (primary) and “Cancel” buttons. Pressing “OK” invokes a boolean callback.

```cpp
// 1. Configure settings
ModalSettings settings;
settings.setCallback([](bool confirmed){
    if (confirmed) {
        CCLOG("User confirmed the action.");
        // Perform the confirmed action here
    } else {
        CCLOG("User cancelled.");
    }
});

// 2. Create and show the popup
auto popup = ModalPopup::createWithSettings(settings);
popup->show();

// 3. Hook up onBtn1 to the OK button (inside ModalPopup implementation)
okButton->addTargetWithAction(this, cccontrol_selector(ModalPopup::onBtn1));
```

### Example 2: Prompt Dialog (User Input + Confirmation)

Here you collect a string input from the user and then invoke a prompt callback with that value.

```cpp
// 1. Configure settings for prompt
ModalSettings settings;
settings.setPrompt(true);
settings.setPromptValue("Default text");
settings.setPromptCallback([](bool confirmed, const std::string& value){
    if (confirmed) {
        CCLOG("User entered: %s", value.c_str());
        // Use the input value for further processing
    } else {
        CCLOG("User dismissed the prompt.");
    }
});

// 2. Create and show the prompt popup
auto promptPopup = ModalPopup::createWithSettings(settings);
promptPopup->show();

// 3. Hook up onBtn1 to the OK button (inside ModalPopup implementation)
okButton->addTargetWithAction(this, cccontrol_selector(ModalPopup::onBtn1));
```

---

## Notes

- **Internal Use Only**:  
  `onBtn1` is designed as an internal event handler. Client code should configure and show the popup via the `ModalPopup` API, not call `onBtn1` directly.
- **Callback Validity**:  
  Always set a valid callback (or prompt callback) before displaying the popup to avoid undefined behavior.
- **Closing Behavior**:  
  After firing the callback, the method calls `onClose(nullptr)`, which typically releases or hides the modal dialog. No further manual cleanup is necessary.
- **Threading**:  
  Callbacks are executed on the main Cocos2d-x thread (where UI events occur). Avoid long‑running operations inside the callback to prevent UI jank.
- **Extensibility**:  
  You can subclass `ModalPopup` or extend `ModalSettings` to add more custom data, but ensure you respect the callback invocation contract in `onBtn1`.

---

*Last updated: YYYY‑MM‑DD*
```

# onBtn2

# `ModalPopup::onBtn2`

```cpp
void ModalPopup::onBtn2(cocos2d::CCObject* sender) {
    if (m_settings.isPrompt()) {
        m_settings.getPromptCallback()(false, m_settings.getPromptValue());
    } else {
        m_settings.getCallback()(false);
    }
    this->onClose(nullptr);
}
```

---

## Overview

`ModalPopup::onBtn2` is the event‑handler invoked when the **second** (typically “Cancel” or “No”) button of a `ModalPopup` is pressed.  Its responsibilities are:

1. **Invoke the user‑provided callback** with a `false` result to signal that the user did **not** accept (or confirmed negatively).
2. **Support both simple and prompt‑style dialogs**:
   - **Simple dialogs** execute a `std::function<void(bool)>` callback.
   - **Prompt dialogs** execute a `std::function<void(bool, const std::string&)>` callback, passing along the current prompt value.
3. **Close** the popup by calling the internal `onClose(nullptr)` method.

---

## Parameters

| Name     | Type                         | Description                                                                               |
|:---------|:-----------------------------|:------------------------------------------------------------------------------------------|
| `sender` | `cocos2d::CCObject*`         | The UI object (button, menu item, etc.) that triggered the callback. May be `nullptr`.    |

---

## Returns

```cpp
void
```

This method does **not** return a value. It purely triggers callbacks and closes the popup.

---

## Exceptions / Errors

- **`std::bad_function_call`**  
  Thrown if **no** callback (simple or prompt) has been assigned in `m_settings`.  
  - **Mitigation:** Always set a valid callback via `m_settings.setCallback(...)` or `m_settings.setPromptCallback(...)` before presenting the popup.

- **Null dereference**  
  If `m_settings.getPromptValue()` returns an invalid reference or if `m_settings.isPrompt()` / callback getters are in an inconsistent state.  
  - **Mitigation:** Ensure `m_settings` is fully initialized and in a valid state prior to display.

---

## Usage Examples

### Example 1: Simple Confirmation Dialog

Create a yes/no confirmation popup where “No” triggers `onBtn2`:

```cpp
// 1. Configure settings
ModalPopup::Settings settings;
settings.setTitle("Delete File");
settings.setMessage("Are you sure you want to delete this file?");
settings.setCallback([](bool confirmed) {
    if (confirmed) {
        CCLOG("User confirmed deletion.");
        // Perform delete…
    } else {
        CCLOG("User canceled deletion.");
    }
});

// 2. Create and show the popup
auto popup = ModalPopup::create(settings);
cocos2d::Director::getInstance()
    ->getRunningScene()
    ->addChild(popup);
```

In this example:
- Pressing the **Yes** button calls `ModalPopup::onBtn` (not shown here) with `true`.
- Pressing the **No** button calls **`ModalPopup::onBtn2`**, causing `settings.getCallback()(false)` to run and then closes the popup.

---

### Example 2: Prompt Dialog with Default Text

Create a prompt popup (e.g. “Enter your name”) where “Cancel” still triggers `onBtn2`:

```cpp
// 1. Configure settings for a prompt
ModalPopup::Settings settings;
settings.setTitle("Enter Your Name");
settings.setPrompt(true);                              // Enable prompt mode
settings.setPromptValue("Anonymous");                  // Default text
settings.setPromptCallback([](bool confirmed, const std::string &text) {
    if (confirmed) {
        CCLOG("User entered name: %s", text.c_str());
        // Use `text`…
    } else {
        CCLOG("Prompt canceled. Last value was: %s", text.c_str());
    }
});

// 2. Create and show the popup
auto promptPopup = ModalPopup::create(settings);
cocos2d::Director::getInstance()
    ->getRunningScene()
    ->addChild(promptPopup);
```

Here, rejecting the prompt (pressing the second/cancel button) invokes `onBtn2`, which calls:
```cpp
settings.getPromptCallback()(false, settings.getPromptValue());
```
and then closes the popup.

---

## Notes

- **Binding to UI**  
  Typically, `onBtn2` is bound internally to the second button of the popup (e.g. via `cocos2d::CCMenuItem` or Cocos UI widgets). You do **not** need to bind it manually unless you roll your own UI.

- **Prompt vs. Simple Mode**  
  - `m_settings.isPrompt()` determines which callback signature to invoke:
    - **Prompt mode** → `(bool, const std::string&)`
    - **Simple mode** → `(bool)`
  - Always call `settings.setPrompt(true/false)` **before** assigning callbacks to ensure the correct type is expected.

- **Lifecycle**  
  The final call to `this->onClose(nullptr)` will run any cleanup (animations, node removal, etc.) defined by `ModalPopup::onClose`. After that, the popup node is typically deallocated or removed from its parent.

- **Threading**  
  This method is intended to run on the main (UI) thread. Do **not** perform heavy work in the callbacks—dispatch long‑running tasks to worker threads or schedule them asynchronously.

---

_Assisted by this documentation, developers can confidently handle the negative‑response path of `ModalPopup`, ensuring both simple confirmations and text‑entry prompts behave consistently._

# onExit

# `ModalPopup::onExit`

```cpp
void ModalPopup::onExit();
```

---

## Overview

`ModalPopup::onExit` is a lifecycle callback invoked when a `ModalPopup` is being removed from the scene graph or is about to be destroyed. This method performs two main tasks:

1. Delegates exit behavior to its base class (`Popup::onExit`), ensuring any general popup teardown logic is executed.
2. Unregisters the modal popup instance from the global `CocosRenderer`, so it no longer blocks input or appears in the rendering queue.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | This method does not accept any parameters. |

---

## Returns

| Return Type | Description |
| ----------- | ----------- |
| `void`      | This method does not return a value. It performs teardown/unregistration as a side effect. |

---

## Exceptions / Errors

- **No exceptions are thrown** by this method itself.
- If `Popup::onExit()` throws or if `CocosRenderer::get()` triggers an internal error, those exceptions will propagate up the call stack.
- Unregistering a modal that is not registered has no adverse effect (the implementation of `unregisterModal` should handle duplicate or missing registrations gracefully).

---

## Examples

### Example 1: Automatic Invocation by the Scene

In most cases, you do **not** call `onExit()` manually. The Cocos2d-x engine invokes it when the node is removed from its parent or the scene is cleaned up.

```cpp
// Somewhere in your scene management code:
auto modal = ModalPopup::create();
this->addChild(modal);

// ... later, removing from the scene triggers onExit() automatically:
modal->removeFromParent();  // Calls ModalPopup::onExit() internally.
```

### Example 2: Overriding in a Subclass

If you have a custom popup that needs extra cleanup, override `onExit()` and remember to call the base implementation:

```cpp
class CustomModal : public ModalPopup {
public:
    void onExit() override {
        // 1. Perform subclass-specific cleanup
        saveUserSettings();
        stopCustomAnimations();

        // 2. Call ModalPopup::onExit to handle base teardown/unregistration
        ModalPopup::onExit();
    }
};
```

---

## Notes

- **Order of Operations**: Always call `Popup::onExit()` (the direct base-class implementation) before `unregisterModal`. This ensures that any base-class teardown logic runs prior to unregistration.
- **Renderer Singleton**: `CocosRenderer::get()` is expected to return a pointer (or reference) to the globally shared renderer. If the renderer is not yet initialized, `get()` may return `nullptr`; the code safely checks for this.
- **Threading**: This method should be invoked on the main (render) thread, alongside other scene-graph modifications.
- **Memory Management**: After `onExit()` completes, the `ModalPopup` instance may be deallocated if no other strong references exist.
- **Re-entrancy**: Avoid calling `onExit()` multiple times on the same instance. Repeated calls after the first unregistration are harmless but unnecessary.

---

*End of documentation.*

# setup

# `ModalPopup::setup`

---

## Overview

Initializes and lays out a modal popup window based on a set of `eclipse::Popup` settings. This method takes ownership of the provided settings object, hides the default close button, configures the background color, title, message (with dynamic resizing), an optional text‐input prompt, and one or two action buttons. It returns `true` on successful setup (currently always returns true but may be extended in the future to signal failures).

---

## Signature

```cpp
bool ModalPopup::setup(eclipse::Popup&& settings);
```

---

## Parameters

| Name      | Type                    | Description                                                                                   |
|:--------: |:-----------------------:|:---------------------------------------------------------------------------------------------|
| settings  | `eclipse::Popup&&`      | Rvalue reference to a `Popup` settings object. Contains title, message, prompt flags/values, and button labels. Ownership is moved into the popup. |

---

## Returns

| Type   | Description                                                                                             |
|:------:|:-------------------------------------------------------------------------------------------------------|
| `bool` | `true` if the popup UI was configured successfully (currently always returns `true`).                  |

---

## Errors / Exceptions

- **Resource loading failures**  
  If any Cocos2d-x or Geode resource fails to load (e.g. missing font, sprite assets), the underlying calls (`TranslatedLabel::createRaw`, `TextInput::create`, `CCScale9Sprite::create`, etc.) may return `nullptr`, leading to undefined behavior or crashes.
  
- **Null internal pointers**  
  If internal members such as `m_mainLayer`, `m_bgSprite`, or `m_closeBtn` are not properly initialized before calling `setup`, dereferencing them will cause a crash.

- **Invalid settings**  
  Passing an improperly constructed or partially initialized `eclipse::Popup` (e.g. empty title or message) can produce a malformed UI.

> **Recommendation:** Always verify that required resources (fonts, sprites) are preloaded, and that `ModalPopup` is constructed correctly before invoking `setup()`.

---

## Examples

### Example 1: Simple Alert with One Button

```cpp
#include "ModalPopup.hpp"
#include "eclipse/Popup.hpp"

// 1. Prepare popup settings
eclipse::Popup settings;
settings.setTitle("Update Available");
settings.setMessage("A new version of the application is ready to install.");
settings.setButton1("OK");     // Only one button; popup is cancelable
settings.setButton2("");       // Empty second button → single-button mode
settings.setPrompt(false);     

// 2. Create and setup the modal popup
auto popup = ModalPopup::create();
popup->setup(std::move(settings));

// 3. Show the popup
popup->show();
```

---

### Example 2: Confirmation Dialog with Two Buttons

```cpp
#include "ModalPopup.hpp"
#include "eclipse/Popup.hpp"

// Confirmation requires explicit user choice, so popup becomes non-cancelable
eclipse::Popup settings;
settings.setTitle("Delete File");
settings.setMessage("Are you sure you want to permanently delete this file?");
settings.setButton1("Yes");
settings.setButton2("No");     // Second button present → popup is non-cancelable
settings.setPrompt(false);

auto popup = ModalPopup::create();
popup->setup(std::move(settings));
popup->show();
```

---

### Example 3: Prompt Popup with Text Input

```cpp
#include "ModalPopup.hpp"
#include "eclipse/Popup.hpp"

// Prompt user for input (e.g. rename an item)
eclipse::Popup settings;
settings.setTitle("Rename Item");
settings.setMessage("Enter the new name for the item:");
settings.setPrompt(true);                    // Enable text input
settings.getPromptValue() = "DefaultName";   // Pre-fill the textbox
settings.setButton1("Save");
settings.setButton2("Cancel");

auto popup = ModalPopup::create();
popup->setup(std::move(settings));
popup->show();

// Later, in ModalPopup::onBtn1() callback, use settings.getPromptValue() 
// to retrieve the user-entered text.
```

---

## Notes

- **Hidden Close Button**  
  The built‑in close button (`m_closeBtn`) is hidden unconditionally (`setVisible(false)`), forcing users to choose one of the provided action buttons.

- **Dynamic Resizing**  
  The popup’s content area (`m_mainLayer`) is resized vertically if the wrapped message text exceeds the base height (85 px), ensuring no text clipping.

- **Translated Labels**  
  - Title uses `TranslatedLabel::createRaw(...)` with ID `"title"` and custom color/width limits.  
  - Message uses `TranslatedLabel::createWrappedRaw(...)` with ID `"message"` and center alignment.

- **Prompt Input**  
  When `settings.isPrompt() == true`, a `geode::TextInput` is inserted above the message. Its callback writes back to `settings.getPromptValue()` on every text change.

- **Buttons Layout**  
  - Buttons are created via `createButtonSprite(...)` (see dependency docs).  
  - First button (`button1`) is always present; the second button (`button2`) is optional.  
  - Presence of a second button sets `m_cancelable = false`, disabling any background-tap or ESC-key cancellation.  
  - Buttons are arranged horizontally with 10 px padding and placed at the bottom of `m_mainLayer`.

- **Anchor Points & IDs**  
  Consistent `_spr` IDs (e.g. `"buttons-menu"`, `"textbox"`) are assigned to facilitate theme overrides or CSS‑style styling within Geode.

- **Return Value**  
  The method currently always returns `true`. Future enhancements may use this return value to indicate layout failures or missing resources.

---

*End of `ModalPopup::setup` documentation.*