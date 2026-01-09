# normalize

# `StringUtil::normalize`

Normalize a Unicode string for case-insensitive, diacritic‐insensitive, and compatibility‐insensitive comparisons by applying case folding and selective Unicode decomposition.

---

## Overview

The `normalize` function transforms an input string into a simplified, case‐folded form suitable for consistent, language‐agnostic comparisons and searching. It applies the following transformations:

1. **Case Folding**: Converts characters to their case‐folded equivalent (e.g., `A` → `a`, `ß` → `ss`).
2. **Canonical Decomposition**: If a character has a canonical decomposition, it replaces the character with its base form (e.g., `é` → `e`).
3. **Compatibility Decomposition (Latin Only)**: For Latin‐script ligatures and compatibility characters, expands them into their full decomposed form (e.g., `ﬁ` → `fi`).
4. **Preservation**: Leaves all other characters untouched (e.g., non‐Latin scripts, symbols without decomposition).

This normalization is **not** a full Unicode Normalization Form (NFC/NFD/NFKC/NFKD) implementation but rather a targeted approach to simplify strings for searching and indexing in predominantly Latin‐script contexts.

---

## Function Signature

```cpp
QString StringUtil::normalize(QStringView str);
```

---

## Parameters

| Name | Type          | Description                                         |
| ---- | ------------- | --------------------------------------------------- |
| str  | `QStringView` | The input string view to normalize.                 |

---

## Returns

| Type      | Description                                                                 |
| --------- | --------------------------------------------------------------------------- |
| `QString` | A new, normalized string with case and (selected) diacritic differences removed. |

---

## Exceptions / Error Handling

- This function does **not** throw any exceptions.
- It relies on Qt’s `QString`, `QStringView`, and `QChar` APIs, which themselves do not throw under normal usage.
- If `str` is empty, returns an empty `QString`.

---

## Examples

### Example 1: Basic Latin Diacritic Removal & Case Folding

```cpp
#include <QString>
#include <QStringView>
#include <QDebug>
#include "StringUtil.h"

int main() {
    QStringView raw = u"Café Álvaro";  // contains accents and mixed case
    QString normalized = StringUtil::normalize(raw);
    qDebug() << normalized;  // Output: "cafe alvaro"
    return 0;
}
```

### Example 2: Ligature Expansion & Case Folding

```cpp
#include <QString>
#include <QStringView>
#include <QDebug>
#include "StringUtil.h"

int main() {
    // ﬁ is a single “Latin script” ligature for "fi"
    QStringView raw = QString::fromUtf8("Office: fiancée — ﬁancée");
    QString normalized = StringUtil::normalize(raw);
    qDebug() << normalized;
    // Output: "office: fiancee — fiancee"
    return 0;
}
```

---

## Notes

- **Performance**:  
  - We pre‐allocate the output string with `out.reserve(str.size())` to minimize reallocations.
  - Iteration is done in one pass over the input, applying folding and decomposition on the fly.

- **Unicode Equivalence**:  
  - This approach uses a *subset* of Unicode normalization focusing on  
    - **Canonical Decompositions** (to strip diacritics)  
    - **Compatibility Decompositions** for Latin letters (to expand ligatures and other compatibility characters)  
  - It does **not** perform full NFKC/NFKD normalization on non‐Latin scripts.

- **Combining Marks**:  
  - When a character has a canonical decomposition, only the base character (`decomposition().at(0)`) is retained. All subsequent combining marks are implicitly dropped.

- **Case Folding vs. `toLower()` / `toUpper()`**:  
  - `toCaseFolded()` is used instead of simple lowercasing to handle special cases in Unicode (e.g., the German ß → “ss”).

- **Limitation**:  
  - Non‐Latin scripts without canonical or compatibility decompositions will remain in their folded form only (e.g., Cyrillic, Greek).  
  - Emoji, symbols, and other non‐letter characters are left unchanged.

---

*End of documentation for `StringUtil::normalize`.*


# containsNonAscii

