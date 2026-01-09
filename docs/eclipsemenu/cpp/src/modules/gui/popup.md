# create

# `Popup::create`

---

## Overview

The static `Popup::create` function constructs and displays a modal dialog (popup) with up to two buttons and a user‑supplied callback. It generates a unique ID for each popup instance, moves the provided title, message, button labels, and callback into an internal `Popup` object, then hands it off to the GUI engine for rendering. Once shown, the callback is invoked with the index of the button the user clicked (0 for the first button, 1 for the second).

---

## Function Signature

```cpp
static void Popup::create(
    std::string title,
    std::string message,
    std::string button1,
    std::string button2,
    PopupCallback&& callback
);
```

---

## Parameters

| Name       | Type                       | Description                                                                                                                                   |
|:-----------|:---------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| `title`    | `std::string`              | The main title text displayed at the top of the popup.                                                                                         |
| `message`  | `std::string`              | The body text or question presented to the user.                                                                                               |
| `button1`  | `std::string`              | Label for the primary (left) button. If empty, the button still exists but has no text.                                                       |
| `button2`  | `std::string`              | Label for the secondary (right) button. If empty, the popup will effectively show only one actionable button.                                  |
| `callback` | `PopupCallback&&`          | A callable that receives an integer indicating which button was pressed:  
&nbsp;&nbsp;&nbsp;- `0` → first button (`button1`)  
&nbsp;&nbsp;&nbsp;- `1` → second button (`button2`)  
<br/>  
Typically, `PopupCallback` is an alias for `std::function<void(int)>` or any compatible functor/lambda type. |

---

## Return Value

```cpp
void
```

This function does **not** return a value. It enqueues the popup with the GUI engine and returns immediately; user interaction is handled asynchronously via the provided callback.

---

## Exceptions / Errors

Although `Popup::create` itself does not explicitly throw, the following can occur:

| Source                       | Exception Type(s)                           | Description                                                                                                                                       |
|:-----------------------------|:---------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------|
| `std::string` moves/allocs   | `std::bad_alloc`, etc.                      | Memory allocation failures when moving or reallocating the input strings.                                                                          |
| `PopupCallback` move         | Whatever exceptions the callback’s move may throw. | If the callable object has a throwing move constructor.                                                                                            |
| `gui::Engine::get()`         | Implementation-defined (e.g., `std::runtime_error`) | If the GUI engine singleton cannot be retrieved or has not been initialized.                                                                       |
| `showPopup(std::move(popup))`| Implementation-defined                       | Any errors thrown by the GUI backend when enqueuing or rendering the popup.                                                                        |

> **Note:** Exceptions from the user‐supplied callback (when the user actually clicks a button) will propagate at the time of invocation, not during creation.

---

## Usage Examples

### Example 1: Confirmation Dialog

```cpp
#include "Popup.h"
#include "Application.h"

void askExitConfirmation() {
    Popup::create(
        "Exit Application",
        "Are you sure you want to quit?",
        "Yes",
        "No",
        [](int buttonIndex) {
            if (buttonIndex == 0) {
                // User clicked "Yes"
                Application::get().shutdown();
            } else {
                // User clicked "No" – do nothing
            }
        }
    );
}
```

### Example 2: Save‑Changes Warning

```cpp
#include "Popup.h"
#include "FileManager.h"

void promptSaveChanges() {
    Popup::create(
        "Unsaved Changes",
        "You have unsaved work. Do you want to save before continuing?",
        "Save",
        "Don't Save",
        [](int buttonIndex) {
            if (buttonIndex == 0) {
                FileManager::get().saveAll();
            }
            // If buttonIndex == 1, just keep going without saving.
        }
    );
}
```

### Example 3: Informational Alert (Single Button)

```cpp
#include "Popup.h"

void showInfoAlert(const std::string& msg) {
    Popup::create(
        "Information",
        msg,
        "OK",
        "",             // Empty second button ⇒ effectively single‑button popup
        [](int /*buttonIndex*/) {
            // No further action needed when "OK" is clicked.
        }
    );
}
```

---

## Implementation Notes

1. **Unique ID Generation**  
   A static member `s_instanceCounter` is used to assign a unique `m_id` to each popup:
   ```cpp
   popup.m_id = s_instanceCounter++;
   // Note: s_instanceCounter is incremented again below.
   s_instanceCounter++;
   ```
   The double increment appears in the current implementation—this will skip every second integer and may be unintended. Adjust as needed to ensure contiguous IDs or a thread-safe counter.

