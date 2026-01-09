# UICIdentiferBase

# UICIdentiferBase Constructor

## Overview

The `UICIdentiferBase` constructor initializes an object that encapsulates a numeric UIC identifier (International Union of Railways format). It accepts the identifier as a `QString`, converts it to an unsigned integer, and enforces a simple normalization rule: if the resulting number exceeds **9,999,999**, it discards the least significant digit (i.e., divides by 10) before storing it via `setValue()`. This ensures that typical 8‑digit UIC strings are trimmed to a 7‑digit numeric value at construction time.

---

## Signature

```cpp
UICIdentiferBase::UICIdentiferBase(const QString &id);
```

---

## Parameters

| Name | Type               | Description                                                                                         |
|:----:|:-------------------|:----------------------------------------------------------------------------------------------------|
| id   | `const QString &`  | A string containing a non‑negative integer. If the string is not a valid unsigned integer (or is out of range), it will convert to `0`. |

---

## Returns

This is a **constructor**. It does **not** return a value.

---

## Exceptions / Error Handling

- **No exceptions thrown** by this constructor.
- **Invalid input** (non‑numeric characters or values outside the range of `unsigned int`) are handled by `QString::toUInt()`, which silently returns `0` on failure.
- There is no additional validation: extremely large numbers (e.g. 12‑digit strings) will have exactly one digit removed, which may still exceed 7 digits.

---

## Examples

### Example 1 – Standard 7‑Digit Identifier (No Change)

```cpp
#include "UICIdentiferBase.h"
#include <QString>
#include <QDebug>

int main()
{
    UICIdentiferBase identifierA(QStringLiteral("1234567"));
    qDebug() << "Identifier A value:" << identifierA.value(); 
    // Output: Identifier A value: 1234567
    return 0;
}
```

### Example 2 – 8‑Digit Identifier (Truncate Last Digit)

```cpp
#include "UICIdentiferBase.h"
#include <QString>
#include <QDebug>

int main()
{
    UICIdentiferBase identifierB(QStringLiteral("87654321"));
    qDebug() << "Identifier B value:" << identifierB.value();
    // Output: Identifier B value: 8765432
    return 0;
}
```

### Example 3 – Invalid or Out‑of‑Range Input (Falls Back to 0)

```cpp
#include "UICIdentiferBase.h"
#include <QString>
#include <QDebug>

int main()
{
    UICIdentiferBase identifierC(QStringLiteral("ABC123XYZ"));
    qDebug() << "Identifier C value:" << identifierC.value();
    // Output: Identifier C value: 0
    return 0;
}
```

---

## Notes & Implementation Details

- **Threshold logic**:  
  ```cpp
  const auto n = id.toUInt();
  setValue(n > 9'999'999 ? n / 10 : n);
  ```
  - If `n` is **≤ 9,999,999**, it is stored unchanged.
  - If `n` is **> 9,999,999**, one decimal digit is dropped (integer division by 10).
- **Single‑pass truncation**: The code only performs **one** division by 10; extremely large inputs (e.g. 12‑digit numbers) will still exceed 7 digits after truncation.
- **Silent conversion to 0**: Relying on `QString::toUInt()` means any malformed string or out‑of‑range value becomes `0`. If your application needs to reject bad input or log an error, perform validation **before** constructing `UICIdentiferBase`.
- **setValue(…)**: This member function (inherited or defined in `UICIdentiferBase`) is responsible for actually storing the normalized identifier. Consult its documentation for details on side effects, signals or further constraints.

# containsOnlyLetters

# `containsOnlyLetters`

```cpp
static bool containsOnlyLetters(const QString &s)
```

---

## Overview

`containsOnlyLetters` verifies whether a given `QString` consists exclusively of ASCII uppercase letters (`'A'`–`'Z'`). It scans the string character by character and immediately returns `false` upon encountering any character outside the range `'A'` to `'Z'`. If no invalid character is found (including the case of an empty string), the function returns `true`.

---

## Parameters

| Name | Type               | Description                                      |
|:----:|:------------------:|:-------------------------------------------------|
| `s`  | `const QString &`  | The input string to be validated for uppercase letters only. |

---

## Returns

| Return Type | Description                                                                                                     |
|:-----------:|:----------------------------------------------------------------------------------------------------------------|
| `bool`      | `true` if **every** character in `s` is an ASCII uppercase letter (`'A'`–`'Z'`) or if `s` is empty;<br>`false` otherwise. |

---

## Exceptions / Errors

This function is **no‑throw**. It does not raise exceptions or produce error codes. Any non‑ASCII‑uppercase character will cause it to return `false`, but it will not throw.

---

## Examples

Below are several usage scenarios demonstrating typical and edge‑case behavior.

### Example 1: All uppercase letters

```cpp
QString input = "HELLOWORLD";
bool ok = containsOnlyLetters(input);
// ok == true
```

### Example 2: Mixed case and punctuation

```cpp
QString input = "Hello, Qt!";
bool ok = containsOnlyLetters(input);
// ok == false  (lowercase letters 'e', 'l', 'l', 'o' and punctuation ',' ' ' '!' are out of 'A'–'Z')
```

### Example 3: Digits and spaces

```cpp
QString input = "QT6 FRAMEWORK";
bool ok = containsOnlyLetters(input);
// ok == false  ('6' and ' ' are not within the uppercase letter range)
```

### Example 4: Empty string

```cpp
QString input = "";
bool ok = containsOnlyLetters(input);
// ok == true  (vacuously true — no invalid characters found)
```

---

## Notes