```markdown
# `containsNonAscii`

Determine whether a given `QStringView` contains any non‑ASCII characters. This utility function scans each `QChar` in the view and returns `true` as soon as it finds a character whose Unicode value falls outside the standard 7‑bit ASCII range (0–127).

---

## Declaration

```cpp
static bool containsNonAscii(QStringView s);
```

---

## Overview

`containsNonAscii` allows you to efficiently check if a string-like view includes any character that is not in the ASCII subset. It inspects each `QChar`’s internal row/cell representation:

- **ASCII** characters satisfy `row() == 0` _and_ `cell() ≤ 127`.
- Any violation of those conditions is considered non‑ASCII.

This method is `static` and operates in **O(n)** time, where _n_ is the length of the view. It stops scanning as soon as a non‑ASCII character is detected.

---

## Parameters

| Name | Type         | Description                                                           |
|:----:|:-------------|:----------------------------------------------------------------------|
| `s`  | `QStringView`| A lightweight, non‑owning view over a sequence of `QChar`s to inspect.|

---

## Returns

| Type    | Description                                                                          |
|:-------:|:-------------------------------------------------------------------------------------|
| `bool`  | `true` if **any** character in `s` lies outside the ASCII range (0–127); otherwise `false`. |

---

## Exceptions / Errors

This function does **not** throw exceptions nor does it perform any dynamic memory allocations. Passing an empty `QStringView` simply results in a `false` return value.

---

## Examples

### 1. Checking a simple ASCII string

```cpp
#include <QStringView>
#include <QDebug>

// ...

QStringView asciiText = QStringView("Hello, World!");
bool hasNonAscii = containsNonAscii(asciiText);

qDebug() << "Contains non-ASCII?" << (hasNonAscii ? "Yes" : "No");
// Output: Contains non-ASCII? No
```

### 2. Detecting accented characters or other Unicode glyphs

```cpp
#include <QStringView>
#include <QDebug>

// ...

QStringView unicodeText = QStringView(u"Résumé 📝");
bool hasNonAscii = containsNonAscii(unicodeText);

qDebug() << "Contains non-ASCII?" << (hasNonAscii ? "Yes" : "No");
// Output: Contains non-ASCII? Yes
```

### 3. Using a `QLatin1String` as the source

```cpp
#include <QStringView>
#include <QDebug>
#include <QLatin1String>

// ...

QLatin1String latin1("Café");  // Note: 'é' is outside 0–127
bool result = containsNonAscii(QStringView(latin1));

qDebug() << result; 
// Output: true
```

---

## Notes

- **Row/Cell Internals**  
  Qt’s `QChar` stores Unicode code points in two 8‑bit segments – a “row” (high bits) and a “cell” (low bits).  
  - ASCII characters have `row() == 0` and `cell() ≤ 127`.  
  - Any `row() != 0` or `cell() > 127` flags the character as non‑ASCII.

- **Performance**  
  The function runs in linear time and returns immediately when a non‑ASCII character is found (early exit).  
  No heap allocations or heavy Unicode normalization are performed; this is purely a raw code‑unit check.

- **Thread Safety**  
  The function is `static` and does not rely on shared state. It is safe to call concurrently on different `QStringView` instances.

- **Empty Input**  
  An empty `QStringView` always returns `false` (no characters to inspect).

---

*Document generated on demand.*
```

# isMixedCase

```markdown
# Function: `isMixedCase`

---

## Overview

`isMixedCase` checks whether a given string contains a mixture of uppercase and non‑uppercase letters. In typical usage, it returns **true** if there is at least one uppercase letter **and** at least one lowercase (or other non‑uppercase) letter in the input. Otherwise, it returns **false**.

---

## Declaration

```cpp
static bool isMixedCase(QStringView s);
```

---

## Parameters

| Name | Type         | Description                                          |
|:----:|:------------:|:-----------------------------------------------------|
| `s`  | `QStringView`| A lightweight view on the input string to be checked. |

---

## Return Value

| Type   | Description                                                                                  |
|:------:|:---------------------------------------------------------------------------------------------|
| `bool` | `true` if the input contains at least one uppercase letter **and** at least one non‑uppercase letter (e.g., lowercase); `false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw any exceptions.  
- If there are **no** letter characters in the string, it returns `false`.  
- It runs in linear time (O(n)) relative to the length of `s` and uses constant extra space.

---

## Examples

### Example 1: Simple mixed‑case detection

```cpp
#include <QStringView>
#include <QDebug>

// Returns true: contains uppercase 'H' and lowercase 'ello'
bool a = isMixedCase("Hello");
qDebug() << a;  // Output: true
```

### Example 2: All uppercase or all lowercase

```cpp
#include <QStringView>
#include <QDebug>

// All uppercase → false
bool b = isMixedCase("WORLD");
// All lowercase → false
bool c = isMixedCase("world");

qDebug() << b;  // Output: false
qDebug() << c;  // Output: false
```

### Example 3: Ignoring non‑letter characters

```cpp
#include <QStringView>
#include <QDebug>

// Letters are "H", "l","l","o","W","o","r","l","d" → mixed → true
bool d = isMixedCase("H3llo-World!");
// No letters at all → false
bool e = isMixedCase("1234!@#$");

qDebug() << d;  // Output: true
qDebug() << e;  // Output: false
```

---

## Notes

- Internally, the function counts:
  - **All letters** via `c.isLetter()`.
  - **Uppercase letters** via `c.isUpper()`.
