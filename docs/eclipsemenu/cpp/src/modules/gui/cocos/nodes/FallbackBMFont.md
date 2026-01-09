# initRaw(i18n::

# `TranslatedLabel::getCurrentAtlas`

Retrieves the filename of the font atlas that matches the currently required glyph ranges (based on the active locale/settings) by querying the i18n subsystem and formatting the result into the standard atlas‐filename pattern.

---

## Declaration

```cpp
std::string TranslatedLabel::getCurrentAtlas();
```

---

## Overview

`getCurrentAtlas()` is a convenience method on `TranslatedLabel` that returns the filename of the bitmap‐font atlas suited for the glyph ranges your application currently requires. Internally, it asks the internationalization (i18n) subsystem which Unicode ranges (glyph sets) are needed and formats them into a string of the form:

```
font_<glyphRanges>.fnt
```

For example, if the i18n subsystem determines you need basic Latin and Cyrillic glyphs, it might return:

```
"font_0-127,1024-1279.fnt"
```

---

## Parameters

This member function does **not** take any parameters.

| Parameter | Type           | Description      |
|:---------:|:--------------:|:-----------------|
| ‒         | ‒              | No parameters.   |

---

## Returns

| Return Type       | Description                                                                                 |
|:-----------------:|:--------------------------------------------------------------------------------------------|
| `std::string`     | The formatted filename of the font atlas, following the pattern `font_<glyphRanges>.fnt`. |

---

## Exceptions / Error Handling

- **`fmt::format_error`**  
  Thrown if the format string or arguments supplied to `fmt::format` are invalid (unlikely, given the fixed literal).
- **Exceptions from `i18n::getRequiredGlyphRangesString()`**  
  Any exceptions propagated by the i18n subsystem (e.g. if no glyph ranges have been registered or if the i18n system is uninitialized).

---

## Examples

### Example 1: Basic retrieval of the atlas filename

```cpp
TranslatedLabel label;
std::string atlasFile = label.getCurrentAtlas();
// Might produce: "font_0-127.fnt" or "font_0-127,1024-1279.fnt"
std::cout << "Loading font atlas: " << atlasFile << std::endl;
```

### Example 2: Loading the font atlas with error handling

```cpp
TranslatedLabel label;
std::string atlasFile = label.getCurrentAtlas();

FontAtlas atlas;
if (!atlas.loadFromFile(atlasFile)) {
    throw std::runtime_error(
        "TranslatedLabel::getCurrentAtlas() failed to load atlas: " + atlasFile
    );
}
// Proceed to use `atlas` for rendering text...
```

### Example 3: Combining with a resource path

```cpp
const std::string resourceDir = "/usr/share/myapp/fonts/";
TranslatedLabel label;
std::string atlasPath = resourceDir + label.getCurrentAtlas();
// e.g. "/usr/share/myapp/fonts/font_0-127,1024-1279.fnt"
auto success = FileLoader::loadBitmapFont(atlasPath);
```

---

## Notes

- **String‐pool literal** (`_spr`): The code uses a user‑defined literal (`"font_{}.fnt"_spr`) for compile‑time string pooling or optimized storage, in conjunction with the {fmt} library.
- **Thread safety**: This method is thread‑safe provided that the i18n subsystem’s `getRequiredGlyphRangesString()` is itself thread‑safe.
- **File extension**: The `.fnt` extension denotes a bitmap‐font (BMFont) file. Ensure your build/deployment process includes these atlas files, named exactly as formatted.
- **Consistent naming**: If you change the font‐atlas naming scheme, update both this function’s format string and your atlas‐generation pipeline in lockstep to avoid broken resource links.

# EmojiToHexConverter