- **ASCII‑only check**: This function exclusively checks for the 26 uppercase Latin letters. Lowercase letters (`'a'`–`'z'`), accented characters (e.g., `'é'`, `'ü'`), or characters from other scripts (Cyrillic, Greek, etc.) will cause it to return `false`.
- **Performance**: Uses `QLatin1Char` for fast comparison of single‑byte characters, avoiding more expensive Unicode checks.
- **Short‑circuit logic**: Runs in _O(n)_ time complexity (where _n_ = `s.length()`) and returns immediately upon detecting the first invalid character.
- **Extensibility**:
  - If you need to allow lowercase letters, consider normalizing the string (e.g., `s.toUpper()`) before calling this function.
  - For full Unicode‑aware letter checks, use `QChar::isLetter()` or a dedicated Unicode library.

# FiveAlphaId

# Class `FiveAlphaId`

## Constructor: `FiveAlphaId(const QString &id)`

```cpp
FiveAlphaId::FiveAlphaId(const QString &id);
```

---

## Overview

The `FiveAlphaId` constructor initializes an object that represents a fixed‑length, 5‑character identifier composed **exclusively** of Latin letters. It enforces two rules on the input string:

1. **Length must be exactly 5 characters**  
2. **All characters must be letters** (`A`–`Z` or `a`–`z`)

If the input fails either check, the constructor returns immediately and the object remains in its default (invalid) state. Valid input is converted to uppercase and stored internally.

---

## Parameters

| Name | Type             | Description                                               |
|:----:|:----------------:|:----------------------------------------------------------|
| `id` | `const QString&` | Input string to be interpreted as a 5‑letter identifier.  |

---

## Returns

This is a constructor, so it does **not** return a value in the usual sense. Instead:

- On **success** (valid input), the internal value is set to the uppercase form of `id`.
- On **failure** (invalid length or non‑letter characters), the constructor exits early, leaving the object in its default/invalid state.

---

## Exceptions / Errors

- This constructor does **not** throw exceptions.
- Invalid inputs (wrong length or containing non‑letters) are simply ignored; the object remains unset or invalid.

---

## Examples

### Example 1: Creating with a valid 5‑letter string

```cpp
#include <QDebug>

// ...

FiveAlphaId id("aBcDe");
if (id.isValid()) {
    // The stored identifier is automatically converted to uppercase
    qDebug() << "Normalized ID:" << id.toString(); 
    // Output: "Normalized ID: ABCDE"
}
```

### Example 2: Handling invalid input

```cpp
// Too short
FiveAlphaId idShort("AB12");
Q_ASSERT(!idShort.isValid());

// Wrong characters (digits, punctuation)
FiveAlphaId idMixed("HELLO!");
Q_ASSERT(!idMixed.isValid());

// Note: idShort and idMixed remain in an invalid/default state
```

---

## Notes & Considerations

- **ASCII‑only letters**:  
  Internally, the constructor uses `Util::containsOnlyLetters()`, which checks strictly for characters in `'A'…'Z'` or `'a'…'z'`. Accented letters (e.g., `É`), Unicode letters (e.g., Cyrillic, Greek), digits, whitespace, or punctuation are all rejected.
- **Case normalization**:  
  Once validated, the input is converted to uppercase via `id.toUpper()` before storage.
- **Early exit on failure**:  
  The check `if (id.size() != 5 || !containsOnlyLetters(id)) return;` guarantees a fast, single‑pass validation with _O(n)_ complexity and immediate exit on the first violation.
- **Invalid/default state**:  
  After a failed construction, the object remains in its default‑constructed state. Use `isValid()` (or equivalent) to guard against uninitialized IDs.
- **Extending behavior**:  
  If you require locale‑aware or full‑Unicode letter checks, consider alternatives such as `QChar::isLetter()` or `QRegularExpression` rather than `Util::containsOnlyLetters()`.

---

*End of `FiveAlphaId` constructor documentation.*

# isValidVRCodeLetter

# `isValidVRCodeLetter`

## Overview
The `isValidVRCodeLetter` function determines whether a given `QChar` represents a valid Value Representation (VR) code letter. It checks that the character resides in the basic Latin/extended-ASCII block (row 0) and is either an uppercase English letter (`'A'`–`'Z'`) or one of two additional valid symbols (`'Ä'` or `'Ö'`).

> **Use Case:** Validating the first or second character of a DICOM VR code, ensuring it conforms to the allowed character set.

---

## Syntax
```cpp
[[nodiscard]] static bool isValidVRCodeLetter(QChar c);
```

---

## Parameters

| Parameter | Type   | Description                                                                 |
|:---------:|:-------|:----------------------------------------------------------------------------|
| `c`       | `QChar`| The character to validate as a VR code letter. Must be within Unicode row 0. |

---

## Returns
- `true` if:
  - `c.row() == 0` **and**
  - `c.cell()` is in the range `'A'` (0x41) through `'Z'` (0x5A), **or** equals `0xC4` (`'Ä'`) or `0xD6` (`'Ö'`).
- `false` otherwise.

---

## Exceptions / Errors
This function is a simple predicate and does **not** throw any exceptions.

---

## Examples

### Example 1: Basic ASCII letters
```cpp
#include <QChar>
#include <QDebug>

// Should print 'A' → true, 'Z' → true, 'M' → true
for (auto ch : { QChar('A'), QChar('Z'), QChar('M') }) {
    qDebug() << ch << "→" << isValidVRCodeLetter(ch);
}
```

**Output:**
```
'A' → true
'Z' → true
'M' → true
```

---

### Example 2: Extended letters and invalid cases
```cpp
#include <QChar>
#include <QDebug>

// Valid extended characters
qDebug() << "Ä" << "→" << isValidVRCodeLetter(QChar(0xC4));  // true
qDebug() << "Ö" << "→" << isValidVRCodeLetter(QChar(0xD6));  // true

// Lowercase and out‑of‑range
qDebug() << "a" << "→" << isValidVRCodeLetter(QChar('a'));   // false
qDebug() << "ß" << "→" << isValidVRCodeLetter(QChar(0xDF));  // false
```

**Output:**
```
'Ä' → true
'Ö' → true
'a' → false
'ß' → false
```

---

