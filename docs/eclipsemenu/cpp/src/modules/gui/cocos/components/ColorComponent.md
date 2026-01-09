# init

```markdown
# `init`

## Overview
Initializes the `BaseComponentNode` (or derivative) UI element responsible for showing a color picker for a component, its label, and optional description helper. The method configures the control’s size, sets a unique identifier, instantiates a `ColorPicker` bound to the component’s current value, and displays contextual UI elements (label and info button) based on the component’s metadata.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `width` | `float` | Desired full width of the component node. Used to size the menu background and to calculate available space for the label and auxiliary controls. |

## Returns
| Type | Description |
| --- | --- |
| `bool` | `true` if initialization succeeds; `false` if the base `CCMenu` initialization fails, aborting the setup. |

## Exceptions / Errors
- No explicit exceptions are thrown by this function. However, the function may early-return `false` if `CCMenu::init()` fails, which means the node remains uninitialized and should not be used.

## Notes
- Sets a unique ID using the underlying component’s identifier so that UI elements can be referenced and styled consistently.
- Creates a `ColorPicker` button that reflects the component’s current value and opacity support state; color selection updates both the component and triggers its callback.
- Adds the color button to the left anchor point with a fixed offset, ensuring consistent layout.
- Adjusts label space dynamically: if the component exposes a description, an info button is created (scaled `info.png` sprite) and positioned at the right, reducing available label width by 15 units to avoid overlap.
- The label is a `TranslatedLabel`, constrained to a single line (with a minimum scale of 0.25) and anchored to the left to line up with the picker.
- The method assumes `m_component` and other members are already valid; results are undefined if called in an invalid object state.

## Examples

### Example 1: Initializing a node with a wide layout
```cpp
auto component = std::make_shared<ColorComponent>(/* ... */);
auto node = ComponentNode::create(component);
if (node->init(240.f)) {
    node->setPosition({100.f, 200.f});
    parentLayer->addChild(node);
}
```
This constructs a component node for a color selection UI and adds it to a parent layer. The `init` call reserves a width of 240 units, leaving ample space for the color button and label.

### Example 2: Initializing a node with description metadata
```cpp
component->setDescription("Select the ambient tint.");
auto node = ComponentNode::create(component);
if (node->init(180.f)) {
    // Description button will be created automatically because the component has a description.
    node->setVisible(true);
    layer->addChild(node);
}
```
Because the component includes a description string, the method adds an info button beside the label. The layout adapts by shrinking the label width so both the label and info icon fit within the 180-unit width.

```

# init

```markdown
# `init`

## Overview
Initializes the component node to display a color picker control alongside its label and optional description trigger. This method configures the menu container, assigns a unique identifier, lays out the color selection button, conditionally adds an information icon for descriptions, and places the localized label describing the component. It is typically invoked during the node's creation lifecycle to prepare the UI elements before the node is added to a scene.

## Parameters
| Name   | Type  | Description |
|--------|-------|-------------|
| `width` | `float` | The total width, in points, allocated for the component node. This value is used to size the container and to compute spacing for the control elements. |

## Returns
| Type | Description |
|------|-------------|
| `bool` | `true` if initialization succeeds; `false` if the base `CCMenu::init()` call fails. |

## Exceptions/Errors
- The function has no explicit exception handling. However, failure of `CCMenu::init()` prevents further setup and results in `false` being returned to signal initialization failure.

## Examples

### Example 1: Initializing a component node with a fixed width
```cpp
auto colorComponentNode = ComponentNode::create(component);
if (colorComponentNode && colorComponentNode->init(220.f)) {
    rootLayer->addChild(colorComponentNode);
}
```
This example constructs the node and initializes it with a width of `220` points. The caller ensures the node is only added to the scene after successful initialization.

### Example 2: Creating a dynamic layout based on parent width
```cpp
float availableWidth = parentLayer->getContentSize().width - 40.f;
auto colorComponentNode = ComponentNode::create(component);
if (colorComponentNode && colorComponentNode->init(availableWidth)) {
    colorComponentNode->setPosition({20.f, yPosition});
    parentLayer->addChild(colorComponentNode);
}
```
Here, the node width is derived from the parent layer’s content size to maintain consistent margins.

## Notes
- The method immediately assigns an ID using the pattern `"color-{componentId}"`, which relies on `m_component` being valid and having an accessible identifier.
- A `ColorPicker` child is created using the component’s current color value and opacity configuration. When the user selects a new color, the component’s stored value and associated callback are both updated.
- If the component has a non-empty description, an information icon is added to the right side. Clicking the icon triggers `BaseComponentNode::openDescriptionPopup`.
- The label for the component uses `TranslatedLabel` to support localization and limits its width dynamically (subtracting space consumed by the info button if present).
- Anchors and offsets are carefully chosen so the color button sits near the left edge (with padding) and the label is positioned next to it without overlapping other UI elements.