# normalizeSymbol

```markdown
# `normalizeSymbol`

## Overview
`normalizeSymbol` is a utility function that takes a `QStringView` and normalizes each character by replacing any character with a `QChar::Wide` decomposition tag (typically fullwidth or wide characters) with its canonical decomposition’s first code point. This is useful for normalizing symbols that may appear in their wide/fullwidth variants so they map consistently to their standard-width equivalents.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `str` | `QStringView` | A view over the input string whose characters you want to normalize. Only characters themselves are processed; the function does not modify the input view, instead returning a normalized copy.

## Returns
- **Type**: `QString`
- **Description**: A new `QString` containing the normalized characters. Characters whose decomposition tag is `QChar::Wide` are replaced with the first character from their decomposition; all other characters are left unchanged.

## Exceptions / Errors
This function does not throw exceptions on its own. It relies on Qt’s `QString` and `QChar` APIs, which are not documented to throw exceptions in normal usage. It makes no allocations beyond the necessary buffer for the output string.

## Examples

### Example 1: Normalizing fullwidth symbol input
```cpp
QString input = u"ＡＢＣ １２３";
QString normalized = normalizeSymbol(input);
qDebug() << normalized; // Outputs: "ABC 123"
```
This example converts fullwidth Latin letters and digits to their regular-width equivalents.

### Example 2: Working with mixed-width strings
```cpp
QStringView mixed = u"Ξ (wide) ＋";
QString result = normalizeSymbol(mixed);
qDebug() << result; // Outputs: "Ξ (wide) +"
```
Only the fullwidth plus sign is normalized; other characters remain untouched.

## Notes
- The function reserves enough space in the output `QString` to match the size of the input, ensuring efficient memory allocation.
- It iterates over each `QChar` in the input and checks the decomposition tag to determine if the character is marked as wide; only those characters are normalized via `QChar::decomposition().at(0)`, which reliably retrieves the canonical decomposition character.
- Non-wide characters are appended as-is, preserving their exact encoding.
- Since `QStringView` is used for input, this function can work with substrings and avoids unnecessary copies of the input data.
```

# isCollidingSymbol

# `isCollidingSymbol`

A helper function to determine whether two symbol names “collide” under the rule that a trailing dot (`.`) on one side is treated as equivalent to the other side without the dot.  
In other words, two symbols collide if they are exactly equal, or if one is exactly the other plus a single trailing dot.

---

## Table of Contents