## Notes
- **`QChar::row()`**  
  Returns the high-order byte of the 16‑bit Unicode code point. Checking `row() == 0` ensures the character is in the Basic Latin or extended‐ASCII range (`U+0000`–`U+00FF`).
- **`QChar::cell()`**  
  Returns the low-order byte of the 16‑bit Unicode code point. Used here to compare against ASCII values and specific extended codes.
- The function is marked `[[nodiscard]]` to encourage callers to handle the boolean result and avoid silent misuse.
- This predicate is commonly used when parsing or constructing DICOM VR (Value Representation) codes, which require strictly defined letter sets.

# VRStationCode

# `VRStationCode::VRStationCode`

---

## Overview

The `VRStationCode` constructor initializes a station‐code object from a Qt `QString`. It enforces that the input string:

1. Has a length between **2** and **4** characters.
2. Contains only valid VR station‐code letters (as determined by `isValidVRCodeLetter`).

If the input string passes these checks, the constructor packs it into a fixed 4‑byte buffer (padding with `'\0'` if necessary), converts that buffer into the internal numeric representation via `fromChars()`, and stores it with `setValue()`. If validation fails, the constructor returns early, leaving the object in its default (invalid) state.

---

## Syntax

```cpp
explicit VRStationCode(const QString &id);
```

---

## Parameters

| Name | Type            | Description                                                                                  |
|:----:|:---------------:|:---------------------------------------------------------------------------------------------|
| id   | `const QString &` | The station‐code string to validate and store. Must be **2–4** characters long and consist solely of valid VR code letters. |

---

## Behavior & Return Value

- **Constructor** &rarr; no direct return value.
- **On success**:  
  - Packs `id` into a 4‑byte, null‐padded buffer.  
  - Calls `fromChars(buffer)` to compute the underlying code.  
  - Calls `setValue(...)` to store that code internally.
- **On failure** (length or character validation fails):  
  - Returns immediately.  
  - Leaves the object in its default/invalid state.

---

## Exceptions / Errors

- This constructor **does not throw** exceptions.
- Invalid inputs simply result in an unchanged (default) object.
- Relies on `isValidVRCodeLetter(char)`; any undefined behavior in that predicate may propagate here.

---

## Examples

```cpp
#include "vrstationcode.h"
#include <QDebug>

// Example 1: Valid 2-character code
VRStationCode code1("AB");
// Internally: ['A', 'B', '\0', '\0']

// Example 2: Valid 4-character code
VRStationCode code2("XGST");
// Internally: ['X', 'G', 'S', 'T']

// Example 3: Invalid codes (no exception thrown)
VRStationCode tooShort("A");       // length < 2 → default/invalid
VRStationCode tooLong("ABCDE");    // length > 4 → default/invalid
VRStationCode badChars("A1#");     // '1' and '#' fail isValidVRCodeLetter → default/invalid

// Example 4: Checking validity and retrieving the numeric value
if (code2.isValid()) {
    quint32 val = code2.value();
    qDebug() << "Station code value is" << val;
} else {
    qDebug() << "Failed to initialize VRStationCode from input.";
}
```

---

## Notes

- **Encoding**: Uses `QString::toLatin1()` to obtain 8‑bit ASCII‐compatible bytes. Non‑Latin1 characters become `?`.
- **Fixed Buffer**: A 4‑byte `char buffer[4]` is chosen because VR station codes are defined to be at most four letters.
- **Padding**: The buffer is zero‐initialized (`'\0'`), ensuring that codes shorter than 4 characters map deterministically.
- **Validation Predicate**:  
  ```cpp
  bool isValidVRCodeLetter(char c);
  ```  
  Should typically allow only uppercase A–Z (or whichever subset the VR spec requires).
- **Dependencies**:  
  ```cpp
  #include <algorithm>  // std::all_of
  #include <cstring>    // std::memset, std::memcpy
  ```
- **Related Functions**:  
  - `quint32 fromChars(const char buffer[4])` &rarr; Converts 4 bytes into a numeric code.  
  - `void setValue(quint32 code)` &rarr; Stores the numeric code in the object.  

---

*End of documentation.*

# toString

### `VRStationCode::toString() const`

#### Overview
Constructs a human-readable station identifier by decoding the internal numeric value of a `VRStationCode`. The encoding treats the value as a sequence of four 6-bit segments (24 bits total). Each segment maps to a character in the resulting string: letters `A`–`Z`, plus special cases for `Ä` and `Ö`. A segment value of zero terminates the decoding early, producing a shorter string. If the stored value is zero, an empty string is returned.

#### Parameters
- _None._ (The method works on the internal state of the `VRStationCode` instance.)

#### Returns
- `QString` — The decoded station code string. Returns an empty string if the stored value is zero or if the first segment is zero.

#### Exceptions/Errors
- **None.** This method does not throw; all operations are safe for any stored value within the 24-bit encoding.

#### Examples
```cpp
VRStationCode code;
code.setValue(0x00016); // hypothetical setter
QString station = code.toString(); // station might be "A" if the encoding yields 1 for the highest segment
```

```cpp
VRStationCode code;
code.setValue((('V' - '@') << 18) | (('R' - '@') << 12) | (('Ä' == QChar(0xC4) ? 27 : 0) << 6) | 0);
// This encodes the characters "VRÄ" into the internal value.
QString station = code.toString(); // station == "VRÄ"
```

#### Notes
- Each loop iteration shifts the stored value by 6 bits (`i*6`) to isolate each 6-bit segment, from the most significant to the least.
- The expression `(id >> (i*6)) % 32` extracts each segment value within the range [0, 31].
- Special segment values:
  - `0` — terminates decoding early and returns the string built so far.
  - `27` — maps to `Ä` (Unicode `0xC4`).
  - `28` — maps to `Ö` (Unicode `0xD6`).
  - Any other value maps to `'@' + value`, producing characters `'A'` through `'Z'`.
