# init

# `init`

```cpp
bool init(float width);
```

---

## Overview

Initializes the UI node for a numeric toggle component, laying out an optional info‑button, a localized title label, and a numeric text input field. This setup method must be called (and return `true`) before using the node in a scene. Under the hood, it invokes the base `CCMenu::init()`, computes dynamic label/text‑input sizes based on the provided width, and wires up all child nodes (info icon, label, input).

---

## Parameters

| Name   | Type   | Description                                                                                   |
| :----- | :----- | :-------------------------------------------------------------------------------------------- |
| `width`  | `float` | The total width (in points/pixels) to allocate for the node’s content– used to compute child layouts and sizes. |

---

## Returns

| Type    | Description                                                                              |
| :------ | :--------------------------------------------------------------------------------------- |
| `bool`  | `true` if initialization succeeds; `false` if the base `CCMenu::init()` call fails.      |

---

## Exceptions / Error Handling

- **Base Init Failure**  
  If `CCMenu::init()` returns `false`, `init(float)` will immediately return `false`, indicating that the node did not initialize properly.

- **Undefined Behavior**  
  This method assumes that `m_component` is already set to a valid component instance before calling `init()`. A null or invalid `m_component` may lead to crashes or undefined behavior.

> **Note:** This function does not throw C++ exceptions by design. All failure cases are signaled via the boolean return value.

---

## Usage Examples

### Example 1: Basic Initialization and Scene Addition

```cpp
// Assume `MyNumericToggleNode` is a subclass that holds a valid m_component.
auto numericNode = MyNumericToggleNode::create();
if (!numericNode->init(240.0f)) {
    CCLOG("Failed to initialize numeric toggle node");
    return nullptr;
}

// Position and add to your layer or scene
numericNode->setPosition({ 50.f, 200.f });
this->addChild(numericNode);
```

### Example 2: Handling Info‑Button (Component with Description)

```cpp
// Prepare a component that has a description to enable the info‑icon.
auto component = std::make_shared<Component>();
component->setId("volume");
component->setTitle("Master Volume");
component->setDescription("Adjusts the overall audio volume in the game.");

// Create and initialize the node with enough width to show label, icon, and input.
auto volumeToggle = NumericToggleNode::createWithComponent(component);
if (volumeToggle->init(300.0f)) {
    // Show it centered horizontally at Y = 150
    volumeToggle->setPosition({ CCDirector::sharedDirector()->getWinSize().width / 2, 150.f });
    this->addChild(volumeToggle);
} else {
    CCLOG("Unable to initialize volume toggle node");
}
```

---

## Notes

- **Dynamic Label Sizing**  
  The title label’s maximum width is computed as `width * 0.6f - 35.f`, minus an extra `15.f` if an info‑button is added. This ensures the label and icon never overlap.

- **Info‑Button**  
  An info icon (`info.png`) is only added if `m_component->getDescription()` is non‑empty. Clicking it triggers `BaseComponentNode::openDescriptionPopup()`.

- **Localized Title**  
  Uses `TranslatedLabel::create(...)` to automatically pull the localized string based on `m_component->getTitle()`.

- **Numeric Input Restrictions**  
  The text input is constrained to digits and the period (`.`) only:
  ```cpp
  m_textInput->getInputNode()->setAllowedChars(".0123456789");
  ```
  It initializes its content to the component’s current float value via `fmt::to_string(m_component->getValue())`.

- **Anchors & Scaling**  
  - Info‑button and text‑input are right‑anchored to allow flexible resizing.  
  - The entire node height is fixed at `28.f`.  
  - Sprites and input are scaled (`0.35f` for the icon, `0.85f` for the input) to fit neatly within that height.

- **Delegate**  
  The text input’s delegate is set to `this`, so your class must implement the corresponding `TextInputDelegate` interface to handle edits or commit events.

---

> **Tip:** Because `init()` returns a boolean, you can safely chain it in a `create()` factory method to ensure fully initialized objects before exposing them to the rest of your code.

# init

# `init`

Initializes the numeric toggle component’s UI elements (label, optional info‑button, text input) and configures their layout based on a given width.

---

## Overview

The `init` method sets up a horizontally laid‑out toggle component with:

- A unique ID based on the underlying data component.
- A fixed content size (height = 28 px) and a variable width.
- An **info** button (if the component has a description) that opens a popup.
- A localized label displaying the component’s title, with width-limiting.
- A numeric text input pre-filled with the component’s current value, restricted to digits and decimal points.

This method must be called (and return `true`) before the node can be displayed or added to a parent.

---

## Function Signature

```cpp
bool init(float width);
```

---

## Parameters

