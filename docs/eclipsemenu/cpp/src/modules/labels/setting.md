# from_json

```markdown
# `from_json`

## Overview
Deserializes a JSON object into a `LabelEvent` instance. This helper populates the event fields from the provided `nlohmann::json`, applying sensible defaults when keys are missing, allowing flexible configuration of label-related animations or transitions within the application.

## Parameters

| Name   | Type | Description |
|--------|------|-------------|
| `json` | `nlohmann::json const&` | JSON object containing serialized `LabelEvent` data. Each key maps to a field within the `LabelEvent`. Missing keys fall back to predefined defaults. |
| `event` | `LabelEvent&` | Reference to the `LabelEvent` instance that will be populated from the JSON data. |

## Returns
This function has no return value. It mutates the supplied `event` reference to reflect the deserialized data.

## Exceptions / Errors
- Throws any exceptions propagated by `nlohmann::json::value()` when the JSON structure contains an incompatible type for a field (e.g., a string supplied where a float is expected).
- If `json` lacks required structural integrity (e.g., contains corrupted or unexpected nested structures), behavior depends on `nlohmann::json`’s exception handling during access.

## Examples

### Example 1: Basic label event configuration
```cpp
nlohmann::json json = R"({
    "enabled": true,
    "type": 2,
    "condition": "player_health_low",
    "delay": 0.5,
    "duration": 1.5,
    "easing": 3,
    "visible": true,
    "scale": 1.2,
    "color": "#FF0000",
    "opacity": 0.8,
    "font": "Arial"
})"_json;

LabelEvent event;
from_json(json, event);
// event now reflects the JSON configuration, enabling a red warning label with delay and easing.
```

### Example 2: Partial JSON with defaults
```cpp
nlohmann::json json = R"({
    "condition": "mission_complete"
})"_json;

LabelEvent event;
from_json(json, event);
// Only "condition" is explicitly set; all other fields revert to their defaults:
// enabled: true, type: LabelEvent::Type(1), delay: 0, duration: 0, etc.
```

## Notes
- The function relies on `nlohmann::json::value(key, default)` to both extract present values and supply defaults when keys are absent.
- The `type` field is cast to `LabelEvent::Type`, so the JSON should use the corresponding underlying integer value.
- Optional properties (`visible`, `scale`, `color`, `opacity`, `font`) are read via the `READ_OPTIONAL` macro, which should be defined to guard against missing keys without overwriting already-initialized values.
- Ensure the JSON encoding aligns with the expected field types to prevent runtime exceptions from `nlohmann::json`.
```

# from_json

## `from_json`

### Overview
Deserializes label customization data from a `nlohmann::json` object into an existing `LabelSettings` instance. This helper function reads each supported property, applying sensible defaults when a key is missing, ensuring the label configuration can be reconstructed from serialized data without requiring every field to be present.

### Parameters
| Name      | Type                          | Description |
|-----------|-------------------------------|-------------|
| `json`    | `nlohmann::json const&`       | JSON object containing the serialized label settings. Each recognized field is optional, and defaults are applied when keys are absent. |
| `settings` | `LabelSettings&`             | Reference to the target `LabelSettings` instance that will be populated with the values read from `json`. Existing values are overwritten. |

### Returns
`void` – The function updates `settings` in place; no value is returned.

### Exceptions / Errors
- May throw `nlohmann::json::type_error` or `nlohmann::json::out_of_range` if a JSON value cannot be converted to the expected type. Users should ensure the input fits the expected schema or handle exceptions when calling this function.
- Default value computation (`fmt::format`) assumes `settings.id` is valid; no additional checks are performed here.

### Examples

#### Example 1: Loading Minimal Label Settings
```cpp
#include <nlohmann/json.hpp>

// Assume settings.id = 5 beforehand
nlohmann::json jsonData = R"({
    "text": "Player Score",
    "font": "scoreFont.fnt"
})"_json;

LabelSettings settings{5};
from_json(jsonData, settings);

// After this call:
// settings.text == "Player Score"
// settings.font == "scoreFont.fnt"
// settings.name == "New label 5" (default)
// settings.scale == 0.6f (default)
// ...
```

