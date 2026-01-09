# init

# `init`

```cpp
bool init(float width);
```

---

## Overview

Initializes the component’s UI elements—including an optional info button, a translated text label, and a numeric-only text input—within a fixed height and the specified total width. This method must be called after constructing a `CCMenu`-derived node to set up its internal layout and interactivity.

---

## Parameters

| Parameter | Type    | Description                                                                                          |
|:---------:|:-------:|:-----------------------------------------------------------------------------------------------------|
| `width`   | `float` | The total width, in points, allocated for this component’s horizontal layout (info button + label + input). |

---

## Returns

| Return Type | Description                                                                                    |
|:-----------:|:-----------------------------------------------------------------------------------------------|
| `bool`      | `true` if the initialization and child-node setup succeeded; `false` if the underlying `CCMenu` failed to initialize. |

---

## Errors / Failure Conditions

- **Base Initialization Failure**  
  If the call to `CCMenu::init()` fails, `init` will immediately return `false` and no child nodes will be added.
- **Invalid Component Data**  
  Although not explicitly checked here, passing in a `m_component` with invalid or empty IDs/titles may lead to incorrect UI or formatting results (e.g., zero-length labels).

_No exceptions are thrown by this function._

---

## Examples

Below are two practical usage examples demonstrating how to integrate and initialize this `init` method in a custom node.

### Example 1: Adding to a Settings Panel

```cpp
// Assuming `MyNumericComponentNode` inherits from the class that defines init().
auto numericNode = MyNumericComponentNode::create(myComponentPtr);
if (numericNode && numericNode->init(280.0f)) {
    // Position it vertically in a settings menu
    numericNode->setPosition({ 20.0f, 150.0f });
    settingsMenu->addChild(numericNode);
} else {
    CCLOG("Failed to initialize numeric component node");
}
```

### Example 2: Dynamically Resizing on Device Rotation

```cpp
void MyLayer::onOrientationChanged(float newWidth) {
    // Recalculate layout for all numeric components in this layer
    for (auto child : this->getChildren()) {
        if (auto numNode = dynamic_cast<MyNumericComponentNode*>(child)) {
            numNode->removeAllChildren();
            if (!numNode->init(newWidth - 40.0f)) {
                CCLOG("Re-init failed after rotation, width=%.1f", newWidth);
            }
        }
    }
}
```

---

## Notes

1. **Base Class Dependency**  
   This method assumes the class inherits from `CCMenu` (or a similar Cocos2d-x menu class) and calls `CCMenu::init()` as its first step.

2. **Component Data (`m_component`)**  
   - `m_component` must be a valid pointer/reference to an object providing:
     - `getId()` → unique identifier string for this component.
     - `getTitle()` → the label text shown next to the input.
     - `getDescription()` → optional help text. If non-empty, an “info” button will be displayed.
     - `getValue()` → numeric value used to seed the text input’s initial string.

3. **Layout Calculation**  
   - The total height is fixed at 28 points.
   - Label width is calculated as `0.6 × width − 35` (further reduced by 15 if an info button is present).
   - The text input is anchored to the right side with a 70pt inset and scaled to 85%.

4. **Info Button**  
   - Only added if `m_component->getDescription()` is non-empty.
   - Uses `CCSprite` frame `"info.png"` scaled to 0.35×, tinted with the current theme’s checkbox checkmark color.
   - Tapping it invokes `BaseComponentNode::openDescriptionPopup()`.

5. **Text Input**  
   - Created with a fixed width of 120 pt and a default font (`"font_default.fnt"`).
   - Restricted to digits (`"0123456789"`) and delegates events back to `this`.
   - Pre-populated using `fmt::to_string(m_component->getValue())`.

---

_By following this initialization routine, you ensure a consistent, theme-aware layout for numeric input components within your Cocos2d-x/Geode-based UI._

# init

# `init`

---

## Overview

Initializes the toggle-style component node with a specified width. This function sets up the visual layout and interactive elements—such as an optional information button (if the underlying component has a description), a localized title label, and a numeric text input field—within a horizontal menu container. It must be called after the base class (`CCMenu`) initialization and requires that the internal `m_component` pointer is already valid.

---

## Prototype

```cpp
bool init(float width);
```

---

## Parameters

| Name    | Type   | Description                                                                                                                                          |
|:--------|:-------|:-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `width` | `float`| The total width of the toggle component node. This value determines the horizontal space allocated for the label, info‑button (if any), and text input. |

