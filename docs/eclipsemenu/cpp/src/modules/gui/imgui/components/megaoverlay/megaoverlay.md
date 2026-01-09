# checkbox

```markdown
# `checkbox`

## Overview
`MegaOverlay::checkbox` renders a custom-styled checkbox control using ImGui primitives while respecting the active theme colors, scaling, and optional search highlighting. It wraps the rendering, interaction logic, and post-drawing hook for a checkbox that can be toggled by the user. The function also handles spacing, hover states, and ensures the label text and checkbox draw correctly with the current font scaling.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `label` | `std::string const&` | The text label drawn next to the checkbox. Used for generating the ImGui ID and rendered text. |
| `value` | `bool&` | Reference to the boolean state that represents whether the checkbox is currently checked. The state is toggled when the user clicks the checkbox. |
| `isSearchedFor` | `bool` | Indicates whether this checkbox matches the current search/filter. When `true`, the label is drawn using a highlighted color retrieved from the theme. |
| `postDraw` | `FunctionRef<void()>` | Callback invoked immediately after the button behavior is processed but before the checkbox visuals are updated on screen. Allows callers to inject additional UI logic that must execute within the checkbox boundary.

## Returns
- `bool` – Returns `true` when the checkbox was clicked (i.e., the value changed as a result of the current frame interaction). Otherwise, returns `false`.

## Exceptions/Errors
- This function does not throw exceptions and relies on ImGui’s internal state. However, it assumes the current ImGui window is valid and that `postDraw` is callable. If `postDraw` contains logic that throws, that exception will propagate to the caller.

## Examples

### Example 1: Simple checkbox with flag toggling

```cpp
bool showDebugInfo = false;

void RenderSettingsOverlay() {
    MegaOverlay overlay;
    overlay.checkbox("Show Debug Info", showDebugInfo, false, []() {
        // Optional: perform side effects whenever the checkbox area needs to update
    });
}
```

### Example 2: Checkbox with search highlight and post-draw UI adjustments

```cpp
bool featureEnabled = true;
bool isFeatureSearched = /* result of search logic */ true;

auto postDrawHandler = []() {
    // Draw a tooltip or diagnostics that must run after ImGui’s ButtonBehavior logic.
    if (ImGui::IsItemHovered()) {
        ImGui::SetTooltip("Toggle this feature on or off.");
    }
};

overlay.checkbox("Enable Advanced Feature", featureEnabled, isFeatureSearched, postDrawHandler);
```

## Notes
- The checkbox draws a square using theme colors (`getCheckboxForegroundColor`, `getCheckboxCheckmarkColor`, etc.), and applies a darker disabled color when unchecked.
- Hovering over the checkbox highlights the entire row with `getButtonHoveredBackground()` while respecting the text padding and global font scaling.
- `ItemSize`, `ItemAdd`, and `ButtonBehavior` are used to participate in ImGui’s layout and input systems, so the checkbox correctly handles focus, hovering, and clicking.
- When `label` is empty, only the checkbox square is rendered; otherwise, the label text is offset by a constant `cc_pad` after the box.
- Post-draw callback allows safe injection of additional draw or logic steps that depend on the checkbox’s interaction state without modifying this function.
```