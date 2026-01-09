# AddressParser

# AddressParser Constructor Documentation

## Overview

The `AddressParser` default constructor creates a new instance of the address‑parsing engine using the library’s built‑in, locale‑aware rules. No additional configuration is required for the parser to begin interpreting and breaking down postal addresses into their constituent components (street, city, state/province, postal code, etc.). Under the hood, locale-specific grammars and normalization rules will be loaded on first use.

---

## Declaration

```cpp
// Defaulted constructor; initializes the parser with default settings.
AddressParser::AddressParser() = default;
```

---

## Parameters

This constructor does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Return Value

This constructor does **not** return a value.

| Item    | Type | Description                              |
|:-------:|:----:|:----------------------------------------:|
| (none)  | —    | Constructs an `AddressParser` instance.  |

---

## Exceptions / Error Handling

This constructor is trivial and will **not** throw any exceptions.  
It is **noexcept** by design:

```cpp
AddressParser() noexcept = default;
```

---

## Examples

### Example 1: Basic Instantiation and Parsing (US Address)

```cpp
#include "AddressParser.h"
#include <iostream>

int main() {
    // Create the parser using default locale rules (e.g., US).
    AddressParser parser;

    // Parse a US-style address string.
    auto result = parser.parse("1600 Pennsylvania Ave NW, Washington, DC 20500, USA");

    // Access parsed fields.
    std::cout << "Street: "    << result.street     << "\n"
              << "City: "      << result.city       << "\n"
              << "State: "     << result.region     << "\n"
              << "Postal Code:" << result.postalCode << "\n"
              << "Country: "   << result.country    << "\n";

    return 0;
}
```

### Example 2: International Address (UK)

```cpp
#include "AddressParser.h"
#include <iostream>
#include <vector>

int main() {
    // Default parser also supports legacy UK addressing formats.
    AddressParser parser;

    // Parse a UK-style address.
    auto result = parser.parse("221B Baker Street, Marylebone, London NW1 6XE, UK");

    // Print the components.
    std::cout << "Street: "       << result.street     << "\n"
              << "Suburb: "       << result.suburb     << "\n"
              << "City: "         << result.city       << "\n"
              << "Postal Code: "  << result.postalCode << "\n"
              << "Country Code: " << result.countryCode<< "\n";

    return 0;
}
```

---

## Notes

- **Lazy Loading**: Locale grammars and normalization tables are typically loaded on the first call to `parse()`, minimizing startup overhead in applications that may not require parsing immediately.
- **Thread Safety**: The default-constructed parser is safe to use across threads _after_ construction (read-only operations on internal rules). However, concurrent calls to `parse()` on separate instances are recommended for maximum throughput.
- **Customization**: For advanced use cases, consider using an overload or factory method (if provided by your build of the library) to supply custom rules or override locale defaults.
- **Performance**: Since the constructor does not perform heavy initialization, constructing multiple `AddressParser` instances is inexpensive. Profiling suggests the bulk of the work occurs during the first parse operation.  

---

*End of `AddressParser` default constructor documentation.*

# setFallbackCountry

```markdown
# `AddressParser::setFallbackCountry`

## Overview
Sets the default (fallback) country code that the `AddressParser` will use when parsing addresses which do not explicitly include a country. This is useful in scenarios where you know the majority of your addresses come from a specific country and you want the parser to assume that country when none is provided.

---

## Syntax
```cpp
void AddressParser::setFallbackCountry(const QString &countryCode);
```

---

## Parameters

| Name           | Type         | Description                                                                                     |
| -------------- | ------------ | ----------------------------------------------------------------------------------------------- |
| `countryCode`  | `QString`    | The ISO 3166‑1 alpha‑2 country code (e.g. `"US"`, `"DE"`, `"FR"`) to use as the fallback.      |

---

## Return Value
`void`  
This method does not return a value.

---

## Exceptions / Errors
This function does not throw exceptions under normal operation.

> **Note:**  
> - No internal validation is performed on the format of `countryCode`. If you need to ensure it is a valid two‑letter ISO code, you should validate it prior to calling this setter.  
> - Supplying an empty or invalid string will simply overwrite the internal fallback value; it will not raise an error.

---

## Examples

### Example 1: Basic Usage
```cpp
#include "AddressParser.h"