- The method uses `QLatin1Char` and `QChar` to efficiently build the resulting `QString`.
- Since the function takes no parameters and reads the internal value via `value()`, ensure the `VRStationCode` object is initialized before calling `toString()`.

# isValid

```markdown
# `isValid`

```cpp
inline constexpr bool isValid() const;
```

---

## Overview

The `isValid()` member function determines whether the underlying integer value (returned by `value()`) falls within the inclusive range **1,000,000** to **9,999,999**. In many domains, that range corresponds to a valid 7‑digit reference or identifier token.

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type   | Description                                                                                  |
|:-------|:---------------------------------------------------------------------------------------------|
| `bool` | `true` if `value()` is between 1,000,000 and 9,999,999 (inclusive); otherwise, `false`.      |

---

## Exceptions / Errors

`isValid()` is a simple range check defined as `constexpr` and does **not** throw. It performs only two integer comparisons and has no side‑effects or dynamic allocations.

---

## Examples

### Example 1: Basic validity check

```cpp
#include "My7DigitRef.h"  // Hypothetical class exposing value() and isValid()

int main()
{
    // Construct a reference object from a raw token
    My7DigitRef ref(1234567ULL);

    if (ref.isValid()) {
        std::cout << "Reference " << ref.value() << " is valid.\n";
    }
    else {
        std::cerr << "Invalid reference: " << ref.value() << "\n";
    }

    return 0;
}
```

### Example 2: Filtering valid IDs in a PListArray

```cpp
#include "PListReader.h"
#include "PListArray.h"
#include "UserID.h"  // Wrapper around a raw reference that provides isValid()

std::vector<uint64_t> collectValidUserIDs(const std::string& filename,
                                          const std::string& arrayKey)
{
    PListReader reader(filename);
    PListArray    userIDs = reader.root().array(arrayKey);
    std::vector<uint64_t> validList;

    for (uint64_t i = 0, n = userIDs.size(); i < n; ++i) {
        UserID uid(userIDs.value(i));
        if (!uid.isValid()) {
            continue;  // skip invalid tokens
        }
        // Safe to decode the integer now that the token is valid
        validList.push_back(reader.readInteger(uid.value()));
    }

    return validList;
}

int main()
{
    auto ids = collectValidUserIDs("Config.plist", "ActiveUserIDs");
    std::cout << "Found " << ids.size() << " valid user IDs.\n";
    return 0;
}
```

---

## Notes

- **Dependency on `value()`**  
  This method calls the zero‑parameter `value()` member to obtain the raw 64‑bit integer. See your class’s `value()` documentation (for example, [`PListArray::value(uint64_t index)`][PListArray::value]) for how the token is retrieved.

- **Compile‑time evaluation**  
  Being `constexpr`, `isValid()` can be evaluated at compile time when `value()` is also `constexpr`.

- **Performance**  
  Only two integer comparisons—ideal for hot loops or performance‑sensitive paths.

- **Thread safety**  
  As a `const` method without side‑effects, it is thread‑safe provided that `value()` itself is thread‑safe.

---

[ PListArray::value ]: #plistarrayvalue
```


# isValid

# `isValid()`

```cpp
inline constexpr bool isValid() const;
```

---

## Overview

The `isValid()` method provides a quick, zero‑overhead way to check whether the underlying opaque reference token held by this object represents a valid (non‑null) entry in the property‑list. Internally, it simply calls your class’s `value()` method and returns `true` if that raw reference is greater than zero.

Use `isValid()` to guard subsequent calls to your `PListReader::read*()` functions (e.g., `readString`, `readInteger`, `readDictionary`, etc.) and avoid attempting to decode an empty or uninitialized reference.

---

## Parameters

This function takes **no** parameters.

---

## Returns

| Type   | Description                                                                                     |
|:-------|:------------------------------------------------------------------------------------------------|
| `bool` | Returns `true` if the raw reference returned by `value()` is greater than zero (i.e. valid).<br>`false` otherwise (zero or null reference). |

---

## Exceptions / Errors

`isValid()` itself does **not** throw. It is declared `constexpr` and `inline`, and performs a simple comparison.  

> **Note:** if your underlying `value()` call can throw (for example, if it performs an indexed lookup or delegates to `PListReader`), any exceptions from `value()` will propagate through `isValid()`. Typical exceptions from `value()` (see **Dependency Documentation** below) may include:  
> - `std::out_of_range` — when an index or key is invalid.  
> - `std::runtime_error` — if the underlying plist data is corrupted or unreadable.  
> - Any custom exception your `PListReader` implementation might throw.

---

## Examples

### Example 1: Checking a dictionary‐entry reference

```cpp
#include "PListReader.h"
#include "PListObjectRef.h"  // hypothetical class defining value() and isValid()
#include <iostream>

int main()
{
    // Load a plist and get a reference to a dictionary entry.
    PListReader reader("Settings.plist");
    auto themeRef = reader
                      .root()                        // top-level object
                      .dictionary("Appearance")      // get nested dictionary
                      .value("PreferredTheme");      // raw reference

    // Verify the reference before decoding it.
    if (themeRef.isValid()) {
        std::string theme = reader.readString(themeRef);
        std::cout << "Preferred theme: " << theme << "\n";
    }
    else {
        std::cerr << "No valid 'PreferredTheme' entry found.\n";
    }

    return 0;
}
```

### Example 2: Iterating over an array of object references

```cpp
#include "PListReader.h"
#include "PListArray.h"
#include <iostream>

void printRecentFiles(const std::string& filename)
{
    PListReader reader(filename);
    PListArray recentFiles = reader
                                .root()
                                .array("RecentFiles");

    for (uint64_t i = 0, n = recentFiles.size(); i < n; ++i)
    {
        // Get the raw object reference at position i
        auto fileRef = recentFiles.value(i);

        // Use isValid() to skip any missing or null entries
        if (!fileRef.isValid())
            continue;

        // Decode and print the actual string value
        std::string path = reader.readString(fileRef);
        std::cout << "File[" << i << "] = " << path << "\n";
    }
}

int main()
{
    printRecentFiles("UserPrefs.plist");
    return 0;
}
```

