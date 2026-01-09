# ButtonComponent

# ButtonComponent Constructor

---

## Overview

The `ButtonComponent` constructor initializes a new button component with a specified title. Internally, it sets the component’s type to `ComponentType::Button` and stores the provided title. This allows GUI frameworks or component-based systems to uniformly manage and render button elements.

---

## Declaration

```cpp
ButtonComponent::ButtonComponent(std::string title);
```

---

## Parameters

| Name   | Type           | Description                                         |
| :----- | :------------- | :-------------------------------------------------- |
| `title` | `std::string` | The text label that will be displayed on the button. Passed by value and moved into the internal storage for optimal performance. |

---

## Returns

| Return Type | Description                                             |
| :---------- | :------------------------------------------------------ |
| —           | This is a constructor; it does not return a value.     |

---

## Exceptions / Errors

| Exception Type        | Condition                                                      |
| :-------------------- | :------------------------------------------------------------- |
| `std::bad_alloc`      | If memory allocation fails during the move or copy of the string. |
| Any exception thrown by the `std::string` move constructor or assignment. |

> **Note:** The `std::move` call on the `title` parameter typically does not throw, but allocating memory for the internal string storage can propagate `std::bad_alloc`.

---

## Examples

### Example 1: Basic Button Creation

```cpp
#include "ButtonComponent.hpp"
#include "ComponentType.hpp"

// Create a simple "OK" button
int main()
{
    ButtonComponent okButton("OK");
    // Internally, okButton.m_title == "OK"
    // Internally, okButton.m_type  == ComponentType::Button

    // ... use okButton in your UI framework ...
    return 0;
}
```

### Example 2: Passing an rvalue std::string

```cpp
#include "ButtonComponent.hpp"
#include <string>

// Build a more complex title at runtime and move it into the ButtonComponent
int main()
{
    std::string localizedLabel = getLocalizedString("cancel_key"); // e.g., "Cancel"
    ButtonComponent cancelButton(std::move(localizedLabel));

    // After construction:
    //   cancelButton.m_title == "Cancel"
    //   localizedLabel is now in a valid but unspecified state

    // ... attach cancelButton to a dialog box ...
    return 0;
}
```

---

## Notes

- **Move Semantics**:  
  The constructor takes `title` by value and then applies `std::move` to avoid an extra copy of the string. This yields optimal performance when the caller provides an rvalue or explicitly moves an lvalue.
- **Component Type Initialization**:  
  Internally, `m_type` is set to `ComponentType::Button`, ensuring that all button components can be identified uniformly by the GUI system or rendering engine.
- **Exception Safety**:  
  The constructor offers the strong exception guarantee for its own members: if an allocation or string operation throws, no partially initialized `ButtonComponent` will be left in an invalid state.  
- **Header Dependencies**:  
  Make sure to include the header that defines `ComponentType` and any other base/component infrastructure:
  ```cpp
  #include "ComponentType.hpp"
  #include "ButtonComponent.hpp"
  ```

---

*End of Documentation*

# ColorComponent

```markdown
# `ColorComponent` Constructor

---

## Overview

The `ColorComponent` constructor initializes a new color-selection component, typically used in a UI or configuration system to represent and manipulate colors. It sets up the component’s title, unique identifier, and whether it supports an alpha (opacity) channel, and internally marks the component type as `ComponentType::Color`.

---

## Declaration

```cpp
class ColorComponent : public BaseComponent {
public:
    /**
     * @brief Construct a ColorComponent.
     * @param title      A human‑readable label for this color component.
     * @param id         A unique identifier for serialization or lookup.
     * @param hasOpacity If true, the component allows adjusting the alpha channel.
     */
    ColorComponent(std::string title,
                   std::string id,
                   bool hasOpacity);
    // …
};
```

---

## Parameters

| Parameter    | Type          | Description                                                                          |
|:------------:|:-------------:|:-------------------------------------------------------------------------------------|
| `title`      | `std::string` | A descriptive, user‑facing name for the color component (e.g., “Background Color”).  |
| `id`         | `std::string` | A unique key or identifier used internally or in serialization (e.g., “bgColor”).     |
| `hasOpacity` | `bool`        | Flag indicating whether the component should expose and handle an alpha channel.     |

---

## Return Value

This is a constructor; it does not return a value. Instead, it initializes a new instance of `ColorComponent`.

---

## Exceptions / Error Handling

While the constructor itself contains no explicit error checks, the following standard exceptions may propagate:

- **`std::bad_alloc`**  
  Thrown if memory allocation fails during the move or internal string storage operations.
- **`std::length_error`** *(rare)*  
  May be thrown by `std::string` operations if the resulting string would exceed its maximum size.

---

## Examples

### 1. Creating a Simple Color Picker (No Opacity)

```cpp
#include "ColorComponent.h"

int main() {
    // Creates a ColorComponent labeled “Background Color” with no alpha channel.
    ColorComponent backgroundColor("Background Color", "bgColor", false);

    // ... integrate backgroundColor into your UI or panel ...
    return 0;
}
```

### 2. Creating a Color Picker with Opacity Control

```cpp
#include "ColorComponent.h"

void setupOverlayPicker() {
    // This instance supports RGBA, allowing the user to adjust transparency.
    ColorComponent overlayColor("Overlay Color", "overlayPicker", true);

    // Example: set initial color and opacity via hypothetical setter methods.
    overlayColor.setColor({255, 0, 0});     // Solid red
    overlayColor.setOpacity(0.5f);          // 50% transparent

    // Add to your UI layout…
}
```

---

## Notes

- **Move Semantics**  
  The constructor uses `std::move` to efficiently transfer ownership of the `title` and `id` strings into the internal members `m_title` and `m_id`, avoiding unnecessary copies.
  
- **Type Initialization**  
  Inside the constructor body, `m_type` is set to `ComponentType::Color`, distinguishing this component from other component types in the system.
  
- **Opacity Flag**  
  The `hasOpacity` parameter drives whether alpha-related controls (sliders, input fields) appear in the UI and whether the resulting data model includes an alpha channel.
  
- **Thread Safety**  
  The constructor itself is not thread‑safe if multiple threads attempt to initialize components sharing the same mutable resources. Ensure proper synchronization if constructing components concurrently in a multi-threaded context.

---

*End of `ColorComponent` constructor documentation.*
```

# ComboComponent

# ComboComponent

---

## Overview

The `ComboComponent` class represents a drop-down (combo) UI control that allows users to select one option from a predefined list of string items. It encapsulates an identifier, a visible title, a list of options, and the current selection index. Internally, it sets its component type to `ComponentType::Combo` and ensures the initial selection index is valid (falling back to a default index if necessary).

---

## Constructor Signature

```cpp
ComboComponent(
    std::string id,
    std::string title,
    std::vector<std::string> items,
    int value
);
```

---

## Parameters

| Name   | Type                      | Description                                                                                                                                                   |
|:-------|:--------------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `id`   | `std::string`             | A unique identifier for this component instance. Used for state management, event handling, or retrieving the component later.                                  |
| `title`| `std::string`             | The label or caption displayed alongside the combo box in the UI.                                                                                             |
| `items`| `std::vector<std::string>`| A list of string options that the user can pick from. Must contain at least one element for a meaningful combo box.                                            |
| `value`| `int`                     | The zero-based index of the initially selected item. If `value` is out of bounds or negative, it will be coerced to a safe default (typically `0`).          |

---

## Return Value

This constructor does not return a value. It initializes a `ComboComponent` object in-place.

---

## Exceptions

The constructor itself does **not** throw any component-specific exceptions, but the following **standard library exceptions** may propagate:

| Exception Type            | Condition                                                                                             |
|:--------------------------|:------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`          | Memory allocation failure while moving or copying strings and vectors.                                 |
| `std::out_of_range`       | If internally called helper (e.g., `setValueIfEmpty`) enforces range checking against an empty `items`. |
| `std::invalid_argument`   | If your project’s policy throws on empty `items` or invalid `id`/`title` strings (depends on `setValueIfEmpty` implementation). |

> **Note:** If you pass an empty `items` vector, you should verify how `setValueIfEmpty` behaves in your codebase—some implementations throw, others default to index `0`.

---

## Examples

### 1. Basic Usage

```cpp
#include "ComboComponent.h"

int main()
{
    // Create a combo box for selecting a language.
    ComboComponent languageCombo(
        "languageSelector",               // unique ID
        "Choose Language:",               // title displayed in the UI
        { "English", "Spanish", "French" }, // list of options
        1                                 // default to "Spanish" (index 1)
    );

    // Later in your UI code:
    // renderComponent(languageCombo);
    // int selectedIndex = languageCombo.getValue();
    // std::cout << "User chose: " << languageCombo.getItems()[selectedIndex] << std::endl;

    return 0;
}
```

### 2. Handling Invalid Initial Value

```cpp
#include "ComboComponent.h"

int main()
{
    std::vector<std::string> colors = { "Red", "Green", "Blue" };

    // Request an out-of-range initial value (-1).
    // The constructor will coerce it to a valid index (e.g., 0).
    ComboComponent colorCombo("colorPicker", "Pick a Color", colors, -1);

    // Expected: colorCombo.getValue() == 0 ("Red").
    // Use in UI:
    // showCombo(colorCombo);

    return 0;
}
```

---

## Implementation Notes

- **Component Type**: Internally, this constructor sets `m_type = ComponentType::Combo`, making it recognizable by the UI framework as a combo/drop-down control.
- **Move Semantics**: Strings and the vector of items are moved into the component to avoid unnecessary copies.
- **Value Validation**: `setValueIfEmpty(m_value)` ensures the provided `value` is within `[0, items.size() - 1]`. If `items` is empty or `value` is invalid, a safe fallback (usually `0`) is applied or an exception is thrown, depending on your codebase’s policy.
- **Ownership**: After construction, `ComboComponent` takes ownership of the `id`, `title`, and `items`. Do not rely on the original arguments remaining unmodified.
- **Thread Safety**: Construction is not thread-safe w.r.t. shared data. If multiple threads must create components concurrently, ensure external synchronization.
- **Persistence**: The `id` field can be used as a key to save/restore the user’s selection (e.g., in configuration files or application state).

---

*End of `ComboComponent` documentation.*

# Component

# `Component::Component()` Documentation

---

## Overview

The `Component` default constructor initializes a new `Component` instance and assigns it a unique identifier (`m_uid`). Internally, it leverages a static member variable (`m_uniqueID`) that is incremented on each instantiation (including derived classes), guaranteeing that every component receives a distinct, sequential ID.

---

## Signature

```cpp
Component::Component();
```

---

## Parameters

This constructor does **not** accept any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | N/A – no parameters. |

---

## Returns

Constructors do not return values.

| Return Type | Description |
| ----------- | ----------- |
| —           | N/A         |

---

## Exceptions / Errors

- **No exceptions thrown.**  
- **Thread Safety Warning:** In a multithreaded environment, concurrent invocations of this constructor can lead to data races when incrementing `m_uniqueID`. See **Notes** for mitigation strategies.

---

## Examples

### Example 1: Basic Component Instantiation

```cpp
#include <iostream>
#include "Component.h"

int main() {
    Component c1;
    Component c2;

    std::cout << "Component 1 UID: " << c1.GetUID() << "\n";
    std::cout << "Component 2 UID: " << c2.GetUID() << "\n";

    // Expected output:
    // Component 1 UID: 0
    // Component 2 UID: 1

    return 0;
}
```

---

### Example 2: Using a Derived Component

```cpp
#include <iostream>
#include "Component.h"

// A custom component deriving from the base Component class
class GraphicsComponent : public Component {
public:
    GraphicsComponent() : Component() {
        // Additional GraphicsComponent-specific initialization...
    }
};

int main() {
    GraphicsComponent gfx1;
    GraphicsComponent gfx2;

    std::cout << "GraphicsComponent UIDs: "
              << gfx1.GetUID() << ", " << gfx2.GetUID() << "\n";

    // Expected output (continuing the sequence from any previously created Components):
    // GraphicsComponent UIDs: 2, 3

    return 0;
}
```

---

## Notes

1. **Static Counter Definition**  
   Ensure the static counter `m_uniqueID` is defined (and initialized) in your implementation file (`.cpp`):
   ```cpp
   // Component.cpp
   #include "Component.h"

   std::size_t Component::m_uniqueID = 0;
   ```

2. **Accessor Method**  
   A common way to retrieve the assigned ID is via a getter, for example:
   ```cpp
   // Component.h
   class Component {
   public:
       Component();
       std::size_t GetUID() const { return m_uid; }

   private:
       static std::size_t m_uniqueID;
       std::size_t        m_uid;
   };
   ```

3. **Thread Safety**  
   - By default, `m_uniqueID++` is **not** thread-safe.  
   - To prevent data races when creating components from multiple threads, consider using:
     - `std::atomic<std::size_t> m_uniqueID;`  
     - A mutex or other synchronization mechanism around the increment.

4. **Overflow Considerations**  
   - If your application creates billions of components over its lifetime, be aware that `m_uniqueID` can overflow.  
   - If necessary, switch to a larger integer type (e.g., `uint64_t`) or implement a wrap‑around/UUID scheme.

5. **Alternative ID Schemes**  
   - For non-sequential or globally unique identifiers (GUID/UUID), replace the static counter logic with a UUID library or hash-based generator.

---

*End of `Component::Component()` documentation.*

# FilesystemComboComponent

# `FilesystemComboComponent`

A UI component that scans a given filesystem directory, populates a combo‐box (drop‑down) with the matching files, and optionally selects the first file if no other value is set.

---

## Overview

The `FilesystemComboComponent` constructor initializes a combo‐box style component whose items are files discovered in a specified directory. It:

1. Assigns a unique identifier and a human‑readable title.
2. Sets the internal component type to `ComponentType::FilesystemCombo`.
3. Calls `globFiles()` to collect file entries from the target directory into the component’s item list.
4. If no value has been explicitly set and at least one file was found, automatically selects the first file in the directory.

---

## Constructor Signature

```cpp
FilesystemComboComponent::FilesystemComboComponent(
    std::string id,
    std::string title,
    std::filesystem::path directory
);
```

---

## Parameters

| Name       | Type                         | Description                                                                                   |
|:-----------|:-----------------------------|:----------------------------------------------------------------------------------------------|
| `id`       | `std::string`                | A unique string identifier for this component (used in UI layouts, event routing, etc.).     |
| `title`    | `std::string`                | The human‑readable title or label displayed alongside the combo‑box in the UI.                |
| `directory`| `std::filesystem::path`      | The filesystem directory path whose files will populate the combo‑box entries.               |

---

## Returns

This is a constructor; it does **not** return a value. Upon successful completion, an instance of `FilesystemComboComponent` is constructed and ready to use.

---

## Exceptions / Errors

The constructor (and the methods it invokes) may throw:

| Exception Type                   | Condition                                                                                           |
|:---------------------------------|:----------------------------------------------------------------------------------------------------|
| `std::filesystem::filesystem_error` | If the specified `directory` does not exist, cannot be accessed (permission issues), or I/O errors. |
| `std::bad_alloc`                 | If memory allocation fails during string/path storage or internal container growth.                 |
| Any exception thrown by `globFiles()` | If custom logic in `globFiles()` encounters parsing errors or runtime conditions.               |

> **Tip:** Wrap construction in a try‐catch block if you need to handle missing directories or permission errors gracefully.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "FilesystemComboComponent.h"

// Create a combo component to select image files from the "assets/images" folder
FilesystemComboComponent imageSelector(
    "imgSelector", 
    "Select an Image", 
    std::filesystem::path("assets/images")
);

// The component will automatically scan "assets/images" and populate the dropdown.
// If there are files and no value is set, the first image is selected by default.
```

### Example 2: Integrating into a UI Form

```cpp
#include "UIForm.h"
#include "FilesystemComboComponent.h"

void buildSettingsDialog()
{
    UIForm settingsForm("Settings");

    // Let the user pick a configuration file from "./config"
    auto configCombo = std::make_shared<FilesystemComboComponent>(
        "configCombo",
        "Configuration File",
        std::filesystem::current_path() / "config"
    );

    settingsForm.addComponent(configCombo);

    // Later: retrieve user choice
    std::string chosenFile = configCombo->getValue();
    std::cout << "User selected config file: " << chosenFile << std::endl;
}
```

---

## Notes

- **Automatic Default**: If the directory contains at least one file and no value was previously assigned, the first file found is automatically selected.
- **Component Type**: Internally, `m_type` is set to `ComponentType::FilesystemCombo` to distinguish this UI component from other combo or list types.
- **`globFiles()` Behavior**:  
  - Scans `m_directory` for files (optionally filtered by extension or pattern, depending on implementation).  
  - Populates an internal `m_items` vector or equivalent container.  
- **Thread Safety**: Not inherently thread‑safe. Ensure directory scanning and UI updates occur on the appropriate thread (e.g., main/UI thread) to avoid race conditions.
- **Platform Considerations**: Relies on C++17’s `<filesystem>`. Behavior (such as file ordering) may vary by OS and filesystem implementation.
- **Customization**: You can extend or override `globFiles()` to filter by file extensions, recurse into subdirectories, or sort entries according to custom criteria.
- **Error Handling**:  
  - If `directory` is invalid, an immediate exception is thrown.  
  - Consider verifying the directory exists before constructing the component if you want to avoid exceptions in certain environments.

---

*End of documentation for `FilesystemComboComponent`.*


# FloatToggleComponent

```markdown
# `FloatToggleComponent`

## Overview

`FloatToggleComponent` is a UI component constructor that initializes a configurable floating-point toggle control. It encapsulates the metadata required to represent a float-valued toggle (such as a slider or stepper) including its title, identifier, allowable range, and display formatting. This constructor is typically used to register the control within a larger UI or configuration system, where `ComponentType::FloatToggle` is used to categorize or render the component appropriately.

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `title` | `std::string` | Human-readable label or caption that will be displayed alongside the toggle control. |
| `id` | `std::string` | Unique identifier used for state tracking, persistence, or referencing the component programmatically. |
| `min` | `float` | Minimum allowable float value for the toggle (inclusive). |
| `max` | `float` | Maximum allowable float value for the toggle (inclusive). |
| `format` | `std::string` | Optional format string that dictates how the float value should be rendered (e.g., `"%.2f"` to show two decimal places). |

All string parameters are moved into the component, optimizing ownership transfer.

## Returns

This is a constructor; it does not return a value but constructs a `FloatToggleComponent` instance and sets its `m_type` to `ComponentType::FloatToggle`.

## Exceptions / Errors

- No explicit exceptions are thrown by the constructor itself.
- Potential exceptions depend on the behavior of underlying string move operations or any validation performed elsewhere (e.g., out-of-range min/max settings). Ensure callers manage resources and supply valid ranges.

## Examples

### Example 1: Simple slider with default formatting

```cpp
auto volumeControl = FloatToggleComponent(
    "Volume",         // title displayed to the user
    "audio.volume",   // unique identifier
    0.0f,             // minimum value
    1.0f,             // maximum value
    "%.2f"            // format string showing two decimals
);
```

### Example 2: Toggle for gamma adjustment with explicit formatting

```cpp
auto gammaControl = FloatToggleComponent(
    "Gamma Correction",
    "display.gamma",
    0.5f,
    3.0f,
    "Gamma: %.1fx"
);
```

## Notes

- The constructor sets the internal `m_type` to `ComponentType::FloatToggle`, ensuring the rest of the system recognizes it as a float toggle component.
- No input validation is performed within the constructor; callers should validate that `min <= max` and that format strings are valid for float rendering.
- String parameters are moved into the component (`std::move`), so the original string arguments should not be used after construction if they are no longer needed.
- The `format` string allows flexibility in displaying values (e.g., adding units or controlling decimal precision), which is particularly useful in UI toolkits or settings dialogs.
```

# InputFloatComponent

```markdown
# `InputFloatComponent`

## Overview
`InputFloatComponent` is a UI component constructor that defines an input control intended for floating-point values. It associates a display title, a unique identifier, a permissible range, and a formatting specification with the control. This constructor initializes all necessary internal state for the component, including type classification (`ComponentType::InputFloat`), making it ready for integration into a UI system that consumes `Component` instances.

## Parameters
| Name     | Type       | Description |
|----------|------------|-------------|
| `title`  | `std::string` | Human-readable label that describes the purpose of the input field. This is typically rendered adjacent to the input in the UI. |
| `id`     | `std::string` | Unique identifier used to reference the component programmatically (e.g., in callbacks or serialization). |
| `min`    | `float`    | Minimum allowed value for the input. Values entered below this bound should be rejected or clamped depending on the UI system’s behavior. |
| `max`    | `float`    | Maximum allowed value for the input. Values entered above this bound should be rejected or clamped depending on the UI system’s behavior. |
| `format` | `std::string` | Formatting string that determines how the float is presented (e.g., precision, padding). This is typically applied when rendering the value. |

## Returns
Constructors do not return values. The outcome is an initialized instance of `InputFloatComponent`.

## Exceptions/Errors
- No explicit exceptions are thrown by this constructor.
- Ensure that `min` is less than or equal to `max` before instantiation; violating this expectation may lead to undefined behavior elsewhere in the UI system that relies on a valid range.
- Passing excessively long strings may incur performance or memory implications depending on the overall application constraints, although no direct checks are performed here.

## Examples

### Basic Float Input with Default Formatting
```cpp
InputFloatComponent opacityControl(
    "Opacity",           // Title shown to the user
    "opacity_slider",    // Internal identifier
    0.0f,                // Minimum allowed value
    1.0f,                // Maximum allowed value
    "%.2f"               // Format string (two decimal places)
);
```
The above example creates a float input control labeled “Opacity” constrained between `0.0` and `1.0`, formatted to two decimal places.

### Temperature Input with Custom Format
```cpp
InputFloatComponent temperatureControl(
    "Temperature (°C)",
    "temp_input",
    -273.15f,
    1000.0f,
    "%+.1f"
);
```
This example configures a temperature input where values range from absolute zero up to `1000 °C` and are displayed with one decimal place and an explicit sign.

## Notes
- The constructor uses `std::move` to transfer ownership of string arguments into the component, avoiding unnecessary copies when temporary strings are provided.
- The component type is explicitly set to `ComponentType::InputFloat`, allowing downstream systems to identify and render it appropriately.
- The class assumes that callers validate the logical correctness of `min`, `max`, and `format` values; it simply stores the provided values without further validation.
```

# InputIntComponent

# `InputIntComponent` Constructor

## Overview

The `InputIntComponent` constructor initializes a UI component designed to capture integer input from users within a specified range. It sets the component’s title, identifier, minimum value, and maximum value, and tags the component type as `ComponentType::InputInt`. This component is typically used in GUI frameworks or form builders to ensure that only valid integer values (within a defined range) are entered.

---

## Signature

```cpp
InputIntComponent::InputIntComponent(
    std::string title,
    std::string id,
    int         min,
    int         max
);
```

---

## Parameters

| Name    | Type           | Description                                                                                  |
|---------|----------------|----------------------------------------------------------------------------------------------|
| `title` | `std::string`  | The user-facing label or prompt displayed alongside the input field.                         |
| `id`    | `std::string`  | A unique identifier for the component, used for internal lookup, event handling, or binding. |
| `min`   | `int`          | The minimum integer value that the user is allowed to enter.                                 |
| `max`   | `int`          | The maximum integer value that the user is allowed to enter.                                 |

---

## Return Value

This is a constructor; it does not return a value. Upon successful construction, an instance of `InputIntComponent` is created and its member variables (`m_title`, `m_id`, `m_min`, `m_max`, and `m_type`) are initialized.

---

## Exceptions / Errors

- **Invalid Range**:  
  The constructor itself does **not** perform explicit range validation. If `min > max`, undefined or erroneous behavior may occur in subsequent logic that expects a valid range. It is the caller’s responsibility to ensure that `min <= max`.
  
- **Allocation Failures**:  
  Standard exceptions such as `std::bad_alloc` may be thrown if memory allocation for the input strings fails.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "InputIntComponent.h"

// Create an integer input component for age (0 to 120)
InputIntComponent ageInput(
    "Enter your age",
    "user_age",
    0,      // Minimum age
    120     // Maximum age
);

// Now `ageInput` can be added to a UI form or rendered as needed.
```

### Example 2: Configuring a Rating Slider

```cpp
#include "InputIntComponent.h"

// Create a rating input from 1 to 5
InputIntComponent ratingInput(
    "Rate our service",
    "service_rating",
    1,    // Minimum rating
    5     // Maximum rating
);

// Integrate ratingInput into the UI workflow
// e.g., form.addComponent(ratingInput);
```

---

## Notes

- **Move Semantics**  
  The constructor uses `std::move` on both `title` and `id` to efficiently transfer ownership of the string data into the component’s internal members (`m_title` and `m_id`), avoiding unnecessary allocations.

- **Component Typing**  
  Internally, the constructor sets `m_type = ComponentType::InputInt;` to categorize the component. This type tag can be used by rendering engines or serialization logic to distinguish different component kinds.

- **Range Enforcement**  
  While this constructor records `m_min` and `m_max`, actual enforcement of the range (e.g., clamping user input, showing validation errors) must be implemented elsewhere in the input handling or UI validation logic.

---

*End of Documentation*

# InputTextComponent

# InputTextComponent

---

## Overview

The `InputTextComponent` class represents a text‐input field in a GUI or form system. Its constructor initializes the component’s internal identifier, display title, and component type so that it can be rendered and managed consistently alongside other UI elements.

---

## Constructor Prototype

```cpp
/// Constructs an InputTextComponent with a display title and unique identifier.
///
/// \param title The text label shown to the user for this input field.
/// \param id    A unique string identifier used to reference this component.
InputTextComponent::InputTextComponent(std::string title, std::string id);
```

---

## Parameters

| Name   | Type           | Description                                                            |
|:-------|:---------------|:-----------------------------------------------------------------------|
| `title`| `std::string`  | The human‑readable label or placeholder for the text input field.      |
| `id`   | `std::string`  | A unique key used internally (and possibly in event handlers) to identify this component. |

---

## Returns

This is a constructor; it does **not** return a value. Upon successful completion, an instance of `InputTextComponent` is fully initialized and ready for use.

---

## Exceptions / Errors

| Exception Type        | Condition                                                                                  |
|:----------------------|:-------------------------------------------------------------------------------------------|
| `std::bad_alloc`      | Thrown if memory allocation (for moving or storing the title/id strings) fails.            |
| *(none other defined)*| The constructor does **not** perform explicit argument validation (e.g., empty strings).   |

> **Note:** If you require validation (for example, to disallow empty titles or IDs), you should add checks or throw your own exceptions before or after calling this constructor.

---

## Usage Examples

### Example 1: Simple Username Field

```cpp
#include "InputTextComponent.h"
#include "Form.h"

int main() {
    // Create a text input for capturing the user's username
    InputTextComponent usernameField("Username", "username_input");

    Form loginForm;
    loginForm.addComponent(usernameField);

    // Later on: render or process form...
    loginForm.render();
    return 0;
}
```

### Example 2: Multiple Fields in a Registration Form

```cpp
#include "InputTextComponent.h"
#include "Form.h"

void setupRegistrationForm(Form& form) {
    form.addComponent(InputTextComponent("First Name",  "first_name"));
    form.addComponent(InputTextComponent("Last Name",   "last_name"));
    form.addComponent(InputTextComponent("Email",       "email_address"));
    form.addComponent(InputTextComponent("Password",    "password_input"));

    // Could set additional properties (e.g., max length, default text) here
    // form.getComponent("email_address").setPlaceholder("you@example.com");
}
```

---

## Notes & Implementation Details

- **Move Semantics**  
  The constructor uses `std::move` on both `title` and `id` parameters to avoid unnecessary string copies and optimize performance.

- **Component Type Assignment**  
  Internally, `m_type` is set to `ComponentType::InputText` so that rendering logic or event‑dispatch systems can recognize it as a text input field.

- **Uniqueness of `id`**  
  It is the caller’s responsibility to ensure that each component’s `id` is unique within the same form or UI context. Duplicate IDs can lead to ambiguous lookups or event‑handling conflicts.

- **No Built‑in Validation**  
  This constructor does not enforce non‑empty titles or IDs. If your application requires stricter guarantees, consider wrapping this call with pre‑validation or adding runtime checks.

- **Thread Safety**  
  Construction is not thread‑safe if multiple threads attempt to modify shared form/container structures simultaneously. Protect shared resources (e.g., via mutexes) when building UI in parallel.

---

*End of `InputTextComponent` documentation.*

# IntToggleComponent

# IntToggleComponent Constructor

## Overview

The `IntToggleComponent` constructor initializes a user interface component that allows toggling (or stepping) through a discrete range of integer values. This component is typically used in settings panels, game UIs, or any scenario where the user needs to increment or decrement an integer within specified bounds. Internally, it stores a human-readable title, a unique identifier, the allowed minimum and maximum values, and sets its component type to `ComponentType::IntToggle`.

---

## Syntax

```cpp
IntToggleComponent::IntToggleComponent(
    std::string title,
    std::string id,
    int min,
    int max
);
```

---

## Parameters

| Parameter | Type           | Description                                                                                     |
|:---------:|:--------------:|:------------------------------------------------------------------------------------------------|
| `title`   | `std::string`  | A user‐facing label for the toggle control (e.g., “Volume”, “Brightness”).                     |
| `id`      | `std::string`  | A unique, internal identifier for this component (used for callbacks, serialization, etc.).     |
| `min`     | `int`          | The minimum integer value that the toggle can represent.                                        |
| `max`     | `int`          | The maximum integer value that the toggle can represent.                                        |

---

## Return Value

This is a constructor; it does **not** return a value. On successful invocation, it produces a fully initialized `IntToggleComponent` instance.

---

## Exceptions / Errors

| Condition                        | Behavior / Exception                                         |
|:---------------------------------|:-------------------------------------------------------------|
| `min > max`                      | **Undefined Behavior** (no explicit check in current implementation). Consider validating before construction. |
| Memory allocation failure        | May throw `std::bad_alloc` during string moves, as with any standard library container. |

---

## Examples

### Example 1: Basic Usage

```cpp
#include "IntToggleComponent.h"

// Create an integer toggle for volume with values from 0 to 10.
IntToggleComponent volumeToggle(
    "Volume",          // Display label
    "volume_toggle",   // Unique component ID
    0,                 // Minimum volume
    10                 // Maximum volume
);

// The component is now ready to be added to your UI layout.
uiLayout.addComponent(volumeToggle);
```

### Example 2: Using IntToggleComponent in a Settings Dialog

```cpp
#include "UIFramework.h"
#include "IntToggleComponent.h"

void setupAudioSettings(UIContainer& container) {
    // Step size of 1 between -5 dB (lower gain) and +5 dB (higher gain)
    IntToggleComponent gainControl(
        "Gain (dB)",
        "gain_control",
        -5,
         5
    );

    // Hook up a change listener (pseudocode)
    gainControl.onValueChanged([](int newGain) {
        AudioEngine::setMasterGain(newGain);
    });

    container.addComponent(gainControl);
}
```

---

## Notes

- **String Moves**: The constructor uses `std::move` for `title` and `id`, avoiding unnecessary copies. After construction, the original arguments are in a valid but unspecified state.
- **Component Type**: Internally sets `m_type = ComponentType::IntToggle`, ensuring it is recognized by the UI framework as an integer toggle control.
- **No Built‑in Validation**: There is no runtime check for `min <= max`. It is recommended to validate or assert correct bounds before calling this constructor.
- **Extensibility**: You can subclass or wrap `IntToggleComponent` to add custom rendering, tooltips, or step sizes other than 1.
- **Thread Safety**: As with most UI components, construction should occur on the main/UI thread to avoid race conditions in frameworks that are not thread‑safe.

---

*End of documentation for `IntToggleComponent`*

# KeybindComponent

# `KeybindComponent::KeybindComponent`

---

## Overview

The `KeybindComponent` constructor creates and initializes a UI component that represents a user‐configurable key binding. Each instance carries a human‑readable title, a unique identifier for internal lookup, and a flag indicating whether the component can be removed by the end user. Internally, this constructor also sets the component’s type to `ComponentType::Keybind`.

---

## Prototype

```cpp
KeybindComponent::KeybindComponent(
    std::string title,
    std::string id,
    bool        canDelete
);
```

---

## Parameters

| Name       | Type         | Description                                                                                 |
|:----------:|:------------:|:--------------------------------------------------------------------------------------------|
| `title`    | `std::string`| The display name of the keybind (e.g. `"Save File"`, `"Undo"`, etc.).                       |
| `id`       | `std::string`| A unique internal identifier for this component (must be distinct within the UI system).    |
| `canDelete`| `bool`       | If `true`, the user is allowed to delete this keybind at runtime; otherwise it is fixed.   |

---

## Returns

This is a constructor; it does not return a value. Instead, it initializes a new `KeybindComponent` instance.

---

## Exceptions / Errors

This constructor does not perform explicit argument validation; however, the following standard exceptions may propagate:

| Exception Type            | Condition                                                                 |
|:-------------------------:|:--------------------------------------------------------------------------|
| `std::bad_alloc`          | Memory allocation failure during string move/construction.                |
| `std::exception` (base)   | Any other exceptions thrown by the `std::string` move constructor/assignment. |

> **Note:** It is the caller’s responsibility to ensure that `id` is unique and non‑empty if your application logic requires it.

---

## Examples

### Example 1: Basic Instantiation

```cpp
#include "KeybindComponent.h"

// Create a non‑deletable keybind for “Save File”
KeybindComponent saveKeybind("Save File", "save_file", false);

// Internally, m_title = "Save File", m_id = "save_file", m_canDelete = false, m_type = ComponentType::Keybind
```

### Example 2: Adding to a UI Manager (Dynamic Allocation)

```cpp
#include <memory>
#include "KeybindComponent.h"
#include "UIManager.h"

UIManager uiManager;

// Create a deletable “Open File” keybind and register it with the UI
auto openKeybind = std::make_shared<KeybindComponent>("Open File", "open_file", true);
uiManager.addComponent(openKeybind);
```

### Example 3: Iterating Over Components

```cpp
// Suppose UIManager stores components in a vector<shared_ptr<Component>>
for (auto& comp : uiManager.getAllComponents()) {
    if (comp->getType() == ComponentType::Keybind) {
        std::cout << "Keybind: " 
                  << comp->getTitle() 
                  << " (ID=" << comp->getId() << ")\n";
    }
}
```

---

## Notes

- **Move Semantics**:  
  The constructor uses `std::move` to efficiently transfer ownership of the `title` and `id` strings into member variables without unnecessary copying.
  
- **Component Type Initialization**:  
  Immediately after member initialization, `m_type` is set to `ComponentType::Keybind` to categorize this object in the UI framework.

- **Identifier Uniqueness**:  
  While the class does not enforce uniqueness of `id`, it is highly recommended that each `KeybindComponent` within a given context uses a distinct `id` for reliable lookup, serialization, and state management.

- **Deletion Flag**:  
  The `canDelete` flag is intended for runtime UI behavior. If `true`, the UI may present a “delete” or “remove” control to the user; if `false`, the keybind remains fixed.

- **No Default Constructor**:  
  There is no parameterless constructor; every `KeybindComponent` must be created with an explicit title, id, and deletion policy.

---

*End of `KeybindComponent` constructor documentation.*

# LabelComponent

```markdown
# LabelComponent

## Overview
The `LabelComponent` constructor initializes a UI component that displays a static text label. Internally, it stores the provided title string and flags the component’s type as `ComponentType::Label`, allowing the GUI framework to render it appropriately.

---

## Constructor Signature
```cpp
LabelComponent::LabelComponent(std::string title);
```

---

## Parameters

| Name   | Type         | Description                                                                                              |
| ------ | ------------ | -------------------------------------------------------------------------------------------------------- |
| title  | `std::string`| The text to be displayed by the label. Ownership of this string is transferred via move semantics to the internal member variable for efficiency. |

---

## Return Value
This is a constructor; it does **not** return a value. Upon successful return, you have a fully initialized `LabelComponent` instance.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if the allocation for the internal string buffer fails.

_No other exceptions are thrown by this constructor._

---

## Examples

### Example 1: Basic Label Creation
```cpp
#include "LabelComponent.h"

int main()
{
    // Construct a label that displays "Hello, World!"
    LabelComponent helloLabel("Hello, World!");
    
    // ... add helloLabel to your UI layout ...
    return 0;
}
```

### Example 2: Moving an Existing String
```cpp
#include <string>
#include "LabelComponent.h"

int main()
{
    // Suppose this function returns a dynamically generated string
    std::string dynamicText = fetchUserGreeting(); 

    // Move the dynamicText into the LabelComponent to avoid an extra copy.
    LabelComponent movedLabel(std::move(dynamicText));
    
    // dynamicText is now in a valid but unspecified state.
    // Use movedLabel in your UI...
    return 0;
}
```

---

## Notes

1. **Move‑by‑Value Idiom**  
   The constructor takes its `title` parameter by value and then performs a `std::move` into the member variable (`m_title`). This technique cleanly handles both lvalue and rvalue inputs without unnecessary copies.

2. **Component Type Initialization**  
   Inside the constructor body, `m_type` is set to `ComponentType::Label`. This ensures the GUI system recognizes the instance as a label and applies the correct rendering and event‑handling logic.

3. **Thread Safety**  
   Construction of GUI components is generally **not** thread‑safe. Always create and configure `LabelComponent` instances on the main/UI thread or under proper synchronization.

4. **C++ Standard**  
   Requires C++11 or later due to the use of move semantics and in‑class member initializers.

---

*End of Documentation for `LabelComponent`*
```

# LabelSettingsComponent

# LabelSettingsComponent

---

## Overview

`LabelSettingsComponent` is a specialized component designed to encapsulate and manage label-specific settings within a larger UI or rendering system. Upon construction, it binds to an existing `labels::LabelSettings` instance, assigns itself the `ComponentType::LabelSettings` type, and generates a unique component identifier based on the underlying settings’ ID.

---

## Constructor

```cpp
LabelSettingsComponent::LabelSettingsComponent(labels::LabelSettings* settings);
```

### Parameters

| Name       | Type                         | Description                                                                         |
|:-----------|:-----------------------------|:------------------------------------------------------------------------------------|
| `settings` | `labels::LabelSettings*`     | Pointer to an existing `LabelSettings` object. The component will reference and use this to drive its configuration. |

### Throws / Errors

- **Undefined Behavior**: If `settings` is a null pointer, the constructor dereferences `settings->id` when formatting the component ID, resulting in undefined behavior (likely a crash).
- **Formatting Errors**: Rare in this context, but if the `fmt::format` machinery is misconfigured at compile-time, it may produce a compile-time or run-time formatting error.

> **Recommendation:** Always ensure `settings` is a valid, non-null pointer before instantiating `LabelSettingsComponent`.

### Returns

Constructors in C++ do not return a value. This constructor initializes the component instance in-place.

---

## Examples

### Example 1: Basic Initialization

```cpp
#include "LabelSettingsComponent.h"
#include "labels/LabelSettings.h"

int main() {
    // 1. Create a LabelSettings object (e.g., configuring font size, color)
    auto labelSettings = std::make_unique<labels::LabelSettings>();
    labelSettings->id = 42;
    labelSettings->fontSize = 14;
    labelSettings->fontColor = { 255, 255, 255 };

    // 2. Instantiate the component using the raw pointer
    LabelSettingsComponent component(labelSettings.get());

    // 3. component.m_id is now "label-42" and component.m_type == ComponentType::LabelSettings
    std::cout << "Component ID: " << component.m_id << std::endl;
    return 0;
}
```

### Example 2: Embedding in a UI Component Tree

```cpp
#include "LabelSettingsComponent.h"
#include "ComponentContainer.h"     // Hypothetical container for components
#include "labels/LabelSettings.h"

void setupUI(ComponentContainer& root) {
    // Prepare label settings for page titles
    auto titleSettings = std::make_unique<labels::LabelSettings>();
    titleSettings->id       = 1001;
    titleSettings->fontSize = 24;
    titleSettings->fontColor = { 0, 128, 255 };

    // Create and register the LabelSettingsComponent
    auto titleLabelComp = std::make_shared<LabelSettingsComponent>(titleSettings.get());
    root.addComponent(titleLabelComp);

    // Later, the UI rendering system will query titleLabelComp->m_settings to draw labels
}
```

---

## Notes & Implementation Details

- **ComponentType Assignment**  
  The constructor sets `m_type` to `ComponentType::LabelSettings`. This allows the larger system to identify and route label-specific logic (e.g., rendering or serialization) to this component.

- **ID Generation**  
  The member `m_id` is generated via `fmt::format("label-{}", m_settings->id)`. This string is globally unique as long as each `labels::LabelSettings::id` is unique.

- **Ownership Semantics**  
  The component **does not** take ownership of the `labels::LabelSettings` instance; it merely holds a raw pointer reference. Ensure the lifetime of the `settings` object exceeds that of the component to avoid dangling-pointer issues.

- **Dependency: {fmt} Library**  
  This code relies on the [fmt](https://github.com/fmtlib/fmt) formatting library. Make sure you have included and linked the library (or your project’s alias) appropriately:
  ```cmake
  find_package(fmt REQUIRED)
  target_link_libraries(your_target PRIVATE fmt::fmt)
  ```

- **Thread Safety**  
  The constructor itself is not inherently thread-safe. If multiple threads create or modify `labels::LabelSettings` concurrently, external synchronization is required.

---

*Document generated by [Your Name], Senior Software Engineer.*

# RadioButtonComponent

# `RadioButtonComponent` Constructor

## Overview
The `RadioButtonComponent` constructor initializes a new radio-button UI component with a unique identifier, a display title, and an integer value (commonly used as the option index or default selection). Internally, it also sets the component’s type to `ComponentType::RadioButton`, ensuring that the object is recognized and rendered as a radio button within the UI framework.

---

## Prototype
```cpp
RadioButtonComponent::RadioButtonComponent(std::string id,
                                           std::string title,
                                           int value);
```

---

## Parameters

| Name    | Type           | Description                                                                 |
|:-------:|:--------------:|:----------------------------------------------------------------------------|
| `id`    | `std::string`  | A unique identifier for the radio button. Used for lookup, event handling, and serialization. |
| `title` | `std::string`  | The human-readable label displayed next to the radio button.                 |
| `value` | `int`          | An integer representing this button’s logical value or index (e.g., in a group). |

---

## Returns
This is a constructor; it does **not** return a value. It instantiates and configures a `RadioButtonComponent` object.

---

## Exceptions / Errors
| Exception Type     | Condition                                                                 |
|--------------------|---------------------------------------------------------------------------|
| `std::bad_alloc`   | If allocation fails during the construction or `std::string` move.         |
| `std::exception`   | Any other exceptions propagated from `std::string` operations (rare).      |

---

## Examples

### Example 1: Basic Radio Button Creation
```cpp
#include "RadioButtonComponent.h"

// Create a single radio button labeled "Option A" with value 1.
RadioButtonComponent optionA("radio_optA", "Option A", 1);

// Now `optionA` can be added to a form or panel:
// form.addComponent(optionA);
```

### Example 2: Building a Group of Radio Buttons
```cpp
#include "RadioButtonComponent.h"
#include <vector>

// Create a group of three mutually exclusive choices.
std::vector<RadioButtonComponent> choices;
choices.emplace_back("radio_choice1", "Choice 1", 1);
choices.emplace_back("radio_choice2", "Choice 2", 2);
choices.emplace_back("radio_choice3", "Choice 3", 3);

// Add them to a container or form for rendering.
// for (auto& btn : choices) {
//     myForm.addComponent(btn);
// }
```

---

## Notes
- **Move Semantics**: Parameters are taken by value and then `std::move`d into member variables to minimize unnecessary string copies.
- **ComponentType Initialization**: Inside the body, `m_type` is explicitly set to `ComponentType::RadioButton`. This ties the instance to the radio-button rendering and event-handling logic in the UI framework.
- **Default Selection**: The `value` parameter typically represents the default selected index in a group or a logical key. Its interpretation may vary depending on how the containing form or radio-button group processes values.
- **Thread Safety**: As with most GUI components, construction is not inherently thread-safe. Instantiate and manipulate UI components on the designated GUI/main thread.
- **Further Configuration**: After construction, you may want to configure additional properties (e.g., enabling/disabling, tooltips, styles) via the component’s public API.

# SliderComponent

## SliderComponent

### Overview
`SliderComponent` is a constructor that initializes a slider UI element with a descriptive title, unique identifier, numeric range, and formatting options. It sets up the core metadata used by the component system, including its type (`ComponentType::Slider`), so the slider can be rendered and interacted with consistently within the UI framework.

### Parameters
| Name     | Type           | Description |
|----------|----------------|-------------|
| `title`  | `std::string`  | Human-readable label displayed alongside the slider to indicate what value it controls. |
| `id`     | `std::string`  | Unique identifier used internally (e.g., for state tracking, serialization, or event handling). |
| `min`    | `float`        | Minimum value that the slider can represent. |
| `max`    | `float`        | Maximum value that the slider can represent. |
| `format` | `std::string`  | Formatting string applied to the slider’s value for display (e.g., `"%.2f"` for two decimal places). |

### Returns
This constructor does not return a value. It initializes the internal state of a `SliderComponent` instance.

### Exceptions/Errors
- None explicitly thrown by this constructor.
- Ensure the provided `min` is not greater than `max` before calling the constructor to avoid logically invalid ranges (this is a caller responsibility since the constructor does not validate it).

### Examples
```cpp
// Example 1: Create a slider for camera zoom control from 1.0x to 5.0x with two decimal precision
SliderComponent cameraZoomSlider("Camera Zoom", "camera_zoom", 1.0f, 5.0f, "%.2fx");

// Example 2: Create a slider for audio volume from 0.0 to 100.0 with integer display
SliderComponent volumeSlider("Volume", "audio_volume", 0.0f, 100.0f, "%d%%");
```

### Notes
- `std::move` is used for `title`, `id`, and `format` to transfer ownership efficiently, avoiding unnecessary copies when temporary strings are supplied.
- The constructor sets `m_type` to `ComponentType::Slider`, linking the instance with the slider behavior in the UI system.
- Parameter validation (e.g., `min <= max`) is not performed internally, so callers should ensure valid ranges before instantiating `SliderComponent`.
- The `format` string is assumed to be compatible with the value formatting logic used elsewhere in the component system.

# ToggleComponent

```markdown
# ToggleComponent Constructor

---

## Overview

`ToggleComponent` is a UI component that represents a binary switch (on/off) with an associated identifier and display title. This constructor initializes a new instance of `ToggleComponent`, moves in the provided identifier and title, and sets the internal component type to `ComponentType::Toggle`.

---

## Syntax

```cpp
ToggleComponent::ToggleComponent(std::string id, std::string title);
```

---

## Parameters

| Parameter  | Type           | Description                                                                                   |
|------------|----------------|-----------------------------------------------------------------------------------------------|
| `id`       | `std::string`  | A unique identifier for this component. Used internally to reference or query the component. |
| `title`    | `std::string`  | The human‑readable label or title that will be displayed next to the toggle in the UI.       |

---

## Return Value

This is a constructor and does not return a value.

---

## Exceptions / Error Handling

- **`std::bad_alloc`**  
  Thrown if memory allocation fails when moving or storing the `id` or `title` strings.
  
> **Note:**  
> There is no explicit validation on the contents of `id` or `title`. Clients should ensure that `id` is non‑empty and unique within their application context if such constraints are required.

---

## Examples

### Example 1: Basic ToggleComponent Instantiation

```cpp
#include "ToggleComponent.hpp"

// Create a simple Wi‑Fi toggle component.
ToggleComponent wifiToggle("wifi-toggle", "Wi‑Fi");

// Internally, wifiToggle.m_id == "wifi-toggle"
//              wifiToggle.m_title == "Wi‑Fi"
//              wifiToggle.m_type == ComponentType::Toggle
```

### Example 2: Using std::make_unique for Dynamic Allocation

```cpp
#include <memory>
#include "ToggleComponent.hpp"
#include "UIPanel.hpp"

int main()
{
    auto darkModeToggle = std::make_unique<ToggleComponent>(
        "dark-mode",      // unique ID
        "Dark Mode"       // display title
    );

    UIPanel panel;
    panel.AddComponent(std::move(darkModeToggle));

    // Now the panel owns the toggle component, which
    // will be rendered as a switch labeled "Dark Mode".
    return 0;
}
```

### Example 3: Moving Pre‑Existing Strings

```cpp
#include "ToggleComponent.hpp"

int main()
{
    std::string modeId    = "airplane-mode";
    std::string modeTitle = "Airplane Mode";

    // Moves modeId and modeTitle into the ToggleComponent, avoiding extra copies.
    ToggleComponent airplaneToggle(std::move(modeId), std::move(modeTitle));

    // After construction, modeId and modeTitle are in a valid but unspecified state.
    return 0;
}
```

---

## Notes

- **Move Semantics**  
  The constructor takes its parameters by value and immediately uses `std::move` to put them into the member variables (`m_id`, `m_title`). This pattern provides strong exception safety and avoids unnecessary deep copies.

- **Component Type Initialization**  
  Inside the constructor body, `m_type` is set to `ComponentType::Toggle`, allowing runtime type checks or dispatch based on the component kind.

- **Uniqueness of `id`**  
  It is the caller’s responsibility to guarantee that each component’s `id` is unique within the UI hierarchy or application scope to prevent collisions when searching or binding events.

- **No Additional Validation**  
  If your application requires constraints on `id` (e.g., non-empty, alphanumeric), you must perform those checks before instantiating `ToggleComponent`.

---
```

# addFlag

# `Component::addFlag`

Adds one or more bit‐flags to a `Component` instance’s internal flag mask and returns the instance for chaining.

---

## Overview

The `addFlag` method updates the component’s internal flag mask (`m_flags`) by performing a bitwise OR with the provided `ComponentFlags` value. This allows you to enable one or more discrete flags on the component in a single call (or via chained calls). It returns a pointer to the same `Component` object so that multiple calls can be chained fluently.

```cpp
Component* Component::addFlag(ComponentFlags flag) {
    m_flags = m_flags | flag;
    return this;
}
```

---

## Parameters

| Name  | Type            | Description                                                    |
|:-----:|:---------------:|:---------------------------------------------------------------:|
| flag  | `ComponentFlags`| One or more bitwise flags to enable on the component.           |

---

## Returns

| Type         | Description                                                                                  |
|:------------:|:-------------------------------------------------------------------------------------------:|
| `Component*` | Pointer to the same `Component` instance, allowing for chained calls to `addFlag` (and other fluent methods). |

---

## Exceptions / Errors

- **No exceptions thrown.**  
- **Undefined Behavior** may occur if `flag` is not a valid combination of `ComponentFlags` values or if the `Component` pointer (`this`) is invalid (e.g., deleted or uninitialized).

---

## Examples

### Example 1: Enabling a single flag

```cpp
// Suppose ComponentFlags is defined like:
enum ComponentFlags {
  CF_None       = 0,
  CF_Visible    = 1 << 0,
  CF_Collidable = 1 << 1,
  CF_Dynamic    = 1 << 2,
  // …
};

Component* meshComponent = new Component();
meshComponent->addFlag(CF_Visible);

// Now meshComponent has the CF_Visible flag set.
```

---

### Example 2: Enabling multiple flags in one call

```cpp
// Combine flags using bitwise OR before passing to addFlag.
ComponentFlags flagsToAdd = static_cast<ComponentFlags>(CF_Collidable | CF_Dynamic);
Component* physicsComponent = new Component();

physicsComponent->addFlag(flagsToAdd);

// physicsComponent now has both CF_Collidable and CF_Dynamic enabled.
```

---

### Example 3: Fluent chaining of flag additions

```cpp
Component* inputComponent = new Component();

// Chain calls to addFlag for readability.
inputComponent
  ->addFlag(CF_Visible)
  ->addFlag(CF_Dynamic);

// inputComponent now has both CF_Visible and CF_Dynamic set.
```

---

## Notes

- **Bitwise OR Operation**  
  Internally, `m_flags = m_flags | flag;` ensures that any bits already set in `m_flags` remain set, and the bits from `flag` are added.
  
- **Idempotence**  
  Adding the same flag multiple times has no adverse effect. Once a bit is set, re‐OR’ing it again keeps it set.

- **Chaining**  
  Returning `this` enables the fluent interface style (method chaining), making code more concise and expressive.

- **Thread Safety**  
  This method is _not_ thread‐safe. Concurrent calls that modify `m_flags` should be externally synchronized.

- **Validation**  
  This method does _not_ validate whether `flag` corresponds to a legitimate `ComponentFlags` value. Passing an out‐of‐range or invalid combination results in undefined behavior.

---

<small>Documentation generated on: `addFlag (C++ Implementation)`</small>

# addOptions

# `ToggleComponent::addOptions`

```cpp
void ToggleComponent::addOptions(FunctionRef<void(MenuTab*)> options);
```

---

## Overview

`addOptions` initializes a new `MenuTab` for this `ToggleComponent` and immediately invokes the user-supplied callback to populate that tab with custom UI elements (options). Internally, it replaces any previously built tab, sets its title to the component’s own title, and hands you the raw pointer so you can add widgets, toggles, sliders, or other controls.

---

## Parameters

| Name      | Type                                  | Description                                                                                  |
|-----------|---------------------------------------|----------------------------------------------------------------------------------------------|
| `options` | `FunctionRef<void(MenuTab*)>`         | A callable (e.g., lambda, function pointer, functor) that receives a pointer to the newly created `MenuTab`. Inside this callback, the caller should add whatever menu items or controls are desired. |

---

## Returns

| Return Type | Description                       |
|-------------|-----------------------------------|
| `void`      | No return value. Method effects are applied via side‑effects on the component’s internal state (`m_options`). |

---

## Exceptions / Errors

- **Memory allocation failure**:  
  If allocation of the internal `MenuTab` fails, `std::bad_alloc` is thrown.
- **Callback exceptions**:  
  Any exception thrown by the user-provided `options` callback is _not_ caught by `addOptions` and will propagate to the caller.

---

## Examples

### Example 1: Basic Toggle and Button

In this example, we add a boolean toggle and a button to the new tab:

```cpp
ToggleComponent myToggle("Graphics Settings");

// Populate the options tab for this toggle
myToggle.addOptions([](MenuTab* tab) {
    // Add a row for enabling/disabling shadows
    tab->addCheckbox("Enable Shadows", /*initialValue=*/true,
                     [&](bool enabled) {
                         // Callback when the checkbox is toggled
                         Renderer::instance().setShadowsEnabled(enabled);
                     });

    // Add a button to reset all graphic settings to defaults
    tab->addButton("Reset to Defaults", []() {
        Settings::resetGraphicsToDefaults();
    });
});
```

### Example 2: Slider, Dropdown, and Informational Label

Here we create a slider for volume, a dropdown for quality levels, and a read‑only label:

```cpp
ToggleComponent audioToggle("Audio Options");

audioToggle.addOptions([](MenuTab* tab) {
    // Volume slider: range 0–100
    tab->addSlider("Master Volume", /*min=*/0, /*max=*/100, /*initial=*/75,
                   [&](int newVolume) {
                       AudioEngine::instance().setMasterVolume(newVolume);
                   });

    // Quality dropdown
    std::vector<std::string> qualityLevels = { "Low", "Medium", "High", "Ultra" };
    tab->addDropdown("Texture Quality", qualityLevels, /*initialIndex=*/2,
                     [&](int selectedIndex) {
                         Renderer::instance().setTextureQuality(static_cast<TextureQuality>(selectedIndex));
                     });

    // Static informational label
    tab->addLabel("Note: Changes take effect after restarting the application.");
});
```

---

## Notes

- **Replaces previous options**: Each call to `addOptions` will discard any existing `MenuTab` (and its widgets) for this component and create a fresh one.
- **Immediate invocation**: The provided callback is called synchronously before `addOptions` returns, so all UI setup happens right away.
- **Ownership**: The `MenuTab` is owned internally via a `std::unique_ptr<MenuTab> m_options;`. You must not store or delete the raw pointer yourself.
- **Threading**: This method is not thread‑safe. Always call it from the main/UI thread.
- **FunctionRef semantics**: Unlike `std::function`, `FunctionRef` does **not** own or copy heavy state. Ensure that any captured references or pointers in your lambda outlive the call.

---

*End of documentation.*

# callback

```markdown
# `ButtonComponent::callback`

> Attach or replace the activation callback for a `ButtonComponent` and enable method chaining.

---

## Overview

The `callback` method allows you to register a zero‑argument callable (lambda, functor, or function pointer) that will be invoked whenever the button is "activated" (e.g., clicked or pressed). Internally, it moves the provided callable into the component’s `m_callback` member and returns `this` to support fluent method chaining.

---

## Signature

```cpp
ButtonComponent* ButtonComponent::callback(Function<void()>&& func);
```

---

## Parameters

| Name   | Type                      | Description                                                                                   |
| ------ | ------------------------- | --------------------------------------------------------------------------------------------- |
| `func` | `Function<void()>&&`      | A callable object taking no arguments and returning `void`. This callable is moved into the button’s internal callback storage. |

---

## Returns

**Type:** `ButtonComponent*`  
**Description:** A pointer to the same `ButtonComponent` instance. This enables chaining multiple configuration calls in a single statement.

---

## Exceptions / Error Handling

- **Allocation failures:** If the underlying `Function<void()>` or the container managing it throws on move (e.g., `std::bad_alloc`), the exception propagates to the caller.
- **Callable invocation errors:** Any exception thrown by the stored callable when the button is activated will propagate through your event‑dispatching mechanism. It is recommended to guard against exceptions within your callback if you want to prevent application‑wide disruptions.

---

## Examples

### Example 1: Simple Click Handler

```cpp
auto button = new ButtonComponent();
button->setText("Click Me")
      ->callback([]() {
          std::cout << "Button was clicked!" << std::endl;
      });
```

### Example 2: Method Chaining with Multiple Configurations

```cpp
auto submitButton = new ButtonComponent();
submitButton
    ->setText("Submit")
    ->setSize(150, 40)
    ->setColor(Color::Blue)
    ->callback([]() {
        // Perform form submission logic
        if (validateForm()) {
            submitForm();
            std::cout << "Form submitted successfully." << std::endl;
        } else {
            std::cerr << "Form validation failed." << std::endl;
        }
    });
```

### Example 3: Replacing an Existing Callback

```cpp
buttonComponent->callback([]() {
    std::cout << "First callback." << std::endl;
});

// Later in the code, replace with a new callback:
buttonComponent->callback([]() {
    std::cout << "Second callback - overrides the first." << std::endl;
});
```

---

## Notes

- **Move semantics:** The callable is moved into `m_callback`. After calling `callback`, the original `func` is left in a valid but unspecified (moved‑from) state.
- **Overwrite behavior:** Each invocation of `callback(...)` replaces the previous callback. If you need to maintain multiple handlers, consider wrapping them inside a single dispatcher function or use an event‑multicast mechanism.
- **Lifetime considerations:** Ensure the callable’s captures (if any) remain valid for the lifetime of the button or until another callback overwrites it.
- **Thread safety:** This method is **not** inherently thread‑safe. If you configure callbacks from multiple threads, external synchronization is required.
- **No-op default:** If no callback is set, clicking the button will have no effect beyond any default visual feedback the framework provides.

---

*Document generated by the Button UI Framework Team.*
```

# callback

# `ColorComponent::callback`

Registers a user-defined callback to be invoked whenever the component’s color is updated. By accepting the callback as an rvalue reference and moving it into the member variable, this method enables efficient storage of arbitrary callables (lambdas, function objects, function pointers, etc.) matching the signature `void(Color)`. It returns the same `ColorComponent*` to support fluent (chainable) interfaces.

---

## Syntax

```cpp
ColorComponent* ColorComponent::callback(Function<void(Color)>&& func);
```

---

## Overview

The `callback` method allows clients to supply a callback that will be called whenever the `ColorComponent`’s color changes. The supplied callback must be callable with a single parameter of type `Color`. Internally, the function is moved into the component’s `m_callback` member, replacing any previously set callback. Returning `this` enables method chaining.

---

## Parameters

| Parameter | Type                         | Description                                                                                 |
|:----------|:-----------------------------|:--------------------------------------------------------------------------------------------|
| `func`    | `Function<void(Color)>&&`    | A movable callable (lambda, functor, or function pointer) that takes the new `Color` value. |

---

## Returns

```cpp
ColorComponent*
```

A pointer to the same `ColorComponent` instance (i.e., `this`). This enables chaining multiple configuration calls in a single expression.

---

## Exceptions

- **Potential exceptions from moving**  
  If the internal move operation on `Function<void(Color)>` allocates memory or performs other operations that can fail, this method may propagate exceptions such as `std::bad_alloc` (or any exception thrown by the move-assignment of the `Function` wrapper).
- **No other exceptions**  
  The `callback` method itself does not throw under normal circumstances.

---

## Usage Examples

### Example 1: Basic callback registration

```cpp
#include <iostream>
#include "ColorComponent.h"

int main() {
    ColorComponent* comp = new ColorComponent();

    comp->callback([](Color newColor) {
        std::cout << "Color changed to ("
                  << newColor.red   << ", "
                  << newColor.green << ", "
                  << newColor.blue  << ")\n";
    });

    // ... later, when the color actually changes internally,
    // the provided lambda will be invoked automatically.
    comp->setColor(Color{255, 0, 0}); // Triggers the callback

    delete comp;
    return 0;
}
```

### Example 2: Fluent interface / method chaining

```cpp
#include "ColorComponent.h"

int main() {
    // Construct a component, set initial color, then register a callback.
    ColorComponent component;
    component
        .setColor(Color{0, 128, 255})
        .callback([](Color c) {
            // React to changes in one place
            std::cout << "Updated to " << c.toHex() << "\n";
        })
        .enableGradient(true);

    // ... Later usage ...
    component.setColor(Color{255, 255, 0}); // Callback fires

    return 0;
}
```

---

## Notes

- **Rvalue reference for efficiency**  
  Accepting the `Function<void(Color)>` as an rvalue reference (`&&`) allows callers to pass temporaries or `std::move` existing callables, minimizing copies.
- **Overwrite behavior**  
  Each call to `.callback(...)` replaces the previously stored callback. If you need multiple callbacks, wrap them in a dispatcher or combine them into a single callable.
- **Thread-safety**  
  This method is **not** thread‑safe. If you register the callback from one thread and fire color changes from another, you must synchronize externally.
- **Deferred invocation**  
  The callback is *not* invoked during `.callback(...)` itself; it only fires in response to actual color changes (e.g., via `setColor` or other internal mechanisms).
- **Empty callbacks**  
  If you move in an empty `Function<void(Color)>`, no callback will be invoked when the color changes. You can clear the callback by calling `.callback({})`.

---

*End of `ColorComponent::callback` documentation.*

# callback

# `ComboComponent::callback`

```cpp
ComboComponent* ComboComponent::callback(Function<void(int)>&& func);
```

## Overview

Sets or replaces the callback function that will be invoked whenever the combo component’s selected index changes. The provided callable receives the new selection index as its sole parameter. This method takes ownership of the callable via move semantics and returns the component itself for fluent, chainable configuration.

## Parameters

| Name   | Type                          | Description                                                                                     |
| ------ | ----------------------------- | ----------------------------------------------------------------------------------------------- |
| `func` | `Function<void(int)>&&`       | A callable object (e.g. lambda, function pointer, functor) taking an integer argument. The integer represents the newly selected index. The callable is moved into the component’s internal storage. |

## Returns

`ComboComponent*`  
: A pointer to the same `ComboComponent` instance on which this method was invoked. Returning `this` enables method chaining when configuring the component.

## Exceptions

- **Strong exception safety guarantee**: If the underlying move assignment of `Function<void(int)>` throws (for example, due to `std::bad_alloc` in a `std::function`-based implementation), the component’s previous callback remains intact and no resources will leak.
- No other exceptions are thrown by this method under normal usage.

## Examples

### 1. Simple Lambda Callback

```cpp
auto combo = std::make_unique<ComboComponent>();
combo->callback([](int newIndex) {
    std::cout << "Combo selection changed to index: " << newIndex << std::endl;
})
     ->setItems({ "Apple", "Banana", "Cherry" });
```

### 2. Member Function Callback with `this` Capture

```cpp
class MyDialog {
public:
    MyDialog() {
        combo = std::make_unique<ComboComponent>();
        combo->callback([this](int idx) { onItemSelected(idx); })
             ->setItems({ "Red", "Green", "Blue" });
    }

private:
    void onItemSelected(int index) {
        // Handle the selection change inside this class
        selectedColor = items[index];
    }

    std::unique_ptr<ComboComponent> combo;
    std::vector<std::string> items{ "Red", "Green", "Blue" };
    std::string selectedColor;
};
```

## Notes

- **Move semantics**: The `Function<void(int)>` is taken by rvalue reference and moved into the component. Any previous callback is overwritten.
- **Method chaining**: Returns `this` to allow a fluent API (e.g., `combo->setItems(...)->callback(...)->setEnabled(true);`).
- **Thread safety**: Not inherently thread‑safe. If you plan to change callbacks from multiple threads, synchronize externally.
- **Empty callable**: Passing an empty or default-constructed `Function<void(int)>` will clear any existing callback. After that, no callback is invoked on selection changes.
- **Performance**: For performance-critical scenarios, prefer zero‑capture lambdas or lightweight functors to minimize heap allocations (depending on your `Function` implementation).

# callback

# `FilesystemComboComponent::callback`

```cpp
FilesystemComboComponent* FilesystemComboComponent::callback(Function<void(int)>&& func);
```

---

## Overview

Registers a callback function that will be invoked whenever the user changes the selection in the `FilesystemComboComponent`. The callback receives a single integer parameter—the zero‑based index of the newly selected filesystem entry. Internally, the provided functor is moved into the component’s `m_callback` member, replacing any previously set callback.  
Because this method returns `this`, you can chain it with other fluent-style configuration calls.

---

## Parameters

| Name   | Type                        | Description                                                                                                  |
|:-------|:----------------------------|:-------------------------------------------------------------------------------------------------------------|
| `func` | `Function<void(int)>&&`     | A callable object (e.g., lambda, `std::function`, function pointer) taking an `int`. The integer argument is the index of the selected item. The functor is moved into the component, so the caller relinquishes ownership. |

---

## Returns

`FilesystemComboComponent*`  
> A raw pointer to the same `FilesystemComboComponent` instance.  
> Facilitates method chaining, e.g.  
> ```cpp
> myCombo->callback(...)->setTooltip("Select a volume")->setEnabled(true);
> ```

---

## Exceptions / Error Handling

- **Strong guarantee**: If the move-assignment or move-construction of the provided `Function<void(int)>` throws (e.g. due to allocation failure in a custom functor), no state is lost: the original `m_callback` remains intact.
- **Clearing the callback**: Passing an empty `Function<void(int)>` will clear any previously registered callback.
- **Threading**: This method is **not** thread‑safe. Call it only from the UI (message) thread or with your own synchronization.

---

## Examples

### Example 1: Simple Lambda Logging

```cpp
// Create the component (hypothetical factory or constructor)
auto fsCombo = std::make_unique<FilesystemComboComponent>();

// Register a callback that logs the selected index to stdout
fsCombo->callback([](int selectedIndex) {
    std::cout << "Filesystem combo changed to index: "
              << selectedIndex << std::endl;
});
```

### Example 2: Binding to a Member Function

```cpp
class MyApp
{
public:
    void filesystemChanged(int newIndex)
    {
        // React to the new filesystem selection...
        updateViewForIndex(newIndex);
    }
    void initialize()
    {
        // Bind the member function using a lambda (captures `this`):
        fsCombo->callback([this](int idx) { filesystemChanged(idx); });

        // —or— bind using std::bind and placeholders:
        // fsCombo->callback(std::bind(&MyApp::filesystemChanged, this, std::placeholders::_1));
    }

private:
    std::unique_ptr<FilesystemComboComponent> fsCombo
        = std::make_unique<FilesystemComboComponent>();
};
```

### Example 3: Chained Configuration

```cpp
fsCombo
    ->callback([](int idx) { /* handle idx */ })
    ->setTooltip("Select a drive or volume")
    ->setEnabled(true);
```

---

## Notes

1. **Move semantics**  
   The API takes `Function<void(int)>` by rvalue reference and uses `std::move` to stash the callback. This avoids unnecessary copies of heavy functor objects.

2. **Empty callbacks**  
   If you pass an empty or default-constructed `Function<void(int)>`, any existing callback will be cleared. Subsequent selection changes will not invoke anything until re‑registered.

3. **Invocation point**  
   The stored callback is typically invoked from within the component’s selection-change event handler (e.g., when the user picks a different filesystem entry). Make sure the callback body executes quickly if this runs on the UI thread.

4. **Fluency**  
   Returning `this` enables configuration chaining. Be mindful that the raw pointer is returned; you remain responsible for the component’s lifetime (smart pointers or parent ownership patterns are recommended).

---

> **See also:**  
> - `FilesystemComboComponent::setEnabled(bool)`  
> - `FilesystemComboComponent::setTooltip(const String&)`  
> - `FilesystemComboComponent::refresh()` (to reload the filesystem list)

# callback

# `InputFloatComponent::callback`

## Overview

The `callback` method registers a user-defined function to be invoked whenever this `InputFloatComponent` receives or updates its float value. By supplying a callable that accepts a single `float` parameter, you can react to input changes (e.g., updating the UI, clamping, logging, or propagating the value to another system). The method returns the component instance (`this`) to facilitate fluent (chainable) calls.

```cpp
InputFloatComponent* InputFloatComponent::callback(Function<void(float)>&& func);
```

---

## Parameters

| Name  | Type                           | Description                                                                 |
|-------|--------------------------------|-----------------------------------------------------------------------------|
| `func`| `Function<void(float)>&&`      | A movable function object that takes the updated float value as its argument. |

- **Function signature**: the callback must be callable as `void callbackName(float newValue)`.
- Commonly, `Function<void(float)>` can wrap lambdas, `std::bind`, or free/member functions.

---

## Returns

```cpp
InputFloatComponent*
```

A pointer to the same `InputFloatComponent` instance. This return value enables method chaining:

```cpp
component->setMin(0.0f)
         ->setMax(1.0f)
         ->callback(...);
```

---

## Exceptions / Errors

This method itself does **not** explicitly throw; however, be aware of the following situations:

| Scenario                                                      | Behavior                                                                                  |
|---------------------------------------------------------------|-------------------------------------------------------------------------------------------|
| Move-construction or move-assignment of `Function<void(float)>` throws | The exception propagates out of `callback`.                                                |
| Invoking the registered callback later on throws              | Those exceptions are **not** caught by `InputFloatComponent`; they propagate to the caller during invocation. |

---

## Examples

### Example 1: Logging value changes

```cpp
#include <iostream>

// Create the component
InputFloatComponent* inputComponent = new InputFloatComponent();

// Register a simple lambda to print every change
inputComponent->callback([](float newValue) {
    std::cout << "[InputFloatComponent] New value: " << newValue << std::endl;
});

// ...
// Later, when the component value updates internally,
// the lambda above will be called with the latest float.
```

### Example 2: Binding to a member function

```cpp
#include <functional>

struct SliderHandler
{
    void onSliderChanged(float value)
    {
        // React to the new value (e.g., adjust some engine parameter)
        adjustEngineParameter(value);
    }

    void adjustEngineParameter(float v)
    {
        // ...
    }
};

SliderHandler handler;
InputFloatComponent* slider = new InputFloatComponent();

// Use std::bind (or std::placeholders) to bind the member function
slider->callback(std::bind(&SliderHandler::onSliderChanged,
                          &handler,
                          std::placeholders::_1));
```

### Example 3: Fluent API chaining

```cpp
InputFloatComponent* volumeControl = new InputFloatComponent();

volumeControl
    ->setMin(0.0f)
    ->setMax(100.0f)
    ->setStep(1.0f)
    ->callback([](float volume) {
        // Update audio system volume
        AudioSystem::Get().SetMasterVolume(volume);
    });
```

---

## Notes

- **Move Semantics**: The provided `Function<void(float)>` is moved into the component’s internal storage member (`m_callback`), avoiding an extra copy.
- **Method Chaining**: Returning `this` enables a fluent interface—for example, configuring ranges, steps, and callbacks in one statement.
- **Clearing the Callback**: To reset or remove the callback, assign an empty function object:
  ```cpp
  slider->callback(Function<void(float)>());  // No-op on input changes
  ```
- **Lifetime Considerations**: Ensure that any bound objects or captured data in the callback outlive the `InputFloatComponent` and the moment of invocation to avoid dangling references.
- This class does **not** guard against exceptions thrown within the callback; if your callback logic may throw, consider wrapping it in a try/catch block inside the callable itself.

# callback

# `InputIntComponent::callback`

Register a callback to be invoked whenever the integer value of this input component changes. This method stores (moves) your provided callable into the component and returns a pointer to itself, enabling fluent method chaining.

---

## Overview

The `callback` method allows you to specify a function (or function‐like object) that will be called with the new integer value every time the input component’s value is updated (e.g., via user interaction or programmatic change). Internally, it moves the provided callable into the component’s `m_callback` member.

---

## Declaration

```cpp
InputIntComponent* InputIntComponent::callback(Function<void(int)>&& func);
```

---

## Parameters

| Name   | Type                        | Description                                                                                                       |
| :----- | :-------------------------- | :---------------------------------------------------------------------------------------------------------------- |
| `func` | `Function<void(int)>&&`     | A callable object that takes a single `int` argument. This function will be invoked with the updated value.      |

- **Type note**: `Function<void(int)>` is a generic function wrapper (similar to `std::function<void(int)>`) provided by the framework.  
- **Move semantics**: The callable is taken by rvalue reference and moved into the component. After the call, the original `func` object is in a valid but unspecified state.

---

## Return Value

```cpp
InputIntComponent*
```

Returns a raw pointer to `this` (`InputIntComponent*`) to allow fluent interface chaining of additional configuration calls.

---

## Exceptions / Error Handling

- **No explicit exceptions** are thrown by this method itself.
- However, assigning/moving the callable into `m_callback` may throw if the underlying `Function` implementation throws (e.g., due to allocation failure).  
  - **Strong exception guarantee**: If the move-assignment of `Function<void(int)>` throws, the original `m_callback` remains unmodified.

---

## Examples

### 1. Simple Lambda Callback

Register a lambda that prints the new value to the console:

```cpp
auto* input = new InputIntComponent();
input->callback([](int newValue) {
    std::cout << "Input changed to: " << newValue << std::endl;
});
```

### 2. Capturing Local State

Capture an external variable or object to update its state whenever the input changes:

```cpp
struct Settings { int volume; };
Settings appSettings{50};

auto* volumeSlider = new InputIntComponent();
volumeSlider->callback([&appSettings](int newValue) {
    appSettings.volume = newValue;
    std::cout << "Volume set to " << appSettings.volume << std::endl;
});
```

### 3. Chaining with Other Configurations

Since `callback` returns `this`, you can chain it with other setup calls:

```cpp
input
    ->label("Enter your age:")
    ->min(0)
    ->max(120)
    ->callback([](int age) {
        std::cout << "User age is now " << age << std::endl;
    });
```

---

## Notes

- **Overwrite behavior**: Calling `callback(...)` multiple times replaces the previous callback. Only the most recently set callable will be invoked on value changes.
- **Threading**: Invocation of the stored callback occurs on the UI/main thread when the component’s value changes. If you need to perform long‐running work, dispatch it to a worker thread to avoid UI stalls.
- **Lifetime**: Ensure that any captured references or pointers in your callback remain valid for the lifetime of the `InputIntComponent`. Dangling references will result in undefined behavior when the callback is invoked.
- **Performance**: Moving the callable into the component is efficient (no deep copies) but consider using `std::move` on heavy functors you no longer need elsewhere.

---

*End of documentation for `InputIntComponent::callback`.*

# callback

# `InputTextComponent::callback`

---

## Overview

The `callback` method registers a user-defined function (callback) that will be invoked with the current text value (as an `std::string`) whenever the `InputTextComponent` decides to fire its change/event notification. This setter returns the same `InputTextComponent*`, enabling fluent interface (method chaining) when configuring the component.

---

## Prototype

```cpp
InputTextComponent* InputTextComponent::callback(Function<void(std::string)>&& func);
```

---

## Parameters

| Name  | Type                                     | Description                                                                                 |
|-------|------------------------------------------|---------------------------------------------------------------------------------------------|
| func  | `Function<void(std::string)>&&`          | A callable object (e.g. lambda, function pointer, functor) that takes a single `std::string` argument. This function will be stored and invoked when the component’s text changes or when the component explicitly fires its callback event. |


---

## Returns

| Type                        | Description                                                                                       |
|-----------------------------|---------------------------------------------------------------------------------------------------|
| `InputTextComponent*`       | Pointer to the current instance (`this`). Allows chaining further configuration calls on the same instance. |


---

## Exceptions / Error Handling

- **No direct exceptions thrown by `callback()`.**  
- If the passed-in `func` is an empty callable, it replaces any previously set callback with a no-op.  
- Any exceptions thrown by the stored callback when later invoked will propagate to the caller of that invocation (caller responsibility to catch).

---

## Examples

### Example 1: Basic Lambda Callback

```cpp
#include <iostream>

// Assume `Function` behaves like std::function
InputTextComponent textInput;

textInput.callback([](std::string text) {
    std::cout << "User typed: " << text << std::endl;
});

// ... elsewhere in code, when textInput triggers its callback,
// the lambda above will print the input to stdout.
```

### Example 2: Storing and Reusing a Predefined Functor

```cpp
#include <string>
#include <iostream>

struct Logger {
    void operator()(std::string msg) const {
        std::cout << "[Logger] New input: " << msg << std::endl;
    }
};

InputTextComponent textInput;
Logger logFunctor;

// Move a named functor into the callback
textInput.callback(std::move(logFunctor));

// Chaining another hypothetical configuration method (e.g., placeholder text)
textInput
    ->callback(std::move(logFunctor))
    ->setPlaceholder("Enter your name...")
    ->setMaxLength(50);
```

### Example 3: Capturing External State

```cpp
#include <unordered_map>
#include <string>

std::unordered_map<int, std::string> userMap;
int currentUserId = 42;

InputTextComponent textInput;
textInput.callback([&](std::string newText) {
    // Update the map entry for the current user
    userMap[currentUserId] = std::move(newText);
});
```

---

## Notes

- **Ownership Transfer**:  
  The method takes its parameter by rvalue reference (`&&`) and uses `std::move` internally. This transfers ownership of the callable into `m_callback`, avoiding an extra copy.
  
- **Fluent Interface**:  
  Returning `this` allows multiple configuration calls to be chained in a single statement.
  
- **Callable Wrapper**:  
  `Function<void(std::string)>` is assumed to behave similarly to `std::function<void(std::string)>`. Ensure your `Function` implementation correctly supports move semantics and invocation.
  
- **Thread Safety**:  
  If you intend to invoke the callback from multiple threads, ensure that your `InputTextComponent` and the callback itself are thread-safe or otherwise synchronized.
  
- **Callback Invocation**:  
  The actual invocation of the stored callback (`m_callback(text)`) is performed elsewhere in the component’s logic (e.g., on text-change event, on focus loss, on Enter key press, etc.). Make sure to handle potential exception safety and reentrancy based on your application’s requirements.

---

*End of `InputTextComponent::callback` Documentation*

# callback

# `KeybindComponent::callback`

---

## Overview

The `callback` method of `KeybindComponent` allows you to register a user‐provided function (or functor) that will be invoked whenever a keybind event occurs on this component. This setter uses move‑semantics to efficiently store the callback internally and supports fluent chaining by returning a pointer to the component itself.

---

## Prototype

```cpp
KeybindComponent* KeybindComponent::callback(Function<void(keybinds::Keys)>&& func);
```

---

## Parameters

| Name  | Type                                       | Description                                                                                   |
|-------|--------------------------------------------|-----------------------------------------------------------------------------------------------|
| `func`| `Function<void(keybinds::Keys)>&&`         | A callable object (lambda, function pointer, `std::function`/`Function` wrapper, etc.) that takes a `keybinds::Keys` argument. It will be invoked when the component receives a keybind event. |

---

## Returns

| Type                  | Description                                                                                                    |
|-----------------------|----------------------------------------------------------------------------------------------------------------|
| `KeybindComponent*`   | A raw pointer to the same instance on which `callback` was called. This enables method chaining of component configuration calls. |

---

## Exceptions / Errors

This method itself does **not** explicitly throw exceptions. However, be aware that:

- Moving or allocating the callable (inside `Function<…>`) **may** throw (e.g., if the underlying implementation uses heap allocation and allocation fails).
- If you supply a null or empty callable, ensure you check for validity before invoking; otherwise, invoking an empty callback may lead to a runtime error (depending on your `Function` implementation).

---

## Examples

Below are two common usage patterns.  

### 1. Registering a simple lambda

```cpp
#include "KeybindComponent.h"
#include <iostream>

KeybindComponent* comp = new KeybindComponent();

comp->callback([](keybinds::Keys key) {
    std::cout << "Key pressed: " << static_cast<int>(key) << std::endl;
})
// Further chained configuration:
->setPosition(100, 50)
->setSize(200, 30);
```

### 2. Binding a member function

```cpp
#include "KeybindComponent.h"
#include <functional>  // std::bind
#include "MyInputHandler.h"

MyInputHandler handler;
KeybindComponent* comp = new KeybindComponent();

// Bind the member function `onKeyBind` of handler to the component
comp->callback(std::bind(&MyInputHandler::onKeyBind, &handler, std::placeholders::_1));
```

---

## Notes

- **Move Semantics**: The API requires an rvalue reference (`&&`) to the callable, so you can efficiently transfer ownership of large functors without an extra copy. To pass an lvalue (e.g., a named `std::function`), use `std::move`.
- **Chaining**: Returning `this` enables builder‑style chaining for concise initialization:
  ```cpp
  comp->callback(...)->setVisible(true)->setEnabled(true);
  ```
- **Callable Validity**: It’s the caller’s responsibility to ensure that any captured data (especially raw pointers or references) remains valid for the lifetime of the component.
- **Thread Safety**: Registering callbacks is **not** inherently thread‑safe. If you modify the callback from multiple threads, synchronize external to this class.
- **Underlying `Function` Type**: This document assumes `Function<void(keybinds::Keys)>` behaves similarly to `std::function<void(keybinds::Keys)>`, though it may be a custom alias or wrapper in your codebase.

---

*Document generated on [YYYY‑MM‑DD].*

# callback

# `RadioButtonComponent::callback`

```cpp
RadioButtonComponent* RadioButtonComponent::callback(Function<void(int)>&& func);
```

---

## Overview

The `callback()` method registers a user‑supplied function (callback) to be invoked whenever the radio‑button selection changes. This allows client code to respond to selection events by executing custom logic with the index (or ID) of the newly selected radio button.

Internally, this method takes ownership of the callback via move semantics and stores it in the component’s `m_callback` member. It returns a pointer to the same `RadioButtonComponent` instance to support method chaining (fluent interface).

---

## Parameters

| Name  | Type                           | Description                                                                 |
|-------|--------------------------------|-----------------------------------------------------------------------------|
| `func`| `Function<void(int)>&&`        | An rvalue reference to a function object (e.g., lambda, functor, `std::function`) that takes an `int` parameter. The integer argument represents the newly selected button’s index (or ID). |

---

## Returns

**Type:** `RadioButtonComponent*`

Returns a pointer to the current `RadioButtonComponent` instance (`this`), enabling chained configuration calls.

---

## Exceptions / Errors

- **No exceptions are thrown** by this method itself.
- If the provided `func` is an empty function object (e.g., default-constructed `Function<void(int)>`), no callback will be invoked at runtime when the selection changes.
- Passing an lvalue function object without using `std::move` will result in a compile‑time error, since the method expects an rvalue reference.

---

## Examples

### Example 1: Simple Lambda Callback

Register a lambda that prints the newly selected radio‑button index to the console.

```cpp
#include <iostream>
// Assume Function<T> is an alias/wrapper similar to std::function<T>.

auto radio = new RadioButtonComponent();
radio->callback([](int selectedIndex) {
    std::cout << "Radio button changed to index: " << selectedIndex << std::endl;
});
```

### Example 2: Capturing External State

Capture an external variable by reference to update application state.

```cpp
#include <vector>

std::vector<std::string> options = {"Red", "Green", "Blue"};
int currentColorIndex = 0;

// Create the radio button component and register the callback
RadioButtonComponent* radio = /* … create and configure … */;

radio->callback([&](int selectedIndex) {
    // Update the application’s currentColorIndex and print the selected option
    currentColorIndex = selectedIndex;
    std::cout << "Color changed to: " << options[currentColorIndex] << std::endl;
});
```

### Example 3: Method Chaining

Combine `callback()` with other configuration methods in a fluent chain.

```cpp
auto radio = new RadioButtonComponent();
radio
    ->setPosition(10, 20)
    ->setOptions({"One", "Two", "Three"})
    ->setDefaultIndex(1)
    ->callback([](int idx) {
        std::cout << "You picked option " << idx + 1 << std::endl;
    })
    ->setVisible(true);
```

---

## Notes

- **Move Semantics:**  
  The parameter is an rvalue reference (`Function<void(int)>&&`), so you must pass an rvalue (e.g., a temporary lambda or `std::move`‑ed function object).
- **Stored Callback:**  
  The passed-in function is stored internally in `m_callback`. Ensure that any captured references in your lambda remain valid for the lifetime of the `RadioButtonComponent`.
- **Threading Considerations:**  
  If your callback modifies shared data, synchronize appropriately (e.g., mutexes or dispatch to the main/UI thread) to avoid data races.
- **No-Op When Empty:**  
  If the callback is never set or is set to an empty `Function<void(int)>`, invoking the callback (internally) will simply do nothing.
- **Fluent Interface:**  
  Returning `this` allows you to chain multiple setup/configuration calls in a concise manner.

---

*End of `RadioButtonComponent::callback` documentation.*

# callback

```markdown
# `SliderComponent::callback`

Register a user‐defined callback to be invoked whenever the slider’s value changes. This method stores the provided callable (e.g., a lambda or function object) and returns a pointer to the same `SliderComponent`, enabling concise chaining of setter-style calls.

---

## Overview

The `callback` member function allows you to supply a custom handler that will be called each time the slider’s numeric value is updated. Internally, it moves the provided `Function<void(float)>` into the component’s `m_callback` member and returns `this` pointer to support fluent interface style.

---

## Syntax

```cpp
SliderComponent* SliderComponent::callback(Function<void(float)>&& func);
```

---

## Parameters

| Name  | Type                         | Description                                                                                       |
|-------|------------------------------|---------------------------------------------------------------------------------------------------|
| `func`| `Function<void(float)>&&`    | A callable object (e.g., lambda, functor, `std::bind` result) that accepts a single `float` argument. The argument represents the new slider value. |

---

## Return Value

| Type                  | Description                                                                                           |
|-----------------------|-------------------------------------------------------------------------------------------------------|
| `SliderComponent*`    | Returns a raw pointer to the current `SliderComponent` instance (`this`), allowing method chaining.  |

---

## Exceptions / Error Conditions

While `SliderComponent::callback` itself does not explicitly throw, the following conditions may occur depending on the environment and your callback:

| Condition                                   | Consequence                                                                                                                               |
|---------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| Underlying move/assignment allocation fails | May throw `std::bad_alloc` (or equivalent) if the `Function` wrapper implementation allocates memory and allocation fails.                |
| User callback is empty at invocation time   | If you later invoke `m_callback` without checking, you may encounter an exception like `std::bad_function_call` (or undefined behavior).   |
| User callback throws during invocation      | Any exception thrown by your callback will propagate out of the slider’s notification routine when you invoke it, not at registration.    |

---

## Examples

### Example 1: Basic Lambda Callback

```cpp
// Create a slider and register a simple lambda to print the new value.
SliderComponent* volumeSlider = new SliderComponent();
volumeSlider->callback([](float newValue) {
    std::cout << "Volume changed to: " << newValue << std::endl;
});
```

### Example 2: Chaining Multiple Setters

```cpp
// You can chain configuration calls thanks to the returned `this` pointer.
auto slider = std::make_unique<SliderComponent>();
slider->setRange(0.0f, 1.0f)
      ->setStep(0.01f)
      ->callback([](float v) { 
          // e.g. update GUI or application state
          updateMasterVolume(v);
      });
```

### Example 3: Binding to a Member Function

```cpp
class AudioEngine {
public:
    void onGainChanged(float gain) {
        // Apply gain to the audio pipeline...
    }
};

AudioEngine engine;
SliderComponent* gainSlider = new SliderComponent();
gainSlider->callback(std::bind(&AudioEngine::onGainChanged, &engine, std::placeholders::_1));
```

---

## Notes

- **Move Semantics**  
  The method accepts the callback as an rvalue reference (`&&`) and moves it into `m_callback`. This avoids unnecessary copies of potentially large or stateful functors.
  
- **Fluent Interface**  
  Returning `this` (raw pointer) allows you to chain multiple setter operations in a single expression.
  
- **Storage & Invocation**  
  The callback is stored internally and typically invoked in response to user interactions (e.g., drag or arrow-key adjustments). Ensure that the lifetime of any captured objects outlives the slider to avoid dangling references.
  
- **Thread Safety**  
  This setter is *not* thread-safe. If you modify callbacks or slider state from multiple threads, protect access via your synchronization primitives.
```


# callback

# `ToggleComponent::callback`

Registers a user-defined callback that will be invoked whenever the toggle’s boolean state changes (e.g., when the user clicks on or programmatically toggles the component). This method adopts move semantics to efficiently store the provided function and supports fluent method chaining.

---

## Synopsis

```cpp
ToggleComponent* ToggleComponent::callback(Function<void(bool)>&& func);
```

---

## Overview

The `callback` method assigns a handler that the `ToggleComponent` will call each time its on/off state changes. By supplying your own function (for example, a lambda, free function, or `std::bind`), you can react to toggle events (passing `true` for “on” and `false` for “off”). The function is stored internally (via move semantics) and can be invoked many times over the component’s lifetime.

---

## Parameters

| Name   | Type                          | Description                                                                                   |
|:-------|:------------------------------|:----------------------------------------------------------------------------------------------|
| `func` | `Function<void(bool)>&&`      | A callable object taking a single `bool` argument. <br> - The argument is the new toggle state: `true` = ON, `false` = OFF. <br> - Passed by rvalue reference; ownership of the callable is moved into the component.  |

---

## Returns

| Type                  | Description                                                        |
|:----------------------|:-------------------------------------------------------------------|
| `ToggleComponent*`    | Returns a raw pointer to the same `ToggleComponent` instance (`this`), enabling method chaining. |

---

## Exceptions / Errors

This function does not explicitly throw user-facing exceptions. However:

- **Allocation failures**: If the underlying `Function` wrapper or its allocator throws (e.g., `std::bad_alloc`), the exception propagates to the caller.
- **Empty callable**: If you pass an empty or null callable, no callback will be invoked when the state changes. It is the caller’s responsibility to ensure the function is valid.

---

## Examples

### 1. Using a Lambda

```cpp
#include "ToggleComponent.h"

// ...

auto* toggle = new ToggleComponent();
toggle->callback([](bool isOn) {
    if (isOn) {
        std::cout << "Toggle switched ON\n";
    } else {
        std::cout << "Toggle switched OFF\n";
    }
})
->setPosition(10, 20)
->setSize(100, 40);

// Add to your UI layout, etc.
```

### 2. Binding a Member Function

```cpp
#include "ToggleComponent.h"

class AudioManager {
public:
    void setMuted(bool mute) {
        isMuted = mute;
        std::cout << (mute ? "Audio muted\n" : "Audio unmuted\n");
    }

private:
    bool isMuted = false;
};

AudioManager audioMgr;
auto* muteToggle = new ToggleComponent();
muteToggle->callback(std::bind(&AudioManager::setMuted, &audioMgr, std::placeholders::_1));

// Later, toggling the component automatically calls AudioManager::setMuted(...)
```

### 3. Passing a `std::function`

```cpp
#include <functional>
#include "ToggleComponent.h"

std::function<void(bool)> logger = [](bool on) {
    std::cout << "Logger: Toggle is now " << (on ? "ON" : "OFF") << "\n";
};

auto* comp = new ToggleComponent();
comp->callback(std::move(logger));
```

---

## Notes

- **Move semantics**: The method signature uses an rvalue reference (`Function<void(bool)>&&`), so the callable is moved into the component. After calling `callback(...)`, the original `Function` object (if any) is left in a valid but unspecified state.
- **Fluent interface**: Returns `this`, allowing you to chain other configuration calls (e.g., `setPosition()`, `setSize()`, `setEnabled()`, etc.).
- **Threading**: The callback is invoked on the thread that processes UI events. If your callback modifies shared data, ensure proper synchronization.
- **Function alias**: `Function<void(bool)>` may be an alias for `std::function<void(bool)>` or a framework‑specific function wrapper—refer to your UI framework’s documentation for details.
- **Lifetime**: Ensure the `ToggleComponent` instance outlives any UI event loop invocations; otherwise, you risk dereferencing a dangling pointer when the toggle state changes.

---

*End of Documentation*

# canDelete

# `KeybindComponent::canDelete` Documentation

---

## Overview

The `canDelete` method is a simple query function that reports whether the current key bind is allowed to be removed (deleted). It does not modify any internal state and runs in constant time. This function is typically used by UI logic or command handlers to decide if the “Delete” action should be enabled for a given key bind.

```cpp
bool KeybindComponent::canDelete() const
{
    return m_canDelete;
}
```

---

## Parameters

This member function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `bool`      | `true` if this key bind is allowed to be deleted; `false` otherwise. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It simply returns the value of an internal flag (`m_canDelete`).

| Exception Type | Condition                         |
|----------------|-----------------------------------|
| None           | —                                 |

---

## Usage Examples

### Example 1: Enabling/Disabling a “Delete” Button in a GUI

```cpp
// Assume uiButtonDelete is a UI button for deleting keybinds
KeybindComponent saveKeybind("Save File", KEY_S, /*canDelete=*/true);

if (saveKeybind.canDelete()) {
    uiButtonDelete->setEnabled(true);
} else {
    uiButtonDelete->setEnabled(false);
}
```

### Example 2: Guarding Command Execution

```cpp
void FileMenu::onDeleteKeybindRequested(KeybindComponent& keybind)
{
    if (!keybind.canDelete()) {
        std::cerr << "Error: This key bind cannot be deleted.\n";
        return;
    }
    
    // Proceed to remove it from the system
    keybindManager.removeKeybind(keybind.getId());
    std::cout << "Key bind deleted successfully.\n";
}
```

---

## Notes

- **Const-correctness**: The method is marked `const` and does not modify the internal state of `KeybindComponent`.
- **Performance**: This operation is **O(1)** and consists of a single boolean field lookup.
- **Thread Safety**: If multiple threads may call `canDelete()` concurrently, ensure appropriate synchronization on the `KeybindComponent` instance when its state (`m_canDelete`) is modified elsewhere.
- **Implementation Detail**: Internally, `m_canDelete` is a private member variable set during construction or via a setter method (if provided). There are no side effects or additional logic in `canDelete()`.

---

*End of `canDelete` documentation.*

# deleteCallback

# `LabelSettingsComponent::deleteCallback`

---

## Overview

The `deleteCallback` method allows you to register a user-provided callback that will be invoked when the label deletion event is triggered (for example, when the user presses a “Delete” button in the UI). Internally, it stores the callback in the member variable `m_deleteCallback`. By returning `this`, it also enables a fluent interface for chaining multiple configuration calls on the same `LabelSettingsComponent` instance.

---

## Signature

```cpp
LabelSettingsComponent* deleteCallback(Function<void()> &&func);
```

---

## Parameters

| Name   | Type                    | Description                                                                                 |
| ------ | ----------------------- | ------------------------------------------------------------------------------------------- |
| `func` | `Function<void()> &&`   | An rvalue reference to a callable object (lambda, function pointer, `std::function`, etc.) that takes no arguments and returns nothing. This callback is called when the label deletion is triggered. |

---

## Returns

**Type:** `LabelSettingsComponent*`  
**Description:** Returns the pointer to the same `LabelSettingsComponent` instance. This permits chaining of multiple configuration calls in a fluent style.

---

## Exceptions / Errors

- No exceptions are thrown directly by this function.
- If the move-assignment operator of the callable object (`func`) throws (for instance, due to a failed memory allocation), the exception will propagate out of this method.
- Passing an invalid or empty callable will result in `m_deleteCallback` becoming an empty/cleared function; invoking it later will have no effect.

---

## Examples

### 1. Registering a simple lambda callback

```cpp
#include "LabelSettingsComponent.h"

// Create your component.
LabelSettingsComponent* settings = new LabelSettingsComponent();

// Set up a delete callback with a lambda.
settings->deleteCallback([] {
    // Code to execute when the label is deleted.
    std::cout << "Label deletion requested!" << std::endl;
});
```

### 2. Chaining multiple configuration calls

```cpp
#include "LabelSettingsComponent.h"

auto* settings = new LabelSettingsComponent();

// Configure the delete callback and another hypothetical setting in a single chain.
settings->deleteCallback([] {
               std::cout << "Deleting label..." << std::endl;
           })
        ->setTitle("My Label Settings")
        ->setVisible(true);
```

### 3. Using a named `std::function` and `std::move`

```cpp
#include <functional>
#include "LabelSettingsComponent.h"

std::function<void()> onDelete = [] {
    // Perform cleanup or UI updates before deletion.
    performCleanup();
};

LabelSettingsComponent* settings = new LabelSettingsComponent();

// Move the existing std::function into the component.
settings->deleteCallback(std::move(onDelete));
```

---

## Notes

- **Fluent Interface**: By returning `this`, you can chain calls to other configuration methods on the same `LabelSettingsComponent` instance.
- **Ownership**: The component takes ownership of the callback by moving it into `m_deleteCallback`. After this call, your original `func` (if it was a named object) is left in a valid but unspecified (moved-from) state.
- **Thread Safety**: This method is **not** thread-safe. It should be called from the UI/main thread or under appropriate synchronization if used across threads.
- **Empty Callbacks**: If you pass an empty callable (e.g., default-constructed `Function<void()>`), the internal `m_deleteCallback` will be empty. Invoking an empty callback later will simply do nothing.
- **Memory/Exception Safety**: Moving a callable may allocate memory (e.g., small-object-to-heap promotion). Any exceptions thrown by the move-assignment of `func` will propagate out, leaving the original `m_deleteCallback` unmodified.

---

*End of documentation for `deleteCallback`.*

# disableSaving

```markdown
# `Component::disableSaving`

## Overview
The `disableSaving` method is a member of the `Component` class. It marks the component so that it will be **excluded** from any persistence or serialization process. Internally, it sets a flag (`m_noSave`) to `true`. By returning `this`, it also enables a fluent/chaining style of API calls.

---

## Syntax
```cpp
Component* Component::disableSaving();
```

---

## Parameters
This method does not accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns
| Return Type    | Description                                                                 |
|:--------------:|:----------------------------------------------------------------------------|
| `Component*`   | A pointer to the same `Component` instance (`this`), allowing method chaining. |

---

## Exceptions / Errors
This function is guaranteed **not** to throw any exceptions. There are no error conditions or return-value checks in its implementation.

---

## Examples

### Example 1: Basic Usage
```cpp
#include "Component.h"
#include "Button.h"

int main() {
    // Create a Button component
    Component* submitBtn = new Button("Submit");

    // Disable saving for this component
    submitBtn->disableSaving();

    // Later, when serializing the UI, this button will be skipped.
    uiManager.saveHierarchy(rootComponent);

    delete submitBtn;
    return 0;
}
```

### Example 2: Method Chaining in Builder-Style Code
```cpp
#include "Component.h"
#include "Panel.h"
#include "Label.h"
#include "Button.h"

int main() {
    // Build a panel with children in a single fluid statement
    Component* toolbar =
        new Panel("Toolbar");

    toolbar
      ->addChild(new Label("Status: Ready"))
      ->addChild(new Button("Refresh")
                    ->disableSaving()   // Prevent the button from being serialized
                    ->setVisible(false))
      ->addChild(new Button("Exit"));

    // Only the Label and "Exit" Button will be persisted
    uiManager.saveHierarchy(toolbar);

    // Cleanup omitted for brevity
    return 0;
}
```

---

## Notes
- **Internal flag**: This call sets the private member `m_noSave` to `true`.
- **Idempotency**: Calling `disableSaving()` multiple times has no further effect beyond the first call.
- **Fluent interface**: By returning `this`, it can be chained with other configuration methods (e.g., `setVisible()`, `setEnabled()`, etc.).
- **Serialization behavior**: Any serialization or persistence mechanism in your codebase must explicitly check `m_noSave` (or an accessor like `isSaveDisabled()`) and skip components with this flag set.
- **Thread safety**: Not thread-safe by itself. Ensure modifications to the same component instance are properly synchronized if accessed from multiple threads.
```

# editCallback

# `LabelSettingsComponent::editCallback`

```cpp
LabelSettingsComponent* LabelSettingsComponent::editCallback(Function<void()>&& func);
```

---

## Overview

Registers a user-provided callback that will be invoked whenever an edit action is triggered on this `LabelSettingsComponent`. Internally, the callback is stored in the member variable `m_editCallback` using move semantics. The method returns a pointer to the component itself to support a fluent (chainable) interface.

---

## Parameters

| Name | Type                         | Description                                                                                                                        |
|:-----|:-----------------------------|:-----------------------------------------------------------------------------------------------------------------------------------|
| func | `Function<void()>&&`         | A callable object (e.g. lambda, functor, `std::function`) that will be invoked when the component’s edit event occurs. Passing a default‐constructed (empty) `Function<void()>` will clear any previously set callback. |

---

## Returns

`LabelSettingsComponent*`  
: A raw pointer to this `LabelSettingsComponent`, enabling method chaining.

---

## Exceptions / Errors

- **This method itself does not throw.**  
- **Callback invocation:** If the user-provided `func` throws when it is later called, that exception will propagate up to the code that fires `m_editCallback()`.  

---

## Examples

### Example 1: Simple lambda callback

```cpp
auto* settings = new LabelSettingsComponent();

// Print a message whenever the edit event occurs
settings->editCallback([]()
{
    DBG("LabelSettingsComponent edit requested");
});
```

### Example 2: Capturing external state

```cpp
std::string currentText = "Initial text";

auto* settings = std::make_unique<LabelSettingsComponent>();
settings->editCallback([&currentText]()
{
    // Update external variable when an edit starts
    currentText = "User is editing now";
    DBG("currentText changed to: " << currentText);
});
```

### Example 3: Fluent chaining with other (hypothetical) setters

```cpp
// Suppose LabelSettingsComponent also supports setFontSize() and setVisible()
settings
    ->setFontSize(14)
    ->editCallback([](){ DBG("Edit callback executed."); })
    ->setVisible(true);
```

---

## Notes

- **Move semantics:**  
  The callback is accepted as an rvalue reference (`Function<void()>&&`) and moved into `m_editCallback`, avoiding unnecessary copies of potentially large functors.

- **Clearing an existing callback:**  
  Passing in a default‐constructed `Function<void()>` (i.e. an empty function object) will erase any previously stored callback.

- **Threading considerations:**  
  This callback is typically invoked on the host application's message (UI) thread. If your callback performs heavy work, delegate that work to a background thread to keep the UI responsive.

- **Object lifetime:**  
  When capturing pointers or references inside your callback, ensure those objects stay alive for as long as the callback might be invoked to prevent dangling‐reference bugs.

---

*End of documentation for `LabelSettingsComponent::editCallback`.*

# exportCallback

# `LabelSettingsComponent::exportCallback`

```cpp
LabelSettingsComponent* LabelSettingsComponent::exportCallback(Function<void()>&& func);
```

---

## Overview

`exportCallback` allows you to register a user‑provided callback that will be invoked when the `LabelSettingsComponent` performs its export operation. By supplying a `Function<void()>` (e.g., a lambda, free function, or bound member function), you can plug in custom behavior—such as writing to disk, notifying other subsystems, or logging—whenever an export is triggered.

---

## Parameters

| Name   | Type                    | Description                                                                                                                                           |
|--------|-------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| `func` | `Function<void()>&&`    | A callable object taking no arguments and returning nothing. This callback will be stored internally and invoked when the export event occurs. Pass it as an rvalue (e.g., a lambda or `std::move`d `Function`). |

---

## Returns

**Type:** `LabelSettingsComponent*`  
**Description:** Returns a pointer to the same `LabelSettingsComponent` instance. This enables method chaining when configuring multiple aspects of the component.

---

## Exceptions / Error Handling

- **Strong exception safety:** If the move assignment of `Function<void()>` throws, the previous callback remains intact (no change is made).  
- **No exceptions thrown by `exportCallback` itself** under normal circumstances—assuming your `Function` type’s move assignment is noexcept.  
- **Callback invocation may throw:** When the stored callback is later invoked, it may throw exceptions. If you need to guard against that, wrap your callback body in a `try/catch` block.

---

## Examples

### Example 1: Simple Lambda Callback

```cpp
#include "LabelSettingsComponent.h"
#include <iostream>

int main()
{
    auto* settings = new LabelSettingsComponent();

    // Register a callback that prints to the console when exporting
    settings->exportCallback([]() {
        std::cout << "[Export] Saving label settings to file...\n";
    });

    // Trigger export (hypothetical API call)
    settings->performExport();

    delete settings;
    return 0;
}
```

### Example 2: Chained Configuration with Export Callback

```cpp
#include "LabelSettingsComponent.h"

void saveLabelsToDisk();
void logExportEvent(const std::string& msg);

int main()
{
    LabelSettingsComponent* settings = new LabelSettingsComponent();

    settings
        ->setExportPath("/tmp/labels.json")
        ->enableCompression(true)
        ->exportCallback([]() {
            // Custom export logic
            saveLabelsToDisk();
            logExportEvent("Labels exported successfully!");
        });

    // Later on...
    settings->performExport();

    delete settings;
    return 0;
}
```

### Example 3: Using a Named Function or Member Function

```cpp
#include "LabelSettingsComponent.h"

void onLabelsExported()
{
    // e.g., notify a server or update UI state
    notifyServerOfExport();
}

int main()
{
    LabelSettingsComponent* settings = new LabelSettingsComponent();

    // Wrap a free function
    settings->exportCallback(Function<void()>(onLabelsExported));

    // Or bind a member function
    MyExportHandler handler;
    settings->exportCallback(Function<void()>(std::bind(&MyExportHandler::handleExport, &handler)));

    settings->performExport();
    delete settings;
    return 0;
}
```

---

## Notes

- **Move Semantics:**  
  The callback is accepted as an rvalue reference (`Function<void()>&&`) and moved into the member variable `m_exportCallback`. This avoids extra copies of potentially large or stateful callables.
  
- **Empty Callback Behavior:**  
  If no callback is set (default construction), `m_exportCallback` remains empty. Always verify before invoking:
  ```cpp
  if (m_exportCallback)
      m_exportCallback();
  ```

- **Callback Lifetime:**  
  Any resources (pointers, references, objects) captured by your lambda or bound function must outlive the moment `m_exportCallback()` is called to avoid dangling references.

- **Threading Considerations:**  
  The callback will run on whichever thread calls `performExport()` (typically the UI thread in GUI applications). For heavy‐weight exports, consider offloading work to a worker thread within your callback.

- **Exception Safety:**  
  While `exportCallback` itself is exception‑safe, the callback invoked later may throw. Surround critical export logic with `try/catch` if you need to ensure stability:

  ```cpp
  settings->exportCallback([]() {
      try {
          // export logic
      } catch (const std::exception& e) {
          reportError(e.what());
      }
  });
  ```

---

*End of documentation for `LabelSettingsComponent::exportCallback`*

# find

```markdown
# `Component::find`

```cpp
// Component.h
class Component {
public:
    /**
     * Searches through all tabs in the Engine and returns a pointer to the component
     * whose unique ID matches the provided uid.
     *
     * @param uid  The unique identifier of the component to find.
     * @return     A raw pointer to the matching Component, or nullptr if not found.
     */
    static Component* find(size_t uid);
    // ...
};
```

## Overview
The `Component::find` function traverses every tab in the global `Engine` instance, inspects all components registered in those tabs, and returns the first component whose unique identifier matches the given `uid`. If no matching component is found, it returns `nullptr`.

---

## Function Prototype

```cpp
static Component* Component::find(size_t uid);
```

---

## Parameters

| Name | Type      | Description                                                |
|:----:|:---------:|:-----------------------------------------------------------|
| uid  | `size_t`  | The unique identifier (UID) of the component to locate.    |

---

## Return Value

| Return Type     | Description                                                                                                                                       |
|:---------------:|:--------------------------------------------------------------------------------------------------------------------------------------------------|
| `Component*`    | A raw pointer to the first component whose UID equals `uid`. If no such component is found, returns `nullptr`. Ownership remains with the engine. |

---

## Exceptions / Errors

- **No direct exceptions thrown** by `Component::find` itself.
- Underlying calls such as `Engine::get()`, `getTabs()` or `getComponents()` may throw if they encounter allocation failures or out‑of‑range errors.
- Always check for a `nullptr` return to avoid dereferencing an invalid pointer.

---

## Complexity

| Metric               | Cost                                      |
|:---------------------|:------------------------------------------|
| **Time Complexity**  | O(T × C) where T = number of tabs, C = average components per tab |
| **Space Complexity** | O(1) (auxiliary)                         |

---

## Thread Safety

This method is **not** thread-safe. If your application accesses or modifies tabs/components from multiple threads, you must ensure proper synchronization (e.g., mutexes or locks) around calls to `Component::find` and any container‑mutating operations within the `Engine`.

---

## Usage Examples

### Example 1: Basic Lookup and Null Check

```cpp
#include "Engine.h"
#include "Component.h"
#include <iostream>

void printComponentInfo(size_t uid) {
    Component* comp = Component::find(uid);
    if (comp) {
        std::cout << "Component found: UID = " << comp->getUID()
                  << ", Name = " << comp->getName() << "\n";
    } else {
        std::cout << "No component with UID " << uid << " exists.\n";
    }
}

// Somewhere in your code:
printComponentInfo(42);
```

### Example 2: Casting to a Derived Type

```cpp
#include "Engine.h"
#include "Component.h"
#include "Button.h"     // Derived from Component
#include <iostream>

void clickIfButton(size_t uid) {
    Component* baseComp = Component::find(uid);
    if (!baseComp) {
        std::cerr << "Component not found (UID=" << uid << ")\n";
        return;
    }

    // Safely downcast to Button
    if (auto* btn = dynamic_cast<Button*>(baseComp)) {
        btn->simulateClick();
    } else {
        std::cerr << "Component with UID=" << uid
                  << " is not a Button (actual type: " << baseComp->getTypeName() << ")\n";
    }
}

// Example call:
clickIfButton(1001);
```

---

## Notes & Considerations

- **Unique IDs**  
  Ensure that each component in your application is assigned a truly unique UID. If duplicate UIDs exist, `find` will return the first match encountered in tab order.

- **Ownership & Lifetime**  
  The pointer returned by `find` is owned by the internal container (typically a `std::unique_ptr<Component>`). Do **not** delete or otherwise manage its lifetime manually.

- **Performance**  
  For large numbers of tabs/components, consider maintaining an auxiliary lookup table (e.g., `std::unordered_map<size_t, Component*>`) for O(1) average‑time retrieval.

- **Engine State**  
  Since this routine inspects the global `Engine`, make sure the engine has been properly initialized and populated with tabs/components before invoking `find`.

- **Error Handling**  
  Always guard against a `nullptr` return. Attempting to dereference a null pointer will lead to undefined behavior.

---

*Document generated by [YourName], Expert Software Engineer – comprehensive, clear, and ready for integration into your codebase’s reference manual.*
```

# getChoice

```markdown
# `RadioButtonComponent::getChoice`

Retrieves the currently selected option (choice value) of a `RadioButtonComponent`.

---

## Overview

`getChoice` is a constant member function of the `RadioButtonComponent` class. It returns the internally stored integer value that represents which radio button option is currently selected. This method provides a safe, read‑only way to query the component’s state without modifying it.

---

## Declaration

```cpp
// Returns the currently selected radio button index/value.
int getChoice() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | –           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `int`       | The current choice value (index or ID) of the selected radio button. This value corresponds to the internally stored member `m_value`. |

---

## Exceptions / Error Handling

`getChoice` does **not** throw any exceptions and does not perform any I/O or dynamic allocation. It is guaranteed to complete in constant time and is marked `noexcept` by virtue of its trivial implementation and `const` qualifier.

---

## Examples

### Example 1: Basic Usage in a UI Event Handler

```cpp
#include "RadioButtonComponent.h"

// Suppose you have a radio button group for selecting a color theme.
RadioButtonComponent themeSelector;
// ... (setup themeSelector with options and user interaction) ...

void onApplyButtonPressed()
{
    int selectedTheme = themeSelector.getChoice();
    switch (selectedTheme)
    {
        case 0:
            applyDarkTheme();
            break;
        case 1:
            applyLightTheme();
            break;
        case 2:
            applyBlueTheme();
            break;
        default:
            applyDefaultTheme();
            break;
    }
}
```

### Example 2: Polling the Current Selection

```cpp
#include "RadioButtonComponent.h"
#include <iostream>

int main()
{
    RadioButtonComponent rb;
    rb.addOption("Option A", 0);
    rb.addOption("Option B", 1);
    rb.addOption("Option C", 2);

    // Simulate user selecting the second option
    rb.setValue(1);

    // Periodically check which option is selected
    for (int i = 0; i < 3; ++i)
    {
        std::cout << "Currently selected option value: "
                  << rb.getChoice()
                  << std::endl;
        // Sleep or wait in a real application...
    }

    return 0;
}
```

---

## Notes

- **Const‑correctness**: The method is marked `const`, meaning it does not modify any member variables and can be called on const instances of `RadioButtonComponent`.
- **Performance**: This is an O(1) operation — simply returns the value of the private member variable `m_value`.
- **Thread Safety**: If multiple threads may read/write `m_value`, external synchronization is required; `getChoice` itself does not provide locking.
- **Inline Implementation**: Because the method is typically defined inline, it incurs virtually no call overhead in optimized builds.
- **Default Value**: Ensure that `m_value` is initialized (e.g., in the constructor) to a valid default choice to avoid undefined behavior when reading an uninitialized value.

---

*End of documentation for `RadioButtonComponent::getChoice`.*
```

# getDefaultKey

# `getDefaultKey`

Retrieves the default key binding associated with this `KeybindComponent`. This accessor provides a way to query the built‑in fallback key (e.g., before or if a user customizes the binding).

---

## Overview

`KeybindComponent::getDefaultKey` is a trivial, `const` member function that returns the internally stored default key for this component. It is commonly used when you need to:

- Display or log the original/fallback key binding.
- Fall back to a known/default key if no user override is present.
- Compare the current binding to the default to detect changes.

```cpp
keybinds::Keys KeybindComponent::getDefaultKey() const
{
    return m_defaultKey;
}
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This function does not accept any parameters. |

---

## Returns

| Type               | Description                                                                 |
|--------------------|-----------------------------------------------------------------------------|
| `keybinds::Keys`   | The default/fallback key associated with this `KeybindComponent`.           |

- **`keybinds::Keys`** is typically an `enum` (or enum class) representing all possible input keys (e.g., `KeyA`, `KeyB`, `Space`, `Enter`, etc.).

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It is a simple, `noexcept`‑equivalent accessor (assuming `keybinds::Keys` copy is trivial).

---

## Usage Examples

Below are two practical scenarios showing how to use `getDefaultKey()` in your application or game.

### Example 1: Displaying the default key in a settings menu

```cpp
#include "KeybindComponent.h"   // Your component header
#include "KeybindsEnums.h"      // Defines keybinds::Keys and toString(…)

void showDefaultKeyLabel(const KeybindComponent& component)
{
    keybinds::Keys defaultKey = component.getDefaultKey();
    std::string keyName = keybinds::toString(defaultKey);

    std::cout << "Default action key: " << keyName << std::endl;
}
```

**Explanation:**  
Retrieves the default key and converts it to a human‑readable string for display in the UI or console.

---

### Example 2: Comparing current vs. default binding

```cpp
#include "KeybindComponent.h"

void resetIfDefaultChanged(KeybindComponent& component)
{
    // Suppose component.getCurrentKey() returns the user‑assigned key
    if (component.getCurrentKey() != component.getDefaultKey())
    {
        // Reset to default if the binding has diverged
        component.setCurrentKey(component.getDefaultKey());
        std::cout << "Key binding was reset to default." << std::endl;
    }
}
```

**Explanation:**  
Checks if the user has changed the key binding; if so, resets it back to the default.

---

## Notes

- **Inline Implementation:** The function is typically defined inline in the class header for minimal overhead.
- **Immutability:** Marked `const` to guarantee it does not modify the object state.
- **Thread Safety:** As long as no other thread mutates `m_defaultKey`, calling `getDefaultKey()` is thread‑safe.
- **Default vs. Current:** Differentiate between `getDefaultKey()` (fallback/original) and methods like `getCurrentKey()` which return a possibly user‑customized binding.
- **Extension Point:** You may augment this accessor with additional logging or validation (e.g., ensure `m_defaultKey` is within a valid range), but such checks are typically unnecessary for simple enums.

---

*End of `getDefaultKey` documentation.*

# getDescription

# `Component::getDescription() const`

Retrieves the read‑only description of a `Component` instance.

```cpp
// Declaration/Definition (inline)
std::string const& Component::getDescription() const {
    return m_description;
}
```

---

## Overview

The `getDescription` method provides access to the internal description string of a `Component` object.  
It returns a constant reference, preventing callers from modifying the underlying string while avoiding an unnecessary copy.

---

## Parameters

This method takes **no parameters**.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Type                 | Description                                                                         |
| -------------------- | ----------------------------------------------------------------------------------- |
| `std::string const&` | A constant reference to the component’s description. Lifetime is tied to `this` object. |

---

## Exceptions / Errors

This function is noexcept in practice, as it does not perform any dynamic operations or throw exceptions itself. However, be mindful that:

- If `m_description` is in an invalid state (e.g., moved-from object), reading from it may lead to undefined behavior.
- The returned reference becomes **dangling** if the `Component` instance is destroyed or moved.

---

## Examples

### Example 1: Printing the Description

```cpp
#include <iostream>
#include "Component.hpp"

int main() {
    Component comp("Physics engine for 3D simulation");
    std::cout << "Component description: "
              << comp.getDescription()
              << std::endl;
    return 0;
}
```

**Output:**
```
Component description: Physics engine for 3D simulation
```

---

### Example 2: Using Description in a Conditional

```cpp
#include <iostream>
#include "Component.hpp"

void logIfDeprecated(const Component& comp) {
    if (comp.getDescription().find("deprecated") != std::string::npos) {
        std::cerr << "[Warning] Component is deprecated: "
                  << comp.getDescription()
                  << std::endl;
    } else {
        std::cout << "[Info] Component is active: "
                  << comp.getDescription()
                  << std::endl;
    }
}

int main() {
    Component oldComp("deprecated: legacy rendering module");
    Component newComp("high-performance rendering module");

    logIfDeprecated(oldComp);  // Triggers warning
    logIfDeprecated(newComp);  // Logs info

    return 0;
}
```

---

## Notes

- **Performance**: Returns a const reference to avoid copying the string.  
- **Immutability**: The caller cannot modify the internal `m_description` via this reference.  
- **Object Lifetime**: Ensure the `Component` instance outlives any use of the returned reference.  
- **Thread Safety**: Concurrent reads through `getDescription()` are safe, but if another thread mutates the same `Component`’s description (via a non-const setter), data races may occur.  
- **Inline Definition**: As an inline one-liner, this method incurs minimal overhead and is a strong candidate for inlining by most compilers.

---

*End of Documentation*

# getFlags

# `Component::getFlags`

Retrieves the bitmask of flags currently set on a `Component` instance. These flags typically encode the component’s state, behavior modifiers, visibility, or other configuration bits.

---

## Overview

```cpp
ComponentFlags Component::getFlags() const;
```

- **Purpose**: Provides read-only access to the internal `m_flags` member of a `Component`, returning the full set of flags that describe the component’s current configuration or state.
- **Use Case**: Any time you need to inspect one or more flag bits (e.g., to test if a component is active, visible, or has special rendering behavior).

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | This is a parameter-less accessor. |

---

## Returns

| Type             | Description                                                                                     |
|:----------------:|:-----------------------------------------------------------------------------------------------:|
| `ComponentFlags` | A copy of the component’s internal flags bitmask. Each bit (or group of bits) represents a flag. |

---

## Exceptions / Errors

This function does **not** throw exceptions and has no error conditions. It is a simple, non-throwing accessor.

---

## Examples

### Example 1: Checking if a Component Is Active

```cpp
#include "Component.h"

// Suppose ComponentFlags is an enum class or bitmask type:
// enum class ComponentFlags : uint32_t { None = 0, Active = 1 << 0, Visible = 1 << 1, ... };

void checkComponentActive(const Component& comp) {
    ComponentFlags flags = comp.getFlags();
    if ((flags & ComponentFlags::Active) != ComponentFlags::None) {
        std::cout << "Component is active.\n";
    } else {
        std::cout << "Component is inactive.\n";
    }
}
```

### Example 2: Forwarding Flags to a Renderer

```cpp
#include "Renderer.h"
#include "Component.h"

void renderComponent(const Component& comp, Renderer& renderer) {
    // Fetch the component’s flags and pass them to the renderer for special handling
    ComponentFlags flags = comp.getFlags();
    renderer.draw(comp.getMesh(), flags);
}
```

---

## Notes

- **Inline & `const`**:  
  This method is marked `const` and (in many codebases) defined `inline` to ensure minimal overhead when retrieving flags.
- **Return-by-value**:  
  Returning a small bitmask by value is efficient (typically a single integer register). No deep copy of heavy data structures occurs.
- **Thread safety**:  
  As a read-only accessor, `getFlags()` is thread-safe provided no other thread is mutating the same `Component`’s flags concurrently.
- **Zero-overhead abstraction**:  
  If `ComponentFlags` is an `enum class` or POD bitmask, modern compilers will optimize this call to a single load instruction.
- **Flag definitions**:  
  Refer to the `ComponentFlags` enum/bitmask declaration (usually in `Component.h` or a related header) for the list of available flags and their bit meanings.

# getFormat

```markdown
# FloatToggleComponent::getFormat

```cpp
// Declaration
std::string const& FloatToggleComponent::getFormat() const;

// Definition
std::string const& FloatToggleComponent::getFormat() const
{
    return m_format;
}
```

## Overview
`getFormat` is a read‑only accessor that returns the internal format string used by a `FloatToggleComponent` to display or toggle floating‑point values. By returning a constant reference, this method avoids an extra string copy while ensuring the caller cannot modify the internal `m_format` directly.

---

## Parameters
This method takes no parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This function does not accept any arguments. |

---

## Returns
| Type                  | Description                                                                          |
|:---------------------:|:-------------------------------------------------------------------------------------|
| `const std::string&`  | A constant reference to the component’s internal format string (`m_format`).         |

---

## Exceptions / Errors
`getFormat` is `noexcept` in practice, as it simply returns a reference to an existing `std::string`. It does not allocate memory or perform operations that can throw standard exceptions.

---

## Examples

### Example 1: Retrieve and print the current format
```cpp
#include <iostream>
#include "FloatToggleComponent.hpp"

int main()
{
    FloatToggleComponent ftc;
    // Assume ftc has been configured elsewhere, e.g. ftc.setFormat("%.2f");
    
    std::cout << "Current float format: "
              << ftc.getFormat()
              << std::endl;
    return 0;
}
```

### Example 2: Use the format string to produce a formatted value
```cpp
#include <cstdio>
#include <string>
#include "FloatToggleComponent.hpp"

int main()
{
    FloatToggleComponent ftc;
    ftc.setFormat("%.3f");  // Hypothetical setter
    
    double value = 3.14159;
    char buffer[64];
    
    // Use the format string from the component
    std::snprintf(buffer, sizeof(buffer), ftc.getFormat().c_str(), value);
    std::string formattedValue(buffer);
    
    std::cout << "Formatted value: " << formattedValue << std::endl;
    return 0;
}
```

### Example 3: Conditional logic based on format
```cpp
#include <iostream>
#include "FloatToggleComponent.hpp"

void adjustPrecision(const FloatToggleComponent& ftc)
{
    if (ftc.getFormat() == "%.2f") {
        std::cout << "Using two decimal places." << std::endl;
    } else if (ftc.getFormat() == "%.0f") {
        std::cout << "Using integer display." << std::endl;
    } else {
        std::cout << "Custom format: " << ftc.getFormat() << std::endl;
    }
}
```

---

## Notes
- **Lifetime**: The returned reference remains valid as long as the underlying `FloatToggleComponent` instance (and its `m_format` member) is alive and unmodified.  
- **Const-Correctness**: Being a `const` method, it can be invoked on both const and non-const instances of `FloatToggleComponent`.  
- **Performance**: Returning a `const` reference avoids unnecessary string copies. If the caller needs a modifiable copy, they should explicitly copy the result:  
  ```cpp
  std::string copyOfFormat = ftc.getFormat();
  ```
- **Thread Safety**: If multiple threads access the same `FloatToggleComponent`, external synchronization may be required to prevent data races on `m_format`.  
- **Related Methods**: Typically paired with a setter such as `setFormat(const std::string&)` (not shown) that controls how floats are rendered.

---
```

# getFormat

# `InputFloatComponent::getFormat()`

```cpp
std::string const& getFormat() const;
```

---

## Overview

Retrieves the current format string used by an `InputFloatComponent` to parse and/or display floating‑point values. This method provides read‑only access to the internal format specifier (for example, `"%f"`, `"%.2f"`, `"%e"`) without making a copy of the underlying string.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description                     |
|:----:|:----:|:--------------------------------|
| –    | –    | Function has no input parameters |

---

## Returns

| Type                   | Description                                                                                                      |
|------------------------|------------------------------------------------------------------------------------------------------------------|
| `const std::string&`   | A const reference to the internal format string (`m_format`). Valid for the lifetime of the `InputFloatComponent`. |

---

## Exceptions / Errors

This method is **noexcept** in practice (it does not allocate or perform operations that throw). There are no error conditions or exceptions thrown by this getter.

---

## Examples

### Example 1: Simple retrieval and output

```cpp
#include <iostream>
#include "InputFloatComponent.h"

int main() {
    InputFloatComponent comp;
    comp.setFormat("%.3f");  // Set user-defined format for 3 decimal places

    // Retrieve and print the format specifier
    std::cout << "Current float format: " << comp.getFormat()
              << std::endl; // Output: Current float format: %.3f

    return 0;
}
```

### Example 2: Using the format string for custom parsing

```cpp
#include <iomanip>
#include <iostream>
#include <sstream>
#include "InputFloatComponent.h"

int main() {
    InputFloatComponent comp;
    comp.setFormat("%.2e");  // Scientific notation with 2 decimal digits

    std::string fmt = comp.getFormat();
    std::cout << "Parsing floats with format: " << fmt << std::endl;

    // Use the format to format a float
    double value = 1234.5678;
    std::ostringstream oss;
    oss << std::scientific << std::setprecision(2) << value;
    std::cout << "Formatted value: " << oss.str()
              << std::endl; // Output: Formatted value: 1.23e+03

    return 0;
}
```

---

## Notes

- **Performance:** Returning a const reference avoids copying the format string.  
- **Lifetime:** The returned reference remains valid as long as the `InputFloatComponent` instance exists and its internal `m_format` is not modified or destroyed.  
- **Thread Safety:**  
  - Calling `getFormat()` concurrently is safe if no other thread is modifying the same `InputFloatComponent` (i.e., no concurrent calls to `setFormat()` or other mutating methods).  
  - If the component is mutated concurrently, synchronization is the caller’s responsibility.  
- **Implementation Detail:**  
  - This method simply returns the private member `m_format` by reference:  
    ```cpp
    std::string const& InputFloatComponent::getFormat() const {
        return m_format;
    }
    ```
- **Usage Context:** The format string typically follows the C‑style `printf`/`scanf` conventions or a custom formatting syntax defined by your application. Ensure the format specifier is compatible with your parsing or output routines.

# getFormat

```markdown
# `getFormat`

Retrieves the current format string used by a `SliderComponent`. This accessor allows clients to query how the slider’s value is rendered (e.g., numeric precision, units, custom patterns).

---

## Overview

The `getFormat` method is a simple, constant-time accessor that returns a read-only reference to the internal format string (`m_format`) of a `SliderComponent`. This format string typically controls how the slider’s numeric value is presented (for example, `"%0.2f"`, `"Value: %d steps"`, or `"%.1f°C"`).

---

## Prototype

```cpp
// In SliderComponent.h
std::string const& getFormat() const;
```

---

## Parameters

This function has **no** input parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | (none)      |

---

## Return Value

| Type                    | Description |
|:-----------------------:|:-----------:|
| `std::string const &`   | A constant reference to the internal format string (`m_format`). |

- **Lifetime**: The returned reference is valid as long as the `SliderComponent` instance exists and its `m_format` member is not modified or destroyed.

---

## Exceptions

This method does **not** throw any exceptions.

---

## Usage Examples

### Example 1: Simple Retrieval and Print

```cpp
#include <iostream>
#include "SliderComponent.h"

int main()
{
    SliderComponent slider;
    // Assume slider.setFormat("%0.2f"); was called somewhere
    std::cout << "Current slider format: " << slider.getFormat() << std::endl;
    return 0;
}
```

**Output** (for example):
```
Current slider format: %0.2f
```

---

### Example 2: Conditional Formatting Logic

```cpp
#include <iostream>
#include "SliderComponent.h"

void displaySliderInfo(const SliderComponent& slider) {
    auto fmt = slider.getFormat();

    if (fmt.find("%d") != std::string::npos) {
        std::cout << "Slider uses integer formatting: " << fmt << std::endl;
    }
    else if (fmt.find("%0.2f") != std::string::npos) {
        std::cout << "Slider uses two-decimal formatting: " << fmt << std::endl;
    }
    else {
        std::cout << "Slider uses custom format: " << fmt << std::endl;
    }
}

int main()
{
    SliderComponent slider;
    slider.setFormat("Value: %d steps");
    displaySliderInfo(slider);

    slider.setFormat("%.1f°C");
    displaySliderInfo(slider);

    return 0;
}
```

**Possible Output**:
```
Slider uses integer formatting: Value: %d steps
Slider uses custom format: %.1f°C
```

---

## Notes

- **Performance**:  
  Retrieving the format string is O(1), since it simply returns a reference to an existing `std::string`.

- **Const-Correctness**:  
  The method is marked `const`, guaranteeing that calling it does not modify the `SliderComponent` instance.

- **Lifetime Considerations**:  
  Because a reference is returned, ensure the `SliderComponent` object outlives any use of the returned string. Storing this reference beyond the component’s lifetime leads to undefined behavior.

- **Thread Safety**:  
  Concurrent reads via `getFormat()` are safe if no other thread is writing to `m_format`. If `setFormat()` may run concurrently, external synchronization is required.

---

*End of Documentation for `SliderComponent::getFormat`*
```

# getId

# `ButtonComponent::getId`

## Overview

Retrieves the unique identifier (ID) of a `ButtonComponent`. This ID is typically used to distinguish one button from another—for example, during event handling, styling, logging, or accessibility labeling. The method is marked `const` and returns a reference to an internal string member, avoiding unnecessary copies.

```cpp
std::string const& ButtonComponent::getId() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns

| Return Type              | Description                                                            |
|:------------------------:|:-----------------------------------------------------------------------|
| `std::string const&`     | A constant reference to the internal string used as this button’s ID.  |

---

## Exceptions / Errors

This method **does not** throw any exceptions. It simply returns a reference to an already‐existing member string (`m_title`). If that member is empty, you will receive an empty string reference—no error is generated.

---

## Examples

### Example 1: Logging a Button’s ID

```cpp
#include <iostream>
#include "ButtonComponent.hpp"  // hypothetical header

int main() {
    ButtonComponent submitBtn("submitBtn", "Submit");
    std::cout << "Initialized button with ID: "
              << submitBtn.getId()
              << std::endl;
    // Output: Initialized button with ID: submitBtn

    return 0;
}
```

### Example 2: Enabling/Disabling Based on ID

```cpp
#include <vector>
#include "ButtonComponent.hpp"

void disableCancelButton(std::vector<ButtonComponent>& buttons) {
    for (auto& btn : buttons) {
        if (btn.getId() == "cancelBtn") {
            btn.setEnabled(false);
            break;
        }
    }
}

int main() {
    std::vector<ButtonComponent> btns = {
        ButtonComponent("okBtn",     "OK"),
        ButtonComponent("cancelBtn", "Cancel"),
        ButtonComponent("helpBtn",   "Help")
    };

    disableCancelButton(btns);
    // The button with ID "cancelBtn" is now disabled.
}
```

---

## Notes

- **Lifetime considerations**  
  The returned reference is only valid as long as the originating `ButtonComponent` instance exists and no non-const operations (that reallocates or changes `m_title`) are performed on it. Do **not** store this reference beyond the lifetime of the object.

- **Performance**  
  Returning a `const&` avoids copying the string on each call, which can be beneficial in performance‑sensitive code (especially when IDs are long or when this method is called frequently).

- **Member backing**  
  Internally, the ID is held in the member variable `m_title`. Despite the name “title,” this string is used as the unique identifier for the button. Ensure that you initialize `m_title` (e.g., via the constructor) before using `getId()`.

- **Thread safety**  
  This method is thread‑safe **only** if no other thread is modifying the same `ButtonComponent` instance concurrently. Concurrent reads are safe; concurrent writes or read/write mix is not.

# getId

```markdown
# `ColorComponent::getId`

## Overview
Retrieves the unique identifier (ID) of a `ColorComponent` instance. The ID is stored internally as a `std::string` and is returned as a read‑only reference to avoid unnecessary copies. This method is `const`‑qualified, so it does not modify the state of the object.

---

## Prototype
```cpp
std::string const& ColorComponent::getId() const;
```

---

## Parameters
None.

---

## Returns
`const std::string&`  
A constant reference to the internal identifier (`m_id`) of this `ColorComponent`. The caller must ensure that the `ColorComponent` object remains alive for as long as the reference is used.

---

## Exceptions / Errors
This method does not throw exceptions.  
No preconditions other than that the `ColorComponent` object has been properly constructed.

---

## Examples

### Example 1 – Logging the component ID
```cpp
#include <iostream>
#include "ColorComponent.hpp"

int main() {
    ColorComponent background("background");
    // Print the ID of the component
    std::cout << "Current component ID: " << background.getId() << std::endl;
    return 0;
}
```

### Example 2 – Using the ID in a conditional
```cpp
#include <iostream>
#include "ColorComponent.hpp"

void processComponent(const ColorComponent& comp) {
    if (comp.getId() == "button") {
        std::cout << "Processing button component\n";
    } else {
        std::cout << "Processing other component: " << comp.getId() << "\n";
    }
}

int main() {
    ColorComponent btn("button");
    ColorComponent lbl("label");

    processComponent(btn);  // Output: Processing button component
    processComponent(lbl);  // Output: Processing other component: label
}
```

---

## Notes
- **Performance**: By returning a `const&`, this method avoids the overhead of copying the `std::string`.  
- **Lifetime**: The returned reference is only valid as long as the original `ColorComponent` instance is alive and its `m_id` member is not modified or destroyed.  
- **Thread safety**: Calling this `const` method is safe in multiple threads **only** if no other thread is modifying the same `ColorComponent` object concurrently.  
- **Initialization**: It is assumed that `m_id` is initialized in the constructor (or via another setter) before `getId()` is called.

---
```cpp
// Implementation for reference
inline std::string const& ColorComponent::getId() const {
    return m_id;
}
```
```

---  
**End of documentation**


# getId

# `ComboComponent::getId`

Returns the identifier associated with this `ComboComponent` instance.

---

## Overview

`getId` is a simple accessor (getter) method that retrieves the unique identifier (`m_id`) of a `ComboComponent`. This ID can be used to distinguish one component from another (e.g., for lookup, debugging, serialization, or UI purposes).

---

## Syntax

```cpp
std::string const& ComboComponent::getId() const;
```

---

## Parameters

This method takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type                 | Description                                                 |
|-----------------------------|-------------------------------------------------------------|
| `std::string const&`        | A constant reference to the internal string holding the ID. |

---

## Exceptions / Errors

This function does **not** throw any exceptions under normal circumstances. It simply returns a reference to an existing `std::string` member. However, you should consider:

- **Dangling reference**: If the `ComboComponent` instance is destroyed or moved, any stored reference returned earlier becomes invalid.
- **Empty ID**: If `m_id` was default-constructed or explicitly set to an empty string, callers will receive an empty string (`""`).

---

## Examples

### Example 1: Logging the component’s ID

```cpp
#include <iostream>
#include "ComboComponent.hpp"

void logComponentId(const ComboComponent& component) {
    std::cout << "Component ID: " << component.getId() << std::endl;
}

int main() {
    ComboComponent combo("button_42");
    logComponentId(combo);  // Output: Component ID: button_42
    return 0;
}
```

### Example 2: Using the ID for lookup in a registry

```cpp
#include <iostream>
#include <unordered_map>
#include "ComboComponent.hpp"

int main() {
    // Registry mapping component IDs to component handles
    std::unordered_map<std::string, ComboComponent> registry;
    registry.emplace("panel_01", ComboComponent("panel_01"));
    registry.emplace("panel_02", ComboComponent("panel_02"));

    // Later, find and use a component by its ID
    const std::string lookupId = "panel_02";
    auto it = registry.find(lookupId);
    if (it != registry.end()) {
        std::cout << "Found component with ID: " << it->second.getId() << std::endl;
        // Perform operations on it->second…
    } else {
        std::cout << "Component not found: " << lookupId << std::endl;
    }

    return 0;
}
```

---

## Notes

- **Const-correctness**: This method is marked `const`, guaranteeing it does not modify the component’s state.
- **Performance**: Returning a `const&` avoids copying the internal `std::string`. For short-lived strings or microscopically small performance concerns, you could return by value, but returning by reference is preferred if you want to avoid any copy overhead.
- **Thread safety**: If multiple threads modify the same `ComboComponent` concurrently, external synchronization is required. Reading the ID via `getId()` is safe only if no thread is writing to `m_id` simultaneously.
- **Lifetime**: The caller must ensure the `ComboComponent` object outlives any use of the returned reference to prevent dangling-reference errors.

# getId

```markdown
# `FilesystemComboComponent::getId`

## Overview
Retrieves the unique identifier associated with this `FilesystemComboComponent` instance.  
This method provides read-only access to the internal `m_id` member, allowing callers to obtain the component’s ID without making a copy of the string.

---

## Signature
```cpp
std::string const& getId() const;
```

---

## Parameters
This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns
| Type                     | Description                                                            |
|:------------------------:|------------------------------------------------------------------------|
| `const std::string&`     | A constant reference to the component’s identifier string (`m_id`).    |

- The returned reference remains valid as long as the `FilesystemComboComponent` object is alive and its `m_id` member is not modified or destroyed.

---

## Exceptions
This function does **not** throw any exceptions. It simply returns a reference to an existing member string.

---

## Examples

### Example 1: Logging the Component ID
```cpp
#include <iostream>
#include "FilesystemComboComponent.hpp"

void logComponentId(const FilesystemComboComponent& comp) {
    // Retrieve the ID by const reference (no extra allocation)
    const std::string& id = comp.getId();
    std::cout << "[Component ID] " << id << std::endl;
}

// Usage
int main() {
    FilesystemComboComponent comp(/* constructor args */);
    logComponentId(comp);
    return 0;
}
```

### Example 2: Comparing Two Component IDs
```cpp
#include <iostream>
#include "FilesystemComboComponent.hpp"

bool haveSameId(const FilesystemComboComponent& a,
                const FilesystemComboComponent& b) {
    // Directly compare the two IDs
    return a.getId() == b.getId();
}

// Usage
int main() {
    FilesystemComboComponent compA("comboA");
    FilesystemComboComponent compB("comboB");
    FilesystemComboComponent compC("comboA");

    std::cout << std::boolalpha
              << "A vs B: " << haveSameId(compA, compB) << "\n"   // false
              << "A vs C: " << haveSameId(compA, compC) << "\n";  // true

    return 0;
}
```

---

## Notes
- **Performance**: Because it returns a reference, calling `getId()` does _not_ incur a copy or heap allocation of the string data.  
- **Safety**: The returned reference is valid only as long as the `FilesystemComboComponent` instance is in scope and its `m_id` member remains unchanged. Do **not** store the reference beyond the component’s lifetime.
- **Threading**: This method is `const` and does not modify any internal state. However, if the same `FilesystemComboComponent` object is modified concurrently (e.g., via a non-const setter), external synchronization is required.
- **Initialization**: Ensure that `m_id` is properly initialized (e.g., via constructor or setter) before calling `getId()`, otherwise it may return an empty or default-initialized string.
```

# getId

# `FloatToggleComponent::getId`

Retrieves the unique identifier string associated with a `FloatToggleComponent` instance.

---

## Overview

`getId` is a simple accessor (getter) method that returns a constant reference to the private member `m_id`. This identifier is typically assigned at construction (or via a setter) and uniquely distinguishes this component within a larger system (e.g., GUI framework, entity–component system, configuration manager).

```cpp
std::string const& FloatToggleComponent::getId() const {
    return m_id;
}
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type                        | Description                                                                    |
|-----------------------------|--------------------------------------------------------------------------------|
| `std::string const&`        | A constant reference to the internal identifier string (`m_id`) of this component. |

---

## Exceptions / Errors

This method does not throw exceptions under normal operation. It simply returns a reference to an existing member variable.

---

## Examples

Below are two practical examples demonstrating how to use `getId()` in different contexts.

### Example 1: Printing the Component ID

```cpp
#include <iostream>
#include "FloatToggleComponent.h"

int main() {
    // Assume a constructor that takes an ID string
    FloatToggleComponent toggle("volumeControl");
    std::cout << "Component ID: " << toggle.getId() << std::endl;
    return 0;
}
```

**Expected Output:**
```
Component ID: volumeControl
```

### Example 2: Using the ID as a Key in a Map

```cpp
#include <iostream>
#include <unordered_map>
#include "FloatToggleComponent.h"

int main() {
    // Create a few toggle components with different IDs
    FloatToggleComponent brightnessToggle("brightnessControl");
    FloatToggleComponent contrastToggle("contrastControl");

    // Store pointers to components in a map keyed by their IDs
    std::unordered_map<std::string, FloatToggleComponent*> componentMap;
    componentMap[brightnessToggle.getId()] = &brightnessToggle;
    componentMap[contrastToggle.getId()]   = &contrastToggle;

    // Lookup and use a component by its ID
    const std::string key = "contrastControl";
    if (auto it = componentMap.find(key); it != componentMap.end()) {
        std::cout << "Found component with ID: " << it->first << std::endl;
        // ... further logic ...
    } else {
        std::cerr << "Component not found: " << key << std::endl;
    }

    return 0;
}
```

---

## Notes

- **Lifetime**: Because `getId()` returns a `const` reference, ensure that the `FloatToggleComponent` instance outlives any code holding onto the reference. Avoid dangling references.
- **Performance**: Returning a reference (rather than a copy) avoids unnecessary string allocations and copies, which is beneficial in performance‑sensitive loops.
- **Thread Safety**: This method is `const` and read‑only, but if the same `FloatToggleComponent` instance is accessed concurrently, ensure external synchronization if other threads may modify `m_id` (e.g., via a setter).
- **Immutability**: The returned reference is `const`, so callers cannot modify the internal `m_id` directly, preserving encapsulation. If mutation is required, provide or use a dedicated setter method.

# getId

# `InputFloatComponent::getId`

Retrieves the unique identifier associated with an `InputFloatComponent` instance.

---

## Overview

The `getId` method provides read‐only access to the internal identifier (`m_id`) of an `InputFloatComponent`. This identifier is typically assigned when the component is constructed (or via a setter) and remains constant for the lifetime of the component. Calling this function allows client code to query or compare component IDs without copying the underlying string.

---

## Signature

```cpp
std::string const& getId() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type               | Description                                                                 |
|--------------------|-----------------------------------------------------------------------------|
| `std::string const&` | A constant reference to the internal ID string (`m_id`) of the component. |

- **Lifetime:** The returned reference remains valid as long as the `InputFloatComponent` object exists and its `m_id` member is not modified.
- **Complexity:** O(1) — no string copy is performed, only a reference is returned.

---

## Exceptions / Error Handling

This function does not throw exceptions. It simply returns a reference to an existing member variable.

---

## Usage Examples

Below are two practical examples demonstrating how to use `getId()` in different contexts.

### Example 1: Simple retrieval and print

```cpp
#include <iostream>
#include "InputFloatComponent.hpp"

int main() {
    // Assume InputFloatComponent has a constructor that accepts an ID string:
    InputFloatComponent speedComponent("playerSpeed");
    
    // Retrieve and print the component ID
    std::cout << "Component ID: " << speedComponent.getId() << std::endl;
    
    return 0;
}
```

**Expected output:**
```
Component ID: playerSpeed
```

---

### Example 2: Comparing two components by ID

```cpp
#include <vector>
#include <algorithm>
#include "InputFloatComponent.hpp"

void sortById(std::vector<InputFloatComponent>& components) {
    std::sort(components.begin(), components.end(),
              [](auto const& a, auto const& b) {
                  return a.getId() < b.getId();
              });
}

int main() {
    std::vector<InputFloatComponent> inputs = {
        InputFloatComponent("zRotation"),
        InputFloatComponent("xPosition"),
        InputFloatComponent("yPosition")
    };

    // Sort components in lexicographical order of their IDs
    sortById(inputs);

    // Print sorted IDs
    for (auto const& comp : inputs) {
        std::cout << comp.getId() << std::endl;
    }
    return 0;
}
```

**Expected output:**
```
xPosition
yPosition
zRotation
```

---

## Notes

- **Const‐correctness:** The method is marked `const`, ensuring it does not modify the state of the component.
- **Reference Return:** By returning a `const&`, no additional heap allocation or string copy occurs, yielding better performance, especially when IDs are frequently read.
- **Lifetime Considerations:** Do **not** store the returned reference beyond the lifetime of the `InputFloatComponent` instance; doing so results in a dangling reference.
- **Thread Safety:** If multiple threads access the same `InputFloatComponent`, they may safely call `getId()` concurrently, provided no other thread is modifying the component’s internal state (e.g., via non‐const methods).
- **Uniqueness Guarantee:** It is assumed that component IDs are unique within a given context (e.g., within an entity or component manager). This class does not enforce uniqueness—caller code or a factory/manager should ensure it.

---

*End of documentation for `InputFloatComponent::getId`.*

# getId

```markdown
# `InputIntComponent::getId`

Retrieves the unique identifier of an `InputIntComponent` instance. This ID is typically used to distinguish between multiple input components (for lookup, event handling, serialization, etc.) without incurring the cost of copying strings on each call.

---

## Overview

```cpp
std::string const& InputIntComponent::getId() const;
```

- **Purpose:**  
  Returns a constant reference to the internal string member (`m_id`) that holds the component’s identifier.
- **When to use:**  
  Call this method when you need to read (but not modify) the component’s ID—for example, logging, comparison, lookup in a map, or serialization routines.

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | No parameters. |

---

## Returns

| Return Type                  | Description                                                                                              |
|:-----------------------------|:---------------------------------------------------------------------------------------------------------|
| `std::string const&`         | A constant reference to the component’s internal ID string (`m_id`). The reference remains valid as long as the object instance is alive and `m_id` is not modified. |

---

## Exceptions / Errors

- **Exceptions thrown:** None.  
- **Error conditions:**  
  - If the object was not properly initialized, `m_id` may be empty, but no exception will be thrown.  
  - Since this returns a reference, callers must ensure the `InputIntComponent` instance remains in scope; otherwise, the reference becomes dangling.

---

## Examples

### Example 1: Simple retrieval and printing

```cpp
#include <iostream>
#include "InputIntComponent.h"

int main()
{
    InputIntComponent component("volume_control");
    std::cout << "Component ID: " << component.getId() << std::endl;
    return 0;
}
```

**Output:**
```
Component ID: volume_control
```

---

### Example 2: Using the ID for lookup in a map

```cpp
#include <iostream>
#include <unordered_map>
#include "InputIntComponent.h"

int main()
{
    // Create several components with distinct IDs
    InputIntComponent compA("speed");
    InputIntComponent compB("acceleration");

    // Map IDs to user-friendly labels
    std::unordered_map<std::string, std::string> labels = {
        { compA.getId(), "Speed (km/h)" },
        { compB.getId(), "Acceleration (m/s²)" }
    };

    // Retrieve and print the label for compB
    std::cout << "Label for compB: " << labels[compB.getId()] << std::endl;
    return 0;
}
```

**Output:**
```
Label for compB: Acceleration (m/s²)
```

---

## Notes

- **Performance:**  
  Returning a `const&` avoids copying the string on each call, which can be beneficial in performance-sensitive loops.
- **Lifetime:**  
  The returned reference is only valid while the `InputIntComponent` object exists and its `m_id` member remains unmodified. Do **not** store the returned reference beyond the lifetime of the component.
- **Thread safety:**  
  The method itself is thread-safe for reading as long as no other thread is concurrently modifying the same `InputIntComponent` instance.
- **Implementation details:**  
  Internally, `m_id` is typically initialized in the constructor (or via a setter). Because this accessor is marked `const`, it guarantees no alteration of member variables (aside from mutable ones).

---
```

# getId

```markdown
# `InputTextComponent::getId`

---

## Overview

`getId` is an accessor method that returns the unique identifier associated with an `InputTextComponent` instance. This ID can be used to distinguish between multiple input text components in a GUI framework, logging system, or any other context where you need a stable handle to refer to a specific text input control.

```cpp
// Declaration in InputTextComponent.hpp
std::string const& getId() const;

// Definition in InputTextComponent.cpp
std::string const& InputTextComponent::getId() const {
    return m_id;
}
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type                   | Description                                                                          |
|-------------------------------|--------------------------------------------------------------------------------------|
| `std::string const&`          | A constant reference to the internal string member (`m_id`) that stores the component’s unique identifier. |

---

## Exceptions / Error Handling

This method does **not** throw any exceptions. It simply returns a reference to an existing `std::string` member. However, callers should ensure that the `InputTextComponent` object outlives any use of the returned reference.

---

## Examples

### Example 1: Simple ID Retrieval
```cpp
#include <iostream>
#include "InputTextComponent.hpp"

int main() {
    InputTextComponent txtInput("usernameField");
    std::cout << "Component ID: " << txtInput.getId() << std::endl;
    // Output: Component ID: usernameField
    return 0;
}
```

### Example 2: Using ID in a Registry or Map
```cpp
#include <iostream>
#include <unordered_map>
#include "InputTextComponent.hpp"

// A mock registry that associates component IDs with their current text value
std::unordered_map<std::string, std::string> textRegistry;

void registerComponent(InputTextComponent const& comp) {
    // Initialize registry entry for this component
    textRegistry[comp.getId()] = "";
}

void updateComponentValue(InputTextComponent const& comp, std::string const& newValue) {
    textRegistry[comp.getId()] = newValue;
}

int main() {
    InputTextComponent emailInput("emailField");
    registerComponent(emailInput);
    
    updateComponentValue(emailInput, "user@example.com");
    
    std::cout << "Value of '" << emailInput.getId() << "': "
              << textRegistry[emailInput.getId()] << std::endl;
    // Output: Value of 'emailField': user@example.com

    return 0;
}
```

---

## Notes

- **Lifetime Consideration**  
  The returned `std::string const&` points to the internal member `m_id`. Make sure that the `InputTextComponent` instance remains alive and unmodified for as long as you use this reference. Accessing the reference after the object is destroyed or moved results in undefined behavior.

- **Performance**  
  Since this method returns a const reference, it avoids copying the string, making it efficient even when the ID is relatively long.

- **Default or Empty ID**  
  If the component was constructed without an explicit ID (depending on your constructor overloads), `m_id` might be empty. Always validate or assign a meaningful ID if your logic depends on non-empty identifiers.

- **Thread Safety**  
  Reading the ID via `getId()` is thread-safe as long as no other thread is concurrently modifying the same `InputTextComponent` instance. If your application is multithreaded and components can be modified, protect access with appropriate synchronization primitives.

---
```

# getId

```markdown
# `IntToggleComponent::getId`

---

## Overview

Retrieves the unique identifier (ID) of an `IntToggleComponent` instance. This ID is typically assigned during construction or initialization and is used to distinguish one toggle component from another within a UI hierarchy, component registry, or event‐handling system. The method returns a constant reference to the internal string storage to avoid unnecessary copies.

---

## Declaration

```cpp
// In IntToggleComponent.hpp
class IntToggleComponent {
public:
    /// Returns the component’s unique identifier.
    std::string const& getId() const;
private:
    std::string m_id;
};
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type                      | Description                                                                          |
|---------------------------|--------------------------------------------------------------------------------------|
| `std::string const&`      | A constant reference to the internal ID string (`m_id`). The caller must ensure the `IntToggleComponent` object remains alive as long as the reference is used. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It simply returns a reference to an existing `std::string` member without performing any dynamic allocation or lookup.

---

## Examples

### Example 1: Basic Retrieval and Logging

```cpp
#include <iostream>
#include "IntToggleComponent.hpp"

int main() {
    IntToggleComponent toggle("volume_mute_toggle");
    std::cout << "Component ID: " << toggle.getId() << std::endl;
    return 0;
}
```

**Output:**
```
Component ID: volume_mute_toggle
```

### Example 2: Using the ID in an Event Dispatcher

```cpp
#include <map>
#include <string>
#include "IntToggleComponent.hpp"

// A simple dispatcher that maps component IDs to callbacks
std::map<std::string, std::function<void(bool)>> toggleDispatch;

void registerToggle(IntToggleComponent const& comp,
                    std::function<void(bool)> callback)
{
    // Use getId() as the key for event routing
    toggleDispatch[ comp.getId() ] = std::move(callback);
}

int main() {
    IntToggleComponent darkModeToggle("dark_mode");
    registerToggle(darkModeToggle, [](bool enabled){
        if (enabled) {
            std::cout << "Dark mode enabled\n";
        } else {
            std::cout << "Dark mode disabled\n";
        }
    });

    // Simulate an event:
    bool newState = true;
    toggleDispatch[ darkModeToggle.getId() ](newState);

    return 0;
}
```

**Output:**
```
Dark mode enabled
```

---

## Notes

- **Lifetime Guarantee**  
  The returned reference refers directly to the private member `m_id`. Ensure that the `IntToggleComponent` object remains in scope (i.e., is not destroyed) for as long as you use the returned reference.  

- **Performance**  
  Returning a `const&` avoids copying the underlying string, which can be costly if the ID is long or if the function is called in a performance‑critical loop.

- **Thread Safety**  
  This accessor is thread‑safe **only** if no other thread is concurrently modifying the same `IntToggleComponent` instance’s ID. If you mutate the ID from multiple threads, external synchronization mechanisms (e.g., mutexes) must be used.

- **Immutability**  
  Because the method is marked `const` and returns a `const&`, callers cannot modify the ID through this reference. Any attempt to alter the string will result in a compile‑time error.
```

# getId

```markdown
# `KeybindComponent::getId`

Retrieves the unique identifier associated with this `KeybindComponent` instance.

---

## Overview

The `getId` method provides read‑only access to the internal identifier (`m_id`) of a `KeybindComponent`. This identifier is typically used to look up, compare, or serialize key‑binding configurations in a larger input or settings management system.

---

## Signature

```cpp
std::string const& KeybindComponent::getId() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | This method does not accept any arguments. |

---

## Returns

| Type                    | Description |
|-------------------------|-------------|
| `std::string const&`    | A constant reference to the internal string identifier (`m_id`).<br><br>This reference remains valid as long as the hosting `KeybindComponent` object is alive and unmodified in a way that would invalidate its members. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw:

- **Exception safety**: No exceptions are thrown or propagated by this method.
- **Error states**: Always returns a valid reference to the member string; `m_id` is assumed to be default‐constructed or explicitly set in the constructor of `KeybindComponent`.

---

## Examples

### Example 1: Basic Retrieval

```cpp
#include <iostream>
#include "KeybindComponent.h"

int main() {
    // Suppose KeybindComponent has a constructor that accepts an ID string:
    KeybindComponent jumpKey("jump_action");

    // Fetch and print the ID
    const std::string& actionId = jumpKey.getId();
    std::cout << "Registered keybind ID: " << actionId << std::endl;

    return 0;
}
```

**Output**:
```
Registered keybind ID: jump_action
```

---

### Example 2: Using getId() in a Registry Lookup

```cpp
#include <iostream>
#include <unordered_map>
#include "KeybindComponent.h"

int main() {
    // A simple registry mapping keybind IDs to human‑readable names:
    std::unordered_map<std::string, std::string> keybindRegistry = {
        {"move_forward", "Move Forward"},
        {"move_backward", "Move Backward"},
        {"shoot", "Fire Weapon"}
    };

    KeybindComponent fireKey("shoot");

    // Look up the human‑readable name using the internal ID
    auto it = keybindRegistry.find(fireKey.getId());
    if (it != keybindRegistry.end()) {
        std::cout << "Action Name: " << it->second << std::endl;
    } else {
        std::cout << "Unknown keybind ID: " << fireKey.getId() << std::endl;
    }

    return 0;
}
```

**Possible Output**:
```
Action Name: Fire Weapon
```

---

## Notes

- **Const‑correctness**  
  The method is declared `const`, ensuring it does not modify the state of the `KeybindComponent`.

- **Reference lifetime**  
  Because this method returns a reference to an internal member (`m_id`), ensure that the `KeybindComponent` object outlives any use of the returned reference. Accessing the reference after the parent object is destroyed leads to undefined behavior.

- **Performance**  
  Returning a `const&` avoids a potentially expensive string copy. If you need an owned copy (e.g., for multithreaded snapshots), explicitly construct one:
  ```cpp
  std::string idCopy = myComponent.getId();
  ```

- **Thread Safety**  
  This accessor alone is thread‑safe only if no other thread is modifying the same `KeybindComponent` instance concurrently. Synchronize externally if you share components across threads.

- **Default ID**  
  If no ID was explicitly set in the constructor or via a setter, `m_id` defaults to an empty string (`""`).

---

*Document generated by software engineering conventions for clarity, maintainability, and ease of use.*
```

# getId

```markdown
# `LabelComponent::getId`

```cpp
std::string const& LabelComponent::getId() const;
```

---

## Overview

Retrieves the identifier (title) of this `LabelComponent`. The identifier is stored internally in the `m_title` member and is used to uniquely distinguish or reference this component in its parent or the overall UI hierarchy.

---

## Parameters

This method takes **no** parameters.

---

## Returns

- **Type:** `std::string const&`  
- **Description:**  
  A constant reference to the internal string (`m_title`) that holds the component’s identifier. Because this is a reference, no copying of the string data occurs.

---

## Exceptions / Errors

This function does **not** throw exceptions. However, callers must ensure the lifetime of the `LabelComponent` object exceeds the lifetime of the reference returned by `getId()`. Accessing the returned reference after the original object has been destroyed is undefined behavior.

---

## Examples

### Example 1: Printing the component’s ID

```cpp
#include <iostream>

// Assume LabelComponent has a constructor that takes an ID:
LabelComponent label("usernameLabel");

int main() {
    // Retrieve and print the ID without copying the string
    std::cout << "Component ID: " << label.getId() << std::endl;
    return 0;
}
```

### Example 2: Storing references in a lookup map

```cpp
#include <iostream>
#include <vector>
#include <unordered_map>

int main() {
    // Create several LabelComponents with different IDs
    std::vector<LabelComponent> components = {
        LabelComponent("firstName"),
        LabelComponent("lastName"),
        LabelComponent("emailAddress")
    };

    // Build a lookup table by ID
    std::unordered_map<std::string, LabelComponent*> lookup;
    for (auto& comp : components) {
        lookup[comp.getId()] = &comp;
    }

    // Access a component by its ID
    LabelComponent* emailComp = lookup["emailAddress"];
    if (emailComp) {
        std::cout << "Found component with ID: " << emailComp->getId() << std::endl;
    }

    return 0;
}
```

---

## Notes

- **Zero-copy return:** By returning a `const&`, this method avoids the overhead of copying the internal string.  
- **Lifetime considerations:** Since callers receive a reference to an internal member, care must be taken that the `LabelComponent` instance remains valid as long as the reference is in use.  
- **Thread safety:** This method is `const`, but it is **not** inherently thread‑safe if another thread mutates `m_title` concurrently. Synchronize external access if needed.  
- **Immutability guarantee:** The caller cannot modify the underlying string through the returned reference thanks to the `const` qualifier.
```

# getId

# `LabelSettingsComponent::getId`

## Overview

The `getId` method is a simple accessor that retrieves the unique identifier (ID) associated with a `LabelSettingsComponent` instance. This ID is typically used to distinguish one label settings component from another, allowing you to query, compare, or log the component's identity without modifying it.

```cpp
std::string const& LabelSettingsComponent::getId() const
{
    return m_id;
}
```

- **Time Complexity**: O(1)
- **Thread Safety**: Safe for concurrent reads; do not modify the component while another thread is reading its ID.

---

## Parameters

This function takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This accessor method does not require any input parameters. |

---

## Returns

| Return Type              | Description |
|--------------------------|-------------|
| `std::string const&`     | A constant reference to the internal ID string (`m_id`). The reference remains valid as long as the `LabelSettingsComponent` instance exists and the ID is not modified. |

---

## Exceptions / Errors

This function **does not** throw any exceptions under normal operation.

- If the `LabelSettingsComponent` was default-constructed and no explicit ID has been set, `m_id` will typically be the empty string (`""`).
- No error checking is performed; it is assumed that `m_id` has been properly initialized by the component’s constructor or setter before calling `getId()`.

---

## Examples

### Example 1: Retrieving and Printing the ID

```cpp
#include <iostream>
#include "LabelSettingsComponent.hpp"

int main()
{
    LabelSettingsComponent labelComponent;
    labelComponent.setId("MainMenuLabel");      // Assume setter exists

    // Retrieve the ID and print it
    const std::string& id = labelComponent.getId();
    std::cout << "The label component ID is: " << id << std::endl;

    return 0;
}
```

**Expected Output**:
```
The label component ID is: MainMenuLabel
```

---

### Example 2: Comparing Two Components by ID

```cpp
#include <iostream>
#include "LabelSettingsComponent.hpp"

void compareLabels(const LabelSettingsComponent& a, const LabelSettingsComponent& b)
{
    if (a.getId() == b.getId())
    {
        std::cout << "Both components share the same ID: " << a.getId() << std::endl;
    }
    else
    {
        std::cout << "Different IDs found: " 
                  << a.getId() << " vs. " << b.getId() 
                  << std::endl;
    }
}

int main()
{
    LabelSettingsComponent labelA;
    LabelSettingsComponent labelB;
    labelA.setId("HeaderLabel");
    labelB.setId("FooterLabel");

    compareLabels(labelA, labelB);

    return 0;
}
```

**Expected Output**:
```
Different IDs found: HeaderLabel vs. FooterLabel
```

---

## Notes

- **Implementation Detail**:  
  The method is defined inline and simply returns a `const` reference to the member variable `m_id`, avoiding any unnecessary string copies.

- **Lifetime**:  
  The returned reference is only valid as long as the `LabelSettingsComponent` object exists and its `m_id` member remains unchanged. Do **not** store this reference beyond the lifetime of the component.

- **Performance Consideration**:  
  Fetching the ID via `getId()` is efficient (O(1)) since it does not allocate or copy memory, merely returns a reference to an existing string.

- **Usage Scenario**:  
  Use `getId()` when you need to read or log the component’s identifier, or when you need to compare multiple components by their IDs in UI frameworks, debugging, or serialization tasks.

---

> _Generated on: YYYY-MM-DD_  
> _Component Version: 1.0.0_

# getId

# `RadioButtonComponent::getId`

Retrieves the unique identifier string of a radio‐button component. The identifier is typically assigned when the component is constructed or initialized and can be used to distinguish this radio button from other components in your UI logic.

---

## Syntax

```cpp
std::string const& getId() const;
```

---

## Overview

`getId` returns a read‑only reference to the internal ID (`m_id`) of the `RadioButtonComponent`. This ID is commonly used for:

- Differentiating radio buttons in a group.
- Looking up or binding event handlers.
- Serialization or debugging purposes.

---

## Parameters

This method takes **no parameters**.

| Name | Type | Description |
|:----:|:----:|:-----------|
| —    | —    | This function does not accept any arguments. |

---

## Returns

| Type                   | Description                                                                                       |
|:----------------------:|:--------------------------------------------------------------------------------------------------|
| `std::string const&`   | A constant reference to the internally stored ID string (`m_id`). The reference remains valid as long as the `RadioButtonComponent` instance is alive and its `m_id` member is not modified. |

---

## Exceptions / Error Handling

This method does **not** throw any exceptions. It is guaranteed to return a valid reference to the member string:

- If `m_id` was default‑constructed, an empty string (`""`) will be returned.
- No dynamic allocations or error conditions are introduced by this call.

---

## Examples

### Example 1: Basic Retrieval

Retrieve and print the ID of a radio button:

```cpp
#include <iostream>
#include "RadioButtonComponent.h"

int main()
{
    RadioButtonComponent radioButton("user_option");  // assume constructor sets m_id
    std::cout << "Radio button ID: " << radioButton.getId() << std::endl;
    return 0;
}
```

**Expected output:**
```
Radio button ID: user_option
```

---

### Example 2: Comparing IDs in a Group

Use the ID to determine which radio button was selected:

```cpp
#include <iostream>
#include <vector>
#include <string>
#include "RadioButtonComponent.h"

void handleSelection(const std::string& selectedId)
{
    std::cout << "Selected radio button ID: " << selectedId << std::endl;
}

int main()
{
    std::vector<RadioButtonComponent> group = {
        RadioButtonComponent("opt_apple"),
        RadioButtonComponent("opt_banana"),
        RadioButtonComponent("opt_cherry")
    };

    // Simulate a selection event on the second button
    RadioButtonComponent& chosen = group[1];
    if (chosen.getId() == "opt_banana") {
        handleSelection(chosen.getId());
    }

    return 0;
}
```

**Expected output:**
```
Selected radio button ID: opt_banana
```

---

## Notes

- **Lifetime & Safety**:  
  The returned reference refers directly to the internal member `m_id`. Do **not** store this reference beyond the lifetime of the `RadioButtonComponent` instance, or after any non‑const operations that may reassign `m_id`.

- **Const‑correctness**:  
  Because `getId()` is a `const` method returning a `const&`, callers cannot modify the underlying string through this reference.

- **Performance**:  
  Returning a `const&` avoids unnecessary string copying, making it a low‑overhead operation suitable for performance‑sensitive GUI loops.

- **Uniqueness**:  
  It is the responsibility of higher‑level logic (or a factory/manager) to ensure that `m_id` values are unique across components if uniqueness is required by the application.

---

*End of documentation for `RadioButtonComponent::getId`.*

# getId

```markdown
# `SliderComponent::getId`

## Overview
Retrieves the unique identifier of a `SliderComponent` instance.  
This getter provides read‑only access to the internal `m_id` member, which typically represents a user‑defined or auto‑generated identifier for the slider component.

---

## Declaration
```cpp
std::string const& SliderComponent::getId() const;
```

---

## Parameters
This method does not take any parameters.

| Name | Type                      | Description |
|:-----|:--------------------------|:------------|
| —    | —                         | —           |

---

## Returns
| Type                  | Description                                                                                       |
|:----------------------|:--------------------------------------------------------------------------------------------------|
| `std::string const&`  | A constant reference to the slider’s identifier string. The reference remains valid as long as the `SliderComponent` instance exists and its `m_id` member is not modified. |

---

## Exceptions / Errors
This function is guaranteed not to throw any exceptions:
- It simply returns a reference to an existing `std::string` member.
- No dynamic allocations or I/O operations occur in this call.

---

## Usage Examples

### Example 1 – Simple Retrieval
```cpp
#include <iostream>
#include "SliderComponent.h"

int main() {
    // Assume SliderComponent has a constructor that takes an ID.
    SliderComponent slider("volume-slider");

    // Get and print the slider's ID.
    const std::string& id = slider.getId();
    std::cout << "Slider ID: " << id << std::endl;

    return 0;
}
```

### Example 2 – Comparing Component IDs
```cpp
#include <vector>
#include <algorithm>
#include "SliderComponent.h"

// Filter out the slider with a specific ID from a collection.
std::vector<SliderComponent> sliders = {
    SliderComponent("brightness-slider"),
    SliderComponent("contrast-slider"),
    SliderComponent("volume-slider")
};

auto it = std::find_if(sliders.begin(), sliders.end(),
    [](const SliderComponent& s) {
        return s.getId() == "contrast-slider";
    });

if (it != sliders.end()) {
    std::cout << "Found slider: " << it->getId() << std::endl;
} else {
    std::cout << "Slider not found." << std::endl;
}
```

---

## Notes
- **Const correctness & performance**  
  The method is marked `const` and returns a `const&`, offering O(1) access without copying the string.
- **Lifetime considerations**  
  The returned reference is only valid while the underlying `SliderComponent` object is alive. Do **not** store this reference beyond the component’s lifetime.
- **Thread safety**  
  As a simple const getter, this method is thread-safe from the perspective of the `getId` call itself. However, concurrent modifications to `m_id` (if mutable or via non-const methods) must be synchronized externally.
- **Inline implementation**  
  Typically declared and defined inline for maximum optimization by the compiler.

---
```

# getId

# `ToggleComponent::getId`

Retrieves the unique identifier associated with a `ToggleComponent` instance.

---

## Overview

The `getId` member function provides read-only access to the internal identifier (`m_id`) of a `ToggleComponent`. This identifier is typically used to distinguish one toggle component from another (for example, when managing a collection of components in a UI framework or configuration system).

```cpp
std::string const& ToggleComponent::getId() const { return m_id; }
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| ―         | ―    | N/A         |

---

## Returns

| Return Type            | Description                                                                 |
|------------------------|-----------------------------------------------------------------------------|
| `std::string const&`   | A constant reference to the internal string identifier of the component.    |

---

## Exceptions / Error Handling

This function does **not** throw exceptions.  
Accessing the returned reference is safe provided that the `ToggleComponent` object remains alive and unmodified.

---

## Examples

### Example 1: Basic Usage
```cpp
#include <iostream>
#include "ToggleComponent.hpp"

int main() {
    ToggleComponent toggle("darkMode");
    std::cout << "Toggle ID: " << toggle.getId() << std::endl;
    // Output: Toggle ID: darkMode
    return 0;
}
```

### Example 2: Using `getId()` in a Container of Toggles
```cpp
#include <iostream>
#include <vector>
#include "ToggleComponent.hpp"

void printAllToggleIds(const std::vector<ToggleComponent>& toggles) {
    for (auto const& toggle : toggles) {
        std::cout << "Component ID: " << toggle.getId() << std::endl;
    }
}

int main() {
    std::vector<ToggleComponent> toggles = {
        ToggleComponent("wifi"),
        ToggleComponent("bluetooth"),
        ToggleComponent("airplaneMode")
    };

    printAllToggleIds(toggles);
    // Output:
    // Component ID: wifi
    // Component ID: bluetooth
    // Component ID: airplaneMode

    return 0;
}
```

---

## Implementation Notes

- **Lifetime**: The returned `std::string const&` refers directly to the member variable `m_id`. Ensure the `ToggleComponent` instance remains in scope and unmodified for as long as you use the reference.
- **Efficiency**: By returning a constant reference, the function avoids an extra copy of the string, making it efficient even for large identifiers.
- **Thread Safety**: This member function is `const`, but the thread safety depends on how `m_id` is accessed or modified elsewhere. Concurrent reads via `getId()` are safe; concurrent modifications of `m_id` must be externally synchronized.
- **Const-Correctness**: Because the function is marked `const`, it guarantees not to modify the component’s internal state.

---

*End of documentation for `ToggleComponent::getId`.*

# getItems

```markdown
# `ComboComponent::getItems`

---

## Overview

Retrieves the list of items currently stored in the `ComboComponent`.  
This accessor returns a constant reference to the internal `std::vector<std::string>` container, allowing read‑only access to the component’s items without incurring a copy.

---

## Signature

```cpp
/// @brief Get a read‑only view of the component's items.
std::vector<std::string> const& getItems() const;
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| *(none)* | — | No parameters. |

---

## Returns

| Type                                  | Description                                                                 |
|---------------------------------------|-----------------------------------------------------------------------------|
| `std::vector<std::string> const&`     | A constant reference to the internal vector of strings (`m_items`).         |

---

## Exceptions / Errors

This function itself does **not** throw any exceptions under normal operation.  
- Because it merely returns a reference, it does not perform any allocations or other operations that might fail.  
- Note, however, that any subsequent operations on the returned reference (e.g., iterating or reading elements) could throw (for example, if a stored string’s operation throws), but `getItems()` itself is noexcept in practice.

---

## Examples

### Example 1 – Iterating and Printing Items

```cpp
#include <iostream>
#include "ComboComponent.hpp"

int main() {
    ComboComponent combo;
    combo.addItem("Apple");
    combo.addItem("Banana");
    combo.addItem("Cherry");

    // Retrieve the item list and print each element
    const auto& items = combo.getItems();
    std::cout << "Combo items:\n";
    for (const auto& item : items) {
        std::cout << " - " << item << "\n";
    }
    return 0;
}
```

### Example 2 – Checking for a Specific Entry

```cpp
#include <algorithm>
#include <iostream>
#include "ComboComponent.hpp"

bool containsItem(const ComboComponent& combo, const std::string& target) {
    const auto& items = combo.getItems();
    return std::find(items.begin(), items.end(), target) != items.end();
}

int main() {
    ComboComponent combo;
    combo.addItem("Red");
    combo.addItem("Green");
    combo.addItem("Blue");

    std::string query = "Green";
    if (containsItem(combo, query)) {
        std::cout << query << " is in the combo.\n";
    } else {
        std::cout << query << " is not in the combo.\n";
    }
    return 0;
}
```

---

## Notes

- **Performance**:  
  - Returning by constant reference (`const&`) avoids a potentially expensive copy of the internal vector.
  - Because the returned container is read‑only, you preserve encapsulation and can safely expose internal data without risking unintended modifications.

- **Thread Safety**:  
  - If multiple threads may modify the `ComboComponent` concurrently, external synchronization is required before calling `getItems()` or iterating its result.

- **Validity**:  
  - The reference remains valid only as long as the `ComboComponent` instance is alive and its `m_items` member is not reallocated (e.g., via a non‑const member function that modifies the vector).

- **Usage Constraints**:  
  - Do **not** attempt to modify the returned vector or its elements. To alter the items, use the appropriate mutator methods provided by `ComboComponent` (e.g., `addItem()`, `removeItem()`, `clearItems()`, etc.).
```

---

*Documentation generated for `ComboComponent::getItems`.*
```

# getItems

```markdown
# `FilesystemComboComponent::getItems`

---

## Overview

Retrieves the complete list of file‑system paths currently stored in the `FilesystemComboComponent`.  
This getter gives read‑only access to the internal collection of items (typically used to populate or inspect the contents of a combo box that displays file system entries).

---

## Declaration

```cpp
#include <vector>
#include <filesystem>

class FilesystemComboComponent
{
public:
    // …

    /// @brief Returns a const reference to the stored list of file system paths.
    std::vector<std::filesystem::path> const& getItems() const;

private:
    std::vector<std::filesystem::path> m_items;
    // …
};
```

---

## Parameters

This method does not accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | No parameters. |

---

## Returns

| Type                                                     | Description                                                                                           |
|:---------------------------------------------------------|:------------------------------------------------------------------------------------------------------|
| `std::vector<std::filesystem::path> const&`              | A const reference to the internal vector of `std::filesystem::path` objects. The caller may read or iterate, but not modify, this collection. |

---

## Exceptions / Errors

This function is non‑throwing.  
It simply returns a reference to an existing member variable and does not perform any operations that could fail.

---

## Examples

### Example 1: Iterating Over All Items

```cpp
#include <iostream>
#include <filesystem>

void printAllItems(const FilesystemComboComponent& combo)
{
    // Fetch the list of items
    const auto& items = combo.getItems();
    
    // Iterate and print each path
    for (const auto& p : items)
    {
        std::cout << p.string() << "\n";
    }
}

// Usage
// FilesystemComboComponent combo;
// ... (populate combo with some paths) ...
// printAllItems(combo);
```

### Example 2: Searching for a Specific File

```cpp
#include <algorithm>
#include <filesystem>
#include <iostream>

bool containsFile(const FilesystemComboComponent& combo, const std::filesystem::path& target)
{
    const auto& items = combo.getItems();
    
    // Use std::find to check if 'target' exists in the list
    auto it = std::find(items.begin(), items.end(), target);
    return (it != items.end());
}

// Usage
// FilesystemComboComponent combo;
// combo.addItem("/usr/local/bin/tool");
// // ...
// if (containsFile(combo, "/usr/local/bin/tool"))
//     std::cout << "Tool is in the list.\n";
// else
//     std::cout << "Tool not found.\n";
```

---

## Notes

- **Lifetime**: The returned reference remains valid as long as the `FilesystemComboComponent` instance exists and its internal `m_items` is not modified or reallocated.
- **Thread Safety**:  
  - Concurrent read access (multiple calls to `getItems()`) is safe if no other thread is modifying the component.  
  - Concurrent modification of `m_items` (e.g., adding/removing paths) is **not** thread‑safe without external synchronization.
- **Const correctness**: Because the method returns a `const&`, callers cannot alter the collection directly. To modify the items, use the component’s designated mutator methods (e.g., `addItem`, `removeItem`, etc.).
- **Performance**: Returning a reference avoids copying the entire vector, making this call efficient even for large lists of paths.
```

# getMax

# `FloatToggleComponent::getMax`

Retrieves the current maximum threshold value used by the `FloatToggleComponent`.

---

## Overview

The `getMax()` method returns the maximum (upper bound) float value that the `FloatToggleComponent` is configured to use for its toggle logic. This value typically represents the upper threshold in scenarios where the component toggles its state or behavior based on float ranges.

---

## Signature

```cpp
float getMax() const;
```

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                             |
|-------------|---------------------------------------------------------|
| `float`     | The current maximum threshold (`m_max`) of the component. |

---

## Exceptions / Errors

This method is guaranteed not to throw any exceptions. It performs a simple read of an internal member variable.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "FloatToggleComponent.h"
#include <iostream>

int main() {
    FloatToggleComponent comp;
    comp.setMin(0.0f);
    comp.setMax(10.5f);

    // Query the maximum threshold
    float upperBound = comp.getMax();
    std::cout << "Maximum threshold is: " << upperBound << std::endl;
    return 0;
}
```

**Output:**
```
Maximum threshold is: 10.5
```

---

### Example 2: Integrating with Toggle Logic

```cpp
#include "FloatToggleComponent.h"
#include <vector>
#include <algorithm>
#include <iostream>

void clampValues(const std::vector<float>& input, FloatToggleComponent& comp) {
    for (float val : input) {
        if (val > comp.getMax()) {
            std::cout << val << " exceeds max of " << comp.getMax() 
                      << " and will be clamped.\n";
        }
    }
}

int main() {
    FloatToggleComponent comp;
    comp.setMin(1.0f);
    comp.setMax(5.0f);

    std::vector<float> data = { 0.5f, 2.3f, 6.7f, 4.4f };
    clampValues(data, comp);
    return 0;
}
```

**Possible Output:**
```
6.7 exceeds max of 5 and will be clamped.
```

---

## Notes

- **Const Correctness**:  
  `getMax()` is a `const` member function, ensuring that calling it does not modify any internal state.

- **Default Value**:  
  If not explicitly set via `setMax()`, `m_max` may hold a default-initialized float value (commonly `0.0f`) depending on your constructor or initialization logic.

- **Thread Safety**:  
  Reading `m_max` through `getMax()` is generally safe; however, if another thread may concurrently write to `m_max` via `setMax()`, appropriate synchronization (e.g., mutex) should be used.

- **Precision Considerations**:  
  As with all floating-point values, be mindful of precision and rounding errors when comparing the returned maximum against other floats.

- **Encapsulation**:  
  Direct access to `m_max` is not provided; use `getMax()` and `setMax()` to enforce any invariants or side-effects associated with changing the component’s thresholds.

# getMax

```markdown
# `InputFloatComponent::getMax`

Retrieves the maximum allowed floating‑point value for this `InputFloatComponent`. This accessor provides read-only access to the internal `m_max` member, which defines the upper bound of the valid input range.

---

## Table of Contents

1. [Overview](#overview)  
2. [Syntax](#syntax)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`getMax` is a `const` member function of the `InputFloatComponent` class. It returns the current maximum value that has been configured for this component, allowing clients to query the upper bound of the valid input range without modifying any internal state.

---

## Syntax

```cpp
float InputFloatComponent::getMax() const;
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                                               |
|-------------|---------------------------------------------------------------------------|
| `float`     | The currently configured maximum input value (`m_max`) for this component. |

---

## Exceptions / Errors

- This function is guaranteed **not to throw** any exceptions.
- No error conditions are reported by `getMax`. It simply returns the stored member variable.

---

## Examples

### Example 1: Query and Print the Maximum Value

```cpp
#include <iostream>
#include "InputFloatComponent.h"

int main()
{
    InputFloatComponent slider;
    // Assume the default max was set internally or via setMax(...)
    float maxValue = slider.getMax();
    std::cout << "The maximum allowed value is: " << maxValue << std::endl;
    return 0;
}
```

### Example 2: Using getMax() in Input Validation

```cpp
#include <iostream>
#include "InputFloatComponent.h"

void validateInput(InputFloatComponent& comp, float userValue)
{
    float maxAllowed = comp.getMax();
    if (userValue > maxAllowed) {
        std::cerr << "Error: Value " << userValue 
                  << " exceeds the maximum of " << maxAllowed << std::endl;
    } else {
        std::cout << "Value " << userValue << " is within range." << std::endl;
    }
}

int main()
{
    InputFloatComponent input;
    input.setMax(100.0f);  // configure the upper bound
    validateInput(input, 120.5f);  // demonstration of error path
    validateInput(input,  42.0f);  // valid path
    return 0;
}
```

---

## Notes

- **Const-correctness**: Declared as `const`, so calling `getMax()` does not modify the component’s state.
- **Performance**: This is a trivial, inline accessor (O(1) time complexity, O(1) space complexity).  
- **Thread Safety**: Reading `m_max` is safe as long as no other thread modifies the component concurrently. If multi-threaded writes are possible, external synchronization is required.
- **Related Methods**:
  - `float InputFloatComponent::getMin() const;`
  - `void  InputFloatComponent::setMax(float maxValue);`
  - `void  InputFloatComponent::setMin(float minValue);`
- **Member Variable**: Internally, this function simply returns the value of `m_max`, which must have been initialized or set via `setMax(...)` prior to calling `getMax()`.

---
```

# getMax

```markdown
# `InputIntComponent::getMax()`

Retrieves the current upper bound (maximum allowed value) for the integer input component.

---

## Overview

`getMax` is a simple **getter** method on the `InputIntComponent` class that returns the maximum permissible integer value stored in the component. This is useful when you need to enforce or display the upper limit constraint for user input or when programmatically validating data.

---

## Declaration

```cpp
int InputIntComponent::getMax() const;
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Return Type | Description                                         |
| ----------- | --------------------------------------------------- |
| `int`       | The current maximum (upper bound) value (`m_max`) of this `InputIntComponent`. |

---

## Exceptions / Error Handling

This method does **not** throw any exceptions and performs no error checking. It solely returns the internal `m_max` member variable.

---

## Usage Examples

### Example 1: Displaying the maximum allowed value to the user

```cpp
#include <iostream>
#include "InputIntComponent.h"

int main() {
    InputIntComponent ageInput;
    ageInput.setRange(0, 120);  // Suppose this sets the min/max
    std::cout << "Please enter your age (0 – " << ageInput.getMax() << "): ";
    // ...
    return 0;
}
```

### Example 2: Validating user input against the maximum

```cpp
#include <iostream>
#include "InputIntComponent.h"

bool validateAge(int age, const InputIntComponent& ageComponent) {
    if (age > ageComponent.getMax()) {
        std::cerr << "Error: Age must not exceed " << ageComponent.getMax() << ".\n";
        return false;
    }
    return true;
}

int main() {
    InputIntComponent ageInput;
    ageInput.setRange(0, 150);
    
    int userAge = 200;  // Simulating bad input
    if (!validateAge(userAge, ageInput)) {
        // Handle invalid input...
    }
    
    return 0;
}
```

---

## Notes

- **Const Correctness**: The method is marked `const`, ensuring it does not modify any state of the object.
- **Inline Implementation**: Defined inline within the class source, so the call will likely be inlined by the compiler (zero-overhead getter).
- **Thread Safety**: As a read-only accessor, `getMax()` is thread-safe provided no concurrent writes to `m_max` occur.
- **Default Behavior**: If `m_max` is not explicitly set (e.g., via a constructor or a `setRange`/`setMax` method), it will contain whatever default or uninitialized value the underlying class sets—be sure to initialize `m_max` to a sensible default if relying on this getter.

---

*End of documentation for `InputIntComponent::getMax()`.*
```

# getMax

```markdown
# `IntToggleComponent::getMax` Method Documentation

## Signature
```cpp
int IntToggleComponent::getMax() const;
```

---

## Overview
Retrieves the upper bound (maximum allowed value) of this `IntToggleComponent`.  
An `IntToggleComponent` typically represents a UI control or internal component that can toggle between integer values in a defined range. The `getMax()` method provides read‑only access to the current maximum limit (`m_max`) of that range.

---

## Parameters
This method does not take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —            |

---

## Returns
| Return Type | Description |
|:-----------:|:-----------:|
| `int`       | The current maximum value (`m_max`) that this `IntToggleComponent` can toggle to. |

---

## Exceptions / Errors
This method is `noexcept`-safe in practice (does not throw). Since it simply returns a stored integer member, there are no runtime errors or exceptions thrown by `getMax()` itself.

---

## Examples

### Example 1: Displaying the maximum value in a console application
```cpp
#include <iostream>
#include "IntToggleComponent.h"

int main() {
    IntToggleComponent toggle(0, 10);  // hypothetical constructor: (min, max)
    std::cout << "Toggle maximum value is: " << toggle.getMax() << std::endl;
    // Output: Toggle maximum value is: 10
    return 0;
}
```

### Example 2: Validating user input against the component’s range
```cpp
#include <iostream>
#include "IntToggleComponent.h"

void processUserInput(int userInput, const IntToggleComponent& toggle) {
    if (userInput > toggle.getMax()) {
        std::cerr << "Error: Input (" << userInput 
                  << ") exceeds maximum allowed (" << toggle.getMax() << ").\n";
    } else {
        std::cout << "Input " << userInput << " is within the allowed range.\n";
    }
}

int main() {
    IntToggleComponent toggle(1, 5);
    processUserInput(7, toggle);
    // Error: Input (7) exceeds maximum allowed (5).
    return 0;
}
```

---

## Notes
- **Const‑correctness**: The method is declared `const`, guaranteeing it does not modify any member variables.
- **Thread safety**: If `m_max` can be modified concurrently (e.g., via `setMax()`), ensure proper synchronization. By itself, `getMax()` only reads the value.
- **Default value**: Unless explicitly set in the constructor or via a setter, `m_max` should have a well‑defined default. Verify initialization in the class constructor to avoid returning uninitialized data.
- **Range invariants**: It is assumed that the class maintains the invariant `m_min <= m_max`. Calls to `getMax()` rely on this invariant for correctness in any dependent logic.

---

*End of documentation for `IntToggleComponent::getMax`.*
```

# getMax

```markdown
# `SliderComponent::getMax`

Retrieves the current maximum value that the slider can take.

---

## Overview

The `getMax` method is a simple accessor that returns the upper limit (maximum value) of a slider component. This is typically used in GUI frameworks or custom UI modules to determine the highest allowable position or value of a slider control.

---

## Declaration

```cpp
float SliderComponent::getMax() const;
```

---

## Parameters

This method does not take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns

| Type  | Description                                      |
|:-----:|:-------------------------------------------------|
| float | The maximum value (`m_max`) that the slider can represent. |

---

## Exceptions / Errors

This function does **not** throw any exceptions and does not produce error codes. It simply returns the internally stored maximum slider value.

---

## Usage Examples

### Example 1: Basic retrieval of the maximum slider value

```cpp
#include "SliderComponent.hpp"
#include <iostream>

int main()
{
    SliderComponent slider;
    slider.setMax(100.0f);  // Assume there is a setter to configure the max
    float maxValue = slider.getMax();
    std::cout << "Slider maximum value is: " << maxValue << std::endl;
    return 0;
}
```

**Output:**
```
Slider maximum value is: 100
```

---

### Example 2: Adjusting UI elements based on the slider’s maximum

```cpp
#include "SliderComponent.hpp"
#include <vector>
#include <iostream>

// Suppose we have a set of visual tick marks that correspond to slider steps
void createSliderTicks(const SliderComponent& slider)
{
    float maxVal = slider.getMax();
    const int numTicks = 5;
    std::vector<float> tickMarks;
    
    for (int i = 0; i <= numTicks; ++i)
    {
        tickMarks.push_back((maxVal / numTicks) * i);
    }

    std::cout << "Tick marks: ";
    for (auto t : tickMarks)
        std::cout << t << " ";
    std::cout << std::endl;
}

int main()
{
    SliderComponent slider;
    slider.setMax(80.0f);
    createSliderTicks(slider);
    return 0;
}
```

**Possible Output:**
```
Tick marks: 0 16 32 48 64 80 
```

---

## Notes

- **Const Correctness**: The method is declared `const`, guaranteeing that calling `getMax()` does not modify the `SliderComponent`’s state.
- **Thread Safety**: If `m_max` can be modified from another thread (e.g., via `setMax`), ensure proper synchronization (mutex, atomic, etc.) around writes to `m_max` to avoid data races.
- **Precision**: The return type is `float`. If very high precision is required, consider using `double` or a fixed-point representation in your slider implementation.
- **Default Value**: Unless explicitly set via `setMax()`, `m_max` may be initialized to a default (e.g., `0.0f`) in the constructor. Check your constructor’s implementation to know the initial state.
- **Inheritance**: If `SliderComponent` is a base class, derived classes can override this method to apply additional logic (e.g., clamping, scaling).

---

*End of `getMax` documentation.*
```

# getMin

```markdown
# `FloatToggleComponent::getMin`

## Overview
Retrieves the current minimum threshold value stored in a `FloatToggleComponent` instance. This method is typically used to query the lower bound of the floating‑point range that the component uses when toggling or validating input values.

---

## Parameters
This method does not take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| _—_       | —    | _None_      |

---

## Returns
| Return Type | Description                                      |
|-------------|--------------------------------------------------|
| `float`     | The currently configured minimum threshold (`m_min`). |

---

## Exceptions / Errors
This accessor is `const` and does not perform any operations that can fail or throw. In typical use, it will never raise exceptions.

---

## Examples

### Example 1: Querying the default minimum threshold
```cpp
#include <iostream>
#include "FloatToggleComponent.h"

int main() {
    FloatToggleComponent toggle;
    std::cout << "Default minimum: " 
              << toggle.getMin() 
              << std::endl;
    return 0;
}
```

### Example 2: Comparing an input value against the minimum
```cpp
#include <iostream>
#include "FloatToggleComponent.h"

int main() {
    FloatToggleComponent toggle;
    toggle.setMin(0.25f);

    float userInput = 0.1f;
    if (userInput < toggle.getMin()) {
        std::cerr << "Error: input (" << userInput 
                  << ") is below the allowed minimum of " 
                  << toggle.getMin() << std::endl;
    } else {
        std::cout << "Input is within acceptable range." << std::endl;
    }

    return 0;
}
```

### Example 3: Asserting invariants in unit tests
```cpp
#include <cassert>
#include "FloatToggleComponent.h"

void testDefaultMinIsNonNegative() {
    FloatToggleComponent toggle;
    // The default minimum must never be negative
    assert(toggle.getMin() >= 0.0f);
}
```

---

## Notes
- **Const‑correctness**: This method is declared `const`, guaranteeing it does not modify the object's state.
- **Inline implementation**: Defined inline for minimal overhead, making it suitable for high-frequency calls (e.g., real‑time input processing).
- **No side effects**: Simply returns the stored member `m_min`; it has no dependencies on external state or dynamic allocation.
- **Threading**: If you access the same instance from multiple threads, ensure external synchronization when reading or writing `m_min` via other methods.
```


# getMin

# `InputFloatComponent::getMin`

Retrieves the minimum allowable value for an input-controlled floating‑point component.

---

## Overview

The `getMin` member function returns the lower bound (minimum) value that the `InputFloatComponent` will accept. This bound is typically used to validate user input, clamp values within an expected range, or provide UI hints (e.g., slider limits).

---

## Syntax

```cpp
float InputFloatComponent::getMin() const;
```

---

## Parameters

This method does **not** take any parameters.

---

## Returns

| Type  | Description                                  |
|-------|----------------------------------------------|
| `float` | The stored minimum value (`m_min`) for the component. |

---

## Exceptions / Errors

This function is `noexcept` by design—it simply returns a member variable and does not perform any operations that could fail or throw.

| Condition            | Exception       |
|----------------------|-----------------|
| Always               | None            |

---

## Examples

### 1. Basic Retrieval

```cpp
#include <iostream>
#include "InputFloatComponent.h"

int main() {
    InputFloatComponent slider(0.0f, 100.0f); // min = 0.0f, max = 100.0f
    float minValue = slider.getMin();
    
    std::cout << "Slider minimum value is: " << minValue << std::endl;
    // Output: Slider minimum value is: 0
    return 0;
}
```

### 2. Validating a User Input Against the Minimum

```cpp
#include <iostream>
#include "InputFloatComponent.h"

bool isAboveMinimum(const InputFloatComponent& comp, float userValue) {
    return userValue >= comp.getMin();
}

int main() {
    InputFloatComponent inputField(-50.0f, 50.0f);
    
    float userValue = -60.0f;
    if (!isAboveMinimum(inputField, userValue)) {
        std::cerr << "Error: Value " << userValue
                  << " is below the minimum allowed ("
                  << inputField.getMin() << ")." << std::endl;
    }
    // Output: Error: Value -60 is below the minimum allowed (-50).
    return 0;
}
```

---

## Notes

- **Implementation**:  
  The function simply returns the private member `m_min`. There is no additional logic, validation, or side-effects.
  
  ```cpp
  float InputFloatComponent::getMin() const {
      return m_min;
  }
  ```

- **Thread Safety**:  
  As a `const` accessor of a fundamental type, `getMin()` is inherently thread-safe **provided** no concurrent modifications to the object’s internal state (`m_min`) are made at the same time. If your application is multi-threaded and modifies the bounds, proper synchronization must be applied externally.

- **Usage Context**:  
  This method is most often paired with:
  - `getMax()` to obtain an upper bound.
  - Input validation routines to clamp or reject out-of-range values.
  - GUI libraries for setting slider/spinner control limits.

---  
*End of documentation*

# getMin

# `InputIntComponent::getMin`

Retrieves the lower bound (minimum allowed value) for the integer input component.

---

## Overview

The `getMin` member function returns the minimum permissible integer value (`m_min`) that this input component will accept. This is typically used in conjunction with input validation or UI rendering to inform users (or other parts of the program) of the lower bound constraint.

---

## Declaration

```cpp
int InputIntComponent::getMin() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| —         | —    | —           |

---

## Returns

| Return Type | Description                                            |
| ----------- | ------------------------------------------------------ |
| `int`       | The stored minimum (lower bound) value for this input. |

---

## Exceptions / Errors

This function is guaranteed not to throw exceptions:

- **Exception guarantees**: _`noexcept` (by design, as it only returns a member variable)._

---

## Examples

Below are two common usage scenarios for `getMin()`.

### Example 1: Querying the Bound for Validation

```cpp
#include "InputIntComponent.h"
#include <iostream>

int main() {
    // Suppose we construct the component with a minimum of 10 and maximum of 100
    InputIntComponent ageInput(10, 100);
    
    // Display the minimum value constraint to the user
    std::cout << "Please enter an age between "
              << ageInput.getMin() << " and " << ageInput.getMax() << ".\n";
              
    // ... (rest of input-handling logic)
    return 0;
}
```

### Example 2: Adjusting Runtime Behavior Based on Minimum Value

```cpp
#include "InputIntComponent.h"
#include <vector>
#include <algorithm>

// Filter a list of scores, keeping only those >= the component's minimum
std::vector<int> filterScores(const InputIntComponent& scoreFilter,
                              const std::vector<int>& scores) {
    std::vector<int> result;
    int threshold = scoreFilter.getMin();
    
    std::copy_if(scores.begin(), scores.end(),
                 std::back_inserter(result),
                 [threshold](int s) { return s >= threshold; });
                 
    return result;
}

int main() {
    InputIntComponent scoreFilter(50, 100);
    std::vector<int> rawScores = {45, 67, 89, 50, 32, 76};

    auto validScores = filterScores(scoreFilter, rawScores);
    // validScores == {67, 89, 50, 76}
    
    return 0;
}
```

---

## Notes

- **Inline & `const`**  
  This accessor is typically inlined for performance, and the `const` qualifier ensures it does not modify any class members.
- **Member Variable**  
  The returned value is stored in the private member variable `m_min`, which is usually set during construction or via a setter method (`setMin(int)`).
- **Complexity**  
  Runs in constant time, **O(1)**.
- **Thread Safety**  
  If multiple threads only call `getMin()` (and other const methods) without modifying the component, the operation is thread-safe. However, concurrent writes to `m_min` from other threads would require external synchronization.
- **Default Value**  
  If `m_min` is not explicitly initialized in the constructor, its default value depends on the class’s initialization logic (commonly zero or an explicitly provided value). Always ensure you construct the component with well-defined bounds.

---

*End of documentation for `InputIntComponent::getMin`*

# getMin

# `IntToggleComponent::getMin` Documentation

## Overview

Retrieves the current minimum integer value (`m_min`) that this `IntToggleComponent` instance allows or enforces. This accessor is a `const` member function and does not modify any internal state.

---

## Parameters

This function does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters |

---

## Returns

| Return Type | Description                                         |
|-------------|-----------------------------------------------------|
| `int`       | The current minimum allowable value (`m_min`).     |

---

## Exceptions / Errors

This method is guaranteed **not** to throw any exceptions under normal operation. It simply returns a stored integer.

---

## Examples

### Example 1: Basic Retrieval

```cpp
#include "IntToggleComponent.h"
#include <iostream>

int main() {
    // Construct an IntToggleComponent with a range [0, 10].
    IntToggleComponent toggle(0, 10);

    // Retrieve and print the minimum value.
    int minValue = toggle.getMin();
    std::cout << "The minimum value is: " << minValue << std::endl;
    // Expected output: "The minimum value is: 0"

    return 0;
}
```

### Example 2: Using getMin in a Range Check

```cpp
#include "IntToggleComponent.h"
#include <cassert>

void ensureWithinRange(const IntToggleComponent& comp, int value) {
    int minAllowed = comp.getMin();
    int maxAllowed = comp.getMax();  // Assume getMax() exists.

    assert(value >= minAllowed && value <= maxAllowed &&
           "Value is outside the allowed range!");
}

int main() {
    IntToggleComponent toggle(-5, 5);

    // Value 0 is within [-5, 5], no assertion failure.
    ensureWithinRange(toggle, 0);

    // Uncommenting the following line will trigger the assertion:
    // ensureWithinRange(toggle, 10);

    return 0;
}
```

---

## Notes

- **Implementation simplicity**:  
  The function is implemented as a one-liner for maximum efficiency:
  ```cpp
  int IntToggleComponent::getMin() const { return m_min; }
  ```
- **Const-correctness**:  
  Declared `const`, guaranteeing that calling this accessor will not modify the object’s state.
- **Thread-safety**:  
  Reading a plain `int` member is inherently thread-safe as long as no other thread is concurrently modifying `m_min`. If you require concurrent writes, additional synchronization is needed.
- **Usage context**:  
  Typically paired with a `setMin(int)` or constructor that defines `m_min`, and often used alongside a corresponding `getMax()` to enforce valid value ranges in UI components or business logic checks.

# getMin

```markdown
# `SliderComponent::getMin`

Retrieves the minimum value currently set on a slider component.

---

## Overview

The `getMin` member function returns the slider’s minimum boundary value (`m_min`). This is useful for querying the lower limit of the slider’s range (e.g., when enforcing constraints or displaying the valid range to the user). As a `const` method, it guarantees not to modify the state of the `SliderComponent` instance.

---

## Prototype

```cpp
float getMin() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------|
| —    | —    | —           |

---

## Returns

| Type  | Description                                              |
|:-----:|:----------------------------------------------------------|
| float | The current minimum value (`m_min`) of the slider range.  |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions nor produce errors under normal usage. It simply returns an internal member variable.

---

## Examples

### Example 1: Basic retrieval

```cpp
#include "SliderComponent.h"
#include <iostream>

int main()
{
    SliderComponent volumeSlider;
    volumeSlider.setRange(0.0f, 1.0f);  // Suppose this sets m_min=0.0f and m_max=1.0f
    float minVal = volumeSlider.getMin();
    std::cout << "Volume slider minimum is: " << minVal << std::endl;
    return 0;
}
```

### Example 2: Validating user input against slider range

```cpp
#include "SliderComponent.h"
#include <iostream>

void adjustSlider(SliderComponent& slider, float newValue)
{
    float minAllowed = slider.getMin();
    float maxAllowed = slider.getMax();  // Assume getMax() is implemented similarly.

    if (newValue < minAllowed || newValue > maxAllowed)
    {
        std::cerr << "Error: Value " << newValue
                  << " is outside the allowed range ["
                  << minAllowed << ", " << maxAllowed << "].\n";
        return;
    }

    slider.setValue(newValue);
    std::cout << "Slider successfully set to " << newValue << std::endl;
}

int main()
{
    SliderComponent brightnessSlider;
    brightnessSlider.setRange(0.2f, 0.8f);
    adjustSlider(brightnessSlider, 0.05f);  // Demonstrates range check
    return 0;
}
```

---

## Notes

- **Const correctness**: Marked as `const`, ensuring it does not modify any member variables.
- **Inline nature**: Defined directly within the class body (or header), this method is a prime candidate for inlining by the compiler for zero-overhead access.
- **Member variable**: Returns the private member `m_min`. Ensure `m_min` is initialized (e.g., via constructor or `setRange`) before calling `getMin()`.
- **Thread safety**: Reading a simple `float` member is typically atomic on most platforms, but if your application is multithreaded and `m_min` can change concurrently, consider external synchronization (mutexes, atomic variables, etc.).

---

*Document generated by Code Documentation Toolchain.*
```

# getOptions

```markdown
# `ToggleComponent::getOptions`

---

## Overview

Retrieves the internal `MenuTab` instance that holds the options (toggles, checkboxes, submenus, etc.) for this `ToggleComponent`. This accessor method returns a raw pointer to the stored `MenuTab`, allowing clients to query or manipulate the menu options.

---

## Syntax

```cpp
MenuTab* ToggleComponent::getOptions() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type       | Description                                                                                           |
|------------|-------------------------------------------------------------------------------------------------------|
| `MenuTab*` | A raw pointer to the current `MenuTab` object owned by this `ToggleComponent`. Returns `nullptr` if no options have been set. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any C++ exceptions.  
However, clients **must** check for a `nullptr` return value before dereferencing the pointer.

---

## Examples

Below are two common usage scenarios for `getOptions()`:

### Example 1: Basic Retrieval and Inspection

```cpp
#include "ToggleComponent.hpp"
#include "MenuTab.hpp"

void inspectOptions(const ToggleComponent& toggler) {
    // Retrieve the MenuTab containing toggle options
    MenuTab* options = toggler.getOptions();
    
    if (options) {
        // Print out the number of items in the menu tab
        std::cout << "Number of options: " 
                  << options->getItemCount() 
                  << std::endl;
    } else {
        std::cout << "No options have been configured for this component." 
                  << std::endl;
    }
}
```

### Example 2: Modifying an Option Entry

```cpp
#include "ToggleComponent.hpp"
#include "MenuTab.hpp"
#include "ToggleOption.hpp"

void enableDebugToggle(ToggleComponent& toggler) {
    MenuTab* options = toggler.getOptions();
    if (!options) {
        // Lazily create the options tab if it does not exist
        toggler.setOptions(std::make_unique<MenuTab>("Debug Options"));
        options = toggler.getOptions();
    }

    // Add or find an existing debug toggle and enable it
    auto debugToggle = options->findOption<ToggleOption>("EnableDebug");
    if (!debugToggle) {
        debugToggle = std::make_shared<ToggleOption>("EnableDebug", false);
        options->addOption(debugToggle);
    }
    debugToggle->setValue(true);
}
```

---

## Notes

- **Ownership**: Internally, `ToggleComponent` holds its `MenuTab` in a `std::unique_ptr<MenuTab>`. Calling `getOptions()` returns a **non-owning** raw pointer. Do **not** delete this pointer or store it beyond the lifetime of the `ToggleComponent`.
- **Thread Safety**: This accessor is not thread‑safe if the underlying `MenuTab` is being modified concurrently. Synchronize externally if using in a multithreaded context.
- **Const-Correctness**: Since `getOptions()` is declared `const`, you may only call non-modifying methods on `MenuTab`. To modify the options, use the non-const overload or another mutator.
- **Null Checks**: Always check for a `nullptr` return before using the pointer to avoid dereferencing invalid memory.

---
```

# getSearchBuffer

```markdown
# `FilesystemComboComponent::getSearchBuffer`

Retrieve direct access to the internal search buffer of a `FilesystemComboComponent`. This buffer typically holds the current text filter/search string used by the component to narrow down or highlight file entries.

---

## Overview

```cpp
std::string* FilesystemComboComponent::getSearchBuffer();
```

- **Purpose**: Expose a modifiable pointer to the internal `m_searchBuffer` string.
- **Use Case**: Allows external code to read, set or append to the search/filter string for a file‑browsing combo box or tree view.

---

## Parameters

This method takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type      | Description                                                                                 |
|------------------|---------------------------------------------------------------------------------------------|
| `std::string*`   | Pointer to the internal `m_searchBuffer` member. Never returns `nullptr` (always valid).    |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It simply returns the address of an existing member variable.

| Condition        | Exception / Error | Description                                   |
|------------------|-------------------|-----------------------------------------------|
| —                | —                 | No error conditions; the pointer is always valid.|

---

## Examples

### 1. Pre‑populating the search buffer

```cpp
FilesystemComboComponent combo;
std::string* searchPtr = combo.getSearchBuffer();

// Set an initial filter before showing the component
*searchPtr = "log_2023";
combo.refresh();  // hypothetical method to re-render or re-populate
```

### 2. Appending user‑typed characters

```cpp
FilesystemComboComponent combo;

// Simulate user pressing keys to build a search string
for (char c : std::string("backup_01")) {
    combo.getSearchBuffer()->push_back(c);
}
combo.refresh();  // apply the new filter dynamically
```

---

## Notes

- **Direct Access**: Because this returns a raw pointer to an internal member, clients can both read and modify the buffer freely.  
- **Lifetime**: The returned pointer remains valid only as long as the owning `FilesystemComboComponent` instance exists and its `m_searchBuffer` is not reallocated or moved by a future change to the class layout.
- **Thread Safety**: Not thread‑safe; concurrent reads/writes from multiple threads must be externally synchronized.
- **Alternative Designs**:  
  - If only read-access is needed, consider adding a `const std::string& getSearchBuffer() const;`.  
  - If mutation should be controlled, use setter methods or a signal/slot approach rather than exposing the raw pointer.

---
```

# getSettings

```markdown
# `LabelSettingsComponent::getSettings`

```cpp
labels::LabelSettings* LabelSettingsComponent::getSettings() const;
```

## Overview
Retrieves the internal `LabelSettings` instance managed by the `LabelSettingsComponent`.  
This accessor provides read (and potentially write) access to the settings that control label appearance, layout, and behavior.

---

## Parameters
This method does not accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns
**`labels::LabelSettings*`**  
A raw pointer to the current `LabelSettings` object.  
- If the component has been properly initialized, this pointer will be non-null.  
- If no settings have been set (or if they have been cleared), this pointer may be `nullptr`.

---

## Exceptions / Errors
This function itself does **not** throw any C++ exceptions.  
However, callers must guard against a null return value:
- Dereferencing a null pointer will lead to undefined behavior.
- There is no internal error logging; null-checks are the caller’s responsibility.

---

## Examples

### Example 1: Safe read access
```cpp
#include "LabelSettingsComponent.h"
#include <iostream>

void printFontSize(const LabelSettingsComponent& component) {
    // Obtain the settings pointer
    labels::LabelSettings* settings = component.getSettings();
    if (settings) {
        // Read a property
        int size = settings->getFontSize();
        std::cout << "Current label font size: " << size << '\n';
    } else {
        std::cerr << "LabelSettings not initialized.\n";
    }
}
```

### Example 2: Modifying settings
```cpp
#include "LabelSettingsComponent.h"

void increaseLabelMargin(LabelSettingsComponent& component, int extraMargin) {
    // Access the settings
    if (auto* settings = component.getSettings()) {
        // Update the label margin
        settings->setMargin(settings->getMargin() + extraMargin);
    }
    // If settings is null, silently do nothing or log as needed
}
```

---

## Notes
- **Ownership**:  
  The `LabelSettingsComponent` retains ownership of the returned pointer. **Do not** delete or free it manually.
- **Lifetime**:  
  Once the `LabelSettingsComponent` is destroyed or reconfigured, the pointer becomes invalid. Avoid storing it beyond the component’s lifetime.
- **Thread Safety**:  
  - The getter itself is marked `const`, but it does **not** guarantee thread-safe access to the underlying `LabelSettings`.  
  - If multiple threads read or write settings concurrently, external synchronization (e.g., mutexes) is required.
- **Null Safety**:  
  Always perform a null-check before accessing returned settings to prevent undefined behavior.
```


# getState

# `FloatToggleComponent::getState`

Retrieves the current on/off state of this float‐toggle component from the underlying storage or UI state system.

---

## Overview

The `getState` method returns a Boolean value indicating whether the toggle associated with this `FloatToggleComponent` is currently on (`true`) or off (`false`). Internally, it constructs a unique key by appending `".toggle"` to the component’s identifier, then delegates to a generic `get_value` function to fetch the stored state (or fall back to a default).

---

## Syntax

```cpp
bool FloatToggleComponent::getState() const;
```

---

## Parameters

This method takes **no** explicit parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| — | — | — |

> **Note:** Internally, the method uses:
> - `this->getId()` — to fetch the component’s unique identifier.
> - `m_noSave` — a boolean member flag indicating whether to skip saving the default value back to storage when none is present.

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `bool`      | The current toggle state:<br/>• `true` if the toggle is on.<br/>• `false` if the toggle is off or not yet set (defaults to `false`). |

---

## Exceptions / Errors

While `getState` itself does not explicitly throw, underlying calls **may** propagate exceptions:

| Source | Exception Type         | When It Occurs |
|:------:|:-----------------------|:--------------:|
| `fmt::format` | `fmt::format_error` | If the format string (e.g., `"{0}.toggle"`) is invalid. |
| `get_value`   | Implementation‑specific exceptions (e.g., `std::runtime_error`) | If the stored data cannot be retrieved or cast to `bool`. |

---

## Examples

### 1. Basic Usage

```cpp
#include "FloatToggleComponent.h"

// Assume we have a toggle component with ID "render.antiAliasing"
FloatToggleComponent aaToggle(/*id=*/"render.antiAliasing", /*noSave=*/false);

// Query the current state
bool isAntiAliasingOn = aaToggle.getState();

if (isAntiAliasingOn) {
    std::cout << "Anti-aliasing is enabled.\n";
} else {
    std::cout << "Anti-aliasing is disabled.\n";
}
```

### 2. Conditional Logic in a GUI Loop

```cpp
void renderSettingsUI() {
    static FloatToggleComponent vsyncToggle("graphics.vsync", /*noSave=*/false);

    // Display the toggle and read its state
    bool vsyncOn = vsyncToggle.getState();
    ImGui::Checkbox("VSync", &vsyncOn);

    // Save the new state if it changed
    if (vsyncOn != vsyncToggle.getState()) {
        vsyncToggle.setState(vsyncOn);
    }
}
```

---

## Notes

- **Key Naming Convention**  
  The storage key is built as `"<component-id>.toggle"`. For example, an ID of `"audio.mute"` maps to the key `"audio.mute.toggle"` in the underlying store.
- **Default Value**  
  If no prior value is stored, the default returned is `false`. The `m_noSave` flag determines whether this default is **also** written back to storage or not.
- **Thread Safety**  
  Ensure that calls to `getState()` (and the complementary `setState()`) are synchronized if your application accesses toggles from multiple threads.
- **Performance**  
  Retrieving a simple boolean is cheap; however, if your `get_value` backend involves file I/O or inter-process communication, consider caching or batching reads for high-frequency calls.
- **Complementary API**  
  To update the toggle state, use the corresponding setter:
  ```cpp
  void FloatToggleComponent::setState(bool newState);
  ```

---

*Documentation generated for `FloatToggleComponent::getState()` on demand.*

# getState

# `IntToggleComponent::getState`

Retrieves the current on/off (boolean) state of an `IntToggleComponent`. Internally, it queries a persisted storage (or configuration) entry keyed by the component’s identifier suffixed with `.toggle`. If no prior value exists—or if saving is disabled—the method returns the specified default (`false`).

---

## Declaration

```cpp
bool IntToggleComponent::getState() const;
```

---

## Overview

`getState` is a `const`‑qualified member function that:

1. Constructs a unique storage key in the form `"<componentId>.toggle"` by calling `this->getId()`.
2. Invokes a helper `get_value(...)`, supplying:
   - The formatted key (`"{id}.toggle"`).
   - A default fallback value (`false`).
   - A flag (`m_noSave`) indicating whether to persist a default on first read.

This design ensures that each toggle component can remember its state across sessions (unless persistence is explicitly disabled).

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type   | Description                                                                 |
|--------|-----------------------------------------------------------------------------|
| `bool` | `true` if the toggle is currently **on/active**; `false` if it is **off** or if no saved value exists. |

---

## Exceptions / Errors

Although `getState` itself does not explicitly throw, it may propagate exceptions from its underlying calls:

| Exception Type           | When It Occurs                                                                                                                                                            |
|---------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `fmt::format_error`       | If `fmt::format` fails due to an invalid format string or mismatched arguments.                                                                                             |
| `std::runtime_error`      | If the internal `get_value` implementation throws—for example, on I/O failures, deserialization errors, or other storage‑related problems.                                  |

> **Note:** The exact exception types depend on your project’s `get_value` implementation and the version of the `fmt` library in use.

---

## Examples

### Example 1: Basic Toggle Query

```cpp
#include "IntToggleComponent.hpp"
#include <iostream>

int main()
{
    // Create a toggle component with a unique ID "ui.darkMode"
    IntToggleComponent darkModeToggle("ui.darkMode");

    // Retrieve the current state (defaults to false if not yet set)
    bool isDarkModeOn = darkModeToggle.getState();

    std::cout << "Dark Mode is " 
              << (isDarkModeOn ? "Enabled" : "Disabled") 
              << std::endl;

    return 0;
}
```

### Example 2: Conditional Behavior Based on Toggle State

```cpp
#include "IntToggleComponent.hpp"
#include "Logger.hpp"

void initializeLogging()
{
    // The component ID "app.debugLogging" will map to key "app.debugLogging.toggle"
    IntToggleComponent debugToggle("app.debugLogging");

    // Turn on DEBUG level logging if the toggle was previously set
    if (debugToggle.getState()) {
        Logger::instance().setLevel(LogLevel::DEBUG);
    } else {
        Logger::instance().setLevel(LogLevel::INFO);
    }
}

int main()
{
    initializeLogging();
    Logger::instance().info("Application started");
    // ...
}
```

### Example 3: Skipping Persistence (NoSave Mode)

```cpp
#include "IntToggleComponent.hpp"

// Somewhere in your setup you disable saving
// (e.g. for a read‑only configuration or demo mode)
IntToggleComponent demoToggle("demo.featureX");
demoToggle.setNoSave(true);  // assume a setter for m_noSave exists

// This call will return the default (false) and will NOT write it back to storage
bool featureEnabled = demoToggle.getState();
```

---

## Notes

- **Key Format**  
  The storage key is always `"<componentId>.toggle"`. Ensure `getId()` returns a unique, valid identifier to avoid key collisions.

- **Default Value**  
  The second argument to `get_value` is `false`. If no persisted value is found, clients will observe `false` unless the toggle was previously set to `true`.

- **`m_noSave` Flag**  
  When `m_noSave == true`, `get_value` reads but does **not** write the default back on a cache‐miss. Use this mode for read‑only or transient toggles.

- **Thread Safety**  
  If multiple threads access the same storage key concurrently, ensure your `get_value` implementation is thread‑safe, or protect calls to `getState()` accordingly.

- **Error Handling**  
  Wrap calls to `getState()` in try/catch blocks if your application must gracefully handle storage or formatting errors:

  ```cpp
  try {
      bool state = myToggle.getState();
      // ...
  }
  catch (const std::exception& ex) {
      LOG_ERROR("Failed to retrieve toggle state: {}", ex.what());
  }
  ```

---

*End of documentation for `IntToggleComponent::getState`.*

# getTitle

```markdown
# `ButtonComponent::getTitle`

Retrieves the current title (label) of a `ButtonComponent` instance.

---

## Overview

`getTitle` is a simple, constant accessor that returns the text label associated with a `ButtonComponent`. It provides read-only access to the internal `m_title` member without making a copy, allowing efficient interrogation of the button’s title.

---

## Declaration

```cpp
// In ButtonComponent.hpp
class ButtonComponent {
public:
    /// Returns the button’s title (label).
    std::string const& getTitle() const;
private:
    std::string m_title;
    // … other members …
};
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| —         | —    | —           |

---

## Returns

| Return Type                  | Description                                                                                      |
| :--------------------------- | :----------------------------------------------------------------------------------------------- |
| `std::string const&`         | A constant reference to the internal string (`m_title`) that holds the button’s title/label.    |

---

## Exceptions / Error Handling

This function is guaranteed not to throw any exceptions:

- It merely returns a reference to an existing `std::string` member.
- The returned reference is valid as long as the `ButtonComponent` object remains alive and its `m_title` member is not modified (or destroyed).

---

## Usage Examples

### Example 1: Basic Retrieval and Printing

```cpp
#include <iostream>
#include "ButtonComponent.hpp"

int main() {
    ButtonComponent myButton;
    // Suppose there is a setter method or constructor that sets m_title:
    myButton.setTitle("Submit");

    // Retrieve and print the title
    std::cout << "Button label: " << myButton.getTitle() << std::endl;
    return 0;
}
```

**Output:**
```
Button label: Submit
```

---

### Example 2: Using `getTitle()` in a UI Layout Manager

```cpp
#include <vector>
#include <string>
#include "ButtonComponent.hpp"

void populateMenu(const std::vector<ButtonComponent>& buttons) {
    for (const auto& button : buttons) {
        // Use the title for layout logic, tooltips, logging, etc.
        std::string titleCopy = button.getTitle(); // copy if needed
        // e.g. log the button title
        logInfo("Adding button to menu: " + titleCopy);
        // do layout work...
    }
}

int main() {
    ButtonComponent play("Play");
    ButtonComponent settings("Settings");
    ButtonComponent exit("Exit");

    std::vector<ButtonComponent> menuButtons = { play, settings, exit };
    populateMenu(menuButtons);

    return 0;
}
```

---

## Notes

- **Const‐correctness**: Because `getTitle()` is marked as `const`, it can be called on const or non-const instances of `ButtonComponent`.
- **Efficiency**: Returns a `const&` to avoid copying the string. If you need a standalone copy (e.g., to modify it or extend its lifetime beyond the component’s), explicitly copy it into a new `std::string`.
- **Lifetime**: The reference remains valid only as long as the original `ButtonComponent` object (and its internal `m_title`) exists and is not modified in a way that invalidates references (e.g., via `std::string` reallocation on assignment to a longer title).
- **Thread Safety**: If multiple threads access the same `ButtonComponent` instance, synchronization is required if any thread may modify `m_title` concurrently.
```


# getTitle

# `getTitle`

```cpp
std::string const& ColorComponent::getTitle() const;
```

---

## Overview

Retrieves the human‑readable title (label) associated with this `ColorComponent`.  
This accessor provides a `const` reference to the internal string holding the title, avoiding an unnecessary copy and preserving encapsulation.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type                     | Description                                                  |
|:------------------------:|:-------------------------------------------------------------|
| `std::string const&`     | A read‑only reference to the component’s title (`m_title`).  |

---

## Exceptions / Errors

This function does **not** throw any exceptions under normal operation:

- It merely returns an internal `const` reference.
- No dynamic allocation, I/O or other fallible operations are performed.

---

## Examples

### Example 1: Basic Title Retrieval

```cpp
#include <iostream>
#include "ColorComponent.hpp"  // Assume this header defines ColorComponent

int main()
{
    // Suppose there's a constructor taking (title, colorValue)
    ColorComponent background("Background Color", 0xFFFFFF);
    
    // Retrieve and print the title
    std::cout << "Component title: " << background.getTitle() << std::endl;
    // Output: Component title: Background Color

    return 0;
}
```

### Example 2: Using Title in a Color Picker UI

```cpp
#include <vector>
#include "ColorComponent.hpp"
#include "ColorPickerUI.hpp"

void populateColorListUI(ColorPickerUI& ui, 
                         const std::vector<ColorComponent>& components)
{
    for (const auto& comp : components)
    {
        // Display each component’s title in the UI list
        ui.addListItem(comp.getTitle(), comp.getValue());
    }
}

// ...

// Elsewhere in the application setup:
std::vector<ColorComponent> palette = {
    { "Primary Red",   0xFF0000 },
    { "Lime Green",    0x00FF00 },
    { "Ocean Blue",    0x0000FF }
};

ColorPickerUI colorPicker;
populateColorListUI(colorPicker, palette);
colorPicker.show();
```

---

## Notes

- **Performance:**  
  - Returns a `const` reference, so no heap allocation or string copying occurs on each call.  
  - Typical call complexity is **O(1)**.

- **Safety & Lifetime:**  
  - The returned reference remains valid as long as the `ColorComponent` instance is alive and its `m_title` is not modified or destroyed.  
  - Do **not** store the reference beyond the lifetime of the original `ColorComponent`.

- **Thread‑safety:**  
  - As a `const` method, it is safe to call concurrently from multiple threads provided no other thread mutates the same `ColorComponent` instance.

- **Encapsulation:**  
  - Direct access to the internal `m_title` member is prevented; callers cannot modify the title through this accessor.
  
---

*End of documentation for `ColorComponent::getTitle`.*

# getTitle

# `ComboComponent::getTitle`

```cpp
// Declaration in ComboComponent.hpp
std::string const& getTitle() const;
```

---

## Overview

`getTitle` is a simple accessor (getter) member function of the `ComboComponent` class. It provides read-only access to the component’s internal title string (`m_title`) without making a copy, enabling efficient retrieval of the title for display, comparison, logging, or other purposes.

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This function does not accept any arguments. |

---

## Returns

| Return Type            | Description                                                                                         |
|------------------------|-----------------------------------------------------------------------------------------------------|
| `std::string const&`   | A constant reference to the component’s internal title (`m_title`). The caller must **not** modify this reference. |

---

## Exceptions / Errors

This method does **not** throw any exceptions and has no error conditions of its own. It simply returns a reference to an existing member variable.

---

## Examples

### Example 1: Basic Retrieval and Printing

```cpp
#include <iostream>
#include "ComboComponent.hpp"

int main()
{
    ComboComponent combo;
    combo.setTitle("Main Menu Combo");

    // Retrieve and print the title
    std::cout << "Combo title: " << combo.getTitle() << std::endl;
    return 0;
}
```

**Output:**
```
Combo title: Main Menu Combo
```

---

### Example 2: Using in Conditional Logic

```cpp
#include <algorithm>
#include <iostream>
#include "ComboComponent.hpp"

bool isHelpCombo(const ComboComponent& combo)
{
    // Compare the title (case-sensitive) against a known string
    return combo.getTitle() == "Help Options";
}

int main()
{
    ComboComponent combo1;
    combo1.setTitle("Help Options");

    ComboComponent combo2;
    combo2.setTitle("Settings");

    std::cout << std::boolalpha;
    std::cout << "combo1 is Help combo? " << isHelpCombo(combo1) << std::endl;
    std::cout << "combo2 is Help combo? " << isHelpCombo(combo2) << std::endl;
    return 0;
}
```

**Output:**
```
combo1 is Help combo? true
combo2 is Help combo? false
```

---

## Notes

- **Const Reference Return**  
  By returning a `const&` instead of a copy, this method avoids additional heap allocations and string copying, providing better performance when the title string is large.

- **Lifetime Consideration**  
  The returned reference is valid **only** as long as the `ComboComponent` instance (and its `m_title` member) remains alive and unmodified. Do **not** store the reference beyond the lifetime of the component.

- **Thread Safety**  
  This accessor is thread‑safe for concurrent reads only if no other thread is modifying `m_title`. If you have multiple threads, ensure proper synchronization when writing to the component’s title.

- **Const-Correctness**  
  Being a `const` member function, `getTitle()` can be invoked on both `const` and non-`const` instances of `ComboComponent`.

- **Copying the Title**  
  If you need a mutable copy of the title, assign the returned reference to a new `std::string`:
  ```cpp
  std::string mutableTitle = combo.getTitle();
  mutableTitle += " (edited)";
  ```
  
---  
*End of Documentation*

# getTitle

```markdown
# `FilesystemComboComponent::getTitle`

Retrieves the title string of a `FilesystemComboComponent` instance.

---

## Overview

The `getTitle` member function provides read-only access to the internal title of a `FilesystemComboComponent` object. It returns a constant reference to the underlying `std::string` that represents the component’s title. This allows callers to inspect the title without making an extra copy of the string, ensuring efficient access.

---

## Declaration

```cpp
class FilesystemComboComponent {
public:
    /// Returns the title of the FilesystemComboComponent.
    std::string const& getTitle() const;
private:
    std::string m_title;
};
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Return Value

| Type                 | Description                                                                 |
|----------------------|-----------------------------------------------------------------------------|
| `std::string const&` | A constant reference to the component’s internal title string (`m_title`). |

**Lifetime Guarantee:**  
The returned reference remains valid as long as the `FilesystemComboComponent` instance is alive and its `m_title` member is not modified or the component destroyed.

---

## Exceptions / Errors

This function is nothrow-qualified in practice:

- It does **not** allocate memory.
- It does **not** throw any standard or custom exceptions.
- It has no error conditions.

---

## Examples

### Example 1: Simple Retrieval and Display

```cpp
#include <iostream>
#include "FilesystemComboComponent.hpp"

int main() {
    FilesystemComboComponent combo;
    // Suppose there's a method to set the title:
    combo.setTitle("Select Output Directory");

    // Retrieve and print the title
    const std::string& title = combo.getTitle();
    std::cout << "Current component title: " << title << std::endl;
    return 0;
}
```

### Example 2: Using `getTitle` in a GUI Update Loop

```cpp
#include <vector>
#include "FilesystemComboComponent.hpp"

// Pseudo-code for a GUI framework update
void updateWindowTitle(FilesystemComboComponent& component) {
    // Fetch the current component title and set it as the window title
    window.setTitle(component.getTitle());
}

int main() {
    FilesystemComboComponent filePicker;
    filePicker.setTitle("Open Project Folder");

    // In the application’s main loop, keep the window title in sync
    while (app.isRunning()) {
        updateWindowTitle(filePicker);
        app.processEvents();
    }
    return 0;
}
```

---

## Notes

- **Performance**:  
  Returning a const reference avoids an extra string copy, making it suitable for performance‑sensitive code.
- **Thread Safety**:  
  This method is thread‑safe for concurrent reads, provided no other thread is modifying the same `FilesystemComboComponent` instance or its `m_title`. If mutable access (e.g., `setTitle`) occurs concurrently, external synchronization is required.
- **Immutability**:  
  Because the reference is `const`, callers cannot modify the internal `m_title`. To change the title, use the component’s appropriate setter (e.g., `setTitle`).
- **Lifetime**:  
  Be careful not to store the returned reference beyond the lifetime of the `FilesystemComboComponent` instance; doing so results in a dangling reference.

---

*Document generated on YYYY‑MM‑DD by [Your Name/Team].*
```

# getTitle

```markdown
# `FloatToggleComponent::getTitle`

---

## Overview

`getTitle` is a simple, constant getter that provides read‑only access to the internal title of a `FloatToggleComponent`. By returning a `const std::string&`, it avoids the overhead of copying the title while ensuring the caller cannot modify the component’s internal state.

```cpp
// Declaration (in FloatToggleComponent.hpp)
class FloatToggleComponent
{
public:
    // ...
    std::string const& getTitle() const;
    // ...
};

// Definition (in FloatToggleComponent.cpp)
std::string const& FloatToggleComponent::getTitle() const
{
    return m_title;
}
```

---

## Parameters

This member function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type           | Description                                                                 |
|-----------------------|-----------------------------------------------------------------------------|
| `const std::string&`  | A constant reference to the internal title (`m_title`) of the component.    |

The returned reference remains valid as long as the `FloatToggleComponent` instance is alive and its `m_title` member is not modified or destroyed.

---

## Exceptions / Errors

- **No exceptions thrown by design.**  
  This function simply returns a reference to an existing member variable and does not perform any dynamic allocations or operations that can fail under normal circumstances.
- **Allocator failures.**  
  If the C++ runtime is in an extreme low‑memory condition and string operations throw (e.g., on reallocation elsewhere), such failures are not directly caused by this getter.

---

## Examples

### Example 1: Printing the Title to Standard Output

```cpp
#include <iostream>
// Assume FloatToggleComponent is defined and linked appropriately.

int main()
{
    FloatToggleComponent component;
    component.setTitle("Volume Control");  // hypothetical setter

    // Retrieve and print the title
    std::cout << "Component title: " << component.getTitle() << std::endl;
    // Output: Component title: Volume Control

    return 0;
}
```

### Example 2: Using `getTitle()` in a GUI Render Function

```cpp
// A mock rendering function that draws text on the screen
void drawText(const std::string& text, int x, int y);

void renderComponentLabel(const FloatToggleComponent& comp)
{
    // Obtain the title without copying
    const std::string& label = comp.getTitle();
    drawText(label, /*x=*/10, /*y=*/20);
}

// ...

FloatToggleComponent brightnessSlider("Brightness");
renderComponentLabel(brightnessSlider);
```

### Example 3: Combining with Logging Utilities

```cpp
#include "Logger.hpp"  // hypothetical logging utility

void logComponentInfo(const FloatToggleComponent& comp)
{
    Logger::info("FloatToggleComponent initialized with title: '{}'", comp.getTitle());
}
```

---

## Notes

- **`const` correctness**  
  The method is marked `const`, guaranteeing that it does not alter the state of the object.
- **Performance**  
  Returning a reference avoids unnecessary heap allocations or data copies, which can be beneficial in performance‑critical code paths.
- **Lifetime guarantees**  
  Callers must ensure the `FloatToggleComponent` instance remains alive (and its `m_title` unmodified) while using the reference returned by `getTitle()`. Storing this reference beyond the component’s lifetime leads to undefined behavior.
- **Thread safety**  
  Concurrent reads via this method are safe. However, if another thread modifies `m_title` simultaneously, synchronization (e.g., mutexes) is required to avoid data races.
- **Inline definition**  
  Although shown in the `.cpp` file above, this function is trivial enough to be inlined by the compiler. You may consider placing it in the header for potential inlining opportunities.

---
```

# getTitle

```markdown
# `InputFloatComponent::getTitle`

Retrieves the human‑readable title (label) associated with an `InputFloatComponent` instance.

---

## Overview

`getTitle` is a simple accessor (getter) method that returns a read‑only reference to the internal title string (`m_title`) of an `InputFloatComponent`. This title is generally used in UI labels, logs, or any place where a descriptive name for the floating‑point input control is required.

---

## Signature

```cpp
std::string const& getTitle() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| –    | –    | –           |

---

## Returns

| Type                  | Description                                                  |
|-----------------------|--------------------------------------------------------------|
| `std::string const&`  | A constant reference to the internal title string (`m_title`). |

---

## Exceptions / Errors

This method does **not** throw any exceptions. It performs a simple reference return and has no side effects.

---

## Examples

Below are two practical examples showing how you might use `getTitle()` in your code.

### Example 1: Printing the title to the console

```cpp
#include <iostream>
#include "InputFloatComponent.hpp"  // Assuming this is where InputFloatComponent is declared

int main()
{
    InputFloatComponent input;
    // Suppose there's a method to set the title:
    input.setTitle("Velocity");

    // Retrieve and print the title
    std::cout << "Input field title: " << input.getTitle() << std::endl;
    // Output: Input field title: Velocity

    return 0;
}
```

### Example 2: Using the title in a GUI layout

```cpp
#include <string>
#include "InputFloatComponent.hpp"
#include "GuiFramework.hpp"  // Hypothetical UI framework

void buildSettingsPanel(GuiContainer& panel, InputFloatComponent& floatInput)
{
    // Assume the title is descriptive of the parameter
    std::string labelText = floatInput.getTitle();
    panel.addLabel(labelText); 
    panel.addFloatField(floatInput);
}

// ...
// Elsewhere in application setup:
InputFloatComponent accelerationInput;
accelerationInput.setTitle("Acceleration (m/s²)");
buildSettingsPanel(mainPanel, accelerationInput);
```

---

## Notes

- **Const Reference Return**  
  Returning a `const&` avoids copying the string, improving performance. However, the caller must ensure that the `InputFloatComponent` instance remains alive as long as the returned reference is used.
  
- **Thread Safety**  
  This getter is inherently thread‑safe for reads, provided that no other thread is concurrently modifying the same `InputFloatComponent` object (e.g., via a non‑const setter).

- **Lifetime**  
  Because the title is stored internally (`m_title`), the returned reference is only valid while the `InputFloatComponent` object exists and its title member isn’t modified or destroyed.

---
```

# getTitle

```markdown
# `InputIntComponent::getTitle`

Retrieves the human‑readable title associated with an `InputIntComponent`.  
This accessor provides read‑only access to the internal title string without incurring a copy.

---

## Overview

`getTitle` is a `const` member function of the `InputIntComponent` class. It returns the component’s title as a constant reference to a `std::string`, allowing callers to inspect the title efficiently.

---

## Declaration

```cpp
// In InputIntComponent.hpp (or similar header)
class InputIntComponent {
public:
    // ...

    /// Returns the title identifying this input component.
    std::string const& getTitle() const;

private:
    std::string m_title;
    // ...
};
```

---

## Parameters

This function does not accept any parameters.

| Name | Type | Description |
|:----:|:-----|:------------|
| —    | —    | —            |

---

## Returns

| Return Type                | Description                                           |
|----------------------------|-------------------------------------------------------|
| `std::string const&`       | A const reference to the internal `m_title` string.   |

- **Lifetime note**: The returned reference remains valid as long as the `InputIntComponent` instance is alive and its `m_title` member is not modified (or the object is not destroyed).

---

## Exceptions / Error Handling

This function does **not** throw any exceptions under normal circumstances:

- Accessing `m_title` via a const reference cannot fail.
- No dynamic allocations or error‑prone operations occur in this getter.

---

## Examples

### Example 1: Simple retrieval and printing

```cpp
#include <iostream>
#include "InputIntComponent.hpp"

int main() {
    InputIntComponent ageInput("Age");  // Suppose constructor sets m_title = "Age"
    std::cout << "Component title: " << ageInput.getTitle() << std::endl;
    // Output: Component title: Age
    return 0;
}
```

### Example 2: Combining the title with user prompts

```cpp
#include <iostream>
#include <string>
#include "InputIntComponent.hpp"

std::string buildPrompt(const InputIntComponent& comp) {
    // Prepend a prompt label to the component's title
    return std::string("Please enter your ") + comp.getTitle() + ": ";
}

int main() {
    InputIntComponent scoreInput("Score");
    std::string prompt = buildPrompt(scoreInput);
    std::cout << prompt;
    // Output: Please enter your Score:
    return 0;
}
```

---

## Notes & Implementation Details

- **Performance**: Returning a const reference avoids copying the title string on each call, which is beneficial when titles are large or accessed frequently.
- **Immutability**: Because the return type is `std::string const&`, callers cannot modify the component’s internal title via this reference.
- **Lifetime considerations**:
  - Do **not** store the returned reference beyond the lifetime of the `InputIntComponent` instance.
  - If `m_title` is later reassigned internally (via a setter or other internal logic), existing references may become invalidated.
- **Thread-safety**: This method is thread‑safe for concurrent reads if no other thread is mutating the same `InputIntComponent` instance.

---

*End of `getTitle` documentation.*
```

# getTitle

```markdown
# `InputTextComponent::getTitle`

```cpp
std::string const& InputTextComponent::getTitle() const;
```

---

## Overview

Retrieves the current title (label/text) associated with an `InputTextComponent`. The title is stored internally as an `std::string` and this getter returns a **constant reference** to that string.  

- **Constant**: The returned reference cannot be used to modify the internal title.
- **Efficient**: No string copy is made; you get direct read‐only access to the stored title.

---

## Parameters

This member function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type                | Description                                                                                 |
|----------------------------|---------------------------------------------------------------------------------------------|
| `const std::string&`       | A constant reference to the component’s internal title string. Always valid while the <br>object exists and its internal string is not reallocated or destroyed. |

---

## Exceptions / Errors

This function is **noexcept** (does not throw exceptions) under normal use:

- It simply returns a reference; no dynamic allocation or I/O occurs.
- If you access the returned reference after the `InputTextComponent` has been destroyed (or after its title is reset/reallocated), you will have a dangling reference—but that is a user‐side lifetime issue, not a thrown exception.

---

## Examples

### Example 1: Print the current title to the console

```cpp
#include <iostream>

// Assume InputTextComponent has been properly constructed elsewhere.
InputTextComponent inputField;
inputField.setTitle("Username");

std::cout << "Current title: " 
          << inputField.getTitle() 
          << std::endl;
```

### Example 2: Bind the title reference for further processing

```cpp
// Retrieve the title by const reference to avoid copying.
// Reference remains valid while 'inputField' is in scope and title isn't changed.
const std::string& titleRef = inputField.getTitle();
processFieldLabel(titleRef);  // Hypothetical function taking a const std::string&
```

### Example 3: Use in a UI layout pass

```cpp
void drawInputField(const InputTextComponent& comp) {
    // Directly fetch the title for drawing
    renderText(comp.getTitle(), /*x=*/10, /*y=*/20);
}

// Later in rendering code:
drawInputField(inputField);
```

---

## Notes

- **Lifetime & Validity**  
  The returned reference is bound to `m_title` inside the `InputTextComponent`. It remains valid **only** as long as:
  1. The `InputTextComponent` instance is alive.
  2. No operations on the component (e.g. `setTitle(...)`) cause the internal string to reallocate or be destroyed.

- **Thread Safety**  
  Reading from `getTitle()` is thread‑safe only if no other thread is concurrently modifying the same `InputTextComponent`. Concurrent reads are safe; concurrent writes require external synchronization.

- **Performance**  
  Because this is a const reference getter, there is no heap allocation or copy of the string—ideal for performance‑sensitive rendering loops or UI updates.

- **Const Correctness**  
  This method is marked `const`, guaranteeing that calling it will not modify the component’s observable state.

---
```

# getTitle

```markdown
# `IntToggleComponent::getTitle`

## Overview
Retrieves the human-readable title (label) of an `IntToggleComponent`.  
This title is typically used for UI rendering, logging, or any context where a descriptive name for the toggle component is required.

---

## Method Signature
```cpp
std::string const& IntToggleComponent::getTitle() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description     |
|:----:|:----:|:---------------:|
| —    | —    | No parameters.  |

---

## Returns

| Type                 | Description                                                       |
|:--------------------:|:-----------------------------------------------------------------:|
| `std::string const&` | A const-reference to the component’s title string (`m_title`).    |

> **Note**: The reference remains valid as long as the `IntToggleComponent` instance is alive.

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions under normal operation.

| Exception Type | Condition |
|:--------------:|:---------:|
| —              | —         |

---

## Examples

### Example 1: Printing the Component Title
```cpp
#include <iostream>
#include "IntToggleComponent.h"

int main() {
    // Construct an IntToggleComponent with the title "Network Mode"
    IntToggleComponent component("Network Mode");

    // Fetch and print the title
    std::cout << "Component title: " << component.getTitle() << std::endl;

    return 0;
}
```

### Example 2: Using the Title in a UI Label
```cpp
#include "IntToggleComponent.h"
#include "UILabel.h"  // Hypothetical UI label class

void setupUI() {
    // Create a toggle component labeled "Debug Mode"
    IntToggleComponent debugToggle("Debug Mode");

    // Create a UI label and assign the component's title
    UILabel titleLabel;
    titleLabel.setText(debugToggle.getTitle().c_str());

    // Now titleLabel will display "Debug Mode" in the user interface
}
```

---

## Notes

- **Const-Correctness**: The method is declared `const`, ensuring it does not modify the internal state of the component.
- **Inline Implementation**: Defined inline, which may enable compiler optimizations (e.g., inlining) for faster access.
- **Reference Lifetime**: Since the title is returned by reference, make sure the `IntToggleComponent` object outlives any use of that reference to prevent dangling references.
- **Thread Safety**: This accessor does no internal synchronization. If multiple threads access the same instance, external locking is required when mutations are possible.
```


# getTitle

```markdown
# `KeybindComponent::getTitle`

---

## Overview

`KeybindComponent::getTitle` is a simple accessor (getter) method that returns the user‑visible title or label associated with a `KeybindComponent` instance. This title is typically used in user interfaces, logs, or any place where you need to display or compare the textual representation of a particular keybinding.

---

## Syntax

```cpp
std::string const& getTitle() const;
```

---

## Parameters

This member function does **not** take any parameters.

| Parameter | Type               | Description |
|-----------|--------------------|-------------|
| —         | —                  | No parameters. |

---

## Return Value

| Return Type           | Description                                                                                     |
|-----------------------|-------------------------------------------------------------------------------------------------|
| `std::string const&`  | A constant reference to the internal `m_title` string. This reference remains valid as long as the `KeybindComponent` object is alive and its title is not modified internally. |

---

## Exceptions / Errors

This function does **not** throw exceptions. It merely returns a reference to an existing `std::string` member.

---

## Examples

Below are two practical examples demonstrating how to use `getTitle()` in different scenarios.

### Example 1 – Printing the Keybind Title to `std::cout`

```cpp
#include <iostream>
#include "KeybindComponent.hpp"

int main() {
    KeybindComponent jumpKeybind("Jump");
    std::cout << "Current keybind action: " 
              << jumpKeybind.getTitle() 
              << std::endl;
    return 0;
}
```

*Output:*
```
Current keybind action: Jump
```

### Example 2 – Comparing Titles for Conditional Logic

```cpp
#include <string>
#include "KeybindComponent.hpp"

void handleKeybind(const KeybindComponent& keybind) {
    if (keybind.getTitle() == "Shoot") {
        // Execute shoot logic
        fireWeapon();
    }
    else if (keybind.getTitle() == "Reload") {
        // Execute reload logic
        reloadWeapon();
    }
    // ... other actions
}

int main() {
    KeybindComponent kbShoot("Shoot");
    KeybindComponent kbReload("Reload");

    handleKeybind(kbShoot);
    handleKeybind(kbReload);

    return 0;
}
```

---

## Notes

- **Performance**  
  - The method returns a **const reference** to avoid copying the internal `std::string` (`m_title`). This makes the call O(1) in both time and space.
- **Lifetime & Validity**  
  - The returned reference is only valid **while the `KeybindComponent` instance exists** and until its title is modified or the object is destroyed.
- **Thread Safety**  
  - Calling `getTitle()` on the same `KeybindComponent` instance from multiple threads is safe as long as no other thread modifies that instance’s title at the same time.
- **Const-Correctness**  
  - `getTitle()` is marked `const`, guaranteeing it does not modify any member data.

---

## Implementation Detail

```cpp
// KeybindComponent.hpp
class KeybindComponent {
public:
    // ...
    std::string const& getTitle() const;

private:
    std::string m_title;
    // other members...
};

// KeybindComponent.cpp
std::string const& KeybindComponent::getTitle() const {
    return m_title;
}
```

The implementation simply returns a reference to the private `m_title` data member, ensuring minimal overhead when retrieving the title.
```

# getTitle

```markdown
# `LabelComponent::getTitle`

---

## Overview

The `getTitle` method provides read‐only access to the title text of a `LabelComponent` instance. It returns a const reference to the internal `std::string` member `m_title`, avoiding unnecessary string copies and preserving performance.

```cpp
// Signature
std::string const& LabelComponent::getTitle() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type             | Description                                                                 |
|-------------------------|-----------------------------------------------------------------------------|
| `const std::string &`   | A read‑only reference to the component’s title string (`m_title`).           |

---

## Exceptions / Errors

This function is `noexcept` in practice (does not throw):

- It simply returns a reference to an existing `std::string`.
- No dynamic allocation or complex logic is involved.
- If the internal string is valid, this method will not raise any exceptions.

---

## Examples

### Example 1: Basic Retrieval and Printing

```cpp
#include <iostream>
#include "LabelComponent.hpp"

int main() {
    LabelComponent label;
    label.setTitle("Username:");

    // Retrieve and print the title
    const std::string &title = label.getTitle();
    std::cout << "Label title is: " << title << std::endl;
    return 0;
}
```

**Output:**
```
Label title is: Username:
```

---

### Example 2: Inline Use in GUI Layout Code

```cpp
#include "LabelComponent.hpp"
#include "LayoutManager.hpp"

void setupUserForm(LayoutManager &layout) {
    LabelComponent nameLabel;
    nameLabel.setTitle("Name:");
    
    // Directly pass the title reference into the layout engine
    layout.addLabel(nameLabel.getTitle());
    
    // The layout engine will copy or render as needed
}
```

---

## Notes

- **Lifetime Guarantee**  
  The returned reference remains valid as long as the `LabelComponent` object exists and its `m_title` member is not modified or destroyed. Do **not** store the reference beyond the lifetime of the object.

- **Performance**  
  Returning a `const&` avoids a full string copy, making this accessor very efficient especially in performance‑sensitive code.

- **Thread Safety**  
  - The method itself is thread‑safe if no other thread modifies the same `LabelComponent` instance concurrently.  
  - Concurrent reads via `getTitle()` are safe. Concurrent writes (e.g., via `setTitle()`) must be synchronized externally.

- **Inline Definition**  
  As it is typically defined inline in the header, the compiler may optimize calls away entirely, further reducing overhead.

---

*End of documentation for `LabelComponent::getTitle`.*  
```

# getTitle

# `getTitle`

---

## Overview

Retrieves the title text associated with a `LabelSettingsComponent`. This accessor method returns a constant reference to the internally stored string (`m_settings->text`), allowing read‐only access to the component’s title without incurring the cost of a copy.

```cpp
std::string const& LabelSettingsComponent::getTitle() const;
```

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type                     | Name       | Description                                             |
|--------------------------|------------|---------------------------------------------------------|
| `const std::string&`     | —          | A constant reference to the title text (`m_settings->text`). |

---

## Exceptions / Errors

This function does **not** throw any exceptions on its own. However, it assumes that:

- `m_settings` is a valid (non-null) pointer.
- `m_settings->text` has been properly initialized.

If `m_settings` were ever null or uninitialized, calling this method would result in undefined behavior (e.g., a crash).

---

## Usage Examples

### Example 1: Simple Retrieval and Print

```cpp
#include <iostream>
#include "LabelSettingsComponent.h"

void printLabelTitle(const LabelSettingsComponent& labelComp) {
    // Retrieve the title (no copy is made)
    const std::string& title = labelComp.getTitle();
    std::cout << "Current label title: " << title << std::endl;
}

// Somewhere in code:
LabelSettingsComponent myLabel(settingsPtr);
printLabelTitle(myLabel);
```

### Example 2: Comparison to Another String

```cpp
#include <string>
#include "LabelSettingsComponent.h"

bool isTitleEmpty(const LabelSettingsComponent& labelComp) {
    // Compare directly against an empty string literal
    return labelComp.getTitle().empty();
}

void exampleUsage() {
    LabelSettingsComponent label(settingsPtr);
    if (isTitleEmpty(label)) {
        // Provide a default title if none is set
        std::cout << "Label has no title – consider setting one." << std::endl;
    }
}
```

### Example 3: Storing into a Mutable `std::string`

```cpp
#include <string>
#include "LabelSettingsComponent.h"

// If you need a mutable copy:
std::string copyTitle(const LabelSettingsComponent& labelComp) {
    std::string temp = labelComp.getTitle();  // creates a copy
    // You can now modify temp without affecting the component’s internal state
    return temp;
}
```

---

## Notes

- **Efficiency**: Because this method returns a `const&`, there is no dynamic allocation or copy of the string, making it very efficient for read‐only access.
- **Lifetime**: The returned reference remains valid as long as the `LabelSettingsComponent` (and its internal `m_settings` and `m_settings->text`) are in scope and unchanged. Do **not** store the reference beyond the lifetime of the component.
- **Thread Safety**: This method is read‐only, but the underlying data (`m_settings->text`) must not be modified concurrently by another thread unless proper synchronization is in place.
- **Implementation Detail**:  
  ```cpp
  std::string const& LabelSettingsComponent::getTitle() const {
      return m_settings->text;
  }
  ```
  - Assumes `m_settings` points to a valid settings object.
  - Directly exposes the internal `text` member for read access.

---  
*Documentation generated by an expert software engineer.*

# getTitle

```markdown
# `RadioButtonComponent::getTitle`

---

## Overview

Retrieves the text label (title) associated with this radio button component. This accessor method returns a constant reference to the internal title string, allowing callers to read the title without making an extra copy or modifying the original.

---

## Syntax

```cpp
std::string const& getTitle() const;
```

---

## Parameters

This method does not take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method has no parameters. |

---

## Returns

| Return Type               | Description                                                                                 |
|---------------------------|---------------------------------------------------------------------------------------------|
| `std::string const&`      | A constant reference to the internal `m_title` member, representing the radio button’s label. |

---

## Exceptions / Errors

This function is non-throwing. It simply returns a reference to an existing `std::string` member. No exceptions are thrown in normal operation.

---

## Examples

### Example 1: Basic Retrieval

```cpp
#include <iostream>
#include "RadioButtonComponent.hpp"

int main() {
    RadioButtonComponent radio;
    radio.setTitle("Option A");

    // Retrieve and print the title
    const std::string& title = radio.getTitle();
    std::cout << "Selected radio button title: " << title << std::endl;

    return 0;
}
```

**Output:**
```
Selected radio button title: Option A
```

---

### Example 2: Using in a List of Radio Buttons

```cpp
#include <iostream>
#include <vector>
#include "RadioButtonComponent.hpp"

int main() {
    std::vector<RadioButtonComponent> options;
    options.emplace_back().setTitle("Apple");
    options.emplace_back().setTitle("Banana");
    options.emplace_back().setTitle("Cherry");

    // Display all radio button titles
    for (const auto& rb : options) {
        std::cout << "– " << rb.getTitle() << std::endl;
    }

    return 0;
}
```

**Output:**
```
– Apple
– Banana
– Cherry
```

---

## Notes

- **Const-Correctness:**  
  The method is marked `const`, guaranteeing that calling it does not modify the state of the `RadioButtonComponent` instance.
- **Lifetime:**  
  The returned reference remains valid as long as the `RadioButtonComponent` object is alive and its internal `m_title` is not modified or destroyed.
- **Performance:**  
  Returning a `const&` avoids an unnecessary copy of the `std::string`, which can be beneficial if the title is large or this method is called frequently.
- **Thread Safety:**  
  If multiple threads may read/write the same `RadioButtonComponent`, external synchronization is required. This accessor alone does not provide thread safety.

---

*End of documentation for `RadioButtonComponent::getTitle`.*
```

# getTitle

```markdown
# `SliderComponent::getTitle`

Retrieves the title (label) associated with this slider component.

---

## Overview

`getTitle` is a simple accessor method that returns a constant reference to the slider’s internal title string. This title is typically used as a label or description in a user interface.

---

## Signature

```cpp
std::string const& SliderComponent::getTitle() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type          | Description                                                                                  |
|----------------------|----------------------------------------------------------------------------------------------|
| `std::string const&` | A constant reference to the internal title string (`m_title`).                              |

---

## Exceptions / Errors

This function does not throw exceptions and does not perform any error checking. It simply returns the internal string reference.

---

## Examples

### Example 1: Simple display of the slider title

```cpp
#include <iostream>
#include "SliderComponent.hpp"

int main() {
    SliderComponent volumeSlider;
    volumeSlider.setTitle("Volume");
    
    // Print the slider's title to the console
    std::cout << "Slider Title: " << volumeSlider.getTitle() << std::endl;
    return 0;
}
```

**Expected output:**
```
Slider Title: Volume
```

---

### Example 2: Using the title in a GUI layout

```cpp
#include <string>
#include "SliderComponent.hpp"
#include "GuiLayout.hpp"

void createSettingsPanel(GuiLayout& layout) {
    SliderComponent brightnessSlider;
    brightnessSlider.setTitle("Brightness");
    brightnessSlider.setRange(0, 100);
    brightnessSlider.setValue(50);

    // Add the slider and its label to the GUI layout
    layout.addLabel(brightnessSlider.getTitle());
    layout.addSlider(brightnessSlider);
}
```

In this example, the title obtained via `getTitle()` is used to create a label in the GUI just above the slider control.

---

## Notes

- **Return by `const&`**:  
  The method returns a constant reference (`std::string const&`) to avoid unnecessary copying of the internal title string.  

- **Lifetime considerations**:  
  Because the function returns a reference to an internal member (`m_title`), ensure that the `SliderComponent` instance remains alive as long as you use the returned reference. Accessing the reference after the component is destroyed leads to undefined behavior.

- **Thread safety**:  
  This accessor is not synchronized. If you share the same `SliderComponent` instance across threads, use external synchronization mechanisms (e.g., mutexes) to protect concurrent reads/writes to `m_title`.

- **Mutability**:  
  Since the reference is `const`, you cannot modify the returned string directly. To change the title, use the `setTitle(const std::string&)` or equivalent mutator.

---

*Document generated on [Date]*  
```

# getTitle

## Overview
`Component::getTitle()` provides a stable, human-readable title for the component by deferring to `getId()`. It exposes the same identifier as a `const std::string&`, making it easy for caller code to treat component titles as string objects without taking ownership or performing extra allocations. Because `getId()` is typically implemented to return a static literal (in this case `"Smart StartPos"`), `getTitle()` is effectively free of runtime overhead.

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------|
| —    | —    | This method is parameterless. |

## Returns

| Type                         | Description |
|------------------------------|-------------|
| `std::string const&`         | Reference to the title returned by `getId()`. The caller must not modify or delete this string. The reference is valid for the lifetime of the component because the underlying value is a static literal. |

## Exceptions / Errors

This method is not expected to throw any exceptions. It simply returns a reference to the string representation provided by `getId()`, which is a compile-time constant.

## Examples

### Example 1: Logging the Title
```cpp
#include <iostream>

void reportComponentTitle(const Component& comp) {
    std::cout << "Component Title: " << comp.getTitle() << '\n';
}

int main() {
    Component component;
    reportComponentTitle(component);  // Output: Component Title: Smart StartPos
    return 0;
}
```

### Example 2: Searching for a Specific Title in a Registry
```cpp
#include <vector>
#include <string>
#include <algorithm>

Component* findSmartStartPos(const std::vector<Component*>& registry) {
    auto it = std::find_if(registry.begin(), registry.end(),
        [](const Component* comp) {
            return comp->getTitle() == "Smart StartPos";
        });
    return (it != registry.end()) ? *it : nullptr;
}
```

## Notes
- `getTitle()` simply returns whatever `getId()` returns, but as a `std::string` reference; no new string allocations occur.
- Since `getId()` returns a pointer to a static string literal, the reference returned by `getTitle()` remains valid for the lifetime of the process.
- The method is thread-safe because it only reads immutable, compile-time data.
- Callers should treat the returned reference as read-only and should **not** attempt to store it beyond the lifetime of the component (even though the literal is static, the reference depends on the component interface).
- If you need an owning copy, explicitly construct one (`std::string title = component.getTitle();`).

# getTitle

# `ToggleComponent::getTitle`

Retrieves the current title of a `ToggleComponent` instance.

---

## Overview

`getTitle` is a simple accessor method that returns a constant reference to the internal title string (`m_title`) of a `ToggleComponent`. This allows callers to read the title without incurring a copy overhead, while protecting the internal string from modification.

```cpp
std::string const& ToggleComponent::getTitle() const
{
    return m_title;
}
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| — | — | — |

---

## Returns

| Type                   | Description                                           |
|:----------------------:|:------------------------------------------------------|
| `std::string const &`  | A constant reference to the component’s title string. |

- The returned reference is valid as long as the `ToggleComponent` instance is alive and its `m_title` member is not modified or destroyed.

---

## Exceptions / Errors

This method does **not** throw exceptions. It merely returns a reference to an existing member variable.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include "ToggleComponent.hpp"

int main()
{
    ToggleComponent toggle;
    toggle.setTitle("Enable Dark Mode");

    // Retrieve and print the title
    std::cout << "Toggle title: " << toggle.getTitle() << std::endl;
    return 0;
}
```

**Output:**
```
Toggle title: Enable Dark Mode
```

---

### Example 2: Using the Title in a UI Loop

```cpp
#include <vector>
#include "ToggleComponent.hpp"

// Simulate rendering a list of toggle controls
void renderUI(const std::vector<ToggleComponent>& toggles)
{
    for (const auto& toggle : toggles)
    {
        // We only need read-access, so getTitle() is ideal
        drawText(toggle.getTitle(), /*x=*/10, /*y=*/20);
    }
}

int main()
{
    std::vector<ToggleComponent> toggles = {
        ToggleComponent("Wi-Fi"),
        ToggleComponent("Bluetooth"),
        ToggleComponent("Airplane Mode")
    };

    renderUI(toggles);
    return 0;
}
```

---

## Notes

- **Lifetime:** The returned reference becomes dangling if the `ToggleComponent` object is destroyed or if `m_title` is reassigned/moved. Always ensure the component outlives uses of the returned reference.
- **Performance:** Returning a const reference avoids copying the string, which is beneficial for large titles or tight UI loops.
- **Thread Safety:** If multiple threads may call `setTitle` concurrently with `getTitle`, external synchronization is required; this method itself is `const` but not inherently thread-safe with respect to concurrent writes.
- **Immutability Guarantee:** Since it returns a `const&`, callers cannot modify the internal `m_title` directly. To change the title, use the corresponding setter (`setTitle`).

---

*End of documentation for `ToggleComponent::getTitle`.*


# getType

```markdown
# `Component::getType` Documentation

## Overview
```cpp
ComponentType Component::getType() const;
```
`getType` is a simple, constant‐time accessor that returns the internal type of a `Component` object. It exposes the `ComponentType` value stored in the private member `m_type`. This function is typically used to identify what kind of component (e.g., Transform, MeshRenderer, Collider, etc.) an object represents at runtime without relying on RTTI or `dynamic_cast`.

---

## Parameters
This method takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| _None_    | —    | This is a parameter-less accessor. |

---

## Returns
| Return Type   | Description                                                       |
|---------------|-------------------------------------------------------------------|
| `ComponentType` | The enumeration value corresponding to this component’s type. |

---

## Exceptions / Errors
This function is guaranteed not to throw any exceptions.
- It simply returns a stored enum value.
- No dynamic allocations or error conditions are involved.

---

## Examples

### Example 1: Basic usage in a simple component hierarchy
```cpp
enum class ComponentType
{
    Transform,
    MeshRenderer,
    Collider,
    Light
    // ... other types
};

class Component
{
public:
    Component(ComponentType type) : m_type(type) {}
    ComponentType getType() const { return m_type; }

private:
    ComponentType m_type;
};

// Usage
Component transformComponent(ComponentType::Transform);
if (transformComponent.getType() == ComponentType::Transform) {
    std::cout << "This is a Transform component.\n";
}
```

### Example 2: Iterating over a collection of heterogeneous components
```cpp
#include <iostream>
#include <memory>
#include <vector>

void processSceneComponents(const std::vector<std::unique_ptr<Component>>& components)
{
    for (const auto& compPtr : components)
    {
        switch (compPtr->getType())
        {
            case ComponentType::MeshRenderer:
                std::cout << "Rendering mesh...\n";
                break;
            case ComponentType::Collider:
                std::cout << "Checking collision...\n";
                break;
            case ComponentType::Light:
                std::cout << "Updating light properties...\n";
                break;
            default:
                std::cout << "Unknown component type.\n";
                break;
        }
    }
}

// Example driver code
int main()
{
    std::vector<std::unique_ptr<Component>> sceneComponents;
    sceneComponents.emplace_back(std::make_unique<Component>(ComponentType::MeshRenderer));
    sceneComponents.emplace_back(std::make_unique<Component>(ComponentType::Collider));
    sceneComponents.emplace_back(std::make_unique<Component>(ComponentType::Light));

    processSceneComponents(sceneComponents);
    return 0;
}
```

---

## Notes
- **Inline/Const**  
  The method is declared `const` and defined inline, so modern compilers will typically optimize away the call overhead entirely.
- **Thread Safety**  
  As an immutable accessor, `getType()` is thread-safe provided no other thread is modifying `m_type` concurrently.
- **Initialization**  
  Ensure that `m_type` is properly initialized (e.g., in the constructor of each derived or base class) to avoid undefined behavior.
- **Design Consideration**  
  This manual type-tagging approach is lightweight and avoids RTTI. For complex hierarchies with many derived classes, consider patterns like visitors or virtual dispatch to reduce large `switch`/`if-else` chains.

---

*End of `Component::getType` documentation.*  
```

# getValue

```markdown
# `ColorComponent::getValue`

```cpp
Color ColorComponent::getValue() const;
```

## Overview

Retrieves the current color value associated with this `ColorComponent`.  
Internally, it delegates to the `get_value` utility, supplying:

- **m_id**: The unique identifier for this component’s storage entry.
- **Color::BLACK**: The fallback/default color if no stored value exists.
- **m_noSave**: A flag indicating whether this component should avoid persisting the value.

If a value has previously been saved under `m_id`, that value is returned. Otherwise, `Color::BLACK` is returned (and, depending on `m_noSave`, may or may not be written back to storage).

---

## Parameters

This member function takes **no** arguments. All context is provided by the component’s internal state:

| Member        | Type    | Description                                                              |
| ------------- | ------- | ------------------------------------------------------------------------ |
| `m_id`        | `IDType`| Unique key/identifier for this component’s persisted color value.        |
| `m_noSave`    | `bool`  | If `true`, skip saving the default color when no existing entry is found.|

---

## Returns

| Type   | Description                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| `Color`| The stored color for this component. If no prior value exists, returns `Color::BLACK` (subject to `m_noSave`). |

---

## Exceptions / Errors

`getValue()` itself does not catch exceptions. Any errors thrown by the underlying `get_value` call will propagate to the caller. Possible failure modes include:

| Exception Type         | Cause                                                                    |
| ---------------------- | ------------------------------------------------------------------------ |
| `std::runtime_error`   | I/O or serialization error when accessing the configuration store.      |
| `std::invalid_argument`| `m_id` is empty or malformed.                                            |
| `std::exception`       | Generic failures (e.g., mutex deadlock, resource exhaustion).            |

---

## Examples

### 1. Basic Retrieval with Persistence

```cpp
// Construct a ColorComponent with ID "background_color".
// Since noSave=false, a missing entry will be saved with the default.
ColorComponent bgColor("background_color", /*noSave=*/false);

// First call: no value in storage, returns Color::BLACK and saves it.
Color c1 = bgColor.getValue();  
std::cout << "Background color: " << toString(c1) << std::endl;  // BLACK

// Later, if the user changes and persists the color to RED,
// subsequent getValue() calls will return RED.
bgColor.setValue(Color::RED);
Color c2 = bgColor.getValue();
std::cout << "Updated background color: " << toString(c2) << std::endl;  // RED
```

### 2. Temporary/Read‑Only Retrieval (noSave)

```cpp
// Create a ColorComponent that never writes back the default:
// useful for transient or preview-only color reads.
ColorComponent previewColor("preview_panel", /*noSave=*/true);

// If "preview_panel" is not already in storage, getValue()
// returns BLACK but does NOT create a new entry.
Color tmp = previewColor.getValue();
assert(tmp == Color::BLACK);
// Since noSave=true, storage remains untouched.
```

### 3. Exception Handling

```cpp
try {
    ColorComponent iconColor("app_icon", /*noSave=*/false);
    Color icon = iconColor.getValue();
    // Use icon...
}
catch (const std::invalid_argument& ia) {
    std::cerr << "Invalid component ID: " << ia.what() << std::endl;
}
catch (const std::runtime_error& re) {
    std::cerr << "Failed to load color from storage: " << re.what() << std::endl;
}
```

---

## Notes

1. **Default Value**  
   The hardcoded default (`Color::BLACK`) ensures predictable behavior when no stored value exists. If you require a different fallback, consider extending or wrapping `getValue()`.

2. **Persistence Behavior**  
   - When `m_noSave == false`, a missing entry will be written back with the default color on first read.  
   - When `m_noSave == true`, the default is returned but **not** saved.

3. **Thread Safety**  
   Internally, `get_value` may lock shared resources. Clients should avoid calling `getValue()` in performance‑critical loops unless profiling deems it acceptable.

4. **Identifier Uniqueness**  
   Ensure that each `ColorComponent` uses a distinct `m_id` to prevent accidental overwrites or cross‑component interference in the shared storage.

5. **Integration**  
   This method is typically paired with `ColorComponent::setValue(...)` for full read‑write access to the color configuration.

---

*Document version: 1.0  
Last updated: 2023-11-28*
```

# getValue

```markdown
# `ComboComponent::getValue`

Retrieves the current integer value associated with this combo‐component. Internally, this method is a thin wrapper around the global `get_value` function, supplying this component’s unique identifier, a default fallback of `0`, and the component’s “no‐save” flag to control persistence.

---

## Overview

The `getValue` member function returns the stored or default selection/value for a `ComboComponent`. It does not modify the component’s state (marked `const`) and honors the component’s “no‐save” setting when fetching or caching the value.

---

## Syntax

```cpp
int ComboComponent::getValue() const;
```

---

## Parameters

This member function does **not** take any parameters.

---

## Returns

| Type | Description |
|------|-------------|
| `int` | The value retrieved for this `ComboComponent`. If no prior value has been set or stored under this component’s ID, `0` is returned as the fallback. |

---

## Exceptions / Errors

This function does not perform its own error checking, but it may propagate exceptions thrown by the underlying `get_value` call, for example:

- `std::runtime_error` if retrieval from the underlying store fails.
- `std::invalid_argument` if the component ID (`m_id`) is invalid.
- Any other exceptions raised by the storage/persistence layer.

---

## Examples

### Example 1: Basic Retrieval

```cpp
#include <iostream>
// Assume ComboComponent is properly constructed elsewhere.

ComboComponent fontSizeSelector(42);  // 42 is the unique component ID
int currentSize = fontSizeSelector.getValue();
std::cout << "Current font size selection: " << currentSize << std::endl;
```

### Example 2: Handling Exceptions

```cpp
#include <iostream>
#include <exception>

ComboComponent themeSelector(101);
try {
    int themeId = themeSelector.getValue();
    std::cout << "Loaded theme ID: " << themeId << std::endl;
} catch (const std::exception& e) {
    std::cerr << "Error retrieving theme selection: " << e.what() << std::endl;
    // Fallback logic or user notification...
}
```

---

## Notes

- **Implementation detail**:  
  ```cpp
  int ComboComponent::getValue() const {
      return get_value(m_id, /*defaultValue=*/0, m_noSave);
  }
  ```
  Here, `m_id` is the component’s unique integer identifier and `m_noSave` is a boolean flag (set at construction) indicating whether to bypass persistent storage on update.

- **Const correctness**:  
  Being a `const` member function, `getValue` guarantees it will not modify any member variables of the `ComboComponent`.

- **Default fallback**:  
  The hard‐coded `0` may be changed if a different default is desired. A future API could expose this default as a parameter or member variable.

- **Persistence behavior**:  
  If `m_noSave == true`, the underlying `get_value` call will retrieve the in-memory or transient value but will not write it back to permanent storage.

- **Threading**:  
  If your application is multithreaded and multiple threads may call `getValue()` on the same component, ensure that the underlying storage system (used by `get_value`) is thread‐safe.

---

*End of `ComboComponent::getValue` documentation.*
```

# getValue

# `FilesystemComboComponent::getValue`

Retrieves the currently selected filesystem path from this combo‐box component. Internally, this method delegates to a generic `get_value(...)` helper, supplying the component’s identifier, an empty default path, and the component’s “no save” flag.

---

## Signature

```cpp
std::filesystem::path getValue() const;
```

---

## Overview

`getValue()` returns the path that the user last selected (or that was programmatically set) in this `FilesystemComboComponent`. If nothing has been chosen yet, it falls back to an empty (`""`) `std::filesystem::path`. Depending on the component’s `m_noSave` setting, it may also bypass any persistent‐storage logic.

---

## Parameters

This method takes **no** explicit parameters. It uses three internally stored member values:

| Member   | Type                     | Description                                                                 |
|:---------|:-------------------------|:----------------------------------------------------------------------------|
| `m_id`   | `std::string`            | Unique identifier for this combo component, used by the generic `get_value` |
| (implicit) | `std::filesystem::path` | Default value: an empty path (`std::filesystem::path()`)                    |
| `m_noSave` | `bool`                  | If `true`, skip persisting the retrieved path to any underlying store       |

---

## Return Value

**Type:** `std::filesystem::path`

**Description:**  
The filesystem path currently selected or stored in this combo‐box. If no selection exists, returns an empty `std::filesystem::path` (equivalent to `""`).

---

## Exceptions / Errors

- This method propagates any exceptions thrown by the underlying `get_value(...)` call, for example:
  - `std::out_of_range` or custom errors if `m_id` is invalid or unregistered.
  - `std::bad_alloc` if memory allocation fails.
- **Note:** `std::filesystem::path` construction itself is noexcept (since C++17), so exceptions will generally originate from `get_value`.

---

## Usage Examples

### 1. Simple Retrieval After User Selection

```cpp
FilesystemComboComponent filePicker(/* id = */ "openFile", /* noSave = */ false);
// ... user interacts with the UI and picks a file ...
std::filesystem::path chosenPath = filePicker.getValue();
if (!chosenPath.empty()) {
    std::cout << "User selected file: " << chosenPath << "\n";
} else {
    std::cout << "No file was selected.\n";
}
```

### 2. Bypassing Persistence (Temporary Selection)

```cpp
// Create a component that should NOT remember the last choice
FilesystemComboComponent tempDirPicker("tempDir", /* noSave = */ true);

// At runtime, retrieve the path without ever writing back to settings/storage
std::filesystem::path tempPath = tempDirPicker.getValue();
if (tempPath.empty()) {
    tempPath = std::filesystem::temp_directory_path();
}
std::cout << "Using temporary directory: " << tempPath << "\n";
```

---

## Notes

- **Default‐Value Semantics**  
  The empty `std::filesystem::path()` passed to `get_value(...)` ensures that, in the absence of any prior selection, you receive an “empty” path rather than an undefined or null pointer.
  
- **Const‐Correctness**  
  Marked `const` so callers can retrieve the selected path without modifying the state of the component.
  
- **Persistence Control**  
  The `m_noSave` flag controls whether this retrieval also writes the value back to a settings store or configuration file. When `m_noSave == true`, the path is fetched purely in memory.
  
- **Thread Safety**  
  Thread safety is inherited from the underlying `get_value` implementation. If concurrent access is needed, ensure external synchronization or verify that `get_value` is safe for your use case.

- **Filesystem Considerations**  
  The returned `std::filesystem::path` is not validated for existence, readability, or writability. Perform your own checks (e.g., `std::filesystem::exists`, permission checks) if you depend on those guarantees.

# getValue

# `FloatToggleComponent::getValue`

Retrieves the current floating‑point value associated with this component, applying a default if no prior value is stored and respecting the component’s “no‑save” flag.

---

## Overview

The `getValue()` method returns the float value tracked by this `FloatToggleComponent`. Internally, it calls a lower‑level API (`get_value`) with the component’s unique identifier, a default value of `0.0f`, and the component’s “no‑save” option. This allows the component to read back its persisted (or transient) value in a uniform way.

---

## Signature

```cpp
float FloatToggleComponent::getValue() const;
```

---

## Parameters

This method does **not** accept any arguments. Instead, it operates on the following internal members:

| Member    | Type  | Description                                                                                       |
|:----------|:------|:--------------------------------------------------------------------------------------------------|
| `m_id`    | `int` | Unique identifier for this component; used by the underlying storage/retrieval system.            |
| `m_noSave`| `bool`| If `true`, the value is treated as transient (not written to persistent storage). If `false`, it may be saved for later sessions. |

---

## Returns

| Type    | Description                                                                                                   |
|:--------|:--------------------------------------------------------------------------------------------------------------|
| `float` | The current value of the toggle. If no value was previously stored (or on first access), returns `0.0f`. |

---

## Exceptions / Error Handling

- **No exceptions are thrown** by `getValue()` itself.
- If the underlying `get_value(...)` function fails internally (for example, due to an invalid `m_id`), error handling or fallback behavior will be determined by that implementation:
  - It may log an error.
  - It may return the provided default (`0.0f`).
  - It should **not** throw an exception to the caller.

---

## Examples

### 1. Basic Retrieval

```cpp
#include "FloatToggleComponent.h"

// Assume you have created a component with ID = 42
FloatToggleComponent myComponent(42, /*noSave=*/false);

// Later in your UI/render loop:
float currentValue = myComponent.getValue();
std::cout << "Current float toggle value: " << currentValue << std::endl;
```

### 2. Conditional Logic Based on Toggle Value

```cpp
// Create a transient (no-save) component for a debug slider
FloatToggleComponent debugSlider(1001, /*noSave=*/true);

// In an update routine:
float sliderValue = debugSlider.getValue();

// Activate debug mode when slider crosses threshold
if (sliderValue > 0.75f) {
    enableDebugRendering();
} else {
    disableDebugRendering();
}
```

---

## Notes

1. **Default Value**  
   The hard‑coded default (`0.0f`) ensures that if no prior value exists for `m_id`, the component always returns a valid, neutral number.

2. **Persistence Control**  
   - When `m_noSave` is `false`, calls to the corresponding setter will typically write to persistent storage (e.g., user settings file, registry).  
   - When `m_noSave` is `true`, the component maintains its value only in memory (ideal for temporary or session‑only toggles).

3. **Thread Safety**  
   The thread safety of `getValue()` depends on the underlying `get_value()` implementation. If you share `FloatToggleComponent` instances across threads, ensure the storage backend is appropriately synchronized.

4. **Performance**  
   - This is a lightweight accessor; cost is generally one function call plus any minimal bookkeeping in `get_value()`.  
   - Avoid calling `getValue()` in extremely hot loops if you can cache the result.

5. **Consistency with Setters**  
   To keep behavior predictable, always pair `getValue()` with the corresponding setter (e.g., `setValue(float)`) provided by `FloatToggleComponent` to update the stored value.

---

*End of `FloatToggleComponent::getValue` documentation.*

# getValue

# `InputFloatComponent::getValue`

Retrieves the current floating‑point value associated with this input component by delegating to the underlying `get_value` API.

---

## Overview

The `getValue` method provides a convenient way to fetch a stored or default float value for an `InputFloatComponent` instance. Internally, it calls the global (or namespaced) helper `get_value`, supplying:

- **`m_id`**: the unique identifier of this component’s data entry.
- **`0.f`**: a default value if no stored entry exists.
- **`m_noSave`**: a flag indicating whether the retrieval should bypass any persistent‑save logic.

---

## Method Signature

```cpp
float InputFloatComponent::getValue() const;
```

---

## Parameters

This method takes **no explicit arguments**, but relies on two private member variables:

| Member       | Type   | Description                                                                                  |
|:-------------|:-------|:---------------------------------------------------------------------------------------------|
| `m_id`       | `IDKey` (e.g., `std::string`, `int`, or custom ID type) | Uniquely identifies the stored float entry in the underlying data store. |
| `m_noSave`   | `bool` | If `true`, the retrieval will **not** mark or update any persistent save state.              |

> **Note:** Replace `IDKey` above with the actual type used in your codebase (e.g., `std::string`).

---

## Return Value

| Type    | Description                                                                                 |
|:--------|:--------------------------------------------------------------------------------------------|
| `float` | The stored float value corresponding to `m_id`. If no entry exists, returns `0.f` (the default). |

---

## Exceptions / Error Handling

- **This method itself does not throw.**  
- Underlying function `get_value(...)` may throw exceptions based on your platform or data‑layer implementation (for example, `std::runtime_error` on invalid ID or corrupted data).  
- If you want to guard against exceptions from `get_value`, wrap calls to `getValue()` in a `try`/`catch` block.

---

## Examples

### 1. Basic Retrieval

```cpp
#include "InputFloatComponent.h"

// Assume m_id has been set up elsewhere (e.g., constructor)
InputFloatComponent speedControl(/*id=*/"player_speed", /*noSave=*/false);

// Fetch the stored player speed; default is 0.0f if not previously set
float currentSpeed = speedControl.getValue();
std::cout << "Current Player Speed: " << currentSpeed << std::endl;
```

### 2. Threshold Check with No‐Save Flag

```cpp
// Create an input component that should never persist beyond this session
InputFloatComponent tempSlider(/*id=*/"temperature_slider", /*noSave=*/true);

// Use getValue() in a conditional test
if (tempSlider.getValue() > 75.0f) {
    std::cout << "Warning: Temperature above safe threshold!" << std::endl;
}
```

---

## Notes

1. **Underlying API Contract**  
   ```cpp
   // Example signature of the helper function invoked internally:
   float get_value(const IDKey& key, float defaultValue, bool noSaveFlag);
   ```
   - `key`: matches `m_id`
   - `defaultValue`: `0.f`
   - `noSaveFlag`: matches `m_noSave`

2. **Default Value Behavior**  
   The hard‑coded default `0.f` ensures you always receive a valid float, avoiding the need for external null‑checks.

3. **Persistence Control (`m_noSave`)**  
   - When `m_noSave == true`, the component signals that reads (and possibly writes) should **not** be recorded to any persistent storage.  
   - Useful for transient values or UI slashes where you don’t want to pollute the persistent data store.

4. **Thread Safety**  
   If your `get_value` backend is not thread‑safe, guard concurrent calls externally.

5. **Extensibility**  
   You can overload or extend `getValue` if you need custom default values or post‐processing on the returned float.

---

*End of Documentation*

# getValue

# `InputIntComponent::getValue`

Retrieves the current integer value from this input component by invoking the underlying `get_value` call. The returned value reflects the last user input (or the default if no input has been provided), and honors the component’s “no‐save” policy.

---

## Overview

```cpp
int InputIntComponent::getValue() const;
```

- **Purpose**  
  Fetches the integer stored in this input widget (or component) at runtime. Internally, it delegates to a lower‐level API (`get_value`) passing along the component’s unique identifier (`m_id`), a fallback default of `0`, and the “no‐save” flag (`m_noSave`).

- **When to use**  
  Call `getValue()` whenever you need to read the user’s current numeric input from an `InputIntComponent`. It is safe to call in read‐only contexts (note the method is `const`).

---

## Parameters

This method takes **no** explicit parameters. Instead, it relies on two private members of the class:

| Member     | Type  | Description                                                                                   |
|:-----------|:------|:----------------------------------------------------------------------------------------------|
| `m_id`     | `int` | Unique identifier for this component in the underlying GUI/input framework.                   |
| `m_noSave` | `bool`| If `true`, the returned value will not be persisted in the framework’s internal state store.  |

> **Note:** These members are initialized when the `InputIntComponent` is constructed or configured.

---

## Returns

| Type  | Description                                                                                                    |
|:------|:---------------------------------------------------------------------------------------------------------------|
| `int` | The current integer value associated with this component. If no value has been set by the user, returns `0`. |

---

## Exceptions / Errors

While `getValue()` itself does not explicitly throw exceptions, the underlying `get_value(...)` call may trigger runtime errors in the following circumstances:

| Condition                                      | Behavior / Exception                                  |
|:-----------------------------------------------|:-------------------------------------------------------|
| Invalid or unregistered `m_id`                 | May assert or throw a framework‐specific exception.    |
| Internal data store access failure             | May throw `std::runtime_error` or custom error types. |
| Out‐of‐range or corrupted stored value (rare)   | Returns the fallback default (`0`) or raises an error. |

> **Best Practice:** Wrap calls to `getValue()` in a try/catch block if the GUI framework you’re integrating with can throw exceptions for invalid IDs or I/O errors.

---

## Examples

### Example 1: Simple Retrieval in a Form

```cpp
#include "InputIntComponent.h"

void processForm(InputIntComponent& ageInput)
{
    try {
        int age = ageInput.getValue();
        if (age < 0) {
            std::cerr << "Age cannot be negative, defaulting to 0.\n";
            age = 0;
        }
        std::cout << "User age: " << age << "\n";
    }
    catch (const std::exception& e) {
        std::cerr << "Error reading age input: " << e.what() << "\n";
    }
}
```

### Example 2: Conditional Logic Based on “No‐Save” Mode

```cpp
#include "InputIntComponent.h"

// Suppose we have two modes: preview (no-save) vs. commit (save).
void displayOrCommit(InputIntComponent& quantityInput, bool commitMode)
{
    // toggle no-save behavior
    quantityInput.setNoSave(!commitMode);

    int qty = quantityInput.getValue();
    if (commitMode) {
        std::cout << "Committing quantity: " << qty << "\n";
        // ... code to persist qty ...
    }
    else {
        std::cout << "Preview only (not saved): " << qty << "\n";
    }
}
```

---

## Notes

- **Const-Correctness**  
  `getValue()` is declared `const`, guaranteeing it does not modify any observable state of the `InputIntComponent` object itself (aside from potential internal caching within the GUI system).

- **Default Fallback**  
  The method always passes a default value of `0` into `get_value`. If the framework has no prior value stored for this component, `0` is returned.

- **No-Save Flag**  
  The `m_noSave` flag controls whether the retrieved value should be persisted in the framework’s state store. Toggling this flag before calling `getValue()` allows “preview” modes or transient reads.

- **Thread Safety**  
  Depending on your GUI/input framework, simultaneous calls to `getValue()` from multiple threads may require external synchronization. Consult the framework’s documentation for thread‐safety guarantees.

- **Underlying API**  
  The actual work is done by:
  ```cpp
  int get_value(int componentId, int defaultValue, bool noSave);
  ```
  Any changes to that function’s signature or behavior will directly affect `InputIntComponent::getValue()`.

---

*End of `InputIntComponent::getValue` documentation.*

# getValue

```markdown
# `InputTextComponent::getValue`

```cpp
std::string InputTextComponent::getValue() const;
```

---

## Overview
Retrieves the current text content of the `InputTextComponent`. Internally, this method invokes the templated helper:

```cpp
get_value<std::string>(m_id, /* default */ "", m_noSave);
```

- **`m_id`**: Unique identifier (key) for this component in the storage backend.  
- **`""`**: Default fallback value if nothing has been set yet.  
- **`m_noSave`**: Flag indicating whether to suppress saving the retrieved value back to storage.

If the storage contains no entry for `m_id`, an empty string is returned. When `m_noSave` is `false`, the returned (or default) value is also written back to persistent storage for future sessions.

---

## Parameters
This method takes **no** explicit parameters.

---

## Returns
**`std::string`**  
The current text value of the input component, or an empty string if no value has previously been set or stored.

---

## Exceptions / Errors
- **No direct exceptions** are thrown by `getValue()` itself.
- Any exceptions thrown by the underlying `get_value` call (e.g., `std::bad_alloc`, I/O errors, or custom storage exceptions) will propagate to the caller.
- A missing key in the storage does **not** cause an error—an empty string is simply returned.

---

## Examples

```cpp
#include "InputTextComponent.h"

// Example 1: Fetching a persisted username field
InputTextComponent usernameField("user_name", /*noSave=*/false);
// ... render UI & get user input ...
std::string username = usernameField.getValue();
if (username.empty()) {
    std::cerr << "Error: Username cannot be empty.\n";
}
```

```cpp
#include "InputTextComponent.h"

// Example 2: One-time search query without persistence
InputTextComponent searchField("search_query", /*noSave=*/true);
// ... render UI & get user input ...
std::string query = searchField.getValue();
// Use the query immediately; it will not be saved for the next session.
performSearch(query);
```

---

## Notes
- **Internal State**  
  - `m_id` (component key) and `m_noSave` (persistence flag) are set at construction and govern this call’s behavior.  
- **Default Fallback**  
  Always returns a valid `std::string`; never returns uninitialized or null data.  
- **Persistence Behavior**  
  Controlled by `m_noSave`: when `false`, the retrieved value is saved back to persistent storage.  
- **Thread Safety**  
  Depends on the thread‐safety guarantees of the underlying storage used by `get_value`.  
- **Validation**  
  Callers should validate or sanitize the returned string before further processing.
```


# getValue

# `ToggleComponent::getValue`

Retrieves the current boolean state of the toggle component without modifying or saving it.

---

## Overview

The `getValue` member function of `ToggleComponent` returns the on/off state of the toggle. It delegates the lookup to a lower‐level helper (`get_value`) using this component’s unique identifier. No new state is created or persisted when calling this method—it simply fetches what is already stored or returns a default of `false` if no prior value exists.

```cpp
bool ToggleComponent::getValue() const {
    return get_value(m_id, false, m_noSave);
}
```

---

## Parameters

This method takes **no** explicit parameters:

| Name | Type | Description |
|:----:|:----:|:-----------:|
| *(none)* | — | — |

_All required data (the component’s ID and its “no‐save” flag) is held in the private members `m_id` and `m_noSave`._

---

## Returns

| Type  | Description |
|:-----:|:-----------:|
| `bool` | The current toggle state: `true` for “on”, `false` for “off” (or if no prior value is stored). |

---

## Exceptions / Errors

- This function does **not** throw exceptions under normal usage.
- It relies on the helper function `get_value(id, defaultValue, noSave)`, which itself should be exception‐safe or handle errors internally.  
- If persistence or lookup fails internally, the function will simply return the provided default (`false`).

---

## Examples

### Example 1: Simple feature‐flag check
```cpp
ToggleComponent darkModeToggle("dark_mode");
if (darkModeToggle.getValue()) {
    enableDarkModeUI();
} else {
    disableDarkModeUI();
}
```

### Example 2: Logging the toggle state
```cpp
ToggleComponent debugLoggingToggle("debug_logging");
// Print the current state
std::cout << "Debug logging is "
          << (debugLoggingToggle.getValue() ? "ENABLED" : "DISABLED")
          << std::endl;
```

---

## Notes

- **Const‐correctness**: `getValue()` is marked `const`, ensuring it does not modify any member variables of `ToggleComponent`.
- **Default fallback**: Internally, `get_value(m_id, false, m_noSave)` uses `false` as the fallback if no saved state is found.
- **`m_noSave` flag**: When `m_noSave` is `true`, the call will avoid writing any fallback or cached value back to persistent storage. This is useful for read‐only or ephemeral components.
- **Persistence layer**: The actual storage and retrieval logic resides in the `get_value` helper (not shown here). Ensure that helper is thread‐safe if toggles are accessed concurrently.
- Use this method whenever you need to **read** the toggle state without causing side‐effects or writes. If you need to **modify** and **save** the state, use the corresponding setter method (e.g., `setValue(...)`) instead.

# getValue

# `IntToggleComponent::getValue`

## Overview
Retrieves the current integer toggle state associated with this component’s identifier. Internally, it delegates to the lower‑level `get_value` API, supplying a default fallback of `0` and respecting the component’s “no‑save” flag (`m_noSave`). This method is `const`-qualified and does not modify the component’s state.

---

## Signature
```cpp
int IntToggleComponent::getValue() const;
```

---

## Parameters
This member function does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. Uses internal member variables (`m_id`, `m_noSave`) to fetch the value. |

---

## Returns
| Type | Description |
|------|-------------|
| `int` | The current toggle value. If the underlying `get_value` call fails (e.g., due to an invalid ID), the function returns the provided default value, `0`. |

---

## Exceptions / Errors
- This function itself does **not** throw C++ exceptions.
- Internally, `get_value(m_id, 0, m_noSave)` may perform error checking:
  - If `m_id` is invalid or not registered, it will return the default value (`0`).
  - No exceptions are propagated upward; error handling is deferred to return codes.

---

## Examples

### Example 1: Basic Usage
```cpp
// Assume `toggle` was constructed with a valid ID, e.g. "show_debug_info".
IntToggleComponent toggle("show_debug_info", /*noSave=*/false);

// Retrieve the current toggle value.
int debugFlag = toggle.getValue();
if (debugFlag != 0) {
    std::cout << "Debug mode is ON." << std::endl;
} else {
    std::cout << "Debug mode is OFF." << std::endl;
}
```

### Example 2: Using a No‑Save Toggle
```cpp
// A temporary toggle that should not persist its value.
IntToggleComponent tempToggle("temporary_option", /*noSave=*/true);

// Even if the system attempts to save the state, m_noSave=true prevents persistence.
int tempState = tempToggle.getValue();
std::cout << "Temporary option state: " << tempState << std::endl;
```

---

## Notes
- **Internal Delegation**:  
  The implementation is a thin wrapper around:
  ```cpp
  get_value(m_id, /*default=*/0, m_noSave);
  ```
  where:
  - `m_id` is the unique identifier for this toggle component.
  - The second argument (`0`) is the fallback if no value is yet stored.
  - `m_noSave` determines whether the retrieved value should be persisted.

- **Default Behavior**:  
  By using a default return of `0`, callers can reliably interpret a “false” or “off” state in boolean contexts.

- **Thread Safety**:  
  Thread safety depends entirely on the underlying `get_value` implementation. If your application is multi‑threaded, ensure that the global/state storage accessed by `get_value` is properly synchronized.

- **Performance Consideration**:  
  Since this method may involve lookups in a registry or configuration store, avoid calling it in tight loops where performance is critical. Cache the result locally if needed.

# getValue

```markdown
# `RadioButtonComponent::getValue`

---

## Overview

`getValue` is a const member function of the `RadioButtonComponent` class that retrieves the currently selected radio‐button value (or index) for this component. Under the hood, it calls the low‐level `get_value` API with the component’s internal identifier, a default value of `0`, and a flag that controls whether the value should be saved persistently (`m_noSave`).

---

## Syntax

```cpp
int RadioButtonComponent::getValue() const;
```

---

## Parameters

This method does **not** take any user‐supplied parameters. Instead, it relies on two private members of the class:

| Member    | Type    | Description                                                                 |
|:----------|:--------|:----------------------------------------------------------------------------|
| `m_id`    | `int`   | Unique identifier for this radio‐button group (used by the underlying API).  |
| `m_noSave`| `bool`  | If `true`, suppresses persistent saving of the value in the underlying API.  |

---

## Return Value

| Type  | Description                                                                                               |
|:------|:----------------------------------------------------------------------------------------------------------|
| `int` | The index/value of the currently selected radio‐button. If no selection has been made or the state is not saved, this returns the default value of `0`. |

---

## Errors & Exceptions

- **No C++ exceptions** are thrown directly by `getValue()`.
- If `m_id` is invalid or uninitialized, the underlying `get_value` API **may** assert or return an undefined result. Always ensure the component has been properly constructed and initialized before calling `getValue()`.
- The return value is bounded by whatever the underlying implementation of `get_value` defines; out‐of‐range situations should be checked by the caller if applicable.

---

## Examples

### Example 1: Basic Usage

Retrieve the selected index and act upon it:

```cpp
#include "RadioButtonComponent.h"

// ... widget initialization code ...

RadioButtonComponent radioGroup(/* id = */ 42, /* noSave = */ false);

// Later, e.g. in an event handler:
int selectedIndex = radioGroup.getValue();
switch (selectedIndex) {
    case 0:
        // First radio button selected
        std::cout << "Option A is chosen.\n";
        break;
    case 1:
        // Second radio button selected
        std::cout << "Option B is chosen.\n";
        break;
    default:
        std::cout << "No valid selection.\n";
        break;
}
```

### Example 2: Conditional Logic & No‐Save Mode

Using a radio group in "no‐save" mode (i.e., the choice is ephemeral):

```cpp
// Construct a radio group that does NOT persist the selection.
RadioButtonComponent tempChoice(/* id = */ 101, /* noSave = */ true);

// ... UI layout code ...

// Query the choice when the user clicks "Apply"
void onApplyClicked() {
    int tempIndex = tempChoice.getValue();
    if (tempIndex == 2) {
        // The third option was selected
        performSpecialAction();
    } else {
        // Other options or default
        performStandardAction();
    }
}
```

---

## Notes

- **Underlying Call**:  
  Internally, `getValue()` is implemented as:  
  ```cpp
  return get_value(m_id, /* defaultValue= */ 0, m_noSave);
  ```
- **Default Value**:  
  The second argument to `get_value` is `0`, so if the radio group has never been set or if the saved state is disabled, the method returns `0`.
- **Thread Affinity**:  
  Typically, GUI‐related getters should be called on the main/UI thread only. Consult your framework’s threading model.
- **Const‐Correctness**:  
  Because `getValue()` is marked `const`, it can be called on both mutable and immutable (`const`) instances of `RadioButtonComponent`.
- **Persistence Control**:  
  The `m_noSave` flag allows temporary, non‐persistent user choices. If you want selections to be remembered across sessions, construct the component with `m_noSave == false`.

---

*Document version: 1.0*  
*Last updated: 2023‑10‑03*
```

# getValue

```markdown
# `SliderComponent::getValue`

---

## Overview

Retrieves the current numeric value of this slider component by invoking the underlying `get_value` API. This method does **not** modify the slider state (declared `const`) and returns a floating‑point number that represents the slider’s current position or setting. If the slider identifier is not found or no value has been stored yet, a default of `0.0f` is returned.

---

## Declaration

```cpp
// SliderComponent.h

/// Returns the slider's current value.
///
/// Internally calls get_value(m_id, 0.f, m_noSave).
float getValue() const;
```

---

## Parameters

This method takes **no** explicit parameters.

| Member Used    | Type        | Description                                                                 |
| -------------- | ----------- | --------------------------------------------------------------------------- |
| `m_id`         | `std::string` (or `IDType`) | Unique identifier for this slider in the UI or persistence layer.      |
| `m_noSave`     | `bool`      | If `true`, the slider value is fetched without updating/persisting storage. |

> **Note:** `m_id` and `m_noSave` are private member variables of `SliderComponent`.

---

## Returns

| Type    | Description                                                                                  |
| ------- | -------------------------------------------------------------------------------------------- |
| `float` | The current value of the slider. If no value has been set or the ID is invalid, returns `0.0f`. |

---

## Exceptions / Error Handling

- This function itself does **not** throw any exceptions.
- If the underlying `get_value(...)` API can throw (e.g., on invalid ID or I/O failure), exceptions will propagate to the caller.
- In non‑exception builds or in case of lookup failure, the return value simply falls back to `0.0f`.

---

## Usage Examples

### Example 1: Basic Retrieval

```cpp
#include "SliderComponent.h"

void updateSettingsUI(SliderComponent& volumeSlider) {
    // Fetch current slider value (0.0 – 1.0 range)
    float currentVolume = volumeSlider.getValue();
    std::cout << "User volume setting: " << currentVolume << std::endl;
}
```

### Example 2: Conditional Logic Based on Slider Value

```cpp
#include "SliderComponent.h"

void adjustBrightness(SliderComponent& brightnessSlider) {
    float brightness = brightnessSlider.getValue();

    if (brightness < 0.2f) {
        std::cout << "Brightness is very low, increasing to 20%.\n";
        // (Hypothetical setter call)
        // brightnessSlider.setValue(0.2f);
    } else {
        std::cout << "Brightness is acceptable: " << brightness << "\n";
    }
}
```

---

## Notes

- **Default Value**: The hard‑coded default is `0.0f`. If you require a different fallback, use a wrapper or extend the component.
- **Persistence Control**:  
  - If `m_noSave` is `false`, the API may record (persist) each retrieval or automatically update last‐seen values.  
  - If `m_noSave` is `true`, the value is read in a “read‑only” fashion (no persistence side‑effects).
- **Thread Safety**: Depends on the thread‑safety guarantees of the underlying `get_value` implementation. The `const` qualifier only ensures no modification of `SliderComponent` internals.
- **Range Enforcement**: This function does not enforce slider bounds; bounds checking should be handled elsewhere (e.g., when setting the value or configuring the slider widget).

---

*Generated on:* `YYYY-MM-DD`  
*Component Version:* `SliderComponent v1.x`
```

# get_value

```markdown
# `get_value`

---

## Overview

`get_value` is a lightweight, templated utility function that retrieves a configuration value by its key. It abstracts away whether to fetch the setting from a permanent store or a temporary (override) store. If the requested key is not found (or if any retrieval error occurs), a user-provided default value is returned.

---

## Template Parameters

| Name | Description                                              |
| ---- | -------------------------------------------------------- |
| `T`  | The type of the configuration value to retrieve (e.g., `int`, `double`, `std::string`, custom types). |

---

## Function Signature

```cpp
template <typename T>
T get_value(std::string_view key,
            T defaultValue,
            bool useTemp);
```

---

## Parameters

| Parameter      | Type                | Description                                                                                     |
| -------------- | ------------------- | ----------------------------------------------------------------------------------------------- |
| `key`          | `std::string_view`  | The unique identifier of the configuration entry.                                               |
| `defaultValue` | `T`                 | The fallback value to return if the key is not present in the chosen store or conversion fails. |
| `useTemp`      | `bool`              | If `true`, retrieve from the temporary (override) store; otherwise, retrieve from the permanent store. |

---

## Return Value

- **Type:** `T`
- **Description:**  
  - Returns the value associated with `key` in the selected store (`temp` or `permanent`).  
  - If the lookup fails or the stored value cannot be converted to `T`, returns `defaultValue`.

---

## Exceptions / Error Handling

This function itself does not explicitly throw beyond what the underlying configuration APIs may throw. Be aware that `config::get<T>(...)` and `config::getTemp<T>(...)` can propagate exceptions such as:

- `config::ConfigException` (or a similarly named exception in your configuration system) if the key is malformed or missing.
- `std::invalid_argument` or `std::runtime_error` if the stored value cannot be converted to the requested type `T`.

**Recommendation:**  
Wrap calls to `get_value` in a try/catch block if you need to handle or log configuration-specific errors, or ensure your defaults are sufficient to mask conversion issues.

---

## Examples

### 1. Retrieve an Integer Value

```cpp
#include <iostream>
#include "config.hpp"   // hypothetical header for config::get/ getTemp

int main() {
    // Attempt to read the max_connection_count from the permanent config.
    // If not found or invalid, default to 10.
    int maxConnections = get_value<int>("server.max_connection_count", 10, /*useTemp=*/ false);

    std::cout << "Max connections: " << maxConnections << "\n";
    return 0;
}
```

### 2. Using a Temporary Override for a String Value

```cpp
#include <iostream>
#include <string>
#include "config.hpp"

void reloadDatabaseConfig() {
    // A temporary override was set elsewhere in the application.
    // Here, we choose to read from the override store.
    std::string dbHost = get_value<std::string>("database.host", 
                                                "localhost", 
                                                /*useTemp=*/ true);

    std::cout << "Connecting to DB host: " << dbHost << "\n";
}
```

### 3. Fetching a Custom Struct or Complex Type

```cpp
#include <vector>
#include <string>
#include "config.hpp"

// Suppose we have a vector of ports in our config: ports = [8000, 8001, 8002]
int main() {
    std::vector<int> defaultPorts = {8080};
    auto ports = get_value<std::vector<int>>("network.ports", defaultPorts, false);

    for (int port : ports) {
        std::cout << "Listening on port " << port << "\n";
    }
    return 0;
}
```

---

## Notes

- **Delegation:**  
  `get_value` simply delegates to `config::get<T>()` (permanent store) or `config::getTemp<T>()` (temporary/override store) based on the `useTemp` flag.
- **Thread Safety:**  
  Ensure that your underlying configuration library (`config::get` / `config::getTemp`) is thread-safe if you call `get_value` concurrently.
- **Default Values:**  
  Always choose sensible defaults. Relying on defaults can help your application remain resilient against missing or corrupt configuration entries.
- **Conversion Semantics:**  
  The ability to convert the stored configuration string (or binary blob) into `T` depends on specializations or serializers you have registered with your configuration system.

---

*End of documentation for `get_value`.*  
```

# globFiles

```markdown
# `globFiles`

## Overview
`globFiles` refreshes the file listing that `FilesystemComboComponent` exposes by scanning the current directory (`m_directory`) and collecting every nested entry. Internally, it clears the existing list (`m_items`) and then performs a recursive traversal of `m_directory`, accumulating each discovered path. The method is designed to safely skip non-existent directories and avoid throwing exceptions by relying on `std::error_code`.

## Parameters
This method takes no parameters.

## Returns
- **Return Type:** `void`
- **Description:** The method does not return a value. Instead, it updates the component’s internal `m_items` collection with the paths discovered during the filesystem traversal.

## Exceptions / Errors
- The method suppresses exceptions by using `std::error_code` with both `std::filesystem::exists` and `std::filesystem::recursive_directory_iterator`. As a result, filesystem errors (such as permission denied, non-existent directories, etc.) will not throw; they simply prevent `m_items` from being populated.
- If `m_directory` does not exist or cannot be accessed, the method exits early and leaves `m_items` empty.

## Examples

### Example 1: Refreshing the list after changing the directory
```cpp
FilesystemComboComponent combo;
combo.setDirectory("/home/user/documents");
combo.globFiles(); // m_items now contains the recursive file listing
combo.updateUserInterface(); // use the refreshed list to populate dropdowns, etc.
```

### Example 2: Preparing a list of files for downstream processing
```cpp
FilesystemComboComponent combo;
combo.setDirectory("C:\\Projects");
combo.globFiles();

for (const auto& path : combo.getItems()) {
    if (path.extension() == ".txt") {
        processTextFile(path); // Filter and process specific file types
    }
}
```

## Notes
- Before traversing, `m_items` is cleared to ensure the component’s state accurately reflects the current `m_directory`.
- The method relies on `std::filesystem::recursive_directory_iterator` with an `std::error_code` argument, which prevents the iterator from throwing exceptions even in the face of inaccessible files.
- Because the iteration is recursive, extremely deep or large directory trees can take longer to scan; consider invoking `globFiles` asynchronously if used in a UI thread.
- The method assumes that `m_directory` has been set externally and is a valid path string; it does not validate beyond checking for existence via `std::filesystem::exists`.
```

# handleKeybinds

```markdown
### `ButtonComponent::handleKeybinds`

#### Overview
`handleKeybinds` wires the button’s title into the global keybind manager so that pressing a matching key immediately triggers the button’s callback. This is typically used in UI contexts where keyboard shortcuts should activate buttons without additional mouse input.

#### Parameters
This method takes no parameters.

#### Returns
- `ButtonComponent*`: Returns the button instance (`this`) to allow call chaining (e.g., configuring the component inline).

#### Exceptions / Errors
- None. However, the underlying `keybinds::Manager::registerKeybind` might log or assert if registration fails (e.g., duplicate identifiers), depending on the implementation of the keybind manager.

#### Examples

```cpp
// Example 1: Bind a button to a key once it is created.
auto* myButton = new ButtonComponent("Submit");
myButton->handleKeybinds()->setCallback([](){ submitForm(); });
```

```cpp
// Example 2: Use in a fluent interface when building a control.
WindowBuilder builder;
builder.addButton("Refresh")
       ->handleKeybinds()
       ->setCallback([](){ refreshData(); });
```

#### Notes
- The keybind identifier is derived from the button’s title (`button.<title>`). Titles should be unique in contexts where keybinds must not clash.
- The registered keybind only triggers the callback when the key is pressed down (`down == true`); key release events are ignored.
- Once this method is called, `m_hasKeybind` is set to `true`, indicating that the button now has an associated keybind.

# handleKeybinds

```markdown
# `FloatToggleComponent::handleKeybinds`

## Overview
`handleKeybinds` wires the float toggle component to the global keybind manager so that pressing the associated key toggles the component’s value. When the key is pressed, the method flips the stored boolean state (either saving permanently or temporarily based on `m_noSave`) and triggers the component’s callback to notify listeners of the change.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `FloatToggleComponent*`
- **Description:** Returns `this` pointer to allow method chaining when configuring the component fluently.

## Exceptions / Errors
- **None.** This method does not throw exceptions. It assumes that the keybind manager and config system are available and functional.

## Examples

### Example 1: Enabling a toggle shortcut during initialization
```cpp
auto* toggle = FloatToggleComponent::create("auto_save", "Auto Save")
    ->setDefault(true)
    ->handleKeybinds(); // Registers a keybind so the user can toggle via hotkey
```

### Example 2: Chaining multiple setup calls before exposing the component
```cpp
auto* toggle = FloatToggleComponent::create("night_mode", "Night Mode")
    ->setCallback([] { applyNightMode(); })
    ->handleKeybinds()
    ->setVisible(true);
```

## Notes
- The method registers a keybind through `keybinds::Manager::get()->registerKeybind`, using the component’s ID and title.
- When the key is pressed (i.e., `down == true`), it toggles the saved state stored under the key `${componentId}.toggle`. The storage location depends on `m_noSave` (temporary vs. persistent).
- After updating the config, the component’s callback is invoked via `triggerCallback()` so that dependent UI or logic reacts immediately.
- Once invoked, `m_hasKeybind` is set to `true` to track that a keybind has been registered, preventing duplicate registrations.

# handleKeybinds

```markdown
## `IntToggleComponent::handleKeybinds`

### Overview
Registers a key binding for the toggle component so that pressing the assigned key toggles the component’s value. When triggered, it flips the stored boolean (either persistent or temporary, depending on configuration) and fires the component’s callback.

### Parameters
This method takes no parameters.

### Returns
- **Type:** `IntToggleComponent*`
- **Description:** Returns `this`, allowing for call chaining during component setup.

### Exceptions / Errors
- None documented. However, if `keybinds::Manager::get()` returns `nullptr` or keybind registration fails internally, the behavior depends on those implementations, which are not detailed here.

### Examples

#### Example 1: Registering a keybind while constructing a toggle
```cpp
auto toggle = gui.addIntToggle("autosave")->handleKeybinds();
// After this call, pressing the configured key will toggle the autosave setting
```

#### Example 2: Fluent interface chain
```cpp
componentGroup
    .addIntToggle("debug_mode")
    .setDefault(true)
    .handleKeybinds()
    .setCallback([](int value) {
        // React to debug mode toggles
    });
```

### Notes
- The keybind is registered via `keybinds::Manager::get()->registerKeybind()`, binding the component’s ID and title to a lambda that flips the configuration value.
- The configuration key used is `"<component_id>.toggle"`; the current value defaults to `false` if unset.
- If `m_noSave` is `true`, the toggle uses `config::setTemp()` so the value is not persisted; otherwise, it uses `config::set()` for persistent storage.
- The callback set on the component is always triggered after the toggle value changes, allowing for UI updates or side effects.
- The method sets `m_hasKeybind` to `true`, signaling that this component now has an active key binding.
- Since this is designed for UI/input handling, consider ensuring that `handleKeybinds()` is invoked during component setup before the first key input occurs.
```

# handleKeybinds

# `LabelSettingsComponent::handleKeybinds`

Registers a keybind with the global keybind manager to toggle the visibility of this label and invokes the edit callback when the key is pressed. Returns the same component instance to allow method chaining.

---

## Prototype

```cpp
LabelSettingsComponent* LabelSettingsComponent::handleKeybinds();
```

---

## Overview

`handleKeybinds` wires up a keyboard shortcut for the label represented by this component. Internally, it:

1. Constructs a unique keybind identifier based on the label’s ID (`"label.{id}"`).
2. Registers a callback that toggles `m_settings->visible` when the key is pressed (on key-down).
3. Invokes `triggerEditCallback()` so that any UI or logic tied to changes in the label settings can react.
4. Marks the component as having an active keybind (`m_hasKeybind = true`).
5. Returns `this` for fluent configuration chaining.

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Return Type                  | Description                                                                                             |
|------------------------------|---------------------------------------------------------------------------------------------------------|
| `LabelSettingsComponent*`    | Pointer to the current `LabelSettingsComponent` instance (`this`), allowing further chained calls.     |

---

## Exceptions / Error Conditions

Although `handleKeybinds` does not explicitly throw, the following issues may arise:

| Condition                                        | Possible Result                                                 |
|--------------------------------------------------|-----------------------------------------------------------------|
| `fmt::format` receives invalid arguments          | Throws `fmt::format_error`                                      |
| `keybinds::Manager::get()` returns `nullptr`      | Dereferencing causes undefined behavior (likely a crash)        |
| Duplicate or malformed keybind registration       | Depends on `keybinds::Manager` implementation (may log or throw)|
| `m_settings` is null or contains invalid fields   | Undefined behavior                                              |

> **Precondition:** Ensure `m_settings` is a valid, fully initialized pointer before calling.

---

## Examples

### Example 1: Basic Keybind Registration

```cpp
// Assume LabelSettings holds (id, name, visible) and triggerEditCallback()
// is used to refresh the UI after changes.
auto settings = new LabelSettings(42, "Debug Label", true);
auto labelComp = new LabelSettingsComponent(settings);

// Register the keybind. Now pressing the assigned key toggles visibility.
labelComp->handleKeybinds();
```

### Example 2: Chaining Additional Configuration

```cpp
auto settings = new LabelSettings(7, "FPS Counter", false);
auto fpsLabel = new LabelSettingsComponent(settings);

// Chain handleKeybinds() with other setup methods for concise initialization.
fpsLabel->handleKeybinds()
        ->setPosition(10, 10)
        ->setFontSize(12)
        ->setColor(Color::White);

// Pressing the configured key will toggle the FPS counter’s visibility
// and automatically trigger the edit callback to update the display.
```

---

## Notes & Considerations

- **Keybind ID Format**  
  Uses `fmt::format("label.{}", m_settings->id)`. Ensure each `id` is unique across all label components to avoid conflicts.

- **Key-Down Only**  
  The lambda checks `if (!down) return;` so that only the key-down event toggles visibility, preventing double toggles on key release.

- **One-Time Setup**  
  Calling `handleKeybinds()` multiple times without resetting `m_hasKeybind` may register duplicate callbacks. Best practice is to invoke it exactly once during initialization.

- **Edit Callback**  
  `triggerEditCallback()` should be implemented to notify the rest of the system (e.g., UI layer) that the label settings have changed.

- **Thread Safety**  
  Register keybinds from the main/UI thread (or the thread owning `keybinds::Manager`) to avoid race conditions.

---

*End of documentation*

# handleKeybinds

```markdown
# `RadioButtonComponent::handleKeybinds`

Registers a keyboard shortcut for the radio button and enables the component to react to the bound key input.

---

## Overview

`handleKeybinds` associates a unique keybinding with the radio button component so that pressing the bound key automatically selects the currently highlighted choice and dispatches the component’s callback. It constructs a unique key identifier (`m_id-m_value`), registers it with the global `keybinds::Manager`, and wires the registered callback to fetch the current choice, update the component state, and trigger any user-provided callback logic. After registration, the component remembers that a keybind exists by setting `m_hasKeybind`.

---

## Parameters

This method has **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| – | – | – |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `RadioButtonComponent*` | Returns `this` pointer to allow method chaining after keybind registration. |

---

## Exceptions / Errors

- The method does **not** throw any exceptions.
- All operations are limited to in-process keybind registration; any errors originating from `keybinds::Manager` (such as duplicate registrations) are assumed to be handled internally by that system. This method does not perform additional error checking.

---

## Examples

### Example 1: Simple keybind activation after radio setup

```cpp
RadioButtonComponent difficultySelector;
difficultySelector.addOption("Easy", 0);
difficultySelector.addOption("Normal", 1);
difficultySelector.addOption("Hard", 2);
difficultySelector.setValue(1); // Default to Normal

difficultySelector.handleKeybinds(); // Bind current selection to keys configured in keybind manager
```

After calling `handleKeybinds`, pressing the configured key triggers the selected difficulty to be applied and any callbacks registered via `setSelectedChangedCallback`.

---

### Example 2: Chained configuration in UI builder

```cpp
auto selector = std::make_shared<RadioButtonComponent>("Audio Mode");
selector->addOption("Stereo", 0);
selector->addOption("Mono", 1);
selector->setSelectedChangedCallback([](int value) {
    applyAudioMode(value);
});

// Register keybind and continue configuring in one statement
selector->handleKeybinds()
        ->setValue(1); // Immediately set Mono after binding if needed
```

Binding the key before changing the value ensures that the bound shortcut always references the most recent selection logic.

---

## Notes

- The keybind identifier is derived from the component’s `m_id` and current `m_value`, so changing `m_value` later without re-registering may lead to stale keybind mappings. If the set of options changes dynamically, re-invoke `handleKeybinds` after updating `m_value`.
- The registered callback only responds to key-down events (`if (!down) return;`), preventing duplicate triggers on key release.
- Calling `handleKeybinds` multiple times has no built-in safeguard against duplicate registrations; ensure keybinds are managed explicitly (e.g., unregister before re-binding) if the component lifecycle requires it.
- After invocation, `m_hasKeybind` is marked true, which may influence other parts of the UI framework (like rendering keybind hints).
- This method assumes that `keybinds::Manager::get()` is valid and accessible at the time of registration (typically during UI setup).
```

# handleKeybinds

# `ToggleComponent::handleKeybinds`

```cpp
/// Registers a keybind for this ToggleComponent so that pressing the
/// configured hotkey will flip its state, update its stored value,
/// and invoke its callback.
ToggleComponent* ToggleComponent::handleKeybinds();
```

---

## Overview

`handleKeybinds` hooks this `ToggleComponent` into the global keybind system (`keybinds::Manager`). Internally, it registers a lambda that listens for the component’s configured hotkey. On a key‑down event, the lambda:

1. Toggles the component’s boolean state (`!getValue()`),
2. Persists the new state via `setValue(...)`, and
3. Fires any user‑supplied callback with the updated value.

Finally, it marks the component as having an active keybind (`m_hasKeybind = true`) and returns `this` for fluent API chaining.

---

## Parameters

This method does **not** accept explicit arguments. Instead, it uses the component’s internal members:

| Member     | Type           | Description                                                              |
| :--------- | :------------- | :----------------------------------------------------------------------- |
| `m_id`     | `IDType`¹      | Unique identifier under which this component’s keybind is stored/loaded. |
| `m_title`  | `std::string`  | Human‑readable label displayed in keybind UIs (e.g. “Toggle Night Mode”).  |

> ¹ _The actual type of `m_id` depends on your codebase (e.g. `std::string`, `GUID`, etc.)._

---

## Returns

| Type                | Description                                              |
| :------------------ | :------------------------------------------------------- |
| `ToggleComponent*`  | Pointer to **this** instance, enabling method chaining.  |

---

## Exceptions / Errors

`handleKeybinds()` does not catch errors from the keybind system. Any exceptions thrown by `keybinds::Manager::get()` or `registerKeybind()` will propagate:

| Exception Type         | Cause                                                                       |
| :--------------------- | :-------------------------------------------------------------------------- |
| `std::runtime_error`   | The keybind manager is uninitialized or fails to register the keybind.      |
| `std::invalid_argument`| `m_id` or `m_title` is empty/invalid per the manager’s validation rules.    |
| `std::exception`       | Other generic failures during lookup or registration.                       |

---

## Examples

### 1. Basic Registration

```cpp
// Create a toggle for showing a debug overlay.
ToggleComponent* debugToggle = new ToggleComponent("debug_overlay", "Debug Overlay");

// Attach a callback that shows/hides the overlay when toggled.
debugToggle->setCallback([](bool on) {
    if (on)  enableDebugOverlay();
    else     disableDebugOverlay();
});

// Register the keybind (e.g. F1) so pressing F1 flips the toggle.
debugToggle->handleKeybinds();
```

### 2. Fluent/Chained Usage in a Menu Builder

```cpp
menu
  .add<ToggleComponent>("night_mode", "Night Mode", [](bool enabled) {
      applyNightTheme(enabled);
  })
  ->handleKeybinds()                   // Binds the default/custom key (e.g. N)
  ->setTooltip("Press N to toggle night mode");
```

---

## Notes

- **Key‑down only**  
  The lambda is executed only when the key goes down (`down == true`). Key‑up events are ignored.
- **Single binding**  
  Calling `handleKeybinds()` more than once will overwrite the previous binding. After the first call, `m_hasKeybind` remains `true`.
- **Persistence**  
  `m_id` is used by the keybind manager to load/save the user’s custom shortcut. Ensure each component uses a unique ID.
- **Initialization order**  
  Make sure `keybinds::Manager::get()` is initialized (typically at application startup) before calling this method.
- **Thread safety**  
  Registering keybinds should occur on the main/UI thread unless your keybind manager explicitly supports concurrent registration.

---

*Document version: 1.0  
Last updated: 2023-11-28*

# hasKeybind

```markdown
# `ButtonComponent::hasKeybind`

## Overview
`hasKeybind` is a simple accessor method that indicates whether a specific `ButtonComponent` instance currently has a key binding assigned. It returns a boolean flag (`true` if a keybind exists, `false` otherwise), allowing UI logic or input-handling systems to query the binding state of a button.

---

## Parameters
This method does not take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters |

---

## Returns
| Type   | Description                                                                 |
|:------:|---------------------------------------------------------------------------- |
| `bool` | `true` if the button has an assigned keybind; otherwise `false`.            |

---

## Exceptions / Errors
This function is guaranteed to complete in constant time and does not throw any exceptions.

---

## Examples

### Example 1: Conditional UI Highlighting
```cpp
// Suppose `myButton` is part of a menu where bound buttons are highlighted.
ButtonComponent myButton;
// ... code that potentially sets up a keybind on myButton ...
if (myButton.hasKeybind()) {
    // Highlight the button to show it can be triggered via keyboard
    myButton.setHighlightColor(Color::Yellow);
} else {
    // Default appearance for unbound buttons
    myButton.setHighlightColor(Color::Gray);
}
```

### Example 2: Logging Unbound Buttons at Startup
```cpp
// During application initialization, warn if there are buttons without keybinds.
std::vector<ButtonComponent> buttons = uiManager.getAllButtons();
for (const auto& button : buttons) {
    if (!button.hasKeybind()) {
        Logger::warn("Button '" + button.getName() + "' has no keybind assigned.");
    }
}
```

---

## Notes
- **Implementation detail**:  
  This method simply returns the private member variable `m_hasKeybind`.  
  ```cpp
  bool ButtonComponent::hasKeybind() const { 
      return m_hasKeybind; 
  }
  ```
- **Complexity**:  
  Runs in O(1) time and does not modify object state (marked `const`).
- **Thread safety**:  
  As a read-only accessor, it is safe to call concurrently from multiple threads provided the `ButtonComponent` instance is not being modified elsewhere.
- **Usage context**:  
  Typically used by input management or UI rendering code to decide how to display or route button events.

```

# hasKeybind

# `FloatToggleComponent::hasKeybind`

```cpp
bool FloatToggleComponent::hasKeybind() const;
```

---

## Overview

The `hasKeybind` method is an accessor that reports whether a `FloatToggleComponent` instance currently has a keybind assigned. It simply returns the internal Boolean flag `m_hasKeybind` without modifying any state. This is useful for quickly checking if key‐driven toggling is enabled for this component.

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| *(none)*  | N/A  | —           |

---

## Returns

| Return Type | Description                                                  |
|-------------|--------------------------------------------------------------|
| `bool`      | `true` if a keybind has been set on this component; `false` otherwise. |

---

## Exceptions / Errors

This method is guaranteed **not** to throw any exceptions. It does not perform any dynamic allocations, I/O, or other operations that could fail.

---

## Examples

### Example 1: Basic keybind check

```cpp
#include "FloatToggleComponent.h"

void applySettings(FloatToggleComponent& component) {
    // If this component already has a keybind, skip setting a new one.
    if (component.hasKeybind()) {
        std::cout << "Keybind is already set; leaving existing binding intact.\n";
    } else {
        component.setKeybind('F');  // Hypothetical setter
        std::cout << "Assigned default keybind: F\n";
    }
}
```

### Example 2: Conditional UI display

```cpp
#include "FloatToggleComponent.h"

// Render UI controls only if the component supports keyboard toggles
void renderControls(const FloatToggleComponent& component) {
    if (component.hasKeybind()) {
        // Show UI hint for toggling via keyboard
        ui::label("Press the assigned key to toggle this value.");
    } else {
        // Fall back to on-screen toggle button
        ui::button("Toggle Value");
    }
}
```

---

## Notes

- **Implementation detail**:  
  This method is typically inlined by the compiler for maximum performance. Its body is simply:
  ```cpp
  bool FloatToggleComponent::hasKeybind() const
  {
      return m_hasKeybind;
  }
  ```
- **Thread safety**:  
  Reading a `bool` flag is atomic on most architectures, but if `m_hasKeybind` may be modified concurrently, you must ensure external synchronization.
- **Related methods**:  
  - `void setKeybind(char key);`  
  - `char getKeybind() const;`  
  Use these to assign or retrieve the actual keybind value.
- **Default state**:  
  Unless explicitly set with `setKeybind(...)`, `m_hasKeybind` defaults to `false`.
- This accessor does **not** initialize or modify `m_hasKeybind`; it only observes its current state.

# hasKeybind

```markdown
## `bool IntToggleComponent::hasKeybind() const`

### Overview
Query whether this `IntToggleComponent` currently has an active key binding.  
This inline accessor returns the internal flag `m_hasKeybind`, which is set whenever a key bind has been established via calls such as `setKeybind()`.

---

### Parameters
This method does not take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

### Returns
| Type  | Description                                                       |
|:-----:|-------------------------------------------------------------------|
| bool  | `true` if a keybind has been set on this component; `false` otherwise. |

---

### Exceptions / Errors
This function is guaranteed **not** to throw any exceptions. It performs a simple flag lookup and is declared `noexcept` by design.

---

### Examples

#### Example 1: Basic presence check
```cpp
#include "IntToggleComponent.h"
#include <iostream>

int main()
{
    IntToggleComponent toggle;

// At this point, no keybind has been assigned:
    std::cout << std::boolalpha
              << "Has keybind? " << toggle.hasKeybind()  // prints: Has keybind? false
              << std::endl;

// Assign a keybind (e.g., F1):
    toggle.setKeybind(Key::F1);

    std::cout << "Has keybind? " << toggle.hasKeybind() << std::endl;  // prints: true

    return 0;
}
```

#### Example 2: Conditional logic based on bind state
```cpp
#include "IntToggleComponent.h"
#include "InputManager.h"
#include "ConfigLoader.h"
#include <iostream>

void setupToggleFromConfig(IntToggleComponent &toggle, InputManager &inputMgr)
{
    // Attempt to read a saved keybind from configuration
    Key configuredKey = ConfigLoader::instance().getKeybind("toggle_state");
    if (configuredKey.isValid()) {
        toggle.setKeybind(configuredKey);
    }

    // Register a callback only if a bind exists
    if (toggle.hasKeybind()) {
        inputMgr.registerHandler(toggle.getKeybind(),
            [&toggle]() {
                toggle.toggleValue();
            }
        );
    } else {
        std::cerr << "Warning: No keybind found for IntToggleComponent 'toggle_state'.\n";
    }
}
```

---

### Notes
- **Inline, O(1)**: Implemented as `inline bool hasKeybind() const { return m_hasKeybind; }` for zero-overhead access.
- **Const-correctness**: Marked `const` to allow calling on constant instances of `IntToggleComponent`.
- **Thread safety**: This accessor does not synchronize access. If your application may modify keybinds from multiple threads, external synchronization (mutexes, locks, etc.) is required.
- **Usage**: Typically paired with `setKeybind()`, `clearKeybind()` and `getKeybind()` to manage and retrieve the bound key.
```

# hasKeybind

# `LabelSettingsComponent::hasKeybind`

```cpp
bool hasKeybind() const;
```

---

## Overview
The `hasKeybind` method checks whether a key binding has been assigned to this `LabelSettingsComponent`. It provides a simple, read‑only query into the component’s internal state flag (`m_hasKeybind`), indicating if a user or system action is currently bound to this label.

---

## Parameters
This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| *(none)* | — | — |

---

## Returns
| Type | Description |
|:----:|:-----------:|
| `bool` | Returns `true` if a keybind is currently set on this component; otherwise returns `false`. |

---

## Exceptions / Errors
This function is guaranteed **not** to throw exceptions. It simply reads and returns an internal boolean flag.

---

## Examples

### Example 1: Simple Query in Rendering Path
```cpp
// Suppose we are drawing a UI label and want to display a keybind hint if present.
void drawLabelWithHint(const LabelSettingsComponent& settings) {
    std::string labelText = settings.getLabelText();
    if (settings.hasKeybind()) {
        labelText += " [" + settings.getKeybindString() + "]";
    }
    renderText(labelText);
}
```

### Example 2: Conditional Enabling of Input Handling
```cpp
// Enable or disable input processing based on whether a keybind is assigned.
void processInput(LabelSettingsComponent& settings, const InputEvent& event) {
    if (!settings.hasKeybind()) {
        // Skip handling if no keybind is set
        return;
    }

    if (event.key == settings.getKeybindCode()) {
        settings.invokeAction();
    }
}
```

---

## Notes
- **Const-correctness**: Declared `const`, so calling `hasKeybind()` will not modify the component’s state.
- **Implementation detail**: Internally returns the private member `m_hasKeybind`.
- **Thread Safety**: If `LabelSettingsComponent` is accessed from multiple threads, ensure proper synchronization when setting or clearing the keybind flag (e.g., via a mutex), otherwise reading `m_hasKeybind` may be racy.
- **Lifecycle**: The flag `m_hasKeybind` should be maintained consistently by setter methods (e.g., `setKeybind(...)`, `clearKeybind()`) to reflect the true binding state.  
- **Performance**: This is a trivial, constant‑time lookup—suitable for frequent calls in rendering or input loops.

# hasKeybind

# `RadioButtonComponent::hasKeybind()`

---

## Overview
The `hasKeybind` member function provides a simple, read‑only query to determine whether a `RadioButtonComponent` currently has a key binding associated with it. Internally, it returns the value of the private Boolean flag `m_hasKeybind`, which is set whenever a keybind is added or removed from this radio‑button component.

---

## Syntax
```cpp
bool hasKeybind() const;
```

---

## Parameters
This function does **not** accept any parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| —         | —    | —           |

---

## Returns
| Return Type | Description |
| :---------- | :---------- |
| `bool`      | `true` if a keybind is currently assigned to this `RadioButtonComponent`; `false` otherwise. |

---

## Exceptions / Errors
This function is guaranteed not to throw any exceptions. It simply returns the state of an internal flag.

---

## Examples

### Example 1: Basic Usage
Check if a radio button has a keybind before registering a new binding.

```cpp
#include "RadioButtonComponent.h"
#include <iostream>

int main()
{
    RadioButtonComponent radioBtn("OptionA");

    // Initially, no keybind is set
    if (!radioBtn.hasKeybind())
    {
        std::cout << "No keybind found. Binding default key 'A'...\n";
        radioBtn.setKeybind('A');
    }

    // Now hasKeybind() should return true
    std::cout << std::boolalpha
              << "Has keybind after setting? " << radioBtn.hasKeybind()
              << std::endl;

    return 0;
}
```

### Example 2: Conditional UI Logic
Modify the UI to disable a “Clear Keybind” button if there is no binding present.

```cpp
#include "RadioButtonComponent.h"
#include "UIButton.h"

void updateKeybindControls(RadioButtonComponent& rb, UIButton& clearButton)
{
    // Disable the “Clear Keybind” button when there's no binding
    if (!rb.hasKeybind())
    {
        clearButton.setEnabled(false);
    }
    else
    {
        clearButton.setEnabled(true);
    }
}
```

---

## Notes
- **Thread Safety:** This accessor is `const` and only reads a primitive member variable. It is thread‑safe **only** if no other thread is modifying the same `RadioButtonComponent` simultaneously.
- **Lifecycle:** The flag `m_hasKeybind` is maintained internally by methods such as `setKeybind(...)` and `clearKeybind()`. Calling `hasKeybind()` does not alter object state.
- **Performance:** This function is extremely lightweight (essentially one CPU instruction) and can be called frequently without measurable overhead.
- **Design Considerations:**  
  - Use `hasKeybind()` to guard operations that assume a key binding exists (e.g., calling `getKeybind()` or `clearKeybind()`).
  - Avoid redundant calls in tight loops if performance is critical; cache the result locally if needed.

---

*Document generated for RadioButtonComponent version 1.2.0*

# hasKeybind

# `ToggleComponent::hasKeybind` Documentation

---

## Overview

The `hasKeybind` member function allows you to query whether a `ToggleComponent` currently has an associated key binding. Internally, it returns the value of the private boolean field `m_hasKeybind`. This method is `const`-qualified, guaranteeing that calling it does not modify the state of the component.

---

## Declaration

```cpp
class ToggleComponent {
public:
    /// Returns true if the component currently has a keybind.
    bool hasKeybind() const;

    // ... other members ...
private:
    bool m_hasKeybind;
    // ... other data members ...
};
```

---

## Parameters

This function takes **no parameters**.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|:-----------:|:-----------|
| `bool`      | `true` if the `ToggleComponent` currently has an active keybind; `false` otherwise. |

---

## Exceptions / Errors

This function never throws exceptions and has no error conditions. It performs a simple boolean check.

---

## Examples

### Example 1: Basic Keybind Existence Check

```cpp
#include "ToggleComponent.h"
#include <iostream>

int main() {
    ToggleComponent toggle;
    // Suppose we assign a keybind elsewhere in code:
    toggle.assignKeybind(Key::Space);

    if (toggle.hasKeybind()) {
        std::cout << "Space key is bound to the toggle component.\n";
    } else {
        std::cout << "No keybind assigned.\n";
    }

    return 0;
}
```

### Example 2: Conditional UI Rendering

```cpp
#include "ToggleComponent.h"
#include "UIRenderer.h"

// Renders a hint if the component has a keybind.
void renderToggleHint(const ToggleComponent& toggle, UIRenderer& ui) {
    if (toggle.hasKeybind()) {
        ui.drawText("Press "
                    + toggle.getKeybindName()
                    + " to toggle setting.", 
                    /* x= */ 100, /* y= */ 200);
    } else {
        ui.drawText("No keybind assigned.", 100, 200);
    }
}
```

---

## Notes

- **Implementation Detail**:  
  The function simply returns the private member `m_hasKeybind`. It does _not_ check the validity of the actual key code or perform any I/O.

- **Const-Correctness**:  
  Marked `const` to ensure it can be called on `const ToggleComponent` instances without side effects.

- **Thread Safety**:  
  Calling `hasKeybind()` is thread-safe as long as no other thread is modifying the same `ToggleComponent` concurrently. There is no internal synchronization.

- **Performance**:  
  This is an O(1) operation—purely an inlined boolean return. It has no measurable performance impact.

- **Usage Tip**:  
  Always check `hasKeybind()` before calling functions that retrieve or use the bound key (e.g., `getKeybind()`), to avoid undefined behavior or invalid-key assertions.

---

*End of documentation for `ToggleComponent::hasKeybind`.*

# hasOpacity

# `bool ColorComponent::hasOpacity() const`

## Overview
The `hasOpacity` member function is a simple accessor that indicates whether the `ColorComponent` instance includes an opacity (alpha) channel. Internally, it returns the value of the private `m_hasOpacity` flag, which is typically set when the color component is initialized or modified to include transparency information.

---

## Signature
```cpp
bool hasOpacity() const;
```

---

## Parameters
This method does not take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns
| Return Type | Description |
|:-----------:|:-----------:|
| `bool`      | `true` if the color component has an opacity (alpha) channel; `false` otherwise. |

---

## Exceptions / Errors
This function is guaranteed not to throw exceptions. It performs a simple member-variable access and returns its value.

---

## Examples

### Example 1: Checking for opacity before blending
```cpp
#include "ColorComponent.h"
#include <iostream>

int main() {
    ColorComponent rgbColor("RGB");      // Suppose this sets m_hasOpacity = false
    ColorComponent rgbaColor("RGBA");    // Suppose this sets m_hasOpacity = true

    if (rgbColor.hasOpacity()) {
        std::cout << "RGB color has opacity – performing alpha blend.\n";
    } else {
        std::cout << "RGB color is opaque – skipping alpha blend.\n";
    }

    if (rgbaColor.hasOpacity()) {
        std::cout << "RGBA color has opacity – alpha blend enabled.\n";
    }

    return 0;
}
```

### Example 2: Guarding serialization of opacity channel
```cpp
#include "ColorComponent.h"
#include <fstream>

void serializeColor(const ColorComponent& comp, std::ostream& out) {
    out << "Color model: " << comp.modelName() << "\n";
    
    if (comp.hasOpacity()) {
        out << "Includes opacity channel (alpha)\n";
    } else {
        out << "No opacity channel\n";
    }
}

int main() {
    ColorComponent color("RGBA");
    std::ofstream file("color_info.txt");
    serializeColor(color, file);
    file.close();
    return 0;
}
```

---

## Notes
- **Inline accessor**: In most implementations, this method is defined inline (e.g., in a header file) for minimal call overhead.
- **Thread safety**: Calling `hasOpacity()` is thread-safe provided that no other thread is modifying `m_hasOpacity` concurrently.
- **Consistency**: Ensure that any setters or constructors that change the color model (e.g., from RGB to RGBA) also update the `m_hasOpacity` flag to keep this accessor accurate.
- **Performance**: As a trivial getter, this function is extremely lightweight and suitable for use in performance-critical code paths (e.g., real-time rendering loops).

# isSaveDisabled

# `Component::isSaveDisabled`

## Overview

The `isSaveDisabled` method provides a simple query to determine whether saving functionality has been disabled for a given `Component` instance. Internally, it returns the value of the private flag `m_noSave`, which is set elsewhere in the component (for example, via a setter or during initialization). This method is `const`, side‑effect free, and can be called on const-qualified `Component` objects.

---

## Signature

```cpp
bool isSaveDisabled() const;
```

---

## Parameters

This method takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `bool`      | Returns `true` if saving is disabled (`m_noSave == true`); otherwise returns `false`. |

---

## Exceptions / Errors

This method will **not** throw exceptions. It simply reads and returns an internal boolean flag.

---

## Examples

### Example 1: Checking save state before performing a save operation

```cpp
#include "Component.h"
#include <iostream>

void attemptSave(const Component& comp) {
    if (comp.isSaveDisabled()) {
        std::cout << "Save is disabled for this component. Aborting save." << std::endl;
    } else {
        // proceed with the save logic
        std::cout << "Saving component data..." << std::endl;
        comp.saveToDisk();
    }
}

int main() {
    Component myComponent;
    // Suppose there is a method to disable saving:
    myComponent.setSaveDisabled(true);

    attemptSave(myComponent);
    return 0;
}
```

### Example 2: Conditional UI feedback based on save availability

```cpp
#include "Component.h"
#include <QPushButton>

void setupSaveButton(const Component& comp, QPushButton* saveButton) {
    if (comp.isSaveDisabled()) {
        saveButton->setEnabled(false);
        saveButton->setToolTip("Saving is disabled for this component.");
    } else {
        saveButton->setEnabled(true);
        saveButton->setToolTip("Click to save changes.");
    }
}

// Somewhere in UI initialization code:
Component configPanel;
configPanel.setSaveDisabled(false);

QPushButton* saveBtn = new QPushButton("Save");
setupSaveButton(configPanel, saveBtn);
```

---

## Notes

- **Internal Flag**  
  The method simply returns the value of the internal member variable `m_noSave`. Ensure that `m_noSave` is properly initialized (usually in the constructor) and modified (via setter or business logic) as needed.
  
- **Thread Safety**  
  Since `isSaveDisabled()` is a plain read of a boolean and marked `const`, it is inherently thread‑safe provided there are no concurrent writes to `m_noSave` without proper synchronization.
  
- **Const‑Correctness**  
  Being a `const` method, you can call this function on both const and non‑const `Component` references or pointers without altering the object’s state.
  
- **No Side Effects**  
  This query method does not modify the state of the component; it only reports the current configuration.

# moveCallback

# `LabelSettingsComponent::moveCallback`

Registers a callback to be invoked when the label settings component undergoes a “move” (or related) event. The provided callable will receive a single boolean parameter indicating the move state.

---

## Table of Contents

1. [Overview](#overview)  
2. [Syntax](#syntax)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

The `moveCallback` method allows clients of **LabelSettingsComponent** to supply a custom function (callback) that will be stored internally and invoked whenever the component’s move logic is triggered. The callback receives a single `bool` argument—typically used to indicate whether a move operation has started, ended, or its validity—so you can react accordingly (e.g., update UI, validate positioning, save state).

---

## Syntax

```cpp
LabelSettingsComponent* moveCallback(Function<void(bool)>&& func);
```

---

## Parameters

| Name  | Type                              | Description                                                                                                                        |
| :---- | :-------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| `func`| `Function<void(bool)>&&`          | A movable function wrapper (e.g. `juce::Function`, `std::function`, or a similar type) that takes a single `bool` argument.        |
|       |                                   | The `bool` parameter passed back to you typically flags the start/end or success/failure of a move operation.                     |

---

## Return Value

**Type:** `LabelSettingsComponent*`

A raw pointer to the same `LabelSettingsComponent` instance on which `moveCallback` was called. This facilitates method chaining:

```cpp
component
    ->moveCallback(myCallback)
    ->anotherSetter(42);
```

---

## Exceptions / Error Handling

- **Memory allocation failure** (`std::bad_alloc`):  
  If storing the callback internally requires dynamic allocation and the system is out of memory.
- **Callable move/copy exceptions**:  
  If the move constructor or assignment operator of the provided `Function<void(bool)>` throws, the exception will propagate out of `moveCallback`.

> **Note:** Under normal usage, no exceptions are thrown by `moveCallback`. Passing an empty or null-equivalent `Function<void(bool)>` simply clears any previously registered callback (no-op on invocation).

---

## Examples

### Example 1: Simple Lambda Callback

```cpp
// Assume 'labelSettingsComp' is a valid pointer or reference
labelSettingsComp->moveCallback([](bool isMoving) {
    if (isMoving)
        DBG("Label is being moved...");
    else
        DBG("Label move completed.");
});
```

### Example 2: Capturing Member Function

```cpp
class MyEditor
{
public:
    MyEditor()
    {
        labelSettingsComp = std::make_unique<LabelSettingsComponent>();

        // Capture 'this' to call a member handler
        labelSettingsComp->moveCallback(
            [this](bool success) { this->handleMoveEvent(success); }
        );
    }

    void handleMoveEvent(bool success)
    {
        if (success)
            refreshUI();
        else
            showErrorMessage("Move failed!");
    }

private:
    std::unique_ptr<LabelSettingsComponent> labelSettingsComp;
};
```

### Example 3: Chaining with Multiple Setters

```cpp
labelSettingsComp
    ->moveCallback([](bool s) { DBG("moved: " << s); })
    ->colorCallback([](juce::Colour c) { DBG("new colour: " << c.toString()); })
    ->applyDefaults();
```

---

## Notes

- **Move semantics**:  
  The method takes its parameter by rvalue reference and uses `std::move` internally. After calling `moveCallback`, the caller’s `Function<void(bool)>` object may be in a moved‑from (empty) state.
- **Lifetime considerations**:  
  Ensure any resources or objects captured by the callback (e.g. `this`, raw pointers, references) remain valid for as long as the component might invoke the callback.
- **Threading**:  
  This setter is **not** inherently thread‑safe. Register or modify callbacks on the message thread (or otherwise ensure synchronization) to avoid data races.
- **Invocation**:  
  Internally, `m_moveCallback` is typically invoked from within component move handlers (e.g. `mouseDrag`, `componentMoved`, or a bespoke `performMove()` routine). Consult the class implementation for the precise trigger points.

---

*Document generated on demand. For further details or to view related APIs, see the source definitions in `LabelSettingsComponent.h/.cpp`.*

# onUpdate

```markdown
# `onUpdate`

## Overview
`onUpdate` is responsible for synchronizing the component’s filesystem listing with the current state of `m_directory`. Internally, it triggers a refresh of the cached file entries by delegating the work to `globFiles()`, ensuring the component reflects any additions, removals, or modifications in the directory hierarchy.

## Parameters
This method takes no parameters.

## Returns
- **Return Type:** `void`  
- **Description:** This method does not return a value. It updates the internal state of the component by repopulating `m_items` via `globFiles()`.

## Exceptions / Errors
`onUpdate` itself does not throw exceptions. Any filesystem errors are handled internally by `globFiles()`, which uses `std::error_code` to suppress exceptions when directories are inaccessible or do not exist. If the current directory is invalid, the refresh simply results in an empty file list.

## Examples

### Example 1: Refreshing the displayed options after setting a new directory
```cpp
FilesystemComboComponent combo;
combo.setDirectory("/home/user/pictures");
combo.onUpdate(); // Ensures the combo reflects all files under /home/user/pictures
ui.updateDropdown(combo.getItems());
```

### Example 2: Periodically updating the file list before showing a file picker
```cpp
FilesystemComboComponent combo;
combo.setDirectory("/var/log");
combo.onUpdate(); // Reload entries from the log directory
displayFileDialog(combo.getItems());
combo.onUpdate(); // Refresh again if needed before the next dialog interaction
```

## Notes
- `onUpdate` is a lightweight trigger that keeps the file list in sync by calling `globFiles()`, which performs a recursive directory traversal.
- Because the heavy lifting is handled by `globFiles()`, `onUpdate` should be called whenever the UI or downstream logic needs the most recent filesystem state.
- There are no parameters, so the method relies entirely on the component’s previously configured directory (`m_directory`) and does not mutate any configuration itself.
- Any filesystem errors encountered during the update are suppressed internally, resulting in an empty list if the directory cannot be accessed or does not exist.
```

# removeFlag

# `Component::removeFlag`

Removes a specific flag from a component’s internal bitmask if it is currently set, and returns the component itself to allow chaining.

---

## Overview

Many game engines and systems use bitmasks for fast on/off toggling of component properties or states.  
The `removeFlag` method tests whether a given flag is active in the component’s `m_flags` bitmask; if so, it clears (removes) that flag. Calling `removeFlag` twice with the same flag has no extra effect beyond the first call. The method returns a pointer to the calling `Component` instance, enabling method chaining for fluent-style flag manipulation.

---

## Function Signature

```cpp
Component* Component::removeFlag(ComponentFlags flag);
```

---

## Parameters

| Name | Type            | Description                                                                 |
|:----:|:---------------:|:-----------------------------------------------------------------------------|
| flag | `ComponentFlags` | A single flag to be removed from the component’s internal bitmask. Must be one of the enumerator values defined in `ComponentFlags`. |

---

## Returns

| Type         | Description                                                                                  |
|:------------:|:---------------------------------------------------------------------------------------------|
| `Component*` | A pointer to the same `Component` instance on which `removeFlag` was called (i.e. `this`).  |

---

## Exceptions / Error Handling

- **No C++ exceptions are thrown** by this function.
- **Undefined behavior** may occur if you pass a value for `flag` that is not a valid enumerator in the `ComponentFlags` enum, since the underlying bitwise operation will operate on raw integer values. Always use valid, defined flags.

---

## Examples

### Example 1: Basic Flag Removal

```cpp
#include "Component.hpp"

// Assume ComponentFlags::VISIBLE and ComponentFlags::ACTIVE are valid flags.
Component* c = new Component();

// Initially set both VISIBLE and ACTIVE flags.
c->addFlag(ComponentFlags::VISIBLE)
 .addFlag(ComponentFlags::ACTIVE);

std::cout << std::boolalpha;
std::cout << "Before removal: VISIBLE=" 
          << c->hasFlag(ComponentFlags::VISIBLE)
          << ", ACTIVE="
          << c->hasFlag(ComponentFlags::ACTIVE)
          << "\n";

// Remove only the ACTIVE flag.
c->removeFlag(ComponentFlags::ACTIVE);

std::cout << "After removal:  VISIBLE=" 
          << c->hasFlag(ComponentFlags::VISIBLE)
          << ", ACTIVE="
          << c->hasFlag(ComponentFlags::ACTIVE)
          << "\n";

// Cleanup
delete c;
```

**Output:**
```
Before removal: VISIBLE=true, ACTIVE=true
After removal:  VISIBLE=true, ACTIVE=false
```

---

### Example 2: Chaining Multiple Flag Operations

```cpp
#include "Component.hpp"

// Flags: RENDERABLE, PHYSICS_ENABLED, DEBUG_DRAW
Component* sprite = new Component();

// Chain adding and removing flags in a fluent style.
sprite->addFlag(ComponentFlags::RENDERABLE)
      ->addFlag(ComponentFlags::PHYSICS_ENABLED)
      ->removeFlag(ComponentFlags::RENDERABLE)
      ->removeFlag(ComponentFlags::DEBUG_DRAW);  // No-op if DEBUG_DRAW was never set

// At this point, only PHYSICS_ENABLED should remain.
assert(sprite->hasFlag(ComponentFlags::RENDERABLE) == false);
assert(sprite->hasFlag(ComponentFlags::PHYSICS_ENABLED) == true);
assert(sprite->hasFlag(ComponentFlags::DEBUG_DRAW) == false);

delete sprite;
```

---

## Notes

- **Bitwise Operation**  
  Internally, `removeFlag` performs:
  ```cpp
  if (m_flags & flag) {
      m_flags = static_cast<ComponentFlags>(
                   static_cast<uint8_t>(m_flags) & 
                  ~static_cast<uint8_t>(flag)
               );
  }
  ```
  1. **Check Presence**: `m_flags & flag` tests if the target bit(s) is set.  
  2. **Clear Bit(s)**: `~static_cast<uint8_t>(flag)` flips the bits in the flag, then bitwise–AND with the existing mask zeroes out the target bit(s).  
  3. **Reinterpret Cast**: The result is cast back to `ComponentFlags`.

- **Underlying Type Assumption**  
  The code assumes `ComponentFlags` has `uint8_t` as its underlying type. If you change the underlying integral type of the enum (e.g., to `uint16_t`, `uint32_t`), you must also update the casts accordingly (or use `std::underlying_type_t<ComponentFlags>` for a more generic approach).

- **Idempotence**  
  Calling `removeFlag` on a flag that is not set has no effect. This guarantees safe, repeatable operations without side effects beyond the first removal.

- **Fluent Interface**  
  Because the method returns `this`, you can chain multiple add/remove calls in a single statement, improving readability in configuration-style setup code.

---

*End of documentation.*

# setDefaultKey

```markdown
# `KeybindComponent::setDefaultKey`

## Overview
`setDefaultKey` is a convenience mutator on the `KeybindComponent` class. It assigns a **default** key binding to the component without immediately activating or dispatching any binding-change events. By returning a pointer to the same `KeybindComponent`, it also enables fluent method chaining.

---

## Signature
```cpp
KeybindComponent* KeybindComponent::setDefaultKey(keybinds::Keys key);
```

---

## Parameters

| Name | Type              | Description                                                  |
| ---- | ----------------- | ------------------------------------------------------------ |
| `key`| `keybinds::Keys`  | The enumeration value representing the new default key.      |

---

## Returns
**Type:** `KeybindComponent*`  
**Description:**  
A pointer to the same `KeybindComponent` instance on which this method was called. This allows you to chain subsequent calls in a fluent style.

---

## Exceptions / Errors
This method does not throw any C++ exceptions or perform runtime error checks. Invalid or out‑of‑range values are not explicitly handled; it is assumed that `key` is a valid `keybinds::Keys` enumeration value.

---

## Examples

### Example 1: Basic Usage
```cpp
#include "KeybindComponent.hpp"
#include "keybinds/Keys.hpp"

int main() {
    KeybindComponent* component = new KeybindComponent();
    // Set the default key to "Enter"
    component->setDefaultKey(keybinds::Keys::Enter);

    // Later, you may query or bind events based on this default.
    // ...
    delete component;
    return 0;
}
```

### Example 2: Fluent Interface / Method Chaining
```cpp
#include "KeybindComponent.hpp"
#include "keybinds/Keys.hpp"

void setupComponent(KeybindComponent* cmp) {
    // Chain multiple configuration calls,
    // setting a default key and then configuring other options.
    cmp->setDefaultKey(keybinds::Keys::Space)
       ->enableVisualFeedback(true)
       ->setTooltip("Press Space to continue");
}
```

---

## Notes
- **No Immediate Activation**: Calling `setDefaultKey` only changes the stored default; it does not automatically rebind or fire key‑change callbacks. You may need to call an update or refresh method on your input manager if you want the new key to take effect immediately.
- **Thread Safety**: This method is not thread‑safe. If you share a `KeybindComponent` across threads, ensure external synchronization when calling `setDefaultKey`.
- **Fluent API**: Since it returns `this`, you can combine it with other chainable `KeybindComponent` methods in a single statement.
- **Validation**: The method assumes that the caller passes a valid `keybinds::Keys` value. If your application logic needs to guard against invalid or unset keys, perform checks before invoking this method.

---
```

# setDescription

```cpp
ButtonComponent* ButtonComponent::setDescription(std::string description) {
    m_description = std::move(description);
    return this;
}
```

---

# `setDescription`

## Overview
Sets or updates the textual description of a `ButtonComponent`.  
This description can be used for tooltips, accessibility metadata, logging, or debugging.  
The method returns the same instance to enable fluent configuration (method chaining).

## Prototype
```cpp
ButtonComponent* setDescription(std::string description);
```

## Parameters

| Name          | Type           | Description                                                                                  |
|---------------|----------------|----------------------------------------------------------------------------------------------|
| description   | `std::string`  | The new description text to assign. Ownership of the content is transferred via move semantics. |

## Returns
`ButtonComponent*`  
> A pointer to the current `ButtonComponent` instance, allowing further chained calls on the same object.

## Exceptions / Errors
- **No user‑thrown exceptions.**  
- Underlying `std::string` move‑assignment may throw (e.g., `std::bad_alloc` on allocation failure), although most standard library implementations declare string move operations as `noexcept`.

## Examples

### 1. Basic Usage
```cpp
#include "ButtonComponent.h"

int main() {
    // Create a button component
    ButtonComponent* button = new ButtonComponent();

    // Set its description
    button->setDescription("Submit your form");

    // ... use the button ...
    
    delete button;
    return 0;
}
```

### 2. Fluent / Chained Calls
```cpp
#include "ButtonComponent.h"

int main() {
    ButtonComponent* button = new ButtonComponent();

    // Configure multiple properties in a single, chained statement
    button->setDescription("Reset the form")
          ->setEnabled(false)
          ->setPosition(150, 300);

    // ... further logic ...

    delete button;
    return 0;
}
```

## Notes
- **Pass-by-value + `std::move` idiom**  
  The parameter is taken by value and then moved into the member (`m_description`).  
  - If the caller passes an lvalue, a copy is made into `description` and then moved.  
  - If the caller passes an rvalue, it is moved directly, avoiding an extra copy.
- **Efficiency**  
  On most platforms, move‐assignment of `std::string` is a constant‑time, no‐throw operation.
- **Chaining considerations**  
  Because this method returns `this`, be careful not to use the returned pointer after the object has been destroyed.
- **Member variable**  
  Ensure your class has a member declaration similar to:
  ```cpp
  private:
      std::string m_description;
  ```
```

# setDescription

# `ButtonComponent::setDescription`

## Overview

The `setDescription` method generates and assigns a default description string for a button component based on its current title (`m_title`). Internally, it uses the [fmt] formatting library to append a `.desc` suffix to the title, stores the result in the member variable `m_description`, and returns the object itself to support fluent method chaining.

---

## Signature

```cpp
ButtonComponent* ButtonComponent::setDescription();
```

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Type                   | Description                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `ButtonComponent*`     | A pointer to the current `ButtonComponent` instance (`this`), allowing chained calls.        |

---

## Exceptions / Errors

While this method itself does not perform explicit error handling, the underlying operations **may** throw exceptions originating from the formatting library or memory allocation:

| Exception Type         | Condition                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| `fmt::format_error`    | If the format string is invalid (unlikely here, since the format is a simple literal).     |
| `std::bad_alloc`       | If memory allocation fails when constructing the new description string.                   |

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include "ButtonComponent.h"

int main()
{
    // Create a button and set its title.
    auto* playButton = new ButtonComponent();
    playButton->setTitle("Play");

    // Generate and assign the default description.
    playButton->setDescription();

    // Assume getDescription() is available to retrieve the description.
    std::cout << playButton->getDescription() << std::endl;
    // Output: Play.desc

    delete playButton;
    return 0;
}
```

### Example 2: Fluent Interface Chaining

```cpp
#include "ButtonComponent.h"

void buildUI()
{
    auto settingsButton = std::make_unique<ButtonComponent>();

    // Chain setTitle, setDescription, and another hypothetical method (e.g., render).
    settingsButton
        ->setTitle("Settings")
        ->setDescription()
        ->render();  // render() is an example of another chainable method.
}
```

---

## Notes

- **Call Order**: Because `setDescription()` uses the current `m_title`, you should invoke it **after** any call to `setTitle()` (or any other routine that modifies `m_title`), otherwise the description may be based on an empty or outdated title.
- **Customization**: If you require more elaborate description logic (e.g., localization, dynamic text, or format placeholders), implement a custom setter (e.g., `setDescription(const std::string& desc)`) rather than relying on this default behavior.
- **Dependency**: This method relies on the [fmt] library (`fmt::format`). Ensure the library is properly linked and included in your project.
- **Thread Safety**: Not thread-safe. Avoid calling on the same `ButtonComponent` instance concurrently from multiple threads without external synchronization.

---

*End of documentation for `ButtonComponent::setDescription`.*

# setDescription

# `ColorComponent::setDescription`

---
## Overview
The `setDescription` method updates the human‑readable description of the `ColorComponent` instance. Internally, it moves the contents of the provided `std::string` into the private member `m_description`, avoiding an extra copy of the string data. After setting the description, it returns a pointer to the same object (`this`), enabling fluent‑style (method chaining) calls.

---

## Declaration
```cpp
ColorComponent* setDescription(std::string description);
```

---

## Parameters

| Name         | Type           | Description                                                  |
|--------------|----------------|--------------------------------------------------------------|
| `description`| `std::string`  | The new description text. Ownership of its contents is moved into the object. |

---

## Returns

**Type:** `ColorComponent*`  
**Description:**  
Pointer to the current instance (`this`). Useful for chaining multiple setter calls in a single statement.

---

## Exceptions / Errors

Although this method itself does not explicitly throw, the underlying move-assignment of `std::string` **may** throw exceptions depending on the standard-library implementation and available resources:

| Exception Type      | Condition                                                                   |
|---------------------|------------------------------------------------------------------------------|
| `std::length_error` | If `description.size()` exceeds the implementation’s maximum allowable size. |
| `std::bad_alloc`    | If a memory allocation fails during the move-assignment (rare for move).     |

> **Note:** Many modern standard-library implementations declare `std::string`’s move assignment as `noexcept`, but the C++ standard does not mandate it. Always consult your library’s documentation if you need a strict no-throw guarantee.

---

## Examples

### Example 1: Basic usage
```cpp
#include "ColorComponent.hpp"

int main() {
    ColorComponent comp;
    comp.setDescription("Primary red channel");

    // ... later ...
    std::cout << "Description: " << comp.getDescription() << "\n";
    return 0;
}
```

### Example 2: Fluent interface / Method chaining
```cpp
#include "ColorComponent.hpp"

int main() {
    ColorComponent comp;
    comp
        ->setName("RedComponent")
        ->setValue(255)
        ->setDescription("Max-intensity red channel")
        ->enableFlag(ColorComponent::Flag::VISIBLE);

    // All setters above are called on the same object in one statement.
    return 0;
}
```

---

## Notes

- **Move semantics**:  
  By calling `std::move(description)`, the implementation avoids a deep copy of the string’s internal buffer. After the move, `description` is left in a valid but unspecified state.

- **Method chaining**:  
  Returning `this` allows multiple configuration calls on the same object in a single expression (a “fluent” or “builder” style).

- **Thread safety**:  
  This setter is **not** thread‑safe. Concurrent modifications to the same `ColorComponent` instance require external synchronization (e.g., mutexes).

- **Performance**:  
  Move‑assigning a `std::string` is generally very efficient (pointer swap, length update), and on many platforms it is marked `noexcept`. However, be aware of the potential for exceptions in non‑noexcept implementations.

---

*End of documentation for `ColorComponent::setDescription`.*


# setDescription

# `ComboComponent::setDescription`

Sets or updates the human-readable description of a `ComboComponent` instance. This method enables method‑chaining by returning a pointer to the same object after modifying its internal state.

---

## Overview

The `setDescription` member function assigns a new description string to the `ComboComponent`. Internally, the provided description is moved into the component’s private `m_description` member, avoiding an extra copy. Returning `this` allows you to chain multiple setter calls in a fluent interface style.

---

## Declaration

```cpp
ComboComponent* ComboComponent::setDescription(std::string description);
```

---

## Parameters

| Name         | Type           | Description                                                       |
|:------------:|:--------------:|:------------------------------------------------------------------|
| `description` | `std::string`  | The new description text for the combo component.                 |

---

## Returns

| Return Type              | Description                                                                |
|:------------------------:|:---------------------------------------------------------------------------|
| `ComboComponent*`        | A pointer to the same `ComboComponent` instance (i.e., `this`), enabling method chaining. |

---

## Exceptions

This function does not explicitly throw any exceptions. However, since it internally assigns an `std::string`, it may propagate standard library exceptions such as `std::bad_alloc` if memory allocation fails.

---

## Examples

### Example 1 – Basic Usage
```cpp
#include "ComboComponent.h"

int main() {
    ComboComponent* combo = new ComboComponent();
    combo->setDescription("Fireball + Ice Shard combo");
    
    // Later on...
    std::cout << "Combo desc: " << combo->getDescription() << std::endl;

    delete combo;
    return 0;
}
```

### Example 2 – Fluent Interface (Method Chaining)
```cpp
#include "ComboComponent.h"

int main() {
    ComboComponent* combo = new ComboComponent();

    // Assume setName and setEnabled return ComboComponent* as well
    combo
        ->setName("Elemental Burst")
        ->setDescription("Unleash dual-element charge attack")
        ->setEnabled(true);

    std::cout << combo->getName() << ": " 
              << combo->getDescription() << " (Enabled: " 
              << std::boolalpha << combo->isEnabled() << ")" 
              << std::endl;

    delete combo;
    return 0;
}
```

---

## Notes

- **Move Semantics**: The function takes its `std::string` parameter by value and then uses `std::move` to assign it to `m_description`. This avoids an extra allocation or copy when the caller is willing to donate the input string.
- **Method Chaining**: Returning `this` allows multiple setters to be chained in a single statement, supporting a builder‑style interface.
- **Thread Safety**: This function is **not** inherently thread‑safe. Concurrent calls to `setDescription` (or any other non‑const member) must be externally synchronized.
- **Ownership**: No ownership of memory or external resources is transferred beyond the `std::string`. Memory management for the `ComboComponent` itself remains the caller’s responsibility.
- **No Validation**: The function does not perform any validation on the description content (e.g., length checks or forbidden characters). If needed, validations should be applied before or after calling this setter.

# setDescription

# `ComboComponent::setDescription`

## Overview
Initializes or updates the internal description of a `ComboComponent` by appending the literal suffix `.desc` to its current title (`m_title`). This method leverages the [fmt](https://github.com/fmtlib/fmt) library for formatting and returns the component instance to support method chaining (fluent interface).

---

## Parameters
This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method takes no arguments. |

---

## Returns
| Return Type         | Description                                                                                       |
|---------------------|---------------------------------------------------------------------------------------------------|
| `ComboComponent*`   | Pointer to the same `ComboComponent` instance on which the method was called, enabling chaining. |

---

## Exceptions / Errors
| Exception Type           | Condition                                                                                          |
|--------------------------|----------------------------------------------------------------------------------------------------|
| `fmt::FormatError`       | Thrown by `fmt::format` if the format string is invalid (e.g., unmatched braces).                 |
| `std::bad_alloc`         | Thrown if memory allocation fails during string formatting.                                         |

> **Note:** If your project uses a custom error-handling policy around `fmt::format`, be sure to document or wrap these exceptions accordingly.

---

## Examples

### Example 1: Basic Usage
```cpp
#include <iostream>
#include "ComboComponent.h"  // (Assumed header where ComboComponent is declared)

int main() {
    ComboComponent combo("UserOptions");   // Suppose constructor sets m_title = "UserOptions"
    combo.setDescription();

    std::cout << combo.getDescription()    // Expects "UserOptions.desc"
              << std::endl;
    return 0;
}
```

### Example 2: Method Chaining in a Builder Pattern
```cpp
#include "ComboComponent.h"

int main() {
    ComboComponent* combo = new ComboComponent("FileMenu");
    
    combo->setTitle("EditMenu")            // Change the title to "EditMenu"
         ->setDescription()                // Now m_description becomes "EditMenu.desc"
         ->render();                       // Render the component, using the updated description internally

    // Clean up
    delete combo;
    return 0;
}
```

---

## Notes
- **Fluent Interface**: By returning `this`, `setDescription()` can be seamlessly chained with other mutators (e.g., `setTitle()`, `setPosition()`, `render()`, etc.).
- **String Formatting**: Internally uses `fmt::format("{}.desc", m_title)`. Ensure that `m_title` does not inadvertently contain format-specifier braces (`{` or `}`), unless that is intended.
- **Thread Safety**: This method modifies the instance’s internal state (`m_description`). If you share the same `ComboComponent` across threads, external synchronization is required.
- **Performance**: Each call allocates a new string. If this method is called in a performance-critical loop, consider caching or precomputing descriptions when possible.

---

**Definitions**  
```cpp
class ComboComponent {
public:
    // Updates m_description to be m_title + ".desc"
    ComboComponent* setDescription();  

    // Other methods...
private:
    std::string m_title;        // The current title of the combo component
    std::string m_description;  // Human-readable descriptor derived from m_title
};
```


# setDescription

# `FilesystemComboComponent::setDescription`

## Overview

The `setDescription` method assigns a descriptive text to the `FilesystemComboComponent`. This description typically appears as helper text or a tooltip in the UI, guiding users on the component’s purpose or usage. By returning a pointer to the same component instance, `setDescription` supports method chaining for fluent interface designs.

---

## Method Signature

```cpp
FilesystemComboComponent* setDescription(std::string description);
```

---

## Parameters

| Parameter     | Type           | Description                                                                                     |
|---------------|----------------|-------------------------------------------------------------------------------------------------|
| `description` | `std::string`  | A textual description or hint for the combo component. Moves the provided string into the member. |

---

## Returns

| Return Type                      | Description                                                                                 |
|----------------------------------|---------------------------------------------------------------------------------------------|
| `FilesystemComboComponent*`      | Pointer to the current `FilesystemComboComponent` instance — allows for chained method calls. |

---

## Exceptions / Error Handling

- **Exceptions**:  
  - This method does not explicitly throw exceptions.  
  - However, moving or assigning a `std::string` can propagate exceptions such as `std::bad_alloc` if memory allocation fails.
- **Error Handling**:  
  - Ensure that the calling code has adequate exception-handling policies (e.g., try/catch or noexcept guarantees at a higher level) for memory-related failures.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "FilesystemComboComponent.h"

int main()
{
    // Create the component.
    FilesystemComboComponent* fileSelector = new FilesystemComboComponent();

    // Set a descriptive hint for the user.
    fileSelector->setDescription("Select a configuration file to load settings.");

    // Further initialization...
    // fileSelector->setFilters({".json", ".xml"})->setCurrentPath("/etc/myapp/");

    // ... use fileSelector in your UI ...
    return 0;
}
```

### Example 2: Method Chaining (Fluent Interface)

```cpp
#include "FilesystemComboComponent.h"

int main()
{
    // Construct and configure the component in a single statement.
    auto* fileSelector = new FilesystemComboComponent();
    fileSelector
        ->setDescription("Choose the output directory for reports")
        ->setFilters({".txt", ".pdf"})
        ->setCurrentPath(std::filesystem::current_path().string());

    // ... integrate fileSelector into the application window ...
    return 0;
}
```

---

## Notes

- **Move Semantics**:  
  The input `description` string is moved (`std::move`) into the internal member `m_description`. This avoids an extra copy but leaves the original `description` object in a valid, unspecified state.
- **Fluent Interface**:  
  Returning `this` enables chaining multiple setter calls in a concise way.
- **Threading**:  
  This component is not inherently thread‑safe. Invoke or modify UI components on the designated GUI/main thread only.
- **Lifetime Management**:  
  Because this method returns a raw pointer, it is the caller’s responsibility to manage the component’s lifetime (deleting it when no longer needed or using smart pointers where appropriate).
- **UI Update**:  
  Depending on the GUI framework in use, setting the description may not immediately redraw the control. You may need to trigger a refresh or layout update on the parent container.

---

*End of `setDescription` Documentation*

# setDescription

# `FloatToggleComponent::setDescription`

```cpp
FloatToggleComponent* FloatToggleComponent::setDescription(std::string description) {
    m_description = std::move(description);
    return this;
}
```

---

## Overview

`setDescription` is a fluent‐style setter that assigns a textual description to a `FloatToggleComponent`. This description can be used as a tooltip, label, or informational string in your UI or logging. Internally, the method takes ownership of the supplied `std::string` via move semantics to minimize unnecessary copies and then returns a pointer to the same component instance, enabling method chaining.

---

## Parameters

| Name        | Type          | Description                                                         |
|-------------|---------------|---------------------------------------------------------------------|
| `description` | `std::string` | The new description text for this `FloatToggleComponent`.           |

- **Pass-by-value & move:** The parameter is taken by value and then moved into the member variable (`m_description`) for optimal performance.

---

## Returns

| Type                         | Description                                                 |
|------------------------------|-------------------------------------------------------------|
| `FloatToggleComponent*`      | A pointer to the same instance (`this`), for chaining calls. |

---

## Exceptions / Errors

- This method does **not** perform any explicit error handling.
- Underlying `std::string` operations **may** throw:
  - `std::bad_alloc` if memory allocation fails when assigning the description.
- No other exceptions are propagated by this method.

---

## Examples

### 1. Basic Usage

```cpp
#include "FloatToggleComponent.h"

int main() {
    // Create a component (assume default constructor exists).
    FloatToggleComponent* toggle = new FloatToggleComponent();

    // Set its description.
    toggle->setDescription("Enables advanced filtering");

    // … use toggle …
    delete toggle;
    return 0;
}
```

### 2. Method Chaining (Fluent Interface)

```cpp
#include "FloatToggleComponent.h"

int main() {
    auto* toggle = new FloatToggleComponent();

    // Chain multiple setters in one statement.
    toggle->setDescription("Adjust gamma correction")
          ->setVisible(true)
          ->setValue(1.0f)
          ->setRange(0.0f, 2.0f);

    // … use toggle …
    delete toggle;
    return 0;
}
```

### 3. Using Smart Pointers

```cpp
#include <memory>
#include "FloatToggleComponent.h"

int main() {
    // Manage lifetime automatically via a smart pointer.
    auto togglePtr = std::make_unique<FloatToggleComponent>();

    // Set description (and potentially more) in a chained call.
    togglePtr->setDescription("Toggle night‐vision mode")
             ->setEnabled(false);

    // togglePtr will be cleaned up automatically.
    return 0;
}
```

---

## Notes

- **Move Semantics**: Taking the parameter by value and then calling `std::move` on it avoids an extra copy when the caller already passes an rvalue or uses `std::move`.  
- **Fluent API**: Returns `this` to support chaining multiple setter calls in a single statement.  
- **Thread Safety**: Not thread‐safe. Synchronize externally if you need to mutate a single component from multiple threads.  
- **Empty Descriptions**: Passing an empty string (`""`) is allowed and will clear any previous description.  
- **Lifetime**: Since the method returns a raw pointer (`this`), ensure the component’s lifetime is managed (e.g., via `delete`, smart pointers, or a UI framework) to avoid dangling references.  
- **No Validation**: There is no built-in validation on the content or length of the description; you may wish to enforce your own constraints at a higher level.

# setDescription

```markdown
# `FloatToggleComponent::setDescription`

---

## Overview

The `setDescription` method auto-generates and sets the description string for a `FloatToggleComponent` instance based on its current title. Internally, it appends `".desc"` to the component’s `m_title` member (using the `fmt::format` utility) and stores the result in `m_description`. The method returns a pointer to the same `FloatToggleComponent`, enabling method chaining.

---

## Signature

```cpp
FloatToggleComponent* setDescription();
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| –    | –    | –           |

---

## Returns

| Type                          | Description                                                                                 |
|-------------------------------|---------------------------------------------------------------------------------------------|
| `FloatToggleComponent*`       | A pointer to the current instance (`this`), allowing you to chain further calls if desired. |

---

## Exceptions / Errors

| Exception Type        | Condition                                                                                      |
|-----------------------|------------------------------------------------------------------------------------------------|
| `fmt::format_error`   | Thrown if the formatting operation fails (e.g., invalid format string).                        |
| —                     | This function does not perform any additional error checking on `m_title` (e.g., empty title). |

> **Note:** To avoid unexpected exceptions, ensure that `fmt::format` is properly configured and that any custom format specifiers in `m_title` are valid.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <fmt/format.h>
#include "FloatToggleComponent.hpp"

int main() {
    FloatToggleComponent toggle("Brightness");
    toggle.setDescription();
    
    // Internally, m_description == "Brightness.desc"
    std::cout << toggle.getDescription() << std::endl;  
    // Output: Brightness.desc

    return 0;
}
```

### Example 2: Method Chaining with Other Setters

```cpp
#include <fmt/format.h>
#include "FloatToggleComponent.hpp"

int main() {
    FloatToggleComponent toggle;
    
    toggle
        .setTitle("Volume")        // set m_title to "Volume"
        .setDescription()          // set m_description to "Volume.desc"
        .setDefaultValue(0.75f)    // hypothetical setter for default float value
        .enableLogging(true);      // hypothetical setter to enable logging
    
    // Now the component carries:
    //   Title:       "Volume"
    //   Description: "Volume.desc"
    //   Default:     0.75
    //   Logging:     enabled
    
    return 0;
}
```

---

## Notes

- **Dependency on `fmt` Library**  
  This implementation uses the [fmt library](https://github.com/fmtlib/fmt) for string formatting. Ensure you have included `<fmt/format.h>` and linked against the fmt library in your build system.
  
- **Chaining-Friendly**  
  Returning `this` allows for fluent interfaces, letting you chain multiple setter calls in a single statement.
  
- **No Input Parameters**  
  Because `setDescription` relies solely on the internal `m_title` member, there is no need to pass an external string. Make sure `m_title` has been initialized (e.g., via a constructor or an earlier call to `setTitle`) before invoking `setDescription`.
  
- **Thread Safety**  
  This method is **not** inherently thread-safe. If multiple threads may modify the same `FloatToggleComponent` instance concurrently, external synchronization (mutexes, locks) is required.

---
```

# setDescription

```markdown
# `InputFloatComponent::setDescription`

---

## Overview

`setDescription` is a setter method in the `InputFloatComponent` class that updates the human‐readable description (tooltip or help text) associated with a floating‑point input component. It employs move semantics for efficiency, enabling you to either pass an rvalue or allow the method to steal (move) the contents of your string.

---

## Declaration

```cpp
InputFloatComponent* InputFloatComponent::setDescription(std::string description);
```

---

## Parameters

| Name         | Type           | Description                                                                                  |
|:-------------|:---------------|:---------------------------------------------------------------------------------------------|
| `description`| `std::string`  | The new descriptive text (tooltip/help text) for the input component.                       |

> **Note:** The parameter is taken by value and then moved into the internal member variable. This avoids an extra copy when you pass an rvalue or call `std::move` on your lvalue.

---

## Returns

| Type                         | Description                                                                                     |
|:-----------------------------|:------------------------------------------------------------------------------------------------|
| `InputFloatComponent*`       | A pointer to the same instance (i.e., `this`), allowing for method chaining (fluent interface). |

---

## Exceptions / Errors

| Exception Type           | Condition                                                                                          |
|:--------------------------|:---------------------------------------------------------------------------------------------------|
| `std::bad_alloc`          | May be thrown if allocating memory for the new description string fails.                          |
| –                         |                                                                                            |
| **Undefined Behavior**    | Invoking this method on a null `InputFloatComponent*` pointer.                                      |

---

## Usage Examples

### Example 1: Basic Usage

```cpp
#include "InputFloatComponent.h"

int main() {
    // Assume ctor initializes default description internally.
    InputFloatComponent* input = new InputFloatComponent();

    // Set a straightforward description.
    input->setDescription("Enter the desired tolerance value (0.0 to 1.0).");

    // ... later, retrieve or display this description in the UI.
    std::cout << input->getDescription() << std::endl;

    delete input;
    return 0;
}
```

### Example 2: Fluent Interface / Chaining

```cpp
#include "InputFloatComponent.h"

int main() {
    InputFloatComponent* input = new InputFloatComponent();

    // Demonstrate method chaining: set label, description, and range in one statement.
    input
        ->setLabel("Tolerance")
        ->setDescription("Specifies the convergence tolerance for the solver.")
        ->setRange(0.0f, 1.0f);

    // Show off the final state.
    std::cout << input->getLabel()       << "\n"
              << input->getDescription() << "\n"
              << "Min: " << input->getMin() << ", Max: " << input->getMax() << std::endl;

    delete input;
    return 0;
}
```

---

## Notes

- **Move Semantics**  
  The parameter `description` is passed by value and then moved into the private member `m_description`. This pattern avoids an extra copy when the caller uses an rvalue or `std::move`, while still working correctly for lvalues.

- **Fluent Interface**  
  Returning `this` allows you to chain multiple setter calls in a single, expressive statement.

- **Thread Safety**  
  This method is **not** thread‐safe. If you share the same `InputFloatComponent` instance across threads, you must synchronize calls to `setDescription` externally.

- **Null‐Pointer Safety**  
  Calling `setDescription` on a null pointer will result in undefined behavior—always ensure your instance pointer is valid.

- **Exception Safety**  
  If a `std::bad_alloc` is thrown during the string move, the original object remains unmodified (strong exception safety for this operation).

---

*Documentation generated by [Your Documentation Tool / Team Name], v1.0*
```

# setDescription

# `setDescription`

---

## Overview

The `setDescription` member function of the `InputFloatComponent` class automatically constructs and assigns a description string based on the component’s title. Internally, it formats the description as:

```
{title}.desc
```

where `{title}` is the current value of the component’s `m_title` member. This method is especially useful for ensuring that every floating‑point input component has a consistent, standardized description derived from its title.

---

## Signature

```cpp
InputFloatComponent* InputFloatComponent::setDescription();
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| *(none)* | — | — |

---

## Returns

| Type                      | Description                                                                          |
|---------------------------|--------------------------------------------------------------------------------------|
| `InputFloatComponent*`    | Returns a pointer (`this`) to the calling instance, enabling method chaining.        |

---

## Exceptions / Error Conditions

- **`fmt::format_error`**  
  Thrown if the formatting string is invalid.  
- **Any exception thrown by `fmt::format`** (e.g., `std::bad_alloc`)  
  May bubble up if memory allocation or internal formatting operations fail.

> **Note:** Ensure that `m_title` is properly initialized before calling `setDescription()`. An empty or malformed title may still produce a valid string (e.g., `".desc"`), but may not be semantically meaningful.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "InputFloatComponent.h"
#include <iostream>

int main() {
    // Construct an InputFloatComponent with an initial title
    InputFloatComponent component("Volume");
    
    // Generate and assign description based on the title
    component.setDescription();
    
    // Output: "Volume.desc"
    std::cout << "Description: " << component.getDescription() << std::endl;
    return 0;
}
```

### Example 2: Method Chaining

```cpp
#include "InputFloatComponent.h"
#include <iostream>

int main() {
    InputFloatComponent component;
    
    // Chain setting title and description together
    component
        .setTitle("Threshold")
        .setDescription();
    
    // Output: "Threshold.desc"
    std::cout << component.getDescription() << std::endl;
    return 0;
}
```

---

## Notes

- **Implementation detail**:  
  The method uses the [fmt library](https://fmt.dev/) (`fmt::format`) to build the string. Internally it performs:
  ```cpp
  m_description = fmt::format("{}.desc", m_title);
  ```
- **Method chaining**:  
  By returning `this`, you can append `.setDescription()` at the end of a fluent call chain (e.g., after `setTitle`).
- **Performance**:  
  Formatting a small string like this is typically inexpensive. However, if your application is performance‑critical and you call `setDescription()` in a tight loop, consider caching or validating the title to avoid redundant formatting.
- **Immutability considerations**:  
  If you need to keep the original description for audit or rollback purposes, ensure you copy or store the old description before calling `setDescription()`.
- **Thread safety**:  
  This method is **not** thread-safe. Concurrent calls on the same instance must be synchronized externally.

---

_End of documentation._

# setDescription

```markdown
# `InputIntComponent::setDescription`

## Overview
Sets or updates the descriptive text (often shown as a label or tooltip) for this integer‐input component.  
By taking the parameter by value and then moving it into the member variable, this method enables both lvalue and rvalue usage while offering an efficient, fluent interface.

---

## Syntax
```cpp
InputIntComponent* InputIntComponent::setDescription(std::string description);
```

---

## Parameters

| Name         | Type           | Description                                                      |
|--------------|----------------|------------------------------------------------------------------|
| `description`| `std::string`  | The new descriptive text for this input component. This text is moved into the internal storage. |

---

## Returns
**Type:** `InputIntComponent*`  
**Description:**  
Pointer to this same `InputIntComponent` instance, allowing method chaining (fluid interface).

---

## Exceptions / Error Handling
- **Strong guarantee.** If the underlying `std::string` move‐assignment throws (e.g., in very low‐memory situations), the original object remains unmodified.
- May throw `std::bad_alloc` if memory allocation fails during the move/copy assignment.

---

## Examples

### Example 1: Basic Usage
```cpp
#include "InputIntComponent.h"

int main() {
    InputIntComponent* ageInput = new InputIntComponent();
    ageInput->setDescription("Enter your age:");
    // ... further configuration or rendering logic
    return 0;
}
```

### Example 2: Method Chaining / Fluent Interface
```cpp
#include "InputIntComponent.h"

int main() {
    auto component = std::make_unique<InputIntComponent>();
    component
        ->setDescription("Number of items:")
        ->setDefaultValue(5)      // hypothetical chained call
        ->setMinimum(0)
        ->setMaximum(100);
    // component is now fully configured in a single statement
    return 0;
}
```

---

## Notes
- **Parameter by value**: Taking `description` by value allows both lvalue and rvalue arguments. If you pass an rvalue, no extra copy is made—just a move into the member. If you pass an lvalue, it is copied once into the parameter and then moved, providing a unified implementation.
- **Move semantics**: Uses `std::move` internally to transfer ownership of the string’s buffer into `m_description`, leaving the local `description` in a valid but unspecified state.
- **Fluent API**: Returns `this` pointer to support chaining multiple configuration calls in a single statement.
- **Thread safety**: Not thread-safe. Concurrent calls to `setDescription` (or other non-const methods) on the same instance must be externally synchronized.

---
```

# setDescription

# `InputTextComponent::setDescription`

---

## Overview

The `setDescription` method assigns a descriptive (helper) text to an `InputTextComponent`. This description is typically displayed beneath or alongside the input field to guide end‑users on what to enter. The method implements a fluent interface, returning the same object pointer so that multiple setters can be chained in a single statement.

---

## Signature

```cpp
InputTextComponent* setDescription(std::string description);
```

---

## Parameters

| Name         | Type            | Description                                                       |
|--------------|-----------------|-------------------------------------------------------------------|
| `description`| `std::string`   | The helper or descriptive text to display for this input component. |

---

## Returns

**Type:** `InputTextComponent*`  
**Description:**  
A pointer to the same `InputTextComponent` instance (`this`), allowing further configuration calls to be chained.

---

## Exceptions / Errors

This method does not explicitly throw custom exceptions. However, because it uses `std::move` to assign a `std::string`, it may propagate exceptions thrown by the standard library, for example:

- **`std::bad_alloc`**  
  If memory allocation fails during the string move/assignment.

_No additional error-checking or custom exceptions are performed by this method._

---

## Examples

### Example 1: Basic Usage

```cpp
#include "InputTextComponent.h"

int main() {
    // Create an input component for a username
    InputTextComponent* usernameInput = new InputTextComponent();

    // Set a label and a descriptive helper text
    usernameInput
        ->setLabel("Username")
        ->setDescription("Enter a unique username (3–16 characters).")
        ->setMaxLength(16);

    // ... (use usernameInput in your UI/rendering code)

    delete usernameInput;
    return 0;
}
```

### Example 2: Inline / Fluent Chaining

```cpp
#include "InputTextComponent.h"

void buildLoginForm() {
    // Configure email input with placeholder and description, all in one chain
    InputTextComponent* emailInput = new InputTextComponent();
    emailInput
        ->setLabel("Email Address")
        ->setDescription("We will never share your email.")
        ->setPlaceholder("you@example.com")
        ->setValidator(validateEmailFormat);

    // ... (add emailInput to your form layout)
}
```

---

## Notes

- **Fluent Interface Pattern**  
  By returning `this`, multiple setters can be combined in a single statement, improving readability and reducing boilerplate.
- **Move Semantics**  
  The method takes its argument by value and uses `std::move` to store it in the member variable `m_description`. This avoids an extra copy when the caller no longer needs the original string.
- **Performance Consideration**  
  If you reuse a large string for multiple components, consider using `std::string&&` or separate `reserve()` calls to minimize reallocations.
- **Thread Safety**  
  This method is **not** thread-safe. If multiple threads need to modify the same component, external synchronization must be provided.
- **Exception Safety**  
  The operation offers the basic exception guarantee: if an exception (e.g., `std::bad_alloc`) is thrown during the move assignment, the component’s description remains unmodified.
- **Ownership**  
  After calling this method, the `InputTextComponent` instance owns the description text. Do not attempt to use or rely on the original `description` argument if you passed it by lvalue, as it may have been moved-from.

# setDescription

```markdown
# `IntToggleComponent::setDescription`

## Overview
The `setDescription` method assigns a human‑readable description to an `IntToggleComponent`. This description is typically displayed alongside the component in a user interface to explain its purpose or current state. The method returns the component pointer (`this`) to support fluent method chaining.

---

## Signature
```cpp
IntToggleComponent* setDescription(std::string description);
```

---

## Parameters

| Name         | Type          | Description                                           |
|--------------|---------------|-------------------------------------------------------|
| description  | `std::string` | The new textual description for this toggle component. |

---

## Returns
**`IntToggleComponent*`**  
A pointer to the same `IntToggleComponent` instance (`this`), allowing further configuration calls to be chained.

---

## Exceptions / Errors
- This method does **not** throw any custom exceptions.
- May propagate exceptions from the C++ Standard Library, for example:
  - `std::bad_alloc` if memory allocation fails while moving/assigning the string.

---

## Examples

### Example 1: Basic Usage
```cpp
#include "IntToggleComponent.h"

int main() {
    // Create a new toggle component on the heap
    IntToggleComponent* toggle = new IntToggleComponent();

    // Set its description and then modify its toggle state
    toggle->setDescription("Enable advanced graphics")
          ->setToggleState(true);

    // Clean up
    delete toggle;
    return 0;
}
```

### Example 2: Fluent Interface with std::unique_ptr
```cpp
#include "IntToggleComponent.h"
#include <memory>

int main() {
    // Use unique_ptr for automatic memory management
    auto toggle = std::make_unique<IntToggleComponent>()
                      ->setDescription("Show debug information")
                      ->setToggleState(false)
                      ->setVisible(true);

    // toggle goes out of scope and is destroyed automatically
    return 0;
}
```

---

## Notes
- **Move Semantics**: The parameter `description` is taken by value and then moved into the component’s internal `m_description`. This pattern avoids an extra copy when an rvalue is passed.
- **Moved‐From State**: After calling this method, the local `description` argument is in a valid but unspecified (moved‑from) state.
- **Fluent API**: Returning `this` enables chained calls for concise component configuration.
- **Thread Safety**: `IntToggleComponent` is **not** thread‑safe. If multiple threads access or modify the same instance, external synchronization is required.
- **Undefined Behavior**: Invoking this method on a null pointer will result in undefined behavior.

---
```

# setDescription

```markdown
# `KeybindComponent::setDescription`

---

## Overview

The `setDescription` member function sets or updates the internal description text of a `KeybindComponent` instance. It employs move semantics to efficiently transfer ownership of the provided `std::string` into the member variable. The method returns a pointer to the current object to support fluent, chainable calls.

---

## Signature

```cpp
KeybindComponent* setDescription(std::string description);
```

---

## Parameters

| Name         | Type           | Description                                                                     |
|--------------|----------------|---------------------------------------------------------------------------------|
| `description`| `std::string`  | A text string describing the purpose or usage of this keybind.                  |

---

## Returns

| Type                   | Description                                                                                   |
|------------------------|-----------------------------------------------------------------------------------------------|
| `KeybindComponent*`    | Pointer to the current `KeybindComponent` instance.<br>Allows chaining further configuration. |

---

## Exceptions

- `std::bad_alloc`  
  May be thrown by the internal move/assignment operation on `std::string` if memory allocation fails.
- **No other exceptions** are thrown directly by this method.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "KeybindComponent.hpp"

int main() {
    KeybindComponent* kb = new KeybindComponent();
    kb->setDescription("Toggle full-screen mode")
      ->setKey('F')           // hypothetical chaining of another setter
      ->enable();             // hypothetical method to enable the component

    // ...
    delete kb;
    return 0;
}
```

### Example 2: Chaining Multiple Setters

```cpp
#include "KeybindComponent.hpp"

void setupUI() {
    KeybindComponent* jumpKey =
        new KeybindComponent();

    // Using method chaining to configure the component:
    jumpKey->setKey('J')
           ->setDescription(std::string("Perform a jump action"))
           ->setTooltip("Press J to jump")
           ->setColor(Color::Green);

    // Add to UI container, etc...
}
```

---

## Notes

1. **Move Semantics**  
   - The parameter `description` is taken by value and then `std::move`d into the member `m_description`.  
   - This pattern avoids an extra copy if the caller uses `std::move` when passing in a large string.

2. **Fluent Interface**  
   - Returning `this` allows calls to be chained in a “builder” or “fluent” style.

3. **Thread Safety**  
   - Not thread-safe. Concurrent calls to this or other modifying methods should be externally synchronized.

4. **Lifetime Management**  
   - Because the function returns a raw pointer, be mindful of object ownership and ensure proper deallocation to avoid memory leaks.

5. **Compatibility**  
   - Requires C++11 (or later) for move semantics.

---

*End of `KeybindComponent::setDescription` documentation.*
```

# setDescription

# `LabelComponent::setDescription`

## Overview

The `setDescription` method allows you to assign or update the descriptive text associated with a `LabelComponent`. Internally, it stores the provided string into the component’s `m_description` member, taking advantage of move semantics for optimal performance. The method returns a pointer to the component itself, enabling fluent/chained configuration of the label.

---

## Syntax

```cpp
LabelComponent* LabelComponent::setDescription(std::string description);
```

---

## Parameters

| Parameter     | Type           | Description                                                                                   |
| ------------- | -------------- | --------------------------------------------------------------------------------------------- |
| `description` | `std::string`  | The new descriptive text for the label. This string is moved into the component’s internal storage. |

---

## Returns

| Return Type             | Description                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| `LabelComponent*`       | A pointer to the current `LabelComponent` instance (`this`), to allow method chaining.         |

---

## Exceptions / Errors

This method itself does **not** explicitly throw exceptions. However, since it uses move-assignment on a `std::string`, the following standard-library exception may propagate:

- **`std::bad_alloc`**  
  Thrown if the underlying memory allocation for the string’s buffer fails during reallocation.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "LabelComponent.h"

int main()
{
    // Create a new LabelComponent instance
    LabelComponent* label = new LabelComponent();

    // Set a description
    label->setDescription("Status: Loading data...");

    // … later in the code …
    label->render();  // hypothetical render call to display the label

    delete label;
    return 0;
}
```

### Example 2: Method Chaining

```cpp
#include "LabelComponent.h"
#include "Colour.h"

int main()
{
    LabelComponent* label = new LabelComponent();

    // Chain multiple setter calls for concise initialization
    label
        ->setDescription("Ready")
        ->setFontSize(14)
        ->setColour(Colour::White)
        ->setPosition(10, 20);

    // Render the fully configured label
    label->render();

    delete label;
    return 0;
}
```

---

## Notes

- **Move Semantics**  
  The method takes its `description` parameter by value and then uses `std::move`. This effectively transfers ownership of the string’s internal buffer into `m_description`, avoiding an extra copy. After the call, the original `description` parameter is left in a valid but unspecified state (typically empty).

- **Fluent Interface**  
  Returning `this` enables chained calls, which is a common idiom in UI or builder-style APIs to keep initialization code compact and readable.

- **Thread Safety**  
  This method is **not** inherently thread-safe. Concurrent calls to `setDescription` on the same instance without external synchronization may lead to data races.

- **No Validation**  
  There is no built‑in validation or trimming of the input string. If you require constraints (e.g., maximum length, no control characters), perform such checks before calling `setDescription`.

---

*End of documentation.*

# setDescription

# `RadioButtonComponent::setDescription`

## Overview
Sets the descriptive text (tooltip or subtitle) for this radio button and returns the instance pointer to support method chaining. This description can be used to provide additional context or instructions associated with the radio button in a user interface.

---

## Syntax
```cpp
RadioButtonComponent* setDescription(std::string description);
```

---

## Parameters

| Parameter      | Type           | Description                                                                                   |
| -------------- | -------------- | --------------------------------------------------------------------------------------------- |
| `description`  | `std::string`  | The new descriptive text for this radio button. Ownership of the string is transferred (moved). |

---

## Return Value

| Type                         | Description                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------- |
| `RadioButtonComponent*`      | A pointer to the same `RadioButtonComponent` instance (i.e., `this`), enabling chained calls. |

---

## Exceptions / Errors

- **`std::bad_alloc`**
  - May be thrown if memory allocation fails during the assignment of the description string.
- **No other exceptions** are thrown by this method itself (assuming the standard library move assignment of `std::string`).

---

## Examples

### Example 1: Basic Usage
```cpp
#include "RadioButtonComponent.h"

int main()
{
    // Create a new radio button
    RadioButtonComponent* radioBtn = new RadioButtonComponent();

    // Set a simple description
    radioBtn->setDescription("Choose this option for advanced settings.");

    // ... further setup or UI insertion ...

    // Clean up
    delete radioBtn;
    return 0;
}
```

### Example 2: Method Chaining
```cpp
#include "RadioButtonComponent.h"

int main()
{
    // Create and fully configure a radio button in one statement
    RadioButtonComponent* radioBtn = new RadioButtonComponent();
    radioBtn
        ->setLabel("Enable Feature X")
        ->setDescription("Use this to activate the experimental feature.")
        ->setChecked(false);

    // Insert radioBtn into your UI layout here...

    // Clean up
    delete radioBtn;
    return 0;
}
```

### Example 3: Dynamic Descriptions
```cpp
#include "RadioButtonComponent.h"
#include <vector>

void configureOptions(const std::vector<std::string>& options)
{
    for (const auto& opt : options) {
        RadioButtonComponent* rb = new RadioButtonComponent();
        rb->setLabel(opt)
          ->setDescription("Select \"" + opt + "\" for detailed configuration.")
          ->setChecked(false);
        // Add to your UI
    }
}
```

---

## Notes
- **Move Semantics**: The function takes the `description` by value and then uses `std::move()`, which efficiently transfers ownership of the string data into the member variable `m_description`.
- **Fluent Interface**: Returning `this` allows you to chain multiple setter calls in a fluent style.
- **Thread Safety**: This method is **not** thread-safe if multiple threads access the same `RadioButtonComponent` instance concurrently. Synchronization must be handled by the caller.
- **Lifetime Management**: Since the method returns a raw pointer (`this`), users must ensure proper lifetime management (e.g., using smart pointers or manual `delete`).
- **Unicode / Localization**: `std::string` can hold UTF-8–encoded text. Ensure your application handles encoding consistently if you plan to display localized descriptions.

---

*End of documentation for `RadioButtonComponent::setDescription`.*


# setDescription

```markdown
# `SliderComponent::setDescription`

---

## Overview

The `setDescription` method updates the human‐readable description (tooltip/help text) of a `SliderComponent`. It assigns the provided string to the internal member variable `m_description` and returns a pointer to the same `SliderComponent` instance. This design enables method chaining (fluent interface) for configuring a slider in a single statement.

---

## Signature

```cpp
SliderComponent* SliderComponent::setDescription(std::string description);
```

---

## Parameters

| Name          | Type           | Description                                                  |
| ------------- | -------------- | ------------------------------------------------------------ |
| `description` | `std::string`  | The new textual description for the slider.                  |

- **Note:** The parameter is taken by value and then moved into the internal member. This ensures an efficient transfer of resources when the caller passes an rvalue or explicitly `std::move`s a string.

---

## Returns

| Type                 | Description                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `SliderComponent*`   | A pointer to the same `SliderComponent` instance (`this`), allowing for chained calls.     |

---

## Exceptions / Errors

This method does not explicitly throw, but underlying `std::string` operations **may** throw if:

- **Memory allocation fails** (`std::bad_alloc`)
- **String length exceeds implementation limits** (`std::length_error`)

No other error conditions are checked by `setDescription` itself.

---

## Examples

### 1. Basic Usage

```cpp
#include "SliderComponent.h"

int main() {
    SliderComponent* volumeSlider = new SliderComponent();
    volumeSlider->setDescription("Volume Control");
    // ... further configuration and usage ...
    delete volumeSlider;
    return 0;
}
```

### 2. Fluent Interface / Method Chaining

```cpp
#include "SliderComponent.h"

int main() {
    SliderComponent* brightnessSlider = new SliderComponent();
    
    brightnessSlider
        ->setMin(0)
        ->setMax(100)
        ->setStep(1)
        ->setDescription("Screen Brightness")
        ->setValue(50);
    
    // brightnessSlider is now fully configured in one statement.
    delete brightnessSlider;
    return 0;
}
```

---

## Notes

- **Move Semantics:**  
  By taking the parameter by value and then calling `std::move(description)`, the method takes advantage of move semantics when possible. If the caller passes an rvalue or uses `std::move`, the string buffer is moved (no deep copy). If the caller provides an lvalue, a copy is made on entry, then moved into `m_description`.

- **Thread Safety:**  
  Not thread‑safe. Concurrent calls to `setDescription` (or any non-const `SliderComponent` methods) must be externally synchronized.

- **Fluent API:**  
  Returning `this` allows multiple configuration calls to be chained in a single statement, improving readability.

- **Performance Considerations:**  
  - For large descriptions, passing an rvalue (`std::move(myString)`) avoids an extra copy.  
  - If no move is desired, callers can pass a literal or lvalue; the implementation will still function correctly.

---

*End of `setDescription` Documentation*
```

# setDescription

# `ToggleComponent::setDescription`

---

## Overview

The `setDescription` method assigns a descriptive label or tooltip text to a toggle UI component. By passing the description as an rvalue (or lvalue that is moved), it employs move semantics to minimize unnecessary string copies. This method supports a fluent (chainable) interface by returning a pointer to the same `ToggleComponent` instance.

---

## Prototype

```cpp
ToggleComponent* ToggleComponent::setDescription(std::string description);
```

---

## Parameters

| Name         | Type           | Description                                                                 |
|--------------|----------------|-----------------------------------------------------------------------------|
| `description`| `std::string`  | The text to display as the toggle’s description or tooltip.                |

> **Note:** The parameter is taken by value to enable move semantics. Passing an lvalue string will incur one copy into the function parameter, but then the string is moved into the member variable. Passing an rvalue (temporary string) will perform one allocation/move without extra copies.

---

## Returns

| Return Type            | Description                                                             |
|------------------------|-------------------------------------------------------------------------|
| `ToggleComponent*`     | A pointer to the same `ToggleComponent` instance (i.e., `this`), enabling chaining of other setter calls. |

---

## Exceptions / Error Handling

- **`std::bad_alloc`**  
  May be thrown if allocating memory for the new description string fails.
- **Other `std::string` exceptions**  
  Depending on the C++ standard library implementation, any operation on `std::string` (e.g., move assignment) could potentially throw exceptions, although most move-assignment operations are `noexcept`.

> **Thread Safety:** This method is **not** thread-safe. Concurrent calls on the same instance without external synchronization may result in data races.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "ToggleComponent.h"

int main()
{
    ToggleComponent* toggle = new ToggleComponent();
    
    // Set a simple description
    toggle->setDescription("Enable dark mode");
    
    // … later, when rendering:
    // uiRenderer.drawToggle(toggle);

    delete toggle;
    return 0;
}
```

### Example 2: Method Chaining

```cpp
#include "ToggleComponent.h"

int main()
{
    auto* toggle = new ToggleComponent();
    
    // Chain multiple setters in a builder-like fashion
    toggle
      ->setDescription("Receive newsletter emails")
      ->setChecked(true)
      ->setOnChangeCallback([](bool state){
          std::cout << "Newsletter toggle is now " 
                    << (state ? "ON" : "OFF") << "\n";
      });

    // … render and use toggle …
    
    delete toggle;
    return 0;
}
```

---

## Notes

- **Move Semantics**  
  By accepting the parameter by value and then calling `std::move`, this method ensures efficient transfer of data into the internal member `m_description`.  
- **State After Call**  
  If you pass an lvalue `std::string` variable, its contents are left in a valid but unspecified state after the move operation.
- **Ownership**  
  The `ToggleComponent` retains ownership of the description string; do not attempt to access the original `std::string` after moving.
- **Chaining**  
  Returning `this` allows multiple setter calls on the same instance in a single statement.

---

*Document generated for `ToggleComponent::setDescription`*

# setDescription

# `ToggleComponent::setDescription` Documentation

## Overview
The `setDescription` method initializes or updates a component’s internal description string by appending the suffix `.desc` to its current title. This is useful for generating consistent identifiers or keys (e.g., resource lookup keys, localization IDs, or accessibility tags) based on the component’s title. The method returns the instance pointer to enable method‑chaining style calls.

---

## Prototype
```cpp
ToggleComponent* ToggleComponent::setDescription();
```

---

## Parameters
This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns
| Type               | Description                                                                 |
|:-------------------|:----------------------------------------------------------------------------|
| `ToggleComponent*` | Pointer to the same `ToggleComponent` instance (`this`), for chaining calls. |

---

## Exceptions / Errors
Although this usage is straightforward, formatting routines and dynamic string allocations can potentially throw:

| Exception Type              | Condition                                                                                             |
|:----------------------------|:------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`            | If the underlying memory allocation for the formatted string fails.                                    |
| `fmt::format_error` (or `std::runtime_error`) | If the `fmt::format` encounters an unexpected formatting issue (highly unlikely here since the format string is fixed). |

---

## Examples

### Example 1: Basic Usage
```cpp
#include <iostream>
#include <memory>
#include "ToggleComponent.h"    // Assume this declares ToggleComponent

int main() {
    // Create a ToggleComponent with a title (via constructor or setter)
    ToggleComponent* toggle = new ToggleComponent("AutoSave");

    // Generate and assign the description "AutoSave.desc"
    toggle->setDescription();

    // Assume there is a getter for demonstration purposes
    std::cout << "Description: " << toggle->getDescription() << std::endl;
    // Output: Description: AutoSave.desc

    delete toggle;
    return 0;
}
```

### Example 2: Method Chaining with Other Setters
```cpp
#include <iostream>
#include "ToggleComponent.h"

int main() {
    // Construct and configure in a single chain
    ToggleComponent* toggle = new ToggleComponent("DarkMode");
    toggle->setDescription()           // sets "DarkMode.desc"
          ->setEnabled(true)           // imaginary method: enables the toggle
          ->setTooltip("Toggle dark theme"); // imaginary method: sets a tooltip

    std::cout << "ID: "           << toggle->getId()          << "\n"
              << "Title: "        << toggle->getTitle()       << "\n"
              << "Description: "  << toggle->getDescription() << "\n"
              << "Enabled: "      << std::boolalpha << toggle->isEnabled()
              << std::endl;

    delete toggle;
    return 0;
}
```

---

## Notes
- **Implementation Detail**  
  ```cpp
  ToggleComponent* ToggleComponent::setDescription() {
      m_description = fmt::format("{}.desc", m_title);
      return this;
  }
  ```
  - Uses the [fmt library](https://github.com/fmtlib/fmt) for safe and efficient formatting.
  - Always overwrites any existing `m_description`.

- **Thread Safety**  
  Modifying the same `ToggleComponent` instance from multiple threads is **not** safe unless externally synchronized.

- **Performance**  
  Each call allocates a new `std::string`. If the title is large or this is called frequently in performance‑critical code, consider caching or reusing strings.

- **Localization / Resource Keys**  
  The fixed `".desc"` suffix convention can be extended or parameterized if your localization/resource system requires different suffixes or prefixes.

---

*End of documentation.*

# setDescription

# `Component::setDescription`

Sets or updates the textual description of a `Component` instance and returns the same instance to allow for method chaining.

---

## Table of Contents

1. [Overview](#overview)  
2. [Syntax](#syntax)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`Component::setDescription` is a mutator method that assigns a new description to the `Component` object. The method takes ownership of the passed-in string (via move semantics) to avoid unnecessary copies and then returns the same `Component*`. This design enables fluent method chaining (builder pattern style).

---

## Syntax

```cpp
Component* Component::setDescription(std::string description) {
    m_description = std::move(description);
    return this;
}
```

---

## Parameters

| Name         | Type                | Description                                                  |
|--------------|---------------------|--------------------------------------------------------------|
| `description`| `std::string`       | The textual description to assign to this `Component`.       |

- **Pass-by-value** is used intentionally so that callers can pass an rvalue (avoiding copies) or an lvalue (copy incurred once, then moved).
- The string is then moved into the internal member `m_description`.

---

## Returns

| Return Type     | Description                                                                 |
|-----------------|-----------------------------------------------------------------------------|
| `Component*`    | A pointer to the same `Component` instance (`this`), enabling method chaining.|

---

## Exceptions / Error Handling

`setDescription` itself does not perform explicit error checks. However, underlying string operations **may** throw standard library exceptions:

| Exception Type           | Condition                                                                                 |
|--------------------------|-------------------------------------------------------------------------------------------|
| `std::bad_alloc`         | Memory allocation failure while resizing internal buffer of `std::string`.                |
| `std::length_error`      | If the resulting string exceeds the implementation-defined maximum size of `std::string`. |

> **Note:** No custom exceptions are thrown by `setDescription`. Any exception will propagate to the caller.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include "Component.h"

int main() {
    Component* comp = new Component();
    comp->setDescription("This is a simple component.");
    std::cout << "Component description: "
              << comp->getDescription() << std::endl;
    delete comp;
    return 0;
}
```

**Output:**
```
Component description: This is a simple component.
```

---

### Example 2: Fluent Interface / Method Chaining

```cpp
#include <iostream>
#include "Component.h"

int main() {
    Component* comp = new Component();
    comp->setName("AudioProcessor")
        ->setDescription("Processes audio streams with configurable filters.")
        ->setVersion("1.2.0");
    
    std::cout << comp->describe() << std::endl;
    delete comp;
    return 0;
}
```

**Possible Output:**
```
Component: AudioProcessor
Version: 1.2.0
Description: Processes audio streams with configurable filters.
```

---

### Example 3: Passing an Lvalue vs. Rvalue

```cpp
std::string desc = "Reusable description object.";
Component* compA = new Component();
// Passing an lvalue (one copy, then moved)
compA->setDescription(desc);

Component* compB = new Component();
// Passing an rvalue (moved directly, no extra copies)
compB->setDescription("Temporary string description");

delete compA;
delete compB;
```

---

## Notes

- **Move Semantics**  
  By accepting `description` by value and then calling `std::move`, the implementation ensures:
  - **Rvalue argument** → no extra copy; the caller’s buffer is transferred into `m_description`.
  - **Lvalue argument** → one copy into the by-value parameter, then moved into `m_description`.

- **Thread Safety**  
  This method is **not** thread-safe. Concurrent calls to `setDescription` (or other mutators) on the same `Component` instance from multiple threads may cause data races.

- **Design Considerations**  
  - You might consider an overload taking `const std::string&` to clearly differentiate copy vs. move semantics if profiling shows hot‑path copy costs.
  - Returning `this` enables a builder/fluent interface but can hide errors if chained improperly—use with caution.

- **Performance**  
  Efficient for temporary (rvalue) strings. If your code frequently passes lvalues that are unmodified elsewhere, consider `std::move` at the call site or an overload to reduce copies.

---

*Document generated by an expert software engineer.*

# setFlags

# `Component::setFlags`

## Overview

`setFlags` is a setter method that assigns a new set of flags to a `Component` instance. It replaces the component’s existing flag bitmask (`m_flags`) with the provided `ComponentFlags` value and returns a pointer to the same component to support fluent/chaining calls.

---

## Syntax

```cpp
Component* Component::setFlags(ComponentFlags flags);
```

---

## Parameters

| Parameter | Type            | Description                                                                                 |
|-----------|-----------------|---------------------------------------------------------------------------------------------|
| `flags`   | `ComponentFlags` | A bitmask (enum) representing one or more flags to assign to the component’s internal state. |

---

## Returns

| Type         | Description                                                                                                            |
|--------------|------------------------------------------------------------------------------------------------------------------------|
| `Component*` | Pointer to the same `Component` instance, allowing for chaining additional method calls (fluent interface style).     |

---

## Exceptions / Errors

- This function does **not** perform runtime validation on `flags`.  
- Passing an invalid or out-of-range `ComponentFlags` value results in **undefined behavior** (no exceptions are thrown).
- Ensure that any flags used are valid members of the `ComponentFlags` enumeration.

---

## Examples

### Example 1: Simple flag assignment

```cpp
#include "Component.h"
#include "ComponentFlags.h"

int main() {
    Component* button = new Component();

    // Assign a single flag (e.g., Visible)
    button->setFlags(ComponentFlags::Visible);

    // Later: check or render based on new flags...
    if (button->getFlags() & ComponentFlags::Visible) {
        // Render the button.
    }

    delete button;
    return 0;
}
```

### Example 2: Chaining with bitwise OR and other setters

```cpp
#include "Component.h"
#include "ComponentFlags.h"

int main() {
    Component* panel = new Component();

    // Combine multiple flags (Visible and Enabled) and chain calls
    panel
        ->setFlags(ComponentFlags::Visible | ComponentFlags::Enabled)
        ->setPosition({ 100, 200 })     // hypothetical setter
        ->setSize({ 300, 150 });        // hypothetical setter

    // panel is now visible, enabled, and positioned/resized.
    delete panel;
    return 0;
}
```

### Example 3: Modifying existing flags

```cpp
#include "Component.h"
#include "ComponentFlags.h"

void toggleSelection(Component* comp) {
    // Retrieve current flags
    ComponentFlags current = comp->getFlags();

    // Toggle the Selected flag on/off
    if (current & ComponentFlags::Selected)
        current = static_cast<ComponentFlags>(current & ~ComponentFlags::Selected);
    else
        current = static_cast<ComponentFlags>(current | ComponentFlags::Selected);

    // Apply the modified flags back to the component
    comp->setFlags(current);
}
```

---

## Notes

- **Inline implementation**:  
  This method is typically inlined by the compiler (especially when defined in a header file), resulting in zero-call-overhead performance for simple flag assignment.
- **Fluent interface**:  
  Returning `this` allows multiple setters to be chained in a single expression, improving readability.
- **Flag semantics**:  
  - `ComponentFlags` is usually defined as a scoped or unscoped `enum` with bitwise‐compatible values (e.g., `0x01`, `0x02`, `0x04`, …).  
  - Use bitwise operators (`|`, `&`, `~`) to combine or inspect flags.
- **Thread safety**:  
  This method is **not** thread-safe. If multiple threads may modify the same component concurrently, external synchronization is required.
- **State overwrite**:  
  Calling `setFlags` replaces *all* existing flags. If you intend to add or clear specific flags without losing the others, first retrieve the current flags via `getFlags()`, modify the bitmask as needed, then call `setFlags()` with the updated bitmask.

# setFormat

```markdown
# `InputFloatComponent::setFormat`

```cpp
void InputFloatComponent::setFormat(std::string format);
```

---

## Overview

`setFormat` assigns a printf‑style format string to an `InputFloatComponent`. This format controls how the component’s floating‑point value is displayed when rendering or converting to text (e.g. precision, width, padding, sign).

---

## Parameters

| Name     | Type             | Description                                                                                       |
| -------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| `format` | `std::string`    | A C‑style printf format specifier for floating‑point values (for example `"%.2f"`, `"%08.3f"`, etc.). |

---

## Returns

- **Type:** `void`  
- **Description:** This function does not return a value.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if memory allocation for storing the new format string fails.

> **Note:** This method does **not** validate the correctness of the format specifier itself. Supplying an invalid or unsupported format string may lead to undefined behavior when the format is later applied.

---

## Examples

### Example 1: Display with two decimal places

```cpp
// Create a float input component labeled "Distance"
InputFloatComponent distanceInput("Distance");

// Set formatting to two decimal places (e.g. "123.46")
distanceInput.setFormat("%.2f");
distanceInput.setValue(123.4567f);

// Render or retrieve the display string:
distanceInput.render();          // on‑screen: "123.46"
std::string txt = distanceInput.getText();  // txt == "123.46"
```

---

### Example 2: Zero‑padded, fixed width, explicit sign, three decimals

```cpp
// Create a float input component labeled "Velocity"
InputFloatComponent velocityInput("Velocity");

// Set formatting to:
//   - always show sign (+ or -)
//   - zero-pad to width of 8 characters
//   - three digits after the decimal point
// Result example: "+00123.456"
velocityInput.setFormat("%+08.3f");
velocityInput.setValue(123.456f);

// Render or retrieve the display string:
velocityInput.render();          // on‑screen: "+00123.456"
std::string txt = velocityInput.getText();  // txt == "+00123.456"
```

---

## Notes

1. **Move Semantics**  
   Internally, the method uses `std::move(format)` to efficiently transfer the format string into the component’s private `m_format` member, avoiding an extra copy:
   ```cpp
   void InputFloatComponent::setFormat(std::string format) {
       m_format = std::move(format);
   }
   ```

2. **No Format Validation**  
   - The component does not check if the provided format string is valid.  
   - Invalid specifiers may produce undefined behavior when the component formats the value.

3. **Default Format**  
   If you do not call `setFormat`, the component will fall back to its built‑in default (commonly `"%.3f"` or as defined in the constructor).

4. **Thread Safety**  
   This setter is **not** thread‑safe. Concurrent calls from multiple threads must be externally synchronized.

5. **Rendering Refresh**  
   After changing the format, make sure to call the appropriate rendering or refresh method (e.g. `render()`, `updateDisplay()`) to see the changes immediately in your UI.

---

*End of Documentation*
```

# setInternal

```markdown
## `KeybindComponent::setInternal`

### Overview
`setInternal` configures the internal callback used by a `KeybindComponent` to update the associated keybind when a new key is provided. This method establishes the behavior for reacting to key selection events and keeps the component synchronized with the keybind manager by updating the stored key for the component’s ID.

### Parameters
This method does not take any parameters.

### Returns
- **Type:** `KeybindComponent*`
- **Description:** Returns a pointer to the same `KeybindComponent` instance (`this`), allowing the method call to be chained or used fluently.

### Exceptions / Errors
- No exceptions are thrown directly by `setInternal`. However, the callback safely handles the case where the keybind manager does not have a keybind associated with `m_id`; it simply aborts the update in that scenario.

### Examples

```cpp
// Example 1: Initialize and chain configuration calls.
auto keybindComponent = new KeybindComponent(...);
keybindComponent->setInternal()->initializeVisuals()->bindToControlPanel();
```

```cpp
// Example 2: Triggering a key update manually.
keybindComponent->setInternal();
keybindComponent->triggerKeySelection([]() {
    keybindComponent->getCallback()(keybinds::Keys::K); // Sets the key to 'K' if valid
});
```

### Notes
- The callback created by `setInternal` captures `this` to access the component’s `m_id`.
- It uses the singleton `keybinds::Manager::get()` to fetch the keybind associated with `m_id`. If no keybind exists, the callback exits early without side effects.
- Once the keybind is retrieved, it updates the stored key via `keybindRef.setKey(key)`.
- Because the callback stores a lightweight lambda, this method is suitable for repeated invocation without reallocating heavy resources.
```

# setItems

# `ComboComponent::setItems`

---

## Overview

The `setItems` method replaces the current list of items in a combo box component with a new set of string values. This function provides a straightforward way to update all selectable entries at once, ensuring that the combo component’s internal item list matches the caller’s provided data.

---

## Syntax

```cpp
void ComboComponent::setItems(std::vector<std::string> const& items);
```

---

## Parameters

| Name    | Type                                         | Description                                                                       |
|---------|----------------------------------------------|-----------------------------------------------------------------------------------|
| `items` | `const std::vector<std::string>&`            | A reference to a collection of strings representing the new items for the combo.  |

---

## Returns

| Type | Description                                  |
|------|----------------------------------------------|
| `void` | This method does not return a value.      |

---

## Exceptions / Errors

This method does not explicitly throw exceptions. However, keep in mind:

- **Copying Cost**: Assigning a large vector of strings may allocate memory or perform expensive string copies. It could indirectly throw `std::bad_alloc` if memory allocation fails.
- **Invalid Data**: The method does not validate or filter duplicate or empty strings. Any necessary validation must be performed by the caller before invoking `setItems`.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include <vector>
#include <string>
#include "ComboComponent.hpp"  // hypothetical header

int main() {
    ComboComponent combo;

    // Define a list of menu options
    std::vector<std::string> daysOfWeek = {
        "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday", "Sunday"
    };

    // Update the combo component with these items
    combo.setItems(daysOfWeek);

    // Now the combo presents the days of the week to the user
    combo.show();  // Hypothetical method that renders the UI component

    return 0;
}
```

### Example 2: Dynamic Item Updates

```cpp
#include <iostream>
#include "ComboComponent.hpp"

void updateColorOptions(ComboComponent& combo) {
    std::vector<std::string> colorOptions;
    colorOptions.push_back("Red");
    colorOptions.push_back("Green");
    colorOptions.push_back("Blue");
    // Add a custom color
    colorOptions.push_back("Magenta");

    combo.setItems(colorOptions);
}

int main() {
    ComboComponent colorPicker;

    // Initially empty
    colorPicker.setItems({});

    // Populate dynamically
    updateColorOptions(colorPicker);

    // The combo now shows: Red, Green, Blue, Magenta
    colorPicker.show();

    return 0;
}
```

---

## Notes

- **Deep Copy**: The assignment `m_items = items;` performs a deep copy of each string in the vector. If you need to avoid copies for performance-critical paths, consider adding an overload that takes an rvalue reference (`std::vector<std::string>&&`).
- **Thread Safety**: This method is not inherently thread-safe. If multiple threads may access or modify the combo’s item list concurrently, external synchronization is required.
- **Validation**: `setItems` does not filter out duplicates, blank entries, or perform any ordering. If your application logic requires such constraints, validate or preprocess the `items` vector before calling this method.
- **Empty List**: Calling `setItems({})` will clear all items from the combo. Ensure the UI handles an empty state appropriately (e.g., disabling the dropdown if no selection is available).

---

*End of documentation for `ComboComponent::setItems`*

# setMax

```markdown
# `InputFloatComponent::setMax`

---

## Overview
The `setMax` member function of the `InputFloatComponent` class allows you to define or update the upper bound for valid floating‑point input values. By invoking this setter, you constrain user input (or programmatic changes) so that it does not exceed the specified maximum.

---

## Signature
```cpp
void setMax(float max);
```

---

## Parameters
| Name | Type  | Description                                                  |
|:----:|:-----:|:-------------------------------------------------------------|
| `max`| float | The new maximum permissible value for this float input component. |

---

## Returns
- **Type:** `void`  
- **Description:** This function does not return a value.

---

## Exceptions / Errors
- **None thrown.**  
- **Note:** The function itself does not perform range validation against any minimum value (`m_min`). If your application logic requires `max >= m_min`, you should enforce that constraint either before or after calling `setMax`.

---

## Examples

### Example 1 – Basic Usage
```cpp
#include "InputFloatComponent.h"

int main() {
    InputFloatComponent volumeControl;
    // Set the maximum allowed volume level to 1.0 (100%)
    volumeControl.setMax(1.0f);

    // Later in code:
    float userVolume = getUserVolumeInput(); // e.g. 1.2f from UI
    if (userVolume > volumeControl.getMax()) {
        // clamp or warn the user
        userVolume = volumeControl.getMax();
    }
    applyVolume(userVolume);
    return 0;
}
```

### Example 2 – Coordinating with a Minimum Value
```cpp
#include "InputFloatComponent.h"

void setupTemperatureInput(InputFloatComponent& tempInput) {
    // Ensure the minimum temperature is 0.0°C
    tempInput.setMin(0.0f);
    // And the maximum temperature is 100.0°C
    tempInput.setMax(100.0f);
}

int main() {
    InputFloatComponent temperatureField;
    setupTemperatureInput(temperatureField);

    float enteredTemp = temperatureField.getValue();
    // enteredTemp will now always lie between 0.0f and 100.0f (if you enforce it on retrieval).
    logTemperature(enteredTemp);
    return 0;
}
```

---

## Notes
- **Simple assignment:** Internally, `setMax` just performs `m_max = max;`. No further validation or side effects occur.  
- **Range consistency:** If your component also has a minimum boundary (`m_min`), ensure you maintain a valid range (e.g., `m_max >= m_min`) elsewhere in your code.  
- **UI frameworks:** In graphical or form‑based UIs, changing the maximum may also require you to refresh/redraw the control to reflect the new constraint (not handled automatically by this setter).  
- **Thread safety:** If your application is multi‑threaded and multiple threads can modify the same `InputFloatComponent` instance, protect calls to `setMax` (and other setters/getters) with appropriate synchronization.

---
```

# setMin

```markdown
# `InputFloatComponent::setMin`

## Overview
`setMin` is a setter method on the `InputFloatComponent` class. It defines the lower bound (minimum allowable value) for the floating‑point input. Once set, the component can use this boundary when validating or clamping user input.

---

## Syntax

```cpp
void InputFloatComponent::setMin(float min);
```

---

## Parameters

| Name | Type  | Description                                                            |
| ---- | ----- | ---------------------------------------------------------------------- |
| `min`| `float` | The minimum value that the `InputFloatComponent` will accept. |

---

## Return Value

This method does not return a value.

| Return Type | Description                              |
| ----------- | ---------------------------------------- |
| `void`      | No return value. Only updates internal state. |

---

## Exceptions / Error Handling

- This method does **not** throw any exceptions.
- There is **no** built‑in check to ensure `min` ≤ `max`. If your component also has a `setMax(...)` method, you should ensure you call these methods in a consistent order or manually verify that the range remains valid.

---

## Examples

### Example 1: Setting a Simple Minimum

```cpp
#include "InputFloatComponent.h"

int main()
{
    InputFloatComponent slider;
    slider.setMin(0.0f);       // Disallow negative values
    slider.setMax(100.0f);     // Allow up to 100

    // Later, when validating or clamping:
    float userValue = -5.0f;
    userValue = slider.clamp(userValue);  // Assuming clamp() is implemented
    // userValue == 0.0f
    return 0;
}
```

### Example 2: Dynamic Adjustment in a UI

```cpp
#include "InputFloatComponent.h"
#include <iostream>

void configureVolumeControl(InputFloatComponent& volumeControl, bool isMuted)
{
    if (isMuted) {
        // When muted, force the minimum to 0.0
        volumeControl.setMin(0.0f);
    } else {
        // Allow negative decibels for boost
        volumeControl.setMin(-96.0f);
    }
    volumeControl.setMax(12.0f);

    std::cout << "Volume range set to ["
              << volumeControl.getMin() << ", "
              << volumeControl.getMax() << "] dB." << std::endl;
}

int main()
{
    InputFloatComponent volumeSlider;
    configureVolumeControl(volumeSlider, true);
    // Volume range set to [0, 12] dB.
    return 0;
}
```

---

## Notes

- **Internal Assignment Only**  
  `setMin` directly assigns to the private member `m_min`. It does **not** automatically enforce or clamp the current component value. Use your component’s validation or clamping routines (e.g., `clamp()`, `validate()`, or similar) after changing bounds.
  
- **Ordering Consideration**  
  If you have both `setMin(...)` and a corresponding `setMax(...)`, call them in a logical order or perform your own range check to ensure `min <= max`, or undefined/undesirable behavior may occur.

- **Precision & Edge Cases**  
  Because `min` is a `float`, be mindful of floating-point precision when setting very small or very large boundaries.

---
```

# setState

# `FloatToggleComponent::setState`

## Overview
Updates the toggle state of the `FloatToggleComponent` and persists (or optionally skips persisting) the new state under a unique storage key. Internally, this method formats the component’s ID with the suffix `.toggle` and then calls `store_value` to save the boolean value.

---

## Syntax
```cpp
void setState(bool value) const;
```

---

## Parameters

| Name    | Type   | Description                                                                                       |
| ------- | ------ | ------------------------------------------------------------------------------------------------- |
| `value` | `bool` | The new toggle state to assign to this component. `true` for “on”/enabled, `false` for “off”/disabled. |

---

## Returns
**Type:** `void`  
This function does not return a value.

---

## Exceptions / Errors

| Exception Type       | When It Occurs                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| `fmt::format_error`  | If formatting the storage key fails (e.g., invalid format string or components in `getId()`).           |
| `std::runtime_error` | If `store_value` encounters an internal error while saving the value (e.g., I/O failure, invalid key). |

> **Note:** The exact exception(s) thrown by `store_value` depend on its implementation. Consult its documentation for more details.

---

## Examples

### Example 1: Basic Usage
```cpp
#include "FloatToggleComponent.h"

int main() {
    // Create a component with ID "audio.volume"
    FloatToggleComponent volumeToggle("audio.volume");

    // Turn the toggle ON and persist the new state
    volumeToggle.setState(true);

    return 0;
}
```

### Example 2: Toggle Off Without Persisting
```cpp
#include "FloatToggleComponent.h"

int main() {
    // Create a component with ID "ui.debugMode" and configure it to skip saving
    FloatToggleComponent debugToggle("ui.debugMode", /*noSave=*/ true);

    // Temporarily turn OFF the debug mode toggle; change will NOT be saved
    debugToggle.setState(false);

    return 0;
}
```

### Example 3: Reacting to Toggle Changes
```cpp
#include "FloatToggleComponent.h"
#include <iostream>

void onToggleChanged(const std::string& id, bool newState) {
    std::cout << "Component [" << id << "] changed state to "
              << (newState ? "ON" : "OFF") << "\n";
}

int main() {
    FloatToggleComponent featureToggle("feature.experimental");

    // Assume store_value signals an observer callback on change:
    featureToggle.setState(true);
    // Console: Component [feature.experimental.toggle] changed state to ON

    return 0;
}
```

---

## Notes
- **Key Formatting**:  
  Internally, the storage key is generated via:
  ```cpp
  fmt::format("{}.toggle", this->getId())
  ```
  ensuring each component’s toggle value is stored under a unique namespace.

- **Persistence Control (`m_noSave`)**:  
  The private member `m_noSave` determines whether `store_value` writes to permanent storage (e.g., file, database). When `m_noSave == true`, the new state is only kept in memory or skipped altogether, depending on `store_value`’s implementation.

- **Constness**:  
  `setState` is declared `const` because it does not mutate the logical state of the `FloatToggleComponent` object itself—only external storage is affected.

- **Thread Safety**:  
  If multiple threads may call `setState` on the same component instance, ensure that `store_value` (and any underlying storage mechanism) is thread-safe or externally synchronized.

- **Dependencies**:  
  - [fmtlib](https://github.com/fmtlib/fmt) for `fmt::format`.  
  - Implementation of `store_value` (signature: `void store_value(const std::string& key, bool value, bool noSave)`).

---

*End of Documentation*

# setState

# `IntToggleComponent::setState`

Sets or updates the toggle state for this component, optionally persisting it to the underlying storage mechanism.

---

## Overview

The `setState` method changes the current on/off (true/false) state of an `IntToggleComponent`. Internally, it formats a unique key based on the component’s identifier (`getId()`), then calls `store_value` to save (or update) that key/value pair. Whether the new state is actually persisted depends on the component’s `m_noSave` flag.

---

## Method Signature

```cpp
void IntToggleComponent::setState(bool value) const;
```

---

## Parameters

| Name   | Type  | Description                                                                                  |
|:-------|:------|:---------------------------------------------------------------------------------------------|
| `value`| bool  | The desired state of the toggle. Pass `true` to switch on (enabled), or `false` to switch off. |

---

## Returns

**Type:** `void`  
This function does not return a value.

---

## Exceptions / Errors

While `setState` itself does not perform its own error handling, it may propagate exceptions or errors from the underlying calls:

| Source             | Possible Error / Exception                                    |
|:-------------------|:--------------------------------------------------------------|
| `fmt::format`      | *`fmt::format_error`* if the format string or arguments are invalid. |
| `store_value`      | Implementation-defined errors—for example, I/O failures or permission issues when writing to disk or a database.      |

> **Tip:** Wrap calls to `setState` in a try/catch block if you need to handle persistence failures gracefully.

---

## Examples

### Example 1: Basic On/Off Toggle

```cpp
#include "IntToggleComponent.h"

// Assume comp is a valid, initialized IntToggleComponent
IntToggleComponent comp("my-component", /*noSave=*/false);

// Turn the toggle ON and persist the change
comp.setState(true);

// Later, turn the toggle OFF and persist again
comp.setState(false);
```

### Example 2: Conditional Toggle without Persistence

```cpp
#include "IntToggleComponent.h"

// Create a toggle component but do not persist changes (m_noSave = true)
IntToggleComponent tempToggle("session-toggle", /*noSave=*/true);

// Toggle state for this session only
if (userRequestedToggle)
    tempToggle.setState(!currentState);

// No changes are written to disk or config store
```

---

## Notes

- **Key Generation:**  
  The storage key is constructed as `"<componentId>.toggle"`. For example, if `getId()` returns `"audio.enabled"`, the stored key will be `"audio.enabled.toggle"`.

- **Persistence Flag (`m_noSave`):**  
  This boolean member controls whether `store_value` actually writes to permanent storage. If `m_noSave == true`, the new value is only kept in memory (or dropped, depending on `store_value`’s implementation).

- **Const-Correctness:**  
  The method is marked `const` because it does not modify any logical state of the `IntToggleComponent` object itself—only the external storage (or cache).

- **Thread Safety:**  
  Make sure that concurrent calls to `setState` (or other storage operations) are synchronized externally if the underlying storage is not thread-safe.

- **Error Handling:**  
  No internal error handling is provided; callers should handle exceptions thrown by `fmt::format` or `store_value` if they need to ensure robust operation.

---

*End of Documentation*

# setText

# `LabelComponent::setText`

---

## Overview

`setText` updates the label’s displayed text. Internally, it replaces the current title with the provided string, leveraging move semantics for optimal performance. This call does **not** affect label styling, alignment, or layout—only the displayed content is changed.

```cpp
void LabelComponent::setText(std::string text);
```

---

## Parameters

| Name | Type            | Description                                                                                     |
|:----:|:---------------:|:------------------------------------------------------------------------------------------------|
| text | `std::string`   | The new text to display in this label. Taken by value to enable move semantics and minimize copies. |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions

Although `setText` itself does not throw custom exceptions, it uses standard library string operations internally and therefore may propagate:

- **`std::bad_alloc`**  
  Thrown if memory allocation fails while resizing or moving the internal string buffer.

No other exceptions are thrown by this method directly.

---

## Examples

### Example 1: Setting Static Text

```cpp
#include "LabelComponent.h"

int main()
{
    LabelComponent statusLabel;
    statusLabel.setText("Loading...");
    // Continue with UI setup or rendering...
    return 0;
}
```

---

### Example 2: Moving a Dynamic String

```cpp
#include "LabelComponent.h"
#include <string>

std::string getUsername();

int main()
{
    // Construct a dynamic message
    std::string message = "User: " + getUsername();

    LabelComponent userLabel;
    // Move 'message' into the label to avoid an extra copy
    userLabel.setText(std::move(message));

    // 'message' is now in a valid but unspecified state
    // userLabel now owns the full text
    return 0;
}
```

---

## Notes

- **Move Semantics & Efficiency**  
  By accepting the parameter by value and then moving it into the member variable (`m_title`), this method provides:
  - **Strong exception-safety guarantee** (either succeeds or leaves the original string intact).
  - **Zero or minimal copies** when the caller uses `std::move(text)`.

- **Empty Text**  
  Passing an empty string (`""`) clears the label’s content, resetting it to a blank state.

- **Thread Safety**  
  `setText` is _not_ inherently thread-safe. If multiple threads may invoke this method on the same `LabelComponent` instance, external synchronization (e.g., a mutex) is required.

- **Redraw / Repaint**  
  In many UI frameworks, changing the text alone does not automatically repaint the component. Ensure that your UI system is notified (e.g., via an `invalidate()` or event loop) so the updated text is rendered.

---

*End of Documentation*

# setValue

```markdown
# `ColorComponent::setValue`

---

## Overview

`ColorComponent::setValue` updates the stored color value for this component in the underlying storage system (e.g., property/value registry, UI theme manager, etc.). Despite being marked `const`, this method writes into an external store and does not modify the logical state of the `ColorComponent` object itself. An optional flag (`m_noSave`) controls whether the change is persisted to long‑term storage.

---

## Syntax

```cpp
void ColorComponent::setValue(Color const& value) const;
```

---

## Parameters

| Name    | Type                | Description                                                                 |
|:-------:|:-------------------:|:----------------------------------------------------------------------------|
| `value` | `Color const&`      | The new RGBA color to assign to this component.                             |

**Member Variables Used**  
- `m_id` &nbsp;– Identifier of the component in the external store.  
- `m_noSave` – If `true`, the new color will **not** be persisted when calling the store function.

---

## Return Value

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

This function itself does not explicitly throw, but the underlying helper `store_value_ref(...)` **may** throw under error conditions, for example:

- **`std::invalid_argument`** if `m_id` is not valid or `value` is out of acceptable bounds.
- **`std::runtime_error`** if the storage system fails (I/O error, database unavailable, etc.).

> **Note:** Check your application’s documentation on `store_value_ref` for a complete list of thrown exceptions.

---

## Examples

### Example 1: Setting a Solid Red Color

```cpp
#include "ColorComponent.hpp"
#include "Color.hpp"

int main() {
    // Create a component (ID: "background") that should be persisted.
    ColorComponent background("background", /*noSave=*/false);

    // Define a fully opaque red.
    Color red{ 255, 0, 0, 255 };

    // Update the color in the persistent store.
    background.setValue(red);

    return 0;
}
```

### Example 2: Temporarily Updating a Highlight Color

```cpp
#include "ColorComponent.hpp"
#include "Color.hpp"

void highlightTemporary(ColorComponent const& comp) {
    // Define a semi-transparent yellow highlight.
    Color highlight{ 255, 255, 0, 128 };

    // Update only in memory (no persistence).
    comp.setValue(highlight);
}

// Usage:
int main() {
    // The 'm_noSave' flag was set to true in the constructor.
    ColorComponent tempHighlight("tempHighlight", /*noSave=*/true);

    highlightTemporary(tempHighlight);
    // The highlight will revert or be overwritten on next load.
}
```

---

## Notes

1. **Const‑correctness**  
   Marked `const` to signal that the `ColorComponent` object’s logical interface does not change. Internally, it mutates an external data store.

2. **Persistence Control**  
   The boolean member `m_noSave` determines whether the new color value is immediately persisted. When `m_noSave == true`, changes are ephemeral.

3. **Thread Safety**  
   This method is **not** inherently thread‑safe. Concurrent calls to `setValue` (or other store operations) should be externally synchronized if the underlying storage mechanism is not thread‑safe.

4. **Validation**  
   Any validation (e.g., checking for valid RGBA ranges) is delegated to the `store_value_ref` implementation. Ensure that input colors conform to expected ranges before calling.

5. **Performance**  
   Frequent calls to `setValue` may incur overhead depending on the persistence backend. Cache or batch updates if performance becomes an issue.

---

*End of `ColorComponent::setValue` documentation*
```

# setValue

```markdown
# `ComboComponent::setValue`

---

## Overview

`ComboComponent::setValue` updates the currently selected index of a combo‐box (drop‑down) component and, unless explicitly disabled, persists this change to the underlying storage (e.g., configuration file, registry, database). Internally, it delegates to a helper function `store_value` using the component’s identifier and its “no‐save” flag to determine whether to commit the new value permanently.

```cpp
void ComboComponent::setValue(int value) const {
    store_value(m_id, value, m_noSave);
}
```

---

## Parameters

| Name   | Type | Description                                                                                                                                             |
|:-------|:-----|:--------------------------------------------------------------------------------------------------------------------------------------------------------|
| `value`| `int`| The zero‐based index to set as the current selection for this combo component. Must correspond to one of the options previously registered with the control. |

---

## Returns

```cpp
void
```

This method does not return a value. Any error conditions are signaled via exceptions.

---

## Exceptions / Error Conditions

While this method itself has no explicit error‑handling code, the underlying `store_value` call may throw exceptions in the following cases:

| Exception Type            | Condition                                                                                                                                       |
|:--------------------------|:------------------------------------------------------------------------------------------------------------------------------------------------|
| `std::out_of_range`       | The supplied `value` is negative or exceeds the number of available options for this combo component.                                           |
| `std::runtime_error`      | Persistence failed (e.g., disk I/O error, database write error, invalid component ID, or other storage‐backend issues).                          |
| Backend‑specific exceptions| Any custom exceptions thrown by the configuration/storage back‐end used by `store_value`.                                                       |

---

## Examples

### Example 1: Basic Usage (Persistent Setting)

```cpp
#include "ComboComponent.hpp"

int main()
{
    // Create a combo box for language selection.
    // m_id = "ui.language", options = {"English", "French", "Spanish"}, m_noSave = false by default.
    ComboComponent languageSelector("ui.language",
                                    {"English", "French", "Spanish"});

    // Set the selection to "French" (index 1) and persist the change.
    try {
        languageSelector.setValue(1);
        std::cout << "Language set to French.\n";
    } 
    catch (const std::exception& ex) {
        std::cerr << "Failed to set language: " << ex.what() << "\n";
    }

    return 0;
}
```

### Example 2: Session‑Only Change (No‑Save Mode)

```cpp
#include "ComboComponent.hpp"

int main()
{
    // Create a combo box for debug level, but disable saving so it only applies at runtime.
    ComboComponent debugLevelSelector("system.debugLevel",
                                      {"None", "Low", "Medium", "High"},
                                      /*noSave=*/true);

    // Temporarily switch to "High" debug level for this session only.
    try {
        debugLevelSelector.setValue(3);
        std::cout << "Debug level set to High for this session.\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to set debug level: " << ex.what() << "\n";
    }

    // Note: Because noSave == true, this setting will not be persisted beyond the current run.
    return 0;
}
```

---

## Notes

1. **Logical Constness**  
   Although `setValue` is declared `const`, it does not modify the combo component’s in‑memory layout; instead, it writes the new selection to an external store via `store_value`. This design preserves logical constness (the component’s identity and options list remain unchanged) while still allowing persistent side effects.

2. **Range Checking**  
   It is the caller’s responsibility to ensure `value` falls within the valid range. Out‐of‐range indices will typically cause `std::out_of_range` to be thrown by the storage helper.

3. **Thread Safety**  
   Thread‐safety guarantees depend on the underlying implementation of `store_value`. If multiple threads may call `setValue` concurrently on the same component or different components sharing the same storage backend, ensure appropriate synchronization at a higher level or confirm that the backend is thread‐safe.

4. **UI Update**  
   Depending on your UI framework, changing the stored value may not automatically refresh the on-screen combo box. You may need to trigger a redraw or notify observers/listeners that the value has changed.

5. **Persistence Control**  
   - `m_noSave == false` (default): changes are immediately persisted.  
   - `m_noSave == true` : changes apply only for the duration of the process and are not written back to permanent storage.

6. **Error Handling Best Practices**  
   Always wrap calls to `setValue` in a try/catch block when operating in environments where persistence failures are possible (e.g., file system full, permissions errors, database unavailable).

---

*Document generated on YYYY‑MM‑DD by the Software Engineering Documentation Generator.*
```


# setValue

# `FilesystemComboComponent::setValue`

---

## Overview

The `setValue` method updates the current value of a file-system–based combo box UI component and, unless suppressed, persists the change to a backing store. Internally, it forwards the component’s identifier, the new file-system path, and a flag controlling persistence to a helper function, `store_value`.

This function is part of a C++17 (or later) codebase that utilizes `<filesystem>` for path handling and a custom persistence mechanism.

---

## Declaration

```cpp
void FilesystemComboComponent::setValue(std::filesystem::path path) const;
```

---

## Parameters

| Name    | Type                               | Description                                                                                     |
|---------|------------------------------------|-------------------------------------------------------------------------------------------------|
| `path`  | `std::filesystem::path`            | The new path to set as the component’s current value. Passed by value and moved into storage.   |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions

Any exceptions thrown by the internal `store_value` call will propagate up to the caller. In typical implementations, these may include:

| Exception Type                            | Reason                                                                                   |
|-------------------------------------------|------------------------------------------------------------------------------------------|
| `std::filesystem::filesystem_error`       | The provided `path` is invalid, inaccessible, or contains malformed path elements.       |
| `std::runtime_error`                      | Underlying persistence (e.g., file I/O or database) failed or was interrupted.          |
| *Domain‑specific exception(s)*            | Any custom exceptions thrown by the `store_value` implementation.                        |

---

## Examples

The following examples illustrate how to use `setValue` in different scenarios.

### Example 1: Basic Usage

```cpp
#include <filesystem>
#include "FilesystemComboComponent.h"

int main() {
    FilesystemComboComponent filePicker("lastOpenFile");
    // Set the component value to a hard-coded configuration file path
    filePicker.setValue("/etc/app/config.yaml");
    return 0;
}
```

### Example 2: Using `std::filesystem` Operations

```cpp
#include <filesystem>
#include "FilesystemComboComponent.h"

namespace fs = std::filesystem;

int main() {
    // Construct a dynamic path at runtime
    fs::path logsDir = fs::current_path() / "logs" / "app.log";
    FilesystemComboComponent loggerComponent("lastLogFile");
    
    // Update the combo box value and persist it
    loggerComponent.setValue(logsDir);
    
    return 0;
}
```

### Example 3: Disabling Persistence

```cpp
#include <filesystem>
#include "FilesystemComboComponent.h"

int main() {
    // Suppose the constructor takes a 'noSave' flag as second parameter
    FilesystemComboComponent tempComponent("tempPathCombo", /*noSave=*/ true);

    // This change will not be written to any persistent store
    tempComponent.setValue(std::filesystem::temp_directory_path());
    
    return 0;
}
```

---

## Notes

- **Move Semantics**  
  The parameter `path` is taken by value and then moved into `store_value()`. This approach ensures efficient transfer of potentially large path strings without unnecessary copying.

- **Const-Correctness**  
  Despite being marked `const`, this method performs a logical mutation (updating internal state or persistence). It relies on `mutable` members or an external store to handle the change.

- **C++17 Requirement**  
  Requires C++17 or later for `<filesystem>`. On some older toolchains, you may need to link with `-lstdc++fs`.

- **Thread Safety**  
  Thread-safety depends entirely on the underlying implementation of `store_value`. If multiple threads may call `setValue()` on the same component instance, ensure that `store_value` is synchronized appropriately.

- **Error Handling**  
  Callers should catch exceptions from `setValue` if they need to recover from path or I/O errors:

  ```cpp
  try {
      component.setValue("/invalid/path");
  }
  catch (const std::exception& ex) {
      // Handle error (e.g., notify user, retry, fallback)
  }
  ```
  
---

_End of Documentation_

# setValue

```markdown
# `FilesystemComboComponent::setValue`

---

## Overview

`FilesystemComboComponent::setValue` selects and applies one of the component’s predefined filesystem options by index. The selected entry is looked up in the internal `m_items` list and then passed to the overloaded `setValue` that actually updates the external storage/registry. Although this method is marked `const`, it delegates to another setter that performs the mutation outside the component instance (for example, updating a persistent preference or UI theme entry).

---

## Syntax

```cpp
void FilesystemComboComponent::setValue(int index) const;
```

---

## Parameters

| Name    | Type   | Description |
|:-------:|:------:|:------------|
| `index` | `int`  | Zero-based index into the component’s `m_items` array. Determines which filesystem-related option is selected and propagated to the underlying value store. |

> **Note:** `m_items` is assumed to contain all valid entries; passing an index outside the valid range leads to undefined behavior, typically an out-of-range access.

---

## Return Value

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- This method does **not** throw on its own, but it performs an indexed access into `m_items`. Passing an invalid index may trigger undefined behavior such as `std::out_of_range`.
- The downstream `setValue` implementation may throw if the underlying storage rejects the new value (for example, due to invalid identifiers, storage failure, etc.). Refer to that implementation’s documentation for a full list of possible exceptions.

---

## Examples

### Example 1: Selecting the default filesystem view

```cpp
FilesystemComboComponent filesystems(/* ... constructor args ... */);

// Assume item 0 corresponds to the “Home” directory view.
filesystems.setValue(0);
```

### Example 2: Updating selection based on user preference

```cpp
void applyPreferredView(FilesystemComboComponent const& combo, int preferredIndex) {
    // Validate preferredIndex before calling.
    if (preferredIndex >= 0 && preferredIndex < combo.getItemCount()) {
        combo.setValue(preferredIndex);
    }
}

int main() {
    FilesystemComboComponent viewSelector(/* ... */);
    int preferred = loadPreferredIndexFromConfig();
    applyPreferredView(viewSelector, preferred);
}
```

---

## Notes

1. **Const-correctness**  
   The method is `const` because it doesn’t modify the component’s logical state directly. Instead, it delegates to another `setValue` that writes to the external store.

2. **Index validation**  
   This method assumes the caller provides a valid index; no internal bounds checking occurs. Guard against invalid indices before calling.

3. **Delegated behavior**  
   The actual persistence or UI update logic happens in the other `setValue` overload. Any side effects (such as saving preferences) are handled there.

4. **Thread safety**  
   If the underlying storage mechanism or the other `setValue` is not thread-safe, callers must ensure synchronization when invoking this method concurrently.

5. **Use cases**  
   Use this method to quickly switch preset filesystem options (e.g., favorite directories, filters, or views) without manipulating the underlying storage directly.
```

# setValue

# `FloatToggleComponent::setValue`

---
## Overview

The `setValue` method updates the current value of a floating‑point toggle component and optionally persists that value. Internally, it delegates to the `store_value` function, which uses the component’s unique identifier and a save‑flag to record the new setting. This method does **not** alter the component’s visual state directly but ensures that the new numeric state is stored (or discarded) based on configuration.

---

## Syntax

```cpp
void FloatToggleComponent::setValue(float value) const;
```

---

## Parameters

| Name    | Type    | Description |
| :------ | :------ | :---------- |
| `value` | `float` | The new floating‑point value to assign to the toggle. Typically represents a normalized or configuration parameter in the range `[0.0f … 1.0f]` (though larger or negative values are permitted depending on the application context). |

---

## Return Value

| Type | Description                            |
| :--- | :-------------------------------------- |
| `void` | This function does not return a value. |

---

## Exceptions / Errors

This method itself does not throw C++ exceptions. However, error handling or logging may occur within the underlying `store_value` function in cases such as:

- **Invalid Component ID** (`m_id`): If the component identifier is unregistered or out of scope.
- **Persistence Failure**: If the method is configured to save (`m_noSave == false`) but the storage back-end is unavailable or write‑protected.
- **Validation Errors**: If the application enforces bounds or rules on `value` that are violated (implementation‑specific).

> **Note:** Check your application’s logging framework or return codes (if any) from `store_value` for more details on failure modes.

---

## Examples

### Example 1: Updating a Volume Control

```cpp
#include "FloatToggleComponent.h"

// Assume we have a volume control tied to ID 42
FloatToggleComponent volumeControl(42, /*noSave=*/false);

// Set the volume to 75% (0.75f)
// This will update the internal state and persist the new setting.
volumeControl.setValue(0.75f);
```

### Example 2: Temporarily Toggling a Graphic Effect

```cpp
#include "FloatToggleComponent.h"

// A GUI slider that modifies bloom intensity but is not persisted across sessions
FloatToggleComponent bloomIntensity(88, /*noSave=*/true);

// User drags the slider to increase bloom effect to 1.25f
// This change updates runtime state but will NOT be saved to disk.
bloomIntensity.setValue(1.25f);
```

---

## Notes

- **Const Correctness**: The method is marked `const` to convey that it does not mutate the observable state of the `FloatToggleComponent` object itself (aside from the external storage side effect).
- **Persistence Flag (`m_noSave`)**:
  - When `m_noSave == false`, the new value is written to the persistent store (e.g., file, database, registry).
  - When `m_noSave == true`, the value is only applied in memory for the current session.
- **Thread Safety**: Depending on the implementation of `store_value`, concurrent calls from multiple threads may require external synchronization.
- **Value Validation**: Ensure that any required bounds-checking or snapping logic is applied **before** calling `setValue`, as `store_value` may not re-validate input.

---

*End of Documentation*

# setValue

# `InputFloatComponent::setValue`

---

## Overview

The `setValue` method updates the current value of an `InputFloatComponent` instance and persists it (unless saving is suppressed). Internally, it delegates to the `store_value` utility, associating the new float with the component’s unique identifier. This call ensures that the component’s displayed value (and any bound data store) stays in sync with the provided float.

---

## Syntax

```cpp
void InputFloatComponent::setValue(float value) const;
```

---

## Parameters

| Name    | Type    | Description                                                                                                   |
|:--------|:--------|:--------------------------------------------------------------------------------------------------------------|
| `value` | `float` | The new floating‑point number to assign to this input component.                                               |

---

## Return Value

| Return Type | Description                           |
|:------------|:--------------------------------------|
| `void`      | This function does not return a value. |

---

## Exceptions / Error Handling

- **No direct exceptions** are thrown by `setValue` itself.
- Potential error paths depend on the implementation of `store_value`. For example:
  - If `store_value` performs I/O or database operations, it might throw exceptions or return error codes on failure.
  - If persistence fails and `m_noSave` is `false`, the in-memory value may update but not be stored to disk or database.
- It is recommended to wrap calls in appropriate try/catch blocks if your application must handle persistence failures gracefully.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "InputFloatComponent.h"

// Imagine we have an input component for controlling opacity.
InputFloatComponent opacityControl(/* id = */ 42, /* noSave = */ false);

// Set the opacity to 0.75 (75%).
opacityControl.setValue(0.75f);

// The UI will now display "0.75" and the value is persisted for future sessions.
```

---

### Example 2: Dynamically Updating from a Slider

```cpp
#include "InputFloatComponent.h"

// Slider callback that provides a float between 0.0 and 1.0
void onOpacitySliderChanged(float sliderValue, InputFloatComponent& opacityInput)
{
    // Update the linked input component but don't save until user hits "Apply"
    opacityInput.setValue(sliderValue);
}

// Elsewhere in your setup code:
InputFloatComponent opacityInput(/* id = */ 101, /* noSave = */ true);
// Bind the slider change event
slider.onChange([&](float val) { onOpacitySliderChanged(val, opacityInput); });

// Later, after user clicks “Apply”:
opacityInput.setValue(currentSliderValue); // m_noSave = false by default on an Apply action
```

---

## Notes

- **Const-Correctness**  
  The `setValue` method is marked `const`, indicating it does not modify the logical state of the `InputFloatComponent` object from the caller’s perspective. All internal state changes (including persistence) happen via external utilities (`store_value`).

- **Persistence Flag (`m_noSave`)**  
  - If `m_noSave == true`, the new value is updated in memory only; no permanent save is performed.
  - If `m_noSave == false`, the new value is persisted (e.g., written to disk or a database).

- **No Built‑In Range Checking**  
  `setValue` does not validate the magnitude or precision of `value`. If your component has minimum/maximum constraints, enforce those checks before calling `setValue`.

- **Thread Safety**  
  - The thread-safety of `setValue` depends on how `store_value` and the underlying data structures are implemented.
  - If you’ll be calling this method from multiple threads, ensure appropriate synchronization around the component or the persistence layer.

- **Error Monitoring**  
  Consider logging failures in `store_value` (if any) to aid in debugging or user feedback.

---

*End of documentation for `InputFloatComponent::setValue`.*

# setValue

# `InputIntComponent::setValue`

```cpp
void InputIntComponent::setValue(int value) const;
```

---

## Overview

`setValue` assigns a new integer to the `InputIntComponent` and delegates the actual storage/update operation to the underlying persistence mechanism (`store_value`). Internally, it uses the component’s unique identifier (`m_id`) and a no‑save flag (`m_noSave`) to decide whether to persist the change immediately or hold it in memory.

---

## Parameters

| Name    | Type  | Description                                                         |
|:-------:|:-----:|:--------------------------------------------------------------------|
| `value` | `int` | The new integer value to set for this input component.              |

---

## Returns

- **Type:** `void`  
- This method does not return a value.

---

## Exceptions / Errors

- **No exceptions thrown directly by `setValue`.**  
- Any error or exception raised by `store_value` (for example, invalid ID, I/O failure, or persistence-layer error) will propagate back to the caller.

---

## Usage Examples

### Example 1: Basic value update

```cpp
// Create the component (details of construction omitted for brevity).
InputIntComponent myInput(/* constructor args */);

// Update its value to 42 and (unless m_noSave is true) persist it immediately.
myInput.setValue(42);
```

### Example 2: Calling on a const reference

```cpp
// Suppose getConfiguredInputIntComponent() returns a const reference
// to a preconfigured InputIntComponent.
const InputIntComponent& readonlyInput = getConfiguredInputIntComponent();

// Even though the reference is const, setValue can still update
// the external store via store_value.
readonlyInput.setValue(7);
```

---

## Notes

1. **`const` member function**  
   Although marked `const`, `setValue` does not modify the in‑memory fields of the `InputIntComponent`; it only triggers an external update.  
2. **Internal data used**  
   - `m_id`: Unique identifier for locating this component’s stored value.  
   - `value`: The integer being written.  
   - `m_noSave`: Flag controlling whether to bypass persistence (`true` = do not save to permanent storage).  
3. **Thread Safety**  
   If `store_value` is thread‑safe, you can invoke `setValue` concurrently on the same or different components without additional locking. Otherwise, external synchronization is required.  
4. **Validation**  
   This method does _not_ enforce range checks or other business rules. If your component has minimum/maximum constraints, perform validation before calling `setValue` or extend the component to include such checks.  
5. **Persistence Behavior**  
   - When `m_noSave` is `false`, the new `value` is written immediately to the persistent store.  
   - When `m_noSave` is `true`, the update is applied only in memory (for example, used during a transactional session or preview mode).  

---

*End of documentation.*

# setValue

```markdown
# `InputTextComponent::setValue`

> **Signature**  
> `void setValue(std::string value) const`

---

## Overview

The `setValue` member function updates the current text value of an `InputTextComponent`. Internally, it forwards the new string to a storage backend (via `store_value_ref`) keyed by this component’s unique identifier (`m_id`). A flag (`m_noSave`) controls whether the updated text should be persisted (e.g., to disk or user settings) or only held in memory for the duration of the UI session.

Because `setValue` is marked `const`, it does not mutate the logical state of the `InputTextComponent` object itself; instead, it modifies an external store that tracks per-component values.

---

## Parameters

| Name     | Type          | Description                                                                                                                                          |
|:---------|:--------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `value`  | `std::string` | The new text to display and store for this input component. Passed by value so that it can be efficiently moved into the backing store.              |

---

## Return Value

This function does not return a value.

| Return Type | Description             |
|:------------|:------------------------|
| `void`      | No return value.        |

---

## Exceptions & Errors

- **Strong guarantee:** The function attempts to move `value` into the storage.  
- If `store_value_ref` internally performs dynamic allocations or other operations that fail, it may throw standard exceptions (e.g., `std::bad_alloc`), depending on your build configuration and exception policy.
- If `m_id` does not correspond to a registered input component, behavior is undefined (in debug builds this may trigger an assertion or error log).

---

## Usage Examples

### Example 1: Simple Value Update

```cpp
// Assume we have an InputTextComponent instance:
InputTextComponent nameInput = ...;

// Update the on-screen and stored value to "John Doe"
nameInput.setValue("John Doe");
```

### Example 2: Preventing Persistence

```cpp
// Suppose we disable saving on this component (m_noSave = true internally):
// The new value will be applied only for this UI session and not serialized.
settingsDialog.getInputField("session-note").setValue("Temporary note");
// Because m_noSave was set to true during construction, this value will not
// be saved to the user’s preferences or config file.
```

---

## Notes

- **Move semantics:**  
  The parameter `value` is taken by value and then `std::move`d into the storage backend. After the call, the local `value` object is in a valid but unspecified state.

- **Const-correctness:**  
  Although `setValue` is a `const` member function, it mutates an external registry/store rather than the internal fields of the component object itself.

- **Persistence flag (`m_noSave`):**  
  - If `m_noSave == false`, the new value will be persisted (e.g., as part of a preferences file or database).  
  - If `m_noSave == true`, the value lives only in memory and resets when the UI context is destroyed or reloaded.

- **Threading considerations:**  
  Ensure that calls to `setValue` occur on the thread that owns the UI context or otherwise under appropriate synchronization, as `store_value_ref` may not be thread-safe.

- **Error handling:**  
  For robust applications, wrap calls in try/catch blocks if your environment requires graceful handling of memory or storage failures.

---

*Document generated on [YYYY‑MM‑DD].*  
```

---

## Summary of Contents

| Section              | Description                                                                                 |
|:---------------------|:--------------------------------------------------------------------------------------------|
| **Overview**         | What `setValue` does, why it’s `const`, and how it interacts with the storage backend.      |
| **Parameters**       | Details on the single `std::string` parameter and why it’s passed by value.                |
| **Return Value**     | Clarifies that the function returns `void`.                                                 |
| **Exceptions & Errors** | Potential failure modes, exception guarantees, and assertion behavior for invalid `m_id`.  |
| **Usage Examples**   | Two real‑world code snippets showing typical usage scenarios.                                |
| **Notes**            | Implementation details: move semantics, persistence flag, threading, and error handling.    |
```

---

This documentation gives you a clear, self‑contained reference for `InputTextComponent::setValue`, covering its purpose, usage, and internal considerations. Let me know if you need further details or additions!

# setValue

# `ToggleComponent::setValue`

Sets the internal state of a toggle component and (optionally) persists the change.

---

## Overview

`setValue` updates the boolean state of a `ToggleComponent`. Under the hood, it calls the internal helper `store_value(...)`, passing the component’s identifier, the new state, and a flag that controls whether the change should be saved persistently. This method is typically used to programmatically turn a feature on or off and, unless suppressed, commit the update to storage (e.g., configuration file, database, etc.).

---

## Method Signature

```cpp
void ToggleComponent::setValue(bool value);
```

---

## Parameters

| Name    | Type  | Description                                                                                 |
| ------- | ----- | ------------------------------------------------------------------------------------------- |
| `value` | bool  | The new on/off state for the toggle component. `true` means enabled/on; `false` means off. |

---

## Returns

**Type:** `void`  
**Description:**  
This method does not return a value. Any failure in saving (if enabled) will surface via exceptions or error logging in the underlying `store_value` implementation.

---

## Exceptions / Errors

`setValue` itself does not catch exceptions. Errors originate in the internal call to `store_value(m_id, value, m_noSave)`:

- **`std::runtime_error`** (or a subclass) if persisting the new value fails (e.g., disk I/O error, database write failure).
- **Other exceptions** depending on the storage subsystem’s implementation.

> **Note:** If `m_noSave` is `true`, persistence is skipped and related errors will not be thrown.

---

## Examples

### Example 1: Basic Toggle Change

```cpp
#include "ToggleComponent.h"

int main() {
    // Construct a toggle component (e.g. feature flag “dark_mode”)
    ToggleComponent darkModeToggle("dark_mode");

    // Turn Dark Mode ON and save immediately
    darkModeToggle.setValue(true);

    // …later in code, check the state to adjust UI
    if (darkModeToggle.getValue()) {
        enableDarkModeUI();
    } else {
        disableDarkModeUI();
    }

    return 0;
}
```

### Example 2: Batch Update Without Saving

```cpp
#include "ToggleComponent.h"
#include <vector>

int main() {
    // Assume a set of toggles for initialization; we don't want to write to disk yet
    std::vector<ToggleComponent> toggles = {
        ToggleComponent("feature_a", /*noSave=*/true),
        ToggleComponent("feature_b", /*noSave=*/true),
        ToggleComponent("feature_c", /*noSave=*/true)
    };

    // Temporarily disable saving and set initial states
    toggles[0].setValue(true);
    toggles[1].setValue(false);
    toggles[2].setValue(true);

    // Now commit all changes at once (toggle instances created with noSave=false)
    for (auto& toggle : toggles) {
        toggle.enableSaving();   // hypothetical method to switch noSave → false
        toggle.setValue(toggle.getValue());
    }

    return 0;
}
```

---

## Notes

- **Persistence Control (`m_noSave`)**:  
  The private member `m_noSave` determines whether `store_value` writes to persistent storage. This is useful to suppress I/O during bulk initialization or temporary UI updates.
  
- **Atomicity & Thread Safety**:  
  Thread safety and atomicity depend on the implementation of `store_value`. If concurrent calls to `setValue` occur, ensure that your storage backend handles synchronization or guard calls externally.
  
- **Error Handling**:  
  Since `setValue` propagates exceptions from `store_value`, wrap calls in `try/catch` if you need to recover from or log persistence failures gracefully.
  
- **Side Effects**:  
  Beyond setting the in-memory state, `setValue` may trigger callbacks or event notifications inside `store_value` (e.g., signaling observers of configuration changes).

---

*End of documentation for `ToggleComponent::setValue`.*/

# setValue

```markdown
# `IntToggleComponent::setValue`

---

## Overview

`setValue` updates the integer value associated with this toggle component and propagates that change to the underlying storage mechanism. Internally, it delegates to the free function `store_value`, passing along the component’s unique identifier (`m_id`), the new value, and a flag (`m_noSave`) that controls whether the change should be persisted to non‑volatile storage.

---

## Declaration

```cpp
void IntToggleComponent::setValue(int value) const;
```

---

## Parameters

| Name    | Type | Description                                                                 |
|:--------|:-----|:----------------------------------------------------------------------------|
| `value` | `int`  | The new integer value to assign to this toggle component.                   |

---

## Return Value

- **Type:** `void`  
- **Description:** This method does not return a value.

---

## Exceptions / Error Handling

Although `setValue` itself does not perform error checking, the underlying call to `store_value` **may** throw exceptions in the event of:

- **Invalid arguments** (e.g., `value` is out of the allowed range):  
  `std::invalid_argument`
- **Persistence failures** (e.g., I/O errors, database errors):  
  `std::runtime_error` or framework‑specific exceptions

> **Note:** If you must guarantee strong exception safety or catch failures, wrap calls to `setValue` in a try/catch block and handle or log exceptions accordingly.

---

## Examples

### Example 1: Persisting a Brightness Setting

```cpp
#include "IntToggleComponent.h"

// Create a toggle with ID = 42, allowing persistence (noSave = false).
IntToggleComponent brightnessToggle(42, /*noSave=*/false);

// Update the brightness level to 75.
// Internally calls store_value(42, 75, false), updating both in‑memory
// and on‑disk state.
try {
    brightnessToggle.setValue(75);
    std::cout << "Brightness set to 75 and saved successfully.\n";
} catch (const std::exception& ex) {
    std::cerr << "Failed to set brightness: " << ex.what() << "\n";
}
```

### Example 2: Temporary Debug Flag (Non‑Persisted)

```cpp
#include "IntToggleComponent.h"

// Create a debug toggle with ID = 1001, skipping persistence (noSave = true).
IntToggleComponent debugToggle(1001, /*noSave=*/true);

// Turn on debug mode (1 = enabled).
// This updates in‑memory state only; no disk writes occur.
debugToggle.setValue(1);
```

### Example 3: Range‑Checked Value (Caller‑Side Validation)

```cpp
#include <algorithm>
#include "IntToggleComponent.h"

void updateVolume(IntToggleComponent& volumeToggle, int newVolume) {
    // Ensure volume is within 0–100 before setting.
    int clamped = std::clamp(newVolume, 0, 100);
    volumeToggle.setValue(clamped);
}

// Usage
IntToggleComponent volumeToggle(7, /*noSave=*/false);
updateVolume(volumeToggle, 125);  // clamps to 100, then persists
```

---

## Notes

- **Const‑Correctness:**  
  `setValue` is marked `const` because it does not modify any member variables of `IntToggleComponent` directly. Instead, it updates external state via `store_value`.

- **Member Variables Influencing Behavior:**  
  - `m_id` (e.g., an integer or string identifier) ties this component to a storage entry or application model.  
  - `m_noSave` controls persistence:
    - `false` → the new value is written to permanent storage (e.g., file, database).
    - `true`  → update occurs in memory only, and no save operation is performed.

- **Thread Safety:**  
  - The thread‑safety guarantees depend on the implementation of `store_value`. If concurrent updates are expected, ensure that `store_value` (or its downstream storage layer) is protected by appropriate synchronization.

- **Performance Considerations:**  
  - `setValue` is generally O(1), but persistence may incur I/O latency. For bulk updates, consider batching or deferring saves if supported by your framework.

- **Error Handling Best Practices:**  
  - Always catch and handle exceptions if your application must remain resilient to storage failures.
  - Validate or clamp input values at the call site if you need stricter control over allowable ranges.

- **Related Functions:**  
  - `IntToggleComponent::getValue()` – retrieves the current in‑memory value.  
  - `store_value(id, value, noSave)` – low‑level storage API used by this method.

---

*Document generated on `2023‑08‑30`*  
```

# setValue

# `RadioButtonComponent::setValue`

---

## Overview

Sets the current selection index of a radio-button component and (optionally) persists that choice. Internally, this function forwards the component’s identifier, the desired value, and a “no‑save” flag to the shared storage mechanism.

---

## Syntax

```cpp
void RadioButtonComponent::setValue(int value) const;
```

---

## Parameters

| Name      | Type | Description                                                                                   |
|-----------|------|-----------------------------------------------------------------------------------------------|
| `value`   | int  | Zero-based index of the option to select. Must correspond to one of the radio button’s options. |

---

## Return Value

```cpp
void
```
This function does not return a value.

---

## Exceptions / Errors

- **Out-of-range `value`**  
  If `value` is outside the valid range of options for this radio-button component, the behavior depends on the underlying storage system:
  - It may assert or throw a runtime error.
  - It may clamp the value or ignore the write.
- **Storage failures**  
  If the underlying `store_value(...)` operation fails (e.g. disk full, permissions issue), an exception may be propagated or an internal error flag may be set, depending on your project’s error-handling configuration.

> **Note:** Check your project’s logging or exception policy to see how storage-layer errors are surfaced.

---

## Examples

### Example 1: Simple Selection

```cpp
#include "RadioButtonComponent.h"

// Create a radio button with three choices: ["Low", "Medium", "High"]
RadioButtonComponent qualitySelector("quality_level", /*noSave=*/false);
 
// Set the selection to "Medium" (index 1) and persist it.
qualitySelector.setValue(1);
```

### Example 2: Temporary (Non-Persistent) Selection

```cpp
#include "RadioButtonComponent.h"

// Create a radio button that will **not** be saved permanently.
RadioButtonComponent themeSelector("ui_theme", /*noSave=*/true);

// Select the third theme (index 2), but do not persist across sessions.
themeSelector.setValue(2);

// Later on, retrieving this value after restart will fall back
// to the previously saved/default value.
```

---

## Notes

- **Const correctness**  
  Although `setValue` is marked `const`, it modifies external storage rather than internal member variables.
- **`m_id`**  
  This is the unique identifier for the component; it is used as the key when reading or writing.
- **`m_noSave`**  
  When `true`, the call to `store_value` will skip permanent persistence (e.g. disk or user preferences), applying the selection only for the current runtime instance.
- **Storage backend**  
  The actual `store_value(m_id, value, m_noSave)` function may use a variety of backends (in-memory cache, file-based settings, database, etc.). Ensure your application’s initialization and teardown sequences properly load and flush these settings.
- **Error handling**  
  Review and handle any exceptions or error codes from your storage layer (`store_value`). This ensures your UI state remains consistent and debuggable.

---  
*End of `setValue` documentation.*

# setValue

# `SliderComponent::setValue`

## Overview

The `setValue` method updates the current value of a slider component and (optionally) persists that value via the internal storage mechanism. It encapsulates the underlying call to `store_value`, using the slider’s unique identifier (`m_id`) and the “no‑save” flag (`m_noSave`) to determine whether the new value should be written to persistent storage.

---

## Declaration

```cpp
void SliderComponent::setValue(float value) const;
```

---

## Parameters

| Name   | Type    | Description                                                                                       |
| ------ | ------- | ------------------------------------------------------------------------------------------------- |
| value  | `float` | The new slider position/value to assign. Typically corresponds to the slider’s logical range.    |

---

## Return Value

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If `value` is outside the valid range for the slider, behavior is **undefined**. It is the caller’s responsibility to ensure the value is within acceptable bounds before invoking `setValue`.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "SliderComponent.h"

int main()
{
    SliderComponent volumeSlider(/* id = */ 101, /* noSave = */ false);
    // Set the slider to mid-range (e.g., 0.5 for a 0.0–1.0 range)
    volumeSlider.setValue(0.5f);

    // ...later, reading back from store_value or UI rendering will reflect 0.5f
    return 0;
}
```

### Example 2: Temporarily Adjusting Without Persistence

```cpp
#include "SliderComponent.h"

void previewContrast(SliderComponent& contrastSlider, float previewLevel)
{
    // Temporarily adjust the slider for a live preview.
    // Because contrastSlider was constructed with noSave = true,
    // this change will NOT be written to permanent storage.
    contrastSlider.setValue(previewLevel);

    // Render preview...
    // When the preview is dismissed, the original stored value remains intact.
}
```

---

## Notes

- **Underlying storage call**:  
  Internally, this method invokes:
  ```cpp
  store_value(m_id, value, m_noSave);
  ```
  where `m_id` is the slider’s unique identifier and `m_noSave` indicates whether to skip persistence.

- **Range validation**:  
  `setValue` does _not_ perform any clamping or validation of `value`. If your slider is intended to operate within a specific range (e.g., 0.0–1.0 or 0–100), ensure you validate or clamp before calling `setValue`.

- **Thread safety**:  
  If multiple threads may update the same slider instance concurrently, ensure external synchronization. The method itself does not provide internal locking.

- **Const qualifier**:  
  The method is marked `const` to allow value updates without modifying the visible state of the `SliderComponent` object (all changes are pushed through `store_value`).  

---

*End of `SliderComponent::setValue` documentation*

# setValueIfEmpty

# `ComboComponent::setValueIfEmpty`

---

## Overview

`ComboComponent::setValueIfEmpty` is a convenience method used to initialize the stored configuration value for a combo‐box (or similar UI component) **only if** no value has been set previously. Internally, it queries the configuration store for the component’s unique identifier (`m_id`). If the configuration key does **not** exist, it writes the provided default value. This ensures that existing user settings are not overwritten while still establishing a sensible initial value for new users or newly added components.

---

## Declaration

```cpp
void ComboComponent::setValueIfEmpty(int value) const;
```

---

## Parameters

| Name    | Type | Description                                                                                  |
|:--------|:-----|:---------------------------------------------------------------------------------------------|
| `value` | int  | The integer default value to store for this combo component if no prior setting exists.     |

---

## Returns

| Return Type | Description                                            |
|:------------|:-------------------------------------------------------|
| `void`      | This method does not return a value.                   |

---

## Exceptions / Error Handling

- **This method itself does not explicitly throw exceptions.**  
- Underlying calls to the configuration subsystem (`config::has(...)` or `store_value(...)`) **may** throw, depending on the implementation of your configuration library (for example, I/O errors, permission errors, or assertion failures on invalid keys). You should refer to your config subsystem’s documentation for details on its exception guarantees.

---

## Examples

### Example 1: Basic Initialization

In this example, we have a combo‐box for selecting the default zoom level of an application. We want to initialize it to `100` (percent) only if the user has never set a custom zoom level before.

```cpp
#include "ComboComponent.h"
#include "config.h"

// Somewhere in your UI initialization code:
ComboComponent zoomCombo(/* id = */ "ui.zoomLevel", /* noSave = */ false);

// Only set to 100 if the user hasn’t chosen anything yet:
zoomCombo.setValueIfEmpty(100);
```

### Example 2: Conditional Default with No Immediate Persistence

Here, we create a combo‐box for choosing an audio buffer size. We do not want to persist the default immediately (perhaps we’ll save all settings in bulk later). We use `m_noSave = true` internally to defer saving until the user applies all settings.

```cpp
#include "ComboComponent.h"
#include "config.h"

// Create a combo with "noSave" flagged so it doesn't write until an apply button is pressed
ComboComponent audioBufferCombo(/* id = */ "audio.bufferSize", /* noSave = */ true);

// Possible buffer sizes in samples: 256, 512, 1024, ...
// If the config key is not set yet, default to 512 samples.
audioBufferCombo.setValueIfEmpty(512);

// ... later, when the user clicks "Apply Settings" ...
config::flush(); // Or whatever your framework uses to persist all deferred changes
```

---

## Notes

1. **Idempotent Behavior**  
   Calling `setValueIfEmpty` multiple times with the same or different `value` arguments has no effect after the initial write. Once the key exists in the configuration store, further calls will be ignored.

2. **Immutable Method**  
   Although the method is marked `const`, it may still modify external state (the configuration store). It does **not** modify the in‐memory members of `ComboComponent` (such as `m_id` or `m_noSave`), preserving `const` correctness with respect to the component’s own state.

3. **Interaction with `m_noSave`**  
   The member variable `m_noSave` controls whether `store_value` immediately persists to disk (or other backing store) or defers persistence. Check your configuration subsystem’s implementation for how `m_noSave` is honored.

4. **Thread Safety**  
   This method’s thread safety depends entirely on the underlying configuration subsystem (`config::has` / `store_value`). If you access or modify configuration from multiple threads, ensure you use appropriate synchronization or rely on a thread‐safe config library.

5. **Failure Modes**  
   - If `m_id` is invalid or empty, your config library may log an error, assert, or throw an exception.  
   - If the backing store is read‑only (e.g., file permission issues), calling this method may fail at runtime.

---

*Documentation generated on:* 2023‑11‑23  
*Component:* `ComboComponent`  
*Author:* Expert Software Engineer Documentation Bot  

# store_value

# `store_value`

```cpp
template <typename T>
void store_value(std::string_view key, T value, bool useTemp);
```

---

## Overview

`store_value` is a small utility function template that writes a configuration entry under a given key. Depending on the `useTemp` flag, it dispatches the write operation to either the permanent configuration store (`config::set`) or a temporary overlay store (`config::setTemp`). This allows you to easily switch between durable and session‐only settings without duplicating boilerplate.

---

## Template Parameters

| Name | Description                                 |
|:----:|---------------------------------------------|
| `T`  | The type of the value to be stored.         |

---

## Parameters

| Name      | Type                 | Description                                                                 |
|:---------:|----------------------|-----------------------------------------------------------------------------|
| `key`     | `std::string_view`   | The unique identifier for the configuration entry.                          |
| `value`   | `T`                  | The value to be stored; this will be **moved** into the underlying system.  |
| `useTemp` | `bool`               | When `true`, write to the temporary (session‐only) store; otherwise, write permanently. |

---

## Return Value

- **`void`** — There is no return value. All results and/or errors are handled via the underlying configuration API.

---

## Exceptions

This function does **not** catch exceptions. Any errors raised by the underlying `config::set` or `config::setTemp` calls will propagate to the caller. Typical exceptions may include:

| Exception Type        | Condition                                                            |
|:---------------------:|----------------------------------------------------------------------|
| `config::ConfigError` | Failure in the configuration backend (I/O error, invalid key, etc.). |
| `std::bad_alloc`      | Memory allocation failure during the store operation.                |
| `std::exception`      | Other exceptions from the `config` subsystem.                        |

> **Note:** The exact exception types depend on your `config` library implementation.

---

## Examples

### 1. Storing a Permanent Integer Setting

```cpp
#include <string_view>
// #include "config.hpp"    // your config library header

int main() {
    std::string_view key = "app.max_connections";
    int maxConns = 200;

    // Store max connections permanently (survives restarts)
    store_value<int>(key, maxConns, /*useTemp=*/false);

    return 0;
}
```

### 2. Applying a Temporary Theme Override

```cpp
#include <string>
#include <string_view>
// #include "config.hpp"

void applySessionTheme() {
    std::string_view key   = "ui.theme";
    std::string themeValue = "dark_mode";

    // Store theme only for this session (won't persist after exit)
    store_value<std::string>(key, std::move(themeValue), /*useTemp=*/true);

    // themeValue is now in a valid but unspecified state (moved-from)
}
```

### 3. Storing a Custom Struct

```cpp
#include <string>
#include <string_view>
// #include "config.hpp"

struct UserPrefs {
    bool notificationsEnabled;
    std::string defaultLocale;
};

void saveUserPrefs(const UserPrefs& prefs) {
    // Copy into a temporary object for move-semantics
    UserPrefs tmp = prefs;
    store_value<UserPrefs>("user.prefs", std::move(tmp), false);
}
```

---

## Notes

- **Move Semantics**: The `value` parameter is taken by value and then moved into the config store. After the call, the original `value` may be left in a valid but unspecified state.  
- **Key Validation**: This function does _not_ validate the `key` (e.g., non-emptiness or format). Such checks, if needed, should be performed before calling `store_value`.
- **Thread Safety**: Concurrency guarantees depend entirely on the underlying `config` implementation. If you write from multiple threads, ensure your config backend is thread-safe or protect calls appropriately.
- **Include Requirements**:
  ```cpp
  #include <string_view>   // for std::string_view
  #include <utility>       // for std::move
  // #include "config.hpp"  // for config::set, config::setTemp
  ```
- **C++ Standard**: Requires C++17 or newer for `std::string_view`.

---

*End of `store_value` documentation.*

# store_value_ref

# `store_value_ref`

A lightweight, type-safe helper that delegates value storage to either permanent or temporary configuration backends based on a boolean flag. Internally, it calls `config::set<T>` for persistent entries or `config::setTemp<T>` for ephemeral (in‑memory) entries.

---

## Synopsis

```cpp
#include <string_view>
// #include "config.hpp"    // Assumed header defining config::set and config::setTemp

template <typename T>
void store_value_ref(std::string_view key, T const& value, bool useTemp);
```

---

## Overview

The `store_value_ref` template function centralizes the logic for storing configuration values. It accepts a key, a reference to a value of any copyable type, and a boolean flag indicating whether the value should be written to a temporary (in‑memory) store or a permanent configuration store (e.g., disk, database, etc.). By unifying the call site, this helper reduces code duplication and improves maintainability when choosing between ephemeral and persistent storage.

---

## Template Parameters

| Name | Description |
|------|-------------|
| `T`  | The type of the value to store. Must be copyable and supported by the underlying `config::set` / `config::setTemp` machinery. |

---

## Parameters

| Parameter | Type                   | Description                                                                                                                                         |
|-----------|------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `key`     | `std::string_view`     | A unique identifier (key) under which the value will be stored. Typically corresponds to a configuration parameter name.                            |
| `value`   | `T const&`             | A constant reference to the value to store. Supports any type `T` for which `config::set<T>` and `config::setTemp<T>` have been specialized/overloaded. |
| `useTemp` | `bool`                 | If `true`, stores the value in the temporary (in-memory) configuration archive via `config::setTemp<T>`.<br>If `false`, writes it to the permanent store via `config::set<T>`. |

---

## Return Value

```cpp
void
```

This function does not return a value. On success, the value will be stored in the chosen backend.

---

## Exceptions

The function itself does not catch exceptions. However, the underlying calls may throw:

| Exception Type        | Condition                                                                                              |
|-----------------------|--------------------------------------------------------------------------------------------------------|
| `config::ConfigError` | If the configuration key is invalid or the back-end fails to write (e.g., serialization errors).       |
| `std::runtime_error`  | On unexpected I/O failures, permission issues, or other system-level errors propagated from config API. |

> **Note:** Adjust exception types according to your actual `config` namespace implementation.

---

## Usage Examples

### Example 1: Storing a Primitive Type Persistently

```cpp
#include <string_view>
#include "config.hpp"   // Defines config::set / config::setTemp

int main() {
    int maxUsers = 150;
    // Store 'maxUsers' permanently under the key "server.max_connections"
    store_value_ref<int>("server.max_connections", maxUsers, /*useTemp=*/false);

    return 0;
}
```

### Example 2: Storing a String Temporarily

```cpp
#include <string>
#include <string_view>
#include "config.hpp"

int main() {
    std::string currentSessionToken = "abc123XYZ";
    // Keep the session token in-memory only; it will be discarded on shutdown
    store_value_ref<std::string>("auth.session_token", currentSessionToken, /*useTemp=*/true);

    return 0;
}
```

### Example 3: Storing a Complex Type (e.g., `std::vector<std::string>`)

```cpp
#include <vector>
#include <string>
#include <string_view>
#include "config.hpp"

int main() {
    std::vector<std::string> plugins = { "logger", "network", "ui" };
    // Persist the list of enabled plugins
    store_value_ref<std::vector<std::string>>("app.enabled_plugins", plugins, /*useTemp=*/false);

    return 0;
}
```

---

## Notes & Implementation Details

- **Config Backend**  
  The function is a thin wrapper around two backends:
  - `config::set<T>(key, value)` for permanent storage.
  - `config::setTemp<T>(key, value)` for ephemeral (in-memory) storage.

- **Thread Safety**  
  Thread safety depends on the implementation of the underlying `config` namespace. If you require concurrent writes, ensure that `config::set`/`config::setTemp` are synchronized appropriately.

- **Type Support**  
  Only types `T` that have been registered or specialized with `config::set<T>` / `config::setTemp<T>` are valid. For custom types, you may need to implement serialization/deserialization hooks.

- **Key Uniqueness**  
  Keys must be unique within each storage domain. Storing with the same key twice will typically overwrite the previous value.

- **Error Handling**  
  Consider wrapping calls in `try`/`catch` blocks if you need to recover or provide user feedback on configuration failures.

---

_By consolidating persistent vs. temporary storage logic into a single templated helper, `store_value_ref` encourages consistent configuration management across your codebase._

# toggleCallback

# `toggleCallback`

## Overview

The `toggleCallback` method registers a callback function to be invoked whenever the float-toggle component is triggered (toggled). It stores the provided callable object internally and returns the component instance to support fluent (chainable) interface patterns.

---

## Signature

```cpp
FloatToggleComponent* FloatToggleComponent::toggleCallback(Function<void()>&& func);
```

---

## Parameters

| Name | Type                     | Description                                                                 |
| ---- | ------------------------ | --------------------------------------------------------------------------- |
| `func` | `Function<void()>&&`    | A callable object (e.g., lambda, function pointer, `std::function<void()>`) that will be invoked on toggle. This parameter is taken by rvalue reference and moved into the component’s internal storage. |

---

## Returns

| Type                     | Description                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| `FloatToggleComponent*`  | Pointer to the same `FloatToggleComponent` instance, allowing further property setters or methods to be chained. |

---

## Exceptions / Errors

- This method does **not** throw any exceptions under normal operation.
- If `Function<void()>` is nothrow-move-constructible, the overall `toggleCallback` call remains noexcept.  
- Passing an empty or null function object effectively clears any previously set callback (i.e., no action will occur on toggle).

---

## Examples

### 1. Basic Lambda Callback

```cpp
auto* toggle = new FloatToggleComponent();
// Register a simple lambda that prints a message when toggled
toggle->toggleCallback([](){
    std::cout << "FloatToggleComponent was toggled!" << std::endl;
});
```

### 2. Chained Configuration with Member Function

```cpp
class MyController {
public:
    void onThresholdCrossed() {
        // custom logic when toggle fires
    }
};

MyController controller;
auto* toggle = new FloatToggleComponent();

// Chain toggleCallback with additional configuration methods
toggle
    ->setLabel("Enable Feature")
    ->setInitialValue(0.0f)
    ->setRange(0.0f, 1.0f)
    ->toggleCallback([&controller]() {
        controller.onThresholdCrossed();
    });
```

### 3. Clearing the Callback

```cpp
// Pass an empty Function to remove any existing toggle callback
toggle->toggleCallback(Function<void()>{});
```

---

## Notes

- **Move Semantics**: Since `func` is accepted by rvalue reference (`&&`) and moved into `m_toggleCallback`, the original `Function<void()>` passed in will be in a valid-but-unspecified state afterward.  
- **Thread Safety**: This method itself is not thread-safe. If the component is accessed from multiple threads, external synchronization is required.  
- **Callback Invocation**: It is assumed that somewhere in the component’s implementation, `m_toggleCallback()` is invoked when the toggle event occurs (e.g., user interaction or programmatic flip).  
- **Fluency**: Returning `this` allows multiple setters or callbacks to be chained in a single expression, improving readability and reducing boilerplate.  
- **Clearing Side Effects**: Assigning an empty or default-constructed `Function<void()>` clears any previous callback. Subsequent toggles will have no effect until a new callback is registered.

# toggleCallback

# `IntToggleComponent::toggleCallback`

---

## Overview

`toggleCallback` is a fluent setter method for assigning a user‑defined callback to be invoked whenever the `IntToggleComponent` changes (toggles) its state. Internally, it moves the provided callable into the component’s member storage (`m_toggleCallback`) to avoid unnecessary copies. This enables clients of `IntToggleComponent` to react to toggle events in a clean, concise manner (e.g., updating UI, triggering business logic, logging, etc.).

---

## Signature

```cpp
IntToggleComponent* toggleCallback(Function<void()>&& func);
```

---

## Parameters

| Name | Type                     | Description                                                                                  |
| ---- | ------------------------ | -------------------------------------------------------------------------------------------- |
| `func` | `Function<void()>&&`    | A callable (e.g., lambda, `std::function`, function pointer, or `std::bind` result) with no parameters and no return value. This callback will be invoked each time the component toggles its state. The callable is moved into the component’s internal storage. |

---

## Returns

| Type                       | Description                                                                                     |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| `IntToggleComponent*`      | Pointer to the same component instance (`this`). Enables method chaining (fluent interface).   |

---

## Exceptions

- **Strong exception safety**: If `Function<void()>`’s move-assignment throws (e.g., due to memory allocation failure in a custom wrapper), the component’s previous callback remains intact.
- No other exceptions are thrown by this method itself.
- **Note**: Invoking the callback later (when the toggle event actually fires) may throw if the callback body itself throws.

---

## Usage Examples

### Example 1: Basic Lambda Callback

```cpp
#include <iostream>

// Assume Function<void()> aliases std::function<void()> or a similar wrapper.
auto* toggle = new IntToggleComponent();

// Set up a simple callback that prints to stdout when toggled.
toggle->toggleCallback([]() {
    std::cout << "[ToggleEvent] Component was toggled!" << std::endl;
});

// ... elsewhere in your code, whenever the component toggles:
// if (toggle->isToggled()) { /* internally calls your callback */ }
```

### Example 2: Capturing Member Function

```cpp
class MyWindow {
public:
    MyWindow() {
        // Chain multiple setter calls for a fluent UI configuration.
        toggleComp
            .setLabel("Enable Feature")
            .setInitialValue(0)
            .toggleCallback([this]() {
                this->onFeatureToggle();
            });
    }

    void onFeatureToggle() {
        if (toggleComp.getValue() != 0) {
            enableFeature();
        } else {
            disableFeature();
        }
    }

private:
    IntToggleComponent toggleComp;
    void enableFeature()  { /* ... */ }
    void disableFeature() { /* ... */ }
};
```

### Example 3: Using `std::bind`

```cpp
#include <functional>

void globalToggleHandler() {
    // global handling logic
}

IntToggleComponent component;
component.toggleCallback(std::bind(&globalToggleHandler));
// Later, when the component toggles, globalToggleHandler() is invoked.
```

---

## Notes & Considerations

- **Move Semantics**:  
  The method takes an rvalue reference (`Function<void()>&&`) and uses `std::move` to store the callback, preventing an extra copy of the callable object.
  
- **Fluent Interface**:  
  Returning `this` allows you to chain setter calls in a single statement:
  ```cpp
  component
      .setLabel("Option")
      .toggleCallback(myLambda)
      .setTooltip("Click to enable/disable");
  ```

- **Callback Invocation**:  
  This method only sets the callback; the actual invocation should occur in your component’s toggle-handling logic, for example:
  ```cpp
  void IntToggleComponent::onUserToggle() {
      m_state = !m_state;
      if (m_toggleCallback) {
          m_toggleCallback();
      }
  }
  ```

- **Thread Safety**:  
  If you plan to toggle from multiple threads, synchronize access to `toggleCallback(...)` and the toggle invocation logic as needed.

- **Lifetime**:  
  Because the callback is moved into the component, ensure any captured variables (in lambdas) outlive the component itself to avoid dangling references.

---

*End of documentation for `IntToggleComponent::toggleCallback`.*

# triggerCallback

```markdown
# `ButtonComponent::triggerCallback`

---

## Overview
The `triggerCallback` method is a member of the `ButtonComponent` class. It is responsible for invoking a previously registered callback function (if one exists). This method is typically called when the button is “activated” (e.g., clicked, pressed, or otherwise triggered) in order to notify client code that the button event occurred.

---

## Declaration
```cpp
class ButtonComponent {
public:
    /// Invoke the button’s callback if set.
    void triggerCallback();
    
    // ... other members like setCallback, etc.
    
private:
    std::function<void()> m_callback;
};
```

---

## Parameters
This method does not take any parameters.

| Name | Type | Description |
| :-: | :-: | :-- |
| *None* | — | No arguments are required. |

---

## Returns
| Return Type | Description |
| :---------: | :---------- |
| `void`      | This method does not return a value. |

---

## Exceptions / Errors
- If no callback has been registered (`m_callback` is empty/null), this method simply does nothing.
- If the registered callback itself throws an exception, `triggerCallback` will not catch it; the exception will propagate to the caller.

---

## Usage Examples

### Example 1: Basic Button Callback
```cpp
#include <iostream>
#include "ButtonComponent.hpp"

int main() {
    ButtonComponent button;

    // Register a simple callback
    button.setCallback([]() {
        std::cout << "Button was pressed!\n";
    });

    // Simulate the button press
    button.triggerCallback();  // Output: Button was pressed!
    return 0;
}
```

### Example 2: Capturing External State
```cpp
#include <iostream>
#include "ButtonComponent.hpp"

int main() {
    int clickCount = 0;
    ButtonComponent button;

    // Register a callback that captures and updates clickCount
    button.setCallback([&clickCount]() {
        ++clickCount;
        std::cout << "Button clicked " << clickCount << " time(s).\n";
    });

    // Simulate multiple presses
    button.triggerCallback(); // Output: Button clicked 1 time(s).
    button.triggerCallback(); // Output: Button clicked 2 time(s).
    return 0;
}
```

---

## Notes
- **No-Op on Empty Callback**: If `m_callback` is not set (i.e., it holds an empty `std::function`), calling `triggerCallback()` will have no effect.
- **Exception Propagation**: Any exception thrown by the user-provided callback is _not_ caught internally; clients should handle exceptions if needed.
- **Thread Safety**: The default implementation is _not_ thread-safe. If you plan to call `triggerCallback()` from multiple threads, ensure proper synchronization around setting and invoking the callback.
- **Setting Callbacks**: Make sure to call `button.setCallback(...)` or an equivalent setter before using `triggerCallback()`, otherwise the callback will not fire.

---

*End of documentation for `ButtonComponent::triggerCallback`.*
```

# triggerCallback

# `triggerCallback`

```cpp
void ColorComponent::triggerCallback(const Color& value);
```

---

## Overview

`triggerCallback` is a helper method of the `ColorComponent` class that invokes a previously registered callback (if any) with a new color value. It is typically used to notify interested parties whenever the internal color state changes. If no callback has been registered, calling this method is a no-op.

---

## Parameters

| Name    | Type             | Description                                                            |
|---------|------------------|------------------------------------------------------------------------|
| `value` | `const Color&`   | The new color value to pass to the registered callback function.       |

---

## Returns

This function does not return a value.

```cpp
void
```

---

## Exceptions

This method itself does not throw. However, any exception thrown **inside** the user-provided callback will propagate through `triggerCallback`. It is the responsibility of the callback implementer (or caller) to handle exceptions appropriately (e.g., by wrapping callback logic in `try/catch`).

---

## Examples

Below are two practical usage scenarios demonstrating how to register a callback on a `ColorComponent` instance and how `triggerCallback` dispatches color-change notifications.

---

### Example 1: Logging Color Changes

```cpp
#include <iostream>
#include "ColorComponent.h"

// Simple Color struct for demonstration purposes.
struct Color { float r, g, b, a; };

int main() {
    ColorComponent colorComp;

    // Register a callback that logs every color change.
    colorComp.setCallback([](Color const& c) {
        std::cout << "Color changed to ("
                  << c.r << ", "
                  << c.g << ", "
                  << c.b << ", "
                  << c.a << ")\n";
    });

    // Trigger the callback with a new color (bright red).
    colorComp.triggerCallback({1.0f, 0.0f, 0.0f, 1.0f});

    return 0;
}
```

---

### Example 2: Updating a GUI Element

```cpp
#include "ColorComponent.h"
#include "UIRenderer.h"  // Hypothetical UI rendering subsystem

// Simple Color struct for demonstration purposes.
struct Color { float r, g, b, a; };

int main() {
    ColorComponent backgroundColor;
    UIRenderer    uiRenderer;

    // Register a callback to update the UI's background color.
    backgroundColor.setCallback([&uiRenderer](Color const& c) {
        uiRenderer.setBackgroundColor(c);
    });

    // Trigger the callback to apply a dark gray theme.
    backgroundColor.triggerCallback({0.2f, 0.2f, 0.2f, 1.0f});

    return 0;
}
```

---

## Notes

- **Safety Check**  
  The callback is only invoked if it has been set (i.e., `m_callback` evaluates to true). If no callback is registered, `triggerCallback` does nothing.

- **Thread Safety**  
  `triggerCallback` is **not** thread-safe by itself. If you need to register or invoke callbacks from multiple threads, protect calls to `setCallback` and `triggerCallback` with your own synchronization primitives (e.g., `std::mutex`).

- **Exception Propagation**  
  Any exception thrown inside the callback will bypass `triggerCallback`’s scope and propagate to the caller. Wrap your callback logic in a `try/catch` block if you wish to handle errors locally.

- **Performance Considerations**  
  - Empty-check overhead is negligible if no callback is set.  
  - If `m_callback` is an `std::function`, dynamic allocation may occur on assignment. For highly performance-critical scenarios, consider using function pointers or template-based callbacks to avoid heap allocations.

- **Design Implication**  
  Storing callbacks with an `std::function<void(const Color&)>` (or equivalent) grants flexibility in binding lambdas, member functions, or free functions. It also simplifies the API at the cost of minimal overhead. Choose the mechanism that best fits your performance and design requirements.

# triggerCallback

# `triggerCallback`

## Overview
The `triggerCallback` method is an internal helper of the `ComboComponent` class. When invoked, it checks whether a user‑provided callback (stored in `m_callback`) has been set and, if so, calls it with the supplied integer argument. This mechanism is typically used to notify client code that the combo component’s selection or value has changed.

---

## Declaration

```cpp
void ComboComponent::triggerCallback(int value);
```

---

## Parameters

| Name   | Type | Description                                                           |
| :----- | :--- | :-------------------------------------------------------------------- |
| `value`| `int`| The new integer value or index to pass into the user‑provided callback. |

---

## Return Value

**Type:** `void`  
This function does not return a value.

---

## Exceptions / Errors

- This method does **not** throw any exceptions itself.
- If the stored `m_callback` callable throws an exception when invoked, that exception will propagate out of `triggerCallback`. Client code should handle such exceptions if needed.

---

## Examples

### Example 1: Binding a Free Function

```cpp
#include <iostream>
#include "ComboComponent.h"

// A free function that matches the callback signature.
void onComboValueChanged(int newValue) {
    std::cout << "Combo value changed to: " << newValue << std::endl;
}

int main() {
    ComboComponent combo;
    combo.setCallback(onComboValueChanged);

    // Simulate a user selecting the 3rd item (index 2).
    combo.triggerCallback(2);

    return 0;
}
```

**Output:**
```
Combo value changed to: 2
```

---

### Example 2: Using a Lambda to Capture Context

```cpp
#include <iostream>
#include <string>
#include "ComboComponent.h"

int main() {
    std::string label = "Current selection";

    ComboComponent combo;
    combo.setCallback([&label](int newValue) {
        // We can reference local variables captured by lambda.
        std::cout << label << " is now " << newValue << std::endl;
    });

    // Trigger the callback with multiple values.
    combo.triggerCallback(0);
    combo.triggerCallback(5);

    return 0;
}
```

**Output:**
```
Current selection is now 0
Current selection is now 5
```

---

## Notes

- **Null‑check**: The method first checks whether `m_callback` is set (i.e., not null or empty) before invoking it, preventing a crash if no callback was registered.
- **Threading**: If `ComboComponent` is used in a multithreaded environment, ensure that setting and triggering the callback are properly synchronized to avoid data races on `m_callback`.
- **Ownership**: `ComboComponent` does not assume ownership of objects captured by the callback (e.g., pointers or references). Ensure that any captured data remain valid for the lifetime of the callback.
- **Performance**: Calling this method is a simple function-pointer or `std::function` invocation. Overhead is minimal, but if you trigger callbacks at extremely high frequency, measure and optimize as needed.

---

*End of documentation for `ComboComponent::triggerCallback(int)`*

# triggerCallback

# `FilesystemComboComponent::triggerCallback`

---

## Overview

`triggerCallback` is a public member function of `FilesystemComboComponent` that invokes a user‑provided callback (if one has been set) with an integer argument. It is typically used to notify client code about a change in selection or some other event, passing along an index, ID, or status code.

---

## Declaration

```cpp
void FilesystemComboComponent::triggerCallback(int value);
```

---

## Parameters

| Name   | Type | Description                                                                                   |
| ------ | ---- | --------------------------------------------------------------------------------------------- |
| value  | int  | The integer value to pass into the callback. This commonly represents an index, identifier, or status code. |

---

## Returns

**void**

This function does not return a value.

---

## Exceptions / Errors

- **No callback set**  
  If no callback has been registered (`m_callback` is empty), this method does nothing.
- **Callback throws**  
  If the user‑supplied callback itself throws an exception, that exception propagates out of `triggerCallback`. Consider wrapping your callback logic in a try/catch block if you need to guard against exceptions.

---

## Examples

### Example 1: Basic usage with a lambda

```cpp
#include <iostream>
#include "FilesystemComboComponent.h"

int main()
{
    FilesystemComboComponent combo;

    // Register a lambda that prints the selected index
    combo.setCallback([](int idx) {
        std::cout << "Selection changed to index: " << idx << std::endl;
    });

    // Simulate a selection change
    combo.triggerCallback(3);
    // Output: Selection changed to index: 3

    return 0;
}
```

### Example 2: Binding a member function

```cpp
#include <functional>
#include "FilesystemComboComponent.h"

class MyApp {
public:
    void onComboValueChanged(int value) {
        // Handle the new selection index
        processSelection(value);
    }

private:
    void processSelection(int index) {
        // Application‑specific logic here
        // ...
    }
};

int main()
{
    MyApp app;
    FilesystemComboComponent combo;

    // Bind MyApp::onComboValueChanged to the component’s callback
    combo.setCallback(std::bind(&MyApp::onComboValueChanged, &app, std::placeholders::_1));

    // Trigger the callback with a sample index
    combo.triggerCallback(2);
    // This invokes app.onComboValueChanged(2)

    return 0;
}
```

---

## Notes

- **Callback Type**  
  Internally, `m_callback` is usually defined as a `std::function<void(int)>` (or equivalent). You must call `setCallback(...)` or another setter before invoking `triggerCallback`.
- **Threading**  
  `triggerCallback` calls the callback synchronously on the calling thread. If you require asynchronous behavior, you must dispatch to another thread or post an event within the callback body.
- **Safety**  
  - Always ensure the lifetime of captured objects outlives the component if you use lambdas or `std::bind`.  
  - To prevent unhandled exceptions from escaping, wrap the callback’s implementation in `try/catch`, or use exception‑safe constructs.

---

**See Also:**  
- `FilesystemComboComponent::setCallback`  
- `std::function` (for callback signature)  
- `std::bind`, `std::placeholders` (for member-function binding)

# triggerCallback

# `triggerCallback`

Invokes the user‑provided float callback if one has been registered. This method is typically used internally by `FloatToggleComponent` to notify clients whenever the toggle’s underlying float value changes.

---

## Overview

The `triggerCallback` function checks whether a float callback (`m_valueCallback`) has been set on the `FloatToggleComponent`. If a callback is registered, it calls the callback, passing along the new float value. If no callback is registered, the function does nothing.

---

## Signature

```cpp
void FloatToggleComponent::triggerCallback(float value);
```

---

## Parameters

| Name   | Type   | Description                                                  |
| ------ | ------ | ------------------------------------------------------------ |
| `value` | `float` | The new float value to dispatch to the registered callback. |

---

## Returns

| Type   | Description |
| ------ | ----------- |
| `void` | This function does not return a value. |

---

## Exceptions / Error Handling

- This method does **not** throw exceptions.
- If `m_valueCallback` is empty (`nullptr` or equivalent), the method simply returns without invoking a callback.
- It is the caller’s responsibility to ensure that the callback (if set) is safe to invoke (e.g., it does not lead to re-entrant calls that might invalidate the component’s state).

---

## Examples

### Example 1: Basic Usage with Lambda Callback

```cpp
#include "FloatToggleComponent.hpp"
#include <iostream>

int main() {
    FloatToggleComponent toggle;

    // Register a simple lambda to print the value
    toggle.setValueCallback([](float newValue) {
        std::cout << "Toggle value changed to: " << newValue << std::endl;
    });

    // Somewhere in code, the value changes and triggerCallback is called:
    toggle.triggerCallback(0.75f);
    // Output: Toggle value changed to: 0.75

    return 0;
}
```

### Example 2: Member Function Callback

```cpp
#include "FloatToggleComponent.hpp"
#include <iostream>

class AudioVolumeController {
public:
    void onVolumeChanged(float vol) {
        std::cout << "[AudioVolumeController] Volume set to " << vol * 100.0f << "%" << std::endl;
    }
};

int main() {
    FloatToggleComponent toggle;
    AudioVolumeController controller;

    // Bind the member function as a callback
    toggle.setValueCallback(
        std::bind(&AudioVolumeController::onVolumeChanged, &controller, std::placeholders::_1)
    );

    // Trigger the callback with a new value
    toggle.triggerCallback(0.5f);
    // Output: [AudioVolumeController] Volume set to 50%

    return 0;
}
```

---

## Notes

- **Callback Registration**  
  This function relies on a previously registered callback (e.g., via a hypothetical `setValueCallback` method). If no callback has been registered, `triggerCallback` will have no effect.
- **Thread Safety**  
  `triggerCallback` itself does not perform any synchronization. If your application is multi‑threaded and the callback or `m_valueCallback` registration can be modified concurrently, you must provide your own locking or use synchronized data structures.
- **Re‑entrancy**  
  When the callback is invoked, it may in turn call back into `FloatToggleComponent`. Ensure that such re‑entrant calls do not lead to invalid state or infinite loops.
- **Performance Consideration**  
  Checking the callback’s existence (`if (m_valueCallback)`) and invoking it is very lightweight. However, the actual work done in the user’s callback may be costly—design accordingly.

---

*Document generated for `FloatToggleComponent::triggerCallback`*

# triggerCallback

```markdown
# `FloatToggleComponent::triggerCallback`

---

## Overview
The `triggerCallback` method invokes a previously registered “toggle” callback if one has been set. It is typically used to notify clients or other components that the toggle state has changed (e.g., from “off” to “on” or vice versa).

---

## Syntax
```cpp
void FloatToggleComponent::triggerCallback();
```

---

## Parameters
This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns
| Return Type | Description                       |
|:-----------:|:---------------------------------|
| `void`      | Does not return a value.         |

---

## Exceptions / Error Handling
- This method itself does **not** throw any exceptions.
- If the stored callback (`m_toggleCallback`) throws, that exception will propagate to the caller of `triggerCallback()`.
- If no callback has been registered (`m_toggleCallback` is empty), the method simply does nothing.

---

## Examples

### Example 1: Registering a Lambda
```cpp
#include <iostream>
#include "FloatToggleComponent.h"

int main() {
    FloatToggleComponent component;

    // Register a lambda that prints a message
    component.setToggleCallback([]() {
        std::cout << "Toggle action triggered!" << std::endl;
    });

    // ... later in code ...
    component.triggerCallback();  // Outputs: Toggle action triggered!

    return 0;
}
```

### Example 2: Binding a Member Function
```cpp
#include <iostream>
#include <functional>
#include "FloatToggleComponent.h"

class Controller {
public:
    void onToggle() {
        isActive = !isActive;
        std::cout << "Controller isActive = " << std::boolalpha << isActive << std::endl;
    }

private:
    bool isActive = false;
};

int main() {
    Controller controller;
    FloatToggleComponent component;

    // Bind the member function to the component
    component.setToggleCallback(std::bind(&Controller::onToggle, &controller));

    // Trigger a few toggles
    component.triggerCallback();  // Controller isActive = true
    component.triggerCallback();  // Controller isActive = false

    return 0;
}
```

---

## Notes
- **Callback Storage**: Internally, `FloatToggleComponent` holds a `std::function<void()>` (typically named `m_toggleCallback`).  
- **No-Op Guard**: The method checks `if (m_toggleCallback)` before invoking, guarding against null/empty callbacks.  
- **Exception Safety**: Any exception thrown by the callback propagates up; consider wrapping your callback logic in `try/catch` if you need to contain errors.  
- **Threading Considerations**: If you invoke `setToggleCallback` or `triggerCallback` from multiple threads, ensure you have appropriate synchronization around the component.  
- **Usage Pattern**: Always register (`setToggleCallback`) your callback before triggering (`triggerCallback`), otherwise the call will be skipped silently.
```


# triggerCallback

```markdown
# `InputFloatComponent::triggerCallback`

---

## Overview

The `triggerCallback` method invokes an internally stored callback function (if one has been set) and passes it a floating‑point value. This is typically used to propagate or notify listeners about changes in a floating‑point input (e.g., slider position, numeric input field, sensor reading, etc.). If no callback is registered, the call is safely ignored.

---

## Signature

```cpp
void InputFloatComponent::triggerCallback(float value);
```

---

## Parameters

| Name    | Type   | Description                                                                                   |
|:--------|:-------|:----------------------------------------------------------------------------------------------|
| `value` | `float`| The new floating‑point value to pass into the callback. Represents the updated input state.   |

---

## Returns

| Type   | Description                          |
|:-------|:-------------------------------------|
| `void` | This function does not return a value. |

---

## Exceptions / Errors

- **No exceptions thrown by `triggerCallback` itself.**  
- **Exceptions thrown by the user-supplied callback** (`m_callback`) will propagate out of `triggerCallback` unless caught by the caller or inside the callback:
  ```cpp
  // If m_callback throws, it propagates here
  component.triggerCallback(3.14f);
  ```

---

## Examples

### Example 1: Simple Lambda Callback

```cpp
#include <iostream>
#include <functional>

// Assume InputFloatComponent is declared elsewhere
InputFloatComponent component;

// Register a lambda that prints the new value
component.setCallback([](float v) {
    std::cout << "New input value: " << v << std::endl;
});

// Somewhere in your update loop or event handler
component.triggerCallback(1.23f);
// Output: New input value: 1.23
```

### Example 2: Member Function as Callback

```cpp
#include <iostream>
#include <functional>

class MyController {
public:
    void onSliderMoved(float position) {
        std::cout << "[Controller] Slider moved to " << position << std::endl;
    }
};

MyController controller;
InputFloatComponent component;

// Bind member function (using std::bind or a lambda capture)
component.setCallback(
    std::bind(&MyController::onSliderMoved, &controller, std::placeholders::_1)
);

// Simulate slider movement
component.triggerCallback(0.75f);
// Output: [Controller] Slider moved to 0.75
```

---

## Notes

- **Callback Storage**  
  Internally, `m_callback` is typically a `std::function<void(float)>`. Calling `triggerCallback` only incurs the small overhead of invoking that `std::function` if it is non-null.

- **Null-Check**  
  The method guards against invoking an empty callback:
  ```cpp
  if (m_callback)
      m_callback(value);
  ```

- **Thread Safety**  
  If `InputFloatComponent` may be accessed from multiple threads, ensure that setting (`setCallback`) and triggering (`triggerCallback`) the callback are synchronized externally (e.g., via mutex) to avoid data races.

- **Performance**  
  - Fast path: If no callback is registered (`m_callback` is empty), the function returns immediately.  
  - Invocation path: Invokes the stored callback with the passed value.

- **Typical Usage**  
  1. Register or change the callback using your component’s setter (e.g., `setCallback`).  
  2. Call `triggerCallback` whenever the float input changes, so listeners are notified.

---

> **See Also**  
> - `InputFloatComponent::setCallback(std::function<void(float)>)`  
> - `InputIntComponent::triggerCallback(int)` (similar pattern for integer inputs)
```

# triggerCallback

```markdown
# `InputIntComponent::triggerCallback`

---

## Overview

`triggerCallback` is a simple, internal helper method of the `InputIntComponent` class that invokes a previously registered callback, passing along an integer value. If no callback has been registered, it performs a no‑operation (no‑op). This function is typically called when the component’s integer input changes or when you explicitly want to fire the callback with a new value.

---

## Syntax

```cpp
void InputIntComponent::triggerCallback(int value);
```

---

## Parameters

| Name    | Type  | Description                                                                                                |
|---------|-------|------------------------------------------------------------------------------------------------------------|
| `value` | `int` | The integer value that will be forwarded to the registered callback function (if any).                     |

---

## Return Value

This function does not return a value.

```cpp
void
```

---

## Exceptions / Error Handling

- **Exceptions:**  
  This function does **not** throw any exceptions.
- **Error Handling:**  
  If no callback has been set (`m_callback` is null or empty), the method simply returns without performing any action.

---

## Examples

Below are two practical examples showing how to set up a callback and how to invoke it via `triggerCallback`.

### Example 1: Using a Lambda as Callback

```cpp
#include <iostream>
#include <functional>

// Assume the declaration of InputIntComponent looks roughly like this:
class InputIntComponent {
public:
    void setCallback(std::function<void(int)> cb) { m_callback = std::move(cb); }
    void triggerCallback(int value);

private:
    std::function<void(int)> m_callback;
};

void InputIntComponent::triggerCallback(int value) {
    if (m_callback) 
        m_callback(value);
}

int main() {
    InputIntComponent comp;

    // Register a lambda that prints the passed integer.
    comp.setCallback([](int v) {
        std::cout << "Callback called with value: " << v << "\n";
    });

    // Trigger the callback with different values:
    comp.triggerCallback(5);
    comp.triggerCallback(42);

    return 0;
}
```

**Output:**
```
Callback called with value: 5
Callback called with value: 42
```

---

### Example 2: Using a Free Function as Callback

```cpp
#include <iostream>
#include <functional>

void printDouble(int x) {
    std::cout << "Double value: " << (x * 2) << std::endl;
}

int main() {
    InputIntComponent comp;

    // Register a free function.
    comp.setCallback(printDouble);

    // Simulate user input changes:
    for (int i = 1; i <= 3; ++i) {
        comp.triggerCallback(i);
    }

    return 0;
}
```

**Output:**
```
Double value: 2
Double value: 4
Double value: 6
```

---

## Notes

- **No-Op Safety:**  
  `triggerCallback` checks whether `m_callback` is valid before calling it. If no callback is registered, the call is silently ignored.
- **Thread Safety:**  
  This method is **not** inherently thread-safe. If you plan to register or invoke callbacks from multiple threads, ensure proper synchronization (e.g., using mutexes).
- **Ownership & Lifetime:**  
  The caller is responsible for ensuring that any state captured by the callback remains valid for the lifetime of `InputIntComponent` or until a new callback is set.
- **Intended Use Case:**  
  Designed for GUI/input frameworks or signal‑slot systems where integer inputs require custom handling upon user interaction or programmatic updates.
```

# triggerCallback

# `InputTextComponent::triggerCallback`

---

## Overview

`triggerCallback` is a member function of the `InputTextComponent` class that invokes a user‑provided callback (if one has been set) whenever an input text event occurs. It takes ownership of a string value and forwards it to the registered callback, enabling clients to react to changes in the input text (e.g. user typing, pasting, or programmatic text updates).

---

## Signature

```cpp
void InputTextComponent::triggerCallback(std::string value);
```

---

## Parameters

| Name   | Type          | Description                                                                                  |
| ------ | ------------- | -------------------------------------------------------------------------------------------- |
| value  | `std::string` | The new text value to send to the callback. Passed by value and then moved into the callback. |

---

## Return Value

| Type   | Description       |
| ------ | ----------------- |
| `void` | This function does not return a value. |

---

## Exceptions / Errors

- **Callback Exceptions:**  
  If the registered callback throws an exception, it will propagate out of `triggerCallback`. This function itself does not catch or wrap callback exceptions.
- **No Callback Set:**  
  If no callback has been registered (`m_callback` is empty/false), the function simply returns without performing any action and does not throw.

---

## Examples

### Example 1: Simple print‑to‑console callback

```cpp
#include <iostream>
#include <string>
#include "InputTextComponent.h"  // Assume this header declares InputTextComponent

int main() {
    InputTextComponent input;

    // Register a callback that prints the received text.
    input.setCallback([](std::string newText) {
        std::cout << "User entered: " << newText << std::endl;
    });

    // Simulate user input
    input.triggerCallback("Hello, world!");
    // Output: User entered: Hello, world!

    return 0;
}
```

---

### Example 2: Capturing input history

```cpp
#include <iostream>
#include <string>
#include <vector>
#include "InputTextComponent.h"

int main() {
    InputTextComponent input;
    std::vector<std::string> history;

    // Capture history of all text changes
    input.setCallback([&history](std::string newText) {
        history.push_back(std::move(newText));
    });

    // Simulate several input events
    input.triggerCallback("First input");
    input.triggerCallback("Second input");
    input.triggerCallback("Third input");

    // Print the history
    std::cout << "Input history:\n";
    for (const auto &entry : history) {
        std::cout << " - " << entry << "\n";
    }

    return 0;
}
```

---

## Notes

- **Move Semantics:**  
  The parameter `value` is passed by value into `triggerCallback` and then forwarded with `std::move`. This avoids an extra copy when invoking the callback, but the `value` inside `triggerCallback` becomes a moved‑from string after the call.
- **Callback Type:**  
  Internally, `m_callback` is typically declared as:
  ```cpp
  std::function<void(std::string)> m_callback;
  ```
  Clients must register a compatible callable via `setCallback` (or a similarly named setter).
- **No-Op if Unset:**  
  If `m_callback` is empty (no callback registered), `triggerCallback` performs no action.
- **Threading Considerations:**  
  This method invokes the callback synchronously on the caller’s thread. Ensure thread‑safety if registering callbacks or triggering from multiple threads.
- **Exception Safety:**  
  `triggerCallback` does not catch exceptions thrown by the callback. Wrap your callback body in try/catch blocks if you need to isolate exceptions.

---

*End of Documentation*

# triggerCallback

# `IntToggleComponent::triggerCallback`

---

## Overview

The `triggerCallback` method invokes a user‑registered callback (if present) with a new integer value. It is typically used in toggle‑style UI components or state machines to notify client code that the integer state has changed. Internally, it guards against an unregistered (null) callback, so calling this method when no callback is set has no effect.

---

## Declaration

```cpp
void IntToggleComponent::triggerCallback(int value);
```

---

## Parameters

| Name   | Type  | Description                                  |
|:-------|:------|:---------------------------------------------|
| value  | `int` | The new integer value to pass to the callback.|

---

## Returns

**Type:** `void`  
This method does not return a value.

---

## Exceptions / Errors

- **No exceptions** are thrown by `triggerCallback` itself.
- If the registered callback (`m_valueCallback`) throws an exception, it will propagate to the caller of `triggerCallback` unless caught inside the callback.

---

## Examples

### 1. Basic Usage with a Lambda

```cpp
#include <iostream>

// Assume IntToggleComponent has a method setValueCallback(std::function<void(int)>)
void exampleBasic() {
    IntToggleComponent toggler;

    // Register a lambda that prints the toggled value
    toggler.setValueCallback([](int val) {
        std::cout << "Toggled to: " << val << std::endl;
    });

    // Trigger the callback with value 1
    toggler.triggerCallback(1);
    // Output: Toggled to: 1
}
```

### 2. Using a Member Function as Callback

```cpp
#include <iostream>
#include <functional>

class Handler {
public:
    void handleToggle(int newValue) {
        std::cout << "Handler received new value: " << newValue << std::endl;
    }
};

void exampleMemberCallback() {
    IntToggleComponent toggler;
    Handler handler;

    // Bind member function to the component
    toggler.setValueCallback(
        std::bind(&Handler::handleToggle, &handler, std::placeholders::_1)
    );

    // Trigger the callback with value 42
    toggler.triggerCallback(42);
    // Output: Handler received new value: 42
}
```

---

## Notes

- **Null‑check protection**: The method checks `m_valueCallback` before invoking it, so calling `triggerCallback` when no callback has been set is safe and simply does nothing.
- **Synchronous invocation**: The callback is invoked on the same thread that calls `triggerCallback`. Long‑running callbacks will block the caller.
- **Thread safety**: If `IntToggleComponent` is accessed concurrently (setting and triggering the callback from different threads), external synchronization (e.g., mutexes) is required.
- **Lightweight**: The implementation is short and will likely be inlined by the compiler, resulting in minimal overhead beyond a null check and function call.
- **Usage prerequisite**: Before calling `triggerCallback`, ensure you have called `setValueCallback(...)` (or equivalent) to register a callback function. If not, `triggerCallback` has no effect.

# triggerCallback

```markdown
# `IntToggleComponent::triggerCallback`

---

## Overview

`triggerCallback` is a member function of the `IntToggleComponent` class. It checks whether a user‑provided toggle callback (`m_toggleCallback`) has been set and, if so, invokes it. This method provides a simple, safe way to fire the stored callback without requiring the caller to perform a null check.

---

## Signature

```cpp
void triggerCallback();
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Return Type | Description                          |
|:-----------:|:------------------------------------:|
| `void`      | Does not return a value.             |

---

## Exceptions / Error Handling

- This method itself does not throw.  
- However, if the stored callback (`m_toggleCallback`) throws an exception when it is invoked, that exception will propagate to the caller of `triggerCallback`.  
- No action is taken if `m_toggleCallback` is empty (i.e., evaluates to `false` in a boolean context).

---

## Examples

Below are two practical usage scenarios demonstrating how to assign a toggle callback to an `IntToggleComponent` instance and then fire it with `triggerCallback()`.

### Example 1: Toggling an LED

```cpp
#include <iostream>
#include "IntToggleComponent.h"

int main() {
    IntToggleComponent myToggle;

    // Set a callback that toggles an LED (simulated via console output)
    myToggle.setToggleCallback([]() {
        static bool ledOn = false;
        ledOn = !ledOn;
        std::cout << "LED is now " << (ledOn ? "ON" : "OFF") << std::endl;
    });

    // Fire the callback multiple times
    myToggle.triggerCallback(); // Output: "LED is now ON"
    myToggle.triggerCallback(); // Output: "LED is now OFF"
    myToggle.triggerCallback(); // Output: "LED is now ON"

    return 0;
}
```

### Example 2: Updating a Numeric State

```cpp
#include <iostream>
#include "IntToggleComponent.h"

int main() {
    IntToggleComponent counterToggle;
    int counter = 0;

    // Set a callback that increments a counter
    counterToggle.setToggleCallback([&counter]() {
        ++counter;
        std::cout << "Counter incremented to " << counter << std::endl;
    });

    // Trigger the callback when an external event occurs
    for (int i = 0; i < 5; ++i) {
        counterToggle.triggerCallback();
    }
    // Output:
    // Counter incremented to 1
    // Counter incremented to 2
    // Counter incremented to 3
    // Counter incremented to 4
    // Counter incremented to 5

    return 0;
}
```

---

## Notes

1. **Null‑safety**  
   The implementation guards against calling an empty callback:
   ```cpp
   void IntToggleComponent::triggerCallback() {
       if (m_toggleCallback) 
           m_toggleCallback();
   }
   ```
   If no callback has been registered, `triggerCallback()` simply returns without side effects.

2. **Thread Considerations**  
   - If you intend to register or invoke the callback from multiple threads, ensure appropriate synchronization (e.g., mutexes) around `setToggleCallback()` and `triggerCallback()`.  
   - The callback itself must be thread‑safe or protected externally.

3. **Exception Propagation**  
   - Exceptions thrown inside the callback are not caught by `triggerCallback()`.  
   - Wrap your callback body in a `try/catch` block if you need granular control over error handling.

4. **Performance**  
   - The overhead of this method call is minimal (just a null check and an indirect function call).  
   - Ideal for lightweight toggle or event‑firing scenarios.

---

*End of Documentation*
```

# triggerCallback

```markdown
# KeybindComponent::triggerCallback

```cpp
void KeybindComponent::triggerCallback(keybinds::Keys key);
```

---

## Overview

`triggerCallback` is a simple dispatcher method in the `KeybindComponent` class. When invoked, it checks whether a user‐supplied callback (stored in `m_callback`) has been registered. If so, it calls that callback, passing along the key event. This mechanism decouples key‐event generation from key‐event handling logic.

---

## Parameters

| Name | Type                 | Description                                                   |
| ---- | -------------------- | ------------------------------------------------------------- |
| key  | `keybinds::Keys`     | The key code or key action (e.g. `keybinds::Keys::Enter`) to pass to the registered callback. |

---

## Return Value

`void` – This function does not return a value.

---

## Exceptions

This function itself does **not** throw any exceptions. However:

- If the registered callback (i.e. `m_callback`) throws, that exception will propagate up to the caller of `triggerCallback`.
- If no callback has been registered (i.e. `m_callback` is empty), `triggerCallback` is a no‑op and will not throw.

---

## Examples

### Example 1: Logging a key press

```cpp
#include <iostream>
#include "KeybindComponent.hpp"

// Assume keybinds::Keys is an enum like { Enter, Escape, Space, ... }

int main()
{
    KeybindComponent component;

    // Register a simple logging callback
    component.setCallback(
        [](keybinds::Keys key) {
            std::cout << "Key pressed: " << static_cast<int>(key) << std::endl;
        }
    );

    // Simulate triggering the Enter key
    component.triggerCallback(keybinds::Keys::Enter);

    return 0;
}
```

### Example 2: Moving a game character

```cpp
#include "KeybindComponent.hpp"
#include "Player.hpp"

int main()
{
    Player player;
    KeybindComponent inputHandler;

    // Register a game‐logic callback
    inputHandler.setCallback(
        [&player](keybinds::Keys key) {
            switch (key) {
                case keybinds::Keys::W: player.moveUp();    break;
                case keybinds::Keys::A: player.moveLeft();  break;
                case keybinds::Keys::S: player.moveDown();  break;
                case keybinds::Keys::D: player.moveRight(); break;
                default: /* ignore other keys */           break;
            }
        }
    );

    // Simulate key events
    inputHandler.triggerCallback(keybinds::Keys::W);
    inputHandler.triggerCallback(keybinds::Keys::D);

    return 0;
}
```

---

## Notes

- **Callback registration**  
  Internally, `m_callback` is typically a `std::function<void(keybinds::Keys)>`. You must register it (for example, via a `setCallback(...)` method) before calling `triggerCallback`; otherwise, the call is simply skipped.

- **Thread safety**  
  `triggerCallback` and the callback itself execute on the caller’s thread. If you plan to trigger callbacks from multiple threads, ensure proper synchronization around shared state.

- **Exception propagation**  
  Any exception thrown inside the user‐supplied callback will bubble up through `triggerCallback`. If you need isolation, wrap your callback body in a `try/catch`.

- **Performance considerations**  
  Calling through `std::function` has minimal overhead, but be mindful of heavy work in your callback (e.g. blocking I/O or long computations) as it will block the caller.

- **Use cases**  
  - Decoupling input events (keyboard, gamepad) from business logic  
  - Implementing hotkey handlers in GUI applications  
  - Dispatching key events in game engines or interactive tools  

---
```


# triggerCallback

# `RadioButtonComponent::triggerCallback`

```cpp
void RadioButtonComponent::triggerCallback(int value) {
    if (m_callback)
        m_callback(value);
}
```

---

## Overview

`triggerCallback` is an internal utility method of the `RadioButtonComponent` class that invokes the user‑provided callback (if one has been registered) whenever the radio button’s selected value changes. This method safely checks for the presence of a callback and conditionally calls it, passing along the newly selected integer `value`.

---

## Signature

```cpp
void RadioButtonComponent::triggerCallback(int value);
```

---

## Parameters

| Name    | Type | Description                                                                                           |
|:-------:|:-----|:------------------------------------------------------------------------------------------------------|
| `value` | `int`| The new value (typically an index or identifier) corresponding to the selected radio button option.  |

---

## Return Value

- **Type:** `void`  
- **Description:** This method does not return a value. It simply invokes the registered callback if one exists.

---

## Exceptions / Error Handling

- **No callback registered:** If no callback has been set (`m_callback` is empty/null), the method is a no‑op; it returns immediately without throwing.
- **Callback exceptions:** Any exception thrown by the user’s callback will propagate out of `triggerCallback`. If you wish to guard against exceptions, wrap the call to `triggerCallback` (or your callback body) in a try/catch block.

---

## Usage Examples

### Example 1: Simple Lambda Callback

```cpp
#include "RadioButtonComponent.h"

int main() {
    RadioButtonComponent radio;

    // Register a lambda as callback
    radio.setCallback([](int newValue) {
        std::cout << "Radio button changed, new value: " << newValue << std::endl;
    });

    // Simulate a user action that selects option 2
    radio.triggerCallback(2);
    // Output: Radio button changed, new value: 2

    return 0;
}
```

### Example 2: Member Function Callback

```cpp
#include "RadioButtonComponent.h"

class SettingsManager {
public:
    void onOptionChanged(int optionIndex) {
        // React to the radio‑button change
        std::cout << "Selected setting #" << optionIndex << " activated.\n";
    }
};

int main() {
    SettingsManager manager;
    RadioButtonComponent radio;

    // Bind member function
    radio.setCallback(std::bind(&SettingsManager::onOptionChanged, &manager, std::placeholders::_1));

    // User selects the third option
    radio.triggerCallback(3);
    // Output: Selected setting #3 activated.

    return 0;
}
```

---

## Notes

- **Callback registration:** Before `triggerCallback` can invoke anything, a callback must be registered—typically via a `setCallback` (or similarly named) method on `RadioButtonComponent`.
- **Threading considerations:** Invoke `triggerCallback` on the UI/main thread (or the same thread that owns the component), unless your GUI framework explicitly supports cross‑thread updates.
- **Exception safety:** Because `triggerCallback` does not catch exceptions, any error thrown inside the user’s callback will bubble up. Wrap callback invocations in try/catch if you need to isolate faults.
- **No default behavior:** If no callback is set, `triggerCallback` does nothing; there is no fallback action.

---

*Document generated for `RadioButtonComponent::triggerCallback` — Ensuring your UI logic stays responsive and clean!*

# triggerCallback

# `triggerCallback`

```cpp
void SliderComponent::triggerCallback(float value) {
    if (m_callback)
        m_callback(value);
}
```

---

## Overview

The `triggerCallback` method belongs to the `SliderComponent` class and is responsible for invoking a user-defined callback whenever the slider’s value changes. It safely checks whether a callback has been registered before execution, preventing null‐pointer dereferencing. This function is typically called internally by the slider’s UI logic (e.g., when the user drags the thumb or programmatically changes the slider position), but it can also be invoked manually in custom scenarios.

---

## Parameters

| Name   | Type   | Description                                                                                      |
|:-------|:-------|:-------------------------------------------------------------------------------------------------|
| `value`| `float`| The new value of the slider. Represents the position or setting that should be communicated to the registered callback. |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

`triggerCallback` itself does **not** throw any exceptions:

- It performs a null check (`if (m_callback)`) and only invokes the callback if one has been set.
- If no callback is registered (`m_callback` is empty or null), the method simply returns without side effects.

---

## Examples

### Example 1: Basic Slider Value Listener

In this example, we register a callback that prints the slider’s value whenever it changes.

```cpp
#include <iostream>
#include "SliderComponent.h"

int main() {
    SliderComponent slider;

    // Register a callback that prints the slider value to stdout.
    slider.setCallback([](float newValue) {
        std::cout << "Slider value updated to: " << newValue << std::endl;
    });

    // Simulate user interaction or programmatic changes:
    slider.triggerCallback(0.25f);  // Output: Slider value updated to: 0.25
    slider.triggerCallback(0.75f);  // Output: Slider value updated to: 0.75

    return 0;
}
```

### Example 2: Adjusting Application State

Here, we bind the slider to adjust an application parameter (e.g., audio volume).

```cpp
#include <iostream>
#include "SliderComponent.h"

class AudioEngine {
public:
    void setVolume(float volume) {
        // Clamp volume between 0.0 (mute) and 1.0 (max)
        currentVolume = std::clamp(volume, 0.0f, 1.0f);
        std::cout << "Audio volume set to " << currentVolume * 100 << "%" << std::endl;
    }
private:
    float currentVolume = 1.0f;
};

int main() {
    SliderComponent volumeSlider;
    AudioEngine audioEngine;

    // Connect the slider to the audio engine’s volume setter.
    volumeSlider.setCallback([&audioEngine](float newVolume) {
        audioEngine.setVolume(newVolume);
    });

    // User moves the slider to 50%
    volumeSlider.triggerCallback(0.5f);  // Output: Audio volume set to 50%

    // User mutes the slider
    volumeSlider.triggerCallback(0.0f);  // Output: Audio volume set to 0%

    return 0;
}
```

---

## Notes

- **Callback Registration**  
  The `SliderComponent` must expose a setter such as `setCallback(std::function<void(float)>)` (not shown above) or a similar interface. Without registering a callback, `triggerCallback` will have no effect.

- **Thread Safety**  
  This method is **not** inherently thread-safe. If the slider’s callback can be modified or invoked from multiple threads, appropriate synchronization (e.g., `std::mutex`) is required.

- **Performance**  
  The null-check (`if (m_callback)`) incurs minimal overhead. If you need to call this method in a tight loop or at a very high frequency, ensure your callback logic is also lightweight.

- **Usage Context**  
  - Normally invoked by UI event handlers when the user interacts with the slider.
  - Can be used programmatically for batch updates, demos, or unit tests.

- **Error Handling**  
  Since the method does not throw, it is safe to call without wrapping in try/catch blocks. Any exceptions must be handled inside the user-supplied callback itself.

---

*End of documentation for `SliderComponent::triggerCallback`.*

# triggerCallback

# `triggerCallback`

## Overview

The `triggerCallback` method belongs to the `ToggleComponent` class and is used to invoke a previously registered callback whenever the component’s state changes. If a valid callback has been set (i.e. `m_callback` is not empty), this function will synchronously call it, passing along the new boolean state.

---

## Syntax

```cpp
void ToggleComponent::triggerCallback(bool value);
```

---

## Parameters

| Name   | Type  | Description                                                                               |
| ------ | ----- | ----------------------------------------------------------------------------------------- |
| `value` | `bool` | The new state of the toggle component. `true` generally indicates “on”/“enabled,” while `false` indicates “off”/“disabled.” |

---

## Returns

| Type | Description               |
| ---- | ------------------------- |
| `void` | This function does not return a value. |

---

## Exceptions / Errors

- **No direct exceptions** are thrown by `triggerCallback` itself.
- **Exceptions from the callback**:  
  If the user-provided `m_callback` throws an exception, it will propagate through `triggerCallback` to the caller. Ensure your callback implementation handles its own error conditions or wrap calls in a try/catch block if you need to contain exceptions.

---

## Examples

### Example 1: Basic Usage with a Lambda

```cpp
#include <iostream>
#include "ToggleComponent.h"

int main() {
    ToggleComponent toggle;

    // Register a simple callback to print the new state
    toggle.setCallback([](bool newState) {
        std::cout << "Toggle state changed to: " 
                  << (newState ? "ON" : "OFF") 
                  << std::endl;
    });

    // Simulate toggling on and off
    toggle.triggerCallback(true);   // Prints: Toggle state changed to: ON
    toggle.triggerCallback(false);  // Prints: Toggle state changed to: OFF

    return 0;
}
```

### Example 2: Using a Member Function as Callback

```cpp
#include <iostream>
#include "ToggleComponent.h"

class SettingsManager {
public:
    void onToggleChanged(bool enabled) {
        if (enabled)
            std::cout << "[SettingsManager] Feature enabled.\n";
        else
            std::cout << "[SettingsManager] Feature disabled.\n";
    }
};

int main() {
    SettingsManager manager;
    ToggleComponent toggle;

    // Bind member function as callback
    toggle.setCallback(
        std::bind(&SettingsManager::onToggleChanged, &manager, std::placeholders::_1)
    );

    // Changing the toggle state
    toggle.triggerCallback(true);   // [SettingsManager] Feature enabled.
    toggle.triggerCallback(false);  // [SettingsManager] Feature disabled.

    return 0;
}
```

---

## Notes

- **Callback Registration**  
  Before calling `triggerCallback`, ensure you have set a valid callback via `ToggleComponent::setCallback(...)`. If no callback is registered (`m_callback` is empty), `triggerCallback` simply does nothing.
  
- **Synchronous Invocation**  
  The callback is invoked synchronously in the context of the caller. Long-running operations inside the callback will block the caller until completion.

- **Thread Safety**  
  `triggerCallback` and the underlying `m_callback` invocation are _not_ inherently thread-safe. If you plan to trigger callbacks from multiple threads, protect both registration (`setCallback`) and invocation (`triggerCallback`) using appropriate synchronization (e.g., mutexes).

- **Exception Propagation**  
  Any exception thrown inside the user-supplied callback is _not_ caught by `triggerCallback`. Consider wrapping your callback body in a try/catch block if you need to handle or log errors locally.

---

*End of `triggerCallback` documentation.*

# triggerDeleteCallback

# `LabelSettingsComponent::triggerDeleteCallback`

## Overview

The `triggerDeleteCallback` member function is responsible for performing two coordinated actions when a label is to be removed:

1. **Invoke the user-provided delete callback** (if one has been set) to handle any custom cleanup or notification logic.
2. **Unregister the associated keybind** from the global keybind manager, ensuring that any keyboard shortcuts tied to this label no longer trigger after deletion.

This method encapsulates the cleanup logic required to fully remove a label both in terms of application state and user interaction bindings.

---

## Signature

```cpp
void LabelSettingsComponent::triggerDeleteCallback();
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Return Value

| Type | Description |
|:----:|:-----------:|
| `void` | This function does not return a value. It performs its actions via side-effects. |

---

## Exceptions / Error Handling

- **Callback exceptions**  
  If the user-provided `m_deleteCallback` throws an exception, it will propagate out of `triggerDeleteCallback`.  Any cleanup after the exception (such as unregistering the keybind) will **not** be executed unless handled by the caller.
- **Keybind manager errors**  
  If `keybinds::Manager::get()` fails (for example, if no manager instance is available) or `unregisterKeybind()` encounters an error, those exceptions or error states will also propagate to the caller.  It is up to the client code to catch and handle such exceptions if graceful degradation is required.

---

## Usage Examples

### Example 1: Simple Deletion with UI Update

```cpp
#include "LabelSettingsComponent.hpp"
#include "UIManager.hpp"

// Somewhere in application initialization:
auto labelSettings = std::make_shared<LabelSettingsComponent>(/*...*/);

// Set a delete callback that updates the UI.
labelSettings->setDeleteCallback([labelSettings]() {
    UIManager::get().removeLabelFromView(labelSettings->getSettings().id);
});

// Later, when user clicks "Delete Label":
labelSettings->triggerDeleteCallback();
// After this call:
// 1. The callback removes the label from the UI.
// 2. The keybind "label.<id>" is unregistered.
```

### Example 2: Logging and Audit Trail

```cpp
#include "LabelSettingsComponent.hpp"
#include "AuditLogger.hpp"

// Create label settings component.
auto labelSettings = std::make_shared<LabelSettingsComponent>(/*...*/);

// Register a delete callback for audit logging.
labelSettings->setDeleteCallback([labelSettings]() {
    AuditLogger::log(
        fmt::format("Label '{}' (ID = {}) was deleted by the user.",
                    labelSettings->getSettings().name,
                    labelSettings->getSettings().id)
    );
});

// Trigger deletion and audit logging.
try {
    labelSettings->triggerDeleteCallback();
    std::cout << "Deletion triggered successfully.\n";
} catch (const std::exception& e) {
    std::cerr << "Failed to delete label: " << e.what() << "\n";
}
```

---

## Notes

- **Callback Invocation Order**  
  The user-provided `m_deleteCallback` (if set) is invoked *before* the keybind is unregistered.  This ensures that any logic relying on the keybind (for example, a confirmation dialog bound to the same key) can still function within the callback.
- **Keybind Identifier**  
  The keybind is unregistered using the format string `label.{id}`, where `{id}` is obtained from `m_settings->id`.  Consistency in this naming scheme is crucial so that only the intended keybind is removed.
- **Thread Safety**  
  This method is not inherently thread-safe.  If your application performs UI operations or keybind modifications from multiple threads, external synchronization is required.
- **Re-entrancy**  
  Calling `triggerDeleteCallback` multiple times will re-invoke the callback (if still set) and attempt to unregister the same keybind again.  Subsequent unregister attempts may be no-ops or could raise errors depending on `keybinds::Manager`’s implementation.

---

_By following this pattern, you ensure that deleting a label cleans up both your application state and any bound user interactions in a consistent, atomic operation._

# triggerEditCallback

# `LabelSettingsComponent::triggerEditCallback`

```cpp
void LabelSettingsComponent::triggerEditCallback();
```

---

## Overview

The `triggerEditCallback` method performs two main actions:

1. **Invoke the edit callback** (if one has been registered).  
2. **Synchronize the label’s keybind title** with the current label name stored in the component’s settings.  

This utility method is typically called after the user edits a label’s properties in the UI. It ensures that any custom logic bound to the edit event is executed and that the corresponding keybind (if any) is updated to reflect the new label name.

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Return Type | Description                                  |
| ----------- | -------------------------------------------- |
| `void`      | No value is returned. Side effects are applied. |

---

## Exceptions / Errors

| Condition                                                      | Behavior                                            |
| -------------------------------------------------------------- | --------------------------------------------------- |
| `m_editCallback()` throws                                      | Propagates the exception to the caller.             |
| Keybind with ID `label.{m_settings->id}` is not found           | Logs a warning via `geode::log::warn(...)`. No exception is thrown. |

---

## Examples

### Example 1: Basic Usage in a Settings Dialog

```cpp
// Assume you have a LabelSettingsComponent instance and you want
// to commit changes as soon as the user finishes editing.
auto settingsComp = std::make_shared<LabelSettingsComponent>(myLabelSettings);

// Register an edit callback to update the UI or notify other systems.
settingsComp->setEditCallback([]() {
    std::cout << "Label was edited. Performing post-edit operations...\n";
});

// Later, when the user confirms their changes (e.g., presses "OK"):
settingsComp->triggerEditCallback();
```

### Example 2: Chaining with Custom Keybinds

```cpp
// Setup label settings with a unique ID and initial name
auto labelSettings = std::make_shared<LabelSettings>();
labelSettings->id   = "playerScore";
labelSettings->name = "Player Score";

// Construct the component and register a callback that writes to a settings file
LabelSettingsComponent component(labelSettings);
component.setEditCallback([labelSettings]() {
    SettingsManager::getInstance()
        .write("labels/" + labelSettings->id, labelSettings->name);
});

// The keybind "label.playerScore" should already be registered elsewhere.
// When the user renames the label in the UI:
labelSettings->name = "High Score";
component.triggerEditCallback();

// At this point:
// 1. Your settings file has been updated.
// 2. The keybind title for "label.playerScore" is now "High Score".
// 3. If the keybind did not exist, a warning is logged.
```

---

## Notes

- **Internal State Dependencies**  
  - Relies on `m_settings->id` (the unique identifier for the label) and `m_settings->name` (the current display name of the label).
  - Assumes `m_editCallback` has been set (via `setEditCallback`) if any custom post-edit logic is required.

- **Keybind Management**  
  - Uses `keybinds::Manager::get()->getKeybind(fmt::format("label.{}", m_settings->id))` to retrieve the optional keybind.
  - If the keybind exists, its title is updated to match `m_settings->name`.
  - Otherwise, a warning is emitted using `geode::log::warn(...)`.

- **Threading & UI Considerations**  
  - This method should be invoked on the main/UI thread to avoid race conditions when updating UI elements or keybind configurations.
  - Any long-running work inside `m_editCallback` should be dispatched asynchronously if it risks blocking the UI.

- **Error Handling**  
  - The only non-fatal error is the missing keybind, which is logged but does not prevent the callback from executing.
  - If `m_editCallback` itself throws, the exception will bubble up; callers may wish to wrap the invocation in a try/catch block if they cannot tolerate exceptions.

---

*Document generated by an expert software engineer for clear, consistent, and maintainable code usage.*

# triggerExportCallback

# `triggerExportCallback`

---

## Overview

`triggerExportCallback` is a member function of the `LabelSettingsComponent` class. It provides a simple mechanism to invoke a user‐supplied callback (typically set via a setter such as `setExportCallback`). If the callback has been set, this function calls it immediately on the same thread. Otherwise, it does nothing.

---

## Declaration

```cpp
class LabelSettingsComponent
{
public:
    /// Invoke the export callback if one has been registered.
    void triggerExportCallback();

    // ... other members, including:
    // void setExportCallback(std::function<void()> callback);
    // std::function<void()> m_exportCallback;
};
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | This method does not accept any arguments. |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `void` | This function does not return a value. |

---

## Exceptions / Errors

- **No exceptions thrown** by design.  
- If the callback itself throws, the exception will propagate out of `triggerExportCallback`. It is the caller’s responsibility to handle or guard against exceptions inside the provided callback.

---

## Examples

### Example 1: Simple Lambda Callback

```cpp
#include <iostream>
#include <functional>

// Assuming LabelSettingsComponent is already declared and implemented:
LabelSettingsComponent labelSettings;

// 1. Register a callback that prints a message to stdout.
labelSettings.setExportCallback([]() {
    std::cout << "Export process has been triggered!" << std::endl;
});

// 2. Somewhere later in your code, trigger the callback.
labelSettings.triggerExportCallback();
// Output:
//   Export process has been triggered!
```

---

### Example 2: Binding a Member Function

```cpp
#include <iostream>
#include <functional>

class Application
{
public:
    void onExportRequested()
    {
        std::cout << "Application: handling export request." << std::endl;
    }
};

int main()
{
    LabelSettingsComponent labelSettings;
    Application app;

    // Bind the member function to the callback:
    labelSettings.setExportCallback(std::bind(&Application::onExportRequested, &app));

    // Triggering export callback:
    labelSettings.triggerExportCallback();
    // Output:
    //   Application: handling export request.

    return 0;
}
```

---

## Notes

- **Callback Storage**: Internally, `m_exportCallback` is typically stored as a `std::function<void()>`. You must register it (e.g., via `setExportCallback`) before invoking `triggerExportCallback()`.
- **Threading**: The callback is invoked synchronously on the calling thread. If your callback manipulates GUI objects or other thread‑sensitive resources, ensure you dispatch or synchronize appropriately.
- **Reentrancy**: If the callback triggers `triggerExportCallback()` again (directly or indirectly), be aware of potential recursive calls.
- **No-Op Safety**: Calling `triggerExportCallback()` without first setting a callback is safe; it simply does nothing.
- **Exception Safety**: This function does not catch exceptions thrown by the callback. If your callback can throw, wrap its contents with a try/catch block or use `std::invoke` + exception guards when setting it.

---

*End of documentation for `triggerExportCallback`.*

# triggerMoveCallback

# `LabelSettingsComponent::triggerMoveCallback`

## Overview

The `triggerMoveCallback` method is a helper function within the `LabelSettingsComponent` class that invokes a user‑provided callback to handle “move” actions (e.g., moving a label up or down). Internally, the class stores a callback functor (`m_moveCallback`) which, if set, will be called with the direction of the move. This mechanism decouples the component’s internal event logic from the client code that actually performs the move operation.

---

## Syntax

```cpp
void LabelSettingsComponent::triggerMoveCallback(bool up);
```

---

## Parameters

| Name | Type  | Description                                         |
|:----:|:------|:----------------------------------------------------|
| `up` | `bool`| Indicates the direction of the move:<br>- `true`  → move up<br>- `false` → move down |

---

## Returns

| Type | Description                        |
|:----:|:------------------------------------|
| `void` | This function does not return a value. |

---

## Exceptions / Error Handling

This function does **not** throw exceptions.  
- If `m_moveCallback` is not set (i.e., it is empty or a null functor), the method simply does nothing.  
- It is the caller’s responsibility to ensure that any state changes inside the callback are valid.

---

## Examples

Below are two practical examples showing how you might set and trigger the move callback.

### Example 1: Simple Console Logging

```cpp
#include <iostream>
#include <functional>

class LabelSettingsComponent {
public:
    using MoveCallback = std::function<void(bool)>;

    void setMoveCallback(MoveCallback cb) { m_moveCallback = std::move(cb); }
    void triggerMoveCallback(bool up) {
        if (m_moveCallback)
            m_moveCallback(up);
    }

private:
    MoveCallback m_moveCallback;
};

int main() {
    LabelSettingsComponent settings;

    // Register a callback that logs to the console
    settings.setMoveCallback([](bool up) {
        if (up)
            std::cout << "Label moved up." << std::endl;
        else
            std::cout << "Label moved down." << std::endl;
    });

    // Simulate user action:
    settings.triggerMoveCallback(true);   // Output: "Label moved up."
    settings.triggerMoveCallback(false);  // Output: "Label moved down."

    return 0;
}
```

---

### Example 2: Updating a GUI List Order

```cpp
#include <vector>
#include <string>
#include <algorithm>
#include <iostream>

class LabelSettingsComponent {
public:
    using MoveCallback = std::function<void(bool)>;

    void setMoveCallback(MoveCallback cb) { m_moveCallback = std::move(cb); }
    void triggerMoveCallback(bool up) {
        if (m_moveCallback)
            m_moveCallback(up);
    }

private:
    MoveCallback m_moveCallback;
};

int main() {
    std::vector<std::string> labels = { "First", "Second", "Third" };
    size_t currentIndex = 1; // "Second" is selected

    LabelSettingsComponent settings;

    // Callback to reorder the labels vector
    settings.setMoveCallback([&](bool up) {
        size_t newIndex = up ? currentIndex - 1 : currentIndex + 1;
        if (newIndex < labels.size()) {
            std::swap(labels[currentIndex], labels[newIndex]);
            currentIndex = newIndex;
            std::cout << "Swapped to index " << currentIndex << ": "
                      << labels[currentIndex] << std::endl;
        }
    });

    // Move "Second" up (to index 0)
    settings.triggerMoveCallback(true);
    // Move the now-first label down again
    settings.triggerMoveCallback(false);

    return 0;
}
```

---

## Notes

- **Callback Type**  
  The internal `m_moveCallback` is typically defined as `std::function<void(bool)>` (or an equivalent functor type). Ensure you include the appropriate `<functional>` header when using `std::function`.
  
- **Null-Check**  
  The method guards against invoking an empty callback. If no callback has been set, `triggerMoveCallback` is a no‑op.
  
- **Threading**  
  The callback is invoked on the same thread that calls `triggerMoveCallback`. If you need to marshal to another thread or queue events, wrap that logic inside your callback.
  
- **State Management**  
  Because the callback may modify shared state (e.g., repositioning items in a list), you should ensure any needed synchronization or validity checks are handled by the callback implementation.
  
- **Usage Scenario**  
  This pattern is useful in Model‑View‑Controller (MVC) or event‑driven GUI frameworks, where the component generates “move” events and the application logic (controller or model) implements the actual reordering.

# valueCallback

# `FloatToggleComponent::valueCallback`

Registers a callback to be invoked whenever the component’s floating‐point value changes. The provided callback is stored (moved) into the component and will be called with the new float value on each change. The method returns the component pointer to allow call chaining.

---

## Prototype

```cpp
// Sets or replaces the value‐change callback for this component.
// - func: A callable that accepts the new float value.
FloatToggleComponent* valueCallback(Function<void(float)>&& func);
```

---

## Parameters

| Name  | Type                         | Description                                                                                 |
|:------|:-----------------------------|:--------------------------------------------------------------------------------------------|
| func  | `Function<void(float)>&&`    | A callable object (e.g., lambda, function pointer, `std::function`) taking the new float   <br>value and returning void. This callback will be invoked whenever the component’s value updates. |

---

## Return Value

| Type                      | Description                                                                  |
|:--------------------------|:-----------------------------------------------------------------------------|
| `FloatToggleComponent*`   | Returns `this` pointer. Enables method chaining (fluent interface) on the component. |

---

## Exceptions

This method itself does **not** throw. However, moving or assigning the `Function<void(float)>` may throw if the underlying function‐wrapper allocation fails. In typical use (e.g., small lambdas), no exceptions will be raised.

---

## Usage Examples

### Example 1: Simple Lambda Callback

```cpp
// Create component somewhere in your UI setup:
FloatToggleComponent* slider = new FloatToggleComponent();

// Register a lambda to print the new value whenever it changes.
slider->valueCallback([](float newValue) {
    std::cout << "Slider value changed to: " << newValue << std::endl;
});
```

### Example 2: Member Function as Callback

```cpp
class AudioController {
public:
    void onVolumeChanged(float vol) {
        // Adjust actual audio output
        setSystemVolume(vol);
    }
    void setupSlider(FloatToggleComponent* slider) {
        // Bind member function; capturing 'this'
        slider->valueCallback(
            [this](float v) { this->onVolumeChanged(v); }
        );
    }
};

// Usage:
AudioController controller;
FloatToggleComponent* volumeSlider = new FloatToggleComponent();
controller.setupSlider(volumeSlider);
```

### Example 3: Chaining Configuration Calls

```cpp
// Assume FloatToggleComponent supports fluent calls for min/max/text etc.
FloatToggleComponent* brightness =
    new FloatToggleComponent();
brightness
    ->setRange(0.0f, 1.0f)
    ->setLabel("Brightness")
    ->valueCallback([](float v) {
        std::cout << "Screen brightness set to " << (v * 100) << "%\n";
    });
```

---

## Notes

- **Move semantics**: The callback is stored via `std::move(func)`. After the call, the original `func` is in a valid but unspecified state.  
- **Lifetime**: Ensure any captures within the callback (e.g., `this` pointers) outlive the component; otherwise you may incur dangling references.  
- **Thread safety**: Invoking `valueCallback` and the invocation of the stored callback should occur on the UI/main thread (or a single thread context) to avoid race conditions.  
- **Overwriting**: Calling `valueCallback(...)` a second time replaces the previous callback. If you need multiple observers, wrap or chain them yourself.  

---

## See Also

- `FloatToggleComponent::setValue(float)` – Manually change the component’s value and trigger the callback.  
- `FloatToggleComponent::textCallback(...)` – Register a callback for text/display changes.  
- `Function<void(float)>` – The callback‐wrapper class (similar to `std::function`) used internally.  

# valueCallback

```markdown
# `IntToggleComponent::valueCallback`

---

## Overview

`valueCallback` is a setter method on **IntToggleComponent** that allows you to register a user‑supplied callback (callable) which will be invoked whenever the component’s integer value changes (i.e., toggles). Internally, it moves the provided callable into the component’s `m_valueCallback` member, enabling a fluent, chainable interface.

---

## Signature

```cpp
IntToggleComponent* valueCallback(Function<void(int)>&& func);
```

---

## Parameters

| Name  | Type                          | Description                                                                                 |
|-------|-------------------------------|---------------------------------------------------------------------------------------------|
| `func`| `Function<void(int)>&&`       | An rvalue reference to a callable object (e.g., lambda, function pointer, `std::function`) that takes the new integer value as its only parameter and returns void. |

---

## Returns

| Type                    | Description                                              |
|-------------------------|----------------------------------------------------------|
| `IntToggleComponent*`   | A pointer to the invoking instance (`this`), allowing further method chaining. |

---

## Exceptions / Errors

- **Strong Exception Guarantee**  
  The operation performs a move assignment on `Function<void(int)>`. If the move assignment throws (for example, due to allocation failure in the underlying `Function` implementation), the original callback remains unmodified.
- **No Other Errors**  
  This method does not perform any bounds checks or other error conditions beyond what the underlying `Function<void(int)>` may throw.

---

## Examples

### Example 1: Simple Lambda Callback

Register a lambda to print the new value whenever it changes.

```cpp
#include <iostream>
// Assume Function<T> is an alias/wrapper for std::function<T>
#include "IntToggleComponent.h"

int main() {
    auto toggle = std::make_unique<IntToggleComponent>();

    toggle->valueCallback([](int newValue) {
        std::cout << "Toggle value updated to: " << newValue << std::endl;
    });

    // ... later in code, when the toggle changes internally ...
    // the lambda will fire automatically.
    return 0;
}
```

### Example 2: Chaining Configuration Calls

Demonstrate chaining `valueCallback` with other configuration calls on the same instance.

```cpp
#include <iostream>
#include "IntToggleComponent.h"

void globalValueHandler(int v) {
    std::cout << "[Global Handler] New value = " << v << "\n";
}

int main() {
    IntToggleComponent* toggle = new IntToggleComponent();

    toggle
        ->setLabel("Brightness")
        ->setRange(0, 100)
        ->valueCallback(globalValueHandler)   // function pointer wrapped into Function<void(int)>
        ->setInitialValue(50)
        ->setEnabled(true);

    // When the user interacts and the value changes, globalValueHandler will be invoked.
    // Cleanup
    delete toggle;
    return 0;
}
```

---

## Notes

- **Move Semantics**  
  The callback is _moved_ into `m_valueCallback`, leaving the passed-in `func` in a valid but unspecified state. This is efficient and enables chaining without unnecessary copies.
- **Lifetime of Captured Data**  
  If you capture local objects or pointers in your lambda, ensure those resources outlive the `IntToggleComponent` instance to avoid dangling references.
- **Thread Safety**  
  This method is **not** thread‑safe. If you intend to set or mutate callbacks from multiple threads, external synchronization is required.
- **Clearing the Callback**  
  To remove an existing callback, you can call `valueCallback({})` (i.e. move a default-constructed `Function<void(int)>`), or provide an empty `std::function<void(int)>` if that is your underlying implementation.

---
```