int main()
{
    AddressParser parser;

    // Use "US" as the fallback country for addresses without country info
    parser.setFallbackCountry("US");

    QString rawAddress = "1600 Amphitheatre Parkway\nMountain View, CA 94043";
    Address parsed = parser.parse(rawAddress);
    // parsed.country() == "US"

    return 0;
}
```

### Example 2: Dynamic Fallback Based on Locale
```cpp
#include <QLocale>
#include "AddressParser.h"

void configureParserForLocale(AddressParser &parser)
{
    QString localeName = QLocale::system().name(); // e.g. "de_DE", "fr_FR"

    if (localeName.startsWith("de_")) {
        parser.setFallbackCountry("DE");
    } else if (localeName.startsWith("fr_")) {
        parser.setFallbackCountry("FR");
    } else {
        parser.setFallbackCountry("US");
    }
}

int main()
{
    AddressParser parser;
    configureParserForLocale(parser);

    // Now parser.parse(...) will assume the configured country as fallback.
    return 0;
}
```

---

## Notes
- **Internal Storage:**  
  The provided `countryCode` is stored directly in the private member `m_fallbackCountry`. No additional checks (length, valid ISO code, case) are performed by this method.
- **Case Sensitivity:**  
  By convention, ISO 3166‑1 alpha‑2 codes are uppercase. To avoid confusion, pass uppercase strings (e.g. `"US"`, not `"us"`).
- **Thread Safety:**  
  If you share a single `AddressParser` instance across threads, ensure external synchronization when calling `setFallbackCountry()`.
- **Default Value:**  
  Unless explicitly set, `m_fallbackCountry` may be empty or initialized to a library-defined default. Always call this setter if you require a specific fallback behavior.
```


# parse

```markdown
# `AddressParser::parse`

## Overview
`AddressParser::parse` ingests a `PostalAddress` instance and attempts to normalize its locality and postal code components. The method ensures there is no redundant postal code information inside the locality field. If required, it delegates to `splitPostalCode` to reconcile missing or inconsistent postal code/locality data and performs a fallback cleanup by stripping the postal code from the locality string when it is embedded there.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `addr` | `PostalAddress` | The address data to normalize. The method may modify the postal code and locality fields of this object via `m_address` during parsing. |

## Returns
- **Type:** `void`
- **Description:** The method does not return a value. It operates by updating the parser’s internal `m_address` with a normalized version of the provided `PostalAddress`.

## Exceptions/Errors
- This method does not throw any exceptions directly. Error handling depends on the behavior of called methods such as `splitPostalCode`, `PostalAddress::postalCode()`, and other `PostalAddress` utilities.

## Examples

### Example 1: Missing Postal Code in Locality
```cpp
PostalAddress input;
input.setPostalCode("");
input.setAddressLocality("12345 Springfield");

AddressParser parser;
parser.parse(input);
// After parse(), splitPostalCode() may populate postal code and adjust locality appropriately.
```

### Example 2: Postal Code Embedded in Locality
```cpp
PostalAddress input;
input.setPostalCode("90210");
input.setAddressLocality("Beverly Hills 90210");

AddressParser parser;
parser.parse(input);
// The locality will be trimmed to "Beverly Hills" after the fallback cleanup.
```

## Notes
- The method stores the received address in the parser’s internal state (`m_address`) before any manipulation.
- It first checks for conditions where the postal code is either missing while the locality contains enough data to infer it, or the locality redundantly includes the postal code. When these conditions are met, it calls `splitPostalCode()` to separate and normalize the values.
- As a fallback (e.g., useful for addresses in regions such as the UK), if the locality still contains the postal code, the method removes the postal code substring from the locality and trims any leftover whitespace.
- The exact behavior of `splitPostalCode` and how `PostalAddress` getters/setters operate will affect the final parsed state.

# result

```markdown
# `AddressParser::result`

```cpp
PostalAddress AddressParser::result() const;
```

---

## Overview

Retrieves the parsed postal address that was produced by an `AddressParser` instance.  
After successfully parsing an input string or stream, this method returns a **copy** of the internal `m_address` member, which holds the structured address components (street, city, state, postal code, etc.).

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| _None_    | —    | —           |

