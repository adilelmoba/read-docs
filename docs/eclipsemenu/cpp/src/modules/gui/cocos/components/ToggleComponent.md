# init

```markdown
# `init`

## Overview
Initializes and configures the toggle component’s menu node. This method sets up the underlying CCMenu, places the toggle switch, optional extra settings and info buttons, and positions the component label. It also wires the toggle to the component’s value and optional callbacks.

## Parameters
| Name   | Type   | Description |
|--------|--------|-------------|
| `width` | `float` | The total width allocated for this toggle node. Determines layout spacing for the toggle button, optional icons, and label. |

## Returns
| Type | Description |
|------|-------------|
| `bool` | Returns `true` if initialization succeeds; returns `false` if the underlying `CCMenu::init()` fails. |

## Exceptions/Errors
- No C++ exceptions are thrown by this method.
- Initialization fails (returning `false`) only if the base `CCMenu::init()` fails; callers should verify the return value before using the node.

## Examples

### Example 1 – Basic Initialization
```cpp
auto toggleNode = ComponentToggleNode::create(component);
if (toggleNode && toggleNode->init(200.0f)) {
    parentLayer->addChild(toggleNode);
}
```
This demonstrates creating a toggle node with a 200-pixel width and adding it to a parent layer if initialization succeeds.

### Example 2 – Toggle with Options and Description
```cpp
component->setHasOptions(true);
component->setDescription("Enable advanced compression settings.");
auto advancedToggle = ComponentToggleNode::create(component);
if (advancedToggle && advancedToggle->init(300.0f)) {
    advancedToggle->setPosition({50.f, 100.f});
    scene->addChild(advancedToggle);
}
```
Shows initialization when the associated component exposes additional options and a description, causing the node to render the extra settings icon and info button.

## Notes
- Calls `CCMenu::init()` as required by Cocos2d-x; failure propagates via the method’s `false` return.
- The toggle button is created with two sprites (checked/unchecked) and tied to `m_component`. Whenever the user toggles it, the component value is flipped, stored, and the component’s callback is triggered.
- If the component exposes options via `getOptions()`, a settings button appears on the right. Tapping it shows an `OptionsPopup`.
- If the component has a description, an info icon is added; tapping it calls `BaseComponentNode::openDescriptionPopup`.
- The label’s width is adjusted based on other elements to prevent overlap and uses `TranslatedLabel` to honor localization.
- Theme colors (checkbox checkmark and foreground) are retrieved from `ThemeManager` to ensure stylistic consistency across UI components.
```

# init

```markdown
## `init`

### Overview
Initializes the component’s UI node by composing a toggle switch, descriptive text, optional settings/info buttons, and overall layout sizing. This method configures the node’s size and identifier, constructs the toggle control (with a checkmark and empty sprite for on/off states), hooks the toggle into its associated component data (value, callback, description, optional settings), and positions label and optional extra controls according to the given width. When the toggle is activated, it flips the underlying component’s boolean state and notifies any registered callbacks.

### Parameters

| Name | Type | Description |
| --- | --- | --- |
| `width` | `float` | Total width available for the component node. Controls layout calculations for the toggler, label, and any extra buttons. Should be large enough to accommodate all child controls (recommended `>= 60.0f`). |

### Returns
- **Type:** `bool`  
- **Description:** `true` if initialization succeeds; `false` if the superclass `CCMenu::init()` fails. On success, all visual elements (toggler, label, optional extra/info buttons) are configured and added to the node hierarchy.

### Exceptions / Errors
- Initialization can fail only if `CCMenu::init()` returns `false`, which typically indicates a low-level failure initializing the menu layer. In that case, the method returns `false` without adding any children.
- The method assumes `m_component` is valid and fully initialized. Null dereferences or missing resources (e.g., sprite frame names not present) can lead to assertions or crashes depending on the build.
- If sprite assets such as `"checkmark.png"` or `"info.png"` are missing from the sprite cache, the corresponding visual node creation will return `nullptr`, potentially leading to runtime errors when the node is used.

### Examples

#### Example 1: Initializing a checkbox row in a settings overlay
```cpp
auto checkboxNode = SimpleToggleComponentNode::create(component);
if (checkboxNode && checkboxNode->init(260.f)) {
    checkboxNode->setPosition(20.f, 180.f);
    settingsLayer->addChild(checkboxNode);
}
```
This snippet creates the toggle UI for a component and places it within a settings layer. Passing `260.f` reserves room for the toggle, label, and any optional settings/info icons.

#### Example 2: Placing multiple toggles in a vertical list
```cpp
float currentY = 220.f;
for (auto& comp : components) {
    auto node = SimpleToggleComponentNode::create(comp);
    if (node->init(300.f)) {
        node->setPosition(25.f, currentY);
        listContainer->addChild(node);
        currentY -= 36.f;
    }
}
```
Here, each component node is initialized with a fixed width of `300.f`, ensuring consistent spacing and label wrapping while vertically stacking the toggles with equal offsets.

### Notes
- The method uses `createToggler(...)` with a checkmark sprite for the “on” state and an empty placeholder for the “off” state. The toggler is centered vertically and positioned 15 points from the left edge.
- If the component exposes additional options (`getOptions()`), a settings button (`settings.png`) is created via `createSpriteExtra(...)` and aligned to the right edge. The label width is reduced accordingly to avoid overlap.
- If the component provides a description (`getDescription()`), an information button (`info.png`) is added, tinted using the theme’s checkbox checkmark color, and placed next to any extra button.
- The main label (`TranslatedLabel`) is left-aligned with a 30-point indent and limited to the computed `labelSize` so long descriptions wrap gracefully.
- Theme colors (foreground text and checkbox accent) are fetched from `ThemeManager` to maintain consistent styling.
- Adding the toggler or extra buttons automatically registers them with the menu node, so no additional touch handling setup is required after initialization.
```