2. **Move Semantics**  
   All string parameters and the callback are moved into the temporary `Popup` instance. This avoids extra allocations/copies:
   ```cpp
   popup.m_title   = std::move(title);
   popup.m_message = std::move(message);
   ...
   popup.m_callback = std::move(callback);
   ```

3. **Asynchronous Display**  
   The popup is handed off to the GUI engine:
   ```cpp
   gui::Engine::get().showPopup(std::move(popup));
   ```
   Control returns immediately; the user’s choice is delivered later via the callback.

4. **Thread Safety**  
   - **`s_instanceCounter`**: If your application is multi-threaded and popups may be created from different threads, protect `s_instanceCounter` with a mutex or use an atomic type.
   - **GUI Calls**: `gui::Engine::get().showPopup(...)` is assumed to be called from the main/UI thread. Ensure thread‑affinity if required by your GUI framework.

5. **Button Labels**  
   - If `button2` is an empty string, many implementations will render only the first button.
   - If you require a “single-button” or “no-button” popup, you can pass empty strings and handle accordingly in your GUI layer.

---

*End of documentation for `Popup::create`.*


# create

# `Popup::create`

## Overview
`Popup::create` is a convenience factory method that constructs and displays a `Popup` dialog with a single button. It initializes the popup’s title, message, single button label, and completion callback, assigns a unique identifier, and delegates the display logic to `gui::Engine::get().showPopup`. This method streamlines the creation and presentation of transient notification or confirmation dialogs within the GUI.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `title` | `std::string` | The text to display as the popup’s title. |
| `message` | `std::string` | The main body content explaining the popup’s purpose. |
| `button1` | `std::string` | Label for the single interactive button presented to the user (e.g., “OK”, “Confirm”). |
| `callback` | `PopupCallback&&` | A movable callback invoked when the user activates the button (or when the popup closes). Typically a lambda or function object that handles the user’s response. |

## Returns
- `void`  
  This method does not return a value. It constructs the popup internally and directly dispatches it to the GUI engine for display.

## Exceptions / Errors
- No explicit exception handling is performed within this method.
- Exceptions may be thrown if any of the move operations (`std::move`) fail due to allocator issues or if the callback object throws during move construction. These exceptions propagate to the caller.
- Ensure that `PopupCallback` is move-constructible.

## Examples
```cpp
// Example 1: Simple confirmation popup with logging callback
Popup::create(
    "Delete File",
    "Are you sure you want to delete this file? This action cannot be undone.",
    "Delete",
    []() {
        Logger::info("File deletion confirmed by user.");
    }
);
```

```cpp
// Example 2: Informational popup with state read via captured context
bool* settingFlags = /* ... */;
Popup::create(
    "Save Settings",
    "Your settings have been saved successfully.",
    "Close",
    [settingFlags]() {
        *settingFlags = true;
        SettingsManager::get().refresh();
    }
);
```

## Notes
- The method increments `s_instanceCounter` twice—once when assigning `m_id` and immediately again, potentially resulting in skipped identifiers. Confirm whether the double increment is intentional (perhaps tracking both creation and display) or a bug.
- `std::move` is used liberally to avoid unnecessary copies of the strings and callback. Ensure that all arguments are either rvalues or otherwise safe to move.
- The popup’s lifecycle is managed by the GUI engine once `gui::Engine::get().showPopup` is called; your callback should not depend on stack-bound resources invalidated by the time of invocation.
- This variant of `create` is designed for popups with exactly one button. For multi-button dialogs, examine other overloads or extend functionality.

# create

# `Popup::create`

---

## Overview

The `Popup::create` function is a convenience factory method that constructs and immediately displays a simple modal dialog (popup) with an **OK** button. It generates a unique identifier for each popup, configures its title and message, wires up a default callback, and delegates rendering to the global GUI engine. This function is typically used for alerting the user to information, warnings, or errors in a standardized, i18n‑friendly manner.

---

## Signature

```cpp
void Popup::create(std::string title, std::string message);
```

---

## Parameters

| Name     | Type              | Description                                                                                   |
| -------- | ----------------- | --------------------------------------------------------------------------------------------- |
| `title`  | `std::string`     | The text to display in the window/title bar of the popup.                                     |
| `message`| `std::string`     | The text content to show inside the popup body (e.g., informational or error message).        |

