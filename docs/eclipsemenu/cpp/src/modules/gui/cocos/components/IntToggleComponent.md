# init

# `init`

Initializes the toggle component’s UI elements—including the switch, label, optional info button, and numeric text input—setting their positions, sizes, anchors, and initial states based on the associated component data.

---

## Overview

`init` is responsible for constructing and laying out all child nodes needed for a toggle-like UI control:
- **Toggle switch** (checkmark/empty state) that reflects and updates the component’s boolean state.  
- **Title label** with automatic ellipsis/clipping based on available width.  
- **Info button** (optional) that appears if the component has a description, allowing users to open a description popup.  
- **Numeric text input** for directly editing the component’s numerical value.  

It also applies theming (colors, fonts, scales) via the global `ThemeManager` and anchors each element relative to the left or right edges of the control.

---

## Signature

```cpp
bool init(float width);
```

### Parameters

| Name   | Type    | Description                                                                                 |
| ------ | ------- | ------------------------------------------------------------------------------------------- |
| width  | `float` | The total width (in points) allocated for this toggle component’s content and child nodes. |

### Returns

| Type     | Description                                                                 |
| -------- | --------------------------------------------------------------------------- |
| `bool`   | `true` if initialization and layout succeeded; `false` if base class setup failed. |

---

## Errors / Failure Modes

- **Base initialization failure**: If `CCMenu::init()` returns `false`, this function immediately returns `false` and no UI elements are created.
- **Resource loading failures** (e.g., missing sprite frames, fonts): Cocos2d-x may log errors or assert—these are not explicitly caught here, so missing assets could lead to silent failures or crashes depending on your environment.

---

## Usage Examples

### Example 1: Basic Toggle Initialization

```cpp
// Assume `myComponent` is a valid pointer to a component with ID, title, state, etc.
auto toggleNode = new ToggleComponentNode(myComponent);
if (toggleNode->init(200.0f)) {
    // Position and add to the scene
    toggleNode->setPosition({ 100.f, 300.f });
    this->addChild(toggleNode);
} else {
    CCLOG("Failed to initialize ToggleComponentNode");
    toggleNode->release();
}
```

### Example 2: Embedding in a Settings Panel

```cpp
// Within a SettingsLayer subclass
float panelWidth = getContentSize().width - 40.0f;  // margin on both sides
auto volumeToggle = new ToggleComponentNode(volumeComponent);
if (volumeToggle->init(panelWidth)) {
    // Stack toggles vertically
    volumeToggle->setPosition({ 20.f, currentY });
    this->addChild(volumeToggle);
    currentY -= 50.0f; // move down for next control
} else {
    CCLOGERROR("Could not create volume toggle control");
    volumeToggle->release();
}
```

---

## Notes

- **Theming**: Retrieves the current `ThemeManager` to style checkmark colors, foreground text, and info‑button tint.
- **Anchors & Positions**:
  - Toggle switch is anchored at left (+15 px offset).
  - Info button (if shown) is anchored at right (–10 px offset).
  - Title label is anchored left with a 30 px offset.
  - Numeric text input is anchored right (–70 px offset).
- **Label Width Calculation**: 
  ```cpp
  float labelSize = (width * 0.6f) - 35.f;
  if (descriptionExists) labelSize -= 15.f;
  ```
  Ensures enough space remains for the toggle, info icon, and input field.
- **Info Button**: Only created if `m_component->getDescription().empty() == false`; clicking it invokes `openDescriptionPopup`.
- **Text Input**:
  - Fixed width of 120 px.
  - Allows only digits and decimal point (`".0123456789"`).
  - Initializes to the component’s current numeric value.
  - Delegate is set to `this` (the control must implement the appropriate input delegate interface).
- **Lambda Toggle Callback**: Flips the component’s boolean state, updates it, and triggers any registered callbacks (`m_component->triggerCallback()`).
- **Resource Requirements**:
  - `"checkmark.png"` sprite frame
  - `"info.png"` sprite frame
  - `"font_default.fnt"` bitmap font
  - `createToggler`, `createButton`, `TranslatedLabel`, and `geode::TextInput` factories/utilities available.

---

**Ensure** that the underlying `m_component` pointer and any required delegates are valid _before_ calling `init()`, and that your project’s resource cache contains the sprite frames and fonts referenced above. Failure to meet these prerequisites may result in incomplete UI setup or runtime errors.

# init

