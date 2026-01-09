# addRadioButton

# `addRadioButton`

---

```cpp
void addRadioButton(RadioButtonComponent* radioButton, float width) {
    auto const tm = ThemeManager::get();
    constexpr float height = 28.f;

    auto node = cocos2d::CCMenu::create();
    node->setContentSize({ width, height });

    auto choice = radioButton->getChoice();
    // 0.7
    auto toggle = createToggler(
        createRadioButton(true), createRadioButton(false), [this, radioButton, choice](auto) {
            radioButton->setValue(choice);
            radioButton->triggerCallback(choice);

            // Update all toggles
            for (auto const& [t, c] : m_toggles) {
                t->setEnabled(c != choice);
                t->toggle(c == choice);
            }
        }
    );
    toggle->setAnchorPoint({ 0.5, 0.5f });
    toggle->toggle(radioButton->getValue() == choice);
    node->addChildAtPosition(toggle, geode::Anchor::Left, { 15.f, 0.f });

    m_toggles.emplace_back(toggle, choice);

    auto label = TranslatedLabel::create(radioButton->getTitle());
    label->setAnchorPoint({ 0, 0.5f });
    label->limitLabelWidth(width - 40.f, 1.f, 0.25f);
    label->setColor(tm->getCheckboxForegroundColor().toCCColor3B());
    node->addChildAtPosition(label, geode::Anchor::Left, { 30.f, 0.f });

    node->setID(fmt::format("option-{}"_spr, choice));
    this->addChild(node, 1, choice);
}
```

---

## Overview

`addRadioButton` is a helper method that appends a single radio‐button entry to a parent menu/container. It wraps a given `RadioButtonComponent` in a toggle control, associates it with a label, and ensures that only one radio button in the group can be active at a time. Internally, it manages the toggle state callbacks, updates other toggles in the same group, and assigns a unique node ID for UI reference.

---

## Function Signature

```cpp
void addRadioButton(RadioButtonComponent* radioButton, float width);
```

---

## Parameters

| Name            | Type                      | Description                                                                                  |
| --------------- | ------------------------- | -------------------------------------------------------------------------------------------- |
| `radioButton`   | `RadioButtonComponent*`   | Pointer to the radio‐button component that holds the choice value, title, and callback info.|
| `width`         | `float`                   | The total width (in points/pixels) allocated for the radio‐button row in the UI.            |

---

## Return Value

| Return Type | Description          |
| ----------- | -------------------- |
| `void`      | This method does not return a value. |

---

## Exceptions / Errors

This function does not explicitly throw exceptions, but the following error scenarios may arise:

| Scenario                                             | Behavior / Possible Failure Mode                                              |
| ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| `radioButton` is a null pointer                      | Undefined behavior (likely a crash) when dereferencing `radioButton`.          |
| UI node creation fails (e.g., memory allocation)     | Returns `nullptr` or crashes; no built‐in error handling in this routine.      |
| Duplicate `choice` values in the same group/vector   | Radio‐button group invariants may break; toggles might not behave as expected. |

---

## Examples

### Example 1: Adding Difficulty Options to a Settings Menu

```cpp
// Assume `this` inherits from a UI container that has addRadioButton
void MySettingsLayer::setupDifficultyOptions() {
    std::vector<std::pair<std::string, int>> difficulties = {
        { "Easy",   Difficulty::Easy   },
        { "Normal", Difficulty::Normal },
        { "Hard",   Difficulty::Hard   }
    };

    float rowWidth = 300.0f;
    for (auto const& [title, value] : difficulties) {
        auto component = new RadioButtonComponent(
            title,
            /* choice value */ value,
            /* current value ref */ &m_currentDifficulty,
            /* on-change callback */ [this, value]() {
                this->applyDifficulty(value);
            }
        );
        this->addRadioButton(component, rowWidth);
    }
}
```

### Example 2: Configuring Graphic Quality Presets

