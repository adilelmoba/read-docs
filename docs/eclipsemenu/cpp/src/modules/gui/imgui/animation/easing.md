# easeInBack

# `easeInBack`

## Overview
The `easeInBack` function is an **easing** (interpolation) function from the “Back” family. It accelerates the interpolation starting from zero velocity while briefly “overshooting” the initial value in the opposite direction. This creates a subtle pull‑back effect at the beginning of an animation or transition, making movements feel more dynamic and organic.

---

## Function Signature

```cpp
double easeInBack(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                           |
|:----:|:------:|:------------------------------------------------------------------------------------------------------|
| `t`  | double | Normalized progress (time) parameter, typically in the range **`[0, 1]`**. Represents how far along the animation is. |

---

## Returns

**Type:** `double`  
**Description:**  
The eased progress value. For a given input `t`, the function returns a value that starts (at `t = 0`) slightly negative (the “back” overshoot), then accelerates forward to reach exactly `1.0` when `t = 1`.  

---

## Exceptions / Error Handling

This function **does not** throw exceptions.  
- If `t` is outside the `[0, 1]` range, the function will still compute a result based on the polynomial, but the output will lie outside the usual `[0, 1]` interpolation band.

---

## Examples

### Example 1: Basic C++ Animation Loop
```cpp
#include <iostream>

// Ease-in-back function
double easeInBack(double t) {
    return 2.70158 * t * t * t - 1.70158 * t * t;
}

int main() {
    // Simulate an animation loop
    const int frames = 60;
    for (int i = 0; i <= frames; ++i) {
        double t = static_cast<double>(i) / frames;   // Normalize to [0,1]
        double eased = easeInBack(t);
        std::cout << "Frame " << i
                  << " | t=" << t
                  << " | eased=" << eased << std::endl;
    }
    return 0;
}
```

### Example 2: Moving an Object Along X-Axis
```cpp
#include <vector>
#include <iostream>

// Ease-in-back function (same as above)
double easeInBack(double t) {
    return 2.70158 * t * t * t - 1.70158 * t * t;
}

struct Point {
    double x, y;
};

int main() {
    Point start{ 0.0, 0.0 };
    Point end{ 100.0, 0.0 };
    const int steps = 10;
    std::vector<Point> path;

    for (int i = 0; i <= steps; ++i) {
        double t = double(i) / steps;
        double progress = easeInBack(t);
        Point p { 
            start.x + (end.x - start.x) * progress,
            start.y + (end.y - start.y) * progress
        };
        path.push_back(p);
    }

    // Print the path
    for (auto& p : path) {
        std::cout << "x: " << p.x << ", y: " << p.y << std::endl;
    }
    return 0;
}
```

---

## Notes

- **Magic Constants**  
  - `2.70158` and `1.70158` are derived from the standard “Back” easing formula with an overshoot factor `s ≈ 1.70158`.  
  - You can tweak the overshoot by replacing `1.70158` with another ‘s’ value (+1) and recalculating the coefficients accordingly.

- **Input Domain**  
  - Designed for `t` in `[0,1]`.  
  - If you feed `t` outside this range, you’ll get extrapolated (and possibly non‑intuitive) results.

- **Performance**  
  - Uses only a few floating‑point operations—ideal for real‑time animations (game loops, UI transitions, etc.).

- **Related Easing Variants**  
  - **easeOutBack**: Overshoots at the end of the interval.  
  - **easeInOutBack**: Combines both start and end overshoots for a symmetric effect.

---

*Happy animating!* 🎨✨

# easeInBounce

# `easeInBounce`

A C++ easing function that produces a “bounce” acceleration curve at the beginning of an animation (the “ease‐in” variant of the bounce effect). This function is typically used in UI/graphics animation to simulate an object accelerating with a bouncing motion at the start of its transition.

---

## Overview

```cpp
double easeInBounce(double t) {
    return 1.0 - easeOutBounce(1.0 - t);
}
```

- **Purpose**: Creates an “ease‐in bounce” interpolation, where motion starts slowly, bounces briefly, and then accelerates toward the end.
- **Behavior**: Internally leverages the “ease‐out bounce” function (`easeOutBounce`) by inverting the input and output, producing the inverse bounce curve.
- **Use case**: Ideal for animations where an object appears to drop in or spring into view, giving a playful effect at the start of the movement.

---

## Parameters

| Name | Type   | Description                                                                                   |
|:----:|:------:|:----------------------------------------------------------------------------------------------|
| `t`  | `double` | Normalized time or progress value, typically in the range **[0.0, 1.0]**. <br> - **0.0** = start of animation<br> - **1.0** = end of animation |

---

## Returns

| Type     | Description                                                                                          |
|:--------:|:-----------------------------------------------------------------------------------------------------|
| `double` | The eased value corresponding to input `t`, also **in the range [0.0, 1.0]** (assuming `t` is in [0,1]). |

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- **No built-in error handling** for out‑of‑range inputs; if `t` is outside [0,1], the result will be extrapolated based on the formula.

---

## Examples

Below are two practical examples showing how `easeInBounce` might be used in an animation loop or calculations.

### 1. Console Output of Eased Values

Prints a table of eased values for ten equal time‐steps:

```cpp
#include <iostream>
#include <iomanip>

// Assume easeOutBounce is defined elsewhere
double easeOutBounce(double t);

double easeInBounce(double t) {
    return 1.0 - easeOutBounce(1.0 - t);
}

int main() {
    std::cout << "t\t| easeInBounce(t)\n";
    std::cout << "---------------------\n";
    for (int i = 0; i <= 10; ++i) {
        double t = i / 10.0;
        std::cout << std::fixed << std::setprecision(2)
                  << t << "\t| " << easeInBounce(t) << "\n";
    }
    return 0;
}
```

### 2. Integrating into a Frame-by-Frame Animation

Simulate an animation’s `y` position dropping with a bounce‐in effect:

```cpp
#include <iostream>

// External dependency
double easeOutBounce(double t);

double easeInBounce(double t) {
    return 1.0 - easeOutBounce(1.0 - t);
}

void animateBounceIn(double startY, double endY, double durationSeconds) {
    const int fps = 60;
    for (int frame = 0; frame <= fps * durationSeconds; ++frame) {
        double t = static_cast<double>(frame) / (fps * durationSeconds);
        double eased = easeInBounce(t);
        double currentY = startY + (endY - startY) * eased;
        // Render or set object Y position to currentY...
        std::cout << "Frame " << frame << ": Y = " << currentY << "\n";
    }
}

int main() {
    animateBounceIn(0.0, 300.0, 1.0);  // Animate from y=0 to y=300 over 1 second
    return 0;
}
```

---

## Notes

1. **Dependency on `easeOutBounce`**  
   The `easeInBounce` function delegates to `easeOutBounce`. Ensure you have a correct implementation of `easeOutBounce(double t)`, for example:
   ```cpp
   double easeOutBounce(double t) {
       if (t < 1/2.75) {
           return 7.5625 * t * t;
       } else if (t < 2/2.75) {
           t -= 1.5/2.75;
           return 7.5625 * t * t + 0.75;
       } else if (t < 2.5/2.75) {
           t -= 2.25/2.75;
           return 7.5625 * t * t + 0.9375;
       } else {
           t -= 2.625/2.75;
           return 7.5625 * t * t + 0.984375;
       }
   }
   ```
2. **Domain & Clamping**  
   - Intended input range: **0.0 ≤ t ≤ 1.0**.  
   - If `t` is outside this range, the output will not be clamped automatically.
3. **Performance**  
   - Very lightweight; suitable for real‐time animations.  
   - No dynamic memory allocation or branches beyond the call to `easeOutBounce`.
4. **Easing Convention**  
   - Follows Robert Penner’s easing equations convention.  
   - “Ease‐in” variant means the bounce effect appears at the start of the interpolation.

---

<sub>Documentation generated on _(YYYY‑MM‑DD)_ for version 1.0 of the easing library.</sub>

# easeInCirc

# `easeInCirc`

A compact Circular “ease‐in” easing function. This function is commonly used in animations to produce a smooth acceleration at the start of an interval, following a circular curve.


---

## Overview

Calculates a circular easing‐in value based on the input parameter **t**, where **t** typically ranges from 0.0 to 1.0.  
- At **t = 0.0**, the result is 0.0 (start of the movement).  
- At **t = 1.0**, the result is 1.0 (end of the movement).  

The mathematical definition is:

<div align="center">  
\[
\text{easeInCirc}(t) = 1 - \sqrt{1 - t^2}
\]
</div>


---

## Function Signature

```cpp
double easeInCirc(double t);
```

---

## Parameters

| Name | Type   | Description                                                                 |
|:----:|:------:|:----------------------------------------------------------------------------|
| t    | double | Normalized time or progress (ideally in the range \[0.0, 1.0\]).            |

---

## Returns

| Return Type | Description                                                                                  |
|:-----------:|:---------------------------------------------------------------------------------------------|
| `double`    | The eased value corresponding to the input **t**, ranging from 0.0 (at **t=0**) to 1.0 (at **t=1**). |

---

## Exceptions / Errors

- **Domain Errors**  
  If **t** is outside the interval \[-1.0, 1.0\], the expression `1.0 - t*t` becomes negative, and `sqrt(…)` will produce a NaN (not‐a‐number) in standard IEEE‑754 floating‐point arithmetic.
- **No built‑in checks**  
  This function does not perform explicit range clamping. It is the caller’s responsibility to ensure **t** ∈ \[0.0, 1.0\] for meaningful animation results.

---

## Examples

### Example 1: Simple Console Output

```cpp
#include <iostream>
#include <iomanip>
#include <cmath>

// easeInCirc implementation
double easeInCirc(double t) {
    return 1.0 - std::sqrt(1.0 - t * t);
}

int main() {
    std::cout << std::fixed << std::setprecision(4);
    for (double t = 0.0; t <= 1.0; t += 0.25) {
        std::cout << "t = " << t
                  << " => easeInCirc(t) = " << easeInCirc(t)
                  << std::endl;
    }
    return 0;
}
```

**Expected output:**
```
t = 0.00 => easeInCirc(t) = 0.0000
t = 0.25 => easeInCirc(t) = 0.0317
t = 0.50 => easeInCirc(t) = 0.1339
t = 0.75 => easeInCirc(t) = 0.3301
t = 1.00 => easeInCirc(t) = 1.0000
```

---

### Example 2: Animating a GUI Property Over Frames

```cpp
// Pseudo-code for a GUI animation loop

double startX = 100.0;
double endX   = 500.0;
double durationSec = 2.0;  // 2-second animation
double elapsedSec  = 0.0;
const double fps = 60.0;

while (elapsedSec < durationSec) {
    double t = elapsedSec / durationSec;       // normalize to [0,1]
    double eased = easeInCirc(t);               // apply easing
    double currentX = startX + (endX - startX) * eased;

    // Render or set position of the GUI element
    setElementPosition(currentX, /* y = */ 200.0);

    // Wait for next frame
    wait(1.0 / fps);
    elapsedSec += 1.0 / fps;
}

// Ensure final position is exactly endX
setElementPosition(endX, 200.0);
```

In this example, the horizontal position of a GUI element moves from `startX` to `endX` with a circular ease-in over 2 seconds, rendering at 60 frames per second.

---

## Notes

- **Performance**  
  The implementation uses a single `std::sqrt` call and a few arithmetic operations, making it very fast and suitable for real‐time applications (e.g., games, interactive UIs).
- **Input Range**  
  For conventional easing, keep **t** clamped to \[0.0, 1.0\]. Values outside this range will still compute, but may produce NaNs or values outside \[0,1\].
- **Inverting or Mirroring**  
  - To get a _circular ease-out_, you can mirror the function:  
    ```cpp
    double easeOutCirc(double t) {
        return std::sqrt(1.0 - (t - 1.0) * (t - 1.0));
    }
    ```
  - To get a _circular ease-in-out_, combine the two halves appropriately.
- **Precision**  
  In extremely performance‐sensitive environments, consider single‐precision (`float`) variants if the minor loss in accuracy is acceptable.

---

*End of documentation for `easeInCirc`.*

# easeInCubic

```markdown
# `easeInCubic`

A simple “ease‑in” easing function using a cubic curve. This function accelerates motion from zero velocity, producing a smooth start in animations or transitions.

---

## Overview

The `easeInCubic` function implements a cubic easing‑in equation:

```
f(t) = t³
```

- As `t` goes from 0 to 1, the output transitions from 0 to 1, starting slowly and accelerating toward the end.
- Commonly used in animation and tweening libraries to produce more natural motion.

---

## Function Signature

```cpp
double easeInCubic(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                  |
|------|--------|----------------------------------------------------------------------------------------------|
| `t`  | double | Normalized progress value. Typically in the range **[0.0, 1.0]**, where:<br>- `0.0` = start state<br>- `1.0` = end state |

---

## Returns

| Type   | Description                                                                                  |
|--------|----------------------------------------------------------------------------------------------|
| double | The eased progress value, computed as `t * t * t`.                                           |

---

## Exceptions / Errors

This function does not throw exceptions and contains no error states of its own.  
However, behavior for inputs outside the usual `[0.0, 1.0]` range is mathematically valid (e.g., negative or >1.0) but may not produce meaningful easing results in the context of animations.

---

## Usage Examples

### Example 1: Simple Animation Progress

```cpp
#include <iostream>
#include <cmath>

// Prototype
double easeInCubic(double t);

int main() {
    const int steps = 10;
    for (int i = 0; i <= steps; ++i) {
        double t = static_cast<double>(i) / steps;
        double easeValue = easeInCubic(t);
        std::cout << "t = " << t
                  << " -> easeInCubic = " << easeValue
                  << std::endl;
    }
    return 0;
}

// Definition
double easeInCubic(double t) {
    return t * t * t;
}
```

**Output:**
```
t = 0       -> easeInCubic = 0
t = 0.1     -> easeInCubic = 0.001
t = 0.2     -> easeInCubic = 0.008
...
t = 0.9     -> easeInCubic = 0.729
t = 1.0     -> easeInCubic = 1
```

### Example 2: Interpolating Between Two Values

```cpp
#include <iostream>

// Ease-in cubic interpolation between a start and end value
double interpolateEaseIn(double start, double end, double t) {
    double easedT = easeInCubic(t);
    return start + (end - start) * easedT;
}

int main() {
    double startPos = 0.0;
    double endPos   = 100.0;
    
    // Simulate animation at 25%, 50%, 75%, 100%
    for (double t : {0.25, 0.50, 0.75, 1.0}) {
        double current = interpolateEaseIn(startPos, endPos, t);
        std::cout << "t=" << t << " -> position=" << current << std::endl;
    }
    return 0;
}

// Definition
double easeInCubic(double t) {
    return t * t * t;
}
```

**Sample Output:**
```
t=0.25 -> position=1.5625
t=0.50 -> position=12.5
t=0.75 -> position=42.1875
t=1.00 -> position=100
```

---

## Notes

1. **Domain Considerations**  
   - Although the function mathematically accepts any `double`, it is designed for normalized inputs in `[0.0, 1.0]`.  
   - Values outside this range will extrapolate the curve (e.g., `t < 0.0` yields a negative result, `t > 1.0` accelerates beyond the end).

2. **Performance**  
   - The implementation uses one multiplication and is extremely fast.  
   - Ideal for real‑time applications such as games, UI animations, and timeline tweens.

3. **Contrast with Other Easing Functions**  
   - **easeOutCubic**: Decelerates to zero velocity (f(t) = (t−1)³ + 1).  
   - **easeInOutCubic**: Combines both behaviors for a smooth start and end.

4. **Pure Function**  
   - No side effects, global state, or dependencies—safe for concurrent use.

---
```markdown
```

# easeInElastic

# `easeInElastic`

A smooth “elastic” easing function that accelerates from zero velocity with an elastic bounciness effect. This function is commonly used in animations to create a dramatic, spring-like start.

---

## Overview

The `easeInElastic` function maps a normalized time parameter _t_ (in the range [0, 1]) to an eased output value, producing an elastic “pull‐back” effect at the beginning of the animation. At _t_ = 0 and _t_ = 1, the function returns _t_ exactly, ensuring the animation starts and ends at the correct positions.

---

## Function Prototype

```cpp
#include <cmath>
#include <numbers>