- It returns `true` exactly when:
  1. There is **at least one** uppercase letter.
  2. Not **all** letters are uppercase (i.e. there is at least one non‑uppercase letter).
- Complexity:  
  - **Time:** O(n), where n = length of the string.  
  - **Space:** O(1) extra memory.
- If you need to detect only ASCII letters or include other Unicode categories (e.g. title‑case), adjust the predicates accordingly.
```

```cpp
// Source implementation for reference
static bool isMixedCase(QStringView s)
{
    const auto letterCount = std::count_if(
        s.begin(), s.end(),
        [](auto c) { return c.isLetter(); }
    );

    const auto upperCount = std::count_if(
        s.begin(), s.end(),
        [](auto c) { return c.isUpper(); }
    );

    // true if at least one uppercase and not all letters are uppercase
    return upperCount != letterCount && upperCount != 0;
}
```


# longestUpperCaseSubstring

```markdown
# `longestUpperCaseSubstring`

---

## Overview

`longestUpperCaseSubstring` is a utility function that scans a given string (`QStringView`) and returns the length of the longest contiguous run of uppercase characters. It treats each `QChar` in the string as a Unicode code point and leverages Qt’s `isUpper()` method to determine uppercase letters. This function is useful in text‐analysis routines, formatting checks, or any scenario where you need to quantify the largest uppercase block in a Unicode‑aware string.

---

## Function Signature

```cpp
static int longestUpperCaseSubstring(QStringView s);
```

---

## Parameters

| Name | Type          | Description                                                           |
| ---- | ------------- | --------------------------------------------------------------------- |
| s    | `QStringView` | The input string to be scanned. Accepts any Qt string or view type.   |

---

## Returns

| Type  | Description                                                                                   |
| ----- | --------------------------------------------------------------------------------------------- |
| `int` | The length of the longest contiguous subsequence of uppercase characters in the input string. |

---

## Exceptions / Errors

This function does **not** throw exceptions and does not perform any heap allocations. It is guaranteed to run in O(_n_) time (where _n_ = length of the input string) and O(1) extra space. Provided that `QStringView` references valid data, no runtime errors will occur.

---

## Examples

### Example 1: Simple ASCII string

```cpp
#include <QString>
#include <QStringView>
#include <QDebug>

// Assume longestUpperCaseSubstring is in scope.

int main() {
    QString text = "abcDEFghIJKLmno";
    int result = longestUpperCaseSubstring(text);
    qDebug() << "Longest uppercase run =" << result;  // Outputs: 3 ("DEF" or "IJK")
    return 0;
}
```

### Example 2: Unicode and mixed characters

```cpp
#include <QString>
#include <QStringView>
#include <QDebug>

// Suppose the function definition is available here.

int main() {
    // Contains Cyrillic uppercase "ПРИВЕТ" (length 6) and ASCII uppercase "HELLO" (length 5)
    QString mixed = u8"абвПРИВЕТгдHELLOёжз";
    int longestRun = longestUpperCaseSubstring(mixed);
    qDebug() << "Longest uppercase Unicode run =" << longestRun;  
    // Outputs: 6 (for "ПРИВЕТ")
    return 0;
}
```

---

## Notes & Implementation Details

1. **Unicode‑Aware Check**  
   The function relies on `QChar::isUpper()`, which correctly handles Unicode uppercase classifications (e.g., Latin, Cyrillic, Greek letters).

2. **Single Pass, Constant Space**  
   - **Time Complexity**: O(_n_), where _n_ is the length of the input string.  
   - **Space Complexity**: O(1), only a few integer counters are used.

3. **Handling of Non‑Letter Characters**  
   Any character for which `isUpper()` returns `false` (digits, punctuation, lowercase letters, whitespace, etc.) breaks a running sequence of uppercase letters and triggers a comparison to update the global maximum.

4. **Static Qualification**  
   Marking the function `static` limits its linkage to the translation unit or class in which it’s defined. This makes the function invisible outside its compilation unit, avoiding symbol collisions.

5. **Edge Cases**  
   - Empty string (`s.isEmpty()`): returns 0.  
   - String with no uppercase letters: returns 0.  
   - String with all uppercase letters: returns the length of the entire string.

---

## Full Implementation

```cpp
#include <QStringView>
#include <algorithm>  // for std::max

static int longestUpperCaseSubstring(QStringView s)
{
    int globalCount = 0;
    int count = 0;

    for (const auto c : s) {
        if (c.isUpper()) {
            ++count;
            continue;
        }
        globalCount = std::max(globalCount, count);
        count = 0;
    }

    // Ensure trailing uppercase run is accounted for
    return std::max(globalCount, count);
}
```

---