---

## Returns

| Type    | Description                                                                                                                                                         |
|:--------|:--------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `bool`  | **`true`** if initialization succeeds; **`false`** if the base menu (`CCMenu::init()`) fails. In the latter case, no child nodes are created or added.           |

---

## Errors / Exceptions

- **Base Initialization Failure**  
  If `CCMenu::init()` returns `false`, this method immediately returns `false` to signal that the node is not usable.
- **Preconditions**  
  - `m_component` **must** point to a valid component object with accessible `getTitle()`, `getDescription()`, and `getValue()` methods.  
  - A missing or invalid `m_component` will lead to undefined behavior (e.g., null‑pointer dereference).
- **Cocos2d Exceptions**  
  Creation of sprites or labels may assert/fail if resources (e.g., `"info.png"`, `"font_default.fnt"`) are missing from the loaded sprite frames or font cache.

---

## Detailed Behavior

1. **Base Class Initialization**  
   - Calls `CCMenu::init()`. Returns `false` on failure.
2. **Node Identification & Sizing**  
   - Assigns a unique ID (`toggle-<componentId>`) via `setID()`.
   - Sets the node’s content size to `(width, 28.f)`.
3. **Optional “Info” Button**  
   - If `m_component->getDescription()` is non‑empty:
     - Creates an info icon sprite (`"info.png"`), scales it, and wraps it in a `CCMenuItemSpriteExtra`.
     - Positions the button on the right edge (with a small offset) and tints it to match the theme.
     - Reduces the available space for the label by 15px.
4. **Title Label**  
   - Creates a `TranslatedLabel` from `m_component->getTitle()`.
   - Limits its width to the computed label area and positions it on the left side with padding.
5. **Numeric Text Input**  
   - Creates a `geode::TextInput` with a fixed width of 120px.
   - Restricts input to digits (`"0123456789"`), sets the delegate for event callbacks, and initializes its string to the component’s current numeric value.
   - Scales and anchors the input field, then positions it on the right side (with a slight left offset).
6. **Completion**  
   - Returns `true` after successfully adding all child elements.

---

## Examples

### Example 1: Basic Initialization in a Custom Component Node

```cpp
class NumericToggleNode : public BaseComponentNode {
public:
    static NumericToggleNode* create(MyComponent* component, float width) {
        auto ret = new NumericToggleNode(component);
        if (ret && ret->init(width)) {
            ret->autorelease();
            return ret;
        }
        delete ret;
        return nullptr;
    }

    bool init(float width) {
        // Ensure m_component was set in constructor
        return BaseComponentNode::init(width);
    }
};

// Usage:
auto toggleNode = NumericToggleNode::create(myNumericComponent, 300.0f);
if (!toggleNode) {
    // Handle initialization failure (e.g., missing resources or invalid component)
}
parentNode->addChild(toggleNode);
```

### Example 2: Embedding in a Settings Panel

```cpp
// Assuming SettingsLayer is a CCLayer subclass
void SettingsLayer::addNumericSetting(MyComponent* component) {
    constexpr float panelWidth = 350.0f;
    auto settingNode = NumericToggleNode::create(component, panelWidth);

    if (!settingNode) {
        CCLOG("Failed to initialize setting node for component %s", 
              component->getId().c_str());
        return;
    }

    settingNode->setPosition({20, this->getContentSize().height - 50 - m_offsetY});
    this->addChild(settingNode);
    m_offsetY += 40;  // Move down for next setting
}
```

---

## Notes

- **Resource Dependencies**  
  - Sprite frame `"info.png"` must be preloaded into the `CCSpriteFrameCache`.  
  - Bitmap font `"font_default.fnt"` needs to be available in the `CCLabelBMFont` cache.
- **Layout Constants**  
  - The node height is fixed at **28px**.  
  - The info button scale (`0.35f`) and label/text input offsets (`±15px`, `-70px`) are tuned for a consistent UI appearance.
- **Input Handling**  
  - The text input only accepts numeric characters. If you need to handle decimal points or negatives, adjust `setAllowedChars()` accordingly.
  - This node sets itself as the delegate for text input events—override relevant callbacks (e.g., `onTextChanged`) in your subclass if you need custom behavior.
- **Localization**  
  - `TranslatedLabel` automatically picks the localized string for the component’s title. Ensure your translation files are up‑to‑date for proper display.  

---

*End of Documentation*