| Name    | Type    | Description                                                                                               |
|---------|---------|-----------------------------------------------------------------------------------------------------------|
| `width` | `float` | The total width (in points/pixels) to allocate for this toggle component.                                 |

---

## Returns

| Return Type | Description                                                                           |
|-------------|---------------------------------------------------------------------------------------|
| `bool`      | `true` if initialization succeeded; `false` if the underlying `CCMenu::init()` failed. |

---

## Errors / Exceptions

- **Failure of base initialization**:  
  If `CCMenu::init()` returns `false`, `init()` will immediately return `false` and no UI elements will be created.
- **Missing Sprite Frame**:  
  If the `"info.png"` frame is not found in the sprite cache when creating the info‑button, Cocos2d-x may assert or log an error depending on build settings.
- **Invalid Component Pointer**:  
  This method assumes `m_component` is a valid, non-null pointer. Calling `getId()`, `getTitle()`, `getDescription()`, or `getValue()` on a null pointer will result in undefined behavior.

---

## Detailed Behavior

| Step                                         | Action                                                                                                              |
|----------------------------------------------|---------------------------------------------------------------------------------------------------------------------|
| **1. Base Initialization**                   | Call `CCMenu::init()`. If it fails, return `false`.                                                                 |
| **2. ID & Content Size**                     | - Assign a unique ID: `"toggle-<componentId>"`.<br>- Set node content size to `(width, 28.f)`.                      |
| **3. Info Button (optional)**                | If `m_component->getDescription()` is non-empty:<br>• Create an `"info.png"` sprite scaled to 0.35.<br>• Wrap it in a `CCMenuItemSpriteExtra` that calls `openDescriptionPopup` on press.<br>• Color it with the theme’s checkbox‑checkmark color.<br>• Add it to the right side (offset −10 px).<br>• Shrink the available label width by 15 px. |
| **4. Title Label**                           | • Create a localized `TranslatedLabel` with `m_component->getTitle()`.<br>• Anchor left-center, limit its width to `(labelSize, 1.f, 0.25f)`.<br>• Add it to the left side (offset +15 px). |
| **5. Numeric Text Input**                    | • Create a `geode::TextInput` (width 120 px) with the same title as placeholder.<br>• Center‑anchor it, restrict allowed chars to `"0123456789."`.<br>• Set delegate to `this` and initial text to the component’s current value.<br>• Scale the input to 85% and place it on the right side (offset −70 px). |
| **6. Finalize**                              | Return `true` to signal successful initialization.                                                                  |

---

## Examples

### Example 1: Standard Width Initialization

```cpp
// Inside a custom UI layer or scene:
auto numericToggle = MyNumericToggleNode::create();
if (!numericToggle || !numericToggle->init(250.f)) {
    CCLOG("Failed to initialize numeric toggle");
    return false;
}
numericToggle->setPosition({ 50.f, 200.f });
this->addChild(numericToggle);
```

### Example 2: Adding to a Scrollable Settings Pane

```cpp
// Suppose 'settingsPane' is a vertically scrolling container:
float paneWidth = settingsPane->getContentSize().width - 20.f; // leave some padding
auto volumeComponent = new VolumeComponent(/*…*/);
auto volumeToggle = VolumeToggleNode::create(volumeComponent);

if (!volumeToggle->init(paneWidth)) {
    // handle error, e.g., fallback to default width or skip
    CCLOGWARN("Volume toggle UI failed to init, skipping.");
} else {
    // Space items by 40 px vertically
    volumeToggle->setPosition({ 10.f, -currentY });
    settingsPane->addChild(volumeToggle);
    currentY += 40.f;
}
```

---

## Notes

- **Layout Magic Numbers**:  
  - Height of the component is hard‑coded to `28.f`.  
  - Horizontal padding: `15.f` on the left for the label, `-70.f` (input) and `-10.f` (info button) on the right.  
  - The optional info button consumes an extra `15.f` from the label’s width.
- **Localization & RTL**:  
  Uses `TranslatedLabel` to support multiple languages; ensure titles are localized in resource files.
- **Theming**:  
  Info-button color is driven by `ThemeManager::get()->getCheckboxCheckmarkColor()`. Update the theme to recolor all info icons instantly.
- **Input Validation**:  
  The `geode::TextInput` restricts allowed characters to digits and the dot (`.`), making it suitable for floating‑point values only.
- **Delegate**:  
  The node itself (`this`) acts as the delegate for `TextInput`; implement the corresponding delegate callbacks to react to text changes or submission.
- **Error Handling**:  
  Always check the return value of `init()`—especially in debug builds where missing resources or invalid sprite frames can cause assertions.