```cpp
// In a graphics‐settings panel
void GraphicsSettingsLayer::initQualityOptions() {
    constexpr float MENU_WIDTH = 280.f;

    auto highQuality = new RadioButtonComponent(
        "High",
        /* choice */ GraphicsQuality::High,
        /* current */ &m_graphicsQuality,
        /* callback */ [&](int choice){
            this->updateGraphicsQuality(choice);
        }
    );
    addRadioButton(highQuality, MENU_WIDTH);

    auto mediumQuality = new RadioButtonComponent(
        "Medium",
        GraphicsQuality::Medium,
        &m_graphicsQuality,
        [&](int choice){
            this->updateGraphicsQuality(choice);
        }
    );
    addRadioButton(mediumQuality, MENU_WIDTH);

    auto lowQuality = new RadioButtonComponent(
        "Low",
        GraphicsQuality::Low,
        &m_graphicsQuality,
        [&](int choice){
            this->updateGraphicsQuality(choice);
        }
    );
    addRadioButton(lowQuality, MENU_WIDTH);
}
```

---

## Notes

- **Toggle Management**  
  - Internally, all toggles are stored in `m_toggles` as `(toggleNode, choiceValue)` pairs.  
  - When one toggle is activated, the lambda callback iterates over `m_toggles` to disable and un‐toggle all other entries, ensuring a single‐selection behavior.

- **UI Metrics**  
  - Fixed height of `28.f` points for each radio‐button row.  
  - Horizontal margins:  
    - Radio toggle icon is offset by `{15.f, 0.f}` (anchor at left-center).  
    - Label is offset by `{30.f, 0.f}` and its width is limited to `width - 40.f` to avoid overlap.

- **Theming**  
  - Label color is derived from `ThemeManager::get()->getCheckboxForegroundColor()`, ensuring consistency with the current UI theme.

- **Node Identification**  
  - Each container node is assigned an ID in the format `"option-<choice>"`, allowing UI tests or debug tools to locate it via `node->getID()`.

- **Anchoring**  
  - The toggle and label both use centered‐vertical anchoring (`0.5f` y‐anchor) to align nicely within the fixed‐height row.

---

> **Tip:**  
> Call `addRadioButton` consecutively for each choice in the same group **before** finalizing your menu layout to maintain consistent toggle behavior and visual grouping.

# init

```markdown
# `init`

---

## Overview

Initializes the radio button group container node by preparing its layout, size, and composing each radio button entry. It sets a unique identifier for the group, evenly distributes the available width across all entries, configures the vertical sizing, and establishes a row-style layout that keeps the toggles aligned and spaced appropriately. This method is required to call before the container can be displayed or interacted with.

---

## Function Signature

```cpp
bool init(float width);
```

---

## Parameters

| Name    | Type    | Description |
| ------- | ------- | ----------- |
| `width` | `float` | Total horizontal space (in pixels) that the radio button group should occupy. This width is subdivided among the individual entries to determine their preferred size. |

---

## Returns

| Type   | Description |
| ------ | ----------- |
| `bool` | Returns `true` if initialization succeeded; `false` if the base `CCNode::init()` call failed, which means the node could not be constructed properly. |

---

## Exceptions / Errors

| Situation | Behavior |
| --------- | -------- |
| `CCNode::init()` fails | Returns `false`, aborting setup. This usually indicates a deeper memory or engine-level issue, so initialization should be retried or logged. |
| `m_radioButtons` is empty | Undefined behavior: the code dereferences `m_radioButtons[0]` to build the group ID, so you must ensure at least one button has been added before calling `init`. Passing an empty vector leads to an out-of-bounds access. |
| `width <= 0` | The layout still runs, but visual artifacts can appear (buttons are clipped or overlap). No explicit error is emitted. |
| Any radio button in `m_radioButtons` is `nullptr` | Later calls to `addRadioButton` will dereference null pointers, which causes a crash. Ensure only valid radio button components are registered. |

---

## Detailed Behavior

1. **Base Initialization** – Calls `CCNode::init()`. If the base initialization fails, the method immediately returns `false`.
2. **Group Identification** – Builds a unique ID string for the group via `fmt::format` using the first registered radio button’s ID and attaches it to the node.
3. **Radio Button Registration** – Iterates over every `RadioButtonComponent` previously stored in `m_radioButtons`, invoking `addRadioButton` with the per-entry width computed as `(width / number_of_buttons) - 5.0f`. This ensures each entry receives an equal share of the available width with a slight padding gap.
4. **Sizing** – Sets the container’s content size to the requested width and a height proportional to the number of entries (`28.f` per button).
5. **Layout Configuration** – Applies a `RowLayout` (from the Geode framework) configured with zero gap, disabled auto-scaling, and axis alignment set to `Between` so that toggles stretch evenly and align across the canvas.

---

## Examples

### Example 1: Fixed-Width Difficulty Selector

```cpp
auto menu = RadioGroup::create();
menu->m_radioButtons = {
    RadioButtonComponent::create(Difficulty::Easy, "Easy", callbackEasy),
    RadioButtonComponent::create(Difficulty::Medium, "Medium", callbackMedium),
    RadioButtonComponent::create(Difficulty::Hard, "Hard", callbackHard),
};