#### Example 2: Full Configuration from JSON
```cpp
nlohmann::json jsonData = R"({
    "name": "Health Label",
    "text": "Health: 100",
    "font": "hudFont.fnt",
    "scale": 0.8,
    "color": { "r": 255, "g": 0, "b": 0, "a": 255 },
    "visible": true,
    "absolutePosition": true,
    "offset-x": 10.0,
    "offset-y": 20.0,
    "alignment": 2,
    "fontAlignment": 1,
    "events": [
        { "type": "click", "action": "showDetails" }
    ]
})"_json;

LabelSettings settings;
from_json(jsonData, settings);

// settings now mirrors the JSON with all provided values
```

### Notes
- Default values cover the most common label attributes (e.g., `scale = 0.6f`, `font = "bigFont.fnt"`, `color = gui::Color::WHITE`), allowing callers to omit optional fields in their JSON.
- Alignment fields are stored as enums (`LabelsContainer::Alignment` and `BMFontAlignment`), so the function casts numeric JSON values accordingly; ensure the provided values correspond to valid enumeration values.
- The `events` array is deserialized into `std::vector<LabelEvent>` objects; if the JSON omits this field, the label will have an empty event list.
- Since this is a free function in the serialization namespace, it enables `nlohmann::json` to automatically use it when parsing `LabelSettings` objects via `json.get<LabelSettings>()` provided the type is registered appropriately.

# handleEvent

## `handleEvent`

### Overview
`handleEvent` evaluates and processes a `LabelEvent` associated with a label in the UI or game context. It first determines whether the event condition is satisfied (based on the event type and runtime state), then enqueues or dequeues the event accordingly with the `EventManager`, and finally returns the active `Event` instance representing the event’s state for the current frame. This function centralizes the per-frame handling logic for label-driven events (e.g., always running events, custom conditionals, death triggers, button holds, and noclip death hooks).

### Parameters

| Name | Type | Description |
| --- | --- | --- |
| `event` | `LabelEvent const&` | The event definition to process. Contains metadata such as its ID, type, condition, and delay/duration configuration. |
| `label` | `LabelSettings const*` | Pointer to the label’s settings, which provide the label ID and other contextual data required for queueing/dequeueing the event. It may be `nullptr` if the label context is unavailable. |

### Returns
| Type | Description |
| --- | --- |
| `Event*` | A pointer to the active `Event` instance for this label/event pair. Returns `nullptr` if the event is disabled or not currently active for the frame. The caller must not delete this pointer; ownership is managed by `EventManager`. |

### Exceptions / Errors
- None thrown explicitly. Any failure in evaluating custom conditions (e.g., invalid expressions) is handled internally by `rift::evaluate`, which returns a `Result`; invalid conditions simply result in the event being skipped for that frame.
- Dereferencing `label` assumes it is non-null when passed; callers should ensure valid label contexts before invoking this method.

### Examples
```cpp
auto myEvent = LabelEvent{/* id, type, condition, ... */};
auto labelSettings = LabelSettings::get("main-menu");

Event* active = handleEvent(myEvent, labelSettings);
if (active) {
    // The event has been queued/processed this frame
    active->execute();
}
```

```cpp
LabelEvent deathTrigger{/* ... Type::OnDeath ... */};
LabelSettings const* hudLabel = LabelSettings::get("hud");

Event* deathEvent = handleEvent(deathTrigger, hudLabel);
if (deathEvent) {
    // Perform HUD-specific aftermath knowing the player died this frame
    hudLabel->triggerFeedback();
}
```

### Notes
- The function first inspects `event.enabled`; disabled events are ignored immediately and return `nullptr`.
- `shouldProcess` is derived from the event’s type:
  - `Always`: the event always runs.
  - `Custom`: evaluated via the `rift::evaluate` expression at runtime using the global `VariableManager`.
  - `OnDeath`: looks for the player death flag in the current `GJBaseGameLayer`.
  - `OnButtonHold`: checks the jump buffer flag for input hold detection.
  - `OnNoclipDeath`: uses temporary configuration values (e.g., when the noclip mode triggers a death effect).
- Events that should process are queued with `EventManager::queueEvent`, taking the mutable `LabelSettings` pointer for context even though `handleEvent` receives a `const` pointer. When the event should not fire, it is dequeued to ensure clean state.
- The final return value (`EventManager::getEvent`) reflects whether the event is actively being processed this frame; it can return `nullptr` even after queueing if the event is delayed or not ready.

# hasEvents

# `LabelSettings::hasEvents`

## Overview