---

## Notes

- **Dependency on `value()`**  
  `isValid()` is a thin wrapper around your class’s `value()` method. Refer to your `value()` documentation for details on exception guarantees and performance characteristics.  
- **Compile‐time use**  
  Because `isValid()` is `constexpr`, it can participate in compile‐time expressions when used in a fully `constexpr` context.  
- **Zero‐overhead check**  
  This is a simple integer comparison; there is no additional dynamic cost beyond the call to `value()`.  
- **Thread safety**  
  `isValid()` is a `const` method. Its thread‐safety hinges entirely on the thread‐safety guarantees (if any) of the underlying `value()` implementation and any shared `PListReader` state.  
- **Guarding reads**  
  Always check `isValid()` before passing the reference to `readInteger()`, `readString()`, `readDictionary()`, etc., to avoid decoding null or invalid tokens.

---

## Dependency Documentation

For details on how the raw object‐reference is obtained, see **PListArray::value** (or your class’s equivalent):

```cpp
uint64_t PListArray::value(uint64_t index) const;
```

Retrieves the 64‑bit token at position `index` (returns `0` if no reader is bound or the token itself is zero). Exceptional cases (e.g., out‑of‑range or data corruption) are documented in the `PListReader::readObjectRef` documentation.

# isValid

```markdown
# isValid

```cpp
[[nodiscard]] inline constexpr bool isValid() const
```

---

## Overview

Checks whether the underlying raw object‐reference token is valid (i.e. non‑zero). Internally, this method calls the class’s `value()` accessor and returns `true` if that 64‑bit token is greater than zero, indicating a bound/initialized reference; otherwise it returns `false`.

---

## Parameters

This method does not accept any parameters.

---

## Returns

| Type    | Description                                                                                              |
|:--------|:---------------------------------------------------------------------------------------------------------|
| `bool`  | `true` if the raw reference token returned by `value()` is greater than zero (valid reference);          |
|         | `false` if the token is zero (null or uninitialized reference).                                          |

---

## Exceptions / Errors

- **No exceptions thrown directly by `isValid()`**  
  This function only performs a comparison on the result of `value()`.  
- **Delegated errors**  
  Any exceptions thrown by `value()` will propagate. For example, if `value()` is implemented by  
  `PListArray::value(index)` (see dependency documentation), the following may occur:  
  - `std::out_of_range` — if an invalid index is accessed.  
  - `std::runtime_error` — if the underlying plist data is corrupted or unreadable.  
  - Any custom exception defined by your `PListReader` implementation.

---

## Examples

### Example 1: Guarding a dictionary lookup

```cpp
// Suppose 'plistArray' is a PListArray and 'reader' is a bound PListReader.
auto ref = plistArray.value(2);    // raw object reference (uint64_t)
if (ref.isValid()) {
    auto dict = reader.readDictionary(ref);
    // Safe to use 'dict'…
} else {
    std::cerr << "Invalid reference at index 2 – skipping lookup.\n";
}
```

### Example 2: Skipping null entries in a loop

```cpp
// Iterate over all elements in the array and only process valid string entries.
for (uint64_t i = 0, n = plistArray.size(); i < n; ++i) {
    auto ref = plistArray.value(i);    // raw object reference
    if (!ref.isValid())
        continue;                      // skip holes or explicit nulls

    std::string s = reader.readString(ref);
    std::cout << "Element[" << i << "] = " << s << "\n";
}
```

---

## Notes

- **Constexpr & Inline**  
  - Marked `constexpr` and `inline` to enable compile‑time evaluation (where possible) and to eliminate call overhead.
- **nodiscard**  
  - Annotated `[[nodiscard]]` to encourage clients not to ignore the validity check, preventing inadvertent use of null/invalid references.
- **Zero means ‘null’**  
  - A raw reference token of zero typically denotes either an uninitialized reference or an explicit null object in the plist format.
- **Dependency**  
  - Relies on the behavior of `value()`. See **PListArray::value** in the dependency documentation for details on how the 64‑bit token is retrieved.
- **Performance**  
  - The `value() > 0` check is very cheap. You can safely call `isValid()` in tight loops without significant overhead.
- **Thread safety**  
  - `isValid()` itself is `const` and does not modify state. Thread‑safety depends on the thread‑safety guarantees of the underlying `value()` implementation and any shared `PListReader`.

---
```

# omChars(c

# `fromChars`

```cpp
[[nodiscard]] static inline constexpr uint32_t fromChars(const char s[4])
```

---

## Overview

`fromChars` is a `constexpr` utility function that decodes a sequence of four encoded characters into a single 24‑bit (up to 32‑bit) integer. Internally, each character in the input array `s` is mapped to a 6‑bit value via a helper function `charVal`, then those values are bit‑shifted and combined to reconstruct the original integer. This pattern is commonly used in Base64 (or similar) decoding routines, where four input characters represent three bytes of binary data.

Because the function is `static inline constexpr` and marked `[[nodiscard]]`, all calls can be evaluated at compile time (when possible) and the compiler will issue a warning if the returned value is ignored.

---

## Parameters

| Name | Type          | Description                                                                 |
|:----:|:--------------|:----------------------------------------------------------------------------|
| `s`  | `const char[4]` | A fixed-size array of exactly four encoded characters. Each character must be valid for the decoding map used by `charVal`. |

---

## Returns

| Type           | Description                                                                                   |
|:--------------:|:----------------------------------------------------------------------------------------------|
| `uint32_t`     | The decoded 24‑bit integer, packed into a 32‑bit unsigned value. Combines four 6‑bit chunks. |

---

## Exceptions / Errors

- **Preconditions**:  
  - The caller must ensure that each character in `s` is valid for `charVal`. Passing an invalid character may lead to undefined behavior, depending on how `charVal` is implemented.