// t must be in [0.0, 1.0]
double easeInElastic(double t);
```

---

## Parameters

| Name | Type   | Description                                                  |
|------|--------|--------------------------------------------------------------|
| t    | double | Normalized time parameter, expected in the range [0.0, 1.0]. |

---

## Returns

| Type   | Description                                                                                       |
|--------|---------------------------------------------------------------------------------------------------|
| double | Eased value corresponding to input _t_, producing an elastic‐in effect. For _t_ = 0 or _t_ = 1, returns _t_ directly. |

---

## Exceptions / Errors

- **Domain Consideration**:  
  The function is designed for _t_ ∈ [0, 1]. Supplying values outside this range may produce unexpected results due to the use of `std::pow` and `std::sin`.
- **C++ Standard Library Errors**:  
  No exceptions are explicitly thrown by `easeInElastic`. However, if your environment treats domain errors or range errors in math functions as exceptions, be aware that calling `std::pow` or `std::sin` with out‐of‐domain inputs could trigger them.

---

## Examples

### Example 1: Basic Usage in an Animation Loop

```cpp
#include <iostream>
#include <cmath>
#include <numbers>

// Easing function declaration
double easeInElastic(double t);

int main() {
    // Simulate an animation from t=0 to t=1 in steps of 0.1
    for (double t = 0.0; t <= 1.0; t += 0.1) {
        double easedValue = easeInElastic(t);
        std::cout << "t = " << t
                  << ", eased = " << easedValue << std::endl;
    }
    return 0;
}
```

**Output** (partial):
```
t = 0, eased = 0
t = 0.1, eased ≈ -0.000976  // slightly negative bounce-back
t = 0.2, eased ≈ -0.008302
...
t = 0.9, eased ≈ 0.709
t = 1, eased = 1
```

### Example 2: Integrating with a GUI Framework

Suppose you’re animating the horizontal position of a sprite in a game engine:

```cpp
#include <numbers>
#include <cmath>

// Your easing function
double easeInElastic(double t);

// Animation function: interpolates position from startX to endX
double animateElastic(double startX, double endX, double t) {
    double easedT = easeInElastic(t);
    return startX + (endX - startX) * easedT;
}

// In your render/update loop...
void renderFrame(double deltaTime) {
    static double elapsed = 0.0;
    const double duration = 2.0; // seconds
    elapsed = std::min(elapsed + deltaTime, duration);

    double progress = elapsed / duration;       // normalize to [0,1]
    double x = animateElastic(100.0, 500.0, progress);

    // drawSpriteAt(x, y);
}
```

---

## Notes

- **Mathematical Constants**:  
  The constant `c4` is defined as `(2 * π) / 3`, determining the period of the sinusoidal oscillation.

- **Early Exit**:  
  To ensure the animation starts and ends cleanly, the function returns _t_ immediately if _t_ is 0 or 1.

- **Behavior Near t=0**:  
  For very small _t_, the output dips slightly negative (the “elastic recoil”) before rapidly accelerating upwards.

- **Performance**:  
  This implementation involves a call to `std::pow` and `std::sin` on each invocation—consider caching or reducing sample rate if you’re performance‐sensitive (e.g., in a tight render loop).

- **Range Enforcement**:  
  It is the caller’s responsibility to constrain _t_ to [0,1]. Values outside this range can lead to unexpected or non‐monotonic outputs.

---

*End of Documentation*

# easeInExpo

# `easeInExpo`

An exponential “ease‑in” function that accelerates motion from zero velocity, following Robert Penner’s easing equations. It’s commonly used in animations and transitions to create a smooth start that gains speed exponentially.

---

## Overview

The `easeInExpo` function maps a normalized time parameter `t` to an eased value using an exponential curve:

- At **t = 0**, the function returns **0** exactly.
- As **t** increases toward **1**, the output accelerates exponentially from 0 and reaches **1** at **t = 1**.
- Outside the canonical range [0, 1], the same formula applies but results may lie outside [0, 1] (and may overflow for large values).

---

## Function Signature

```cpp
double easeInExpo(double t);
```

---

## Parameters

| Name | Type    | Description                                                                                                                                         |
|:----:|:--------|:----------------------------------------------------------------------------------------------------------------------------------------------------|
| t    | `double`| The normalized time or progress parameter, typically in the interval **[0, 1]**, where:<br>- **0** represents the start of the motion.<br>- **1** represents the end. |

---

## Returns

| Type     | Description                                                                                          |
|:--------:|:-----------------------------------------------------------------------------------------------------|
| `double` | The eased value corresponding to the input **t**, accelerating exponentially from 0 up to 1.         |

---

## Exceptions / Errors

- **No C++ exceptions** are thrown by this function.
- Internally, it uses `std::pow`. In extreme cases (e.g., very large **t**), this may set floating‑point error flags (such as overflow) and yield `+∞` or `NaN`.
- **Recommended usage**: Clamp **t** to the [0, 1] range to avoid unexpected output or overflow:
  ```cpp
  t = std::clamp(t, 0.0, 1.0);
  ```

---

## Examples

### 1. Basic Usage

```cpp
#include <iostream>
#include <iomanip> // std::setprecision

double easeInExpo(double t) {
    return t == 0.0 ? t : std::pow(2.0, 10.0 * t - 10.0);
}

int main() {
    std::cout << std::fixed << std::setprecision(6);
    std::cout << "t = 0.0 → " << easeInExpo(0.0) << "\n";  // 0.000000
    std::cout << "t = 0.25 → " << easeInExpo(0.25) << "\n"; // ~0.000977
    std::cout << "t = 0.50 → " << easeInExpo(0.50) << "\n"; // ~0.031250
    std::cout << "t = 1.00 → " << easeInExpo(1.0) << "\n";  // 1.000000
    return 0;
}
```

### 2. Applying to an Animation Loop

```cpp
// Animate an object’s X position from 0 to 100 over 1 second (60 FPS)
#include <iostream>
#include <cmath>
#include <thread>
#include <chrono>

double easeInExpo(double t) {
    return t == 0.0 ? t : std::pow(2.0, 10.0 * t - 10.0);
}

int main() {
    const double duration = 1.0; // seconds
    const int fps = 60;
    const int steps = static_cast<int>(duration * fps);
    const double startX = 0.0;
    const double endX   = 100.0;

    for (int frame = 0; frame <= steps; ++frame) {
        double t = static_cast<double>(frame) / steps;
        double easedT = easeInExpo(t);
        double currentX = startX + (endX - startX) * easedT;
        std::cout << "Frame " << frame << ": x = " << currentX << "\n";

        std::this_thread::sleep_for(std::chrono::milliseconds(1000 / fps));
    }
    return 0;
}
```

---

## Notes

- **Origin**: This equation is one of Robert Penner’s classic easing functions, designed to create natural-looking animations.
- **Special‑case for t = 0**: The branch `t == 0.0 ? t : …` ensures an exact zero output for zero input, avoiding a tiny nonzero result (`2^(−10) ≈ 0.00097656`).
- **Recommended range**: Although the formula can accept any real **t**, it is intended and most stable when **t** ∈ [0, 1].
- **Performance**: Calling `std::pow` repeatedly at high frame rates may be more expensive than linear or polynomial easing. Consider lookup tables or approximations if profiling indicates a bottleneck.
- **Inverse function**: The inverse of this easing (to solve for **t** given an eased value) can be derived using logarithms, if needed for “time re-mapping.”

---

*End of documentation*

# easeInOutBack

## `easeInOutBack`

### Overview
`easeInOutBack` is an easing function that produces a smooth transition with an overshoot effect, easing both in and out. It is commonly used in animations to create a dynamic and natural feeling motion where the transition briefly exceeds the start and end values before settling, giving a “back” motion that feels elastic yet controlled.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `t` | `double` | Normalized time or progress value, typically in the range [0.0, 1.0]. Represents the current progression through the animation.

### Returns
| Type | Description |
|------|-------------|
| `double` | The eased interpolation value corresponding to the input `t`, also typically in the range [0.0, 1.0], with an ease-in-out back effect applied.

### Exceptions/Errors
This function does not throw exceptions. However, to ensure meaningful results, pass `t` values within a normalized range (usually 0.0 to 1.0). Values outside this range will still produce outputs, but they may extrapolate beyond the typical animation bounds.

### Examples

#### Example 1: Animating UI Opacity
```cpp
double progress = 0.25; // quarter way through animation
double easedOpacity = easeInOutBack(progress);
// Use easedOpacity to interpolate between start and end opacity values.
```

#### Example 2: Moving an Object Along a Path
```cpp
double animationTime = 0.75; // 75% complete
double curveValue = easeInOutBack(animationTime);
position = startPosition + (endPosition - startPosition) * curveValue;
```

### Notes
- Internally, the function splits into two branches: one for the first half (`t < 0.5`) and one for the second half (`t >= 0.5`), ensuring a symmetric ease-in-out curve with a slight overshoot.
- The constants (7.189819, 2.5949095, and 3.5949095) control the degree of overshoot and smoothing; they are chosen to balance between a noticeable “back” motion and a stable settle.
- This easing equation is well-suited for UI animations, tweening libraries, and motion effects where a bit of extra dynamism is desired.

# easeInOutBounce

# `easeInOutBounce`

## Overview

The `easeInOutBounce` function implements an “ease-in-out” bounce interpolation, commonly used in animations to create a bouncing motion that accelerates at the start (ease-in) and decelerates at the end (ease-out). It combines two halves of a bounce curve:

- **First half (t < 0.5):** Mirrors the bounce effect in reverse for the ease-in portion.  
- **Second half (t ≥ 0.5):** Applies the standard bounce for the ease-out portion.

This produces a smooth, visually pleasing bounce transition that starts slowly, accelerates, and then slows down again toward the end.

## Function Signature

```cpp
double easeInOutBounce(double t);
```

---

## Parameters

| Name | Type   | Description |
|:----:|:------:|:------------|
| `t`  | double | Normalized time or progress parameter, typically in the range \[0.0, 1.0\]. Represents the percentage of the animation completed. |

---

## Return Value

**Type:** `double`

**Description:**  
The interpolated value, also in the range \[0.0, 1.0\], representing the eased position at time `t`.  
- At `t = 0.0`, the function returns `0.0`.  
- At `t = 1.0`, the function returns `1.0`.  

---

## Errors / Exceptions

This function does **not** throw exceptions. However, providing a `t` value outside the \[0.0, 1.0\] range may produce values outside \[0.0, 1.0\], which generally does not correspond to a valid normalized bounce curve.

---

## Examples

### Example 1: Simple Console Output

```cpp
#include <iostream>

// Assume easeOutBounce is defined elsewhere in your codebase.
double easeOutBounce(double t);

double easeInOutBounce(double t) {
    if (t < 0.5)
        return (1.0 - easeOutBounce(1.0 - 2.0 * t)) / 2.0;
    return (1.0 + easeOutBounce(2.0 * t - 1.0)) / 2.0;
}

int main() {
    for (double t = 0.0; t <= 1.0; t += 0.1) {
        std::cout << "t = " << t
                  << " -> easeInOutBounce = " << easeInOutBounce(t)
                  << std::endl;
    }
    return 0;
}
```

### Example 2: Integrating into an Animation Loop

```cpp
// Pseudocode for a frame-based animation system
// where `lerp(a, b, v)` linearly interpolates from a to b by fraction v.

double startY   = 0.0;
double endY     = 200.0;
double duration = 2.0;  // seconds

double elapsed = 0.0;
while (elapsed < duration) {
    double t = elapsed / duration;                // Normalize [0..1]
    double v = easeInOutBounce(t);                 // Bounce easing
    double currentY = lerp(startY, endY, v);       // Interpolated position

    renderSpriteAtY(currentY);

    // Advance time (e.g., frame delta time)
    elapsed += getDeltaTime();
}
```

---

## Notes & Implementation Details

- **Dependency:** This function relies on an `easeOutBounce(double t)` helper that produces a standard “ease-out” bounce curve.  
- **Symmetry:** By splitting the domain at `t = 0.5`, the first half “mirrors” the ease-out bounce (for ease-in), and the second half uses it directly (for ease-out).  
- **Continuity:** The formula ensures the function is continuous and smooth at the midpoint (`t = 0.5`).  
- **Performance:** The implementation consists of simple arithmetic operations and one call to `easeOutBounce`, making it efficient for real-time animation loops.

---

*End of documentation.*

# easeInOutCirc

# `easeInOutCirc`

## Overview
`easeInOutCirc` is a circular easing function that interpolates values using a smooth acceleration and deceleration curve. It is typically used in animations or time-based transitions where a motion starts slowly, accelerates through the midpoint, and slows down again toward the end. The function maps a normalized time parameter `t` in the range `[0, 1]` to eased output values, ensuring smooth entry and exit behavior.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `t` | `double` | Normalized time/progress parameter. Expected to be in the range `[0.0, 1.0]`, where `0` corresponds to the start of the transition and `1` corresponds to the end. Values outside this range may produce results consistent with the mathematical formula but are not semantically meaningful for typical easing scenarios. |

## Returns
| Type | Description |
|------|-------------|
| `double` | The eased value corresponding to the input `t`. The return value smoothly transitions from `0.0` (at `t = 0`) to `1.0` (at `t = 1`) following a circular easing curve. |

## Exceptions/Errors
This function does not throw exceptions. However, input values outside `[0.0, 1.0]` may yield mathematically valid results that fall outside the expected easing output range. It is recommended to clamp or validate inputs before calling if strict bounds are required.

## Examples

### Example 1: Applying easing to animation progress
```cpp
double duration = 1.0; // 1 second animation
double elapsed = 0.25; // 250ms into the animation
double progress = elapsed / duration; // 0.25

double easedProgress = easeInOutCirc(progress);
// Use easedProgress to interpolate between start and end states
```

### Example 2: Smoothly moving a UI element
```cpp
double startPosition = 0.0;
double endPosition = 200.0;
for (double t = 0.0; t <= 1.0; t += 0.1) {
    double easedValue = easeInOutCirc(t);
    double currentPosition = startPosition + (endPosition - startPosition) * easedValue;
    // Render element at currentPosition
}
```

## Notes
- The function divides the input space into two halves: it applies the first formula when `t < 0.5` (the easing-in phase) and the second when `t >= 0.5` (the easing-out phase).
- Under the hood, it relies on circular geometry (`sqrt`) to produce a curve that accelerates and decelerates without abrupt changes in velocity.
- The function uses `pow` and `sqrt`, so ensure that the environment provides the standard math utilities (`cmath` in C++).
- Performance is typically sufficient for animation use cases, but repeated evaluations in tight loops may benefit from precomputing or caching if necessary.

# easeInOutCubic

# `easeInOutCubic`

A smooth “cubic” ease‑in/out function commonly used in animations and transitions.  
This function accelerates from zero velocity, eases in toward the halfway point, then decelerates to zero velocity by the end.

---

## Prototype

```cpp
#include <cmath>  // for std::pow