> Both parameters are taken by value and moved internally to avoid unnecessary copies if you pass in rvalues or `std::move` your own strings.

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  May be thrown by `std::string` operations (e.g., during moves or copy if reallocation is required).
- **GUI Engine Errors**  
  Any exceptions thrown by `gui::Engine::get().showPopup(...)` (e.g., rendering failures or internal engine assertions) will propagate out of `create`.

> **Note**: There is no explicit error-handling within `Popup::create`—calling code should guard against exceptions if robust error resilience is required.

---

## Examples

### 1. Simple Information Alert

```cpp
#include "popup.hpp"

int main() {
    // Display a simple informational popup with default OK button.
    Popup::create("Network Status", "Connection established successfully.");
    return 0;
}
```

### 2. Localized Warning Message

```cpp
#include "popup.hpp"
#include "i18n.hpp"

void onLowBattery() {
    // Use the i18n system to fetch localized strings
    std::string title   = i18n::get_("warning.low_battery_title");
    std::string message = i18n::get_("warning.low_battery_message");
    
    Popup::create(std::move(title), std::move(message));
}
```

### 3. Error Notification

```cpp
#include "popup.hpp"

// Everywhere in the code when an unrecoverable error occurs:
void reportCriticalError(const std::string& errorDetails) {
    Popup::create("Critical Error", errorDetails);
}
```

---

## Notes

- **Unique Popup ID**  
  Internally, each popup is assigned a unique ID from `Popup::s_instanceCounter++`. This helps the GUI engine track and differentiate multiple open popups.
  
- **Default Button & Callback**  
  The popup is configured with a single “OK” button via `i18n::get_("common.ok")` and a no-op callback (`[](bool){}`) that simply closes the popup when clicked.

- **Move Semantics**  
  The function takes both `title` and `message` by value and immediately `std::move`s them into the newly constructed `Popup` object. This allows callers to pass temporary strings or `std::move` their own buffers without an extra allocation or copy.

- **Thread-Safety**  
  The static counter `s_instanceCounter` is **not** synchronized. If you call `Popup::create` concurrently from multiple threads, consider protecting this call with a mutex or other synchronization primitive.

- **Integration with GUI Engine**  
  After setup, `gui::Engine::get().showPopup(std::move(popup));` is invoked. Ensure the GUI engine is initialized and running (e.g., main loop active) before calling this function, or the popup may not appear.

---

*End of `Popup::create` documentation*

# prompt