---

## Returns

| Return Type     | Description                                                                 |
|-----------------|-----------------------------------------------------------------------------|
| `PostalAddress` | A copy of the internally stored, fully parsed postal address (`m_address`). |

---

## Exceptions / Errors

This function does **not** throw any exceptions on its own. However, consider the following:

- If parsing was never invoked, or if parsing previously failed, `m_address` may contain default‑constructed (empty) fields.
- Error handling should be managed around the call to `AddressParser::parse(...)` (or equivalent) before calling `result()`.

---

## Examples

### Example 1: Basic address parsing

```cpp
#include <iostream>
#include "AddressParser.h"    // Contains AddressParser
#include "PostalAddress.h"    // Contains PostalAddress

int main() {
    std::string raw = "1600 Amphitheatre Pkwy, Mountain View, CA 94043";
    AddressParser parser;

    if (parser.parse(raw)) {
        PostalAddress address = parser.result();
        std::cout << "Street: "   << address.street   << "\n"
                  << "City: "     << address.city     << "\n"
                  << "State: "    << address.state    << "\n"
                  << "PostalCode:"<< address.postalCode
                  << std::endl;
    } else {
        std::cerr << "Failed to parse address: " << raw << std::endl;
    }

    return 0;
}
```

### Example 2: Wrapping `result()` in a helper function

```cpp
#include <stdexcept>
#include "AddressParser.h"
#include "PostalAddress.h"

// Parses a raw address string or throws on invalid format.
PostalAddress getAddressOrThrow(const std::string& rawAddress) {
    AddressParser parser(rawAddress);
    if (!parser.parse()) {
        throw std::invalid_argument("Invalid address format: " + rawAddress);
    }
    return parser.result();  // Return the parsed PostalAddress
}

int main() {
    try {
        PostalAddress addr = getAddressOrThrow("221B Baker St, London NW1 6XE, UK");
        // Use addr...
    }
    catch (const std::exception& e) {
        std::cerr << "Error: " << e.what() << std::endl;
    }
    return 0;
}
```

---

## Notes

- **Copy semantics**: `result()` returns a copy of `m_address`. If `PostalAddress` is heavy (many fields, strings, etc.), consider moving it or redesigning for reference/pointer access if performance is critical.
- **Const correctness**: Being a `const` method, `result()` can be called on const-qualified `AddressParser` instances.
- **Thread safety**: As a non‑mutating accessor, `result()` itself is thread-safe provided no other thread is modifying the same `AddressParser` instance concurrently.
- **Usage contract**: Always invoke and check the success of your parsing routine (e.g., `parse()`) before calling `result()`, otherwise the returned `PostalAddress` may be in a default-constructed or invalid state.
- **Complexity**: O(1) aside from the cost of copying a `PostalAddress` object (which is typically linear in the number and size of its constituent strings).

---
```

# addressFormat

# `AddressParser::addressFormat`

## Overview

The `addressFormat()` member function retrieves the postal address formatting rules for the country associated with the parser’s internal address (`m_address`). If the internal address does not specify a country, a user‑provided fallback country code is used instead. Under the hood, it queries the **KContacts** address format repository with a **local** script preference.  

> **Note:** In future versions, script detection (e.g. Latin vs. Japanese Kana vs. Chinese Hanzi) may be automatic; currently, the function always requests the local script form.

---

## Parameters

This method does **not** take any direct parameters. Instead, it uses two internal member variables of the `AddressParser` instance:

| Member                       | Type             | Description                                                                                   |
| :--------------------------- | :--------------- | :-------------------------------------------------------------------------------------------- |
| `m_address.addressCountry()` | `QString`        | The ISO 3166‑1 alpha‑2 country code stored in the current address.                            |
| `m_fallbackCountry`          | `QString`        | A fallback ISO 3166‑1 alpha‑2 country code to use when `m_address` has no country specified. |

---

## Returns

**Type:** `KContacts::AddressFormat`

Returns an `AddressFormat` object containing:

- The address field ordering (e.g. street–city–postal code placement).
- Field separators and labels.
- Country-specific formatting patterns.
- Script preference set to **Local** (native writing system).

This `AddressFormat` instance can then be used to render or validate postal addresses according to local postal standards.

---

## Exceptions / Errors

- **No exceptions are thrown directly** by `addressFormat()`.
- **Repository lookup failures**: If `KContacts::AddressFormatRepository::formatForCountry()` cannot find a format for the specified country code, it will typically return a generic fallback format or assert in debug builds.  
- **Invalid ISO codes**: Passing invalid or non‑standard country codes will result in the fallback or default repository behavior; input validation should be performed upstream if strict compliance is required.

---

## Examples

### Example 1: Formatting a U.S. Address

```cpp
#include <KContacts/AddressFormat>
#include "AddressParser.h"