The `hasEvents` member function provides a quick check to determine whether the `LabelSettings` instance contains at least one _enabled_ event. It returns `true` only if:

1. The internal event list is **not empty**, and  
2. At least one event in the list has its `enabled` flag set to `true`.

This is especially useful for GUI frameworks or logging components where you need to know if there are any active (enabled) event handlers before proceeding with rendering or dispatching.

---

## Syntax

```cpp
bool LabelSettings::hasEvents() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                                                                         |
|:-----------:|-----------------------------------------------------------------------------------------------------|
| `bool`      | `true` if there is at least one enabled event in the `events` container; otherwise, `false`.         |

---

## Exceptions / Errors

This function is exception-safe and does **not** throw any exceptions:

- It only performs a constant‑time emptiness check and a linear scan (`std::ranges::any_of`) over the container.
- No allocations or operations that might throw are performed inside this method.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include <vector>

struct Event {
    std::string name;
    bool        enabled;
};

class LabelSettings {
public:
    std::vector<Event> events;

    bool hasEvents() const {
        return !events.empty() && 
               std::ranges::any_of(events, [](auto const& e) { return e.enabled; });
    }
};

int main() {
    LabelSettings settings;
    settings.events = {
        { "onClick",  false },
        { "onHover",  false }
    };

    std::cout << std::boolalpha
              << "Has enabled events? " << settings.hasEvents() 
              << std::endl;
    // Output: Has enabled events? false

    return 0;
}
```

### Example 2: Enabling an Event Dynamically

```cpp
#include <iostream>
#include <vector>

struct Event {
    std::string name;
    bool        enabled;
};

class LabelSettings {
public:
    std::vector<Event> events;

    bool hasEvents() const {
        return !events.empty() && 
               std::ranges::any_of(events, [](auto const& e) { return e.enabled; });
    }
};

int main() {
    LabelSettings settings;
    // Initially empty → definitely no events
    std::cout << "Initial: " << settings.hasEvents() << "\n"; // false

    // Add some events
    settings.events.push_back({ "onClick",  false });
    settings.events.push_back({ "onHover",  true  });

    std::cout << "After adding events: " << settings.hasEvents() << "\n"; 
    // true, because "onHover" is enabled

    return 0;
}
```

---

## Notes

- **Complexity**:  
  - The check `events.empty()` is O(1).  
  - The call to `std::ranges::any_of` is O(N) in the size of `events` in the worst case.
- **Const-Correctness**: This method is declared `const`, guaranteeing it will not modify object state.
- **C++20 Requirement**:  
  - Uses the `<ranges>` library (`std::ranges::any_of`) introduced in C++20.  
  - If you are targeting earlier standards, you can replace it with `std::any_of(events.begin(), events.end(), /*...*/)`.
- **Thread Safety**:  
  - Thread-safe for concurrent **reads** provided no other thread is mutating `events` simultaneously.
- **Alternative Semantics**:  
  - If you only care whether there are *any* events (regardless of their enabled state), use `!events.empty()`.  
  - If you want to count how many are enabled, use `std::ranges::count_if(events, [](auto const& e){ return e.enabled; });`.

---

*Document generated on [YYYY-MM-DD]*

# processEvents

## `processEvents`

### Overview
`LabelSettings::processEvents` evaluates each associated `LabelEvent` for the label and combines their effects into a single `Event::EventState`, which represents the merged visibility, scale, color, and font overrides that should apply to the label for the current frame. For every active event, it invokes `handleEvent`, retrieves the resulting `Event`, and lets the event mutate the aggregated state via `Event::processState`. This method centralizes per-frame event processing and produces the final label state that downstream rendering or layout logic can apply.

### Parameters
This method takes no arguments.

### Returns
| Type | Description |
| --- | --- |
| `Event::EventState` | The composed state after applying all currently active label events (`visible`, `scale`, `color`, `font`). It is constructed from the label’s own defaults and updated by each event that remains active for the frame. |

### Exceptions / Errors
- The method itself does not throw exceptions.
- Event evaluation errors (such as evaluation failures for custom conditions) are handled inside `handleEvent`; they simply prevent the event from contributing to the state for that frame.
- `handleEvent` may return `nullptr` for disabled or inactive events; such events are skipped gracefully.