```markdown
# `EmojiToHexConverter`

---

## Overview

`EmojiToHexConverter` is a **constexpr** constructor helper that takes a Unicode emoji (or sequence of code points) encoded as a `char32_t` array and produces:

1. A copy of the original code‑point sequence (`value`),  
2. A file‑system‑safe, lowercase hexadecimal representation of those code points in `filename`, prefixed by a mod identifier and suffixed with `.png`.

This is useful whenever you need to map arbitrary emoji symbols into deterministic asset filenames (e.g. for loading PNG resources) without relying on unsupported filesystem characters.

---

## Template Parameters

| Name      | Description                                                                                       |
|-----------|---------------------------------------------------------------------------------------------------|
| `size_t N`| The size of the input array `str`, including the trailing null (`U'\0'`). Deduced automatically.  |

---

## Constructor Signature

```cpp
template <size_t N>
constexpr EmojiToHexConverter(char32_t const (&str)[N]);
```

### Parameters

| Parameter | Type                        | Description                                                                                                                         |
|:---------:|:---------------------------:|-------------------------------------------------------------------------------------------------------------------------------------|
| `str`     | `char32_t const (&)[N]`     | A null‑terminated Unicode string (typically an emoji or code‑point sequence). The size `N` includes the trailing zero terminator.   |

---

## Initialization Details

On construction, the following buffers are filled:

| Member    | Description                                                                                                              |
|-----------|--------------------------------------------------------------------------------------------------------------------------|
| `value`   | A copy of the input code‑point sequence (excluding the final `U'\0'`).                                                   |
| `filename`| A C‑string of the form:  
```
{GEODE_MOD_ID}/{hex‑codepoints‑joined‑by‑‘-’}.png
```  
Where each code point is converted to lowercase hex, any final variation selector `0xFE0F` is skipped, and no trailing dash remains before `.png`. |

---

## Returns

This is a constructor — it does not return a value. Instead, it initializes the object’s internal state (`value` and `filename`).

---

## Exceptions / Error Handling

- **No exceptions thrown.**  
  The entire conversion is performed in a `constexpr` context with no dynamic memory or runtime checks.
- **Potential Buffer Overrun (UB):**  
  If the hex‑encoded output length exceeds the compile‑time size of the internal `filename` buffer (e.g. extremely long input), you will invoke undefined behavior.  
  **Guideline:** Keep the input emoji/code‑point sequence within the designed maximum length so that `filename` never overflows.

---

## Examples

### Example 1: Single‑Codepoint Emoji

```cpp
#include <cassert>
#include <string>

// Assume GEODE_MOD_ID is defined elsewhere:
constexpr char GEODE_MOD_ID[] = "geode";
constexpr size_t modIdSize = sizeof(GEODE_MOD_ID) - 1;

int main() {
    // Grinning Face U+1F600
    constexpr EmojiToHexConverter smiley(U"\U0001F600");

    // Compile‑time check
    static_assert(
        std::string_view{smiley.filename} == "geode/1f600.png",
        "Filename must be geode/1f600.png"
    );

    // Runtime check (optional)
    assert(std::string{smiley.filename} == "geode/1f600.png");
    return 0;
}
```

### Example 2: Emoji Sequence with Variation Selector

```cpp
#include <iostream>

// Heart (U+2764) + Variation Selector-16 (U+FE0F)
constexpr EmojiToHexConverter heart(U"\u2764\uFE0F");

int main() {
    // The 0xFE0F selector is dropped; any trailing dash is removed.
    std::cout << "Heart filename: " << heart.filename << "\n";
    // Expected output: Heart filename: geode/2764.png
    return 0;
}
```

### Example 3: Regional Indicator (Flag) Emoji

```cpp
// U+1F1FA (REGIONAL INDICATOR SYMBOL LETTER U)
// U+1F1F8 (REGIONAL INDICATOR SYMBOL LETTER S)
constexpr EmojiToHexConverter flagUS(U"\U0001F1FA\U0001F1F8");

// flagUS.filename == "geode/1f1fa-1f1f8.png"
static_assert(
    std::string_view{flagUS.filename} == "geode/1f1fa-1f1f8.png",
    "Filename should match US flag"
);
```

---

## Notes & Implementation Details

- **`constexpr`‑friendly**  
  Entire conversion is done at compile time when possible, incurring zero runtime overhead.
- **Hex conversion logic**  
  - Nibble‑by‑nibble, lowercased hex (`0123456789abcdef`).  
  - Conditionally emits each nibble to avoid leading zeros (except for the least significant nibble, which is always emitted).
- **Variation selector handling**  
  - Any code point equal to `0xFE0F` (VARIATION SELECTOR-16) is skipped.  
  - If it occurs as the last element, a trailing `'-'` is also removed.
- **Filename buffer sizing**  
  Internally, `filename` must accommodate:
  1. `modIdSize` characters for `GEODE_MOD_ID`
  2. One slash (`/`)
  3. Up to `length * (maxHexDigits + 1)` characters for the full hex + dash sequence  
     (where each code point can emit up to 5 hex digits + 1 dash)
  4. Four characters for the extension `".png"`
  5. One final `'\0'`
- **No dynamic allocation**  
  All storage is in fixed-size static arrays.
- **Assumptions**  
  - `GEODE_MOD_ID` and `modIdSize` are declared in the same translation unit or in an included header.  
  - The input `str` is a compile‑time known `char32_t` literal or array.

---

```cpp
// For reference, a simplified class sketch:

struct EmojiToHexConverter {
    static constexpr char GEODE_MOD_ID[] = "geode";
    static constexpr size_t modIdSize = sizeof(GEODE_MOD_ID) - 1;

    // value[] and filename[] must be sized appropriately
    // to hold the input and the generated path + ".png".
    char32_t value[/* N */];
    char      filename[/* computed max size */];

    template <size_t N>
    constexpr EmojiToHexConverter(char32_t const (&str)[N]) {
        // --- implementation as shown above ---
    }
};
```

With `EmojiToHexConverter`, you get a safe, repeatable mapping from any emoji (or code‑point sequence) to a clean, lowercase hex-based PNG filename at compile time. Enjoy your emoji‑powered assets! 🎉
```


# at scal

```markdown
# TranslatedLabel::initRaw

## Overview
Initializes a `TranslatedLabel` instance using a raw (untranslated) text string. This low‑level initializer ensures that the correct font atlas is in place (falling back to the default atlas if needed), and then delegates to the base `Label::init(...)` method with left alignment and a scale of 1.0. Use this method when you already have a final text string (for example, after manual translation or string composition) and you just want to lay it out in a `TranslatedLabel`.

---

## Parameters

| Name   | Type                   | Description                                                                                         |
| ------ | ---------------------- | --------------------------------------------------------------------------------------------------- |
| text   | `std::string_view`     | The raw UTF‑8 text to display. The caller must ensure the source data remains valid until `initRaw` completes. |

---

## Returns
**`bool`**  
- **`true`** if initialization succeeds (the font atlas is set up and the base `Label::init` call returns success).  
- **`false`** if anything goes wrong (for example, an invalid atlas or a failure in `Label::init`).

---

## Exceptions/Errors
- This function does **not** throw C++ exceptions.
- On failure, it simply returns `false`. Common failure causes include:
  - Invalid or missing font atlas.
  - Underlying `Label::init(...)` returning `false` (e.g., resource loading failure).

---

## Examples

### Example 1: Basic Initialization
```cpp
auto* rawLabel = new TranslatedLabel();
if (!rawLabel->initRaw("Game Over")) {
    // Initialization failed — clean up or handle the error.
    delete rawLabel;
    return;
}
rawLabel->setPosition({ 320.f, 240.f });
this->addChild(rawLabel);
```

### Example 2: Dynamic String Composition
```cpp
std::string playerName = getCurrentPlayerName();
std::string welcome = "Welcome, " + playerName + "!";
TranslatedLabel welcomeLabel;
if (!welcomeLabel.initRaw(welcome)) {
    // Fallback to a simpler message if dynamic text fails
    welcomeLabel.initRaw("Welcome, Player!");
}
welcomeLabel.setAnchorPoint({ 0.5f, 0.5f });
welcomeLabel.setPosition({ screenWidth / 2.0f, screenHeight / 2.0f });
scene->addChild(&welcomeLabel);
```

---

## Notes
- **Default‑Atlas Fallback**  
  If the current font atlas is *not* the default one (`isDefaultAtlas()` returns `false`), `initRaw()` will automatically call  
  ```cpp
  this->addFont("font_default.fnt"_spr);
  ```  
  to ensure that all glyphs are available.
- **Alignment & Scale**  
  Under the hood, `Label::init(...)` is invoked with these parameters:
  ```cpp
  Label::init(
      text, 
      getCurrentAtlas(), 
      BMFontAlignment::Left, 
      1.0f
  );
  ```
- **String Lifetime**  
  Because `text` is received as a `std::string_view`, the caller must keep the original string data alive until after `initRaw` returns. The base `Label::init` is responsible for copying or retaining the text internally.
- **Resource Literal**  
  The `"font_default.fnt"_spr` literal assumes your project defines a user‐defined literal `_spr` that converts a filename into the appropriate sprite/font resource handle.
- **Translated vs. Raw**  
  For labels that require runtime lookup of localized strings (e.g. via a translation key), consider using the higher‐level translation APIs or wrapper methods on `TranslatedLabel`. Use `initRaw` only when you already have the final display string.
```

# n initWrappedR

# `TranslatedLabel::isDefaultAtlas`

## Overview

