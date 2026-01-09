# optimizeName

```markdown
# `optimizeName`

## Overview
`optimizeName` attempts to normalize and correct a `Person` object’s name fields based on context provided by input text. It trims and optimizes the existing `Person` name, given name, and family name to remove extraneous whitespace and potentially respond to variations observed in the provided text. Additionally, it guards against well-known truncation artifacts introduced by IATA BCBP name formatting by checking for partial name matches in the original text.

## Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `text` | `const QString &` | Source text that may contain a correctly formatted version of the person’s name (often used to detect truncation effects). |
| `person` | `const Person &` | The original `Person` instance whose name fields are to be optimized. |

## Returns
**Type:** `Person`  
Returns a new `Person` instance (`p`) whose `name`, `givenName`, and `familyName` fields have been optimized (trimmed and normalized). If the original `Person` has both name components empty, the combined name is optimized instead.

## Exceptions/Errors
- The function itself does not throw exceptions directly. However:
  - The `QRegularExpression` used to detect truncation matches may throw if an invalid pattern is added to `name_truncation_pattern`. Ensure patterns are valid to avoid runtime errors.
  - Input strings should be valid `QString` instances; invalid UTF-16 sequences could potentially propagate issues elsewhere in the calling code.

## Examples
### Example 1: Optimize a fully specified `Person`
```cpp
QString text = "DOE/JOHN MR";
Person original("DOE", "JOHN");
Person optimized = NameOptimizer::optimizeName(text, original);
// optimized.givenName() -> "JOHN"
// optimized.familyName() -> "DOE"
```

### Example 2: Optimize when only combined name is provided
```cpp
QString text = "SMITH/ALICE MS";
Person original;
original.setName("SMITH/ALICE");
Person optimized = NameOptimizer::optimizeName(text, original);
// optimized.name() -> optimized form of "SMITH/ALICE" (trimmed/normalized)
```

## Notes
- The function first makes a copy of the input `Person` to avoid mutating the original.
- If both the given and family names are empty, the combined `name` string is optimized instead.
- Trimmed optimized strings are produced via `optimizeNameString`, which likely handles trimming, spacing, and character normalization.
- To address IATA BCBP (barcode) truncation, the function checks whether the combined length of the original given and family names equals 19 characters and if the given name has at least 3 characters. If so, it uses predefined `name_truncation_pattern`s to extract a potentially longer given name from the surrounding context text.
- The truncation fix only triggers when the optimized given name matches the original, preventing unnecessary overwrites once an improvement has already been made.
- Regular expressions use case-insensitive matching to maximize detection of truncated name fragments.
```

# p

# `p`

---

## Overview

`p` is a local `Person` object that is created by invoking the copy constructor on an existing `Person` instance. This line of code produces an independent copy of the source `person`, allowing you to work with or modify `p` without affecting the original object.

```cpp
Person p(person);
```

---

## Parameters

| Parameter | Type            | Description                                         |
|:---------:|:---------------:|:----------------------------------------------------|
| `person`  | `const Person&` | Reference to the existing `Person` object to copy.  |

---

## Returns

This is a variable declaration, not a function call, so it does **not** return a value. Instead, it creates a new `Person` object named `p` in automatic (stack) storage, initialized as a copy of `person`.

---

## Exceptions / Errors

- **Copy‐constructor exceptions**  
  If `Person`’s copy constructor throws (for example, due to memory allocation failure or an invariant violation), that exception will propagate out of the containing scope.
- **Uninitialized state**  
  Ensure that the source `person` object is in a valid, fully‐initialized state before copying.

---

## Examples

### 1. Modifying the Copy Independently

```cpp
void processPerson(const Person& person) {
    // Create a local copy of 'person'
    Person p(person);

    // Modify the copy; the original remains unchanged
    p.setName("Modified Name");
    p.setAge(42);

    p.printInfo();          // Prints the modified data
    person.printInfo();     // Prints the original data
}
```

### 2. Comparing Original and Copy

```cpp
int main() {
    Person original("Alice", 30);
    
    // Invoke copy constructor
    Person p(original);

    // Both objects start with the same state
    if (p == original) {
        std::cout << "Copy successful: identical state\n";
    }

    // Clean-up happens automatically when 'p' and 'original' go out of scope
    return 0;
}
```

---

## Notes

- **Copy Constructor Requirement**  
  This line requires that `Person` defines either an implicit or explicit copy constructor:
  ```cpp
  Person(const Person& other);
  ```
