# init

## `init`

### Overview
Initializes the setting entry menu, configuring its layout, controls, and interaction callbacks. This method constructs the background, visibility toggle, label name input, delete/settings buttons, and arrow controls to reorder the component. It ensures the menu reflects the current state of the associated component settings and wires callbacks to propagate changes.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `width` | `float` | The desired width of the menu item, which determines content sizing and positioning of internal controls. |

### Returns
| Type | Description |
| --- | --- |
| `bool` | `true` if initialization succeeds; `false` if the base `CCMenu::init()` fails. |

### Exceptions/Errors
- Returns `false` and halts initialization if `CCMenu::init()` fails. No exceptions are thrown.

### Examples
```cpp
auto settingEntry = LabelSettingRow::create();
if (settingEntry->init(380.f)) {
    settingEntry->setPosition({200.f, 150.f});
    parentNode->addChild(settingEntry);
}
```

```cpp
// Initializing the row for a narrow menu layout.
float sidebarWidth = 320.f;
LabelSettingRow* labelRow = LabelSettingRow::create();
if (labelRow && labelRow->init(sidebarWidth)) {
    labelRow->m_component = labelComponent;
    labelRow->setPosition({10.f, 80.f});
    sidebar->addChild(labelRow);
}
```

### Notes
- Uses `ThemeManager` colors to style backgrounds, ensuring consistency with the application theme.
- Creates a toggler linked to the component’s visibility flag and registers edit callbacks for UI interactions.
- The label name field is pre-populated with the component’s current name; changes trigger component updates.
- Additional controls include delete/settings buttons and up/down move arrows, each invoking the respective component callbacks.
- A semi-transparent scale9 background is used for both the main container and move arrows area, ensuring responsive resizing.
- Child nodes are positioned using `geode::Anchor` alignments for consistent layout across resolutions.

# init

```markdown
# `init`

## Overview
Initializes the label setting menu row for the editor UI using the provided width. This method configures the component’s background, visibility toggler, editable name field, delete/settings buttons, and move arrows. It wires up the associated callbacks so that user interactions immediately propagate back to the underlying `LabelComponent` (e.g., visibility toggling, renaming, deleting, moving, and opening the settings popup). This setup relies on Cocos2d-x UI primitives and the local `ThemeManager` for consistent theming.

## Parameters

| Name  | Type   | Description |
|------|--------|-------------|
| `width` | `float` | The desired width of the menu row (in points/pixels). Determines the overall layout width of the background frame and content placement. |

## Returns
- **Type:** `bool`
- **Description:** Returns `true` if initialization succeeds (including successful `CCMenu` base initialization); returns `false` if the base menu fails to initialize, preventing the rest of the UI setup.

## Exceptions / Errors
- If `CCMenu::init()` fails, the function immediately returns `false`, and no graphical elements are created.
- The method assumes that `m_component` and its settings are valid; it does not perform null checks on those objects, so they must be properly assigned before calling `init`.

## Examples

### Example 1: Standard initialization in a `LabelComponent`
```cpp
auto labelRow = LabelMenuRow::create();
if (labelRow && labelRow->init(320.0f)) {
    labelRow->setPosition({ 0, 0 });
    this->addChild(labelRow);
}
```
This demonstrates how to instantiate the menu row, initialize it with a specific width, and add it to the current layer.

### Example 2: Dynamically resizing the settings panel
```cpp
float panelWidth = Scheduler::getInstance()->isTablet() ? 420.0f : 260.0f;
auto settingsRow = LabelMenuRow::create();
if (settingsRow && settingsRow->init(panelWidth)) {
    settingsRow->setID("custom-label-row");
    // further configuration, like setting anchors or adding to a scroll view...
}
```
Here, `init` is used with a responsive width to ensure the label settings row fits appropriately based on device size.

## Notes
- The method relies on helper functions such as `createToggler` and `createSpriteExtra` to build interactive elements; these helpers expect valid sprite nodes and callbacks.
- Every interactive control (toggle, delete, settings, move arrows) is assigned a unique ID (e.g., `name-textbox`, `move-up-btn`) to facilitate styling or future referencing.
- Visibility toggling and name changes both trigger the component’s edit callback, allowing higher-level systems to react to every user modification immediately.
- The templated background sprites are tinted/matted via `ThemeManager` to ensure visual consistency with the rest of the editor UI.
- All controls are positioned relative to anchors and offsets, so changing the `width` parameter will automatically expand/contract the interactive region without manual repositioning.
```