*Document generated on* YYYY‑MM‑DD  
*Qt Version: 5.x / 6.x*  
```

# betterString

```markdown
# Function: `betterString`

---

## Overview

`betterString` is a heuristic utility that compares two `QStringView`s and returns the “better” of the two according to a series of human‑friendly rules. It is designed for cases where you have multiple string representations (e.g. ASCII‐only vs. Unicode‐normalized, different casing, different lengths) and you want to pick the most suitable one for display or further processing. The decision process proceeds through the following prioritized criteria:

1. **Existence** – prefer a non‑empty string.  
2. **Unicode richness** – prefer a string containing non‑ASCII code points.  
3. **Mixed-case** – prefer a string that mixes uppercase and lowercase letters.  
4. **Casing consistency** – when both are mixed‑case or both are single‑case and of equal length, compare their longest uppercase‐only runs.  
5. **Length/detail** – prefer the longer string (more “detailed”).  
6. **Fallback** – if everything ties, the **right‑hand** argument (`rhs`) is chosen.

---

## Declaration

```cpp
QStringView StringUtil::betterString(QStringView lhs, QStringView rhs);
```

---

## Parameters

| Name  | Type          | Description                                                                                      |
|:-----:|:--------------|:-------------------------------------------------------------------------------------------------|
| `lhs` | `QStringView` | The first input string candidate, passed by lightweight, non‑owning view.                         |
| `rhs` | `QStringView` | The second input string candidate, passed by lightweight, non‑owning view.                        |

---

## Return Value

| Type         | Description                                                                                         |
|:------------:|:----------------------------------------------------------------------------------------------------|
| `QStringView`| A view reference to whichever input string is considered “better” according to the criteria above.  |

---

## Exceptions / Errors

- This function does **not** throw any exceptions.
- It performs **no** heap allocations.
- Both `lhs` and `rhs` are expected to refer to valid UTF‑16 data; passing an invalid `QStringView` may lead to undefined behavior (as with all Qt string‑view APIs).

---

## Examples

### Example 1: Preferring Unicode over ASCII

```cpp
#include <QStringView>
#include <QDebug>

// Suppose ASCII “Cafe” vs Unicode “Café”
QStringView ascii    = QStringView("Cafe");
QStringView unicode  = QStringView(u"Café");

// Unicode contains non-ASCII ‘é’, so it wins.
QStringView best = StringUtil::betterString(ascii, unicode);
qDebug() << best;  // Output: "Café"
```

---

### Example 2: Preferring mixed‑case strings

```cpp
#include <QStringView>
#include <QDebug>

// Both strings are ASCII and non-empty.
QStringView allLower   = QStringView("hello world");
QStringView mixedCase  = QStringView("Hello World");

// mixed‑case (“H” + “W”) beats all‑lower, even though lengths are equal.
QStringView best = StringUtil::betterString(allLower, mixedCase);
qDebug() << best;  // Output: "Hello World"
```

---

### Example 3: Tiebreak by longest uppercase run or length

```cpp
#include <QStringView>
#include <QDebug>

// Case A: Both mixed‑case, same length, compare longest uppercase run.
QStringView a = QStringView("AbCDEf");  // longest run = 3 (“CDE”)
QStringView b = QStringView("ABcDef");  // longest run = 2 (“AB”)
qDebug() << StringUtil::betterString(a, b);  // Output: "AbCDEf" (because 2 < 3 → chooses lhs)

// Case B: Neither is mixed‑case, same length, longest uppercase run wins.
QStringView c = QStringView("ABCxyz");  // longest run = 3 (“ABC”)
QStringView d = QStringView("ABCDxy");  // longest run = 4 (“ABCD”)
qDebug() << StringUtil::betterString(c, d);  // Output: "ABCDxy"

// Case C: No other difference, longer string wins.
QStringView shortStr = QStringView("Short");
QStringView longStr  = QStringView("A bit longer");
qDebug() << StringUtil::betterString(shortStr, longStr);  // Output: "A bit longer"
```

---

## Notes & Implementation Details

- **Linear time complexity (O(n))**: each comparison phase (empty check, non‑ASCII scan, mixed‑case check, uppercase‑run measurement) requires at most a single pass over the string(s).
- **Constant extra space (O(1))**: uses a handful of counters and flags; no heap allocations.
- **Early exits**: as soon as a decisive rule applies, it returns immediately without evaluating later criteria.
- **Tie‑breaking**:
  - When `lhs.size() == rhs.size()` and all prior checks are inconclusive, it compares the length of the longest uppercase‑only substrings (computed by `longestUpperCaseSubstring`).
  - If that still ties, the **right‑hand** argument (`rhs`) is returned.