1. [Prototype](#prototype)  
2. [Overview](#overview)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions](#exceptions)  
6. [Complexity](#complexity)  
7. [Examples](#examples)  
8. [Notes](#notes)

---

## Prototype

```cpp
#include <QStringView>
#include <QLatin1Char>

/**
 * @brief Determines if two symbol names collide, considering a single
 *        trailing dot equivalent.
 */
static bool isCollidingSymbol(QStringView lhs, QStringView rhs);
```

---

## Overview

`isCollidingSymbol` checks whether two symbol identifiers “collide” in the sense that:

- They are **exactly equal**, **OR**
- One identifier is the other plus **one trailing dot** (`.`), **OR**
- The reverse of the above (the other identifier is one trailing dot longer and otherwise equal).

This is often useful in naming schemes where a trailing dot is used to denote a variation or namespace delimiter, but should still be considered the same symbol for collision detection purposes.

---

## Parameters

| Name  | Type            | Description                                                      |
|-------|-----------------|------------------------------------------------------------------|
| `lhs` | `QStringView`   | The left-hand symbol to compare (view into a `QString`–like data). |
| `rhs` | `QStringView`   | The right-hand symbol to compare.                                 |

---

## Return Value

| Return Type | Description                                                                                 |
|-------------|---------------------------------------------------------------------------------------------|
| `bool`      | `true` if the symbols collide (i.e., are identical or differ by exactly one trailing dot);<br>`false` otherwise. |

---

## Exceptions

This function does **not** throw any exceptions. It performs only trivial size checks and character comparisons.

---

## Complexity

- **Time Complexity**:  
  \(O(\min(n,m))\) in the worst case, where \(n\) is the length of `lhs` and \(m\) is the length of `rhs`.  
  Character comparisons stop as soon as a mismatch is found or the necessary prefix check is satisfied.
- **Space Complexity**:  
  \(O(1)\) — only a constant amount of additional storage is used.

---

## Examples

```cpp
#include <QDebug>

void exampleUsage() {
    // 1) Exactly equal symbols ⇒ collision
    qDebug() << isCollidingSymbol(u"Symbol"_qs, u"Symbol"_qs);
    // Output: true

    // 2) One side has a trailing dot ⇒ collision
    qDebug() << isCollidingSymbol(u"Foo."_qs, u"Foo"_qs);
    // Output: true

    // 3) The other side has the trailing dot ⇒ collision
    qDebug() << isCollidingSymbol(u"Bar"_qs, u"Bar."_qs);
    // Output: true

    // 4) Different names (no trailing dot relationship) ⇒ no collision
    qDebug() << isCollidingSymbol(u"Alpha"_qs, u"Beta"_qs);
    // Output: false

    // 5) More than one extra dot ⇒ no collision (difference of 2 or more in length)
    qDebug() << isCollidingSymbol(u"Baz.."_qs, u"Baz"_qs);
    // Output: false
}
```

---

## Notes

- The function uses `QStringView` to avoid unnecessary allocations or deep copies of string data.
- A `QLatin1Char('.')` is used for efficient comparison against the literal dot character.
- It is declared `static`, so it may be defined at namespace or class scope. Adjust placement according to your project’s coding standards.
- Because it only inspects sizes and characters, it is inherently thread-safe as long as the underlying data referenced by the `QStringView`s remains valid.
- If you anticipate supporting multicharacter suffixes or other collision rules, this implementation can be extended or refactored (for example, by parameterizing the “separator” character or allowed suffix length).
  
---

*End of Documentation*

# ceFinder()

# ceFinder()

Initializes and populates a global/static currency‐lookup table by scanning all available locales, normalizing and de‑duplicating currency symbols, resolving ambiguous entries, and finally applying a set of hard‑coded overrides. This function is implemented in C++ as the `PriceFinder` constructor, but conceptually you can think of it as a standalone `ceFinder()` initializer in your codebase.

---

## Overview

The primary goal of **ceFinder()** is to build a reliable list of currency ISO codes and their (normalized) symbols exactly once. Internally it:

1. **Guards Against Repeated Initialization**  
   Immediately returns if the static data vector (`s_currencyData`) is already populated.

2. **Gathers Raw Locale Data**  
   Iterates over every locale known to Qt (`QLocale::matchingLocales`) and queries:
   - The three‐letter currency ISO code (`CurrencyIsoCode`).
   - The “display” currency symbol (monetary sign) via `CurrencySymbol`.

3. **Filters Out Noise**  
   - Skips entries without a valid ISO code.
   - Drops single‐letter symbols (e.g. “S”) to reduce false positives in text scanning.

4. **De‑duplicates by ISO Code & Symbol**  
   - Sorts the vector of `(isoCode, symbol)` pairs.
   - Uses `std::unique` to remove exact duplicates.

5. **Clears Ambiguous Symbols**  
   - If two currencies share a visually colliding symbol (e.g. “$” used by USD, CAD, AUD, etc.), both entries’ symbols are blanked out so they won’t be mis‑recognized in free text.

6. **Applies Manual Overrides**  
   - Finally, applies a small table of project‑specific overrides (`currency_data_overrides`) to correct or supplement Qt’s built‑in data.

---

## Declaration

```cpp
class PriceFinder {
public:
    /// Constructor invokes ceFinder logic on first call.
    PriceFinder();
    
private:
    struct CurrencyData {
        QString isoCode;   // e.g. "USD"
        QString symbol;    // e.g. "$"
    };
    
    static std::vector<CurrencyData> s_currencyData;
    
    // (Other members omitted for brevity)
};
```

---

## Parameters

This function (constructor) takes **no parameters**.

| Name | Type | Description |
|:-----|:-----|:------------|
| —    | —    | — |

---

## Return Value

This is a constructor (`void`‑returning). It does **not** return any value.

| Return Type | Description |
|:------------|:------------|
| `void`      | Always returns immediately after performing initialization once. |

---

## Errors & Exceptions

- **No exceptions are thrown** by this code.
- All Qt calls used (`QLocale`, `QString`, sorting, etc.) are assumed to be exception‐safe in your build configuration.
- If you link against a Qt build with exceptions enabled, any Qt exception policies may apply (though by default Qt does not throw).

---

## Practical Examples

Below are two scenarios showing how and when **ceFinder()** (i.e. the `PriceFinder` constructor) might be used in your application.

### Example 1: One‑Time Initialization at Startup

```cpp
#include "PriceFinder.h"

int main(int argc, char *argv[])
{
    QApplication app(argc, argv);

    // First instantiation triggers the currency table build:
    PriceFinder priceFinder;

    // Later code can safely assume s_currencyData is filled.
    // ... your app logic ...

    return app.exec();
}
```

### Example 2: Accessing the Loaded Currency Data

```cpp
#include "PriceFinder.h"
#include <QDebug>

int main()
{
    // Ensure the static data is built
    PriceFinder finder;

    // Hypothetical accessor to retrieve the table
    const auto& table = PriceFinder::currencyData();

    // Print all ISO codes and symbols
    for (const auto &entry : table) {
        qDebug() << entry.isoCode << ":" << (entry.symbol.isEmpty() ? "(none)" : entry.symbol);
    }

    return 0;
}
```

> **Note:** The `currencyData()` method above is illustrative. You would implement it (or a friend accessor) to expose `s_currencyData` as needed.

---

## Notes & Implementation Details

- **Idempotence Guard**  
  The very first lines of the constructor ensure that if `s_currencyData` is non‑empty, the entire routine is skipped. This guarantees the work is done only **once** per process.

- **Normalization of Symbols**  
  Qt’s `QLocale::currencySymbol(QLocale::CurrencySymbol)` can produce odd or multi‑character strings (e.g. a left‑arrow for certain locales). You must supply a `normalizeSymbol()` helper that strips or replaces unwanted characters.

- **Dropping Single‑Letter Symbols**  
  Single letters (A–Z) are rarely reliable currency signs in natural language—it’s too easy to get false positives in spelling or acronyms.

- **Symbol Collision Detection**  
  A custom `isCollidingSymbol()` predicate is used to detect when two different currency symbols look alike (or share code points). As soon as a collision is found, **both** symbols are blanked out.  A single debug message logs the first collision for each symbol.

- **Manual Overrides Table**  
  The array `currency_data_overrides[]` must be:
  1. Sorted by ISO code.
  2. Contain C‐string ISO codes and optional UTF‑8 override symbols.
  The constructor performs a binary search (`std::lower_bound`) to apply these overrides efficiently.

- **Thread Safety**  
  As written, this initialization is _not_ thread‑safe if two threads race on the first call to the constructor simultaneously. If your application spawns threads early, consider guarding `s_currencyData` initialization with a `std::call_once` or similar mechanism.

---

*End of ceFinder() documentation.*

# oundaryChar(QC

```markdown
# Function Documentation: `isBoundaryChar(QChar)`

---

## Overview

`isBoundaryChar` is a small helper function intended to identify “boundary” characters in text processing routines such as tokenization, parsing, or word‑wrapping. It returns `true` if the given `QChar` is classified as whitespace, punctuation, or symbol **except** for the ASCII hyphen (`'-'`). The exclusion of the hyphen allows for hyphenated words (e.g., “state-of-the-art”) to be treated as a single token rather than split at every hyphen.

---

## Function Signature

```cpp
static bool isBoundaryChar(QChar c);
```

---

## Parameters

| Parameter | Type   | Description                                                                 |
|:---------:|:-------|:----------------------------------------------------------------------------|
| `c`       | QChar  | The character to test. Typically obtained from a `QString`, `QCharRef`, etc. |

---

## Return Value

| Return Type | Description                                                                                     |
|:-----------:|:------------------------------------------------------------------------------------------------|
| `bool`      | `true` if `c` is a boundary character (whitespace, punctuation, or symbol) **and** is _not_ `'-'`.<br>`false` otherwise. |

---

## Exceptions / Errors

This function does not throw exceptions and does not produce errors under normal operation. All used Qt APIs (`QChar::isSpace()`, `QChar::isPunct()`, `QChar::isSymbol()`, and `QLatin1Char`) are noexcept and safe to call on any `QChar` value.

---

## Examples

### Example 1 – Basic Character Classification

```cpp
#include <QChar>
#include <QDebug>

// Assume isBoundaryChar is defined somewhere in your codebase
static bool isBoundaryChar(QChar c)
{
    return c != QLatin1Char('-') &&
           (c.isSpace() || c.isPunct() || c.isSymbol());
}

int main()
{
    QList<QChar> chars = { ' ', '.', '-', '?', '$', 'A' };
    for (QChar ch : chars) {
        qDebug() << ch << "->" << (isBoundaryChar(ch) ? "Boundary" : "Not boundary");
    }
    return 0;
}
```

**Output:**
```
" "  -> Boundary
"."  -> Boundary
"-"  -> Not boundary
"?"  -> Boundary
"$"  -> Boundary
"A"  -> Not boundary
```

---

### Example 2 – Tokenizing a Simple Sentence

```cpp
#include <QString>
#include <QDebug>
#include <QVector>

// Forward declaration of the helper
static bool isBoundaryChar(QChar c);

QVector<QString> tokenize(const QString& text)
{
    QVector<QString> tokens;
    QString currentToken;

    for (QChar c : text) {
        if (isBoundaryChar(c)) {
            if (!currentToken.isEmpty()) {
                tokens.append(currentToken);
                currentToken.clear();
            }
            // Treat the boundary character itself as a separate token (optional behavior)
            tokens.append(QString(c));
        } else {
            currentToken.append(c);
        }
    }
    if (!currentToken.isEmpty())
        tokens.append(currentToken);

    return tokens;
}

int main()
{
    QString sentence = "state-of-the-art, high-quality!";
    QVector<QString> result = tokenize(sentence);

    for (const QString& token : result) {
        qDebug() << token;
    }
    return 0;
}
```

**Possible Output:**
```
"state-of-the-art"
","
" "
"high-quality"
"!"
```

---

## Notes

- **Hyphen exclusion**: The explicit `c != QLatin1Char('-')` check is crucial for keeping hyphenated words intact. If you wish to treat hyphens as boundaries, remove that condition.
- **Character classes**:
  - `c.isSpace()` checks for all whitespace characters (spaces, tabs, line breaks).
  - `c.isPunct()` checks for punctuation according to Unicode categories.
  - `c.isSymbol()` checks for symbols (currency signs, math symbols, dingbats, etc.).
- Because this function is declared `static`, it has internal linkage when placed in a `.cpp` file. To make it available across multiple translation units, you could alternatively declare it in a header (without `static`) or place it in an appropriate namespace/class.
- This helper is ideal for simple tokenization tasks. For more advanced natural‑language processing, consider using Qt’s `QTextBoundaryFinder` or a dedicated NLP/tokenization library.

---
```

# dAll(QS

# `PriceFinder::findAll`

## Overview
`findAll` scans a text buffer for encoded monetary values and appends structured price results to the provided collection. It leverages a regular expression to identify potential currency/value patterns, performs currency validation (including prefix/suffix detection), and filters out invalid or overlapping matches before returning. This method is useful when extracting price information from arbitrary text, such as product descriptions, invoices, or scraped web content.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `text` | `QStringView` | The source text in which to search for price expressions. |
| `results` | `std::vector<Result> &` | A reference to a vector that will receive zero or more `Result` entries, each representing a validated price match. The function appends to the vector, preserving pre-existing entries. |

## Returns
`void` — The method does not return a value. It populates the `results` vector with `Result` objects representing each price detected in `text`. No new vector is created; the caller-supplied vector is modified in place.

## Exceptions / Errors
- No exceptions are thrown by this method directly.
- Invalid or ambiguous currency matches are silently skipped (e.g., both prefix and suffix match but differ).
- Overlapping matches cause the function to discard all newly added results for the current invocation and emit a debug log message via `qDebug()`.

## Examples

### Example 1: Extracting prices from a product description
```cpp
PriceFinder finder;
QString description = "Premium service: €19,99 per month. Special discount: only 15,99 € for the first 3 months!";
std::vector<Result> prices;
finder.findAll(description, prices);

// prices now contains two results:
// - value 19.99, currency EUR, start/end range covering "€19,99"
// - value 15.99, currency EUR, range covering "15,99 €"
```

### Example 2: Appending to pre-existing results list
```cpp
std::vector<Result> allResults = existingResults;
QString reviewText = "Travel cost: £123.45 including taxes.";
PriceFinder finder;
finder.findAll(reviewText, allResults);

// new Result appended; previous contents preserved
```

## Notes
- The method uses a `QRegularExpression` that requires currency symbols/abbreviations appear either before or after the numeric part (but not both unless identical). Up to four non-digit characters are allowed for currency markers.
- Additional boundary checks ensure the numeric part is not adjacent to invalid characters that might make the match ambiguous.
- `parseCurrency` and `parseValue` helper functions are used to normalize currencies and convert the numeric substring into a double. Values that cannot be parsed (`std::isnan`) are skipped.
- The function guards against overlapping detected segments by checking the start/end offsets of consecutive matches. If overlap is detected, all matches discovered in the current invocation are discarded to prevent corrupt/incoherent data.
- Thread-safety and reentrancy rely on `QRegularExpression` handled statically; this approach shares the compiled regex across calls for performance.

# ghest(QStri

# `PriceFinder::findHighest`

```cpp
PriceFinder::Result PriceFinder::findHighest(QStringView text) const;
```

---

## Overview

The `findHighest` member function scans a given piece of text for all valid price occurrences (e.g. “$10.99”, “€8.50”, “¥1200”) and returns the single highest‐valued price found. Internally, it delegates to `findAll(...)` to collect every price match, then uses a helper (`highest(...)`) to pick out the maximum. This is a convenient one‐stop API when you only care about the top price in a blob of text.

---

## Signature

| Modifier       | Return Type           | Class                   | Method                                 |
|:--------------:|:----------------------|:------------------------|:---------------------------------------|
| `const`        | `PriceFinder::Result` | `PriceFinder`           | `findHighest(QStringView text) const`  |

---

## Parameters

| Name   | Type               | Description                                                                 |
|:------:|:-------------------|:-----------------------------------------------------------------------------|
| `text` | `QStringView`      | A read‑only view of the input text in which to search for price patterns.   |

---

## Return Value

**Type:** `PriceFinder::Result`

Returns a `Result` object representing the highest price match. A typical `PriceFinder::Result` contains at least:

| Field            | Type     | Description                                                 |
|:----------------:|:---------|:-------------------------------------------------------------|
| `value`          | `double` | The numeric value of the price (e.g. `1200.0`).              |
| `currency`       | `QString`| The currency symbol or code of the matched price (e.g. `"¥"`).|
| `startIndex`     | `int`    | The zero‑based index in `text` where this price begins.      |
| `endIndex`       | `int`    | The zero‑based index in `text` where this price ends (exclusive). |
| `rawText`        | `QString`| The exact substring in `text` that was matched as a price.   |
| `isValid`        | `bool`   | `true` if a valid price was found; `false` otherwise.        |

> **Note:** If multiple price formats are supported (prefix/suffix, different decimal/group separators, codes vs. symbols), those are all handled by `findAll(...)`.

---

## Exceptions / Error Handling

- **No exceptions thrown on empty input.**  
  If `text` is empty or contains no valid price patterns, the function will delegate to `highest(...)`, which by convention returns a “null”/invalid `Result` (i.e. `isValid == false`).  
- **Potential exceptions from helpers:**  
  - If `highest(...)` is implemented to throw when the result set is empty, it may throw `std::runtime_error` or a custom exception (e.g. `PriceFinder::NoResultException`). Consult your project’s exception policy.
  - `findAll(...)` may throw if the underlying QRegularExpression is misconfigured (rare at runtime).

---

## Examples

### Example 1 – Simple price list

```cpp
#include <QDebug>
#include "PriceFinder.h"

int main() {
    PriceFinder pf;
    QString text = "Apples: $2.50, Bananas: $1.75, Cherries: $3.20";
    
    auto highestPrice = pf.findHighest(text);
    if (highestPrice.isValid) {
        qDebug() << "Highest price found:" 
                 << highestPrice.currency 
                 << highestPrice.value
                 << "at position" << highestPrice.startIndex;
    } else {
        qDebug() << "No valid prices detected.";
    }
    
    return 0;
}
```

**Output:**
```
Highest price found: "$" 3.2 at position 28
```

---

### Example 2 – Mixed currencies and error handling

```cpp
#include <iostream>
#include "PriceFinder.h"

void reportHighest(const QString& invoice) {
    PriceFinder pf;
    try {
        auto result = pf.findHighest(invoice);
        if (!result.isValid) {
            std::cout << "No prices in invoice.\n";
        } else {
            std::cout << "Top price: " 
                      << result.rawText.toStdString()
                      << " (value=" << result.value 
                      << ", currency=" << result.currency.toStdString() << ")\n";
        }
    }
    catch (const std::exception& ex) {
        std::cerr << "Error finding highest price: " << ex.what() << "\n";
    }
}

int main() {
    QString invoice = "Item A: EUR 9.99\n"
                      "Item B: $12.50\n"
                      "Item C: ¥1300\n";
    reportHighest(invoice);
    return 0;
}
```

**Possible Output:**
```
Top price: ¥1300 (value=1300, currency=¥)
```

---

## Notes

- **Implementation detail:**  
  - `findHighest(...)` simply calls `findAll(text, results)` to populate a `std::vector<Result>`, then returns `highest(results)`.  
  - The matching logic (regex or scanner) lives in `findAll(...)`.  
  - The comparison logic (numeric comparison of `Result.value`) lives in `highest(...)`.

- **Performance:**  
  - Time complexity is _O(N + M)_, where _N_ is the length of the input text (regex scanning) and _M_ is the number of matches (simple max search).  
  - No additional heap allocations beyond what `findAll`/`std::vector` and QString allocate internally.

- **Thread safety:**  
  - The method is `const` and does not modify shared state.  
  - Can be called concurrently on different texts from multiple threads if the underlying regex engine and `Result` struct are thread‑safe.

- **Edge cases:**  
  - If two prices have equal numeric value, the first one encountered in the text is returned.  
  - Very large numbers may lose precision when cast to `double`; if you expect astronomical values, consider extending `Result.value` to higher‑precision types.

---

*End of Documentation*

# leCurrency(const

```markdown
# `PriceFinder::isSingleCurrency`

## Overview
`isSingleCurrency` is a convenience method in the `PriceFinder` class that determines whether all provided search results share the same ISO currency code. It is useful for quickly validating that a batch of pricing results can be compared or aggregated without currency conversion.

---

## Signature
```cpp
bool PriceFinder::isSingleCurrency(const std::vector<Result>& results) const;
```

---

## Parameters

| Name     | Type                             | Description                                                                 |
|:---------|:---------------------------------|:----------------------------------------------------------------------------|
| `results`| `const std::vector<Result>&`     | A collection of `Result` objects, each containing a `currency` field (ISO 4217 code). |

---

## Returns

| Type   | Description                                                                                     |
|:-------|:------------------------------------------------------------------------------------------------|
| `bool` | `true` if `results` is non‑empty and **all** entries share the same `currency` code;<br>`false` otherwise (including the case when `results` is empty). |

---

## Exceptions / Errors
This function **never** throws; it handles an empty input by returning `false`. There are no side‑effects and no error codes to check.

---

## Examples

### Example 1: Empty Input
```cpp
#include <vector>
#include <cassert>

// Suppose Result is defined as:
struct Result {
    std::string currency;
    double price;
};

int main() {
    PriceFinder finder;
    std::vector<Result> emptyList;
    bool ok = finder.isSingleCurrency(emptyList);
    assert(ok == false);  // An empty list cannot be deemed single‑currency
    return 0;
}
```

### Example 2: All Results in USD
```cpp
#include <vector>
#include <iostream>

int main() {
    PriceFinder finder;
    std::vector<Result> usdPrices = {
        {"USD",  10.0},
        {"USD",  15.5},
        {"USD", 100.0}
    };
    if (finder.isSingleCurrency(usdPrices)) {
        std::cout << "All results use the same currency: USD\n";
    }
    // Output: All results use the same currency: USD
    return 0;
}
```

### Example 3: Mixed Currencies
```cpp
#include <vector>
#include <iostream>

int main() {
    PriceFinder finder;
    std::vector<Result> mixed = {
        {"EUR", 9.99},
        {"USD", 11.50},
        {"EUR", 12.00}
    };
    if (!finder.isSingleCurrency(mixed)) {
        std::cout << "Mixed currencies detected; conversion required.\n";
    }
    // Output: Mixed currencies detected; conversion required.
    return 0;
}
```

---

## Notes

- The method performs a **single pass** over the vector (O(n) time complexity).
- It uses `std::all_of` under the hood with the first element’s `currency` as the reference ISO code.
- Because it captures only the first element’s currency, you should ensure `results.front().currency` is well‑formed (here, `std::string`) before calling.
- Since the function is marked `const`, it does **not** modify the `PriceFinder` object or the input vector.
- If your business logic treats an empty result set as “valid” rather than “invalid,” adjust the behavior accordingly (e.g., return `true` for empty).
```

# t(std::

# Function: `PriceFinder::Result PriceFinder::highest(std::vector<Result> &results) const`

## Overview
The `highest` method determines the most appropriate high price result from a collection of `PriceFinder::Result` instances. It first ensures all results are denominated in the same currency, sorts them in descending order, and then applies heuristic safeguards (e.g., extreme discrepancies or configured upper limits) to avoid returning misleading or anomalous prices (such as fine-print capital statements). If no suitable candidate passes these checks, an empty `Result` is returned.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `results` | `std::vector<PriceFinder::Result> &` | Mutable reference to a list of price results to evaluate. Each entry should contain a `value` (numeric price) and a `currency` code. The vector is sorted in place, so callers should expect the original order may change. |

## Returns
| Type | Description |
| --- | --- |
| `PriceFinder::Result` | Returns the most likely correct highest price if all validation checks pass. If there are currency inconsistencies, anomalous value gaps, or the highest price exceeds configured upper limits for that currency, an empty `Result` is returned (typically with default-initialized members). When there's a single valid price, it is returned directly. |

## Exceptions/Errors
- No explicit exceptions are thrown by this method.
- The method relies on helper functions/structures (`isSingleCurrency`, `price_upper_limit`, etc.) to behave correctly. If these helpers have unexpected side effects or invalid states, behavior is unspecified.
- If `results` is empty, the function will return an empty `Result` since sorting and subsequent access are safe (no dereferencing occurs before an early return for empty input in practice).

## Examples

### Example 1: Typical usage with multiple consistent prices
```cpp
std::vector<PriceFinder::Result> results = {
    { 100.0, "USD" },
    { 95.5,  "USD" },
    { 102.4, "USD" }
};

auto best = priceFinder.highest(results);
// returns {102.4, "USD"} after sorting and validation
```
In this scenario, all entries share the same currency and no special checks block the top price, so the maximum value is returned.

### Example 2: Rejecting anomalous high value due to large gap
```cpp
std::vector<PriceFinder::Result> results = {
    { 1000000.0, "EUR" },
    { 100.0,     "EUR" }
};

auto best = priceFinder.highest(results);
// returns {} because the highest value is more than 1000x the next highest
```
Here, the method avoids returning a misleading price by detecting an excessively large jump in values.

## Notes
- The function sorts `results` in place by descending `value`. Callers should be aware that their input vector will be reordered.
- The `isSingleCurrency` helper must verify that all entries use the same currency (e.g., by comparing ISO 4217 codes).
- The function checks for extreme discrepancies by dividing the highest value by the second-highest; a result plateaus if the second-highest is zero or the ratio exceeds 1000.
- A lookup in `price_upper_limit` (likely a configuration table mapping currencies to maximum plausible prices) prevents returning values that exceed established thresholds for the detected currency.
- Returning an empty `Result` indicates that the method could not confidently select a valid price. Users should check for this state before using the returned value.

# gnoreDiacritics(QStri

```markdown
# `equalIgnoreDiacritics`

## Overview
`equalIgnoreDiacritics` is a helper that compares two `QStringView` sequences for equality while treating characters that differ only by canonical diacritic marks as equal. It is useful when you need case-sensitive comparison but want to treat precomposed and decomposed Unicode code points with the same base character identically (for example, comparing "é" and "é").

## Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `lhs` | `QStringView` | Left-hand string view to compare. |
| `rhs` | `QStringView` | Right-hand string view to compare. |

Each view is iterated character by character. If a character is represented with a canonical decomposition (base character plus diacritic), the base character (first element of the decomposition) is used for comparison.

## Returns
| Type | Description |
|------|-------------|
| `bool` | `true` if `lhs` and `rhs` are the same length and each corresponding character matches when ignoring canonical diacritics; otherwise, `false`. |

## Exceptions/Errors
This function does not throw exceptions. Input strings must be of equal length to be considered equal, and calling `.decomposition()` on a `QChar` is safe even when no decomposition exists (returns an empty string).

## Examples

### Example 1: Comparing precomposed and decomposed characters
```cpp
QStringView a = QStringView::fromUtf8("éclair");           // precomposed é
QStringView b = QStringView::fromUtf8("e\u0301clair");    // decomposed e + combining accent

bool result = equalIgnoreDiacritics(a, b); // true
```

### Example 2: Detecting inequality due to different base letter
```cpp
QStringView a = QStringView::fromUtf8("resume");           // plain letters
QStringView b = QStringView::fromUtf8("résumé");           // accented letters

bool result = equalIgnoreDiacritics(a, b); // false (length differs)
```

## Notes
- The function only normalizes characters that report `QChar::Canonical` for `decompositionTag()`; characters using other decomposition tags (e.g., compatibility) are compared as-is.
- Both strings must be the same length before comparing; otherwise they are immediately considered unequal.
- Because it only inspects the first character of a canonical decomposition, it assumes the primary base character is sufficient for equality when ignoring diacritics.
- The comparison preserves case sensitivity; only diacritic differences are normalized.

# urrency(QStri

```markdown
# `PriceFinder::parseCurrency`

## Overview
`parseCurrency` analyzes a `QStringView` containing a potential currency identifier (ISO code or symbol) and determines the normalized 3-letter ISO currency code it represents. The method is designed to handle messy input with boundary characters, diacritics, and symbols either prefixed or suffixed to the numeric amount, returning the correct ISO code if a unique match is found.

## Parameters
- `QStringView s` — The raw substring that may contain a currency ISO code or symbol. It can include boundary characters such as whitespace, punctuation, or other delimiters that need trimming.
- `CurrencyPosition pos` — Indicates whether the symbol is expected to appear before (`CurrencyPrefix`) or after (`CurrencySuffix`) the numerical value. This guides suffix/prefix validation logic when performing partial symbol matches.

## Returns
- `QString` — The normalized 3-letter ISO currency code (e.g., `USD`, `EUR`) if a unique match is found; otherwise an empty `QString`.

## Exceptions / Errors
- None. The function uses defensive checks and returns an empty string when it cannot confidently resolve a currency code (e.g., ambiguous matches, missing symbol, or unexpected formatting).

## Examples

### Example 1: Parsing a clean ISO code
```cpp
QStringView raw = " USD ";
auto iso = priceFinder.parseCurrency(raw, CurrencyPrefix);
// iso == "USD"
```
`parseCurrency` trims boundary characters and performs a binary search on the ISO code list to return the exact match.

### Example 2: Matching a prefix symbol with boundary enforcement
```cpp
QStringView raw = "$123";
auto iso = priceFinder.parseCurrency(raw, CurrencyPrefix);
// iso == "USD"
```
After normalizing, the function matches the dollar symbol prefix and ensures it is uniquely associated with the USD iso code.

### Example 3: Matching a suffix symbol with boundary enforcement
```cpp
QStringView raw = "123 €";
auto iso = priceFinder.parseCurrency(raw, CurrencySuffix);
// iso == "EUR"
```
The symbol is checked against known currency symbols, verifying that any surrounding boundary characters are valid.

## Notes
- The function first attempts to interpret the input as a 3-letter ISO code with optional surrounding boundary characters. If successful, no symbol lookup is needed.
- Symbol normalization and diacritic-insensitive comparison enable robust matching even with visually similar symbols (e.g., currencies with accents or special characters).
- Exact symbol matches are resolved immediately. Partial matches require verifying symbol boundaries (prefix/suffix) to avoid false positives (e.g., ensuring the symbol is not embedded within other characters).
- The match must be unique; partial or diacritic-insensitive matches that map to multiple currencies will cause the function to return an empty string to avoid ambiguity.
- `s_currencyData` is assumed to be alphabetically sorted by `isoCode`, allowing binary search for ISO matches and linear search for symbol matching.
```

# alue(QStri

# `PriceFinder::parseValue`

---

## Overview

The `parseValue` method attempts to parse a textual price or monetary value into a `double`, taking into account locale‐style decimal and group (thousands) separators as well as the expected number of fractional digits for a given currency (ISO 4217 code). If the input string is malformed, contains inconsistent separators, or does not conform to the currency’s subdivision rules, the function returns `NAN` to indicate a failed parse.

---

## Parameters

| Parameter      | Type                       | Description                                                                                                                                                        |
| -------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `s`            | `QStringView`              | A view onto the input string representing the price (e.g. `"1,234.56"`, `"1 234,56"`, `"1234"`). Must start and end with a digit to be considered valid.          |
| `isoCode`      | `const QString &`          | A three‑letter ISO 4217 currency code (e.g. `"USD"`, `"EUR"`, `"JPY"`). Used to look up the expected number of decimal places for that currency’s subdivision (cents). |

---

## Return Value

```cpp
double
```

- On success, returns the parsed numeric value as a `double`.
- On failure or invalid input, returns `NAN` (Not‑A‑Number) to signify that parsing did not succeed.

---

## Error Handling

This function never throws C++ exceptions. Instead, it uses `NAN` to indicate an unsuccessful parse in any of the following cases:

1. **Empty or non‑digit boundaries**  
   Input is empty or its first/last character is not a digit.
2. **Invalid decimal/group separator detection**  
   - Multiple different non‑digit characters before the fractional part.  
   - Separator intervals that do not line up on thousands (every three digits).  
   - Ambiguous use of a three‑digit “fraction” when no group separator is present.
3. **Decimal‐count mismatch**  
   - The number of digits after the decimal separator exceeds the currency’s expected subdivision.  
   - A three‑digit fraction is found where the currency expects fewer decimal places (and a group separator is already present).
4. **String‐to‑double conversion failure**  
   The normalized string fails to convert to a valid `double`.

---

## Examples

### Example 1: Parsing a USD amount with comma as group separator and period as decimal separator

```cpp
#include <QtCore/QStringView>
#include <QtCore/QString>
#include <cmath>    // for std::isnan

PriceFinder finder;
QStringView raw = QStringView(u"1,234.56");
QString iso    = QStringLiteral("USD");

double value = finder.parseValue(raw, iso);
if (!std::isnan(value)) {
    // value == 1234.56
    qDebug() << "Parsed USD value:" << value;
} else {
    qDebug() << "Failed to parse USD value";
}
```

### Example 2: Parsing a EUR amount with thin space as group separator and comma as decimal separator

```cpp
#include <QtCore/QStringView>
#include <QtCore/QString>
#include <cmath>

PriceFinder finder;
QStringView raw = QStringView(u"1 234,56"); // U+202F narrow no-break space
QString iso    = QStringLiteral("EUR");

double value = finder.parseValue(raw, iso);
if (!std::isnan(value)) {
    // value == 1234.56
    qDebug() << "Parsed EUR value:" << value;
} else {
    qDebug() << "Failed to parse EUR value";
}
```

### Example 3: Parsing a JPY integer amount (no decimals)

```cpp
#include <QtCore/QStringView>
#include <QtCore/QString>
#include <cmath>

PriceFinder finder;
QStringView raw = QStringView(u"123456");
QString iso    = QStringLiteral("JPY"); // Japanese yen has 0 decimal places

double value = finder.parseValue(raw, iso);
// value == 123456.0
```

---

## Notes

- **Decimal vs. Group Separator Detection**  
  The method scans from the end of the string to find the first non‑digit character. If it is not whitespace, it is tentatively treated as the decimal separator. All other non‑digit characters before (and consistent with) this index are considered group separators, provided they occur at exact three‑digit intervals.

- **Handling Ambiguities with Three‑Digit Fractions**  
  Some currencies (e.g. certain currencies with 3 decimal places) can be ambiguous if written with three digits after the separator but no group separators are present. In such cases, `parseValue` rejects the input.

- **Currency Decimal Count**  
  The expected number of decimal digits is obtained via:
  ```cpp
  int expectedDecimalCount = PriceUtil::decimalCount(isoCode);
  ```
  This enforces that common currencies (USD, EUR → 2 decimals; JPY → 0 decimals; some currencies → 3 decimals) are parsed correctly.

- **Normalization & Conversion**  
  Once separators are identified and validated, group separator characters are removed, the decimal separator is replaced with `'.'`, and the resulting string is converted to a `double` via `QString::toDouble()`.

- **Return Value Signaling**  
  A `NAN` return value is used consistently to signal any parsing error or inconsistency. Consumers should use `std::isnan()` (or `qIsNaN()`) to detect failures.

---

*End of Documentation*