### Examples
```cpp
LabelSettings const* label = LabelSettings::get("queue-label");
Event::EventState state = label->processEvents();
// The renderer uses state to decide visibility/scale/color/font overrides.
renderer.applyLabelState(label->id(), state);
```

```cpp
LabelSettings const* hudLabel = LabelSettings::get("hud");
Event::EventState hudState = hudLabel->processEvents();
if (!hudState.visible) {
    hudLayer.hideElement(hudLabel->id());
} else {
    hudLayer.updateScale(hudLabel->id(), hudState.scale);
    hudLayer.updateColor(hudLabel->id(), hudState.color);
}
```

### Notes
- The initial `Event::EventState` is seeded from the label’s own `visible`, `scale`, `color`, and `font` defaults.
- Each event is handled via `handleEvent`; only non-null `Event*` values have their `processState` invoked to mutate the accumulated state. Events that are disabled, not ready, or otherwise inactive are ignored.
- `processEvents` returns `std::move(state)` for efficiency, as the caller typically takes ownership of the resulting state for rendering or layout decisions.
- Because events can change multiple properties concurrently, their `processState` implementations should be careful to respect existing overrides to avoid unintentionally reverting prior event changes.

# promptSave

```markdown
## `promptSave`

### Overview
`LabelSettings::promptSave` initiates an asynchronous “Save File” dialog that allows the user to choose a location and filename for the current label settings. Once a valid path is provided, it serializes the `LabelSettings` object to JSON, ensuring the target filename uses the `.ecl` extension, writes the data to disk, and logs any failures.

### Parameters
This method takes no parameters.

### Returns
`void`  
The method does not return a value. It operates asynchronously and handles success/failure internally.

### Exceptions / Errors
While `promptSave` does not throw exceptions directly, the following failure scenarios are handled internally:
- **File write failure**: If writing the serialized JSON to disk fails, an error message is logged via `geode::log::error`. The failure reason is retrieved from the `geode::Result` returned by `geode::utils::file::writeString`.

### Examples

#### 1. Triggering a save from a UI action
```cpp
void SettingsPanel::onSaveButtonPressed() {
    auto settings = LabelSettings::getCurrent();
    settings.promptSave(); // Opens file dialog; user chooses path; file is saved automatically
}
```

#### 2. Saving from a keyboard shortcut handler
```cpp
bool onSaveShortcutPressed() {
    if (auto settings = LabelSettings::getCurrentOptional()) {
        settings->promptSave();
        return true; // Shortcut handled
    }
    return false;
}
```

### Notes
- The method uses `geode::EventListener` to listen for the result of `geode::utils::file::pick` in `PickMode::SaveFile`.
- A filter is provided to restrict selectable files to those ending in `.ecl`; if the user omits the extension, the method appends `.ecl` before saving.
- Serialization is performed via `nlohmann::json`, with pretty-printing (`indent = 4`, space indent character) and ignores serialization errors via `nlohmann::detail::error_handler_t::ignore`.
- All file operations leverage Geode’s utilities, ensuring saved files end up under the mod’s save directory unless the user navigates elsewhere via the file picker.
```

# to_json

```markdown
# `to_json`

## Overview
Serializes a `LabelSettings` instance into its JSON representation using the [nlohmann::json](https://github.com/nlohmann/json) library. This helper function populates a JSON object with all of the fields required to describe label properties such as text, font, positioning, alignment, and associated events.

## Parameters

| Name     | Type                              | Description |
|----------|-----------------------------------|-------------|
| `json`   | `nlohmann::json&`                 | Reference to a JSON object that will be populated with the serialized `LabelSettings`. The object is overwritten with a new JSON object containing the label data. |
| `settings` | `LabelSettings const&`           | Immutable reference to the `LabelSettings` instance whose data is being serialized. This includes display text, appearance, positioning, visibility, and event mappings. |

## Returns
- **Type:** `void`
- **Description:** The function does not return a value. Instead, it directly writes the serialized representation into the provided `json` reference.

## Exceptions/Errors
- The function does not explicitly throw exceptions. However, constructing or assigning to the `nlohmann::json` object may throw if the underlying library encounters a memory allocation failure or if any of the serializable objects (`settings.events`, etc.) throw during their own serialization.

## Examples

### Example 1: Serializing a basic label

```cpp
LabelSettings label{
    "label1",
    "Score: 0",
    "Arial",
    1.0f,
    {255, 255, 255},
    true,
    false,
    {10, 20},
    Alignment::Center,
    FontAlignment::Middle,
    {}
};