```markdown
### `Popup::prompt`

#### Overview
Displays a modal prompt dialog that asks the user for textual input. This helper constructs a `Popup` instance configured as a prompt dialog, sets its title, message, default text, and OK button caption, then hands ownership to the GUI engine. Once the user submits their input, the provided callback is invoked with the entered text.

#### Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `title` | `std::string` | The title displayed at the top of the prompt dialog. |
| `message` | `std::string` | The main message or instruction shown inside the dialog. |
| `callback` | `PromptCallback&&` | A callable invoked after the user confirms the prompt. Receives the text entered by the user. Ownership is transferred to the popup instance. |
| `defaultValue` | `std::string` | Initial text shown in the prompt’s input field. Use an empty string for no pre-filled value. |

#### Returns
`void`  
This function does not return a value. It enqueues the prompt dialog for rendering and input handling through the GUI engine.

#### Exceptions / Errors
- No exceptions are thrown directly by this function.
- Any exceptions must be handled within the provided callback if they occur during result processing.
- If the GUI engine is not initialized or cannot display popups, the dialog may not appear; ensure `gui::Engine::get()` is valid before calling this method.

#### Examples
```cpp
// Prompt the user for their name and print it when submitted.
Popup::prompt(
    "Enter Your Name",
    "Please type your full name below:",
    [](const std::string& input) {
        std::cout << "User name: " << input << "\n";
    },
    "John Doe"
);
```

```cpp
// Ask for a save filename with an empty default value and handle cancellation.
Popup::prompt(
    "Save As",
    "Enter a filename to save the report:",
    [](const std::string& filename) {
        if (filename.empty()) {
            Logger::warn("User dismissed the prompt without entering a filename.");
            return;
        }
        FileManager::saveReport(filename);
    },
    ""
);
```

#### Notes
- The function increments a static instance counter to ensure each prompt has a unique identifier.
- `m_prompt` is set to `true` to switch the popup into prompt mode (rendering an input field and OK button).
- `i18n::get_("common.ok")` ensures the confirmation button uses the localized "OK" label.
- Parameters are moved into the popup instance to avoid unnecessary copies; thus, the caller must not rely on their values after passing them in if move semantics are intended.
- The callback is responsible for handling the user’s response; it may run asynchronously depending on the GUI event loop.

# prompt

# `Popup::prompt`

---

## Overview

The `Popup::prompt` function displays a modal prompt dialog to the user with a text‐input field, two custom buttons, and a callback that is invoked once the user dismisses the dialog. This helper creates and configures a fresh `Popup` instance (with a unique ID), marks it as a prompt, and hands it off to the GUI engine for rendering and user interaction.

---

## Syntax

```cpp
void Popup::prompt(
    std::string title,
    std::string message,
    PromptCallback&& callback,
    std::string button1,
    std::string button2,
    std::string defaultValue
);
```

---

## Parameters

| Name          | Type                          | Description                                                                                         |
| ------------- | ----------------------------- | --------------------------------------------------------------------------------------------------- |
| `title`       | `std::string`                 | The title text displayed in the prompt window.                                                      |
| `message`     | `std::string`                 | Descriptive message or instructions shown above the input field.                                     |
| `callback`    | `PromptCallback&&`            | A callable (e.g. `std::function`) invoked when the user closes the prompt.                          |
| `button1`     | `std::string`                 | Label for the primary action button (e.g. “OK”, “Submit”).                                           |
| `button2`     | `std::string`                 | Label for the secondary action button (e.g. “Cancel”, “No”).                                         |
| `defaultValue`| `std::string`                 | Initial text placed in the prompt’s input field.                                                    |

### Callback Signature

The exact signature of `PromptCallback` is user‐defined (typically a type alias), but it commonly takes two parameters:

```cpp
using PromptCallback = std::function<void(Popup::Result result, const std::string& inputValue)>;
```

- **`result`**: An enum (e.g. `Popup::Result::Button1` / `Popup::Result::Button2`) indicating which button the user pressed.
- **`inputValue`**: The final contents of the prompt’s text field.

---

## Return Value

```cpp
void
```

This function does not return a value. The result of the user’s interaction is delivered asynchronously via the provided callback.

---

## Exceptions / Errors

- **`std::bad_alloc`** may be thrown if memory allocation for any of the `std::string` parameters fails.
- **`gui::Engine`** behavior:  
  - If the GUI engine is not initialized or cannot accept new popups, the call to `gui::Engine::get().showPopup(...)` may assert or throw, depending on the engine configuration.
- **Callback exceptions**: If the user‐provided callback throws, it will propagate up the call stack of the GUI engine’s event loop (behavior depends on engine error‐handling).

---

## Examples

### Example 1: Simple Confirmation Prompt

```cpp
#include "Popup.h"
#include <iostream>

void askForName() {
    Popup::prompt(
        "Enter Your Name",
        "Please type your name below and press OK or Cancel.",
        [](Popup::Result result, const std::string& name) {
            if (result == Popup::Result::Button1) {
                std::cout << "User entered name: " << name << std::endl;
            } else {
                std::cout << "User cancelled the prompt." << std::endl;
            }
        },
        "OK",
        "Cancel",
        "Guest"     // default name
    );
}
```

### Example 2: File Extension Validator

```cpp
#include "Popup.h"
#include <regex>
#include <iostream>