- **Unicode‑awareness**:
  - Uses `containsNonAscii(QStringView)` to detect any character outside the 7‑bit ASCII range.
  - Uses `isMixedCase(QStringView)` and `longestUpperCaseSubstring(QStringView)`, both of which handle full Unicode letter classifications via `QChar::isUpper()` and `QChar::isLetter()`.
- **Thread Safety**: No shared state; calls to `betterString` are safe from multiple threads concurrently.
- **Typical Use‑Case**: Selecting the most user‑friendly or richly‑formatted alternative when multiple string representations exist (e.g. localized labels, file metadata, search‐and‐replace suggestions, etc.).

---

*End of `betterString` documentation.*
```

# prefixSimilarity

# `prefixSimilarity`

Compute a case‐insensitive, prefix‐based similarity score between two strings, normalized by the length of the longer string.

---

## Declaration

```cpp
#include <QStringView>

namespace StringUtil {
    float prefixSimilarity(QStringView s1, QStringView s2);
}
```

---

## Overview

`StringUtil::prefixSimilarity` compares two `QStringView` instances (`s1` and `s2`) and returns a floating‑point score in the range **\[0.0, 1.0\]** that represents how much of their prefixes match, relative to the length of the longer string. Matching is done using Unicode case folding (i.e. case‑insensitive).

- **0.0** indicates no common prefix (or one of the strings is empty).
- **1.0** indicates the strings are identical (when their lengths are equal) or one string is a full prefix of the other (when lengths differ).

---

## Parameters

| Name | Type            | Description                                                                          |
|:-----|:----------------|:-------------------------------------------------------------------------------------|
| `s1` | `QStringView`   | The first string (or string view) to compare.                                        |
| `s2` | `QStringView`   | The second string (or string view) to compare.                                       |

---

## Return Value

| Type    | Description                                                                                                                                             |
|:--------|:--------------------------------------------------------------------------------------------------------------------------------------------------------|
| `float` | A similarity score in the range **\[0.0, 1.0\]**, computed as:  
> ‑ Let *L* = max(length(s1), length(s2))  
> ‑ Let *p* = length of the matching prefix (case‑folded)  
> ‑ **score = p / L**  
>  
> Returns **0.0** if either string is empty or if the very first character differs. |

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- It safely handles empty inputs (returns **0.0**).
- No undefined behavior for out‑of‑bounds indexing, as it only iterates up to the length of the shorter string.

---

## Examples

### Example 1: Basic usage

```cpp
#include <QString>
#include <QStringView>
#include <QDebug>

int main()
{
    QString a = "HelloWorld";
    QString b = "helloworld!";
    
    float score = StringUtil::prefixSimilarity(a, b);
    // Matching prefix "helloworld" → length = 10
    // Longer string length = 11
    // score = 10 / 11 ≈ 0.9091

    qDebug() << "Similarity:" << score;  // Output: Similarity: 0.90909094
    return 0;
}
```

### Example 2: Partial prefix match

```cpp
#include <QStringView>
#include <QDebug>

// Compare two literal strings via QStringView
float sim = StringUtil::prefixSimilarity(
    QStringView("Foobar123"),
    QStringView("FooBAZ456")
);
// Matching prefix (case‑insensitive) is "Fooba" → length = 5
// Longer string length = 9
// sim = 5 / 9 ≈ 0.5556

qDebug() << "Prefix similarity:" << sim; // Output: Prefix similarity: 0.5555556
```

### Example 3: No match or empty input

```cpp
// No common prefix beyond the first character
float sim1 = StringUtil::prefixSimilarity("Apple", "Banana");
// sim1 = 0 / 6 = 0.0