- **Deep vs. Shallow Copy**  
  If `Person` manages dynamic resources (e.g., heap‐allocated memory or file handles), ensure its copy constructor performs a deep copy to avoid shared‑state conflicts.
- **Lifetime**  
  The object `p` has automatic storage duration and will be destroyed at the end of the enclosing scope.
- **Performance Considerations**  
  - To avoid an unnecessary copy when only read‑access is needed, prefer passing `const Person&` directly.  
  - When transferring ownership is intended, consider using move semantics (`std::move`) if `Person` supports a move constructor.
- **Exception Safety**  
  Make sure that the copy constructor provides a strong exception guarantee (no side‑effects if it throws).

# isNamePrefix

# `isNamePrefix`

Determines whether a given string corresponds exactly to one of the predefined name prefixes (e.g. “Dr.”, “Mr.”, “Ms.”) after trimming leading/trailing whitespace.

---

## Overview

The `isNamePrefix` function checks if a passed-in `QStringView`—once trimmed of whitespace—matches any of the C‑string literals stored in the global `name_prefixes` array. This is typically used in name‑parsing or normalization routines to identify and handle honorifics or titles (such as “Dr.”, “Mr.”, “Prof.”, etc.) in user input.

---

## Function Signature

```cpp
static bool isNamePrefix(QStringView s);
```

---

## Parameters

| Name | Type          | Description                                                                                  |
|------|---------------|----------------------------------------------------------------------------------------------|
| s    | `QStringView` | A view onto the string to test. Leading and trailing whitespace characters will be trimmed. |

---

## Return Value

| Type   | Description                                                                                                    |
|--------|----------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if the trimmed input exactly matches one of the entries in the `name_prefixes` array; otherwise `false`. |

---

## Exceptions / Errors

This function is exception‑safe and does not throw any exceptions.  
- It uses `QStringView::trimmed()`, which does not allocate or throw.  
- It uses `std::any_of` and compares via `QLatin1StringView`, neither of which throw under normal circumstances.

---

## Examples

> **Note:** The exact set of valid prefixes depends on the contents of the global `name_prefixes` array. In these examples, assume:  
> ```cpp
> static constexpr const char* name_prefixes[] = {
>     "Mr.", "Mrs.", "Ms.", "Dr.", "Prof."
> };
> ```

### Example 1: Basic match

```cpp
#include <QStringView>
#include <QDebug>

// ...

qDebug() << isNamePrefix("Dr.");    // Output: true
qDebug() << isNamePrefix("Prof.");  // Output: true
qDebug() << isNamePrefix("Sir");    // Output: false
```

### Example 2: Leading/trailing whitespace

```cpp
#include <QStringView>
#include <QDebug>

// ...

qDebug() << isNamePrefix("  Ms  ");   // Output: true
qDebug() << isNamePrefix("\tMrs.\n"); // Output: true
qDebug() << isNamePrefix("  Boss ");  // Output: false
```

### Example 3: Case sensitivity

```cpp
#include <QStringView>
#include <QDebug>

// ...

qDebug() << isNamePrefix("dr.");   // Output: false  (case-sensitive comparison)
qDebug() << isNamePrefix("DR.");   // Output: false
```

---

## Notes

- **Trimming**  
  The function calls `s.trimmed()` to remove any whitespace (spaces, tabs, newlines, etc.) from both ends of the input before comparison.
  
- **Comparison**  
  Uses `QStringView == QLatin1StringView` for an efficient, zero‑allocation check against each C‑style string in `name_prefixes`.

- **Static Array**  
  The set of valid prefixes is defined in a static array (`name_prefixes`) scoped outside this function. Adjust or extend that array to add or remove recognized prefixes.

- **Performance**  
  - Time complexity is *O(n · m)* where *n* = number of entries in `name_prefixes` and *m* = length of the input string (for trimming and comparison).  
  - No dynamic memory allocations occur during the check.

---

*End of documentation.*

# stripNamePrefix

**Overview**

`stripNamePrefix` removes a recognized prefix from the end of a given string view when the prefix is separated by a single space. It iterates through a predefined collection of name suffixes (`name_prefixes`), and when it finds that the input string `s` ends with one of those prefixes preceded by a space, it returns a view of the input string with the suffix and space trimmed off. If no matching suffix is found, the original string view is returned unchanged.

**Parameters**

- `QStringView s` – A view into the string that may include a known suffix preceded by a space. The function operates on string views to avoid unnecessary copies.

