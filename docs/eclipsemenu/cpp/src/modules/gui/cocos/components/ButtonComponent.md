# init

# `init`

## Overview

Initializes the `ButtonComponentNode` with a themed background sprite and translated label, configures layout metrics, and registers a toggle callback. This method prepares the node for use as a UI button with consistent styling drawn from the current theme and ensures internal state such as size, scale multiplier, and identifier are set appropriately.

## Parameters

| Name  | Type  | Description |
|-------|-------|-------------|
| `width` | `float` | The target width of the button in points. Internally, 90% of this width is used for the background sprite and layout, ensuring padding around the contents. |

## Returns

- `bool`: Returns `true` if initialization succeeds and the node is ready for use; otherwise `false`. Failure typically occurs if required assets (background sprite or label) or the base `CCMenuItemSpriteExtra` initialization cannot be created.

## Exceptions / Errors

- No C++ exceptions are thrown explicitly, but initialization can fail if:
  - The background sprite (`square.png`) cannot be loaded.
  - The translated label creation fails.
  - The `CCMenuItemSpriteExtra::init` call (base class initialization) returns `false`.
- In any of these failure cases, the method returns `false`, signaling that the object should not be used.

## Examples

### Example 1: Basic initialization for a standard width

```cpp
auto button = ButtonComponentNode::create(component);
if (button && button->init(200.0f)) {
    // Safe to add to scene; the node now has a background, label, and toggle callback
    scene->addChild(button);
}
```

### Example 2: Initializing within a layout-managed container

```cpp
float containerWidth = 320.0f;
auto button = ButtonComponentNode::create(component);
if (button && button->init(containerWidth)) {
    button->setAnchorPoint({0.5f, 0.5f});
    button->setPosition({containerWidth / 2.f, 40.f});
    layout->addChild(button);
}
```

## Notes

- The method fetches the current `ThemeManager` to apply the correct foreground and background colors to the button, ensuring consistent theming.
- Actual visual width is reduced to `width * 0.9f` to leave a margin when placed in layouts.
- The background sprite uses a 9-slice (`CCScale9Sprite`) from `square.png` with a predefined cap inset, allowing it to scale without distortion for different widths.
- The label is centered on the background using `geode::Anchor::Center`.
- The toggle callback (`ButtonComponentNode::toggled`) is bound with `menu_selector`, enabling selection events when the button is activated.
- The node’s content size, background position, and scale multiplier are set to provide consistent interaction size and animation effects.
- An ID string is generated using the component’s ID (`"button-<component-id>"`), which may be used for accessibility or debugging.

# init

```markdown
## `init`

Initializes the button component node by creating its visual contents, applying theme colors, and configuring interaction behavior.

### Overview
`init` sets up the button by creating a background sprite and translated label, applying the current theme colors, and configuring the menu item for toggling interactions. It ensures the node matches the intended width and stores metadata (such as the node ID and internal scale multiplier) once the graphical elements are successfully created and initialized.

### Parameters

| Name  | Type   | Description |
|-------|--------|-------------|
| `width` | `float` | Available width for the button node before internal scaling (only 90% of this value is used for layout). |

### Returns
| Return Type | Description |
|-------------|-------------|
| `bool` | `true` if all graphical elements are created and initialized correctly; `false` otherwise (e.g., if sprite or label creation fails or the base menu initialization fails). |

### Exceptions / Errors
- The function does not throw exceptions.
- It may return `false` when:
  - `TranslatedLabel::create` or the background sprite fails to instantiate.
  - The base class `CCMenuItemSpriteExtra::init` fails (which can happen if the sprite setup or menu selector registration fails).

### Examples

```cpp
auto buttonNode = ButtonComponentNode::create(someComponent);
if (!buttonNode->init(200.0f)) {
    GDConsole::fatal("Failed to initialize button node");
}
```

```cpp
// Adjust width before passing in to match layout constraints:
float availableWidth = parentLayer->getContentSize().width * 0.75f;
if (!buttonNode->init(availableWidth)) {
    // fallback logic (disable the button, log error, etc.)
}
```

### Notes
- The method multiplies the provided width by 0.9 to leave padding before setting the background sprite size.
- Theme colors are retrieved from the globally accessible `ThemeManager` and applied to the button background and label.
- A `CCScale9Sprite` with `"square.png"` is used for the button background, ensuring scalable corners.
- The method adds the label centered inside the background and hands off the sprite to the `CCMenuItemSpriteExtra` initializer for menu handling.
- `this->m_scaleMultiplier` is set to `1.1f` to enable scaling effects during interaction (likely handled elsewhere).
- The node ID is set using a formatted string (`"button-{componentId}"`) for easier identification in UI hierarchies.
- Caller must ensure `m_component` and its data are valid before calling `init`.
```