# init

# `ColorPicker::init`

## Overview
Initializes the `ColorPicker` menu item with a visual representation of the provided color and prepares it to report changes via a callback. This method configures the internal state such as whether the alpha channel is used, stores the callback for color updates, creates a scaled `ColorChannelSprite` to display the selected color, and initializes the underlying `CCMenuItemSpriteExtra` base with the sprite so it can respond to user interaction.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `original` | `gui::Color const&` | The initial color that the picker should display. |
| `useAlpha` | `bool` | Flag indicating whether the alpha (transparency) channel should be enabled and handled by the picker. |
| `callback` | `Function<void(gui::Color const&)>&&` | A move-only callback invoked when the user selects a new color. Receives the updated `gui::Color` as its parameter. |

## Returns
| Type | Description |
| --- | --- |
| `bool` | `true` if the base `CCMenuItemSpriteExtra` was successfully initialized with the configured color sprite; otherwise `false`. |

## Exceptions/Errors
This function does not throw exceptions. However, if `CCMenuItemSpriteExtra::init` fails (e.g., sprite initialization failure), the method returns `false` to indicate that the picker could not be initialized.

## Examples

```cpp
void openColorPicker(gui::Color currentColor) {
    auto picker = ColorPicker::create();
    picker->init(currentColor, true, [](gui::Color const& selectedColor) {
        std::cout << "New color with alpha: " << selectedColor.toUint32() << std::endl;
    });
    // Add picker to scene or menu
}
```

```cpp
void setupWithoutAlpha() {
    gui::Color baseColor(255, 0, 0); // red
    auto picker = ColorPicker::create();
    if (picker->init(baseColor, false, [](gui::Color const& selectedColor) {
        applyColor(selectedColor);
    })) {
        addChild(picker);
    }
}
```

## Notes
- Stores the provided `original` color internally and mirrors it on the `ColorChannelSprite`.
- The `ColorChannelSprite` is scaled to `0.65` to fit the control layout and is assigned an ID of `"color-sprite"` for identification purposes.
- The callback is moved into the instance (`m_callback = std::move(callback)`) to ensure it is stored efficiently for later invocation.
- The method relies on `menu_selector` to bind `ColorPicker::onClicked` to the sprite, so the callback will be triggered when the sprite is activated.
- If you need to reuse `ColorPicker`, ensure `init` is only called once per instance as typical for Cocos2d-style initialization patterns.

# onClicked

# `ColorPicker::onClicked`

```cpp
void ColorPicker::onClicked(cocos2d::CCObject* sender);
```

---

## Overview

The `onClicked` method is the click‑event handler for a `ColorPicker` UI control. When the user taps or clicks the picker, this method:

1. Creates a `ColorPopup` initialized with the current color (`m_color`), optionally including alpha if `m_useAlpha` is `true`.
2. Sets the `ColorPicker` instance as the popup’s delegate.
3. Displays the popup on screen.
4. Registers the popup as a modal dialog with the global `CocosRenderer`, ensuring it blocks underlying interactions until dismissed.

---

## Parameters

| Name   | Type                          | Description                                                   |
|:-------|:------------------------------|:--------------------------------------------------------------|
| sender | `cocos2d::CCObject*`          | The object that triggered the click event (typically the button or menu item). |

---

## Returns

`void`  
: This method does not return a value.

---

## Exceptions / Errors

This function does **not** throw C++ exceptions under normal usage. However, be aware of the following potential runtime issues:

- **Null Pointer**  
  - If `ColorPopup::create(...)` fails (e.g., due to memory exhaustion), `m_popup` may be `nullptr`.  
  - If `CocosRenderer::get()` returns `nullptr`, the popup will still be shown but **will not** be registered as a modal dialog.  
- **Delegate Contract**  
  - The current instance (`this`) is set as the delegate via `m_popup->setDelegate(this)`. Ensure that `ColorPicker` implements the required delegate interface to avoid undefined behavior.

---

## Examples

### Example 1 – Binding `onClicked` to a Button (Legacy Cocos2d-x)

```cpp
// Assume `colorPicker` is a pointer to a ColorPicker instance
auto button = cocos2d::CCMenuItemImage::create(
    "button_normal.png",
    "button_selected.png",
    CC_CALLBACK_1(ColorPicker::onClicked, colorPicker)
);

auto menu = cocos2d::CCMenu::create(button, nullptr);
menu->setPosition(cocos2d::CCPointZero);
this->addChild(menu);
```

### Example 2 – Modern Cocos2d-x UI Button (Cocos2d-x v3+)

```cpp
// Assume `colorPicker` is a pointer to a ColorPicker instance
auto uiButton = cocos2d::ui::Button::create("btn_normal.png", "btn_pressed.png");
uiButton->addClickEventListener([colorPicker](cocos2d::Ref* sender){
    colorPicker->onClicked(sender);
});

uiButton->setPosition({200, 200});
this->addChild(uiButton);
```

---

## Notes

- **Alpha vs. Opaque**  
  The boolean member `m_useAlpha` controls whether the popup should allow alpha (transparency) editing.  
  ```cpp
  if (m_useAlpha) {
      // Use a CCColor4B (RGBA) representation
      m_popup = ColorPopup::create(static_cast<cocos2d::ccColor4B>(m_color));
  } else {
      // Use a CCColor3B (RGB) representation
      m_popup = ColorPopup::create(m_color.toCCColor3B());
  }
  ```
