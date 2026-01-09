# darken

```markdown
# `Color::darken`

Reduces the perceived brightness of a color by decreasing its lightness component in HSL space.

---

## Overview

The `darken` method creates and returns a new `Color` instance whose lightness (`l`) component in HSL (Hue, Saturation, Lightness) space has been decreased by the specified `factor`. The resulting color retains the original hue, saturation, and alpha channel, but appears darker.

---

## Function Signature

```cpp
Color Color::darken(float factor) const;
```

---

## Parameters

| Name    | Type    | Description                                                                                 |
|---------|---------|---------------------------------------------------------------------------------------------|
| factor  | `float` | The amount to subtract from the color’s lightness (`l`) component in HSL space.            |
|         |         | *Typical range:* `[0.0, 1.0]`. Values outside this range are clamped (see **Notes**).     |

---

## Return Value

**Type:** `Color`  
**Description:** A new `Color` object with the same hue (`h`), saturation (`s`), and alpha (`a`) as the original, but with its lightness decreased by `factor`. If the subtraction would make lightness negative, it is clamped to `0.0` (pure black).

---

## Exceptions / Errors

This method does **not** throw any exceptions in its current implementation. Edge cases (e.g., factor values outside `[0.0, 1.0]`) are handled via clamping rather than error propagation.

---

## Examples

### Example 1: Basic Darkening

```cpp
#include <iostream>
// Assume Color has a constructor Color(r, g, b, a), and toHexString() for demonstration.

int main() {
    // Original color: a medium orange
    Color original(255, 165, 0, 1.0f);
    // Darken by 20% lightness
    Color darker = original.darken(0.2f);

    std::cout << "Original: " << original.toHexString() << "\n"
              << "Darker : " << darker.toHexString() << "\n";
    return 0;
}
```

### Example 2: Clamping at Black

```cpp
// If the factor is large enough, the color becomes black (lightness = 0).
Color nearlyWhite(240, 240, 240, 0.8f);
Color pitchBlack = nearlyWhite.darken(1.0f);  // tries to subtract 100% lightness

// pitchBlack is now rgba(0, 0, 0, 0.8)
```

---

## Notes

1. **HSL Conversion**  
   Internally, `darken` calls `toHSL()` on the original color, modifies the lightness component, and then converts back to RGB via the `Color` constructor that accepts an HSL structure.

2. **Clamping Behavior**  
   ```cpp
   hsl.l = std::max(0.f, hsl.l - factor);
   ```
   This ensures lightness never drops below 0.0. If `factor` is greater than the current `hsl.l`, the result is pure black (lightness = 0).

3. **Negative Factors**  
   Passing a negative `factor` will **increase** the lightness (effectively acting like a “lighten” operation). For a dedicated lighten behavior, consider using a `lighten(float)` method instead, if available.

4. **Alpha Preservation**  
   The alpha channel (`a`) of the original color is preserved in the returned color.

5. **Performance**  
   - Conversion to/from HSL incurs minor overhead.  
   - If you perform many chained lightness adjustments, consider batching them or working in HSL space directly.

6. **Thread Safety**  
   This method does not modify the original `Color` instance. It is `const`‑qualified and can safely be called from multiple threads on the same `Color` object without synchronization.

---

*End of documentation for `Color::darken`*  
```

# fromCCColor3B

# `fromCCColor3B`

Convert a Cocos2d `ccColor3B` (8‑bit RGB) into a normalized floating‑point `Color` (0.0–1.0 range).

---

## Overview

The static method `Color::fromCCColor3B` takes a Cocos2d `ccColor3B` structure—whose red, green, and blue components are expressed as unsigned bytes (0–255)—and returns a `Color` object with each component normalized to the range [0.0, 1.0]. This is especially useful when interoperating between Cocos2d’s byte‑based color representation and your engine’s or application’s float‑based color API. The resulting `Color` will have an alpha value of 1.0 (fully opaque) by default.

---

## Signature

```cpp
static Color Color::fromCCColor3B(const cocos2d::ccColor3B& color);
```

---

## Parameters

| Name    | Type                                    | Description                                       |
|:--------|:----------------------------------------|:--------------------------------------------------|
| `color` | `const cocos2d::ccColor3B&`             | The source RGB color in Cocos2d’s 8‑bit format.   |

---

## Returns

| Type   | Description                                                                          |
|:-------|:-------------------------------------------------------------------------------------|
| `Color`| A new `Color` instance with `r`, `g`, and `b` components normalized to [0.0, 1.0]. The alpha channel is set to 1.0. |

---

## Exceptions / Errors

This function does **not** throw exceptions.  
- Input values are bytes in the range [0, 255], so division by 255.0f is always safe.
- No runtime errors or error codes are produced.

---

## Usage Examples

### Example 1: Converting a pure red `ccColor3B` to `Color`
```cpp
#include "cocos2d.h"
#include "Color.h"  // Assuming your Color class is declared here

void applyBackgroundColor() {
    cocos2d::ccColor3B ccRed = { 255, 0, 0 };
    Color bgColor = Color::fromCCColor3B(ccRed);
    // bgColor.r == 1.0f, bgColor.g == 0.0f, bgColor.b == 0.0f, bgColor.a == 1.0f

    // Example usage: set clear color in your renderer
    renderer->setClearColor(bgColor);
}
```

### Example 2: Tinting a sprite with a pastel green
```cpp
#include "cocos2d.h"
#include "Color.h"

void tintSprite(cocos2d::Sprite* sprite) {
    // Pastel green in byte form (light shade)
    cocos2d::ccColor3B pastelGreen = { 152, 251, 152 };
    
    // Convert to normalized Color
    Color tintColor = Color::fromCCColor3B(pastelGreen);
    
    // Apply to sprite (assuming your Sprite wrapper accepts Color)
    sprite->setColor(tintColor);  
    // Under the hood, setColor will use float-based channels [0–1].
}
```

---

## Notes

- **Alpha Channel**: `ccColor3B` does not include alpha. The returned `Color` assumes full opacity (`a = 1.0f`).
- **Normalization**: Each channel is divided by `255.0f` to map `[0–255] → [0.0–1.0]`.
- **Performance**: This is a simple arithmetic conversion (3 float divisions). It is lightweight and can be used in performance‑sensitive rendering loops.
- **Alternatives**: For RGBA conversion use `ccColor4B` with a similar helper (e.g., `Color::fromCCColor4B`), if you need to preserve alpha from Cocos2d.

---

*End of documentation for `Color::fromCCColor3B`.*

# fromHSL

# `Color::fromHSL`

Convert an HSL color representation into a `Color` object by delegating to the `HSL::toColor` helper. This member function does not modify the calling instance and simply returns a new `Color` corresponding to the provided HSL values.

---

## Synopsis

```cpp
class Color {
public:
    /// Convert an HSL color to an RGB-based Color.
    Color fromHSL(HSL const& hsl) const;
    // ...
};
```

---

## Overview

`Color::fromHSL` takes a hue‑saturation‑lightness (HSL) color description and produces a `Color` object (typically in RGB or your engine’s native format). Internally, it forwards the conversion request to the static helper `HSL::toColor`.

---

## Parameters