```markdown
## `init`

### Overview
Initializes the component node by setting up its toggle switch, optional info‑button (for descriptions), title label and numeric text input, then lays them out within the specified width. This method ties each UI element to the underlying `m_component`—synchronizing its state, title, description and numeric value—and applies theming rules from `ThemeManager`. Returning `true` indicates successful setup; returning `false` aborts further use of the node.

### Parameters

| Name    | Type    | Description                                                                                   |
|:-------:|:-------:|:----------------------------------------------------------------------------------------------|
| `width` | `float` | Total horizontal space (in points) allocated for this node’s UI elements (toggle, label, input). |

### Returns
**`bool`**  
- `true` if initialization succeeded (i.e. `CCMenu::init()` returned `true` and all UI elements were created).  
- `false` if the base class initialization failed, causing the node to abort setup.

### Exceptions / Errors
- **Base initialization failure**  
  If `CCMenu::init()` returns `false`, this method immediately returns `false` and does not add any child nodes.
- **Invalid `m_component`**  
  The implementation assumes `m_component` is a valid, non-null pointer with properly initialized ID, title, description, state and value. If `m_component` is null or contains invalid data, undefined behavior or crashes may occur.
- **Missing SpriteFrame names**  
  Relies on `"checkmark.png"` and `"info.png"` being loaded in the sprite frame cache. If these frames are missing, the corresponding nodes will be null, potentially leading to runtime errors.
- **`createButton` failures**  
  Assumes `createButton(...)` returns a valid `CCNode*`. Passing an invalid sprite name into `createButton` may lead to null pointers or assertion failures downstream.

### Examples

#### Example 1: Standard toggle + label + input (with description)
```cpp
// 1. Create a component that has a boolean state, a numeric value, and a description.
auto volumeComponent = new NumericToggleComponent(
    "Master Volume",     // title
    /*initialState=*/true,
    /*initialValue=*/0.75f,
    /*description=*/"Controls the global music and SFX volume level."
);

// 2. Instantiate the node and bind the component.
auto volumeNode = new BaseComponentNode(volumeComponent);

// 3. Initialize with a total width of 300 points and add it to the scene.
if (volumeNode->init(300.f)) {
    volumeNode->setPosition({ 50.f, 400.f });
    this->addChild(volumeNode);
} else {
    CCLOG("Failed to initialize volume component node");
}
```

#### Example 2: Simplified toggle + label + input (no description)
```cpp
auto fpsComponent = new NumericToggleComponent(
    "Show FPS Counter",
    /*initialState=*/false,
    /*initialValue=*/60.0f,
    /*description=*/""    // Empty description → no info‑button is shown.
);
auto fpsNode = new BaseComponentNode(fpsComponent);

if (fpsNode->init(240.f)) {
    fpsNode->setPosition({ 20.f, 320.f });
    this->addChild(fpsNode);
}
```

#### Example 3: Customizing width for longer labels
```cpp
auto longLabelComponent = new NumericToggleComponent(
    "Enable Developer Console",
    /*initialState=*/false,
    /*initialValue=*/0.0f,
    /*description=*/"Opens a debugging console overlay at runtime."
);
auto consoleNode = new BaseComponentNode(longLabelComponent);

// Increase width to accommodate longer title and input field
if (consoleNode->init(360.f)) {
    consoleNode->setPosition({ 30.f, 200.f });
    this->addChild(consoleNode);
}
```

### Notes
- **Prerequisite**: `m_component` must be assigned to a valid component instance _before_ calling `init()`. The component drives all titles, descriptions, states and values.
- **Theming**: Colors for the checkbox, label text and info‑icon are fetched once from `ThemeManager::get()`. If you change the theme at runtime, you must recreate or explicitly update these nodes to reflect new colors.
- **Toggle creation**: Internally uses `createToggler(onSprite, offSprite, callback)`. Override or extend `createButton(...)` to supply custom on/off sprites.
- **Layout logic**:  
  - The leftmost toggle is offset by 15 points.  
  - The info‑button (if present) sits at the right edge (–10 pt) and shrinks available label width by 15 pt.  
  - The title label’s maximum width is computed as `(width * 0.6) – 35 – (info?15:0)`.  
  - The numeric input is anchored to the right (–70 pt) and scaled to 0.85.
- **Text input restrictions**: Only digits `0–9` and the decimal point `.` are allowed. The node sets itself as the input delegate—implement `TextInputDelegate` methods to respond to changes.
- **Touch handling**: All interactive elements (`CCMenuItemTogglerPro`, `CCMenuItemSpriteExtra`) are children of the `CCMenu` base, so ensure no other menu layers block touches.
- **Lifecycle**: Ownership of child nodes follows Cocos2d-x conventions—once added as children of this menu, their lifetimes are managed by the scene graph.
```