`isDefaultAtlas` is a convenience method on the `TranslatedLabel` class that checks the current glyph‑range configuration (as provided by your internationalization subsystem) and determines whether the engine should fall back to using a “default” glyph atlas. Internally, it delegates to `i18n::getRequiredGlyphRangesString()` and compares the resulting string to `"default"`.

---

## Signature

```cpp
bool TranslatedLabel::isDefaultAtlas();
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| –         | –    | –           |

---

## Returns

| Return Type | Description                                                                 |
| ----------- | --------------------------------------------------------------------------- |
| `bool`      | `true` if the required‐glyph‐ranges string is exactly `"default"`;          <br>`false` otherwise. |

---

## Exceptions / Errors

This function itself does **not** throw any exceptions. It relies on:

- `i18n::getRequiredGlyphRangesString()`  
  – Typically a non‑throwing accessor in your i18n module.  
  – If your implementation of `getRequiredGlyphRangesString()` can throw, any exceptions will propagate out of this call.

---

## Examples

### Example 1: Conditional atlas loading

```cpp
#include "TranslatedLabel.h"
#include "FontAtlasManager.h"

void setupLabelAtlas(TranslatedLabel& label) {
    if (label.isDefaultAtlas()) {
        // Load the engine’s default font atlas
        FontAtlasManager::instance().loadDefaultAtlas();
    } else {
        // Load a glyph atlas customized for the current locale
        std::string ranges = i18n::getRequiredGlyphRangesString();
        FontAtlasManager::instance().loadAtlasForRanges(ranges);
    }
}
```

### Example 2: Debugging i18n configuration

```cpp
#include "TranslatedLabel.h"
#include <iostream>

void debugAtlasUsage(const TranslatedLabel& label) {
    std::cout << "Glyph ranges key: " 
              << i18n::getRequiredGlyphRangesString()
              << "\nUsing default atlas? " 
              << (label.isDefaultAtlas() ? "yes" : "no") 
              << std::endl;
}

// ...
TranslatedLabel titleLabel(/* ... */);
debugAtlasUsage(titleLabel);
```

---

## Notes

- **String Comparison**  
  The check `getRequiredGlyphRangesString() == "default"` is a simple `std::string` comparison. If performance is critical and you expect this call to be in a hot path, consider caching the result of `getRequiredGlyphRangesString()` rather than invoking it repeatedly.

- **Localization Impact**  
  The meaning of `"default"` here is entirely driven by your i18n configuration. Some projects may use other keys (e.g., `"latin"`, `"cjk"`, `"emoji"`). This method strictly detects the `"default"` key only.

- **Thread Safety**  
  Ensure that your implementation of `i18n::getRequiredGlyphRangesString()` is thread‑safe if you call `isDefaultAtlas()` from multiple threads.

- **Extensibility**  
  If you add new special keywords for atlas selection (for example, `"legacy"` or `"mobile"`), you can extend this method (or add a similar helper) to handle those cases alongside `"default"`.

---

*End of documentation for `TranslatedLabel::isDefaultAtlas`.*

# return Labe

# `TranslatedLabel::initWrapped`

Initializes a translated label with automatic word‑wrapping and scaling.

---

## Overview

`initWrapped` is a convenience initializer for `TranslatedLabel` that:

1. **Retrieves** a localized string via the internationalization system (`i18n::get`).
2. **Wraps** the text to a specified maximum width.
3. **Applies** a uniform scale factor to the font.
4. **Delegates** the actual label‐setup work to `initWrappedRaw`.

This method returns `true` if the underlying setup succeeded, or `false` otherwise.

---

## Function Signature

```cpp
bool TranslatedLabel::initWrapped(
    std::string_view key,
    float wrapWidth,
    float scale
);
```

---

## Parameters

| Name       | Type                | Description                                                                 |
|:-----------|:--------------------|:----------------------------------------------------------------------------|
| `key`      | `std::string_view`  | The localization key identifying the text to display (e.g. `"menu.start"`). |
| `wrapWidth`| `float`             | Maximum line‐width (in pixels) at which the text should wrap.               |
| `scale`    | `float`             | Uniform scale factor for the font size (1.0 = default size, 0.5 = half size). |

---

## Return Value

| Type  | Description                                                                                                       |
|:------|:------------------------------------------------------------------------------------------------------------------|
| `bool`| `true` if the label was successfully initialized with wrapped and scaled text; `false` if an error occurred.      |

---

## Errors / Exceptions

- This function itself does **not** throw C++ exceptions.
- Any failure modes are surfaced via the boolean return value.
- Potential reasons for failure may include:
  - The localization key is missing or invalid.
  - The underlying font or rendering system could not allocate necessary resources.
- For detailed diagnostic information, consult your engine’s logging or error‐reporting subsystem when `initWrapped` returns `false`.

---

## Usage Examples

### Example 1: Basic Wrapped Label

```cpp
#include "TranslatedLabel.hpp"
#include "i18n/System.hpp"