// One or both strings empty
float sim2 = StringUtil::prefixSimilarity("", "anything");
// sim2 = 0.0
```

---

## Notes

1. **Case folding**  
   Comparison uses `QChar::toCaseFolded()`, providing proper Unicode case‑insensitive matching rather than a simple `tolower()` or `toupper()` approach.

2. **Normalization by longer string**  
   To keep the score within \[0,1\], the length of the **longer** string is used as the denominator:
   ```cpp
   score = (matchedPrefixLength) / max(s1.length(), s2.length());
   ```

3. **Swapping for efficiency**  
   Internally, the shorter string is always used to bound the loop. This minimizes comparisons and avoids out‑of‑bounds access:
   ```cpp
   if (s1.size() > s2.size())
       std::swap(s1, s2);
   ```

4. **Time complexity**  
   O(min(len(s1), len(s2))) — linear in the length of the shorter string.

5. **Return range**  
   Always between 0.0 and 1.0 inclusive. Full match (including equal lengths) yields exactly 1.0.

---

*End of documentation.*

# clean

# `StringUtil::clean`

A utility function that normalizes a given string by resolving character entities (e.g., HTML/XML entities) and collapsing extraneous whitespace.

---

## Overview

`StringUtil::clean` takes an input `QString`, replaces any character entities (such as `&amp;`, `&lt;`, etc.) with their literal characters, and then removes leading/trailing whitespace as well as collapses multiple internal whitespace characters into single spaces. This is especially useful for sanitizing and normalizing user‐facing text, extracted HTML fragments, or any string data that may contain encoded entities and inconsistent spacing.

---

## Function Signature

```cpp
QString StringUtil::clean(const QString &s);
```

---

## Parameters

| Name | Type             | Description                                                                                         |
|------|------------------|-----------------------------------------------------------------------------------------------------|
| `s`  | `const QString&` | The input string to be cleaned. This may contain HTML/XML entities and irregular whitespace.        |

---

## Returns

**Type:** `QString`

A new string with:

- All recognized character entities resolved (e.g., `&amp;` → `&`, `&quot;` → `"`).
- Leading and trailing whitespace trimmed.
- Sequences of one or more whitespace characters (spaces, tabs, newlines) collapsed into a single space.

---

## Exceptions / Errors

This function does not throw exceptions under normal operation.  
- If the input contains malformed or unrecognized entities, `KCharsets::resolveEntities` leaves them unchanged.
- The function assumes a valid `QString` is provided.

---

## Examples

### Example 1: Cleaning HTML‐encoded text

```cpp
#include <QString>
#include "StringUtil.h"

int main() {
    QString rawHtml   = "  Hello&nbsp;&nbsp;World &amp; Co.&nbsp;\n";
    QString cleaned   = StringUtil::clean(rawHtml);
    // cleaned == "Hello World & Co."
    return 0;
}
```

### Example 2: Normalizing arbitrary whitespace

```cpp
#include <QString>
#include "StringUtil.h"

int main() {
    QString messy = "\tThis   is   a   test.\nNew   line.";
    QString neat  = StringUtil::clean(messy);
    // neat == "This is a test. New line."
    return 0;
}
```

---

## Notes

- Internally, the function leverages **KCharsets::resolveEntities** from KDE Frameworks to handle entity decoding. Any entity not recognized by `KCharsets` remains untouched.
- After entity resolution, it calls **QString::simplified()**, which:
  1. Trims leading and trailing whitespace.
  2. Replaces each consecutive run of whitespace characters (`\t`, `\n`, space, etc.) with a single ASCII space (`' '`).
- This routine is ideal for preparing user‐entered or externally sourced text for display, logging, or storage in a normalized form.
- No locale‐specific behavior is altered; the function operates on raw Unicode code points.

# literate(QStr

```markdown
# `StringUtil::transliterate`

## Overview
`StringUtil::transliterate` generates a Latin-based transliteration of the provided Unicode string. It walks through each character of the input `QStringView`, applies a lookup-driven transliteration where a direct mapping exists, and otherwise falls back to a canonical decomposition to ensure diacritics and composed characters are normalized before being appended to the result. This is useful for creating ASCII-friendly representations of arbitrary text while retaining as much readability as possible.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `s` | `QStringView` | The input string, supplied as a `QStringView` for efficient read-only access to UTF-16 data. Each character is evaluated for transliteration or decomposition. |

## Returns
| Type | Description |
| --- | --- |
| `QString` | The transliterated string, constructed by appending either mapped replacements, canonical decompositions, or the original character for each input code point. |

## Exceptions / Errors
- This function does not throw exceptions under normal operation.
- It relies on the `transliteration_map`, which must be properly initialized with valid keys and replacements. Inconsistent data in that map (e.g., unsorted keys) could lead to incorrect matches but not runtime exceptions.

## Examples

```cpp
QString text = u"Москва";
QString ascii = StringUtil::transliterate(text); // Assuming transliteration_map includes Cyrillic letters.
// Possible result: "Moskva"
```

```cpp
QString text = u"naïve façade";
QString normalized = StringUtil::transliterate(text);
// Characters like ï and ç may be decomposed and reduced to 'i' and 'c' if not explicitly mapped.
```

## Notes
- The function uses `std::lower_bound` on a pre-sorted global `transliteration_map` to find a match for each character in logarithmic time. Each map entry must therefore be sorted by its `key`.
- If a character is found in the map (`QChar(lhs.key) == c`), the corresponding UTF-8 `replacement` is appended via `QString::fromUtf8`.
- When no direct mapping exists, the character’s `decompositionTag()` is checked. For canonical decompositions (those with `QChar::Canonical`), the first code point of the decomposition is appended, effectively stripping combining marks but preserving the base letter. Other characters are appended unchanged.
- The function reserves capacity for the result string based on the input size to minimize reallocations.
- Any updates to the `transliteration_map` should ensure the keys remain in ascending order and that replacements are valid UTF-8 sequences.
```

