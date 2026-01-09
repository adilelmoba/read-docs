# init

# `init`

## Overview
Initializes the toggle component’s UI nodes, configuring its size, buttons, label, and auxiliary controls based on the provided width and current component state. This function sets up the interactive toggler, optional description info button, translated title label, and a numeric text input, wiring them to the underlying data model (`m_component`) so user interactions update and reflect the component state seamlessly.

## Parameters
| Name  | Type   | Description |
|-------|--------|-------------|
| `width` | `float` | The total width allocated for the toggle component’s layout. Determines sizing and positioning of child nodes (toggler, label, info button, and text input). |

## Returns
| Value | Description |
|-------|-------------|
| `bool` | Returns `true` if initialization was successful; returns `false` if the base `CCMenu::init()` call fails, preventing further setup. |

## Exceptions/Errors
- No C++ exceptions are thrown explicitly. However, initialization can fail if the underlying `CCMenu::init()` returns `false`, in which case the method exits early, and the component remains uninitialized.

## Examples

### Example 1: Initializing a Toggle Node in a Custom Settings Menu
```cpp
auto toggleNode = new CustomToggleNode(component);
if (toggleNode->init(320.0f)) {
    toggleNode->setPosition({ 20, 150 });
    parentMenu->addChild(toggleNode);
}
```
This demonstrates how a derived toggle node might call `init` with a specific width, then position and add it to a parent menu if initialization succeeds.

### Example 2: Reusing the Toggle for a Compact Sidebar
```cpp
auto sidebarToggle = new CompactToggleNode(component);
if (sidebarToggle->init(250.0f)) {
    sidebarToggle->setPosition({ 10, 80 });
    sidebarContainer->addChild(sidebarToggle);
}
```
When adding the toggle to a narrower sidebar, a smaller width is passed in, letting `init` adapt the label and control placement accordingly.

## Notes
- The method assumes `m_component` is already assigned and contains valid title, description, state, and value data.
- The toggler is created using helper functions for button creation (`createButton`) and is anchored centrally for consistent alignment.
- An info button is conditionally added when the component has descriptive text, providing users quick access to additional information through `openDescriptionPopup`.
- The label is a `TranslatedLabel`, allowing the UI to reflect localization, and its width is reduced dynamically when the info button is present.
- A numeric `TextInput` is attached to the right side, constrained to accept only digits and decimal points, and pre-filled with the component’s current numerical value, while delegating callbacks through `this`.
- Color theming is applied via `ThemeManager` to ensure the text and icons match the overall UI styling.
- The function returns `true` once all child nodes are configured and added successfully; failure of the base menu initialization results in an early `false`.

# init

# `init`

## Overview
Initializes the component’s UI layout for a toggleable value entry, configuring the provided width, creating a toggle button, optional info icon, descriptive label, and a numeric text input bound to the underlying component state. This method prepares all interactive elements, styles them using the current theme, and wires user interactions (toggle changes, tooltips, and text input updates) to the component’s logic.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `width` | `float` | Total horizontal space (in points) allotted for this component’s UI. Used to size and align the toggle, label, and text input elements appropriately. |

## Returns
- **Type**: `bool`
- **Description**: Returns `true` when initialization succeeds; returns `false` if the parent menu (`CCMenu::init()`) fails to initialize, preventing the component from being used.

## Exceptions/Errors
- No C++ exceptions are thrown explicitly. Errors happen implicitly if:
  - `CCMenu::init()` returns `false` (e.g., due to a Cocos2d-x initialization failure), causing this method to return `false`.
  - Any of the dependent resources (theme manager, sprites, fonts) or the component pointers are invalid/null, which could result in crashes; the caller must ensure the component object and resources are valid before calling `init`.

## Examples

### Example 1: Initialize a toggle component in a settings screen
```cpp
auto myComponentNode = MyComponentNode::create(myComponent);
if (myComponentNode && myComponentNode->init(300.f)) {
    settingsMenu->addChild(myComponentNode);
}
```
This creates the UI with a width of 300 points, displaying the toggle, label, optional info icon, and numeric input tied to `myComponent`. The node is added to a settings menu once initialization succeeds.

### Example 2: Creating a compact toggle row inside a toolbar
```cpp
float compactWidth = 220.f;
auto toolbarToggle = ToggleComponentNode::create(component);
if (toolbarToggle && toolbarToggle->init(compactWidth)) {
    toolbar->addChild(toolbarToggle);
}
```
Here, the smaller width forces the label and text input to adapt, keeping the UI compact while preserving functionality like tooltip access and direct numeric edits.

## Notes
- The toggle button is created via `createToggler`, linking its state changes to the component’s `setState`/`triggerCallback` logic. Touching the toggle updates the component value and fires callbacks.
- If the component exposes a non-empty description, an info icon is displayed on the right; tapping it calls `BaseComponentNode::openDescriptionPopup`.
- Text input is constrained to decimal digits (`.` and `0-9`) and initialized using the component’s current numeric value, allowing direct editing of the component value.
- Label width is dynamically reduced if the info icon is present to avoid layout overlap.
- Theme colors are pulled from `ThemeManager` to ensure consistent appearance (checkbox colors and text color).