void createStartButtonLabel() {
    TranslatedLabel startLabel;
    // Wrap at 200px, regular font size (1.0)
    bool ok = startLabel.initWrapped("menu.start", 200.0f, 1.0f);
    if (!ok) {
        // Handle initialization failure (e.g., log or fallback)
        LogError("Failed to initialize start button label");
    }
    // Add startLabel to your UI container…
}
```

### Example 2: Scaled Subtitle Text

```cpp
#include "TranslatedLabel.hpp"
#include "i18n/System.hpp"

void showTutorialSubtitle() {
    TranslatedLabel subtitle;
    // Wrap at 300px, smaller text (80% of default size)
    if (!subtitle.initWrapped("tutorial.subtitle", 300.0f, 0.8f)) {
        // Fallback: use a plain label or notify the user
        LogError("Subtitle text init failed");
    }
    subtitle.setPosition(50, 400);
    subtitle.setColor({255, 255, 255});  // white text
    // Render subtitle as part of your scene…
}
```

---

## Notes

- **Separation of Concerns**:  
  `initWrapped` focuses solely on text retrieval, wrapping, and scaling. It then calls `initWrappedRaw`, which performs the low‐level layout and GPU/texture setup.
- **Localization**:  
  The call to `i18n::get(key)` returns the translated string for the current locale. Ensure that your translation files include the given key, or else a fallback/missing‐string marker may appear.
- **Performance**:  
  - Wrapping text and generating new glyph layouts can be relatively expensive. Avoid calling `initWrapped` each frame—reuse or cache the `TranslatedLabel` if possible.
  - If you need to change only the scale or wrap width at runtime, consider exposing a separate API (e.g. `resizeWrapped`) to avoid redoing text‐retrieval or style setup.
- **Thread Safety**:  
  - Typically, UI initialization calls should happen on the main/UI thread. Check your engine’s threading model if you plan to initialize labels asynchronously.
- **Raw API**:  
  If you already have a pre‐translated `std::string` or wide‐string, you can skip `i18n::get` and call `initWrappedRaw` directly:
  ```cpp
  std::string manualText = "Custom message";
  myLabel.initWrappedRaw(manualText, 250.0f, 1.2f);
  ```
  
---

*End of documentation for `TranslatedLabel::initWrapped`.*

# td::string_vie

```markdown
# `TranslatedLabel::initWrappedRaw`

## Overview
Initializes a wrapped `TranslatedLabel` with localized text, ensuring the correct font atlas is loaded before delegating the creation of the wrapped label to the base `Label` implementation. It automatically adds the default font atlas if it has not already been initialized, then wraps the supplied text within the requested width using the current atlas settings.

## Parameters

| Name        | Type              | Description |
|-------------|-------------------|-------------|
| `text`      | `std::string_view` | Localized text to display within the label. |
| `wrapWidth` | `float`            | Maximum width of the label before text wrapping occurs. |
| `scale`     | `float`            | Scale factor to apply to the font size when rendering the text. |

## Returns
- **Type:** `bool`  
- **Description:** `true` if the label was successfully initialized with the wrapped text and font atlas; otherwise, `false`.

## Exceptions/Errors
- This function does not throw exceptions. Any failures in initialization should be handled by the return value (`false`), as dictated by the underlying `Label::initWrapped` implementation.

## Examples

### Example 1: Basic wrapped label initialization
```cpp
TranslatedLabel label;
if (!label.initWrappedRaw("Hello, world!", 200.0f, 1.0f)) {
    Logger::error("Failed to initialize translated label.");
}
```

### Example 2: Multilingual string with custom scale
```cpp
std::string_view localized = getLocalizedText("menu_settings");
TranslatedLabel label;
if (label.initWrappedRaw(localized, 320.0f, 0.85f)) {
    label.setPosition({ 50, 600 });
    addChild(label);
}
```

## Notes
- If the label does not already use the default font atlas, it ensures `"font_default.fnt"` is added before initializing the label.
- Delegates the heavy lifting of wrapping and drawing text to `Label::initWrapped`, passing in the current font atlas and left alignment.
- The wrap width and scale parameters must be positive values to avoid undefined behavior from the underlying label system.
```