- **No runtime exceptions**:  
  - As a `constexpr` and `noexcept`‑style function, `fromChars` does not throw C++ exceptions.

---

## Usage Examples

### Example 1: Base64-style decoding of four characters

```cpp
#include <cstdint>
#include <iostream>

// Hypothetical helper that maps 'A'-'Z','a'-'z','0'-'9','+','/' to 0–63.
constexpr uint8_t charVal(char c) {
    if      (c >= 'A' && c <= 'Z') return c - 'A';
    else if (c >= 'a' && c <= 'z') return c - 'a' + 26;
    else if (c >= '0' && c <= '9') return c - '0' + 52;
    else if (c == '+')              return 62;
    else if (c == '/')              return 63;
    // Invalid character → trigger compile-time error if used in constexpr context
    else                             return 0;
}

[[nodiscard]] static inline constexpr uint32_t fromChars(const char s[4]) {
    return (charVal(s[0]) << 18)
         | (charVal(s[1]) << 12)
         | (charVal(s[2]) << 6)
         |  charVal(s[3]);
}

int main() {
    constexpr char input[4] = { 'T', 'W', 'F', 'u' };  // "TWFu" -> "Man"
    constexpr uint32_t decoded = fromChars(input);

    // decoded == 0x4D616E  ("M" = 0x4D, "a" = 0x61, "n" = 0x6E)
    std::cout << std::hex << decoded << std::endl;  // prints: 4d616e
    return 0;
}
```

### Example 2: Compile-time constant evaluation

```cpp
#include <cstdint>

// Assume charVal and fromChars are defined as above.

constexpr uint32_t magicNumber() {
    // Four encoded chars form a compile-time constant
    constexpr char code[4] = { 'Q', 'k', 'F', 'Z' };  // example Base64 block
    return fromChars(code);
}

// Use magicNumber() in a static_assert
static_assert(magicNumber() == 0x424B4156, "Decoded value mismatch"); // 'BKAV' in ASCII

int main() {
    // Nothing to run at runtime; everything validated at compile time.
    return 0;
}
```

---

## Notes

- **Bit shifts and packing**  
  Each call to `charVal(s[i])` yields a 6‑bit value (0–63). Shifting by 18, 12, and 6 bits places these values in the upper, middle, and lower bytes before folding them together with bitwise OR (or addition).
  
- **Performance**  
  The function is declared `inline` and `constexpr`, enabling the compiler to optimize it out entirely for constant inputs. For dynamic inputs, it remains a very low‑overhead, branchless operation.
  
- **Safety**  
  - Always ensure `charVal` gracefully handles or rejects invalid characters.  
  - Because the input is a fixed-size array of length 4, there is no risk of buffer overrun in `fromChars` itself.

- **Portability**  
  This routine depends only on standard C++ integer arithmetic and bit manipulation, making it portable across platforms and compilers that support C++17 (or later) `constexpr` features.

---

*End of documentation.*

# isValid

```markdown
# `isValid()`

```cpp
inline constexpr bool isValid() const;
```

---

## Overview

`isValid()` checks whether the raw object‐reference token returned by this object’s `value()` method lies within the valid numeric range for plist object references—specifically from **1 000 000** through **9 999 999** (inclusive). Use this guard before attempting to dereference or decode the token with any of the `PListReader::read*()` methods to ensure you’re not operating on an uninitialized or out‑of‑range reference.

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type    | Description                                                                                       |
|:--------|:--------------------------------------------------------------------------------------------------|
| `bool`  | `true` if `value()` is between `1_000_000` and `9_999_999` (inclusive); otherwise `false`.        |

---

## Exceptions / Errors

`isValid()` is a `constexpr` method that performs a simple integer comparison. It does **not** throw any exceptions under any circumstances.

---

## Examples

### Example 1: Runtime validation before dereferencing

```cpp
#include "PListReader.h"
#include "PListObjectRef.h"

void processMetadata(const std::string& plistPath)
{
    PListReader reader(plistPath);

    // Suppose getMetadataRef() returns a wrapper that exposes
    // value()  → uint64_t  and  isValid() → bool
    PListObjectRef metaRef = reader.getMetadataRef();

    if (!metaRef.isValid()) {
        throw std::runtime_error("Invalid metadata reference in plist");
    }

    // Safe to call readDictionary() now that we've verified the token
    PListDict metadata = reader.readDictionary(metaRef.value());
    // … process the metadata dictionary …
}
```

### Example 2: Compile‑time check in a constant expression

```cpp
#include "PListObjectRef.h"

// A default, hard‑coded reference we expect to be valid
constexpr PListObjectRef defaultRef{ 1234567ull };

// static_assert will fire at compile time if the reference is out of range
static_assert(defaultRef.isValid(), "DefaultRef must be within the valid plist‑reference range");
```

---

## Notes

- **Valid Range**  
  The implementation considers any 6‑digit decimal token (1 000 000…9 999 999 inclusive) to be a “valid” plist object reference. Values outside this range are treated as invalid or sentinel values.

- **Performance**  
  This check compiles down to two integer comparisons and can be used in `constexpr` contexts at compile time or at runtime with essentially zero overhead.

- **Thread Safety**  
  `isValid()` is a `const` and stateless operation. Thread safety depends solely on how the surrounding object (which holds the token) is shared or synchronized across threads.

- **Integration**  
  Always call `isValid()` **before** passing the token from `value()` to any of the following (and similar) methods:
  ```cpp
  reader.readInteger(refToken);
  reader.readString( refToken);
  reader.readDictionary(refToken);
  // …etc.
  ```

---

## See Also

- **`PListArray::value(uint64_t index) const`**  
  Retrieves the raw 64‑bit token at a given array index.
- **`PListReader::read*()` methods**  
  Decode a validated token into a concrete C++ object (e.g. `readInteger()`, `readString()`, `readDictionary()`, etc.).
```