| Name | Type            | Description                                                                                       |
|:----:|:---------------:|:-------------------------------------------------------------------------------------------------|
| hsl  | `HSL const &`   | The source color in HSL format. Expected components: <br>- **hue** (in degrees, [0, 360))<br>- **saturation** ([0, 1])<br>- **lightness** ([0, 1]) |

---

## Return Value

**Type:** `Color`  
**Description:** A newly constructed `Color` object representing the same color specified by the HSL input. The returned `Color` is typically in an RGB color space (plus alpha, if applicable).

---

## Exceptions

This function itself does not explicitly throw. However, because it calls `HSL::toColor(hsl)`, any exceptions documented by that static helper may propagate here. Common cases include:

- `std::out_of_range` if one or more HSL components are outside their valid ranges.
- `std::invalid_argument` if the HSL struct contains NaN or infinite values.

Always consult the documentation for `HSL::toColor` to understand its error‑handling behavior.

---

## Examples

### Example 1: Basic Conversion

Convert a pure red color expressed in HSL (hue=0°, saturation=1, lightness=0.5):

```cpp
#include "Color.h"
#include "HSL.h"

int main() {
    HSL hslRed{ 0.0f, 1.0f, 0.5f };                // Hue=0°, S=100%, L=50%
    Color color;                                   // any existing Color instance
    Color red = color.fromHSL(hslRed);             // produce red in RGB

    // Now you can use `red` in your rendering pipeline
    // e.g., renderer.setClearColor(red);
    return 0;
}
```

### Example 2: Generating a Grayscale

A hue and saturation of zero yields a gray tone determined by lightness:

```cpp
#include "Color.h"
#include "HSL.h"

void paintBackground(double lightness) {
    HSL grayscaleHSL{ 0.0, 0.0, static_cast<float>(lightness) }; // Hue/Sat ignored for gray
    Color base;
    Color gray = base.fromHSL(grayscaleHSL);
    // fillRect(x, y, w, h, gray);
}

int main() {
    paintBackground(0.2f);  // dark gray
    paintBackground(0.8f);  // light gray
    return 0;
}
```

---

## Notes

- **Delegation**: This member function simply calls `HSL::toColor(hsl)`. It does not read or modify any members of the calling `Color` object.
- **Const‑correctness**: Marked `const` to indicate it has no side effects on the instance.
- **Range handling**: The behavior for out‑of‑range HSL values (e.g., hue < 0 or > 360, saturation/lightness outside [0,1]) depends entirely on `HSL::toColor`. Common strategies include clamping, wrapping, or throwing exceptions.
- **Performance**: The method is lightweight and incurs only the cost of the underlying HSL→RGB conversion.
- **Thread safety**: Pure function‑style operation—safe for concurrent calls on distinct threads.

---

*End of `Color::fromHSL` documentation*

# fromHSV

```markdown
# `Color::fromHSV`

Construct a `Color` object from an HSV(A) quadruple stored in an ImGui `ImVec4`.

---

## Overview

`Color::fromHSV(const ImVec4& hsv)` is a convenience overload that extracts hue, saturation, value, and alpha channels from an ImGui-style `ImVec4` and delegates the conversion to the primary `fromHSV(float h, float s, float v, float a)` method. This allows you to work directly with ImGui’s native vector type when building colors in HSV color space.

---

## Function Signature

```cpp
static Color Color::fromHSV(ImVec4 const& hsv);
```

---

## Parameters

| Name  | Type                   | Description                                                                                                                                   |
|-------|------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
| `hsv` | `ImVec4 const&`        | A 4D vector containing hue, saturation, value, and alpha channels:  
- **x**: Hue component (0.0–1.0, wrapping around; 0.0 = 0°, 1.0 ≃ 360°)  
- **y**: Saturation component (0.0–1.0)  
- **z**: Value (brightness) component (0.0–1.0)  
- **w**: Alpha (opacity) component (0.0 = fully transparent, 1.0 = fully opaque) |

---

## Return Value

```cpp
Color
```

A new `Color` instance representing the same HSVA values converted into the internal RGBA representation used by the `Color` class.

---

## Exceptions / Error Handling

This function does **not** throw exceptions.  
- Inputs outside the [0.0, 1.0] range may be clamped or wrapped according to the implementation of the underlying `fromHSV(float, float, float, float)` overload.  
- Hue values are typically wrapped modulo 1.0 (i.e., 1.2 → 0.2), while saturation, value, and alpha channels are clamped to [0.0, 1.0].

---

## Examples

### Example 1: Basic HSV to `Color` conversion

```cpp
#include "Color.h"
#include "imgui.h"  // for ImVec4

int main()
{
    // Hue = 0.5 (≈180°), Saturation = 0.8, Value = 0.9, Alpha = 1.0
    ImVec4 hsv = ImVec4(0.5f, 0.8f, 0.9f, 1.0f);
    Color c = Color::fromHSV(hsv);
    
    // c now holds the RGBA equivalent of a teal-like color
    // You can now pass `c` to your rendering pipeline or UI code.
}
```

### Example 2: Reading an HSV color from a color picker

```cpp
#include "Color.h"
#include "imgui.h"

void ShowHSVColorPicker()
{
    static ImVec4 hsvPicker = ImVec4(0.0f, 1.0f, 1.0f, 1.0f);
    
    // ImGui's built-in Hue/Saturation/Value picker widget
    ImGui::ColorEdit4("HSV Picker", &hsvPicker.x, ImGuiColorEditFlags_HDR | ImGuiColorEditFlags_AlphaBar | ImGuiColorEditFlags_NoOptions);
    
    // Convert the picked HSVA value to our Color type
    Color pickedColor = Color::fromHSV(hsvPicker);
    
    // Use `pickedColor` for drawing shapes, backgrounds, etc.
    ImGui::Text("Sample Text");
    ImGui::SameLine();
    ImGui::ColorButton("##pickedColor", pickedColor.toImVec4());
}
```

---

## Notes

- **Wrapper Overload**  
  This overload simply unpacks the four components of an `ImVec4` and forwards them to:
  ```cpp
  static Color Color::fromHSV(float h, float s, float v, float a);
  ```
- **Component Ranges**  
  All components are expected to be in the normalized range [0.0, 1.0]. If your hue is specified in degrees (0–360), you should normalize it by dividing by 360.0f before calling this method.
- **Performance**  
  The indirection introduced by this overload is minimal (a single function call). In performance‑critical loops, you may call the float‑based overload directly to avoid the extra unpacking step.
- **ImGui Dependency**  
  This overload requires including ImGui’s `ImVec4` definition (typically via `#include <imgui.h>`), but it does not introduce any runtime dependency on the ImGui UI framework itself.