if (menu->init(300.0f)) {
    parent->addChild(menu);
}
```

This creates a difficulty selection widget that spans 300 pixels. Each option is spaced evenly, and the group is tall enough to list three entries vertically.

### Example 2: Adaptive Language Selector (Full-Width)

```cpp
auto languageMenu = RadioGroup::create();
languageMenu->m_radioButtons = {
    RadioButtonComponent::create(Language::English, "English", onEnglishSelected),
    RadioButtonComponent::create(Language::French, "Français", onFrenchSelected),
};

float screenWidth = Application::get()->getWidth();
if (languageMenu->init(screenWidth - 40.0f)) {
    languageMenu->setPosition(20.0f, 200.0f);
    scene->addChild(languageMenu);
}
```

This builds a two-option language picker that almost fills the screen width, leaving 20 pixels of horizontal padding on each side.

---

## Notes

- **Height Per Button**: The component assumes each entry is `28.0f` pixels tall; if you change individual radio button heights, update this multiplier accordingly.
- **Width Calculation**: Subtracting `5.0f` from each slice provides inner spacing so the toggles don’t touch; the value can be tuned if you prefer more or less breathing room.
- **Group ID**: `setID(fmt::format("radio-group-{}"_spr, m_radioButtons[0]->getId()))` is used for debugging/serialization. Ensure at least one radio button exists before calling `init`, or the ID builder will crash.
- **Layout Behavior**: `RowLayout` is configured with axis alignment `Between`, so additions to the node after initialization will respect the same layout only if they match the spacing constraints.
- **Radio Buttons Registration**: `addRadioButton` adds each entry as a child node and stores them internally; calling `init` multiple times without clearing previous entries can leave stale state. Clear `m_radioButtons` or reuse the object carefully.
```

# addRadioButton

# `addRadioButton`

Add a single radio‑button entry (icon + label) to the current UI container, binding it to a `RadioButtonComponent` so that exactly one option in the group can be selected at any time.

---

## Overview

`addRadioButton` constructs a horizontal menu row containing:

1. A toggleable radio‑button icon (using `createToggler` + `createRadioButton`).
2. A localized text label (`TranslatedLabel`).
3. Internal bookkeeping to enforce single‑selection semantics across all radio options added by this container.

When the user taps the radio button, the method:

- Updates the associated `RadioButtonComponent`’s value.
- Fires its callback with the newly selected choice.
- Iterates through all stored toggles in the group to enable/disable and toggle on/off each entry accordingly.

Finally, the row is tagged and added as a child to the current node (`this`) for rendering and interaction.

---

## Parameters

| Name           | Type                     | Description                                                                                      |
| -------------- | ------------------------ | ------------------------------------------------------------------------------------------------ |
| `radioButton`  | `RadioButtonComponent*`  | Pointer to a component encapsulating one option’s metadata (title, choice value, callback). Must remain valid while the UI is displayed. |
| `width`        | `float`                  | Total width (in points) allocated for this menu row. Used to size the container and wrap the label. |