# isValid

# `isValid`

```cpp
inline constexpr bool isValid() const;
```

---

## Overview

Checks whether this wrapper holds a valid (non‑zero) plist object reference. Internally, `isValid()` simply calls the underlying parameter‑less `value()` accessor and returns `true` if that 64‑bit token is greater than zero. A zero value indicates either no bound reader or an explicitly empty/invalid reference.

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type   | Description                                                                                      |
|:-------|:-------------------------------------------------------------------------------------------------|
| `bool` | `true` if the underlying raw object reference (as returned by `value()`) is non‑zero; `false` otherwise. |

---

## Exceptions / Errors

- **No exceptions thrown by `isValid()` itself**  
  Since `isValid()` only compares the result of `value()` to zero, it does not throw.  
- **Delegated errors**  
  If your `value()` implementation can throw (for example, if it checks for a bound reader and throws when one is missing), those exceptions will propagate through `isValid()`. In typical designs, though, `value()` simply returns `0` on failure and does not throw.

---

## Examples

### Example 1: Verify a top‑level dictionary exists

```cpp
#include "PListReader.h"
#include "PListDictionary.h"

int main()
{
    PListReader reader("Settings.plist");
    auto rootDict = reader.root().dict("MainSettings");

    if (rootDict.isValid()) {
        // Safe to query keys from rootDict…
        std::string mode = reader.readString(rootDict.value("Mode"));
        std::cout << "Mode = " << mode << "\n";
    }
    else {
        std::cerr << "MainSettings dictionary is missing or invalid.\n";
    }

    return 0;
}
```

### Example 2: Skip invalid array elements

```cpp
#include "PListReader.h"
#include "PListArray.h"
#include "PListValue.h"

void printRecentFiles(const std::string& filename)
{
    PListReader reader(filename);
    auto recentFiles = reader.root().array("RecentFiles");

    for (uint64_t i = 0, n = recentFiles.size(); i < n; ++i)
    {
        // Fetch the raw reference at index i
        PListValue element(reader, recentFiles.value(i));

        if (!element.isValid()) {
            // Skip over any buggy or missing entries
            continue;
        }

        std::cout << "File[" << i << "] = "
                  << reader.readString(element.value())
                  << "\n";
    }
}

int main()
{
    printRecentFiles("Preferences.plist");
    return 0;
}
```

---

## Notes

- **Opaque references**  
  The 64‑bit token returned by `value()` is not the actual data; it is a handle. You must use the appropriate `PListReader::read*()` method (e.g., `readString()`, `readInteger()`, `readDictionary()`, etc.) to materialize a usable C++ object.
- **Zero ⇒ invalid**  
  A return of `false` from `isValid()` indicates that either no `PListReader` was bound or that the reference itself was zero.
- **`constexpr` & inline**  
  This method is declared `constexpr` and `inline` for zero‑overhead checks at compile time (when possible) and at runtime.
- **Thread safety**  
  The call is `const` and itself thread‑safe. However, overall thread safety depends on your `PListReader` implementation; concurrent reader access may require external synchronization.
- **Related**  
  See also the parameter‑less `value()` accessor for how the raw reference token is retrieved, and `PListArray::value(uint64_t index)` / `PListDictionary::value(const std::string&)` for indexed lookups.

# isValid

# `isValid`

```cpp
[[nodiscard]] inline constexpr bool isValid() const
{
    return value() > 0;
}
```

---

## Overview

`isValid()` reports whether the underlying raw object‐reference (an opaque 64‑bit token) held by this object is valid (i.e. non‐zero). Internally, it simply invokes the corresponding `value()` accessor and checks if the returned reference is greater than zero.