**Returns**

- `QStringView` – A view that references the trimmed substring without the matched suffix + space if one was removed; otherwise, the original input view.

**Exceptions/Errors**

- This function is not documented to throw exceptions. It operates on string views and relies on the static `name_prefixes` collection, so it assumes that collection is valid and accessible during execution.

**Examples**

```cpp
QString name = "James Bond Agent";
QStringView result = stripNamePrefix(name);
// result == "James Bond"
```

```cpp
QString title = "Doctor Who Master";
QStringView result = stripNamePrefix(title);
// result == "Doctor Who"
```

**Notes**

- The function depends on a global/static list named `name_prefixes`. Each entry in that list is treated as a suffix candidate.
- A prefix is only stripped if it follows a space character, preventing partial word removals.
- The iteration order over `name_prefixes` determines which suffix is removed first if multiple matches exist.
- Returning `QStringView` avoids extra allocations but assumes the underlying `QString` outlives the view.

# p

# `p`

Constructs a lightweight, non‑owning view of a Latin‑1 (ISO‑8859‑1) string by wrapping a classic C‑style string (`const char*`) in a `QLatin1StringView`. This helper function is particularly useful in Qt-based code to avoid unnecessary heap allocations and conversions when working with ASCII/Latin‑1 textual data.

---

## Signature

```cpp
#include <QLatin1StringView>

inline QLatin1StringView p(const char *prefix);
```

---

## Overview

`p()` is a small utility function that takes a null‑terminated C string (`const char*`) containing only Latin‑1 (ISO‑8859‑1) characters and returns a `QLatin1StringView` referencing that data. Unlike `QString`, `QLatin1StringView` does **not** make a copy of the string; it simply wraps the original character buffer. This makes it ideal for:
- Fast, read‑only access to legacy C strings in Qt APIs.
- Avoiding extra heap allocations or deep copies.
- Clearer, more concise code when passing literal or pre‑existing Latin‑1 data to Qt functions.

---

## Parameters

| Name     | Type             | Description                                                                                                          |
|----------|------------------|----------------------------------------------------------------------------------------------------------------------|
| `prefix` | `const char *`   | A null‑terminated C‑string containing only Latin‑1 characters. Must not be `nullptr`.                                |

---

## Returns

| Type                     | Description                                                                                                                                         |
|--------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `QLatin1StringView`      | A non‑owning view of the input `prefix` buffer. No deep copy is performed; the returned view remains valid only as long as the original buffer is valid. |

---

## Exceptions / Errors

- **Undefined Behavior**  
  - If `prefix` is a null pointer (`nullptr`), the behavior is undefined.  
  - If the input string contains bytes outside the Latin‑1 (ISO‑8859‑1) range, characters beyond U+00FF will be truncated/misinterpreted.

- **No Qt Exceptions**  
  - This function does **not** throw C++ exceptions. It is `noexcept`‑compatible with typical `QLatin1StringView` constructors in Qt.

---

## Examples

### Example 1: Passing a string literal to a Qt function

```cpp
#include <QDebug>
#include <QLatin1StringView>

// Helper function declared in your utilities header
inline QLatin1StringView p(const char *prefix) { return QLatin1StringView(prefix); }

void logMessage(const QLatin1StringView &msg) {
    // Assume some specialized logging that handles Latin‑1 efficiently
    qDebug() << msg;
}

int main() {
    logMessage(p("Initialization complete"));  
    logMessage(p("Error: File not found"));
    return 0;
}
```

### Example 2: Concatenation with QString without extra copies

```cpp
#include <QString>
#include <QLatin1StringView>
#include <iostream>

inline QLatin1StringView p(const char *prefix) { return QLatin1StringView(prefix); }

QString buildUserAgent(const char *appName, const char *version) {
    // Efficiently wrap literals and avoid unnecessary QString allocations
    QString ua = QString::fromLatin1(p(appName))
                 + QLatin1Char('/') 
                 + QString::fromLatin1(p(version));
    return ua;
}

int main() {
    QString userAgent = buildUserAgent("MyApp", "v2.3.1");
    std::cout << userAgent.toStdString() << std::endl;  // Output: "MyApp/v2.3.1"
}
```

---

## Notes