int main()
{
    // Construct an address with a country code
    KContacts::Addressee addr;
    addr.setStreet("1600 Amphitheatre Parkway");
    addr.setLocality("Mountain View");
    addr.setPostalCode("94043");
    addr.setCountry("US");

    // Fallback will only be used if addr.getCountry() is empty
    AddressParser parser(addr, QStringLiteral("US"));
    KContacts::AddressFormat fmt = parser.addressFormat();

    // Generate a formatted address string
    QString formatted = fmt.formatAddress(addr);
    qDebug() << formatted;
    // Output might look like:
    // "1600 Amphitheatre Parkway
    //  Mountain View, CA 94043
    //  United States"
}
```

### Example 2: Using a Fallback for an Unspecified Country

```cpp
#include <KContacts/AddressFormat>
#include "AddressParser.h"

int main()
{
    // Construct an address WITHOUT a country code
    KContacts::Addressee addr;
    addr.setStreet("10 Downing St");
    addr.setLocality("London");
    addr.setPostalCode("SW1A 2AA");
    // addr.setCountry("") – intentionally left blank

    // Fallback to GB (United Kingdom)
    AddressParser parser(addr, QStringLiteral("GB"));
    KContacts::AddressFormat fmt = parser.addressFormat();

    // Format the address using the UK style
    QString formatted = fmt.formatAddress(addr);
    qDebug() << formatted;
    // Output might look like:
    // "10 Downing St
    //  London
    //  SW1A 2AA
    //  United Kingdom"
}
```

---

## Notes

- **Script Preference**: Currently always uses `KContacts::AddressFormatScriptPreference::Local`.  
  _TODO:_ Enhance to detect and choose an appropriate script automatically (e.g. Latin vs. Cyrillic vs. Kanji).
- **Country Code Resolution**:  
  - If `m_address.addressCountry()` returns an empty string, `m_fallbackCountry` is used.  
  - Both should conform to ISO 3166‑1 alpha‑2 codes (e.g. `"US"`, `"GB"`, `"JP"`).
- **Thread Safety**: `KContacts::AddressFormatRepository` is typically read‑only and safe for concurrent access, but be mindful if you extend the repository at runtime.
- **Customization**: If you need a non‑local script (e.g. Latin transliteration of a Japanese address), you can call the underlying repository API directly:
  ```cpp
  auto customFmt = KContacts::AddressFormatRepository::formatForCountry(
      countryCode,
      KContacts::AddressFormatScriptPreference::Latin);
  ```

---

*End of documentation for `AddressParser::addressFormat()`*

# captureName

```markdown
# `captureName`

## Overview

`captureName` is a small utility function that maps a given `KContacts::AddressFormatField` enumeration value to its corresponding “capture name” string. These capture names are typically used as placeholder keys when formatting or parsing postal address fields (e.g. in templates or localization routines). If the passed-in field is not recognized, the function returns an empty `QString`.

---

## Function Signature

```cpp
static QString captureName(KContacts::AddressFormatField field);
```

---

## Parameters

| Name   | Type                                     | Description                                                                 |
| ------ | ---------------------------------------- | --------------------------------------------------------------------------- |
| `field`| `KContacts::AddressFormatField`          | The address format field for which to retrieve the capture-name string.     |

---

## Returns

| Type      | Description                                                                                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `QString` | The capture-name string corresponding to the given address format field. Returns: <ul><li>`"postalCode"` for `PostalCode`</li><li>`"locality"` for `Locality`</li><li>An empty `QString` for any other value.</li></ul> |

---

## Exceptions / Errors