- **Delegate Pattern**  
  By calling `m_popup->setDelegate(this);`, `ColorPicker` must implement the `ColorPopupDelegate` interface (or equivalent), typically handling callbacks such as `colorPopupDidChooseColor(...)`.
- **Memory Management**  
  The `ColorPopup::create(...)` method usually returns an autoreleased object (depending on your Cocos2d-x version). No manual `delete` is required; the popup will be cleaned up by the engine when appropriate.
- **Modal Registration**  
  Registering the popup with `CocosRenderer::get()->registerModal(m_popup);` ensures that user input outside the popup is blocked until the popup is dismissed. If `CocosRenderer::get()` is not available (e.g., not yet initialized), the popup will still show, but underlying layers remain interactive.
- **Threading**  
  As with all UI operations in Cocos2d-x, `onClicked` must be executed on the main (UI) thread.

---

_Last updated on YYYY‑MM‑DD_

# updateColor

```markdown
# `ColorPicker::updateColor`

---

## Overview

`updateColor` is a member function of the `ColorPicker` class responsible for updating the internal color state, refreshing the UI sprite to reflect the new color, and triggering a callback to notify any listeners of the change. This method accepts a 4-channel (RGBA) color from Cocos2d-x, converts it into the GUI’s `Color` type, updates the associated sprite’s display color, and finally invokes a user-defined callback with the new color.

---

## Syntax

```cpp
void ColorPicker::updateColor(
    cocos2d::ccColor4B const& color
);
```

---

## Parameters

| Name   | Type                            | Description                                                  |
|--------|---------------------------------|--------------------------------------------------------------|
| color  | `cocos2d::ccColor4B const&`     | The new color in Cocos2d-x RGBA format to apply.            |

- **`cocos2d::ccColor4B`** is a struct representing red, green, blue, and alpha channels (each as an 8-bit unsigned integer).

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

This function is not expected to throw any exceptions under normal operation. However, ensure that:

1. **Valid Callback**: `m_callback` is properly set to a valid callable before calling `updateColor`. Otherwise, dereferencing an empty or null callback could lead to undefined behavior.
2. **Initialized Sprite**: `m_colorSprite` must be non-null and initialized. Invoking `setColor(...)` on a null pointer will cause a crash.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "ColorPicker.h"
#include "cocos2d.h"

// Assuming this callback simply logs the updated color
void onColorChanged(const gui::Color& newColor) {
    CCLOG("Color updated to R:%d G:%d B:%d A:%d",
          newColor.r(), newColor.g(), newColor.b(), newColor.a());
}

int main() {
    // Create a ColorPicker instance
    auto picker = new ColorPicker();

    // Register the callback
    picker->setCallback(onColorChanged);

    // Update the picker color to semi-transparent blue
    picker->updateColor(cocos2d::ccColor4B(0, 0, 255, 128));

    // ...
    delete picker;
    return 0;
}
```

### Example 2: Dynamic UI Integration

```cpp
#include "ColorPicker.h"
#include "cocos2d.h"

class SettingsLayer : public cocos2d::Layer {
public:
    virtual bool init() override {
        if (!Layer::init()) return false;

        // Create and position the ColorPicker
        m_colorPicker = ColorPicker::create();
        m_colorPicker->setPosition({100, 200});

        // Define a lambda to apply the picked color to a background panel
        m_colorPicker->setCallback([this](const gui::Color& c) {
            m_backgroundPanel->setColor(c.toCCColor3B());
        });

        this->addChild(m_colorPicker);

        // Initialize the background panel
        m_backgroundPanel = cocos2d::Sprite::create("panel.png");
        m_backgroundPanel->setPosition({200, 150});
        this->addChild(m_backgroundPanel);

        return true;
    }

private:
    ColorPicker*        m_colorPicker;
    cocos2d::Sprite*    m_backgroundPanel;
};
```

---

## Notes

- **Color Conversion**  
  Internally, `updateColor` converts the incoming `ccColor4B` to the GUI’s `Color` class:
  ```cpp
  m_color = gui::Color(color);
  ```
  This conversion typically takes the RGBA channels and maps them into the engine’s normalized or range-based representation.

- **Sprite Color Update**  
  Since `cocos2d::Sprite` does not support an alpha channel via `setColor` (it only handles RGB), the alpha component is preserved in `m_color` but not applied to `m_colorSprite`. If you require sprite transparency, consider calling `m_colorSprite->setOpacity(color.a);` separately.

- **Callback Invocation**  
  The stored callback (`m_callback`) is always invoked after the color and sprite update. This ensures that any external UI or logic listening for color changes will always receive the latest state.

- **Thread Safety**  
  This method should be called on the main (render) thread because it modifies the scene graph (`m_colorSprite`) and triggers callbacks that may update UI elements.

- **Preconditions**  
  - `m_colorSprite` must be valid (non-null).  
  - `m_callback` must be set prior to calling `updateColor`, otherwise the application risks a null-function-call crash.

---

*Document generated by [Your Documentation Tooling], last updated: 2023-XX-XX*
```