---

## Returns

**`void`**

This function does **not** return a value. Internally, it creates a new `CCMenu` node (height fixed at `28.f`) containing the toggle and label, then adds it to the current node with:

- **z‑order**: `1`
- **tag**: the `choice` value of the `radioButton` (for easy lookup or UI tests)

---

## Exceptions / Errors

- **No C++ exceptions** are thrown explicitly by this method.  
- **Undefined behavior** if:
  - `radioButton` is a null pointer.
  - `width` is zero or negative (may lead to layout issues).
  - Dependencies such as `createRadioButton(...)` or `createToggler(...)` fail or receive invalid pointers.

---

## Examples

### Example 1: Difficulty‑Level Selector

```cpp
// A modal dialog that allows picking exactly one game difficulty.
DifficultyModal* modal = DifficultyModal::create();

// Create three RadioButtonComponent instances for Easy/Normal/Hard.
auto* easy   = new RadioButtonComponent("Easy",   /*choice=*/0, [&](int c){ GameSettings::get().setDifficulty(c); });
auto* normal = new RadioButtonComponent("Normal", /*choice=*/1, [&](int c){ GameSettings::get().setDifficulty(c); });
auto* hard   = new RadioButtonComponent("Hard",   /*choice=*/2, [&](int c){ GameSettings::get().setDifficulty(c); });

// Add each as a row 220 points wide.
modal->addRadioButton(easy,   220.f);
modal->addRadioButton(normal, 220.f);
modal->addRadioButton(hard,   220.f);

// Show the modal; selecting one difficulty automatically deselects the others.
SceneController::get()->showModal(modal);
```

### Example 2: Theme Selection Panel

```cpp
// A settings panel for choosing an application theme.
SettingsModal* settings = SettingsModal::create();

// Define each theme option with a unique choice value and callback.
auto* lightTheme = new RadioButtonComponent("Light Mode", /*choice=*/0,
    [&](int c){ ThemeManager::get()->setTheme(static_cast<Theme>(c)); });
auto* darkTheme  = new RadioButtonComponent("Dark Mode",  /*choice=*/1,
    [&](int c){ ThemeManager::get()->setTheme(static_cast<Theme>(c)); });
auto* solarized = new RadioButtonComponent("Solarized",  /*choice=*/2,
    [&](int c){ ThemeManager::get()->setTheme(static_cast<Theme>(c)); });

// Add them with a uniform width of 260 points.
settings->addRadioButton(lightTheme,  260.f);
settings->addRadioButton(darkTheme,   260.f);
settings->addRadioButton(solarized,   260.f);

// Push the panel onto the scene stack.
SceneController::get()->pushLayer(settings);
```

---

## Notes

- **Single‑Selection Logic**  
  Internally maintains `m_toggles`, a `std::vector<std::pair<CCMenuItemTogglerPro*, int>>`, pairing each toggle node with its choice value. The lambda passed to `createToggler` updates this collection so that only the newly selected toggle remains active.

- **Layout Constants**  
  - **Row height**: `28.f` (fixed)  
  - **Toggle icon offset**: `(15.f, 0)` from the left anchor  
  - **Label offset**: `(30.f, 0)` from the left anchor  
  - **Label wrap width**: `width − 40.f` (uses `limitLabelWidth` for truncation/ellipsis)

- **Theming & Localization**  
  - Uses `TranslatedLabel::create(radioButton->getTitle())` for i18n support.  
  - Label color is fetched from `ThemeManager::get()->getCheckboxForegroundColor()`.

- **Node Identification**  
  - Sets the underlying `CCMenu` ID to `"option-{choice}"` (via `fmt::format`).  
  - Uses the integer `choice` as the Cocos2d-x tag on the node for automated testing or retrieval.