void requestFileName() {
    Popup::prompt(
        "Save File As",
        "Enter the filename (must end with .txt):",
        [](Popup::Result result, const std::string& fileName) {
            if (result == Popup::Result::Button1) {
                std::regex txtExt(R"(.*\.txt$)");
                if (std::regex_match(fileName, txtExt)) {
                    std::cout << "Saving file as: " << fileName << std::endl;
                    // proceed with file save...
                } else {
                    std::cout << "Invalid extension. Please use .txt" << std::endl;
                }
            } else {
                std::cout << "Save operation cancelled." << std::endl;
            }
        },
        "Save",
        "Cancel",
        "document.txt"
    );
}
```

---

## Notes

- **Thread affinity**: Must be called from the main/UI thread or wherever the GUI event loop is running.  
- **Unique IDs**: Internally, a static counter (`s_instanceCounter`) assigns each new prompt a unique ID (`m_id`) to distinguish concurrent popups.  
- **Move semantics**: Parameters are moved into the internal `Popup` instance to minimize copies (e.g. `std::move(title)`).  
- **GUI Engine integration**: After configuration, the prompt is passed to `gui::Engine::get().showPopup(std::move(popup));`—ensure the engine is running and ready to display popups.  
- **Extensibility**: You can customize button labels and default input text to adapt the prompt for various use cases (authentication, data entry, confirmations, etc.).  

---

*End of `Popup::prompt` documentation.*

# prompt

# `Popup::prompt`

Displays a modal prompt dialog with a text‐input field, a single button, and invokes a callback when the user submits their response.

---

## Overview

`Popup::prompt` is a **static** convenience function that creates and shows a prompt‐style popup window. The popup contains:

- A title bar.
- A message body.
- A single button (e.g. “OK” or “Submit”).
- A single‐line text input field initialized with a default value.

When the user clicks the button (or presses Enter), the provided callback is invoked with the contents of the input field.

---

## Syntax

```cpp
static void Popup::prompt(
    std::string       title,
    std::string       message,
    PromptCallback&&  callback,
    std::string       button1,
    std::string       defaultValue
);
```

---

## Parameters

| Name           | Type                   | Description                                                                                   |
| -------------- | ---------------------- | --------------------------------------------------------------------------------------------- |
| `title`        | `std::string`          | The title shown in the popup’s title bar.                                                     |
| `message`      | `std::string`          | The main message or question displayed above the input field.                                  |
| `callback`     | `PromptCallback&&`     | A callable (e.g. `std::function<void(const std::string&)>` or compatible) invoked on submit. |
| `button1`      | `std::string`          | The label for the confirmation button (e.g. “OK”, “Submit”, “Yes”).                           |
| `defaultValue` | `std::string`          | The initial text placed inside the input field.                                               |

---

## Return Value

```cpp
void
```

This function does not return a value. Instead, results are communicated asynchronously through the `callback`.

---

## Exceptions

Although `Popup::prompt` itself does not explicitly throw, the following exceptions may propagate:

| Exception Type              | Condition                                                                 |
| --------------------------- | ------------------------------------------------------------------------- |
| `std::bad_alloc`            | Failure to allocate memory for strings or internal data structures.       |
| Any exception from           | `PromptCallback` constructor or move operations (e.g. if callback throws). |
| `std::exception` (engine‐specific) | Any error thrown by `gui::Engine::get()` or `showPopup(...)`.      |

**Note:** No parameter validation is performed; passing empty strings is allowed but may lead to a blank‐looking popup.

---

## Examples

### 1. Asking for a Username

```cpp
#include "Popup.hpp"
#include <iostream>

void askUsername()
{
    Popup::prompt(
        "User Login",                        // Title
        "Please enter your username:",      // Message
        [](const std::string& name) {       // Callback
            if (!name.empty()) {
                std::cout << "Hello, " << name << "!\n";
            } else {
                std::cout << "No name entered.\n";
            }
        },
        "OK",                                // Button label
        ""                                   // Default (empty) input
    );
}
```

### 2. Requesting an Email with a Pre‐Filled Example

```cpp
#include "Popup.hpp"
#include <iomanip>
#include <iostream>

void requestEmail()
{
    Popup::prompt(
        "Contact Info", 
        "Enter your email address:",
        [](const std::string& email) {
            std::cout << "Submitting email: " << email << std::endl;
        },
        "Submit", 
        "user@example.com"  // Pre‐filled example address
    );
}
```

---

## Notes

- **Move Semantics**: All string parameters and the callback are moved into the internal `Popup` instance for maximum efficiency.
- **Instance Counter**: A static member `s_instanceCounter` is used to assign a unique ID (`m_id`) to each popup.
- **Single Button**: Only one button (`button1`) is supported. If you need multiple buttons (e.g., “Yes”/“No”), use the multi‐button overloads of `Popup::showPopup`.
- **Thread Safety**: This function is **not** inherently thread‐safe due to the unguarded static counter and underlying GUI engine. Call from the main (GUI) thread or ensure proper synchronization.
- **Asynchronous**: The popup is displayed asynchronously via `gui::Engine::get().showPopup(...)`. The calling thread will not block waiting for user input.
- **Customization**: For more advanced dialogs (custom layouts, multiple inputs), use the lower‐level API: construct a `Popup` manually and call `gui::Engine::get().showPopup(...)`.

---

*End of Documentation*