nlohmann::json j;
to_json(j, label);
std::cout << j.dump(2) << std::endl;
```

*Output*:
```json
{
  "name": "label1",
  "text": "Score: 0",
  "font": "Arial",
  "scale": 1.0,
  "color": [255, 255, 255],
  "visible": true,
  "absolutePosition": false,
  "offset-x": 10,
  "offset-y": 20,
  "alignment": 1,
  "fontAlignment": 1,
  "events": {}
}
```

### Example 2: Including events and custom positioning

```cpp
LabelSettings label{
    "statusLabel",
    "Loading...",
    "Roboto",
    0.75f,
    {128, 128, 128},
    true,
    true,
    {100, 50},
    Alignment::Left,
    FontAlignment::Baseline,
    {
        {"onClick", "handleClick"},
        {"onHover", "showTooltip"}
    }
};

nlohmann::json j;
to_json(j, label);
```

This produces a JSON object that can be serialized, stored, or sent over a network for UI reconstruction.

## Notes
- Enumerations `alignment` and `fontAlignment` are cast to integers before serialization. Ensure the receiving side knows how to interpret these integer values.
- `offset` components (`offset.x` and `offset.y`) are serialized with hyphenated keys to follow the naming convention expected elsewhere in the system.
- The function assumes that all nested types (such as `LabelSettings::events`) are themselves serializable by `nlohmann::json`.
- This helper is typically paired with a corresponding `from_json` function for deserialization, enabling round-trip serialization of label configurations.
```

# to_json

## Overview
`to_json` serializes a `LabelEvent` instance into a `nlohmann::json` object, producing a JSON representation suitable for configuration files, inter-process communication, or logging. It populates mandatory fields, handles enum conversions, and conditionally stores optional properties using the `STORE_OPTIONAL` helper macro.

## Parameters
| Parameter | Type | Description |
| --- | --- | --- |
| `json` | `nlohmann::json&` | Output JSON object that will be populated with the serialized contents of `event`. |
| `event` | `LabelEvent const&` | Source `LabelEvent` whose data is being converted to JSON. Contains both required and optional properties. |

## Returns
- **Type**: `void`  
- **Description**: The function writes directly to the supplied `json` reference and does not return a value.

## Exceptions/Errors
- This function does not throw any exceptions explicitly. Any exceptions would be propagated from `nlohmann::json` (e.g., if memory allocation fails) or from the `STORE_OPTIONAL` macro implementation.
- Ensure that the `STORE_OPTIONAL` macro is defined and handles absent values gracefully; otherwise, undefined behavior may occur.

## Examples

### Example 1: Basic serialization
```cpp
LabelEvent event{
    true,
    LabelEvent::Type::Start,
    "player_health",
    0.0f,
    5.0f,
    LabelEvent::Easing::Linear
};
nlohmann::json json_output;
to_json(json_output, event);
// json_output: {
//   "enabled": true,
//   "type": 0,
//   "condition": "player_health",
//   "delay": 0.0,
//   "duration": 5.0,
//   "easing": 1
// }
```

### Example 2: Including optional fields
```cpp
LabelEvent event{
    true,
    LabelEvent::Type::Fade,
    "enemy_visible",
    1.0f,
    3.0f,
    LabelEvent::Easing::EaseIn
};
event.opacity = 0.75f;
event.visible = true;

nlohmann::json json_output;
to_json(json_output, event);
// json_output now also contains "visible" and "opacity" keys, depending on STORE_OPTIONAL behavior.
```

## Notes
- The function always writes the core fields (`enabled`, `type`, `condition`, `delay`, `duration`, and `easing`) directly, ensuring the resulting JSON captures the essential state of the `LabelEvent`.
- Enum values (e.g., `event.type`, `event.easing`) are stored as integers via `static_cast<int>` to maintain JSON compatibility.
- The `STORE_OPTIONAL` macro is expected to conditionally append optional values (such as `visible`, `scale`, `color`, `opacity`, and `font`) only when they are present. This keeps the JSON output concise and prevents the inclusion of unused data.
- `nlohmann::json` must be included and available in the translation unit; otherwise, the serialization cannot compile.
- Because the function modifies the provided `json` reference, callers should supply a valid, mutable `nlohmann::json` object.