---
```


# fromHSV

# `Color::fromHSV`

Converts an HSV (Hue, Saturation, Value) color specification into an RGBA `Color` instance using the standard “chroma” method. This is useful when you want to work in the intuitive HSV color space (e.g. color pickers, procedural color generation) but ultimately need an RGBA color for rendering.

---

## Signature

```cpp
static Color Color::fromHSV(float h, float s, float v, float a);
```

---

## Overview

This function takes four floating‑point components—hue, saturation, value (brightness), and alpha—and computes the corresponding red, green, blue, and alpha channels in the range \[0,1\]. Internally, it:

1. Computes the chroma `c = v * s`.
2. Computes an intermediate value `x = c * (1 − |(h/60 mod 2) − 1|)`.
3. Computes a match value `m = v − c`.
4. Determines which color sector `h` falls into (each 60° slice) to assign `c`, `x`, or `0` to (r,g,b).
5. Adds `m` to each of (r,g,b) so that the resultant channels lie within \[0,1\].

---

## Parameters

| Name | Type   | Description |
|:-----|:-------|:------------|
| `h`  | `float`| **Hue** angle in degrees. Typical range: \[0, 360). Each 60° slice maps to a primary or secondary color (0=red, 120=green, 240=blue). |
| `s`  | `float`| **Saturation**. Range: \[0, 1\]. 0 yields a shade of gray, 1 yields the purest color. |
| `v`  | `float`| **Value** (brightness). Range: \[0, 1\]. 0 is black, 1 is the brightest. |
| `a`  | `float`| **Alpha** (opacity). Range: \[0, 1\]. 0 is fully transparent, 1 is fully opaque. |

---

## Return Value

**Type:** `Color`  
**Description:** An RGBA color where each channel (`r`, `g`, `b`, `a`) is in the range \[0,1\].

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- **No** input-range validation is performed. Passing out‑of‑range values for `h`, `s`, `v`, or `a` may yield unexpected results.
- Floating‑point rounding may introduce minor artifacts (e.g. `r + g + b` might slightly exceed 1.0 in edge cases).

---

## Examples

### 1. Pure Red (fully opaque)

```cpp
#include "Color.hpp"

Color red = Color::fromHSV(0.0f, 1.0f, 1.0f, 1.0f);
// red.r == 1.0f, red.g == 0.0f, red.b == 0.0f, red.a == 1.0f
```

### 2. 50% Gray (no hue, no saturation)

```cpp
Color gray = Color::fromHSV(0.0f, 0.0f, 0.5f, 1.0f);
// gray.r == gray.g == gray.b == 0.5f, gray.a == 1.0f
```

### 3. Semi‑Transparent Cyan

```cpp
// Hue 180° → cyan; saturation=1, value=1, alpha=0.5
Color cyanHalf = Color::fromHSV(180.0f, 1.0f, 1.0f, 0.5f);
// cyanHalf.r == 0.0f, cyanHalf.g == 1.0f, cyanHalf.b == 1.0f, cyanHalf.a == 0.5f
```

### 4. Pastel‑Blue Tone

```cpp
// Lower saturation/value for a pastel look
Color pastelBlue = Color::fromHSV(210.0f, 0.4f, 0.85f, 1.0f);
// pastelBlue ≈ {r:0.51, g:0.64, b:0.85, a:1.0}
```

---

## Notes

- **Hue Wrapping:**  
  The implementation uses `std::fmod(h / 60.0f, 2)` to compute the inner hue position. If you prefer explicit wrapping to \[0,360), you can pre‑normalize with:
  ```cpp
  h = std::fmod(h, 360.0f);
  if (h < 0.0f) h += 360.0f;
  ```
- **Implementation Details:**  
  ```cpp
  float c = v * s;
  float x = c * (1 - std::abs(std::fmod(h / 60.0f, 2) - 1));
  float m = v - c;
  // determine (r,g,b) based on hue sector...
  return { r + m, g + m, b + m, a };
  ```
- **Performance:**  
  This is a fast, branch‑limited conversion suitable for real‑time graphics. Minimal overhead beyond a couple of `fmod`, `abs` and branching per hue sector.
- **Precision:**  
  Minor floating‑point differences may occur across platforms or compilers. If exact reproducibility is required, consider fixed‑point or integer‑based HSV→RGB algorithms.

---

*End of documentation for `Color::fromHSV`.*

# fromInt

# `Color::fromInt`

Convert a packed 32‑bit integer into a normalized RGBA color representation. This static factory method extracts the individual color channels from an integer (0–255 per channel), normalizes them to the 0.0–1.0 range, and returns a `Color` object. The byte‐ordering of the source integer can be selected via the `IntType` enum.

---

## Signature

```cpp
static Color Color::fromInt(int color, Color::IntType type);
```

---

## Overview

`Color::fromInt` takes a 32‑bit integer in which each byte represents one color channel, then unpacks and normalizes these bytes to floats in the [0.0, 1.0] range. By default (or when `type` does not match any special ordering), the method treats the integer as **RGBA** (Red in the highest byte, Alpha in the lowest byte). You can override this interpretation with the `IntType` enum to handle **ARGB**, **ABGR**, or **BGRA** orderings.

---

## Parameters

| Name    | Type                  | Description                                                                                             |
|:--------|:----------------------|:--------------------------------------------------------------------------------------------------------|
| `color` | `int`                 | Packed 32‑bit color value. Each channel is one byte: `<byte3><byte2><byte1><byte0>`.                     |
| `type`  | `Color::IntType`      | Specifies how to interpret the byte order:                                                          
|         |                       | - `RGBA` (default when not matching other cases)  
|         |                       | - `ARGB`  
|         |                       | - `ABGR`  
|         |                       | - `BGRA`  

> **Note:** The enum `IntType` is typically defined as:
> ```cpp
> enum class IntType {
>     RGBA,
>     ARGB,
>     ABGR,
>     BGRA
> };
> ```

---

## Returns

```cpp
Color
```

A new `Color` instance with its channels in the order **(r, g, b, a)**, each component a `float` in the range `[0.0f, 1.0f]`.

---

## Exceptions / Errors

This method does **not** throw exceptions.  
- If an unrecognized `IntType` value is passed (outside the defined enum), the `default` branch in the `switch` interprets the bytes as **RGBA**.  
- Behavior for non‑standard enum values relies on `switch`-fallthrough to `default`.

---

## Examples

### 1. Default RGBA Interpretation

```cpp
// Packed as: 0xRRGGBBAA
int packedRGBA = 0xFF3366CC;  // R=0xFF, G=0x33, B=0x66, A=0xCC

Color color1 = Color::fromInt(packedRGBA, Color::IntType::RGBA);
// color1.r == 1.0f    (255/255)
// color1.g == 0.2f    ( 51/255)
// color1.b == 0.4f    (102/255)
// color1.a == 0.8f    (204/255)
```

### 2. ARGB Interpretation

```cpp
// Packed as: 0xAARRGGBB
int packedARGB = 0xCC3366FF;  // A=0xCC, R=0x33, G=0x66, B=0xFF

Color color2 = Color::fromInt(packedARGB, Color::IntType::ARGB);
// color2.r == 0.2f    ( 51/255)
// color2.g == 0.4f    (102/255)
// color2.b == 1.0f    (255/255)
// color2.a == 0.8f    (204/255)
```

### 3. ABGR and BGRA Interpretations

```cpp
// Packed as: 0xAABBGGRR
int packedABGR = 0xCC6699FF;  // A=0xCC, B=0x66, G=0x99, R=0xFF