- **Non‑owning view**: `QLatin1StringView` does _not_ allocate or copy the underlying data. If the original `prefix` buffer goes out of scope or is freed, the view becomes invalid.
- **Performance**: Wrapping a C string in `QLatin1StringView` is nearly free (just a pointer and length), making it far more efficient than constructing a `QString` when you only need read access or Latin‑1 compatibility.
- **Thread safety**: The returned view itself is thread‑safe for concurrent read access, provided the original data buffer remains unchanged and visible to all threads.
- **Lifetime**: Ensure the lifetime of the input C string exceeds the lifetime of any code using the returned view.
- **Qt version**: `QLatin1StringView` is available in Qt 6.x and newer. For older Qt 5 code, consider using `QLatin1String` or `QStringView` (Qt 5.10+). Adjust the helper accordingly.

---

*© Your Company · Documentation generated by an expert software engineer*

# isSameChar

# `isSameChar`

## Overview
`isSameChar` is a helper utility that determines whether two `QChar` instances should be considered the same character. It performs a straightforward direct comparison first and, if needed, falls back to comparing their canonical decompositions to handle characters that may appear different but are canonically equivalent.

## Parameters

| Name | Type   | Description |
|------|--------|-------------|
| `c1` | `QChar` | The first character to compare. |
| `c2` | `QChar` | The second character to compare. |

## Returns
- **Type**: `bool`
- **Description**: Returns `true` if the characters are identical either directly or after comparing their canonical decompositions; otherwise returns `false`.

## Exceptions/Errors
- This function does not throw exceptions and relies on Qt’s `QChar` operations (such as `decomposition()` and `decompositionTag()`), which are safe in normal use. It assumes valid `QChar` instances are provided.

## Examples

### Example 1: Direct match
```cpp
QChar letterA = QChar('A');
QChar letterAAgain = QChar('A');
bool result = isSameChar(letterA, letterAAgain); // result is true
```

### Example 2: Canonical decomposition match
```cpp
QChar composed = QChar::fromLatin1('\u00E9');    // 'é' (single code point)
QChar decomposed = QChar::fromLatin1('e');        // base
// Assume decomposed is followed by combining accent elsewhere; this function compares bases if canonical tags match
bool result = isSameChar(composed, decomposed); // result may be true when both canonical
```

## Notes
- The function first checks if the characters are exactly equal. If not, it inspects their canonical decomposition tags.
- When one or both characters have a canonical decomposition, it takes the first component (typically the base character) and compares again. This allows composed and decomposed forms to match when appropriate.
- Only canonical decomposition is considered; other decomposition tags (such as compatibility) do not trigger fallback comparison.
- This helper is intended for contexts where normalized or visually equivalent characters need to be treated as identical, such as text comparison or Unicode normalization routines.

# optimizeNameString

# `NameOptimizer::optimizeNameString`

## Overview

`optimizeNameString` attempts to locate a “better” rendition of a given name inside a larger block of text. In many real‑world data sources (e.g. airline boarding passes, database exports), names can lose diacritics, have missing or extra spaces, or have honorifics mis‑placed as suffixes. This function:

- Performs a case‑ and diacritic‑insensitive scan of `text` to match the original `name`.
- Expands or contracts spaces so that “JohnSmith” ↔ “John Smith” can match.
- Recognizes known name prefixes/honorifics (e.g. “Dr.“, “Mr.“, “Ms.“, etc.) even if they appear as a suffix in the data.
- Enforces word boundaries so partial‐word matches are ignored.
- Uses `StringUtil::betterString` to pick the more complete or “better” variant.
- If a better match is found, returns that substring (stripped of any trailing honorifics); otherwise, returns the original `name`.

> **Note:** If `name.size() < 2`, the function immediately returns `name` (too short to meaningfully optimize).

---

## Function Signature

```cpp
QString NameOptimizer::optimizeNameString(
    const QString &text,
    const QString &name
);
```

---

## Parameters

| Parameter | Type            | Description                                                                                   |
|-----------|-----------------|-----------------------------------------------------------------------------------------------|
| `text`    | `const QString&` | The larger text block (e.g. a line from a file, a database field) in which to search for a better name substring. |
| `name`    | `const QString&` | The original name candidate (parsed or raw) that we want to “optimize” against the `text`.    |

---

## Returns

| Type       | Description                                                                                                                                               |
|------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `QString`  | If a strictly better match is found in `text` (as determined by `StringUtil::betterString`), returns that substring with any trailing honorific stripped. Otherwise, returns the input `name`. |

---

## Exceptions / Errors

This function does **not** throw user‑level exceptions. It relies on the following no‑throw assumptions:

- Qt container and string‑view operations (`QString::size()`, `QString::at()`, `QStringView`, `toCaseFolded()`, etc.)  
- Helper routines: `isSameChar()`, `isNamePrefix()`, and `stripNamePrefix()`  
- `StringUtil::betterString()`

Under normal use, no dynamic allocations beyond Qt’s internal memory management or exception propagation occur.

---

## Examples

### Example 1: Inserting a Missing Space

```cpp
#include <QString>
#include <QDebug>

// Suppose we parsed a name without its space:
QString rawName = u"JohnSmith"_qs;
// And our full text actually contains the correct spacing:
QString line    = u"Customer record: John Smith"_qs;

QString fixed = NameOptimizer::optimizeNameString(line, rawName);
qDebug() << fixed; // Output: "John Smith"
```

---

### Example 2: Restoring Diacritics

```cpp
#include <QString>
#include <QDebug>

// Original name lost accents, but the source text has them:
QString rawName = u"Jose Gonzalez"_qs;
QString line    = u"Attendee: José González"_qs;

QString fixed = NameOptimizer::optimizeNameString(line, rawName);
qDebug() << fixed; // Output: "José González"
```

---

### Example 3: Removing an Honorific Suffix

```cpp
#include <QString>
#include <QDebug>

// The boarding-pass data put the honorific at the end:
QString rawName = u"Jane Doe"_qs;
QString line    = u"Passenger: Jane Doe Dr."_qs;

QString fixed = NameOptimizer::optimizeNameString(line, rawName);
qDebug() << fixed; // Output: "Jane Doe"
```

---

### Example 4: No Improvement → Returns Original

```cpp
#include <QString>
#include <QDebug>

QString name = u"Alice"_qs;
QString text = u"Unrelated data"_qs;

QString fixed = NameOptimizer::optimizeNameString(text, name);
qDebug() << fixed; // Output: "Alice"  (no better match found)
```

---

## Notes

1. **Scan & Match Logic**  
   The algorithm slides a window over `text` and tries to match each character of `name` in a case‑folded, diacritic‑insensitive manner (`isSameChar`).  
2. **Expanding Missing Spaces**  
   If `text` has a space where `name` does not (e.g. “John Smith” vs. “JohnSmith”), the loop will skip over that space to preserve the match.  
3. **Honorifics as Suffixes**  
   When a mismatch occurs, any remaining substring of `name` is checked against known honorific prefixes via `isNamePrefix()`. If it matches, that prefix is treated as a valid suffix and the match continues.  
4. **Word Boundaries**  
   Matches are only accepted when not embedded inside other letters—i.e., the character before and after the candidate substring must not be a letter.  
5. **Selecting the Best Variant**  
   Once a substring of length `name.size()` (or shorter, if truncated by a suffix) matches, it is trimmed and compared to the original `name` with `StringUtil::betterString()`. Only strictly “better” results (e.g. more complete spacing, restored diacritics) replace the original.  
6. **Post‑processing**  
   Before returning, any trailing honorific (e.g. “Dr.”, “Mr.”) is removed via `stripNamePrefix()` so the final returned value is the clean name.  
7. **Complexity**  
   Time complexity is _O(text.length × name.length)_, with purely stack‐based or small temporary allocations (string views).  

---

*End of `optimizeNameString` documentation.*

# optimizeNameRecursive

# `optimizeNameRecursive`

## Overview

`NameOptimizer::optimizeNameRecursive` is a convenience wrapper that walks through an arbitrary Qt type (wrapped in a `QVariant`) and applies name‐optimization logic to any embedded `Person` objects it finds. It uses Qt’s meta‐object system to recurse into nested gadget or QObject‑derived types (i.e. types declared with `Q_GADGET` or `Q_OBJECT` and their `Q_PROPERTY` members). When it encounters a `Person`, it delegates to `NameOptimizer::optimizeName` to trim, normalize, and correct truncation artifacts (such as those introduced by IATA BCBP barcodes).

---

## Parameters

| Name     | Type                     | Description                                                                                                                                                                      |
|----------|--------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `text`   | `const QString &`        | Source text (e.g. full boarding‐pass or document string) used as contextual information to detect and recover truncated name fragments.                                           |
| `object` | `QVariant`               | A copy of any Qt‐registered type wrapped in a `QVariant`. If this variant holds a `Person`, it will be optimized immediately. Otherwise, the function will attempt to dive into its nested `Q_PROPERTY` fields (via Qt meta‐object introspection) and optimize any embedded `Person` instances found. |

