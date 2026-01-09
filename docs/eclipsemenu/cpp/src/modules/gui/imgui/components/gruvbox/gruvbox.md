# checkbox

# `checkbox` Function Documentation

## Overview
The `Gruvbox::checkbox` function renders a custom-styled checkbox control using the ImGui rendering framework and a shared theme manager (`ThemeManager`). It draws the checkbox visuals manually (background, checkmark, label) to match the Gruvbox aesthetic, and overlays an invisible button to capture user interaction. The function also highlights the label when it matches a search/filter hit.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `label` | `std::string const&` | The human-readable text displayed to the right of the checkbox, describing what the checkbox controls. |
| `value` | `bool&` | Reference to the boolean state controlled by the checkbox. Toggling the checkbox flips this value when the user clicks. |
| `isSearchedFor` | `bool` | If `true`, the label color switches to the theme’s “searched” color, useful when showing search/filter results. |
| `postDraw` | `FunctionRef<void()>` | Callback invoked immediately after the invisible button is drawn. This allows callers to insert additional render content before the label is painted. |

## Returns
**Type:** `bool`  
**Description:** Returns `true` if the invisible button was clicked (i.e., the checkbox state was toggled during this frame); otherwise, returns `false`.

## Exceptions/Errors
This function does not throw exceptions or raise errors. However:
- It assumes a valid ImGui context exists.
- `ThemeManager::get()` must return a valid pointer, and the theme must provide the expected colors and scaling.

## Examples

### Example 1: Simple checkbox with state toggle
```cpp
bool showDetails = false;
Gruvbox theme;

if (theme.checkbox("Show details", showDetails, false, [] {
    // No additional rendering needed.
})) {
    // React to the toggle if desired.
}
```

### Example 2: Checkbox highlighted via search filter with custom post-draw content
```cpp
bool isEnabled = true;
bool isMatch = (searchTerm == "Enable feature");

theme.checkbox("Enable feature", isEnabled, isMatch, [] {
    ImGui::SameLine();
    ImGui::TextDisabled("(Requires restart)");
});
```

## Notes
- The checkbox graphic (frame + checkmark) is manually rendered using `ImDrawList`, allowing fine control over rounding and sizing.
- The invisible button (with fully transparent styles) captures mouse interaction while the label remains separate, enabling wider click targets without affecting label styling.
- `postDraw` is executed before the label is rendered, which means any widgets drawn there may appear underneath the label if they overlap; use carefully.
- Label color depends on `isSearchedFor`, letting the UI visually emphasize search results while keeping the standard checkbox behavior intact.
- The function relies on the current ImGui window and frame height, so it must be called in a valid ImGui window context (e.g., inside `ImGui::Begin` / `ImGui::End`).