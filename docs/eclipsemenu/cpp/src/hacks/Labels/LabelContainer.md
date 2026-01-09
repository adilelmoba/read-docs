# setAlignment

```markdown
# `setAlignment`

```cpp
void setAlignment(Alignment alignment);
```

---

## Overview

`setAlignment` sets the alignment policy for the current widget (or UI element) and immediately updates its position and layout to reflect the change. Internally, it stores the new alignment, recalculates the widget’s coordinates via `updatePosition()`, and triggers a layout pass (`updateLayout(false)`) so that the UI refreshes without forcing a full recursive layout of child elements.

---

## Parameters

| Name        | Type       | Description                                                              |
|-------------|------------|--------------------------------------------------------------------------|
| `alignment` | `Alignment`| The new alignment mode for this widget. Determines how the widget is  positioned within its parent or layout container. Supported values typically include:<br>- `Alignment::Left`<br>- `Alignment::Right`<br>- `Alignment::Top`<br>- `Alignment::Bottom`<br>- `Alignment::Center`<br>- Bitwise combinations (e.g. `Alignment::Top \| Alignment::Left`). |

---

## Returns

**Type:** `void`  
This method does not return a value.

---

## Exceptions / Errors

This function does not throw exceptions in normal use.  
- **Undefined Behavior**: Passing an invalid or out-of-range `Alignment` value (one not defined in the `Alignment` enum) may lead to undefined behavior or trigger an assertion in debug builds.  
- **Thread Safety**: It must be called on the main/UI thread. Invoking it from a background thread can cause race conditions in the layout machinery.

---

## Examples

### Example 1: Basic Alignment

```cpp
// Center a widget both horizontally and vertically
MyWidget* widget = new MyWidget(parent);
widget->setAlignment(Alignment::Center);
```

### Example 2: Corner Alignment with Bitwise Combination

```cpp
// Align a label to the top‑left corner of its container
Label* label = new Label(window);
label->setAlignment(Alignment::Top | Alignment::Left);
```

### Example 3: Dynamic Alignment Based on Window Size

```cpp
void ResizablePanel::onResize(int newWidth, int newHeight)
{
    if (newWidth > newHeight) {
        // Wider window: keep content centered at the top
        contentWidget->setAlignment(Alignment::Center | Alignment::Top);
    } else {
        // Taller window: keep content centered at the left
        contentWidget->setAlignment(Alignment::Center | Alignment::Left);
    }
}
```

---

## Notes

- **Immediate Effect**: Calling `setAlignment` always invokes `updatePosition()` followed by `updateLayout(false)`, so the change is visible right away.
- **`updateLayout(false)`**: Passing `false` means “only update my layout if needed,” avoiding a deep recursive update on child widgets. Use `updateLayout(true)` if you want to force a full layout refresh of all descendants.
- **Batching Changes**: If you need to set multiple properties (e.g., size, alignment, margins) at once, consider deferring layout updates or using a scoped layout-suspension mechanism to avoid redundant layout passes.
- **Customization**: You can extend how alignment behaves by overriding `updatePosition()` in a subclass; this is where the actual coordinate computations based on `m_alignment` happen.
```