This function does **not** throw any exceptions nor does it set any error codes. It simply returns an empty `QString` if an unrecognized or unsupported `AddressFormatField` value is provided.

---

## Examples

### Example 1: Retrieving the Postal Code Capture Name

```cpp
#include <QDebug>
#include <KContacts/AddressFormatField>

// Suppose you want to plug the placeholder “postalCode” into an address template.
QString name = captureName(KContacts::AddressFormatField::PostalCode);
qDebug() << name;  // Output: "postalCode"
```

### Example 2: Handling an Unsupported Field

```cpp
#include <QDebug>
#include <KContacts/AddressFormatField>

// This casts an out‑of‑range integer to the enum to simulate an unsupported field.
auto invalidField = static_cast<KContacts::AddressFormatField>(-1);
QString unknown = captureName(invalidField);

if (unknown.isEmpty()) {
    qDebug() << "No capture name available for field:" << static_cast<int>(invalidField);
}
// Output: "No capture name available for field: -1"
```

---

## Notes

- The function uses `QStringLiteral` for the two known cases (`PostalCode`, `Locality`), ensuring the strings are stored in read‑only memory and avoiding runtime overhead.
- The `default` case returns `{}`, which value‑initializes a `QString` to be empty.
- If additional fields are added to `KContacts::AddressFormatField` in the future (e.g. `Region`, `Street`), this function should be updated to return the appropriate capture names for those new enum values.
- This function is thread‑safe, as it does not modify any shared state and returns immutable `QString` values.
```

# captureExpression

```markdown
# `captureExpression`

## Overview

`captureExpression` is a helper utility that builds a placeholder-style capture expression for a given `KContacts::AddressFormatField`. It combines a fixed prefix (`"?<"`) and suffix (`">"`) with the field’s capture name—as provided by `captureName`—to produce a formatted string that can be used in address formatting templates or other parsing routines that rely on named capture placeholders.

## Parameters

| Name   | Type                                | Description                                                                                          |
| ------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `field`| `KContacts::AddressFormatField`     | The address format field for which to construct a capture placeholder (e.g., `PostalCode`, `Locality`). |

## Returns

| Type      | Description                                                                                                    |
| --------- | -------------------------------------------------------------------------------------------------------------- |
| `QString` | A capture expression of the form `"?<captureName>"`, where `captureName` is derived from `captureName(field)`. If the field is unrecognized (resulting in an empty capture name), this returns `"?<>"`. |

## Exceptions / Errors

This function does **not** throw exceptions nor report errors. It relies on `captureName(field)` to provide the appropriate segment, so an unsupported `AddressFormatField` simply yields `"?<>"` (a placeholder without a name).

## Examples

### Example 1: Building a Postal Code Capture Expression

```cpp
#include <QDebug>
#include <KContacts/AddressFormatField>

QString expression = captureExpression(KContacts::AddressFormatField::PostalCode);
qDebug() << expression;  // Output: "?<postalCode>"
```

### Example 2: Handling an Unknown Field Gracefully

```cpp
#include <QDebug>
#include <KContacts/AddressFormatField>

auto invalidField = static_cast<KContacts::AddressFormatField>(-1);
QString expression = captureExpression(invalidField);
if (expression == "?<>") {
    qDebug() << "No capture name available for the requested field.";
}
```

## Notes