/// Cubic easing-in/out function.
/// @param t Normalized time (progress) parameter, typically in the range [0, 1].
/// @returns Eased value corresponding to t, in the range [0, 1].
double easeInOutCubic(double t);
```

---

## Overview

`easeInOutCubic` implements a piecewise cubic polynomial that:

- **Accelerates** (cubic easing in) when `t < 0.5`
- **Decelerates** (cubic easing out) when `t >= 0.5`

It ensures a smooth transition through the midpoint (`t = 0.5`) and is widely used for UI animations, game tweens, and other visual transitions.

---

## Parameters

| Name | Type   | Description                                                                                       |
|:----:|:------:|:--------------------------------------------------------------------------------------------------|
| `t`  | `double` | Normalized time/progress value (typically in the range [0, 1]). Represents how far along the animation is. |

> **Note:** Although the function will compute a result for any `double` value, it is **intended** for inputs between 0.0 and 1.0. Values outside this range may produce extrapolated results.

---

## Returns

| Type     | Description                                                                                     |
|:--------:|:------------------------------------------------------------------------------------------------|
| `double` | The eased progress, also in the range [0, 1], matching `t=0.0 → 0.0` and `t=1.0 → 1.0`.         |

---

## Exceptions / Errors

This function does **not** throw C++ exceptions. However:

- If `t` is NaN or ±∞, the result will likewise be NaN or an implementation-defined infinity.
- No internal clamping is performed; passing values outside [0,1] yields extrapolated values.

---

## Implementation

```cpp
double easeInOutCubic(double t) {
    if (t < 0.5) {
        // First half: cubic ease-in (accelerating from 0)
        return 4.0 * t * t * t;
    } else {
        // Second half: cubic ease-out (decelerating to 1)
        return 1.0 - std::pow(-2.0 * t + 2.0, 3) / 2.0;
    }
}
```

- **Cubic Ease-In**: `f(t) = 4·t³` for `0 ≤ t < 0.5`
- **Cubic Ease-Out**: `f(t) = 1 − ((−2·t + 2)³ / 2)` for `0.5 ≤ t ≤ 1`

This ensures continuity in both value and slope at `t = 0.5`.

---

## Practical Examples

### 1. Interpolating Position in a Game Loop

```cpp
#include <iostream>
#include <cmath>  // for std::pow

double easeInOutCubic(double t);

int main() {
    const double startX = 0.0;
    const double endX   = 800.0;
    const double duration = 2.0; // seconds

    for (double elapsed = 0.0; elapsed <= duration; elapsed += 0.1) {
        double t = elapsed / duration;                  // Normalize time to [0,1]
        double easedT = easeInOutCubic(t);              // Eased progress
        double currentX = startX + (endX - startX) * easedT;
        std::cout << "t=" << t
                  << " eased=" << easedT
                  << " x=" << currentX << '\n';
    }
    return 0;
}
```

### 2. Fading a UI Element’s Opacity

```cpp
#include <iostream>
#include <thread>
#include <chrono>

double easeInOutCubic(double t);

void fadeInOut(double durationSec) {
    const int steps = 60;  // e.g. 60 frames
    for (int i = 0; i <= steps; ++i) {
        double t = static_cast<double>(i) / steps;  // 0 → 1
        double alpha = easeInOutCubic(t);           // ease alpha in/out
        // Imagine `setAlpha(alpha)` applies this to your UI component
        std::cout << "Frame " << i << ": alpha=" << alpha << '\n';
        std::this_thread::sleep_for(std::chrono::milliseconds(
            static_cast<int>(durationSec * 1000 / steps)
        ));
    }
}

int main() {
    fadeInOut(1.0); // 1-second fade
    return 0;
}
```

---

## Notes & Considerations

1. **Performance**  
   - The implementation uses `std::pow(x, 3)`. In performance‑critical code, you can replace it with `x * x * x` to avoid the overhead of the generic power function.

2. **Domain & Clamping**  
   - Common practice is to clamp `t` to `[0,1]` before calling if you must guarantee no extrapolation:
     ```cpp
     t = std::min(std::max(t, 0.0), 1.0);
     ```

3. **Continuity**  
   - Both the function value and its first derivative are continuous at `t = 0.5`, producing a visually smooth transition without jumps or kinks in velocity.

4. **Customization**  
   - While this is a standard cubic in/out curve, other easing curves (quadratic, quartic, sine, etc.) may be preferred depending on the desired motion “feel.”

---

<span style="font-size:0.9em; color: #666;">_Easing courtesy of Robert Penner’s easing equations._</span>

# easeInOutElastic

# `easeInOutElastic`

Compute an “elastic” ease‑in/out interpolation for animations or transitions. This function produces a characteristic elastic bounce at the start and end of the transition, smoothly accelerating from zero velocity, overshooting, then oscillating into the final value.

---

## Overview

`easeInOutElastic` implements an easing equation that starts and ends with an elastic “spring” effect. It is particularly useful in UI animations, game tweens, or any scenario where you want motion that overshoots its target and oscillates before settling.

- **Easing type**: Elastic (overshoot/oscillate)
- **Phase**: Ease‑in and ease‑out combined
- **Input domain**: `0.0 ≤ t ≤ 1.0`
- **Output range**: `0.0 ≤ result ≤ 1.0`

---

## Function Signature

```cpp
#include <cmath>
#include <numbers>