> **Note:** For details on how `value()` retrieves the raw reference, see the [`PListArray::value`](#plistarrayvalue) documentation above.

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type   | Description                                                                          |
|:-------|:-------------------------------------------------------------------------------------|
| `bool` | `true` if the raw object‐reference is greater than zero (valid); `false` otherwise.  |

---

## Exceptions / Errors

`isValid()` itself does **not** throw any exceptions.  
However, if the underlying `value()` accessor throws (for example, due to an out‐of‐range index or corrupted data read in `PListReader`), those exceptions will propagate through `isValid()`.

Typical propagated exceptions include (but are not limited to):

- `std::out_of_range`  
- `std::runtime_error`  
- Any custom exception type thrown by your `PListReader` implementation.

---

## Examples

### Example 1: Checking a dictionary entry before decoding

```cpp
#include "PListReader.h"
#include "PListDictionary.h"

int main()
{
    // Load and parse a plist file.
    PListReader reader("Config.plist");

    // Obtain the “Settings” dictionary.
    auto settings = reader.root().dict("Settings");

    // Fetch an entry wrapper for the key "ThemeColor".
    auto themeEntry = settings.entry("ThemeColor");

    // Only proceed if the raw reference is valid.
    if (themeEntry.isValid())
    {
        uint64_t rawRef = themeEntry.value();
        std::string color = reader.readString(rawRef);
        std::cout << "Theme color: " << color << std::endl;
    }
    else
    {
        std::cout << "No valid 'ThemeColor' entry found in Settings." << std::endl;
    }

    return 0;
}
```

### Example 2: Skipping invalid array elements

```cpp
#include "PListReader.h"
#include "PListArray.h"

void printRecentFiles(const std::string& filename)
{
    PListReader reader(filename);
    PListArray recent = reader.root().array("RecentFiles");

    for (uint64_t i = 0, n = recent.size(); i < n; ++i)
    {
        // Assume element(i) returns a small wrapper with .value() and .isValid()
        auto elem = recent.element(i);

        if (!elem.isValid())
        {
            std::cerr << "Invalid reference at index " << i << "; skipping.\n";
            continue;
        }

        // Safe to call readString once we know the reference is valid.
        std::string filePath = reader.readString(elem.value());
        std::cout << "RecentFiles[" << i << "] = " << filePath << "\n";
    }
}

int main()
{
    printRecentFiles("Preferences.plist");
    return 0;
}
```

---

## Notes

- **`[[nodiscard]]`**  
  Encourages callers to handle the boolean result. Ignoring the return value may lead to unchecked invalid references.
- **`constexpr` / `inline`**  
  Enables compile‐time evaluation (where applicable) and minimal call overhead.
- **Performance**  
  A single integer comparison (`value() > 0`); negligible cost in tight loops.
- **Thread safety**  
  `isValid()` is `const`, but actual safety depends on your `PListReader` and underlying data. Synchronize externally if sharing a reader across threads.

---

<a name="plistarrayvalue"></a>
## Dependency: `PListArray::value`

```cpp
uint64_t PListArray::value(uint64_t index) const;
```

**Overview**  
Retrieves the raw object‐reference (an opaque 64‑bit token) stored at the specified position in this `PListArray`. Delegates to the associated `PListReader`. If no reader is bound (`m_reader == nullptr`), returns `0`.

**Parameters**

| Name     | Type      | Description                                   |
|:---------|:----------|:----------------------------------------------|
| `index`  | `uint64_t`| Zero-based index into the array.              |

**Returns**

| Type       | Description                                                                    |
|:-----------|:-------------------------------------------------------------------------------|
| `uint64_t` | The opaque reference token at `index`; returns `0` if no reader is bound or if the reference itself is zero. |

**Exceptions / Errors**

- No exceptions thrown by this wrapper if `m_reader == nullptr`.
- Propagates exceptions from `PListReader::readObjectRef`, e.g.:
  - `std::out_of_range`
  - `std::runtime_error`
  - Custom exceptions from your `PListReader`.

**Examples** and **Notes** for `PListArray::value` are detailed in the above dependency documentation. 

---

*Document generated by an expert software engineer.*

# omChars(c

# `fromChars`

```cpp
[[nodiscard]] static inline constexpr uint32_t fromChars(const char s[4])
{
    return (charVal(s[0]) << 18)
         + (charVal(s[1]) << 12)
         + (charVal(s[2]) <<  6)
         +  charVal(s[3]);
}
```

---

## Overview

The `fromChars` function decodes a block of four 6-bit–encoded characters (commonly used in Base‑64 encoding schemes) into a single 24-bit unsigned integer. Each character in the input array `s` is first mapped to a 6‑bit value via the helper function `charVal`, then bit‑shifted and combined into a contiguous 24‑bit result. Because it is marked `constexpr`, the translation can happen at compile time when provided with constant input.

---

## Parameters

| Name | Type           | Description                                                                                  |
|:----:|:--------------:|:--------------------------------------------------------------------------------------------|
| `s`  | `const char[4]`| A fixed-size array of four characters. Each character must be valid for conversion by `charVal()`. |

---

## Returns

| Type         | Description                                                                                  |
|:------------:|:--------------------------------------------------------------------------------------------|
| `uint32_t`   | A 24-bit unsigned integer composed of the concatenated 6‑bit values from each of the four characters. |

---

## Exceptions / Errors

- **No C++ exceptions are thrown** by `fromChars` itself.
- **Undefined Behavior** may occur if any character in `s` is outside the valid domain expected by `charVal()`. It is the caller’s responsibility to ensure that each input character can be safely converted to a 6-bit value.

---

## Usage Examples

Below are two practical examples demonstrating how to use `fromChars` in conjunction with a hypothetical `charVal` implementation.

### Example 1: Decoding a Base‑64 Block

```cpp
#include <cstdint>
#include <iostream>

// Hypothetical helper that maps Base‑64 characters to values 0..63
constexpr uint8_t charVal(char c) {
    if (c >= 'A' && c <= 'Z') return c - 'A';           // 'A'..'Z' → 0..25
    if (c >= 'a' && c <= 'z') return c - 'a' + 26;      // 'a'..'z' → 26..51
    if (c >= '0' && c <= '9') return c - '0' + 52;      // '0'..'9' → 52..61
    if (c == '+')            return 62;
    if (c == '/')            return 63;
    return 0;  // or throw/handle error
}

[[nodiscard]] static inline constexpr uint32_t fromChars(const char s[4]) {
    return (charVal(s[0]) << 18)
         + (charVal(s[1]) << 12)
         + (charVal(s[2]) <<  6)
         +  charVal(s[3]);
}

int main() {
    constexpr char block[4] = { 'T', 'W', 'F', 'u' };  // "TWFu" is "Man" in Base‑64
    constexpr uint32_t decoded = fromChars(block);

    std::cout << "Decoded value: 0x" 
              << std::hex << decoded << std::endl;
    // Output: Decoded value: 0x4d616e
}
```

### Example 2: Compile-Time Constant Evaluation

```cpp
static_assert(fromChars("QUJD") == 0x414243,
              "QUJD should decode to 'ABC' (0x41 0x42 0x43)");
```

---

## Notes

- **Bit Layout**  
  The result packs four 6-bit chunks into 24 bits as follows (bit 23 is the MSB, bit 0 is the LSB):

  ```
  [ s[0] bits ][ s[1] bits ][ s[2] bits ][ s[3] bits ]
     bits 23–18    bits 17–12    bits 11–6     bits 5–0
  ```

- **`constexpr` / `[[nodiscard]]`**  
  - `constexpr` allows evaluation at compile time if all inputs are constant.  
  - `[[nodiscard]]` warns if the return value is ignored, since dropping the decoded result is likely a bug.

- **Performance**  
  This implementation is a single inlined bitwise operation sequence—O(1) time with no dynamic memory or branches (aside from any checks inside `charVal`).

- **Safety**  
  Make sure to validate or sanitize input characters before calling `fromChars`, or extend `charVal` to handle invalid cases (e.g., via exceptions or sentinel values). Without such safeguards, passing invalid characters leads to undefined behavior.