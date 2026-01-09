# init

```markdown
# `init`

## Overview
Initializes the toggle component node UI by configuring its layout, label, optional description icon, and associated text input. This method prepares the node for display in the settings panel by binding it to the underlying component metadata, sizing it appropriately, and wiring up user interaction elements.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `width` | `float` | Total width assigned to the node. This value is used to size the menu, label, and text input fields to create a balanced layout. |

## Returns
| Type | Description |
| --- | --- |
| `bool` | `true` if the node was initialized successfully; `false` if base `CCMenu` initialization failed or any other prerequisite setup could not be completed. |

## Exceptions / Errors
- Returns `false` if `CCMenu::init()` fails. No exceptions are thrown explicitly.
- Relies on the component’s state (title, description, value); missing data will make fields empty but does not raise errors.

## Examples

### Example 1: Standard toggle initialization
```cpp
auto node = new ToggleComponentNode(component);
if (node->init(400.0f)) {
    container->addChild(node);
}
```
*Initializes a toggle node at 400 pixels wide for display in a settings container.*

### Example 2: Custom width with description icon
```cpp
auto node = new ToggleComponentNode(componentWithDescription);
node->init(320.0f); // Displays info icon and text input, adjusting label size accordingly
```
*Creates a compact toggle node that includes an informational button if the component provides a description.*

## Notes
- The method sets a unique identifier for the node using the component’s ID (`toggle-{id}`).
- The content size height is fixed at 28 pixels to match the control styling.
- Label width is dynamically adjusted based on the presence of the description/info button; the method ensures consistent spacing between the icon, text label, and input field.
- The text input is centered on the right side and scaled to 85% of its native size for alignment with other UI elements.
- `m_textInput` delegates to the current object (`this`), so the class must implement the relevant input delegate interface to handle text changes.
- This method must be called only once; calling it multiple times on the same node instance may lead to duplicate child nodes.

# init

```markdown
# `init`

## Overview
Initializes the toggle component’s node layout by configuring its size, label, optional info button, and text input control. The function sets up a horizontal layout that mixes descriptive text with an editable field, ensuring consistent styling and anchoring within the parent menu node.

## Parameters
- `float width`  
  The total horizontal space allocated to the node. This value is used to calculate the relative sizing of the label and the text input entry.

## Returns
- `bool` – Returns `true` when the initialization succeeds. If the parent `CCMenu` initialization fails (`CCMenu::init()` returns `false`), the function returns `false`, indicating that the node was not created.

## Exceptions / Errors
- None thrown explicitly.
- Failure to initialize the base `CCMenu` results in a `false` return value.

## Examples

### Example 1: Standard Initialization
```cpp
auto node = ToggleComponentNode::create(component);
if (node && node->init(300.f)) {
    // Node successfully initialized with a total width of 300
    myParentLayer->addChild(node);
}
```

### Example 2: Wide Layout for Long Labels
```cpp
auto wideNode = ToggleComponentNode::create(component);
if (wideNode->init(500.f)) {
    wideNode->setPosition({20.f, 400.f});
    layer->addChild(wideNode);
}
```

## Notes
- The node automatically creates an info button when the associated component has a non-empty description. This button opens a description popup and is right-aligned with a small offset.
- The label width is dynamically reduced when the info button is present to keep spacing consistent.
- Label and text input anchors are set to ensure proper alignment within the available width; the text input receives a custom delegate and is scaled to 85% for aesthetic balance.
- `labelSize` and `inputWidth` calculations ensure the combined width matches the supplied `width`, with fixed paddings applied to avoid overlap.
- The function depends on `m_component`, so it should be called only after `m_component` is assigned.