double easeInOutElastic(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                                                                         |
|:----:|:------:|:----------------------------------------------------------------------------------------------------------------------------------------------------|
| `t`  | `double` | Normalized time (or progress) parameter in the range `[0.0, 1.0]`.  
|      |          | - `0.0` corresponds to animation start.  
|      |          | - `1.0` corresponds to animation end.  

---

## Returns

| Type     | Description                                                                                                                            |
|:--------:|:---------------------------------------------------------------------------------------------------------------------------------------|
| `double` | The eased value corresponding to the input `t`.  
|          | - Returns exactly `t` when `t` is `0.0` or `1.0`.  
|          | - Produces values in `[0.0, 1.0]` (with overshoot formally going slightly outside until it settles). |

---

## Exceptions / Errors

This function does **not** throw exceptions under normal use. However, consider:

- **Domain constraints**: Passing `t` outside `[0.0, 1.0]` will still compute a value (using the same formulas) but your animation may overshoot or undershoot unpredictably.
- **Math errors**: Standard `std::pow` and `std::sin` will handle typical double inputs. Extremely large or NaN inputs may propagate IEEE floating‑point anomalies (NaN or Inf), but no C++ exceptions are thrown.

---

## Usage Examples

### Example 1: Basic Animation Progress

```cpp
#include <iostream>
#include <cmath>
#include <numbers>

// easeInOutElastic as defined above
double easeInOutElastic(double t) {
    if (t == 0.0 || t == 1.0)
        return t;
    if (t < 0.5)
        return -(std::pow(2.0, 20.0 * t - 10.0)
                 * std::sin((20.0 * t - 11.125) * (2.0 * std::numbers::pi) / 4.5)) / 2.0;
    return (std::pow(2.0, -20.0 * t + 10.0)
            * std::sin((20.0 * t - 11.125) * (2.0 * std::numbers::pi) / 4.5)) / 2.0 + 1.0;
}

int main() {
    // Simulate a frame-by-frame animation at t = 0.0, 0.25, 0.5, 0.75, 1.0
    for (double t : {0.0, 0.25, 0.5, 0.75, 1.0}) {
        double eased = easeInOutElastic(t);
        std::cout << "t = " << t << " -> eased = " << eased << "\n";
    }
    return 0;
}
```

**Output (approximate)**:
```
t = 0.00 -> eased =  0.0
t = 0.25 -> eased ≈ -0.015
t = 0.50 -> eased =  0.5
t = 0.75 -> eased ≈ 1.015
t = 1.00 -> eased =  1.0
```

### Example 2: Tweening a UI Element’s Opacity

```cpp
#include <iostream>
#include <cmath>
#include <numbers>

double easeInOutElastic(double t) {
    if (t == 0.0 || t == 1.0)
        return t;
    if (t < 0.5)
        return -(std::pow(2.0, 20.0 * t - 10.0)
                 * std::sin((20.0 * t - 11.125) * (2.0 * std::numbers::pi) / 4.5)) / 2.0;
    return (std::pow(2.0, -20.0 * t + 10.0)
            * std::sin((20.0 * t - 11.125) * (2.0 * std::numbers::pi) / 4.5)) / 2.0 + 1.0;
}

void animateOpacity(double durationSeconds) {
    const int steps = 60;
    for (int frame = 0; frame <= steps; ++frame) {
        double t = static_cast<double>(frame) / steps;               // [0,1]
        double easedT = easeInOutElastic(t);                        // eased progress
        double opacity = 1.0 * easedT;                              // from 0.0 to 1.0
        // (In a real UI loop you’d set element opacity here)
        std::cout << "Frame " << frame << ": opacity = " << opacity << "\n";
    }
}

int main() {
    animateOpacity(1.0);  // 1-second animation
    return 0;
}
```

---

## Notes & Implementation Details

1. **Early exit**  
   For `t == 0.0` or `t == 1.0`, the function immediately returns `t` to avoid unnecessary calculations and guarantee the animation starts/ends exactly at the endpoints.

2. **Divide between ease‑in and ease‑out**  
   - **First half** (`t < 0.5`):  
     Applies an exponentially growing sine wave (negative sign for the “in” bounce) and divides by 2.  
   - **Second half** (`t ≥ 0.5`):  
     Mirrors the process in reverse (exponential decay) and shifts the result by +1, producing the “out” bounce.

3. **Magic constants**  
   - **20.0**: Controls the speed of the exponential component  
   - **11.125** and **4.5**: Determine the phase shift and period of the sine wave  
   - **`std::numbers::pi`**: C++20 constant for π

4. **Clamping**  
   Although the formula can overshoot beyond `[0,1]`, graphic frameworks often clamp the final result to `[0,1]` when applying transform/opacity/etc.

5. **Performance**  
   This function uses `std::pow` and `std::sin`, which are reasonably fast but not instantaneous. If you require ultra‑high performance (e.g., real‑time gaming), consider precomputing a lookup table or using a faster approximation library.

---

By following this documentation, you can integrate `easeInOutElastic` into your animation/easing system to achieve smooth, natural-looking elastic transitions. Enjoy the springy bounce!

# easeInOutExpo

# `easeInOutExpo`

## Overview
The `easeInOutExpo` function implements an **exponential ease-in–ease-out** interpolation (commonly used in animations and tweening libraries). It smoothly accelerates from zero velocity, transitions through the midpoint, then decelerates to zero velocity at the end. When `t` moves from 0 to 1, the output also ranges from 0 to 1 but follows an exponential curve for a more dramatic “ease in” and “ease out” effect.

---

## Parameters

| Name | Type    | Description                                                                                       |
|:-----|:--------|:--------------------------------------------------------------------------------------------------|
| `t`  | `double`| Normalized progress (time) parameter. Expected in the range \[0, 1\], where:<br>- 0 → start of animation<br>- 1 → end of animation |

---

## Returns

**Type:** `double`  
**Description:**  
A normalized, eased value in the range \[0, 1\], representing the eased progress at time `t`.  
- If `t == 0.0` → returns `0.0`.  
- If `t == 1.0` → returns `1.0`.  
- For values in between, returns an exponential curve that eases in for the first half, and eases out for the second half.

---

## Exceptions / Errors

This function does **not** throw exceptions. However, keep in mind:
- It is designed for `t` in the \[0, 1\] domain. Passing values outside this range yields mathematically valid results but is outside the conventional easing context.
- Under extreme inputs (very large positive/negative `t`), the underlying `std::pow` call may underflow/overflow, resulting in 0 or ∞. Such inputs are not typical for easing scenarios.

---

## Examples

### Example 1: Basic usage in a console application
```cpp
#include <iostream>
#include <cmath>

// Declaration of the easing function
double easeInOutExpo(double t) {
    if (t == 0.0 || t == 1.0)
        return t;

    if (t < 0.5)
        return std::pow(2.0, 20.0 * t - 10.0) / 2.0;

    return (2.0 - std::pow(2.0, -20.0 * t + 10.0)) / 2.0;
}

int main() {
    // Sample progress values
    double samples[] = { 0.0, 0.25, 0.5, 0.75, 1.0 };
    for (double t : samples) {
        std::cout << "t = " << t
                  << " → eased = " << easeInOutExpo(t)
                  << std::endl;
    }
    return 0;
}
```

**Output:**
```
t = 0.0  → eased = 0
t = 0.25 → eased ≈ 0.03125
t = 0.5  → eased = 0.5
t = 0.75 → eased ≈ 0.96875
t = 1.0  → eased = 1
```

### Example 2: Using easing for animation interpolation
```cpp
#include <vector>
#include <cmath>

// easeInOutExpo implementation (same as above)

struct Point { double x, y; };

Point interpolate(const Point& start, const Point& end, double t) {
    double easedT = easeInOutExpo(t);
    return {
        start.x + (end.x - start.x) * easedT,
        start.y + (end.y - start.y) * easedT
    };
}

int main() {
    Point p0{0.0, 0.0};
    Point p1{100.0, 50.0};

    std::vector<Point> path;
    path.reserve(11);

    // Generate 11 interpolated points from t=0 to t=1
    for (int i = 0; i <= 10; ++i) {
        double t = i / 10.0;
        path.push_back(interpolate(p0, p1, t));
    }

    // path now contains a smooth exponential ease-in/out transition
    return 0;
}
```

---

## Notes
- **Piecewise definition**:  
  - **Start and end clamping**: Directly returns `t` when `t` is exactly 0 or 1 to guarantee precise endpoints.  
  - **First half (t < 0.5)**: Uses `pow(2, 20*t - 10) / 2` for exponential “ease in.”  
  - **Second half (t ≥ 0.5)**: Uses `(2 - pow(2, -20*t + 10)) / 2` for exponential “ease out.”

- **Continuity**: The function is continuous on \[0, 1\] and smoothly transitions velocity at the midpoint (`t = 0.5`), making it ideal for fluid animations.

- **Performance considerations**:  
  - Relies on `std::pow`, which can be relatively expensive if called in a tight loop.  
  - If micro‑optimizing, consider approximations or lookup tables for the exponential component.

- **Domain**: Although mathematically defined for any real `t`, this easing function is intended for normalized animation timing in the range \[0, 1\].

---

**See Also:**  
- Robert Penner’s Easing Functions  
- Other common easing equations (linear, quadratic, cubic, sine, etc.)

# easeInOutQuad

# `easeInOutQuad` Function Documentation

---

## Overview

The `easeInOutQuad` function implements a quadratic “ease-in-out” interpolation, commonly used in animations and transitions to produce smooth acceleration and deceleration. Given a normalized time parameter **t** in the range [0, 1], it returns an eased value also in [0, 1]:

- **First half (t < 0.5):** Accelerates from zero velocity (ease‑in).
- **Second half (t ≥ 0.5):** Decelerates to zero velocity (ease‑out).

This easing curve produces a smooth start, speeds up toward the midpoint, then slows down smoothly until the end.

---

## Function Signature

```cpp
#include <cmath>

double easeInOutQuad(double t);
```

---

## Parameters

| Name | Type   | Description                                                                 |
|:-----|:-------|:----------------------------------------------------------------------------|
| `t`  | `double` | Normalized time (progress) parameter, typically in the range [0.0, 1.0]. A value of 0.0 corresponds to the start of the animation; 1.0 corresponds to the end. |

---

## Returns

| Type     | Description                                               |
|:---------|:----------------------------------------------------------|
| `double` | Eased output value in the range [0.0, 1.0], corresponding to the eased progress at time `t`. |

---

## Exceptions / Errors

- This function does **not** perform bounds checking or clamping on `t`. Passing values outside [0, 1] may produce results outside the [0, 1] interval.
- No exceptions are thrown by this function itself.  
- **Requires** inclusion of `<cmath>` for the `std::pow` call.

---

## Usage Examples

### Example 1: Basic C++ Loop

```cpp
#include <iostream>
#include <cmath>

// easeInOutQuad implementation
double easeInOutQuad(double t) {
    return t < 0.5
         ? (2.0 * t * t)
         : (1.0 - std::pow(-2.0 * t + 2.0, 2) / 2.0);
}

int main() {
    // Animate 11 steps from t=0.0 to t=1.0
    for (int i = 0; i <= 10; ++i) {
        double t = i / 10.0;              // normalized progress
        double value = easeInOutQuad(t); // eased progress
        std::cout << "t = " << t
                  << " -> eased = " << value << '\n';
    }
    return 0;
}
```

**Sample Output:**
```
t = 0.0  -> eased = 0
t = 0.1  -> eased = 0.02
t = 0.2  -> eased = 0.08
t = 0.3  -> eased = 0.18
t = 0.4  -> eased = 0.32
t = 0.5  -> eased = 0.5
t = 0.6  -> eased = 0.68
t = 0.7  -> eased = 0.82
t = 0.8  -> eased = 0.92
t = 0.9  -> eased = 0.98
t = 1.0  -> eased = 1
```

---

### Example 2: Animating a 2D Sprite Position

```cpp
#include <cmath>
#include <iostream>

// easeInOutQuad implementation
double easeInOutQuad(double t) {
    return t < 0.5
         ? (2.0 * t * t)
         : (1.0 - std::pow(-2.0 * t + 2.0, 2) / 2.0);
}

// Linearly interpolate between a and b
double lerp(double a, double b, double t) {
    return a + (b - a) * t;
}

int main() {
    const double startX = 100.0, endX = 400.0;
    const double startY = 50.0,  endY = 300.0;
    const int frames = 60;

    for (int frame = 0; frame <= frames; ++frame) {
        double t = static_cast<double>(frame) / frames;
        double easedT = easeInOutQuad(t);

        double currentX = lerp(startX, endX, easedT);
        double currentY = lerp(startY, endY, easedT);

        std::cout << "Frame " << frame
                  << ": (" << currentX << ", " << currentY << ")\n";
    }

    return 0;
}
```

_In a real graphics application, you would draw your sprite at `(currentX, currentY)` each frame to see the smooth ease-in-out movement._

---

## Notes

- **Input domain**: The function is designed for `t ∈ [0, 1]`. For values outside this interval, the curve will continue its quadratic trend, potentially producing values < 0 or > 1.
- **Performance**: Uses a single `std::pow()` call when `t ≥ 0.5`; for performance-critical scenarios, consider manually squaring (i.e., `x*x`) instead of `std::pow(x, 2)`.
- **Alternatives**: There are many other easing functions (cubic, quartic, sine, etc.). This quadratic ease-in-out version strikes a nice balance between simplicity and a visually pleasing motion.
- **Origin**: This formula is derived from Robert Penner’s easing equations, a widely used set of functions in animation libraries.

---

**See also:**  
- `easeInQuad`, `easeOutQuad`, `easeInOutCubic` and other easing variants for different motion effects.

# easeInOutQuart

```markdown
# easeInOutQuart

## Overview
`easeInOutQuart` is a smooth easing function that implements a **quartic (4th‑degree) in‑and‑out** curve. It is commonly used in animations and transitions to interpolate a value from 0 to 1 with a gentle start (acceleration), a smooth mid‑point, and a gentle end (deceleration). The function splits the input domain at 0.5:

- **First half** (`t < 0.5`): Ease in (accelerating) with a \(4^\text{th}\)‑power polynomial.
- **Second half** (`t \ge 0.5`): Ease out (decelerating) with a mirrored \(4^\text{th}\)‑power polynomial.

This produces a symmetric ease‑in/ease‑out timing curve.

---

## Parameters

| Name | Type    | Description                                                                                 |
|:----:|:-------:|:--------------------------------------------------------------------------------------------|
| t    | `double`| Normalized progress value, typically in the range \[0.0, 1.0\]. Represents the interpolation parameter (e.g., time or frame fraction). |

---

## Returns

**Type:** `double`

A normalized eased output in the range \[0.0, 1.0\], corresponding to the quartic ease‑in/ease‑out curve at the input progress `t`.

---

## Exceptions / Errors

This function does **not** throw any exceptions under normal usage:

- **Math domain:** Internally, it calls `std::pow` on a real value. For even integer exponents (4th power) and real inputs, `std::pow` remains in the real domain.
- **Out‑of‑range inputs:** If `t` is outside \[0.0, 1.0\], the curve will simply extrapolate beyond the typical easing bounds. It will not throw, but values may fall outside \[0.0, 1.0\].

---

## Examples

### 1. Basic Progression

```cpp
#include <iostream>
#include <cmath>

// Function declaration
double easeInOutQuart(double t);

// Function definition
double easeInOutQuart(double t) {
    return t < 0.5
         ? (8.0 * t * t * t * t)
         : (1.0 - std::pow(-2.0 * t + 2.0, 4) / 2.0);
}

int main() {
    // Sample key points
    for (double t : {0.0, 0.25, 0.5, 0.75, 1.0}) {
        std::cout << "t = " << t
                  << " -> eased = " << easeInOutQuart(t)
                  << std::endl;
    }
    return 0;
}
```

**Output:**
```
t = 0       -> eased = 0
t = 0.25    -> eased ≈ 0.03125
t = 0.5     -> eased = 0.5
t = 0.75    -> eased ≈ 0.96875
t = 1       -> eased = 1
```

---

### 2. Animating a Property (e.g., Opacity or Position)

```cpp
#include <iostream>
#include <chrono>
#include <thread>
#include <cmath>

double easeInOutQuart(double t);

int main() {
    const int steps = 60;         // frames
    const double startX = 0.0;    // start position
    const double endX   = 100.0;  // end position

    for (int i = 0; i <= steps; ++i) {
        double t = static_cast<double>(i) / steps;          // normalized [0,1]
        double easedT = easeInOutQuart(t);                  // eased fraction
        double currentX = startX + (endX - startX) * easedT;

        // Simulate rendering step
        std::cout << "Frame " << i << ": x = " << currentX << "\n";

        std::this_thread::sleep_for(std::chrono::milliseconds(16)); // ~60 FPS
    }
    return 0;
}

double easeInOutQuart(double t) {
    return t < 0.5
         ? (8.0 * t * t * t * t)
         : (1.0 - std::pow(-2.0 * t + 2.0, 4) / 2.0);
}
```

---

## Notes

- **Header Requirement:** Include `<cmath>` for `std::pow`.
- **Performance:**  
  - The “in” branch uses four multiplications (`t * t * t * t`), which is typically faster than `std::pow(t, 4)`.  
  - The “out” branch invokes `std::pow` once; if you require maximum speed, consider expanding it to `(-2*t + 2)*(-2*t + 2)*(-2*t + 2)*(-2*t + 2)` to avoid the overhead of `pow`.
- **Domain Considerations:**  
  - For most animation systems, you clamp `t` to \[0,1\] before calling this function.  
  - If you pass values outside that range, the easing will extrapolate but may produce values outside \[0,1\].
- **Symmetry:** This easing function is symmetric around `t = 0.5`. The acceleration phase (0 → 0.5) is the inverse of the deceleration phase (0.5 → 1).

---
```

# easeInOutQuint

# `easeInOutQuint`

> A quintic “ease‑in‑out” interpolation function for smooth acceleration and deceleration, commonly used in animations and transitions.

---

## Overview

The `easeInOutQuint` function implements a fifth‐degree (quintic) easing curve that accelerates motion from zero velocity, then decelerates back to zero velocity. It is part of a family of easing functions often used in animation frameworks to produce more natural, non‑linear transitions. For input values `t` in the normalized range \[0, 1\], the function returns an output value that starts slow, speeds up through the middle of the animation, and then slows down again toward the end.

---

## Function Signature

```cpp
double easeInOutQuint(double t);
```

---

## Parameters

| Name | Type    | Description                                                                                       |
|:-----|:--------|:--------------------------------------------------------------------------------------------------|
| `t`  | `double`| Normalized time or progression parameter. Typically expected in the range **\[0.0, 1.0\]**.        |

---

## Returns

| Type     | Description                                                                                                                |
|:---------|:---------------------------------------------------------------------------------------------------------------------------|
| `double` | The eased progression value corresponding to the input `t`. Returns a value in \[0.0, 1.0\] for inputs within that range. |

---

## Exceptions / Errors

This function does **not** throw exceptions. However, if `t` is outside the \[0.0, 1.0\] interval, the output will continue the quintic curve past its intended domain, which may lead to unexpected results in your application (e.g., overshoot). It is recommended to clamp or validate `t` if you require strict boundary behavior:

```cpp
t = std::clamp(t, 0.0, 1.0);
```

---

## Implementation

```cpp
#include <cmath>

double easeInOutQuint(double t) {
    if (t < 0.5) {
        // First half: accelerating from 0 with a quintic curve
        return 16.0 * t * t * t * t * t;
    } else {
        // Second half: decelerating to 1 with a mirrored quintic curve
        return 1.0 - std::pow(-2.0 * t + 2.0, 5) / 2.0;
    }
}
```

---

## Examples

### Example 1: Basic Usage

Compute the eased value for a few sample time steps:

```cpp
#include <iostream>
#include <iomanip> // for std::setprecision

int main() {
    for (double t = 0.0; t <= 1.0; t += 0.25) {
        double eased = easeInOutQuint(t);
        std::cout << "t = " << std::fixed << std::setprecision(2) << t
                  << " -> eased = " << std::setprecision(4) << eased << "\n";
    }
    return 0;
}
```

**Sample Output:**
```
t = 0.00 -> eased = 0.0000
t = 0.25 -> eased = 0.0156
t = 0.50 -> eased = 0.5000
t = 0.75 -> eased = 0.9844
t = 1.00 -> eased = 1.0000
```

---

### Example 2: Integrating with an Animation Loop

Animate a property (e.g., opacity) over 2 seconds using `easeInOutQuint`:

```cpp
#include <chrono>
#include <thread>

// Pseudo-code for illustration; replace with your render/update system
void setOpacity(double opacity);

int main() {
    constexpr double duration = 2.0; // seconds
    auto startTime = std::chrono::steady_clock::now();

    while (true) {
        auto now = std::chrono::steady_clock::now();
        std::chrono::duration<double> elapsed = now - startTime;
        double t = elapsed.count() / duration;

        if (t >= 1.0) {
            setOpacity(1.0);
            break; // Animation complete
        }

        // Clamp t to [0,1]
        t = std::clamp(t, 0.0, 1.0);

        // Apply easing
        double easedT = easeInOutQuint(t);
        setOpacity(easedT);

        std::this_thread::sleep_for(std::chrono::milliseconds(16)); // ~60 FPS
    }

    return 0;
}
```

---

## Notes

- **Continuity**: The function is continuous in both value and first derivative. This ensures smooth motion without sudden jumps in speed.
- **Performance**: In the “second half” branch, `std::pow` is used. Although acceptable in most scenarios, if maximum performance is critical, you can replace `std::pow(x, 5)` with `x*x*x*x*x`.
- **Domain**: Designed for inputs in \[0, 1\]. Inputs outside this range yield extrapolated results that may not be visually intended.
- **Variants**: This is one of many easing functions (e.g., `easeInQuad`, `easeOutCubic`, `easeInOutExpo`). Choose based on the desired motion profile.

---

> **References:**  
> Robert Penner’s Easing Equations (Quintic ease‑in/out) – widely used in animation libraries.  
> See also: [Easing Functions Cheat Sheet](https://easings.net) for visual graphs and other curves.

# easeInOutSine

# `easeInOutSine`

A smooth easing function that accelerates in, decelerates out, and follows a sine curve. Commonly used in animations to produce natural-looking motion that starts slowly, speeds up toward the middle, then slows down toward the end.

---

## Synopsis

```cpp
#include <cmath>        // for std::cos
#include <numbers>      // for std::numbers::pi

double easeInOutSine(double t);
```

---

## Overview

The `easeInOutSine` function maps a normalized parameter **t** (typically in the range [0, 1]) to a new value that eases in and out, following half a cosine wave. At **t = 0**, the output is 0 (start). At **t = 1**, the output is 1 (end). Around **t = 0.5**, the rate of change is fastest, creating a smooth acceleration and deceleration curve.

---

## Parameters

| Name | Type   | Description                                                                                  |
|:----:|:-------|:---------------------------------------------------------------------------------------------|
| t    | double | Normalized input progress (usually in [0, 1]). Values outside [0, 1] will extrapolate.      |

---

## Returns

**Type:** `double`  
**Description:**  
The eased output corresponding to the input **t**, also generally in the range [0, 1]. If **t** is outside [0, 1], the result will be a mathematically consistent extrapolation of the easing curve (it may be < 0 or > 1).

---

## Exceptions / Errors

This function does **not** throw exceptions:

- No range checks are performed.  
- Passing out‑of‑range values (e.g., **t** < 0 or **t** > 1) is allowed but will produce an extrapolated result.

---

## Implementation

```cpp
double easeInOutSine(double t) {
    // -(cos(pi * t) - 1) / 2  is equivalent to:
    //  0.5 * (1 - cos(pi * t))
    return -(std::cos(std::numbers::pi * t) - 1.0) / 2.0;
}
```

- Uses `std::numbers::pi` from `<numbers>` (C++20) for an accurate π constant.
- Relies on `<cmath>` for the cosine function.
- This formulation is mathematically identical to `0.5 * (1 - cos(π * t))`.

---

## Examples

### 1. Simple interpolation between two values

```cpp
#include <iostream>
#include <numbers>

// easeInOutSine as defined above
double easeInOutSine(double t) {
    return -(std::cos(std::numbers::pi * t) - 1.0) / 2.0;
}

int main() {
    double start = 0.0;
    double end   = 100.0;

    for (double t = 0.0; t <= 1.001; t += 0.25) {
        double e = easeInOutSine(t);
        double value = start + (end - start) * e;
        std::cout << "t=" << t
                  << ", eased=" << e
                  << ", interpolated value=" << value
                  << "\n";
    }
    return 0;
}
```

**Output:**
```
t=0,   eased=0,    interpolated value=0
t=0.25,eased≈0.0761, interpolated value≈7.61
t=0.5, eased=0.5,  interpolated value=50
t=0.75,eased≈0.9239, interpolated value≈92.39
t=1,   eased=1,    interpolated value=100
```

---

### 2. Animating a UI element’s opacity

```cpp
#include <chrono>
#include <thread>
#include <iostream>

// easeInOutSine as defined above
double easeInOutSine(double t) {
    return -(std::cos(std::numbers::pi * t) - 1.0) / 2.0;
}

int main() {
    const int steps = 60;
    for (int i = 0; i <= steps; ++i) {
        double t = static_cast<double>(i) / steps;
        double opacity = easeInOutSine(t);
        // (In a real GUI you’d set the element’s opacity property here.)
        std::cout << "Frame " << i << ": opacity = "
                  << opacity << "\n";

        // Simulate ~60 FPS frame rate
        std::this_thread::sleep_for(std::chrono::milliseconds(16));
    }
    return 0;
}
```

---

## Notes

- **Symmetry:** The function is symmetric around **t = 0.5**, providing equal acceleration and deceleration.
- **Performance:** Only a single cosine call is used; very cheap for real‑time animations.
- **C++20 Requirement:** Uses `std::numbers::pi`. For pre‑C++20 code, replace with your own π constant (e.g. `constexpr double pi = 3.14159265358979323846;`).
- **Clamping:** If you require strict clamping to [0, 1], clamp **t** before calling the function:
  ```cpp
  t = std::clamp(t, 0.0, 1.0);
  ```
- **Alternative Form:**  
  ```cpp
  double easeInOutSine(double t) {
      return 0.5 * (1 - std::cos(pi * t));
  }
  ```
  is mathematically identical for most use cases.

---

*End of documentation.*

# easeInQuad

```markdown
# `easeInQuad`

---

## Overview

The `easeInQuad` function implements a **quadratic ease‑in** interpolation curve. It is commonly used in animations and transitions to create a motion that starts slowly and accelerates over time. Mathematically, it squares the progress parameter `t`, producing an accelerating curve as `t` goes from 0 to 1.

---

## Signature

```cpp
double easeInQuad(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                           |
|:-----|:-------|:------------------------------------------------------------------------------------------------------|
| `t`  | `double` | Normalized time or progress value, typically in the range `[0.0, 1.0]`. Represents the fraction of the animation completed. |

---

## Returns

| Type     | Description                                                                                          |
|:---------|:-----------------------------------------------------------------------------------------------------|
| `double` | The eased value: \(t^2\). When `t` ∈ [0,1], the result also lies in [0,1], producing a slow‑start acceleration. |

---

## Exceptions / Errors

This function does **not** perform any bounds checking on `t` and does **not** throw any exceptions.  
- If `t` is outside the range [0,1], the result will be \(t^2\) (which may lie outside [0,1]), but no runtime error will occur.
- It is the caller’s responsibility to clamp or validate `t` if necessary.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>

// easeInQuad implementation
double easeInQuad(double t) {
    return t * t;
}

int main() {
    double t = 0.25;  // 25% progress
    double eased = easeInQuad(t);
    std::cout << "Ease‑in (quad) at t = " << t << " → " << eased << std::endl;
    // Output: Ease‑in (quad) at t = 0.25 → 0.0625
    return 0;
}
```

### Example 2: Driving an Animation Loop

```cpp
#include <iostream>

// easeInQuad implementation
double easeInQuad(double t) {
    return t * t;
}

int main() {
    const int totalFrames = 60;
    const double startX = 0.0;
    const double endX   = 100.0;

    for (int frame = 0; frame <= totalFrames; ++frame) {
        double t = static_cast<double>(frame) / totalFrames;  // normalized progress [0,1]
        double progress = easeInQuad(t);
        double currentX = startX + (endX - startX) * progress;

        std::cout << "Frame " << frame
                  << " | t=" << t
                  << " | eased=" << progress
                  << " | x=" << currentX
                  << std::endl;
    }
    return 0;
}
```

---

## Notes

- **Origin**: Part of Robert Penner’s well‑known easing equations.
- **Performance**: Constant time \(O(1)\), very efficient for real‑time applications.
- **Input Range**: Although the function accepts any `double`, it’s typical to use \(0 \le t \le 1\). For values outside this range, consider clamping `t`.
- **Combining Eases**:  
  - To create an **ease-out** effect, use a complementary function such as:
    ```cpp
    double easeOutQuad(double t) {
      return t * (2.0 - t);
    }
    ```
  - For an **ease-in-out** effect, you can blend `easeInQuad` and `easeOutQuad`:
    ```cpp
    double easeInOutQuad(double t) {
      return t < 0.5
           ? 2.0 * t * t
           : -1.0 + (4.0 - 2.0 * t) * t;
    }
    ```
- **Thread Safety**: Pure (stateless) function—safe to call from multiple threads concurrently.
- **Precision**: Uses double‑precision floating point. If single‑precision is preferred, cast or overload accordingly.

---

_End of Documentation_  
```

# easeInQuart

```markdown
# `easeInQuart`

```cpp
double easeInQuart(double t);
```

---

## Overview

`easeInQuart` implements a **quartic ease‑in** timing function (i.e. an accelerating curve) commonly used in animations and transitions. It maps a normalized progress value `t` in the range **[0, 1]** to an eased output following a \(t^4\) curve, producing a very gentle start that picks up speed toward the end.

---

## Signature

| Modifier | Return Type | Function     | Parameters       |
|:--------:|:-----------:|:------------:|:----------------:|
| –        | `double`    | `easeInQuart` | `double t`       |

---

## Parameters

| Name | Type     | Description                                                                                         |
|:----:|:--------:|:---------------------------------------------------------------------------------------------------|
| t    | `double` | Normalized progress (0.0 = start of animation, 1.0 = end of animation). Values outside [0,1] are allowed but may produce overshoot or negative values. |

---

## Returns

`double` — The eased progress value computed as \(t^4\).  
- **Range:** If \(0 \le t \le 1\), the result also lies in [0, 1].  
- **Behavior outside [0,1]:** Values < 0 or > 1 are still evaluated via \(t^4\), which may be less intuitive.

---

## Exceptions / Errors

This function is **pure** and **stateless**; it does **not** throw exceptions.

- **NaN / Infinity:** If `t` is NaN or ±∞, the result will propagate that input (i.e. NaN in, NaN out).
- **Clamping:** It is recommended to clamp `t` to [0,1] before calling if you require strictly bounded output.

---

## Examples

### Example 1: Basic Computation

```cpp
#include <iostream>

double easeInQuart(double t) {
    return t * t * t * t;
}

int main() {
    double t1 = 0.5;
    double y1 = easeInQuart(t1);
    std::cout << "easeInQuart(0.5) = " << y1 << std::endl;
    // Output: easeInQuart(0.5) = 0.0625
    return 0;
}
```

### Example 2: Interpolating a UI Element’s X‑Position

```cpp
#include <iostream>

// Quartic ease-in implementation
double easeInQuart(double t) {
    return t * t * t * t;
}

int main() {
    const double duration = 2.0;     // 2-second animation
    const double startX   = 100.0;   // start position
    const double endX     = 400.0;   // end position

    for (double elapsed = 0.0; elapsed <= duration; elapsed += 0.1) {
        double t       = elapsed / duration;      // normalize time to [0,1]
        double easedT  = easeInQuart(t);          // apply quartic easing
        double currentX = startX + (endX - startX) * easedT;
        std::cout << "time=" << elapsed 
                  << "s, easedX=" << currentX << std::endl;
    }
    return 0;
}
```

### Example 3: Composing Easing Functions

```cpp
double easeIn(double t)   { return t * t; }            // quadratic ease-in
double easeOutQuart(double t) { 
    // Reverse time for ease-out: f(t) = 1 - easeInQuart(1 - t)
    return 1.0 - easeInQuart(1.0 - t);
}

double blended(double t) {
    // Blend between quadratic ease-in and quartic ease-out
    return 0.5 * easeIn(t) + 0.5 * easeOutQuart(t);
}
```

---

## Notes

- **Curve Behavior:** A quartic curve (\(t^4\)) produces a steeper acceleration than quadratic (\(t^2\)) or cubic (\(t^3\)) easing‑in functions.
- **Performance:** Constant-time arithmetic operations only (O(1)), no allocations, suitable for real‑time animation loops.
- **Clamping Tip:** For best results in GUIs or games, clamp `t` to [0,1] before calling to avoid unintended overshoot.
- **Pure Function:** Deterministic (same input → same output) and side‑effect‑free, making it thread‑safe and ideal for parallel usage.

---

> **References:**  
> – Robert Penner’s easing functions (quartic variant)  
> – Real‑time animation systems in UI toolkits and game engines  
```

# easeInQuint

```markdown
# `easeInQuint`

## Overview
The `easeInQuint` function implements the “quintic ease‑in” easing curve commonly used in animations and interpolations. Given a normalized time parameter `t` (typically in the range [0, 1]), it returns a value that starts slowly (near 0) and then accelerates rapidly towards the end (near 1). This creates a smooth, natural-feeling start to a motion.

---

## Syntax
```cpp
double easeInQuint(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                 |
|:----:|:------:|:--------------------------------------------------------------------------------------------|
| `t`  | double | Normalized time or progress value, where `0.0` represents the start of the transition and `1.0` represents the end. |

---

## Returns

| Type   | Description                                                                                       |
|:------:|:-------------------------------------------------------------------------------------------------|
| double | The eased output value, also in the range [0.0, 1.0], following a quintic (t⁵) curve for acceleration. |

---

## Exceptions / Errors
This function does not throw exceptions or generate errors under normal use.  
However, for meaningful results, the caller should ensure:
- `t` is within `[0.0, 1.0]`.  
- If `t` falls outside this range, the output may lie outside `[0.0, 1.0]`, but no runtime error will occur.

---

## Examples

### Example 1: Simple Animation Frame Interpolation
Interpolate a sprite’s X‑position from 0 to 300 pixels over 60 frames using quintic ease‑in.

```cpp
#include <iostream>

// Prototype
double easeInQuint(double t);

int main() {
    const int totalFrames = 60;
    const double startX = 0.0;
    const double endX   = 300.0;

    for (int frame = 0; frame <= totalFrames; ++frame) {
        double t       = static_cast<double>(frame) / totalFrames;  // Normalize [0..1]
        double eased   = easeInQuint(t);
        double currentX = startX + (endX - startX) * eased;
        std::cout << "Frame " << frame << ": x = " << currentX << "\n";
    }

    return 0;
}
```

### Example 2: Value Interpolation Utility Function
Use `easeInQuint` inside a generic interpolation function to blend any two floating-point values.

```cpp
#include <iostream>

// Easing function
double easeInQuint(double t);

// Generic interpolation
double lerpEaseInQuint(double a, double b, double t) {
    double e = easeInQuint(t);
    return a + (b - a) * e;
}

int main() {
    double startValue = 2.0;
    double endValue   = 50.0;

    // Print interpolated values at key intervals
    for (double t : {0.0, 0.25, 0.5, 0.75, 1.0}) {
        double result = lerpEaseInQuint(startValue, endValue, t);
        std::cout << "t=" << t << " → " << result << "\n";
    }

    return 0;
}
```

---

## Notes
- **Mathematical Basis**: Implements the polynomial function _f(t) = t⁵_.  
- **Performance**: Extremely efficient—only five multiplications are performed.  
- **Range Clamping**: This implementation does not clamp `t`. If you need strict bounds, clamp `t` to `[0.0, 1.0]` before calling or post‑clamp the result.
- **Use Cases**: Ideal for creating animations or transitions that require a slow start and strong acceleration toward the end (e.g., object drops, fade‑in effects, UI element entrances).

---

## Implementation
```cpp
double easeInQuint(double t) {
    return t * t * t * t * t;
}
```
```

# easeInSine

```markdown
# easeInSine

## Overview
`easeInSine` is a classic “ease‐in” easing function based on a sine curve. It starts the transition slowly and then accelerates toward the end. This is particularly useful in animations, UI transitions, and any scenario where you want a smooth and natural‐feeling ramp‐up.

---

## Function Signature
```cpp
double easeInSine(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                  |
|:----:|:------:|:---------------------------------------------------------------------------------------------|
| t    | double | Normalized time or progress parameter. Typically in the range **[0, 1]**, where:  
- 0 → start of the transition  
- 1 → end of the transition |

---

## Returns

| Type   | Description                                                                                              |
|:------:|:---------------------------------------------------------------------------------------------------------|
| double | Eased output value in the range **[0, 1]** (when `t` ∈ [0, 1]). Computes the sine‐based ease‐in curve.   |

---

## Exceptions / Errors

This function does **not** throw C++ exceptions.  
However, be aware of the following:

- **Out‑of‑range `t`**: If you pass `t` < 0 or `t` > 1, the function still computes a mathematically valid result, but the output may fall outside the expected [0, 1] range.  
- **NaN or Infinity**: If `t` is NaN or infinite, the result will propagate NaN or be undefined, per `std::cos` behavior.

---

## Examples

### 1. Basic Evaluation
Compute the eased value at the halfway point (t = 0.5).

```cpp
#include <iostream>
#include <cmath>
#include <numbers>

// Assume easeInSine is already defined or declared above.
double easeInSine(double t);

int main() {
    double t = 0.5;
    double value = easeInSine(t);
    std::cout << "easeInSine(0.5) = " << value << std::endl;
    // Expected output: easeInSine(0.5) ≈ 0.2929 (1 - cos(pi/4))
    return 0;
}
```

### 2. Animating a Value Over Time
Animate a numeric property from 0 to 100 over 2 seconds at ~60 FPS.

```cpp
#include <iostream>
#include <chrono>
#include <thread>
#include <cmath>
#include <numbers>

// Easing function declaration
double easeInSine(double t);

int main() {
    const double duration    = 2.0;   // seconds
    const double startValue  = 0.0;
    const double endValue    = 100.0;

    auto startTime = std::chrono::steady_clock::now();

    while (true) {
        auto now     = std::chrono::steady_clock::now();
        double t     = std::chrono::duration<double>(now - startTime).count() / duration;
        if (t >= 1.0) t = 1.0;

        double progress     = easeInSine(t);
        double currentValue = startValue + (endValue - startValue) * progress;

        std::cout << "\rValue: " << currentValue << std::flush;
        if (t >= 1.0) break;
        std::this_thread::sleep_for(std::chrono::milliseconds(16)); // ~60 FPS
    }

    std::cout << "\nAnimation complete!\n";
    return 0;
}
```

---

## Notes

- **Mathematical Definition**  
  ```cpp
  double easeInSine(double t) {
      return 1.0 - std::cos(t * std::numbers::pi / 2.0);
  }
  ```
  Implements Robert Penner’s sine‐based ease‐in:  
  \[
    f(t) \;=\; 1 - \cos\!\bigl(\tfrac{\pi}{2}\,t\bigr)
  \]

- **Header Requirements**  
  - `<cmath>` for `std::cos`  
  - `<numbers>` for `std::numbers::pi` (C++20).  
  - If you’re on an earlier standard, define your own `constexpr double pi = 3.14159265358979323846;`.

- **Domain & Range**  
  - Intended for `t` ∈ [0, 1] → output ∈ [0, 1].  
  - Input < 0 or > 1 is mathematically valid but may lead to outputs outside [0, 1].

- **Performance Considerations**  
  - Involves a trigonometric call (`cos`); fine for most UI and game‐loop scenarios.  
  - For ultra‐high‐performance or extremely large batches, consider a lookup table or polynomial approximation.

- **Precision**  
  - Uses double‐precision floating point to ensure smooth transitions.  
  - If needed, you can implement a `float`‐precision variant.

---

*End of documentation.*
```

# easeOutBack

# `easeOutBack`

---

## Overview

The `easeOutBack` function is an **easing** utility commonly used in animations and user-interface transitions. It interpolates an input progress value **t** (typically in the range \[0, 1\]) and produces an output that exceeds the target value slightly before “bouncing” back to the end. This creates a subtle “overshoot” effect, giving animations a more dynamic and natural feel.

---

## Function Signature

```cpp
double easeOutBack(double t);
```

---

## Parameters

| Parameter | Type    | Description                                                                                      |
|-----------|---------|--------------------------------------------------------------------------------------------------|
| `t`       | `double`| Normalized time/progress value, where `0.0` represents the start of the motion and `1.0` the end. |

- **Domain recommendation:** Although the function accepts any real `double`, it is designed for **0.0 ≤ t ≤ 1.0**. Values outside this range will continue the mathematical curve but may produce unexpectedly large overshoots.

---

## Returns

| Return Type | Description                                                                                                            |
|-------------|------------------------------------------------------------------------------------------------------------------------|
| `double`    | The eased progress value at time `t`, overshooting slightly above `1.0` before settling exactly at `1.0` when `t = 1`. |

---

## Exceptions / Errors

This function does **not** throw exceptions under normal use. However:

- **Math library requirements:** Ensure you include the `<cmath>` header (or `<math.h>`) for the `std::pow` function.  
- **Floating‑point considerations:** As with any floating‑point calculation, very large or very precise inputs may introduce rounding errors.

---

## Examples

### Example 1: Basic Usage in an Animation Loop

```cpp
#include <iostream>
#include <cmath>

double easeOutBack(double t) {
    return 1.0
         + 2.70158 * std::pow(t - 1.0, 3)
         + 1.70158 * std::pow(t - 1.0, 2);
}

int main() {
    // Simulate an animation progress from 0.0 to 1.0 in steps of 0.1
    for (double t = 0.0; t <= 1.0; t += 0.1) {
        double value = easeOutBack(t);
        std::cout << "t = " << t << " -> eased = " << value << "\n";
    }
    return 0;
}
```

### Example 2: Integrating with a Graphics Framework

```cpp
#include <cmath>
#include "ease_functions.h"  // Assume this header declares easeOutBack

void animateSpritePosition(Sprite& sprite, double startX, double endX, double t) {
    // Compute eased progress
    double easedT = easeOutBack(t);

    // Linearly interpolate position with the eased value
    double currentX = startX + (endX - startX) * easedT;
    sprite.setPosition(currentX, sprite.getY());
}

// Usage in a render/update loop:
// double t = elapsedTime / animationDuration;  // normalized [0,1]
// animateSpritePosition(mySprite, 100.0, 400.0, t);
```

---

## Notes

- **Easing “Back” Curve**: The constants `2.70158` and `1.70158` control the overshoot magnitude and the shape of the back-curve. These values are empirically chosen to produce a smooth, visually pleasing overshoot.
- **Customization**: If you need a stronger or subtler overshoot, you can tweak these constants. A common variant, known as `easeOutBack(t, s)`, exposes an overshoot parameter `s`:
  
  ```cpp
  double easeOutBack(double t, double s) {
      return 1.0
           + s * std::pow(t - 1.0, 3)
           + (s + 1.0) * std::pow(t - 1.0, 2);
  }
  ```
  
  Here, increasing `s` amplifies the overshoot; decreasing `s` makes it more subtle.
- **Performance**: The function uses `std::pow()`, which may be slightly more expensive than simple multiplications. If profiling reveals a bottleneck, consider inlining or manually expanding the power computations:
  
  ```cpp
  double dx = t - 1.0;
  double dx2 = dx * dx;
  double dx3 = dx2 * dx;
  return 1.0 + 2.70158 * dx3 + 1.70158 * dx2;
  ```

---

*End of documentation*

# easeOutBounce

```markdown
# `easeOutBounce`

## Overview
`easeOutBounce` is an easing function commonly used in animations to produce a “bouncing” deceleration effect. Given a normalized time value `t` (typically between `0.0` and `1.0`), it maps the progress to a value that starts quickly and then decelerates with successive bounces, emulating the physical behavior of an object bouncing to rest. This easing is frequently used to make UI transitions feel more dynamic and playful.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `t` | `double` | Normalized time or progress value. Expected range is `[0.0, 1.0]`, where `0.0` represents the start of the animation and `1.0` represents the end. Values outside this range can also be supplied to extrapolate the curve, although the typical use case remains within `[0, 1]`. |

## Returns
| Type | Description |
|------|-------------|
| `double` | The eased progress value corresponding to the input time. The output ranges from `0.0` at the start to `1.0` at the end, with intermediate values creating a bounce effect. |

## Exceptions/Errors
- This function does not throw exceptions or perform error handling. Ensure that `t` is a finite number to avoid undefined behavior (e.g., avoid `NaN` or infinite values).

## Examples
### Example 1: Tweening a UI element
```cpp
double duration = 0.8; // seconds
double currentTime = getElapsedTime();
double progress = clamp(currentTime / duration, 0.0, 1.0);
double easedProgress = easeOutBounce(progress);
element.y = startY + (targetY - startY) * easedProgress;
```
In this example, a UI element moves from `startY` to `targetY` over `duration` seconds. The `easeOutBounce` function makes the element’s final approach bounce softly before stopping.

### Example 2: Animation frame interpolation
```cpp
for (double frame = 0; frame <= 60; ++frame) {
    double t = frame / 60.0;
    double value = easeOutBounce(t);
    drawCircleAt(value * canvasWidth, canvasHeight / 2.0);
}
```
Here, a circle is rendered along the horizontal axis. The bouncing easing gives the impression of the circle hopping toward its final position across 60 frames.

## Notes
- Implementation is based on the standard “ease out bounce” curve used in animation libraries like Robert Penner’s easing equations.
- The function uses a piecewise quadratic polynomial with different offsets and constants to simulate multiple bounces (`1/2.75`, `1.5/2.75`, etc.).
- `n1` (number `7.5625`) and `d1` (`2.75`) control the sharpness and duration of the bounces; adjusting them alters the feel of the effect.
- The function assumes a normalized input; behavior is smooth and predictable within `[0, 1]` and continuous at the segment boundaries.
```

# easeOutCirc

```markdown
# `easeOutCirc`

---

## Overview

The `easeOutCirc` function implements a **circular easing-out** interpolation curve. It is commonly used in animations to produce a smooth deceleration effect where the motion starts quickly and slows down "circularly" toward the end. Conceptually, the easing follows the outer edge of a circle, giving a natural, smooth deceleration.

Mathematically, it corresponds to the formula:

\[
f(t) \;=\; \sqrt{\,1 - \bigl(t - 1\bigr)^2\,}
\]

where `t` is the normalized time or progress (typically in the range \[0,1\]).

---

## Function Signature

```cpp
double easeOutCirc(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                 |
|:----:|:-------|:--------------------------------------------------------------------------------------------|
| t    | double | Normalized time or progress factor (usually in the range \[0.0, 1.0\]).                    |

- **t** represents how far along the animation is:
  - `t = 0.0` → start of the animation.
  - `t = 1.0` → end of the animation.
  - Intermediate values produce the easing curve.

---

## Returns

| Type   | Description                                                                                                            |
|:-------|:-----------------------------------------------------------------------------------------------------------------------|
| double | The eased value corresponding to input `t`, also typically in the range \[0.0, 1.0\].                                  |

- When `t` is 0.0, the result is 0.0.
- When `t` is 1.0, the result is 1.0.
- For values in between, the function yields a smoothly decelerating curve.

---

## Exceptions / Error Conditions

- **No C++ exceptions are thrown** by this function.
- **Domain considerations**:  
  - The formula under the square root is \(1 - (t - 1)^2\).  
  - If `t` is outside the interval \[0.0, 2.0\], the argument to `sqrt` may become negative, resulting in a NaN (Not‑a‑Number) if using IEEE‑754 floating point.
  - It is recommended to clamp `t` to \[0.0, 1.0\] (or validate it) before calling this function to avoid unexpected NaN results.

---

## Usage Examples

### Example 1: Basic Value Mapping in a Loop

```cpp
#include <iostream>
#include <iomanip> // for std::fixed, std::setprecision
#include <cmath>

// Declaration
double easeOutCirc(double t);

// Definition
double easeOutCirc(double t) {
    return std::sqrt(1.0 - std::pow((t - 1.0), 2));
}

int main() {
    std::cout << "t\t|\teaseOutCirc(t)\n";
    std::cout << "-------------------------\n";
    for (int i = 0; i <= 10; ++i) {
        double t = i / 10.0;  // 0.0, 0.1, 0.2, ..., 1.0
        double eased = easeOutCirc(t);
        std::cout << std::fixed << std::setprecision(1) << t
                  << "\t|\t" << std::setprecision(4) << eased
                  << "\n";
    }
    return 0;
}
```

**Output:**
```
t   |   easeOutCirc(t)
-------------------------
0.0 |   0.0000
0.1 |   0.4359
0.2 |   0.6xxx
…
0.9 |   0.9962
1.0 |   1.0000
```

---

### Example 2: Animating a GUI Element’s X-Position

```cpp
#include <cmath>
#include <algorithm> // for std::clamp

// easeOutCirc definition as before
double easeOutCirc(double t) {
    return std::sqrt(1.0 - std::pow((t - 1.0), 2));
}

/**
 * Animate an object's horizontal position from xStart to xEnd over a given duration.
 */
double animateX(double elapsedTime,
                double duration,
                double xStart,
                double xEnd)
{
    // Normalize elapsed time to [0, 1]
    double t = std::clamp(elapsedTime / duration, 0.0, 1.0);

    // Apply easing-out-circular curve
    double easedT = easeOutCirc(t);

    // Interpolate between start and end positions
    return xStart + (xEnd - xStart) * easedT;
}
```

**Usage in a render loop:**

```cpp
double startTime = getCurrentTime();
double duration  = 2.0;   // 2 seconds
double xStart    = 100.0;
double xEnd      = 500.0;

// Inside your frame/update callback:
double now = getCurrentTime();
double currentX = animateX(now - startTime, duration, xStart, xEnd);
// Set your UI element's position to currentX
```

---

## Notes

- **Performance**  
  - Uses `std::pow` and `std::sqrt`. If micro‑optimization is critical, consider inlining or manually computing `(t - 1.0) * (t - 1.0)` instead of `std::pow((t - 1.0), 2)`.
- **Clamping**  
  - Always clamp the normalized time `t` to \[0,1\] before passing it in; otherwise, you risk getting NaN or invalid results when taking the square root of a negative number.
- **Origin of the formula**  
  - This easing function is part of Robert Penner’s widely used easing equations collection. “Circular” easing approximates motion along a circle’s circumference.
- **Range**  
  - Valid for `t ∈ [0,1]`. Outside that range, behavior is undefined or NaN.
- **Portability**  
  - This implementation is standard C++ and can be easily ported to other languages (e.g., JavaScript, C#, Java) by translating `std::sqrt` and `std::pow` calls to the target language’s math library.

---

*End of `easeOutCirc` documentation.*
```

# easeOutCubic

```markdown
# `easeOutCubic`

## Overview
`easeOutCubic` is an easing function that produces a smooth **cubic ease‑out** interpolation. It is commonly used in animations and UI transitions to create a movement that decelerates toward the end of its duration. Mathematically, it maps an input progression `t` in the range \[0,1\] to an output value that starts quickly and then slows down (ease‑out).

---

## Function Signature
```cpp
double easeOutCubic(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                     |
|:----:|:-------|:------------------------------------------------------------------------------------------------|
| `t`  | `double` | Normalized time or progress value, typically in the range **[0.0, 1.0]**. Represents the fraction of the animation elapsed. |

---

## Returns

| Type     | Description                                                                                           |
|:--------:|:------------------------------------------------------------------------------------------------------|
| `double` | The eased value, also in the range **[0.0, 1.0]**, representing the adjusted progress according to a cubic ease‑out curve. |

---

## Exceptions / Errors

This function does **not** throw exceptions. However, consider the following:

- **Domain Consideration**  
  - If `t` is outside the range [0.0, 1.0], the result will extrapolate beyond the expected [0.0, 1.0] range.  
  - The standard `std::pow` may produce NaN or Inf if given an infinite or NaN input. Ensure `t` is a finite numeric value for predictable behavior.

---

## Examples

### Example 1: Basic Usage
```cpp
#include <iostream>
#include <cmath>   // For std::pow

double easeOutCubic(double t) {
    return 1.0 - std::pow(1.0 - t, 3);
}

int main() {
    // Simulate a few normalized time steps
    for (double t = 0.0; t <= 1.0; t += 0.25) {
        std::cout << "t = " << t
                  << " -> eased = " << easeOutCubic(t)
                  << std::endl;
    }
    return 0;
}
```

**Output:**
```
t = 0       -> eased = 0
t = 0.25    -> eased ≈ 0.578125
t = 0.5     -> eased = 0.875
t = 0.75    -> eased ≈ 0.984375
t = 1       -> eased = 1
```

---

### Example 2: Animating a UI Element’s X‑Position
```cpp
#include <iostream>
#include <cmath>

// Easing function
double easeOutCubic(double t) {
    return 1.0 - std::pow(1.0 - t, 3);
}

// Linear interpolation helper
double lerp(double start, double end, double t) {
    return start + (end - start) * t;
}

int main() {
    const double startX = 0.0;
    const double endX   = 300.0;
    const int    steps  = 60;  // e.g., 60 frames

    for (int frame = 0; frame <= steps; ++frame) {
        double t         = static_cast<double>(frame) / steps;
        double easedT    = easeOutCubic(t);
        double currentX  = lerp(startX, endX, easedT);

        std::cout << "Frame " << frame << ": x = " << currentX << std::endl;
    }

    return 0;
}
```
This example smoothly animates an element’s X‑coordinate from `0` to `300` over 60 frames, decelerating as it approaches the end.

---

## Notes

- **Performance**  
  - The current implementation uses `std::pow`, which is generic but slightly slower than direct multiplication. If maximum performance is critical, you can expand the cube:  
    ```cpp
    double easeOutCubic(double t) {
        double inv = 1.0 - t;
        return 1.0 - (inv * inv * inv);
    }
    ```
- **Clamping**  
  - It is common to clamp `t` to [0,1] before calling `easeOutCubic` to avoid unexpected results:
    ```cpp
    t = std::max(0.0, std::min(1.0, t));
    ```
- **Invertibility**  
  - The cubic ease‑out curve is not perfectly symmetric. If you need the inverse mapping (to recover `t` from an eased value), you will need to solve a cubic equation.
- **Use Cases**  
  - UI/UX animations (buttons, progress bars, panels).  
  - Game development for character movements or camera pans.  
  - Any system requiring non‑linear time interpolation for smooth deceleration effects.

---

*End of `easeOutCubic` documentation.*  
```

# easeOutElastic

```markdown
# `easeOutElastic`

A classic “ease‑out” elastic easing function. This function maps a normalized time value `t` in the range [0, 1] to an “elastic” easing curve that starts quickly, overshoots, oscillates, and then settles at the end value. It is commonly used in animations and UI transitions to produce a bouncy, spring‑like effect as the motion comes to rest.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions/Errors](#exceptionserrors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

The `easeOutElastic` function implements an ease‑out elastic timing curve. Elastic easing is characterized by an initial rapid change followed by oscillations (overshoots) that decay over time, giving the appearance of a spring coming to rest.

- **Input domain**: `t ∈ [0, 1]`
- **Output range**: `f(t) ∈ [0, 1]` (with values potentially overshooting above 1 or below 0 between the endpoints)

This is particularly useful for UI animations, game tweens, and any scenario where you want a bouncy, spring‑like motion easing into the final state.

---

## Function Signature

```cpp
#include <cmath>       // for std::pow, std::sin
#include <numbers>     // for std::numbers::pi

double easeOutElastic(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                                    |
|:----:|:------:|:---------------------------------------------------------------------------------------------------------------|
| `t`  | `double` | Normalized time or progress value. Expected in the range [0, 1]. <br>- `0.0` corresponds to the start of animation. <br>- `1.0` corresponds to the end of animation. |

---

## Return Value

| Type     | Description                                                                                                                                     |
|:--------:|:------------------------------------------------------------------------------------------------------------------------------------------------|
| `double` | The eased value corresponding to input `t`. <br>– Returns `0.0` if `t == 0.0`. <br>– Returns `1.0` if `t == 1.0`. <br>– Otherwise returns a value that creates an elastic (bouncy) transition curve. |

---

## Exceptions/Errors

This function does **not** throw any exceptions under normal usage. All standard library calls (`std::pow`, `std::sin`) used here operate on fundamental floating‑point types and do not throw.

**Note**: Passing `NaN` or extremely large finite values for `t` may propagate `NaN` or lead to undefined/overflow behavior in the standard library math functions.

---

## Examples

### Example 1: Simple Progress Table
Compute and print a table of eased values at regular intervals.

```cpp
#include <iostream>
#include <cmath>
#include <numbers>

// easeOutElastic implementation
double easeOutElastic(double t) {
    if (t == 0.0 || t == 1.0)
        return t;

    double const c4 = (2 * std::numbers::pi) / 3.0;
    return std::pow(2.0, -10.0 * t) * std::sin((t * 10.0 - 0.75) * c4) + 1.0;
}

int main() {
    const int steps = 10;
    for (int i = 0; i <= steps; ++i) {
        double t = static_cast<double>(i) / steps;
        double value = easeOutElastic(t);
        std::cout << "t = " << t << " -> " << value << "\n";
    }
    return 0;
}
```

**Expected output (approximate)**:
```
t = 0.0  -> 0.0
t = 0.1  -> 0.943...
t = 0.2  -> 1.021...
t = 0.3  -> 0.961...
t = 0.4  -> 0.990...
t = 0.5  -> 1.0
t = 0.6  -> 0.997...
t = 0.7  -> 0.985...
t = 0.8  -> 0.996...
t = 0.9  -> 0.997...
t = 1.0  -> 1.0
```

### Example 2: Animating a Property in a Game Loop
Use `easeOutElastic` to animate a sprite’s X-position from `startX` to `endX` over a given duration.

```cpp
#include <iostream>
#include <cmath>
#include <numbers>
#include <chrono>
#include <thread>

// easeOutElastic implementation
double easeOutElastic(double t) {
    if (t == 0.0 || t == 1.0)
        return t;

    double const c4 = (2 * std::numbers::pi) / 3.0;
    return std::pow(2.0, -10.0 * t) * std::sin((t * 10.0 - 0.75) * c4) + 1.0;
}

int main() {
    const double startX = 0.0;
    const double endX   = 300.0;
    const double durationSeconds = 2.0;
    const auto startTime = std::chrono::steady_clock::now();

    while (true) {
        auto now       = std::chrono::steady_clock::now();
        double elapsed = std::chrono::duration<double>(now - startTime).count();
        double t       = std::min(elapsed / durationSeconds, 1.0);

        double progress = easeOutElastic(t);
        double currentX = startX + (endX - startX) * progress;

        // Render or update sprite position here
        std::cout << "Sprite X position: " << currentX << "\r" << std::flush;

        if (t >= 1.0) break;
        std::this_thread::sleep_for(std::chrono::milliseconds(16)); // ~60 FPS
    }

    std::cout << "\nAnimation complete.\n";
    return 0;
}
```

---

## Notes

- **Mathematical Details**  
  - The constant `c4 = (2π) / 3` controls the period of the oscillations.
  - The expression `std::pow(2.0, -10.0 * t)` causes the amplitude of oscillations to decay exponentially.
  - The term `sin((t * 10.0 - 0.75) * c4)` shifts and scales the oscillation so that it starts and ends precisely at the boundaries.

- **Domain & Clamping**  
  - This implementation only explicitly clamps the output at the endpoints `t == 0.0` and `t == 1.0`.  
  - If you pass a `t` outside `[0, 1]`, the function still computes a value (and may overshoot beyond 0 or 1). If strict clamping is required, manually clamp `t` before calling:
    ```cpp
    t = std::clamp(t, 0.0, 1.0);
    ```

- **Performance Considerations**  
  - Uses `std::pow` and `std::sin`, which may be relatively expensive if called thousands of times per frame.  
  - For high‑performance scenarios, consider a precomputed lookup table or a fast approximation of these functions.

- **Header Requirements**  
  ```cpp
  #include <cmath>
  #include <numbers>  // C++20 for std::numbers::pi
  ```

---

*End of documentation.*
```

# easeOutExpo

# `easeOutExpo`

## Overview

The `easeOutExpo` function implements the “exponential ease‑out” easing equation (popularized by Robert Penner). It produces a rapidly decelerating curve: changes happen quickly at the start and then slow down smoothly toward the end. This is commonly used in animations, tweening libraries, or any scenario where you want a non‑linear, easing progress from 0 → 1.

---

## Function Signature

```cpp
#include <cmath>

/// Exponential ease‑out easing function.
/// @param t Normalized progress (0.0 → 1.0).
/// @return Eased progress (0.0 → 1.0).
double easeOutExpo(double t);
```

---

## Parameters

| Name | Type   | Description                                                                              |
|:----:|:------:|:-----------------------------------------------------------------------------------------|
| t    | double | Normalized time or progress value in the range [0.0, 1.0]. Represents the fraction of completion. |

---

## Returns

**Type:** `double`  
**Description:**  
The eased progress value in the range [0.0, 1.0], following an exponential decay curve toward the end.  

- If `t == 1.0`, the function returns `1.0` exactly to avoid floating‐point rounding errors.
- For `0.0 ≤ t < 1.0`, it returns `1.0 - 2^(−10·t)`.

---

## Exceptions / Errors

This function does **not** throw exceptions and has no runtime error conditions for standard inputs:

- **Domain:** While it is designed for `t` in [0.0, 1.0], passing values outside this range will simply extrapolate the curve (no exceptions).
- **Dependencies:** Requires the `<cmath>` header for `std::pow`.

---

## Implementation

```cpp
double easeOutExpo(double t) {
    // Ensure exact 1.0 at the end to prevent floating‑point drift
    if (t == 1.0) {
        return 1.0;
    }
    // Exponential ease‑out formula
    return 1.0 - std::pow(2.0, -10.0 * t);
}
```

---

## Examples

### Example 1: Basic evaluation

```cpp
#include <iostream>
#include <cmath>

double easeOutExpo(double t) {
    return (t == 1.0) ? 1.0 : 1.0 - std::pow(2.0, -10.0 * t);
}

int main() {
    // Test key points
    std::cout << "t = 0.0 → " << easeOutExpo(0.0) << "\n";  // 0.0
    std::cout << "t = 0.5 → " << easeOutExpo(0.5) << "\n";  // ~0.96875
    std::cout << "t = 1.0 → " << easeOutExpo(1.0) << "\n";  // 1.0
    return 0;
}
```

**Output:**
```
t = 0.0 → 0
t = 0.5 → 0.96875
t = 1.0 → 1
```

---

### Example 2: Applying in an animation loop

```cpp
#include <iostream>
#include <cmath>
#include <chrono>

// Exponential ease‑out
double easeOutExpo(double t) {
    return (t == 1.0) ? 1.0 : 1.0 - std::pow(2.0, -10.0 * t);
}

int main() {
    const double durationSec = 2.0; // 2 seconds animation
    auto startTime = std::chrono::steady_clock::now();
    double animationValue = 0.0;

    while (animationValue < 1.0) {
        // Calculate normalized progress [0,1]
        auto now = std::chrono::steady_clock::now();
        std::chrono::duration<double> elapsed = now - startTime;
        double t = elapsed.count() / durationSec;
        if (t > 1.0) t = 1.0;

        // Apply easing
        animationValue = easeOutExpo(t);

        // Example: print or use animationValue to drive UI/graphics
        std::cout << "Progress: " << (animationValue * 100.0) << "%\r";
        std::fflush(stdout);
    }

    std::cout << "\nAnimation complete!\n";
    return 0;
}
```

---

### Example 3: Tweening a property (pseudocode)

```cpp
// Pseudocode: Tween a sprite's Y position from startY to endY
double startY = 100.0;
double endY   = 500.0;
double duration = 1.5;  // seconds
double currentTime = 0.0;

while (currentTime < duration) {
    double t = currentTime / duration;          // 0.0 → 1.0
    double eased = easeOutExpo(t);               // apply easing
    sprite.y = startY + (endY - startY) * eased; // interpolate position

    renderFrame();
    currentTime += deltaTime(); // time since last frame
}
```

---

## Notes

- **Branch for `t == 1.0`:** Ensures the function returns exactly 1.0 at the end, avoiding `1.0 - 2^(−10)` ≈ 0.999023 instead of 1.0.
- **Behavior outside [0,1]:** The formula still returns values but will “overshoot” (<0 for negative `t`, >1 for `t > 1`) without errors.
- **Performance:** In most real-time contexts, the cost of a single `std::pow` call is negligible. If profiling reveals a hotspot, consider looking up or approximating the exponential with a lookup table.
- **Common Use Cases:** Animating UI elements, transitions, game objects, camera movement, or any system needing a smooth deceleration motion.

---

## See Also

- [`easeInExpo`](#) – Exponential ease‑in variant
- [`easeInOutExpo`](#) – Exponential ease‑in‑out variant
- Robert Penner’s Easing Equations: http://robertpenner.com/easing/

---

*Documented by [Your Name], Expert Software Engineer*

# easeOutQuad

# `easeOutQuad`

## Overview
The `easeOutQuad` function implements a quadratic "ease-out" easing curve. It takes a normalized progress value **t** (typically in the range `[0.0, 1.0]`) and returns an eased value that starts quickly and decelerates smoothly toward the end. This easing pattern is often used in animations and transitions to create a natural, non-linear motion.

---

## Function Signature
```cpp
double easeOutQuad(double t);
```

---

## Parameters

| Name | Type    | Description                                                                 |
|:----:|:-------:|:----------------------------------------------------------------------------|
| t    | `double`| The normalized progress of the animation or transition.                    |
|      |         | - Expected range: **[0.0, 1.0]**                                           |
|      |         | - **0.0** corresponds to the start (no progress).                          |
|      |         | - **1.0** corresponds to the end (full progress).                          |

---

## Returns
| Type     | Description                                                                                   |
|:--------:|:---------------------------------------------------------------------------------------------|
| `double` | The eased progress value. The result also typically falls within the `[0.0, 1.0]` range:     |
|          | - At `t = 0.0`, returns `0.0`.                                                               |
|          | - At `t = 1.0`, returns `1.0`.                                                               |
|          | - Between, returns a value that decelerates quadratically towards the end.                   |

---

## Exceptions / Errors
This function does **not** throw exceptions.  
However, note that if `t` lies **outside** the `[0.0, 1.0]` interval, the output will be computed extrapolating the quadratic formula, which may yield values outside the typical `[0.0, 1.0]` easing range. If you require strict clamping, ensure you manually clamp `t` before calling:

```cpp
t = std::clamp(t, 0.0, 1.0);
```

---

## Examples

### Example 1: Iterating through eased values
```cpp
#include <iostream>
#include <iomanip>

// Declaration of easeOutQuad
double easeOutQuad(double t) {
    return 1.0 - (1.0 - t) * (1.0 - t);
}

int main() {
    std::cout << "t\t eased\n";
    for (int i = 0; i <= 10; ++i) {
        double t      = i / 10.0;
        double eased  = easeOutQuad(t);
        std::cout << std::fixed << std::setprecision(1)
                  << t << "\t" << std::setprecision(4) << eased << "\n";
    }
    return 0;
}
```

**Expected output:**
```
t    eased
0.0  0.0000
0.1  0.1900
0.2  0.3600
0.3  0.5100
0.4  0.6400
0.5  0.7500
0.6  0.8400
0.7  0.9100
0.8  0.9600
0.9  0.9900
1.0  1.0000
```

### Example 2: Applying to a GUI element’s position
```cpp
// Suppose we have a function `drawCircleAt(x, y)` that draws a circle on screen.
// We want the circle to move from x=50 to x=450 over 1 second with an ease-out effect.

#include <chrono>
#include <thread>

// Easing function
double easeOutQuad(double t) {
    return 1.0 - (1.0 - t) * (1.0 - t);
}

int main() {
    const double startX = 50.0;
    const double endX   = 450.0;
    const int    fps     = 60;
    const double durationSec = 1.0;

    for (int frame = 0; frame <= fps; ++frame) {
        double t = frame / static_cast<double>(fps);
        double easedT = easeOutQuad(t);
        double currentX = startX + (endX - startX) * easedT;

        // Pseudocode: draw the circle at the new position
        drawCircleAt(currentX, 200.0);

        // Wait for next frame
        std::this_thread::sleep_for(
            std::chrono::milliseconds(static_cast<int>(1000.0 / fps))
        );
    }

    return 0;
}
```

---

## Notes
- **Mathematical form**:  
  \[
    \text{easeOutQuad}(t) = 1 - (1 - t)^2
  \]
- **Behavior**:
  - Fast at the beginning.
  - Gradually slows down (decelerates) as `t` approaches `1.0`.
- **Performance**:  
  - Extremely lightweight (only a couple of arithmetic operations).  
  - Well-suited for real-time animations and high-FPS rendering loops.
- **Clamping**:  
  If you want to ensure the output never exceeds `[0.0, 1.0]`, clamp the input `t` to that range before calling:
  ```cpp
  t = std::clamp(t, 0.0, 1.0);
  ```
- **Related easing functions**:  
  - `easeInQuad(t)` (inverse behavior: slow start, fast end)  
  - `easeInOutQuad(t)` (combines ease-in and ease-out)  

---

*End of Documentation*

# easeOutQuart

```markdown
# easeOutQuart

## Overview
`easeOutQuart` is an easing function (specifically an “ease‑out quartic” curve) commonly used in animation and UI interpolation to create a smooth decelerating motion. It starts quickly and slows down towards the end of the animation, providing a natural-looking finish.

Mathematically, the function is defined as:

```
f(t) = 1 − (1 − t)^4
```

where `t` is the normalized time (progress) parameter in the range [0, 1].

---

## Function Signature

```cpp
double easeOutQuart(double t);
```

---

## Parameters

| Name | Type   | Description                                                                                     |
|:----:|:------:|:------------------------------------------------------------------------------------------------|
| t    | double | Normalized progress of the animation. Should be in the range [0, 1], where 0 = start, 1 = end. |

---

## Returns

| Type   | Description                                                                                          |
|:------:|:-----------------------------------------------------------------------------------------------------|
| double | The eased value, also in the range [0, 1]. This value starts near 0 when `t` = 0 and approaches 1 as `t` → 1, with a quartic deceleration curve. |

---

## Exceptions / Errors

This function does not throw exceptions or report errors by itself. However, be aware:

- **Out-of-Range Input**: If `t` is outside [0, 1], the function will still compute a value via the formula, which may be outside the expected bounds [0, 1]. It is the caller’s responsibility to clamp or validate `t` if strict bounds are required.

---

## Usage Examples

### Example 1: Simple Linear Animation Loop

```cpp
#include <iostream>
#include <cmath>

// easeOutQuart function
double easeOutQuart(double t) {
    return 1.0 - std::pow(1.0 - t, 4);
}

int main() {
    const int frames = 60;
    for (int i = 0; i <= frames; ++i) {
        double t = static_cast<double>(i) / frames;   // 0.0 … 1.0
        double eased = easeOutQuart(t);
        std::cout << "Frame " << i << ": t=" << t << " -> eased=" << eased << "\n";
    }
    return 0;
}
```

### Example 2: Animating a Value from A to B

```cpp
#include <iostream>
#include <cmath>

// easeOutQuart function
double easeOutQuart(double t) {
    return 1.0 - std::pow(1.0 - t, 4);
}

// Interpolates between `start` and `end` using easeOutQuart
double interpolate(double start, double end, double t) {
    double easedT = easeOutQuart(t);
    return start + (end - start) * easedT;
}

int main() {
    double startValue = 100.0;
    double endValue   = 200.0;
    for (int step = 0; step <= 10; ++step) {
        double t = step / 10.0;  // Normalized time 0.0 to 1.0
        double value = interpolate(startValue, endValue, t);
        std::cout << "t=" << t << " -> value=" << value << "\n";
    }
    return 0;
}
```

---

## Notes

- **Performance**: The implementation uses `std::pow`, which may be slightly slower than a manual multiplication (`(1.0 - t)*(1.0 - t)*(1.0 - t)*(1.0 - t)`). For tight loops or performance-critical code, consider inlining the multiplication:
  ```cpp
  double u = 1.0 - t;
  return 1.0 - u*u*u*u;
  ```
- **Clamping Input**: If you require strict clamping, wrap the call as follows:
  ```cpp
  double tClamped = std::max(0.0, std::min(1.0, t));
  double result   = easeOutQuart(tClamped);
  ```
- **Applicability**: Commonly used in UI toolkits, game engines, and any context where a natural “easing-out” effect is desirable.
- **Inverse Function**: There is no simple closed-form inverse for the ease-out quartic, so reversing an eased value to its original `t` generally requires numerical methods (e.g., binary search).

---

*End of `easeOutQuart` documentation.*
```

# easeOutQuint

# `easeOutQuint`

A smooth “easing‑out” interpolation function based on a quintic (5th‑degree) polynomial.  
Commonly used in animations to start movement quickly and then decelerate smoothly toward the end.

---

## Function Signature

```cpp
#include <cmath>

double easeOutQuint(double t);
```

---

## Overview

The `easeOutQuint` function takes a normalized time parameter `t` (typically in the range `[0.0, 1.0]`) and returns an eased value that starts fast and gradually slows down as it approaches the end (`t = 1.0`). This is one of the Robert Penner easing equations and is especially useful for creating polished, non‑linear animation effects.

---

## Parameters

| Name | Type   | Description                                                                                 |
|------|--------|---------------------------------------------------------------------------------------------|
| t    | double | **Normalized** time or progress parameter. Expected to be in the range `[0.0, 1.0]`.       |

---

## Return Value

**Type:** `double`  
**Description:**  
The eased output in the range `[0.0, 1.0]`, corresponding to the input `t`.  
- At `t = 0.0`, the function returns `0.0`.  
- At `t = 1.0`, the function returns `1.0`.

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- If `t` is outside `[0.0, 1.0]`, the function will mathematically extrapolate beyond the normal easing range (and may return values outside `[0.0, 1.0]`).
- Passing `NaN` or infinities to `t` will propagate through `std::pow` and result in a NaN or an implementation‑defined result.

---

## Examples

### Example 1: Basic Calculation

```cpp
#include <iostream>
#include <cmath>

// easeOutQuint definition
double easeOutQuint(double t) {
    return 1.0 - std::pow(1.0 - t, 5);
}

int main() {
    double t = 0.5;
    double easedValue = easeOutQuint(t);
    // easedValue == 1.0 - (0.5)^5 == 1.0 - 0.03125 == 0.96875
    std::cout << "EaseOutQuint(0.5) = " << easedValue << std::endl;
    return 0;
}
```

**Output:**
```
EaseOutQuint(0.5) = 0.96875
```

---

### Example 2: Driving an Animation Loop

```cpp
#include <iostream>
#include <cmath>

// easeOutQuint definition
double easeOutQuint(double t) {
    return 1.0 - std::pow(1.0 - t, 5);
}

int main() {
    const int totalFrames = 60;
    for (int frame = 0; frame <= totalFrames; ++frame) {
        double t = static_cast<double>(frame) / totalFrames;  // Normalize frame count to [0,1]
        double progress = easeOutQuint(t);
        // Use `progress` to interpolate e.g. position, opacity, scale, etc.
        std::cout << "Frame " << frame << ": progress = " << progress << std::endl;
    }
    return 0;
}
```

---

### Example 3: UI Component Fade‑Out (Pseudo‑Code)

```cpp
// Pseudo-code for a UI fade-out over 500ms using easeOutQuint.

double animationDuration = 500.0;   // milliseconds
double elapsed = 0.0;
double opacity = 1.0;

while (elapsed < animationDuration) {
    double t = elapsed / animationDuration;       // Normalize to [0,1]
    opacity = 1.0 - easeOutQuint(t);              // Fade out: invert easing
    setComponentOpacity(opacity);
    elapsed += getDeltaTime();                    // e.g. time since last frame
}
setComponentOpacity(0.0);  // Ensure fully transparent at the end
```

---

## Notes

- **Polynomial Form**  
  Internally, `easeOutQuint(t)` is equivalent to the expanded polynomial:
  ```
  1 - (1 - t)^5
  = 5t - 10t^2 + 10t^3 - 5t^4 + t^5
  ```
  For performance‑critical code, you may unroll the `std::pow` call into this polynomial.

- **Smoothness**  
  - **At t = 0** → Velocity (first derivative) = 0 (starts smoothly).  
  - **At t = 1** → Velocity = 0 (ends smoothly).

- **Includes**  
  Ensure you include the C++ math header:
  ```cpp
  #include <cmath>
  ```

- **Use Cases**  
  - UI animations (buttons, dialogs, modals)  
  - Game object movements or transitions  
  - Progress bars, loading indicators  
  - Any scenario requiring a natural, decelerating motion toward a final state

---

*End of documentation.*

# easeOutSine

```markdown
# `easeOutSine`

A smooth “ease‑out” timing function based on the sine curve. As the input parameter `t` progresses from 0 to 1, the function output accelerates rapidly at first, then slows down smoothly as it approaches the end. This kind of easing is commonly used in animations, UI transitions, and tweening libraries to produce a natural deceleration effect.

---

## Prototype

```cpp
#include <cmath>      // for std::sin
#include <numbers>    // for std::numbers::pi

double easeOutSine(double t);
```

---

## Overview

The `easeOutSine` function maps a normalized time value `t` in the range [0, 1] to another normalized value in [0, 1] using the sine function. The output starts with a relatively steep slope (fast movement) and then flattens out (slow movement) as `t` approaches 1. This produces a smooth “ease‑out” effect often desired in motion and animation scenarios.

---

## Parameters

| Name | Type   | Description                                                                                           |
|:----:|:------:|:------------------------------------------------------------------------------------------------------|
| `t`  | double | **Normalized time parameter**, typically in the range [0, 1]. Represents the progress of the animation. |

---

## Returns

| Type   | Description                                                                                     |
|:------:|:------------------------------------------------------------------------------------------------|
| double | The eased progress value in the range [0, 1]. At `t = 0` yields 0; at `t = 1` yields 1 (i.e., `sin(π/2)`). |

---

## Exceptions / Errors

This function does **not** throw any exceptions.  
- If `t` is outside the [0, 1] range, no clamping or error is performed; the mathematical sine result is returned (which may lie outside [0, 1]).

---

## Usage Examples

### Example 1: Basic evaluation

```cpp
#include <iostream>
#include <cmath>
#include <numbers>

// easeOutSine implementation
double easeOutSine(double t) {
    return std::sin(t * std::numbers::pi / 2.0);
}

int main() {
    std::cout << "easeOutSine(0.0) = " << easeOutSine(0.0) << "\n";   // 0
    std::cout << "easeOutSine(0.5) = " << easeOutSine(0.5) << "\n";   // ~0.7071
    std::cout << "easeOutSine(1.0) = " << easeOutSine(1.0) << "\n";   // 1
    return 0;
}
```

**Expected output:**
```
easeOutSine(0.0) = 0
easeOutSine(0.5) = 0.707107
easeOutSine(1.0) = 1
```

---

### Example 2: Interpolating between two values

```cpp
#include <iostream>
#include <cmath>
#include <numbers>

// easeOutSine implementation
double easeOutSine(double t) {
    return std::sin(t * std::numbers::pi / 2.0);
}

// Linearly interpolate between a and b by factor u
double lerp(double a, double b, double u) {
    return a + (b - a) * u;
}

int main() {
    double startValue = 100.0;
    double endValue   = 200.0;
    const int steps = 10;

    for (int i = 0; i <= steps; ++i) {
        double t      = static_cast<double>(i) / steps;       // normalized [0,1]
        double easedT = easeOutSine(t);                       // apply ease-out
        double value  = lerp(startValue, endValue, easedT);   // interpolate
        std::cout << "t=" << t << "  easedT=" << easedT << "  value=" << value << "\n";
    }
    return 0;
}
```

This will print a sequence of values starting at `100` and ending at `200`, moving quickly at first and then slowing as it approaches the end.

---

## Notes

- **Mathematical basis:**  
  \[
    \text{easeOutSine}(t) = \sin\!\Bigl(\tfrac{\pi}{2}\,t\Bigr)
  \]
- **Domain considerations:**  
  - Intended for `t ∈ [0, 1]`.  
  - If you pass values outside that range, the function will still compute a sine, but the result will not be confined to [0, 1].
- **Performance:**  
  - Constant time complexity `O(1)`.  
  - Relies on the standard library’s `std::sin` (hardware‐optimized on most platforms).
- **C++ version:**  
  - Uses `std::numbers::pi` from `<numbers>` (C++20).  
  - If targeting pre‑C++20, replace `std::numbers::pi` with a local `constexpr double PI = 3.14159265358979323846;`.
- **Use cases:**  
  - UI animations (buttons, dialogs, menus).  
  - Game tweening for camera, object paths.  
  - Any scenario where a smooth deceleration is desired at the end of a transition.

---

*End of documentation for `easeOutSine`.*  
```

# getEasingFunction

```markdown
# `getEasingFunction`

## Overview
`getEasingFunction` retrieves a pre-defined easing function implementation from a lookup table given an easing type and easing mode. It safely indexes into a 2D array of easing function pointers (or functors) and defaults to a linear easing if the requested indices would be out-of-bounds. This helper is typically used in animation systems to map conceptual easing parameters to executable easing behavior.

## Parameters

| Name      | Type          | Description |
|-----------|---------------|-------------|
| `easing`  | `Easing`      | Enum value specifying the desired easing curve (e.g., `easeIn`, `easeOut`, etc.). Internally converted to a `size_t` index when selecting a row from the easing table. |
| `mode`    | `EasingMode`  | Enum value representing the easing mode (such as `in`, `out`, `inOut`). Used to select the column within the chosen easing row. |

## Returns
**Type:** `EasingFunction`

Returns the easing function corresponding to the requested easing type and mode. If either `easing` or `mode` indexes would exceed the bounds of the lookup table (`EASING_FUNCTIONS`), the method falls back to returning `easing::linear`, ensuring a safe default.

## Exceptions/Errors
This function does not throw exceptions. It guards against invalid enum values (those that would index outside the `EASING_FUNCTIONS` table) by returning a safe default easing function (`easing::linear`), so callers can rely on always receiving a valid easing function.

## Examples

### Example 1: Applying an ease-in animation curve
```cpp
Easing easingType = Easing::EaseIn;
EasingMode mode = EasingMode::In;
EasingFunction easeInFunc = getEasingFunction(easingType, mode);

// Use the retrieved function to drive an animation
float progress = easeInFunc(elapsedTime);
```

### Example 2: Handling an out-of-range combination
```cpp
Easing easingType = static_cast<Easing>(999); // invalid enum value
EasingMode mode = EasingMode::Out;
EasingFunction safeFunc = getEasingFunction(easingType, mode);

// safeFunc is guaranteed to be easing::linear even though easingType was out-of-range
float normalized = safeFunc(elapsedTime);
```

## Notes
- `EASING_FUNCTIONS` is assumed to be a statically defined 2D array (indexed by `Easing` × `EasingMode`) containing all supported easing implementations.
- The function casts enum values to `size_t` before indexing and explicitly checks bounds using `std::size` to prevent undefined behavior from invalid enum values.
- Returning `easing::linear` on invalid access ensures the calling code always receives a functional fallback, maintaining animation stability without requiring additional error handling.
- This utility centralizes easing lookups, making it easy to swap or extend easing implementations without touching the rest of the animation system.
```

# linear

# `linear`

A simple identity easing (interpolation) function that returns its input unchanged. Commonly used in animations, transitions, and blending operations when a linear (no easing) progression is desired.

---

## Table of Contents

1. [Function Signature](#function-signature)  
2. [Overview](#overview)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Function Signature

```cpp
double linear(double t);
```

---

## Overview

The `linear` function implements a linear easing curve. It is effectively the identity function, meaning the output is exactly the same as the input. In animation and interpolation libraries, this is often referred to as “no easing” or a “constant velocity” curve.

---

## Parameters

| Name | Type   | Description                                                                                     |
|:----:|:------:|:------------------------------------------------------------------------------------------------|
| `t`  | double | The interpolation factor or normalized time. Typically expected to lie in the range **[0.0, 1.0]**, but any `double` value is accepted and returned as-is. |

---

## Returns

**Type:** `double`  
**Description:**  
Returns the exact same value passed in as `t`. When used as an easing function, it produces a linear progression.

---

## Exceptions / Errors

This function does **not** throw exceptions and does **not** perform any error checking.  
- Input values outside the [0.0, 1.0] range are passed through unchanged, which may lead to extrapolation in interpolation scenarios.

---

## Examples

### 1. Basic Animation Easing

```cpp
#include <iostream>

// Identity easing function
double linear(double t) {
    return t;
}

int main() {
    // Simulate an animation step at t = 0.0, 0.25, 0.5, 0.75, and 1.0
    for (double t = 0.0; t <= 1.0; t += 0.25) {
        std::cout << "At t = " << t 
                  << ", eased value = " << linear(t) 
                  << std::endl;
    }
    return 0;
}
```

**Output:**
```
At t = 0, eased value = 0
At t = 0.25, eased value = 0.25
At t = 0.5, eased value = 0.5
At t = 0.75, eased value = 0.75
At t = 1, eased value = 1
```

---

### 2. Blending Two Values Linearly

```cpp
#include <iostream>

// Identity easing function
double linear(double t) {
    return t;
}

// Blend a and b by factor t using linear easing
double blend(double a, double b, double t) {
    return a + (b - a) * linear(t);
}

int main() {
    double start = 10.0;
    double end   = 20.0;
    
    std::cout << "Blend at t=0.0: " << blend(start, end, 0.0) << std::endl;
    std::cout << "Blend at t=0.5: " << blend(start, end, 0.5) << std::endl;
    std::cout << "Blend at t=1.0: " << blend(start, end, 1.0) << std::endl;
    
    return 0;
}
```

**Output:**
```
Blend at t=0.0: 10
Blend at t=0.5: 15
Blend at t=1.0: 20
```

---

## Notes

- **Time Complexity:** O(1) — constant time, single arithmetic operation.  
- **Thread Safety:** Fully thread-safe and reentrant (no static or global state).  
- **Typical Use Case:**  
  - Easing functions in animation systems where a linear transition is desired.  
  - Generic interpolation/blending APIs as the “no-op” or baseline easing method.  
- **Value Ranges:** While most easing systems clamp `t` to [0,1], this function does not clamp internally. Passing values outside [0,1] will result in straight extrapolation beyond start/end values.  
- **Alternatives:** For non-linear easing, consider functions like `easeInQuad`, `easeOutCubic`, or custom Bézier/easing curves.