---

## Returns

**Type:** `QVariant`  
**Description:**  
A new `QVariant` containing the same type of object as was passed in, but with all `Person` instances (including those in nested properties) having their name fields optimized. The original `object` passed in is not modified.

---

## Exceptions / Errors

- The function itself does **not** throw exceptions.
- If a type held in the `QVariant` does not have an associated `QMetaObject` (i.e. it is not a `Q_GADGET`/`Q_OBJECT` or a QVariant‐compatible type), it will be skipped gracefully.
- Property read/write failures (e.g. due to write protection or mismatched types) are silently ignored by Qt’s meta‐object APIs.
- Internally, `optimizeName` may throw if invalid regular expressions are used for truncation detection. Ensure that any custom patterns registered in `NameOptimizer` are valid.

---

## Examples

### Example 1: Optimizing a standalone `Person` in a `QVariant`
```cpp
#include <QVariant>
#include "NameOptimizer.h"    // for optimizeNameRecursive
#include "Person.h"

QString text = "DOUGLAS/JANE MS";
// Create a Person with potential trailing spaces or non‑normalized form
Person original("DOUGLAS", "JANE ");
QVariant var = QVariant::fromValue(original);

QVariant optimizedVar = NameOptimizer::optimizeNameRecursive(text, var);
Person optimizedPerson = optimizedVar.value<Person>();

// After optimization:
qDebug() << optimizedPerson.familyName();  // "DOUGLAS"
// ensure trimmed & normalized
qDebug() << optimizedPerson.givenName();   // "JANE"
```

### Example 2: Recursively optimizing within a custom booking struct
```cpp
#include <QVariant>
#include "NameOptimizer.h"
#include "Booking.h"   // Q_GADGET or Q_OBJECT with Q_PROPERTY(Person passenger)
#include "Person.h"

QString boardingPassText = "SMITH/ALICE F   FLIGHT XYZ";
// Assume Booking is a Q_GADGET with a Q_PROPERTY(Person passenger)
Booking myBooking;
Person p("SMITH", "ALICE");
myBooking.setPassenger(p);

// Wrap the booking in a QVariant
QVariant bookingVar = QVariant::fromValue(myBooking);

// Recursively optimize any Person inside the booking
QVariant optimizedBookingVar =
    NameOptimizer::optimizeNameRecursive(boardingPassText, bookingVar);

// Retrieve the modified booking
Booking optimizedBooking = optimizedBookingVar.value<Booking>();
qDebug() << optimizedBooking.passenger().familyName();  // "SMITH"
qDebug() << optimizedBooking.passenger().givenName();   // "ALICE"
```

---

## Notes

- **Meta‐Object Introspection**  
  The function inspects the variant’s type via `QMetaType(object.userType()).metaObject()`. If a meta‐object is available, it loops over all `Q_PROPERTY` entries:
  - Only stored, non‑enum properties are considered.
  - If a property's type also has a `QMetaObject` (or is itself a `QVariant`), it recursively calls `optimizeNameRecursive`.
- **Handling `Person`**  
  As soon as the variant holds a `Person`, the function returns the result of `optimizeName(text, person)` and does **not** attempt further recursion into that `Person`’s internals.
- **Copy‐On‐Modify**  
  The input `QVariant` is taken by value; all mutations (via `writeOnGadget`) occur on that local copy and are returned to the caller. The original `object` remains unchanged.
- **Limitations**  
  - Does **not** automatically recurse into Qt container types (e.g. `QList<Person>`, `QMap<…>`). To handle those, you must wrap them in a `Q_GADGET`/`Q_OBJECT` with `Q_PROPERTY` or manually iterate.
  - Properties without a meta‐object or not stored (e.g. read‑only, enum types) are silently skipped.
- **Integration**  
  Ensure all custom types (e.g. `Booking`, `Person`) are registered with Qt’s meta‐type system (`Q_DECLARE_METATYPE`, and for `Q_GADGET` types, `Q_GADGET` + `Q_PROPERTY` macros) so that `QVariant::fromValue` and `metaObject()` introspection work correctly.

---

## See Also

- [`NameOptimizer::optimizeName`](#optimizeName) – Core logic for trimming and correcting a single `Person`’s name fields.  
- Qt Meta‐Object System Documentation – for details on `Q_GADGET`, `Q_OBJECT`, and `Q_PROPERTY`.  
- Qt QVariant & QMetaType – for information on registering and introspecting custom types.