Color color3 = Color::fromInt(packedABGR, Color::IntType::ABGR);
// color3.r == 1.0f    (255/255)
// color3.g == 0.6f    (153/255)
// color3.b == 0.4f    (102/255)
// color3.a == 0.8f    (204/255)

// Packed as: 0xBBGGRRAA
int packedBGRA = 0x6699FFCC;  // B=0x66, G=0x99, R=0xFF, A=0xCC

Color color4 = Color::fromInt(packedBGRA, Color::IntType::BGRA);
// color4.r == 1.0f    (255/255)
// color4.g == 0.6f    (153/255)
// color4.b == 0.4f    (102/255)
// color4.a == 0.8f    (204/255)
```

---

## Notes

- **Normalization**: Each channel is divided by 255.0f to convert from an 8‑bit integer to a `float` in [0.0, 1.0].
- **Bit‑shifting**:  
  ```cpp
  v1 = ((color >> 24) & 0xFF) / 255.0f;  // Highest byte
  v2 = ((color >> 16) & 0xFF) / 255.0f;
  v3 = ((color >>  8) & 0xFF) / 255.0f;
  v4 = ((color >>  0) & 0xFF) / 255.0f;  // Lowest byte
  ```
- The `switch` statement rearranges `(v1, v2, v3, v4)` into `(r, g, b, a)` based on the requested `IntType`.
- **Default behavior** is RGBA ordering; no runtime checks or exceptions are performed for invalid enum values.
- This routine assumes a 32‑bit `int` and two’s‑complement arithmetic; it works correctly even if `color` is negative (bit‐pattern is what matters).

# fromString

```markdown
# `Color::fromString`

## Overview
`Color::fromString` is a helper factory that parses a hexadecimal string representation of a 32-bit packed color and converts it into a normalized RGBA `Color` instance. Internally, it delegates the parsing to `geode::utils::numFromString<uint32_t>` with a hexadecimal radix (`16`) and then calls `Color::fromInt` to rearrange the bytes according to the requested `IntType`. This makes it convenient to create colors directly from string literals like `"FF3366CC"` without manually unpacking the bytes.

## Parameters

| Name     | Type                         | Description |
|----------|------------------------------|-------------|
| `color`  | `std::string_view`           | Hexadecimal string that encodes a 32-bit color (`uint32_t`). Each pair of hex digits represents one byte in the order expected by the `IntType` (e.g., RR GG BB AA for RGBA). Non-hex characters or malformed strings result in the default value `0` being used. |
| `type`   | `Color::IntType`             | Describes how the bytes in `color` should be interpreted when mapping to `(r, g, b, a)`. Supported values are: `RGBA`, `ARGB`, `ABGR`, `BGRA`. This value is forwarded to `Color::fromInt`. |

## Returns
```cpp
Color
```
A `Color` instance with each channel (`r`, `g`, `b`, `a`) normalized to the range `[0.0f, 1.0f]` based on the byte values decoded from the string.

## Exceptions / Errors
- This method does **not** throw exceptions.
- If the input string cannot be parsed as a valid hexadecimal number (e.g., it contains invalid characters), `geode::utils::numFromString<uint32_t>` returns an error; `unwrapOr(0)` silences the error and substitutes `0` (corresponding to fully transparent black). 
- Invalid or out-of-range `IntType` values fall back to `Color::fromInt`’s default (RGBA) behavior.

## Examples

### 1. Default RGBA Input
```cpp
Color color = Color::fromString("FF3366CC", Color::IntType::RGBA);
// Interpreted as: R=0xFF, G=0x33, B=0x66, A=0xCC
// Result: r == 1.0f, g ≈ 0.2f, b ≈ 0.4f, a ≈ 0.8f
```

### 2. ARGB Input
```cpp
Color color = Color::fromString("CC3366FF", Color::IntType::ARGB);
// Interpreted as: A=0xCC, R=0x33, G=0x66, B=0xFF
// Result: r ≈ 0.2f, g ≈ 0.4f, b == 1.0f, a ≈ 0.8f
```

### 3. Invalid String Fallback
```cpp
Color color = Color::fromString("not-a-hex", Color::IntType::RGBA);
// Parsing fails; unwrapOr(0) returns 0.
// Result: Fully transparent black (r == g == b == 0.0f, a == 0.0f)
```

## Notes
- Parsing uses `geode::utils::numFromString<uint32_t>(color, 16)` to interpret the input `std::string_view` as a base-16 number.
- Errors during parsing are silently handled via `unwrapOr(0)`, so callers must ensure the input string is a valid hex representation or be prepared for a transparent black fallback.
- The normalized color components are produced by `Color::fromInt`, which unpacks the bytes and divides each channel by `255.0f`.
- The input string should represent exactly the bytes expected by the chosen `IntType` (e.g., `"RRGGBBAA"` for `RGBA`), although leading zeros are permitted.

# from_json

# `from_json`