- `captureExpression` internally calls `captureName(field)` to retrieve the name fragment corresponding to the provided field. If `captureName` returns an empty string, the resulting expression will be `"?<>"`, signifying the absence of a valid capture name.
- The function returns a `QString` constructed from `QLatin1StringView`/`QLatin1Char`, ensuring efficient creation of the literal prefix and suffix.
- This function is stateless and thread-safe, as it merely composes a new string from immutable components.
- If future versions of `KContacts::AddressFormatField` introduce new values, ensure `captureName` is updated accordingly so `captureExpression` can produce meaningful placeholders for those fields as well.
```

# splitPostalCode

# `AddressParser::splitPostalCode()`

## Overview

The `splitPostalCode()` method analyzes the current address’s **locality** string (e.g. `"94043 Mountain View"`) and, when a combined postal‐code/locality format is detected, separates it into two distinct fields: the postal code and the locality. It uses the country‑specific `AddressFormat` (including its postalCodeRegularExpression and layout elements) to find the line containing both fields, builds a custom regular expression, and applies it to the `m_address.addressLocality()`. If both parts are successfully captured, it updates the underlying `KContacts::Addressee` object with the extracted postal code and locality.

---

## Parameters

This method does **not** take any direct parameters. Instead, it operates on internal state:

| Member                    | Type                                      | Description                                                                                          |
| ------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `m_address`               | `KContacts::Addressee`                    | The address being parsed; its `addressLocality()` is examined and its `postalCode()`/`addressLocality()` fields may be updated. |
| `m_fallbackCountry`       | `QString`                                 | Fallback ISO 3166‑1 alpha‑2 country code used by `addressFormat()` if `m_address.addressCountry()` is empty. |

---

## Returns

```cpp
void
```

This method does not return a value. If a valid split is found, it mutates the internal `m_address` by calling `setPostalCode()` and `setAddressLocality()`. Otherwise, it returns early without side effects.

---

## Exceptions / Errors

- **No exceptions** are thrown by `splitPostalCode()`.
- If the dynamically generated regular expression is invalid, a warning is emitted via `qWarning()`, and parsing is aborted.
- If no match is found against the locality string or the format line cannot be determined, the method exits silently, leaving `m_address` unchanged.

---

## Examples

### Example 1: U.S. Address with Combined Postal Code and Locality

```cpp
#include <QDebug>
#include "AddressParser.h"
#include <KContacts/Addressee.h>

int main()
{
    // 1) Prepare an address whose locality field combines postal code and city.
    KContacts::Addressee addr;
    addr.setAddressLocality("94043 Mountain View");
    addr.setCountry("US");               // ensure U.S. format is used

    // 2) Create parser (fallback not needed since country is set).
    AddressParser parser(addr, QString());

    // 3) Attempt to split postal code.
    parser.splitPostalCode();

    // 4) Inspect results.
    qDebug() << "Postal Code:" << addr.postalCode();         // "94043"
    qDebug() << "Locality:"    << addr.addressLocality();    // "Mountain View"
    return 0;
}
```

### Example 2: French Address with Space-Delimited Format

```cpp
#include <QDebug>
#include "AddressParser.h"
#include <KContacts/Addressee.h>

int main()
{
    // Some French postal formats: "75008 Paris"
    KContacts::Addressee addr;
    addr.setAddressLocality("75008 Paris");
    addr.setCountry("FR");               // use French address format

    // Parser with fallback (unused here because country is set).
    AddressParser parser(addr, QStringLiteral("FR"));

    parser.splitPostalCode();
    qDebug() << "Postal Code:" << addr.postalCode();         // "75008"
    qDebug() << "Locality:"    << addr.addressLocality();    // "Paris"
    return 0;
}
```

---

## Notes

- **Line Detection**  
  The implementation scans the `AddressFormat::elements()` sequence to locate the contiguous “line” that contains exactly one `PostalCode` field and one `Locality` field. If more than two fields appear or they span multiple lines with separators, the method abandons splitting.

- **Dynamic Regular Expression**  
  Once the relevant segment is found, a custom regex is assembled:
  1. Anchored to start (`^`).
  2. Named capture groups for each field (using `captureExpression()` → `?<postalCode>` / `?<locality>`).
  3. The postal code is constrained by the country‑specific `postalCodeRegularExpression()`.
  4. The locality capture uses `\S.*` to grab the remainder.

- **Dependency on Helpers**  
  - `captureName(field)` → returns the group name (e.g. `"postalCode"`, `"locality"`).  
  - `captureExpression(field)` → formats the named capture (`"?<postalCode>"`).

- **Logging and Debugging**  
  If the generated pattern is syntactically invalid, the method logs it via `qWarning()`:
  ```cpp
  qWarning() << "generated invalid address parsing pattern:" << regex;
  ```

- **TODO / Future Enhancements**  
  - Extend to handle cases where `Region` (or other fields) appear on the same line as postal code/locality.
  - Support multi‑script scenarios (e.g. Latin vs. native scripts) when splitting foreign‐language addresses.

- **Thread Safety**  
  `splitPostalCode()` only reads immutable format data and writes to the instance’s `m_address`. If multiple threads share the same `AddressParser` instance, external synchronization is required.

---

*End of documentation for `AddressParser::splitPostalCode()`*

# line

```markdown
# `line`