# sWithIgnoreSpace(cons

```markdown
# `StringUtil::startsWithIgnoreSpace`

## Overview
`startsWithIgnoreSpace` checks whether a `QByteArray` begins with the specified C-string pattern after skipping any leading whitespace characters. It is useful when you need to match prefixes in data that may be padded with spaces, tabs, newlines, or other standard whitespace characters.

## Parameters

| Name     | Type                        | Description |
|----------|-----------------------------|-------------|
| `data`   | `const QByteArray &`        | The byte array to inspect. Leading whitespace characters are ignored during the comparison. |
| `pattern`| `const char *`               | A null-terminated C-string that represents the prefix to match against the trimmed `data`. |

## Returns
`bool` – Returns `true` if `data`, after ignoring leading whitespace, starts with `pattern`. Returns `false` if the trimmed portion of `data` is shorter than the pattern or if any character differs.

## Exceptions / Errors
- No exceptions are thrown.
- Undefined behavior occurs if `pattern` is not a null-terminated string.
- `std::isspace` is invoked with each byte cast to `unsigned char` to avoid undefined behavior with negative-valued `char`.

## Examples

```cpp
#include <QByteArray>
#include <iostream>

QByteArray data = "   START:123";
bool result = StringUtil::startsWithIgnoreSpace(data, "START");
std::cout << std::boolalpha << result << '\n'; // Outputs: true
```

```cpp
QByteArray data = "\n\t  Ctrl:";
bool result = StringUtil::startsWithIgnoreSpace(data, "Control");
// Returns false because the pattern "Control" does not match the actual text after trimming.
```

## Notes
- Leading whitespace is discarded using `std::isspace` with an explicit `unsigned char` cast to avoid undefined behavior for negative `char` values.
- The function compares only if the remaining length of `data` is strictly greater than the length of `pattern`; if the remaining length is less than or equal to the pattern length, it returns `false`.
- Comparison is performed via `std::strncmp`, so it performs a byte-wise comparison without regard for locale.
```

# ifiedNoPlaceholder(cons

```markdown
# `StringUtil::simplifiedNoPlaceholder`

---

## Overview

The `simplifiedNoPlaceholder` function processes an input `QString` by first checking whether it consists **exclusively** of dash‑ or other punctuation characters (according to `QChar` categories). If so, it treats the string as a “placeholder” and returns an empty `QString`. Otherwise, it returns the Qt‑provided “simplified” version of the string (leading/trailing whitespace removed and internal whitespace collapsed to a single space).

---

## Syntax

```cpp
QString StringUtil::simplifiedNoPlaceholder(const QString &s);
```

---

## Parameters

| Name | Type                 | Description                                                                                                                                       |
|:----:|:---------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------|
| `s`  | `const QString &`    | The input string to be examined and simplified.                                                                                                   |

---

## Returns

**Type:** `QString`

- If **all** characters in `s` belong to `QChar::Punctuation_Dash` or `QChar::Punctuation_Other`, returns an empty `QString` (`""`).
- Otherwise, returns `s.simplified()`, i.e.:
  - Leading and trailing whitespace removed.
  - Any sequence of internal whitespace collapsed to a single space.

---

## Exceptions / Errors

This function does **not** explicitly throw exceptions.  
Any memory‐allocation failure in Qt’s string classes would propagate as standard Qt errors (rare in normal usage).

---

## Examples

### Example 1: Placeholder detection
```cpp
#include <QString>
#include "StringUtil.h"

int main()
{
    QString placeholder1 = StringUtil::simplifiedNoPlaceholder("-----");
    // placeholder1 == ""  (all dashes → treated as placeholder)

    QString placeholder2 = StringUtil::simplifiedNoPlaceholder("-–—•");
    // placeholder2 == ""  (dash + en‑dash + em‑dash + bullet are all punctuation)
}
```

### Example 2: Simplify regular text
```cpp
#include <QString>
#include "StringUtil.h"

int main()
{
    QString messy = "   Hello,    Qt   world!  ";
    QString clean  = StringUtil::simplifiedNoPlaceholder(messy);
    // clean == "Hello, Qt world!"
}
```

### Example 3: Mixed content
```cpp
#include <QString>
#include "StringUtil.h"