- **Dependencies**  
  - **`createToggler(onSprite, offSprite, callback)`** – Factory for `CCMenuItemTogglerPro`.  
  - **`createRadioButton(bool checked)`** – Builds the on/off radio‑button sprites.

- **Memory Management**  
  The caller is responsible for allocating and deleting `RadioButtonComponent` instances. All Cocos2d-x nodes created here are retained by the scene graph once added.


# init

```markdown
# `init`

---

## Overview

`init` initializes the radio-button group node, setting up its identifier, sizing, layout, and individual entries. It ensures the underlying `CCNode` base is ready, computes per-button widths, adds each `RadioButtonComponent` through `addRadioButton`, and configures a row layout that evenly distributes the toggle choices horizontally. Once this method succeeds, the node is ready to display a grouped set of mutually exclusive options (e.g., settings menus, difficulty screens, localization pickers).

---

## Parameters

| Name     | Type    | Description |
| -------- | ------- | ----------- |
| `width`  | `float` | Total width (in pixels) allocated to the radio-group node. This is used to size the container and determine how much horizontal space each radio button can occupy. |

---

## Returns

- **Type:** `bool`  
- **Description:** Returns `true` if initialization succeeds (base node initialized, radio buttons added, layout configured). Returns `false` immediately if `CCNode::init()` fails, indicating the node is unusable.

---

## Exceptions / Errors

| Situation | Behavior / Notes |
| --------- | ---------------- |
| `CCNode::init()` returns `false` | Initialization aborts; the method returns `false`, and no child nodes are created. |
| `width` is zero or extremely small | Each radio button’s width becomes too narrow (`width / m_radioButtons.size() - 5.f`), potentially causing labels to overlap or truncate. No exception is thrown, but the layout may look broken. |
| `m_radioButtons` is empty | Accessing `m_radioButtons[0]` to build the identifier is undefined behavior and may crash. Ensure the vector is populated before calling `init`. |
| Underlying layout/node allocations fail | Standard memory allocation failures in Cocos2d/Geode are not explicitly handled and may terminate the process if the system is out of memory. |

---

## Examples

### Example 1: Fixed-width language selector

```cpp
auto languageGroup = RadioGroupNode::create();
languageGroup->m_radioButtons = {
    RadioButtonComponent::create(LanguageChoice::English, "English", callback),
    RadioButtonComponent::create(LanguageChoice::French, "Français", callback),
    RadioButtonComponent::create(LanguageChoice::German, "Deutsch", callback),
};

if (!languageGroup->init(240.0f)) {
    CCLOG("Failed to create language radio group.");
}
```

In this example, the node is initialized with a total width of `240` pixels. Each button gets `width / 3 - 5` space, and the overall height becomes `28 * 3 = 84` pixels.

### Example 2: Wider group for descriptive options

```cpp
customizer->m_radioButtons = {
    RadioButtonComponent::create(ThemeChoice::Light, "Light Theme", changeTheme),
    RadioButtonComponent::create(ThemeChoice::Dark, "Dark Theme", changeTheme),
};

bool ok = customizer->init(320.0f); // Wider row to accommodate longer labels
```

Here, with only two entries, the layout spreads the toggles across the entire `320`-pixel row, leaving room for longer display names without truncation.

---

## Notes

- The identifier for the node is generated using the first radio button’s ID: `radio-group-{firstId}`. Ensure `m_radioButtons` is non-empty before calling `init`.
- Each radio button’s width includes a slight padding (`- 5.f`) so adjacent entries don’t touch.
- Total height is derived from the number of options (`28.f * m_radioButtons.size()`), assuming each entry has a 28-pixel height.
- Layout is configured with `geode::RowLayout` using zero gaps, disabled auto-scaling, and axis alignment set to `Between`, which evenly spaces the toggles across the axis.
- Callers should populate `m_radioButtons` and configure each `RadioButtonComponent` (title, value, callback) before initializing the group.
- This method couples with `addRadioButton`. Any changes to per-button appearance/behavior should be mirrored there to keep the overall UI consistent.
```