Extract a contiguous sequence of `AddressFormatElement` tokens from an existing address‑format iterator range and return them as a standalone `std::vector`.

---

## Overview

The free function `line` takes two iterators (`startIt` and `endIt`) that delimit a sub‑range of address‑format elements within a larger sequence. It copies all elements in the half‑open range `[startIt, endIt)` into a new `std::vector<AddressFormatElement>`, which can then be manipulated independently of the original container.

This helper is typically used when parsing or formatting postal‐address patterns: you identify a segment of the format, extract it via these iterators, and work with that segment as a self‑contained “line” of formatting instructions.

---

## Function Signature

```cpp
std::vector<AddressFormatElement>
line(AddressFormatIterator startIt,
     AddressFormatIterator endIt);
```

> **Note:**  
> - `AddressFormatIterator` is any input (or forward) iterator over a container of `AddressFormatElement`.  
> - The function itself is not a template; it assumes your iterator type is compatible with the `std::vector` range constructor. If you need generic‑iterator support, you can make it a template.

---

## Parameters

| Parameter      | Type                       | Description                                                                                   |
| -------------- | -------------------------- | --------------------------------------------------------------------------------------------- |
| `startIt`      | `AddressFormatIterator`    | Iterator pointing to the first element in the sub‑range to copy (inclusive).                  |
| `endIt`        | `AddressFormatIterator`    | Iterator pointing one past the last element in the sub‑range to copy (exclusive).            |

- Both iterators **must** refer to the same underlying container or sequence.
- The range must satisfy the requirement `startIt <= endIt` (i.e. be a valid, non‑negative length range).

---

## Return Value

```cpp
std::vector<AddressFormatElement>
```

A newly constructed `std::vector` containing all `AddressFormatElement` instances in the half‑open range `[startIt, endIt)`.

---

## Exceptions / Error Conditions

This function leverages the `std::vector` range constructor internally, so the following exceptions may be thrown:

| Exception Type      | Condition                                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| `std::length_error` | If the number of elements in `[startIt, endIt)` exceeds `std::vector<AddressFormatElement>::max_size()`. |
| `std::bad_alloc`    | If dynamic memory allocation for the vector fails.                                                     |

---

## Examples

### Example 1: Extracting a Single Line from a Format Specification

```cpp
#include <vector>
#include <iostream>

// Suppose AddressFormatElement is a struct representing format tokens:
struct AddressFormatElement {
    std::string token;
};

// Alias for readability
using AddressFormatIterator = std::vector<AddressFormatElement>::const_iterator;

// The 'line' helper (as defined above)
std::vector<AddressFormatElement>
line(AddressFormatIterator startIt, AddressFormatIterator endIt)
{
    return std::vector<AddressFormatElement>(startIt, endIt);
}

int main()
{
    // Example format: ["%N", "%O", "\n", "%A", "\n", "%C"]
    std::vector<AddressFormatElement> format = {
        {"%N"}, {"%O"}, {"\n"}, {"%A"}, {"\n"}, {"%C"}
    };

    // Extract everything up to (but not including) the second newline
    auto firstNewline = std::find_if(format.begin(), format.end(),
                                     [](auto const& el){ return el.token == "\n"; });
    auto secondNewline = std::find_if(firstNewline + 1, format.end(),
                                      [](auto const& el){ return el.token == "\n"; });

    auto headerLine = line(format.begin(), secondNewline);

    std::cout << "Header line tokens:\n";
    for (auto const& el : headerLine) {
        std::cout << "  " << el.token << "\n";
    }
    // Output:
    //   %N
    //   %O
    //   (newline)
    //   %A
    //   (newline)
}
```

### Example 2: Copying an Empty Range

```cpp
// If startIt == endIt, you get an empty vector.
std::vector<AddressFormatElement> format = { /* ... */ };
auto it = format.begin();

auto emptySegment = line(it, it);
assert(emptySegment.empty());
```

---

## Notes & Implementation Details

- **Iterator Requirements**  
  The function relies on the standard library’s range constructor for `std::vector`, so `AddressFormatIterator` must meet the requirements of an InputIterator (or stronger).
  