int main()
{
    QString mixed1 = StringUtil::simplifiedNoPlaceholder("...---...");
    // mixed1 == ""  (all dots and dashes → placeholder)

    QString mixed2 = StringUtil::simplifiedNoPlaceholder("... Qt --- Rocks ...");
    // mixed2 == "... Qt - Rocks ...".simplified() => "… Qt - Rocks …"
}
```

---

## Notes

- Internally uses `std::all_of` on the string’s `QChar` sequence.
- `QChar::Punctuation_Dash` includes hyphens, en‑dashes, em‑dashes, etc.
- `QChar::Punctuation_Other` covers a broad set of Unicode punctuation symbols outside the ASCII “dash” set.
- Calling `QString::simplified()` performs:
  1. Removal of leading/trailing whitespace.
  2. Collapsing of consecutive whitespace characters into a single space.
- Time complexity is _O(n)_, where _n_ is the length of the input string.
```

# LeadingZeros(cons

# `StringUtil::stripLeadingZeros`

```cpp
static QString StringUtil::stripLeadingZeros(const QString &s);
```

---

## Overview

`stripLeadingZeros` takes a `QString` and returns a new `QString` with all leading `'0'` characters removed.  
This is especially useful for cleaning up numeric strings (e.g. user input, file IDs, serial numbers) where you want to normalize values by dropping any insignificant leading zeros.

---

## Parameters

| Name | Type                   | Description                                                      |
|:-----|:-----------------------|:-----------------------------------------------------------------|
| `s`  | `const QString &`      | The input string from which leading `'0'` characters will be stripped. |

---

## Returns

**Type:** `QString`  
**Description:**  
A substring of `s` starting at the first character that is not `'0'`.  
- If `s` is empty or consists entirely of `'0'` characters, an empty `QString` is returned.  
- If the first character of `s` is not `'0'`, the original string `s` is returned unchanged.

---

## Exceptions / Errors

This function does **not** throw exceptions under normal operation:

- It uses Qt’s implicit sharing and `QString::mid()`, which may allocate internally, but Qt functions do not throw C++ exceptions on allocation failure.
- Invalid offsets passed to `QString::mid()` (i.e. offset ≥ length) simply return an empty string.

---

## Implementation Details

```cpp
QString StringUtil::stripLeadingZeros(const QString &s)
{
    // Find the first character in 's' that is not '0'
    const auto it = std::ranges::find_if(s, [](const QChar &c) {
        return c != '0'_L1;
    });

    // Compute the distance (index) from begin() to that character
    const auto d = std::distance(s.begin(), it);

    // Return the substring from the first non-zero character to the end
    return s.mid(d);
}
```

- **C++20 `<ranges>`**: Uses `std::ranges::find_if` to locate the first non-`'0'` `QChar`.  
- **QChar Literal**: `'0'_L1` is a Qt QLatin1Char literal (requires Qt ≥5.8).  
- **Complexity**: O(n) time (single pass to find the first non-zero + substring copy).  
- **Edge Cases**:
  - If `s` is empty, `std::ranges::find_if` immediately yields `s.end()`, `d == 0`, and `s.mid(0)` returns `""`.
  - If all characters are `'0'`, `it == s.end()`, so `d == s.length()` and `s.mid(d)` returns `""`.
  - If `s` contains a sign (e.g. `"-00123"`), the `'-'` is not `'0'`, so it is considered the first non-zero character and the string is returned unchanged.  

---

## Examples

### Example 1 – Stripping numeric strings

```cpp
#include <QString>
#include "StringUtil.h"

int main()
{
    QString a = "0001234500";
    QString b = StringUtil::stripLeadingZeros(a);
    // b == "1234500"
}
```

### Example 2 – Handling all zeros or empty input

```cpp
#include <QString>
#include "StringUtil.h"

int main()
{
    QString allZeros = "0000";
    QString emptyStr = "";

    QString result1 = StringUtil::stripLeadingZeros(allZeros);
    QString result2 = StringUtil::stripLeadingZeros(emptyStr);

    // result1 == ""   (all zeros stripped away)
    // result2 == ""   (empty string remains empty)
}
```

---

## Notes & Considerations

1. **Locale‐agnostic**: This function only checks the ASCII character `'0'`. It does _not_ consider other digit‐like characters (e.g. Arabic‑Indic digits).  
2. **Sign handling**: If you need to strip leading zeros _after_ a `'+'` or `'-'`, perform sign logic before or after calling this function.  
3. **Thread safety**: As a pure function operating on `QString` (which uses implicit sharing), `stripLeadingZeros` is thread‑safe provided each thread uses its own `QString` instance.  
4. **Qt Version**: Relies on C++20 `<ranges>` and Qt’s QLatin1Char literal (`'_L1`), so ensure your compiler and Qt version support these features.  
5. **Alternative**: For simple use‑cases, you can also use a regular expression or manual loop, but this implementation is concise and leverages standard algorithms.  

---

*Document generated by an expert software engineer — ensuring clarity, correctness, and practical examples for real‑world usage.*