This free function overload integrates with the [nlohmann::json](https://github.com/nlohmann/json) library’s serialization mechanism to convert a JSON value into a user‐defined `Color` type. When you call `j.get<Color>()` (or otherwise trigger deserialization), this function is invoked via argument‑dependent lookup (ADL) to populate a `Color` instance from a JSON string.

---

## Overview

```cpp
void from_json(nlohmann::json const& j, Color& e);
```

- **Purpose**: Deserialize a JSON string into a `Color` object by forwarding the string to `Color::fromString(...)`.
- **Usage Context**: Enables `nlohmann::json` to automatically handle your custom `Color` type when calling `json::get<Color>()` or when assigning from JSON.

---

## Function Signature

| Modifier & Return Type | Function Name | Parameters                                        |
|------------------------|---------------|---------------------------------------------------|
| `void`                 | `from_json`   | `nlohmann::json const& j, Color& e`               |

---

## Parameters

| Name | Type                               | Description                                                                                                                                  |
|------|------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------|
| `j`  | `nlohmann::json const&`            | The source JSON value. **Must** be a JSON string (e.g. `"Red"`, `"blue"`, etc.).                                                             |
| `e`  | `Color&`                           | Output parameter that will be assigned the deserialized value. After successful return, `e` holds the corresponding `Color` enumeration or object. |

---

## Returns

This function returns `void`. It populates the output parameter `e` with the deserialized `Color`.

---

## Exceptions / Errors

| Exception Type                                | Condition                                                                                                 |
|-----------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| `nlohmann::json::type_error`                  | Thrown by `j.get<std::string>()` if the JSON value is not a string.                                       |
| `std::invalid_argument` (or custom exception) | Thrown by `Color::fromString(...)` if the extracted string does not correspond to any known color value.  |

> **Note**: The exact exception from `Color::fromString` depends on its implementation details. It is common to throw `std::invalid_argument` for unrecognized strings.

---

## Examples

### Example 1: Basic Deserialization of a Single Color

```cpp
#include <iostream>
#include <nlohmann/json.hpp>
#include "Color.hpp"  // Assumes Color::fromString and toString are declared

int main() {
    // JSON source (a simple string)
    nlohmann::json j = "Green";

    // Deserialize into a Color object
    Color c = j.get<Color>();

    std::cout << "Deserialized color: " << c.toString() << "\n";
    // Output: Deserialized color: Green

    return 0;
}
```

### Example 2: Deserializing a Struct Containing a Color Field

```cpp
#include <iostream>
#include <nlohmann/json.hpp>
#include "Color.hpp"

struct Item {
    std::string name;
    Color       color;
};

// Enable JSON (de)serialization for Item
void to_json(nlohmann::json& j, Item const& item) {
    j = nlohmann::json{{"name", item.name}, {"color", item.color.toString()}};
}
void from_json(nlohmann::json const& j, Item& item) {
    j.at("name").get_to(item.name);
    j.at("color").get_to(item.color);  // <<-- uses our from_json for Color
}

int main() {
    // Example JSON for an Item
    auto j = nlohmann::json::parse(R"({
        "name": "Ball",
        "color": "Blue"
    })");

    // Deserialize into Item
    Item it = j.get<Item>();
    std::cout << "Item: " << it.name
              << ", Color: " << it.color.toString()
              << "\n";
    // Output: Item: Ball, Color: Blue

    return 0;
}
```

---

## Notes

1. **Argument‑Dependent Lookup (ADL)**  
   Place `from_json(nlohmann::json const&, Color&)` in the same namespace as `Color` (or in global scope if `Color` is global). This ensures that `json.get<Color>()` automatically finds your overload.

2. **Type Safety**  
   - The function assumes `j` is a JSON _string_. If a different JSON type is passed, `nlohmann::json` will immediately throw a `type_error`.
   - `Color::fromString` should validate the input string and throw a meaningful exception (e.g. `std::invalid_argument`) if the string does not map to a valid color.

3. **Symmetry with `to_json`**  
   For full round‑trip support, you typically implement a corresponding `to_json(nlohmann::json&, Color const&)` that calls `Color::toString()`.

4. **Customization Point**  
   This pattern generalizes to any user‑defined type: simply implement `from_json(...)` and `to_json(...)` overloads to seamlessly integrate with the nlohmann::json library.

---

*End of documentation for `from_json(nlohmann::json const&, Color&)`.*


# hue2rgb

```markdown
# `hue2rgb`

## Overview
`hue2rgb` is a helper function commonly used in color conversion routines, especially when transforming colors from the HSL (Hue, Saturation, Lightness) space to RGB (Red, Green, Blue). Given three intermediate values, it calculates one of the RGB components by interpolating between two base values (`p` and `q`) based on the hue offset (`t`). The function ensures the hue offset wraps within the [0, 1] range and applies the standard HSL-to-RGB interpolation formula.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `p` | `float` | Represents the minimum RGB channel value before interpolation. Typically corresponds to the component value when saturation is 0. |
| `q` | `float` | Represents the maximum RGB channel value when lightness is above the midpoint. Often derived from lightness when saturation is non-zero. |
| `t` | `float` | The hue offset for the specific RGB channel. Should be in the [0, 1] range but the function handles wrap-around internally. |

## Returns
- **Type:** `float`
- **Description:** The interpolated RGB component value corresponding to the provided hue offset, clamped within the range defined by `p` and `q`.

## Exceptions/Errors
- This function does not throw exceptions or produce errors. It performs deterministic floating-point calculations with no dynamic allocations or external dependencies.

## Examples

### Example 1: Calculating the red component during HSL to RGB conversion
```cpp
float p = 0.25f;
float q = 0.75f;
float hueOffsetForRed = 0.15f; // typical HSL hue normalized to [0, 1]
float red = hue2rgb(p, q, hueOffsetForRed);
// Result: interpolated red channel value for the given hue.
```

### Example 2: Handling wrap-around when the hue offset is negative
```cpp
float p = 0.2f, q = 0.8f;
float hueOffsetForBlue = -0.1f; // negative hue offset that needs wrapping
float blue = hue2rgb(p, q, hueOffsetForBlue);
// Function internally wraps -0.1 to 0.9 before interpolation.
```

## Notes
- The function assumes `p` ≤ `q`, which is typical when derived from HSL lightness computations.
- `t` values outside [0, 1] are normalized by adding or subtracting 1, ensuring smooth cyclic interpolation across the hue circle.
- This implementation follows the standard algorithm defined in the CSS and graphics literature for HSL-to-RGB conversion.
- Because the function operates on normalized color components, it is suitable for both floating-point color representations (0.0–1.0) and scaled channels after additional normalization steps.
```

# lighten

# `Color::lighten`

```cpp
// Member of Color class
Color Color::lighten(float factor) const;
```

---

## Overview

`lighten` returns a new `Color` instance whose lightness (L channel in HSL) has been increased by the specified `factor`. Internally, the method converts the calling color from RGB to HSL, bumps its lightness, clamps the result to a maximum of 1.0, and converts it back to RGB—preserving the original alpha component.

---

## Parameters

| Name    | Type   | Description                                                                                 |
|:--------|:-------|:--------------------------------------------------------------------------------------------|
| `factor`| `float`| Amount to change the lightness. Typical values are in the range `[0.0, 1.0]`.<br>- Positive values lighten the color.<br>- Negative values darken the color (lightness is still clamped to `[0.0, 1.0]`). |

---

## Returns

**Type:** `Color`  
**Description:**  
A new `Color` object with its lightness channel increased by `factor` (clamped to `[0.0, 1.0]`) and the same alpha (`a`) as the original.

---

## Exceptions / Errors

`lighten` itself does **not** throw any exceptions.  
- If `factor` is large enough that `hsl.l + factor > 1.0f`, the lightness channel is clamped to `1.0`.  
- If `factor` is negative such that `hsl.l + factor < 0.0f`, the lightness channel is clamped to `0.0`.

Depending on your HSL/RGB conversion routines (`toHSL()` or HSL→RGB conversion), there may be preconditions (e.g., valid color components in `[0,1]`), but `lighten` does not itself perform any additional runtime error checks.

---

## Examples

### Example 1: Lighten a Mid-Tone Color by 20%
```cpp
#include "Color.h"

int main() {
    // A medium slate blue color, semi-opaque
    Color slateBlue(0.42f, 0.35f, 0.80f, 0.9f);

    // Increase lightness by 0.2 (20%)
    Color lighterSlate = slateBlue.lighten(0.2f);

    // Now lighterSlate has the same hue & saturation but is visually brighter.
    // Alpha remains 0.9f
    return 0;
}
```

### Example 2: Darken a Bright Color by 10%
```cpp
#include "Color.h"

int main() {
    Color brightYellow(1.0f, 1.0f, 0.0f, 1.0f);

    // Use a negative factor to darken
    Color darkerYellow = brightYellow.lighten(-0.1f);

    // darkerYellow.l = max(0.0f, brightYellow.l - 0.1f)
    // Alpha remains 1.0f
    return 0;
}
```

### Example 3: Factor Clamping at Extremes
```cpp
#include "Color.h"

int main() {
    Color almostWhite(0.95f, 0.95f, 0.95f, 1.0f);

    // Attempt to lighten by more than the remaining range → clamps to pure white
    Color pureWhite = almostWhite.lighten(0.2f); // lightness = 1.0f

    // Attempt to darken below zero → clamps to black-ish
    Color blackish = almostWhite.lighten(-2.0f); // lightness = 0.0f

    return 0;
}
```

---

## Notes

- **Conversion to HSL/RGB**  
  - `lighten` relies on `Color::toHSL()` to get the HSL representation, and on an HSL→RGB conversion (via an implicit or explicit constructor) to return to RGB space.
- **Clamping**  
  - The lightness component `hsl.l` is clamped to the interval `[0.0f, 1.0f]` using `std::min` (for the upper bound) and implicitly clamped at the lower bound by the semantics of your HSL conversion routine (or you may add an explicit `std::max` if needed).
- **Alpha Preservation**  
  - The alpha channel (`a`) of the source color is preserved in the returned color.
- **Performance**  
  - This method performs a fixed number of arithmetic operations and conversions; it executes in constant time, O(1).
- **Usage Considerations**  
  - For best results, choose `factor` values in the range `[-1.0f, 1.0f]`. Values outside this range still work but will immediately clamp to the extremes (fully dark or fully light).  
  - Negative factors effectively *darken* the color, though the method name is `lighten`. Consider providing a complementary `darken()` wrapper for semantic clarity if you find yourself using negative factors frequently.  

---  
*End of `Color::lighten` documentation.*

# luminance

# `Color::luminance`

Computes the relative luminance of a color using the Rec. 709 specification. This method returns a single floating‑point value that represents how bright the color appears to the human eye by applying perceptual coefficients to the red, green, and blue channels.

---

## Overview

The `luminance()` member function calculates the weighted sum of the red, green, and blue components of a color to produce a single brightness value. This formula is based on the ITU‑R BT.709 (Rec. 709) standard, which is commonly used in video and imaging to reflect human perception (green contributes most strongly to perceived brightness, followed by red, then blue).

---

## Signature

```cpp
float Color::luminance() const;
```

---

## Parameters

This function takes no explicit parameters. It operates on the three member variables of the `Color` instance:

| Member | Type   | Description                                         |
|:-------|:-------|:----------------------------------------------------|
| `r`    | `float`| Red channel component (0.0f to 1.0f, linear space). |
| `g`    | `float`| Green channel component (0.0f to 1.0f, linear space). |
| `b`    | `float`| Blue channel component (0.0f to 1.0f, linear space). |

---

## Returns

| Return Type | Description                                                       |
|:------------|:------------------------------------------------------------------|
| `float`     | The relative luminance of the color, in the range [0.0f, 1.0f].   |

---

## Exceptions / Errors

This method does **not** throw exceptions and does not perform any runtime checks. It is the caller’s responsibility to ensure that `r`, `g`, and `b` are in the expected range (typically 0.0f to 1.0f in linear color space). Out‑of‑range values will still be processed mathematically but may produce unexpected luminance values.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>

// Assume Color is defined somewhere with r, g, b members and luminance().
int main() {
    Color skyBlue{0.529f, 0.808f, 0.922f};
    float bright = skyBlue.luminance();
    std::cout << "Sky blue luminance: " << bright << std::endl;
    // Output (approx.): Sky blue luminance: 0.747
    return 0;
}
```

### Example 2: Comparing Two Colors

```cpp
#include <iostream>

void compareBrightness(const Color& c1, const Color& c2) {
    float L1 = c1.luminance();
    float L2 = c2.luminance();

    if (L1 > L2) {
        std::cout << "First color is brighter.\n";
    } else if (L1 < L2) {
        std::cout << "Second color is brighter.\n";
    } else {
        std::cout << "Both colors have equal luminance.\n";
    }
}

int main() {
    Color red{1.0f, 0.0f, 0.0f};
    Color green{0.0f, 1.0f, 0.0f};
    compareBrightness(red, green);
    // Output: Second color is brighter.
    return 0;
}
```

---

## Notes

- **Coefficient Source**  
  The coefficients (0.2126, 0.7152, 0.0722) come from the ITU‑R BT.709 (Rec. 709) standard and approximate the human eye’s sensitivity to different wavelengths:
  ```cpp
  luminance = 0.2126f * r
            + 0.7152f * g
            + 0.0722f * b;
  ```
- **Linear vs. Gamma‑Corrected Space**  
  For accurate luminance calculations, `r`, `g`, and `b` should be in **linear** color space. If your color data is gamma‑corrected (e.g., sRGB), convert it to linear space before calling `luminance()`.
- **Range Considerations**  
  While common practice is to clamp each channel to [0.0f, 1.0f], this function does not enforce clamping. Negative or >1.0 values will yield mathematically correct—but potentially unintended—results.
- **Performance**  
  The implementation is branch‑free and uses only three multiplications and two additions, making it suitable for high‑performance real‑time applications (e.g., shaders, image processing loops).

---

*End of documentation.*

# toCCColor3B

# `Color::toCCColor3B` — Convert to Cocos2d `ccColor3B`

---

## Overview

The `toCCColor3B` member function converts an instance of your custom `Color` class (whose components are stored as floating-point values in the range `[0.0f, 1.0f]`) into a Cocos2d‑x `cocos2d::ccColor3B` structure (whose components are 8‑bit unsigned integers in the range `[0, 255]`). Internally, each channel (`r`, `g`, `b`) is scaled by 255 and then cast to `uint8_t`. This is commonly used when interfacing with the Cocos2d‑x rendering API that expects 8‑bit color values.

```cpp
cocos2d::ccColor3B Color::toCCColor3B() const {
    return {
        static_cast<uint8_t>(r * 255),
        static_cast<uint8_t>(g * 255),
        static_cast<uint8_t>(b * 255)
    };
}
```

---

## Parameters

This function does **not** take any parameters. It operates on the internal state of the `Color` instance:

| Component | Type   | Description                                     |
|:---------:|:------:|:------------------------------------------------|
| `r`       | `float`| Red channel, expected in the range `[0.0, 1.0]` |
| `g`       | `float`| Green channel, expected in the range `[0.0, 1.0]` |
| `b`       | `float`| Blue channel, expected in the range `[0.0, 1.0]` |

---

## Returns

| Return Type                 | Description                                                                                 |
|:---------------------------:|:--------------------------------------------------------------------------------------------|
| `cocos2d::ccColor3B`        | A struct with 8‑bit red, green, and blue components, each computed as `static_cast<uint8_t>(component * 255)`. |

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- Because it uses a raw `static_cast<uint8_t>`, values of `r`, `g`, or `b` outside the `[0.0f, 1.0f]` range will underflow/overflow when cast to `uint8_t`. If your application may produce out‑of‑range floats, consider clamping beforehand.

---

## Examples

### 1. Basic Conversion

```cpp
#include "Color.hpp"          // Your custom Color definition
#include "cocos2d.h"

int main() {
    // Create a custom Color in normalized float form.
    Color myColor(0.25f, 0.5f, 0.75f);

    // Convert to Cocos2d ccColor3B.
    cocos2d::ccColor3B cocosColor = myColor.toCCColor3B();

    // cocosColor now holds {64, 127, 191}
    std::cout << "Converted color: ("
              << static_cast<int>(cocosColor.r) << ", "
              << static_cast<int>(cocosColor.g) << ", "
              << static_cast<int>(cocosColor.b) << ")\n";

    return 0;
}
```

### 2. Setting a Label’s Color in Cocos2d‑x

```cpp
#include "Color.hpp"
#include "cocos2d.h"

void createLabelWithColor(cocos2d::Scene* scene) {
    // Suppose we have a normalized color we want to use for text.
    Color textColor(1.0f, 0.2f, 0.6f);

    // Convert to ccColor3B and apply to a Label.
    cocos2d::ccColor3B cocosLabelColor = textColor.toCCColor3B();

    auto label = cocos2d::Label::createWithTTF("Hello, World!",
                                               "fonts/Marker Felt.ttf",
                                               36);
    label->setTextColor(cocosLabelColor);  // Set the label color
    label->setPosition({200, 200});
    scene->addChild(label);
}
```

---

## Notes

1. **Range Assumptions**  
   The implementation assumes `r`, `g`, and `b` are already clamped to `[0.0f, 1.0f]`. If there is any chance the values exceed this range, calling code should clamp them to avoid unexpected wraparound when cast to `uint8_t`.

2. **Precision & Rounding**  
   The conversion uses `static_cast<uint8_t>(component * 255)`, which truncates toward zero. For a more accurate rounding, you could modify the implementation to use `std::round(component * 255.0f)` before casting.

3. **Performance**  
   - This conversion is extremely inexpensive (three floating‑point multiplications and casts).  
   - No dynamic memory or allocations are involved.

4. **Thread Safety**  
   - The method is `const` and does not modify any shared state, making it safe to call concurrently on the same `Color` instance.

5. **Alternative Implementations**  
   If you need support for an alpha channel (transparency), consider extending your `Color` class with a `toCCColor4B()` method that returns `cocos2d::ccColor4B` and processes an additional `a` component.

---

*Document last updated: 2023‑10‑03*

# toHSL

```markdown
# `Color::toHSL`

Converts the current RGB/ARGB `Color` instance into its equivalent HSL representation.

---

## Overview

The `toHSL` member function provides a convenient way to transform a `Color` object (typically stored in RGB or ARGB space) into the HSL (Hue, Saturation, Lightness) color space. Under the hood, it simply delegates the conversion logic to the static factory method `HSL::fromColor`.

---

## Syntax

```cpp
Color::HSL Color::toHSL() const;
```

---

## Parameters

This method takes no parameters. It operates on the invoking `Color` instance (`*this`).

| Parameter | Type      | Description                      |
|:---------:|:---------:|:---------------------------------|
| –         | –         | N/A (no parameters)              |

---

## Returns

| Type           | Description                                                                      |
|:--------------:|:---------------------------------------------------------------------------------|
| `Color::HSL`   | A newly constructed HSL struct containing the hue (in degrees), saturation, and lightness components derived from the original color. |

---

## Exceptions / Errors

This function does not throw any exceptions on its own. All error handling or bounds checking (if any) should be implemented inside `HSL::fromColor`. In typical usage, converting a valid `Color` to HSL will not produce errors.

---

## Examples

### Example 1: Basic RGB to HSL Conversion

```cpp
#include "Color.hpp"     // Defines Color and nested HSL types

int main() {
    // Create an RGB color (255, 128, 0) → bright orange
    Color rgbColor(255, 128, 0);

    // Convert to HSL
    Color::HSL hslColor = rgbColor.toHSL();

    std::cout << "Hue: "        << hslColor.hue        << "°\n"
              << "Saturation: " << hslColor.saturation << "\n"
              << "Lightness: "  << hslColor.lightness  << "\n";
    return 0;
}
```

### Example 2: Converting an ARGB Color (with alpha) to HSL

```cpp
#include "Color.hpp"

int main() {
    // Create an ARGB color with partial transparency
    Color argbColor(128, 64, 192, 240); // A=128, R=64, G=192, B=240

    // toHSL ignores alpha for hue/sat/light calculations
    Color::HSL hslValue = argbColor.toHSL();

    // Display HSL & preserve original alpha if needed
    std::cout << "Alpha: "      << argbColor.alpha    << "\n"
              << "Hue: "        << hslValue.hue        << "°\n"
              << "Saturation: " << hslValue.saturation << "\n"
              << "Lightness: "  << hslValue.lightness  << "\n";
    return 0;
}
```

---

## Notes

- **Delegation**: This method is a thin wrapper around `HSL::fromColor(const Color&)`. All conversion logic, including clamping and any floating‑point math, resides in that factory function.
- **Hue Range**: The returned hue is typically in the range [0, 360) degrees.
- **Saturation & Lightness**: Both saturation and lightness components are returned in the normalized range [0.0, 1.0].
- **Alpha Channel**: The alpha (opacity) channel of the original `Color` is ignored for hue, saturation, and lightness calculation. If you need to preserve alpha, read it directly from the `Color` object before or after conversion.
- **Precision & Rounding**: Minor floating‑point rounding differences may occur depending on the underlying numeric types (e.g., `float` vs. `double`).
- **Thread Safety**: Conversion is stateless and does not modify the source `Color`, making it safe for concurrent calls on distinct instances.
```

# toInt

# `Color::toInt`

## Overview
The `toInt` method converts a color represented by floating-point channels (`r`, `g`, `b`, `a`) into a packed 32-bit integer. Each channel is scaled from the `[0.0, 1.0]` range to the `[0, 255]` integer range, then bit-shifted and combined according to the specified `IntType` layout. This method is useful when interfacing with APIs or file formats that expect colors in an integer-packed format.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `type` | `Color::IntType` | Determines the byte order of the resulting integer. Supported layouts include: <br>• `RGBA` (default): red in the most significant byte, alpha in the least significant byte. <br>• `ARGB`: alpha most significant, blue least significant. <br>• `ABGR`: alpha most significant, red least significant. <br>• `BGRA`: blue most significant, alpha least significant. |

## Returns
| Type | Description |
| --- | --- |
| `int` | A 32-bit integer containing the packed color channels in the layout specified by `type`. Each channel occupies one byte, and the exact byte order depends on the chosen layout. |

## Exceptions/Errors
This method does not throw exceptions. However, note that channel values are implicitly clamped via the cast from float to `int` (i.e., values outside `[0.0,1.0]` will result in the equivalent integer after multiplication and truncation, which may produce unexpected results if the input is not already normalized).

## Examples

```cpp
Color skyBlue(0.529f, 0.808f, 0.922f, 1.0f);
int packedDefault = skyBlue.toInt(Color::IntType::RGBA);
// packedDefault now contains the color as 0x87CEE5FF (bytes: R=0x87, G=0xCE, B=0xE5, A=0xFF)

Color translucentRed(1.0f, 0.0f, 0.0f, 0.5f);
int packedARGB = translucentRed.toInt(Color::IntType::ARGB);
// packedARGB now contains 0x80FF0000 (bytes: A=0x80, R=0xFF, G=0x00, B=0x00)
```

```cpp
Color forestGreen(0.133f, 0.545f, 0.133f, 0.75f);
int packedABGR = forestGreen.toInt(Color::IntType::ABGR);
// packedABGR produces 0xBF228A22 (bytes: A=0xBF, B=0x22, G=0x8A, R=0x22)

int packedBGRA = forestGreen.toInt(Color::IntType::BGRA);
// packedBGRA produces 0x228A22BF (bytes: B=0x22, G=0x8A, R=0x22, A=0xBF)
```

## Notes
- Each channel is scaled by 255 and truncated via `static_cast<int>`. For full fidelity, ensure channel values are within `[0.0f, 1.0f]`; otherwise, the cast can underflow or overflow the expected byte range.
- The method assumes `int` is at least 32 bits. The packed result combines four 8-bit channels into a single integer, with specific shifts (`<< 24`, `<< 16`, `<< 8`, no shift) depending on the desired byte order.
- The default `switch` case corresponds to the `RGBA` layout, ensuring backward compatibility if new `IntType` values are added in the future.
- This method does not perform gamma correction; it simply linearly scales the stored float channels.

# toString

# `Color::toString`

## Overview
`Color::toString` provides a human-readable hex representation of the color by first converting the RGBA channels into a packed 32-bit integer (through `Color::toInt`) and then formatting that integer as an 8-digit uppercase hexadecimal string. This is useful for serialization, debugging, logging, or any scenario where a consistent textual color code is required.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `type` | `Color::IntType` | Indicates the byte order/layout that should be used when packing the color channels. Accepts the same layout options as `Color::toInt` (e.g., `RGBA`, `ARGB`, `ABGR`, `BGRA`). |

## Returns

| Type | Description |
| --- | --- |
| `std::string` | An 8-character uppercase hexadecimal string representing the packed color (e.g., `"FF00A0FF"`). Each pair of characters corresponds to one color channel, ordered according to the specified `IntType`. |

## Exceptions/Errors
This method does not throw exceptions. It relies on `Color::toInt`, which also guarantees no exceptions. Ensure that the source channels are normalized (within `[0.0f, 1.0f]`) before calling to avoid unexpected packed values.

## Examples

```cpp
Color skyBlue(0.529f, 0.808f, 0.922f, 1.0f);
std::string hexRGBA = skyBlue.toString(Color::IntType::RGBA);
// hexRGBA == "87CEE5FF"
```

```cpp
Color translucentRed(1.0f, 0.0f, 0.0f, 0.5f);
std::string hexARGB = translucentRed.toString(Color::IntType::ARGB);
// hexARGB == "80FF0000"
```

## Notes
- `toString` depends on `Color::toInt` to convert float channels into a packed 32-bit integer. Any normalization or channel clamping happens during that conversion.
- The formatted string is always 8 characters long, with uppercase hexadecimal digits and leading zeros (`fmt::format("{:08X}", ...)`).
- No gamma correction or color space conversion is performed; the method represents the internal floating-point channels directly.
- Changing the `IntType` affects both the packed integer and the resulting hex string, so choose the layout that matches the external API or file format you are targeting.

# to_json

# `to_json` Function Documentation

## Overview

The `to_json` function is a [*nlohmann::json*](https://github.com/nlohmann/json) custom serializer hook that converts a user-defined `Color` object into a JSON value. By defining this free-function overload in the same namespace (or in a namespace visible to argument-dependent lookup), you enable seamless serialization of `Color` instances whenever you assign or dump them into a `nlohmann::json` object. Internally, `to_json` simply invokes the `Color::toString()` method and stores the resulting string in the JSON value.

---

## Function Prototype

```cpp
void to_json(nlohmann::json& j, Color const& e);
```

---

## Parameters

| Parameter                | Type                          | Description                                                                                       |
|:-------------------------|:------------------------------|:--------------------------------------------------------------------------------------------------|
| `j`                       | `nlohmann::json&`             | Reference to the JSON value that will be populated with the serialized representation of `e`.    |
| `e`                       | `Color const&`                | Constant reference to the `Color` object to be serialized into JSON.                              |

---

## Returns

| Return Type | Description                                                                                   |
|:------------|:----------------------------------------------------------------------------------------------|
| `void`      | The function writes directly into the provided `nlohmann::json& j`; no value is returned.     |

---

## Exceptions / Errors

Although `to_json` itself does not explicitly throw, the following errors may propagate:

| Exception Type             | Scenario                                                                                     |
|:---------------------------|:---------------------------------------------------------------------------------------------|
| `std::bad_alloc`           | If JSON allocation fails when assigning the resulting string to `j`.                         |
| `std::exception` (or derived) | If `Color::toString()` internally throws (e.g., due to invalid color data or formatting).    |

> **Note**: If your `Color::toString()` is guaranteed not to throw, then only allocation failures from the JSON library need to be considered.

---

## Examples

### Example 1: Basic Serialization

```cpp
#include <iostream>
#include <nlohmann/json.hpp>
#include "Color.hpp"  // Your Color class header

// Ensure to_json is declared in the same namespace as Color or in global scope for ADL:
void to_json(nlohmann::json& j, Color const& e) {
    j = e.toString();
}

int main() {
    Color skyBlue{135, 206, 235};          // Construct a Color (e.g., RGB constructor)
    nlohmann::json j = skyBlue;            // Implicitly calls to_json
    std::cout << j.dump() << std::endl;    // Outputs: "\"#87ceeb\"" (or another string format)
    return 0;
}
```

### Example 2: Embedding in a Larger JSON Structure

```cpp
#include <iostream>
#include <nlohmann/json.hpp>
#include "Color.hpp"

void to_json(nlohmann::json& j, Color const& e) {
    j = e.toString();
}

struct Theme {
    std::string name;
    Color      primary;
    Color      accent;
};

void to_json(nlohmann::json& j, Theme const& t) {
    j = nlohmann::json{
        {"name", t.name},
        {"primary", t.primary},   // Calls Color → JSON
        {"accent",  t.accent}     // Calls Color → JSON
    };
}

int main() {
    Theme myTheme{"Oceanic", {0, 105, 148}, {0, 168, 232}};
    nlohmann::json jTheme = myTheme;
    std::cout << jTheme.dump(2) << std::endl;

    /* Example output:
    {
      "name": "Oceanic",
      "primary": "#006994",
      "accent": "#00A8E8"
    }
    */
    return 0;
}
```

---

## Notes

1. **Argument-Dependent Lookup (ADL)**  
   For `nlohmann::json` to automatically detect your custom `to_json` overload, place it either:
   - In the same namespace as `Color`, or  
   - In the global namespace (if `Color` is in global scope).

2. **String-Only Representation**  
   This implementation emits the color as a single JSON string (e.g., `"#RRGGBB"` or a named color).  
   If you require a more elaborate JSON object (e.g., separate `r`, `g`, `b` fields), you can modify `to_json` accordingly:
   ```cpp
   void to_json(nlohmann::json& j, Color const& e) {
       j = nlohmann::json{ {"r", e.r()}, {"g", e.g()}, {"b", e.b()} };
   }
   ```

3. **Consistency with `from_json`**  
   If you provide a serializer (`to_json`), consider also providing a corresponding deserializer (`from_json`) to round‑trip your `Color` object effortlessly.

4. **Exception Safety**  
   The operation is _strongly exception-safe_: if an exception is thrown (e.g., out-of-memory or bad string data), no partial or invalid JSON value will be produced.

---

*Document generated on `2023-09-XX`*