- **Performance Characteristics**  
  - **Time Complexity**: O(N), where N = distance(startIt, endIt).  
  - **Memory Footprint**: Allocates exactly enough memory to hold N elements (plus any overallocation strategy chosen by the STL allocator).

- **Safety**  
  - Be careful not to pass iterators that refer to different containers or invalidated iterators, as this leads to undefined behavior.
  - Always ensure `startIt <= endIt` in the context of the same sequence.

- **Extensibility**  
  If you need to support other iterator types (e.g. mutable iterators, list iterators), consider templating the function:
  ```cpp
  template <typename It>
  std::vector<AddressFormatElement> line(It startIt, It endIt) {
      return std::vector<AddressFormatElement>(startIt, endIt);
  }
  ```
```

```markdown

```

# re

# `re` – Constructing a QRegularExpression from a Pattern String

Constructs a `QRegularExpression` object named `re` by compiling the provided regular expression pattern.

---

## Overview

The `re` constructor builds a `QRegularExpression` instance from a text-based pattern. Internally, the constructor immediately attempts to compile the pattern. If the pattern is valid, the returned object is ready for matching operations (via `match()`, `globalMatch()`, etc.). If the pattern fails to compile, `re.isValid()` will return `false` and `re.errorString()` can be queried for details.

---

## Syntax

```cpp
QRegularExpression re(regex);
```

---

## Parameters

| Name    | Type                | Description                                              |
|:--------|:--------------------|:---------------------------------------------------------|
| `regex` | `QString` (const &) | The regular expression pattern to compile.               |

---

## Returns

This is a constructor; it returns a `QRegularExpression` object initialized with the compiled pattern.  

---

## Errors & Exceptions

- **Compilation Failure**  
  - The constructor does **not** throw an exception on invalid patterns.
  - Use `re.isValid()` to check if compilation succeeded.
  - If invalid, call `re.errorString()` to retrieve a human-readable error message.

---

## Examples

### Example 1: Simple Email Validation

```cpp
#include <QRegularExpression>
#include <QDebug>

int main() {
    // Construct an email-matching regex
    QString pattern = R"((\w+)(\.\w+)*@(\w+\.)+\w+)";
    QRegularExpression re(pattern);

    if (!re.isValid()) {
        qWarning() << "Invalid pattern:" << re.errorString();
        return -1;
    }

    QString email = "jane.doe@example.com";
    QRegularExpressionMatch match = re.match(email);

    if (match.hasMatch()) {
        qDebug() << "Valid email address:" << match.captured(0);
    } else {
        qDebug() << "Not a valid email.";
    }
    return 0;
}
```

### Example 2: Extracting All Integers from Text

```cpp
#include <QRegularExpression>
#include <QDebug>

int main() {
    // Pattern to match one or more digits
    QRegularExpression re("\\d+");
    
    if (!re.isValid()) {
        qWarning() << "Pattern error:" << re.errorString();
        return -1;
    }

    QString text = "Order 123 shipped on 2021-07-15. Ref: 4567.";
    QRegularExpressionMatchIterator i = re.globalMatch(text);

    while (i.hasNext()) {
        QRegularExpressionMatch match = i.next();
        qDebug() << "Found integer:" << match.captured(0);
    }
    return 0;
}
```

---

## Notes

- **Immediate Compilation**  
  The pattern is compiled at construction time. Check validity before using the object.
- **Performance**  
  Reusing a single `QRegularExpression` object for multiple matches is more efficient than recompiling the same pattern repeatedly.
- **Pattern Syntax**  
  Follows ECMAScript–style regular expressions (by default). You can change syntax or add options via the overload:
  ```cpp
  QRegularExpression(const QString &pattern,
                     QRegularExpression::PatternOptions options);
  ```
- **Thread Safety**  
  `QRegularExpression` is implicitly shared (copy-on-write). Passing it across threads for read-only matching is safe.
- **Error Reporting**  
  - `isValid()`: Returns `false` if pattern compilation failed.  
  - `errorString()`: Describes the compilation error.  
  - `patternErrorOffset()`: Indicates where in the pattern the error occurred.

---

<small>Generated on: $(date +"%Y-%m-%d")$</small>