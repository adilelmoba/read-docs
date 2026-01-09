# stringifyUicStationIdentifier

# `stringifyUicStationIdentifier`

Converts a UIC station identifier—either a numeric code or a 7‑character IA5 code—into a standardized `"uic:<identifier>"` string. If neither input is valid, it returns an empty `QString`.

---

## Overview

In many rail‐transport applications, station identifiers (UIC codes) can be represented either as:

- A **numeric** 7‑digit UIC station number (ranging from 1 000 000 to 9 999 999), or  
- A **7‑character IA5** (Latin‑1) code for non‐numeric station identifiers.

The `stringifyUicStationIdentifier` utility checks these inputs and produces a URI‐like string prefixed with `"uic:"`. If both inputs are invalid, it yields an empty string.

---

## Function Signature

```cpp
QString FcbUtil::stringifyUicStationIdentifier(int num, const QByteArray &ia5);
```

---

## Parameters

| Name | Type                          | Description                                                                                                                                           |
|:-----|:------------------------------|:------------------------------------------------------------------------------------------------------------------------------------------------------|
| `num`  | `int`                         | The numeric UIC station code. Must be in the inclusive range **1 000 000** to **9 999 999** (C++14 digit‑separator notation: `10'00000`–`99'99999`). |
| `ia5`  | `const QByteArray &`          | An alternative IA5 (Latin‑1) station code. Used only if `num` is outside the valid numeric range. Must have exactly **7 bytes** (characters).         |

---

## Return Value

**Type:** `QString`

- Returns a non‐empty string of the form:
  ```
  uic:<identifier>
  ```
  where `<identifier>` is either:
  - The decimal representation of `num` (if `num` is between 1 000 000 and 9 999 999), or
  - The 7‑byte IA5 string (`ia5`) interpreted as Latin‑1 (if `ia5.size() == 7`).

- If **neither** condition is met, returns an **empty** `QString` (`""`).

---

## Exceptions / Error Handling

- **No exceptions** are thrown by this function.
- Invalid or out‑of‑range inputs are handled by returning an empty `QString`.
- Relies on Qt’s `QString::number` and `QString::fromLatin1`, which themselves do not throw exceptions under normal use.

---

## Usage Examples

### Example 1: Valid Numeric Identifier

```cpp
#include <QDebug>

// 1,234,567 is within [1 000 000, 9 999 999]
int numericCode = 1234567;
QByteArray emptyIa5; 

QString result = FcbUtil::stringifyUicStationIdentifier(numericCode, emptyIa5);
qDebug() << result;  // Output: "uic:1234567"
```

### Example 2: Valid IA5 Identifier

```cpp
#include <QDebug>

// Numeric code is out of range, fall back to IA5.
// IA5 code must be exactly 7 characters long.
int outOfRangeNum = 42;
QByteArray ia5Code = QByteArray::fromLatin1("ABC1234");

QString result = FcbUtil::stringifyUicStationIdentifier(outOfRangeNum, ia5Code);
qDebug() << result;  // Output: "uic:ABC1234"
```

### Example 3: Invalid Inputs (Empty Result)

```cpp
#include <QDebug>

// Neither numeric range nor IA5 length are valid.
int badNum = 98765;                     // Too small (< 1 000 000)
QByteArray shortIa5 = QByteArray("XYZ"); // length = 3

QString r1 = FcbUtil::stringifyUicStationIdentifier(badNum, shortIa5);
qDebug() << r1.isEmpty();  // Output: true
qDebug() << r1;             // Output: ""
```

---

## Notes

- **Digit Separators**  
  The code uses C++14 digit separators in the range test:
  ```cpp
  if (num >= 10'00000 && num <= 99'99999) { … }
  ```
  These literals correspond to **1 000 000** and **9 999 999**, respectively.

- **Prefix Performance**  
  A `QLatin1StringView("uic:")` is used to efficiently append the constant prefix without extra heap allocations.

- **IA5 Validation**  
  Only the **length** of the IA5 `QByteArray` is checked (must be exactly 7). No further content validation (e.g., allowed character set) is performed.

- **Thread Safety**  
  This function is stateless and can be safely called from multiple threads, provided Qt’s meta‐object system is properly initialized.

- **Return Value Semantics**  
  An empty `QString` signals that the inputs did not match any valid UIC station identifier format. Consumers should check for emptiness before usage.

---

*End of Documentation*

# stringifyStationIdentifier

# `stringifyStationIdentifier`

A utility function that produces a station identifier string based on either a numeric value or an IA5‐encoded byte array. If a valid numeric ID is present, that number is converted to its decimal text representation; otherwise, the raw IA5 byte sequence is interpreted as a Latin‑1 (ISO‑8859‑1) string.

---

## Overview

```cpp
QString FcbUtil::stringifyStationIdentifier(bool numIsSet,
                                            int  num,
                                            const QByteArray &ia5);
```

- **Purpose**: Convert a station identifier—either an integer or an IA5-encoded byte sequence—into a human-readable `QString`.  
- **Behavior**:
  - If `numIsSet` is `true`, the function ignores the `ia5` array and returns the decimal string form of `num`.
  - If `numIsSet` is `false`, the function decodes the `ia5` byte array as a Latin‑1 string.

---

## Parameters

| Parameter   | Type               | Description                                                                                   |
|-------------|--------------------|-----------------------------------------------------------------------------------------------|
| `numIsSet`  | `bool`             | Flag indicating whether the station identifier should be interpreted as a numeric value.      |
| `num`       | `int`              | Station identifier when `numIsSet` is `true`. This value is converted to its decimal string. |
| `ia5`       | `const QByteArray&`| IA5‑encoded station identifier when `numIsSet` is `false`. Decoded using Latin‑1 encoding.     |

---

## Returns

**Type**: `QString`

A `QString` representing the station identifier:

- If `numIsSet == true`, returns `QString::number(num)`.
- Otherwise, returns `QString::fromLatin1(ia5)`.

---

## Exceptions / Errors

This function does **not** throw exceptions. It relies on Qt’s `QString` and `QByteArray` APIs, which handle their own internal memory and error checking.

- If `numIsSet` is `false` and `ia5` is empty, the function will return an empty `QString`.
- Negative or out-of-range integers (`num`) will be converted to their textual decimal form (e.g. `-1` → `"-1"`).

---

## Examples

### Example 1: Numeric Station Identifier

```cpp
#include <QDebug>
#include <QString>
#include <QByteArray>

// Suppose FcbUtil is defined in your project:
QString station1 = FcbUtil::stringifyStationIdentifier(true, 42, QByteArray());
qDebug() << "Station ID (numeric):" << station1;  
// Output: "Station ID (numeric): 42"
```

### Example 2: IA5‑Encoded Station Identifier

```cpp
#include <QDebug>
#include <QString>
#include <QByteArray>

// Suppose the station name is stored in IA5 (Latin-1) encoding:
QByteArray ia5Name = QByteArray::fromHex("5465726d696e7573");  // "Terminus" in ASCII/Latin-1
QString station2 = FcbUtil::stringifyStationIdentifier(false, 0, ia5Name);
qDebug() << "Station ID (IA5):" << station2;  
// Output: "Station ID (IA5): Terminus"
```

### Example 3: Fallback to Empty String

```cpp
#include <QDebug>
#include <QString>
#include <QByteArray>

// Neither numeric nor IA5 provided yields an empty string
QString station3 = FcbUtil::stringifyStationIdentifier(false, 0, QByteArray());
qDebug() << "Station ID (empty):" << station3;  
// Output: "Station ID (empty): "
```

---

## Notes

- **Latin‑1 Decoding**: The function uses `QString::fromLatin1`. If your IA5 data may contain characters outside ISO‑8859‑1, consider using `QString::fromUtf8` or another appropriate codec.
- **Thread Safety**: This is a pure function with no side effects. It is safe to call concurrently from multiple threads.
- **Zero‑Allocation Path**: When `numIsSet` is `true`, the `ia5` buffer is ignored, which can help avoid unnecessary byte‑array processing.
- **Range of `int`**: The decimal conversion uses Qt’s default integer‑to‑string routines (`QString::number(int)`), which support the full range of a 32‑bit `int`.
- **Extensibility**: You can easily extend this utility to support other encodings or formatting rules (e.g. padding, prefixes) by modifying the `if`/`else` block.

---

*End of documentation.*

# classCodeToString

# `classCodeToString` Documentation

---

## Overview

Converts an `Fcb::v13::TravelClassType` enumeration value into its corresponding string representation.  
- Returns `"1"` for first class (`Fcb::v13::first`).  
- Returns `"2"` for second class (`Fcb::v13::second`).  
- Returns an empty string if the class code is `notApplicable` or if an unrecognized value is passed (the latter also emits a warning).

This utility function is part of the `FcbUtil` helper suite and is typically used when serializing or displaying travel class information in a human‐readable form.

---

## Function Signature

```cpp
QString FcbUtil::classCodeToString(Fcb::v13::TravelClassType classCode);
```

---

## Parameters

| Name       | Type                                 | Description                                                                 |
|------------|--------------------------------------|-----------------------------------------------------------------------------|
| `classCode`| `Fcb::v13::TravelClassType`          | The travel class code to be converted to a string. Possible values include:<br>- `Fcb::v13::notApplicable`<br>- `Fcb::v13::first`<br>- `Fcb::v13::second`<br>- (and any future enumerators added to `TravelClassType`) |

---

## Returns

**Type:** `QString`

**Description:**  
- Returns `"1"` for `Fcb::v13::first`.  
- Returns `"2"` for `Fcb::v13::second`.  
- Returns an empty `QString` (`""`) in the following cases:  
  - `classCode` is `Fcb::v13::notApplicable`.  
  - `classCode` is not one of the handled enumerators (and a warning is logged).

---

## Errors / Logging

This function does **not** throw exceptions. In the event of an unrecognized enumeration value (i.e., the `default` branch of the `switch`), a warning is emitted via Qt’s logging framework:

```cpp
qCWarning(Log) << "Unhandled FCB class code" << classCode;
```

No other side effects or errors occur.

---

## Examples

### Example 1: Basic Conversion

```cpp
#include <QString>
#include "FcbUtil.h"
#include "TravelClassType.h"

int main()
{
    // Convert a known travel class to its string representation
    QString firstClassStr = FcbUtil::classCodeToString(Fcb::v13::first);
    // firstClassStr == "1"

    QString secondClassStr = FcbUtil::classCodeToString(Fcb::v13::second);
    // secondClassStr == "2"

    QString naClassStr = FcbUtil::classCodeToString(Fcb::v13::notApplicable);
    // naClassStr.isEmpty() == true

    return 0;
}
```

### Example 2: Handling an Unexpected Enumerator

```cpp
#include <QDebug>
#include "FcbUtil.h"
#include "TravelClassType.h"

void processClass(Fcb::v13::TravelClassType code)
{
    QString str = FcbUtil::classCodeToString(code);
    if (str.isEmpty()) {
        qWarning() << "Received unhandled or not applicable travel class code:"
                   << static_cast<int>(code);
    } else {
        qDebug() << "Travel class code string:" << str;
    }
}

// ...
processClass(static_cast<Fcb::v13::TravelClassType>(999)); // will trigger warning
```

---

## Notes

- **Empty Return**  
  An empty `QString` is used to represent both “not applicable” and “unhandled” cases. Callers should explicitly check `isEmpty()` if they need to distinguish these scenarios.
  
- **Logging**  
  The `default` branch logs a warning via `qCWarning(Log)` to facilitate debugging if the enumeration grows or if invalid values are ever passed in production.

- **Future Extensions**  
  If new travel class types are introduced in `Fcb::v13::TravelClassType`, update this function’s `switch` statement accordingly to ensure they are properly converted (and ideally add corresponding unit tests).

- **Thread Safety**  
  This function is stateless and does not modify shared data, making it safe for concurrent use by multiple threads.

---

*Documentation generated by FcbUtil team.*

# classCodeToString

```markdown
# `classCodeToString`

## Overview
`classCodeToString` converts an `Fcb::v2::TravelClassType` enumeration value into a human-readable class identifier string. It maps several travel class codes (e.g., first and second class variants) to their respective numeric string representations, while gracefully handling unspecified or unknown codes by returning an empty string.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `classCode` | `Fcb::v2::TravelClassType` | The enumeration value representing the travel class to convert. Supported values include `notApplicable`, `first`, `standardFirst`, `second`, and `standardSecond`. Other values are considered unhandled but will not crash the application. |

## Returns
`QString` — A numeric string representing the travel class (e.g., `"1"` for first class, `"2"` for second class). Returns an empty `QString` for both `notApplicable` and any unhandled class codes.

## Exceptions / Errors
No exceptions are thrown. If an unsupported or unhandled class code is passed to the function, a warning is emitted through `qCWarning(Log)` with the message `"Unhandled FCB class code"` followed by the actual value. The function then returns an empty `QString`.

## Examples

### Example 1: First Class Conversion
```cpp
auto result = FcbUtil::classCodeToString(Fcb::v2::first);
// result == QString("1")
```
This example converts the explicit first-class enum value to the string `"1"` for display in a UI or reporting layer.

### Example 2: Handling Not Applicable
```cpp
auto result = FcbUtil::classCodeToString(Fcb::v2::notApplicable);
// result == QString()
```
Passing `notApplicable` results in an empty string, allowing the caller to detect the absence of a defined travel class without throwing errors.

## Notes
- Both `first` and `standardFirst` are normalized to `"1"`, while `second` and `standardSecond` share the `"2"` representation for consistency.
- Returning an empty string for `notApplicable` and unknown codes lets consumers distinguish between valid numeric classes and missing or invalid data without exception handling.
- The function logs all unhandled enum values via `qCWarning(Log)` to facilitate debugging while avoiding disruptions in production.

# classCodeToString

```markdown
# `classCodeToString`

## Overview
`classCodeToString` converts an `Fcb::v3::TravelClassType` enumeration value into a human-readable string representation suitable for UI display, logging, or serialization. For standard class codes it returns numeric strings (`"1"` or `"2"`), while non-applicable codes produce an empty string. Unhandled enumeration values are logged for debugging.

## Parameters
| Name        | Type                            | Description |
|-------------|---------------------------------|-------------|
| `classCode` | `Fcb::v3::TravelClassType`      | The travel class enumeration value that should be translated into its string equivalent. Known values include `notApplicable`, `first`, `standardFirst`, `second`, and `standardSecond`. |

## Returns
| Type     | Description |
|----------|-------------|
| `QString` | The string representation of the class code. Returns `"1"` for first-class codes, `"2"` for second-class codes, and an empty string for `notApplicable` or any unhandled values. |

## Exceptions / Errors
- Logs a warning through `qCWarning(Log)` if an unknown `Fcb::v3::TravelClassType` value is passed. No exception is thrown; the function simply returns an empty `QString`.

## Examples

### Example 1: Convert `standardFirst` to string
```cpp
QString classString = FcbUtil::classCodeToString(Fcb::v3::standardFirst);
// classString == "1"
```

### Example 2: Handle `second` class
```cpp
QString classString = FcbUtil::classCodeToString(Fcb::v3::second);
// classString == "2"
```

### Example 3: Non-applicable class
```cpp
QString classString = FcbUtil::classCodeToString(Fcb::v3::notApplicable);
// classString == ""
```

## Notes
- The function intentionally returns an empty `QString` for `notApplicable` and any unhandled enum values, ensuring that unknown or optional classes do not render misleading text.
- Logging unhandled values allows developers to detect missing case handling in a controlled manner without interrupting program flow.
- The numeric string literals (`"1"`, `"2"`) are generated via `QString::number()` for consistency in string handling within Qt.
- This utility is safe to call from GUI or backend code that uses Qt types and logging macros.
```

# decodeDate

```markdown
# `decodeDate`

Convert a year and an optional day‑of‑year into a `QDate` object.

---

## Overview

`FcbUtil::decodeDate` creates a `QDate` representing January 1st of the specified year, and—if a day‑of‑year is provided—advances that date by `(day − 1)` days. This is useful for decoding compact “year + day‐of‐year” formats into standard calendar dates.

---

## Function Signature

```cpp
#include <QDate>
#include <optional>

namespace FcbUtil {
    QDate decodeDate(int year, std::optional<int> day);
}
```

---

## Parameters

| Parameter      | Type                  | Description                                                                                                   |
| -------------- | --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `year`         | `int`                 | The calendar year (e.g., `2023`).  Must lie within Qt’s supported range (approximately −4713 to +32767).     |
| `day`          | `std::optional<int>`  | Optional 1‑based day‑of‑year. If provided, the resulting date is advanced by `(day − 1)` days from Jan 1.    |
|                |                       | If `std::nullopt`, the function simply returns January 1 of the given year.                                  |

---

## Return Value

**Type:** `QDate`

- A `QDate` instance representing:
  - **January 1** of `year` if `day` is not provided.
  - The date `day` days into the year (`day` = 1 ⇒ Jan 1, `day` = 32 ⇒ Feb 1, etc.).
- If the inputs fall outside Qt’s valid date range or produce an invalid date (e.g., `day < 1` or beyond end of year), the returned `QDate` will be invalid (`QDate::isValid() == false`).

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- Error conditions are signaled by returning an **invalid** `QDate`. Check validity with:
  ```cpp
  QDate result = FcbUtil::decodeDate(...);
  if (!result.isValid()) {
      // handle error
  }
  ```
- Typical invalid scenarios:
  - `year` outside Qt’s supported range (≈ −4713 … +32767).
  - `day` < 1 or `day` greater than the number of days in that year.
  - Computed date falling outside of Qt’s date range.

---

## Examples

### 1. Decode just the year (returns January 1)

```cpp
#include <QDebug>
#include <optional>

// Returns 2023-01-01
QDate janFirst = FcbUtil::decodeDate(2023, std::nullopt);
qDebug() << janFirst.toString(Qt::ISODate);  // "2023-01-01"
```

### 2. Decode year + day‑of‑year

```cpp
#include <QDebug>
#include <optional>

// day = 32 → January 1 + (32 − 1) days = February 1, 2023
QDate febFirst = FcbUtil::decodeDate(2023, 32);
qDebug() << febFirst.toString(Qt::ISODate);  // "2023-02-01"
```

### 3. Handling invalid inputs

```cpp
#include <QDebug>
#include <optional>

QDate invalidDate1 = FcbUtil::decodeDate(2023, 0);    // day < 1
QDate invalidDate2 = FcbUtil::decodeDate(100000, 10); // year out of range

qDebug() << invalidDate1.isValid();  // false
qDebug() << invalidDate2.isValid();  // false
```

---

## Notes

- **Implementation simplicity:** Uses `QDate`’s native range checking—no manual calendar math required.
- **Performance:** O(1) time and space—only a small fixed number of date‐arithmetic operations.
- **Qt Version:** Tested on Qt 5/6. Behavior relies on `QDate::addDays()` and `QDate(int, int, int)`.
- **Thread safety:** This is a stateless, reentrant utility; safe to call from multiple threads.
- **See Also:**  
  - [QDate Class Reference](https://doc.qt.io/qt-5/qdate.html)  
  - `QDate::addDays(int days)`

---
```

# decodeDifferentialDate

```markdown
# `decodeDifferentialDate`

## Overview
`decodeDifferentialDate` calculates a date relative to a provided base date by adding a specified number of whole years and optionally a number of days. It is useful for interpreting relative date offsets (such as those encoded in external specifications) against a known starting point.

## Parameters
- `const QDate &base`  
  The reference date from which the differential calculation starts. The resulting date is based on this year.

- `int year`  
  The number of full years to add to the base year. This value is added to the year component of `base`, effectively shifting the date forward (or backward if negative).

- `std::optional<int> day`  
  An optional number of days to add after applying the year offset. If provided, the function adds the specified number of days to the intermediate date. If not provided, only the year shift is applied.

## Returns
- `QDate`  
  The computed date after applying the year offset (and optionally the day offset) to the base date’s year, starting from January 1 of that year.

## Exceptions/Errors
- No specific exceptions are thrown by this function. However, `QDate` enforces valid date ranges, so invalid input values (e.g., resulting dates outside of `QDate`’s valid range) would trigger `QDate` errors internally. It is recommended to ensure offsets keep the resulting date within supported bounds.

## Examples

### Example 1: Add just years
```cpp
QDate baseDate = QDate(2023, 6, 15);
QDate result = FcbUtil::decodeDifferentialDate(baseDate, 2, std::nullopt);
// result == QDate(2025, 1, 1)
```
This example shifts the year by +2, resulting in January 1 of 2025.

### Example 2: Add years and days
```cpp
QDate baseDate = QDate(2020, 12, 31);
std::optional<int> daysToAdd = 45;
QDate result = FcbUtil::decodeDifferentialDate(baseDate, -1, daysToAdd);
// result == QDate(2019, 2, 15)
```
Here, the base year is decremented by 1 and then 45 days are added to January 1 of that year.

## Notes
- The function starts calculations from January 1 of the computed year, ignoring the original month/day components of `base`.
- Day offsets are applied after the year calculation, so they can move the final date into subsequent months or even the next year.
- Passing `std::nullopt` for `day` yields a result strictly at the beginning of the computed year.
- Because `QDate` handles calendar transitions (including leap years), the function naturally respects calendar rules when applying day offsets.
```

# issuingDateTime

# `issuingDateTime`

Constructs a precise UTC `QDateTime` by decoding a compact “year + day-of-year” representation and, optionally, adding a time-of-day offset expressed in minutes. This helper centralizes the conversion of encoded issuance timestamps into fully qualified `QDateTime` objects suitable for logging, serialization, or schedule comparisons.

---

## Overview

`FcbUtil::issuingDateTime` decodes a given year and day-of-year into a `QDate` (leveraging `decodeDate`) and optionally applies a time-of-day offset, measured in minutes since midnight. When a time offset is supplied, the method builds a `QDateTime` with that offset applied relative to midnight UTC. When no time is provided, it defaults to midnight (00:00) UTC of the decoded date.

This is especially useful when dealing with compact date-time encodings where the date is represented as `[year, day-of-year]` and the time is stored separately as minutes since midnight.

---

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `year` | `int` | Calendar year component. Must fall within Qt’s supported range (approximately −4713 to +32767). |
| `day` | `int` | 1-based day-of-year (e.g., `1` for Jan 1, `32` for Feb 1). Passed to `decodeDate` to determine the actual calendar date. |
| `time` | `std::optional<int>` | Optional minutes since midnight (00:00) UTC. If provided, the method advances a zeroed `QTime` by `time * 60` seconds. If omitted, the `QDateTime` is constructed using only the decoded date, defaulting to 00:00 UTC. |

---

## Returns

**Type:** `QDateTime`

- A `QDateTime` representing the decoded date at midnight UTC when `time` is not provided.
- When `time` is provided, the returned `QDateTime` reflects the decoded date plus the specified minute offset, in UTC.

If the decoded `QDate` is invalid (e.g., an out-of-range day or year), the returned `QDateTime` will be invalid (`QDateTime::isValid() == false`).

---

## Exceptions / Errors

- Does **not** throw C++ exceptions.
- Invalid inputs propagate through `decodeDate`. If `decodeDate` returns an invalid `QDate`, the resulting `QDateTime` is also invalid.
- If `time` is very large (beyond the range representable by `QTime`), `QTime::addSecs()` may produce an invalid time, resulting in an invalid `QDateTime`.
- Always check `.isValid()` on the result before using it in production code.

```cpp
QDateTime result = FcbUtil::issuingDateTime(...);
if (!result.isValid()) {
    // handle error
}
```

---

## Examples

### 1. Decode date only (no time offset)

```cpp
#include <QDebug>

// Constructs 2023-02-01T00:00:00Z
QDateTime dt = FcbUtil::issuingDateTime(2023, 32, std::nullopt);
qDebug() << dt.toString(Qt::ISODateWithMs);  // "2023-02-01T00:00:00.000Z"
```

### 2. Decode date with minutes-since-midnight time

```cpp
#include <QDebug>

// 2023-02-01 + 90 minutes => 2023-02-01T01:30:00Z
QDateTime dt = FcbUtil::issuingDateTime(2023, 32, 90);
qDebug() << dt.toString(Qt::ISODateWithMs);  // "2023-02-01T01:30:00.000Z"
```

### 3. Handle invalid inputs

```cpp
#include <QDebug>

// Invalid because day < 1
QDateTime invalidDt = FcbUtil::issuingDateTime(2023, 0, 10);
qDebug() << invalidDt.isValid();  // false
```

---

## Notes

- Internally relies on `FcbUtil::decodeDate` to convert `year` + `day` into a `QDate`. That function already handles invalid years or day values by returning an invalid `QDate`.
- Always sets the resulting `QDateTime` to UTC (`QTimeZone::UTC`), ensuring consistent cross-system/tzo comparisons.
- The `time` parameter is interpreted as **minutes** since midnight. Multiplying by 60 converts minutes to seconds for `QTime::addSecs()`.
- When no time is provided, the `QDateTime` is constructed with an empty `QTime`, which defaults to midnight UTC.
- This utility is stateless and thread-safe, as it simply composes Qt date/time primitives.

# decodeDifferentialTime

```markdown
# `decodeDifferentialTime`

---

## Overview

`decodeDifferentialTime` is a utility function in the `FcbUtil` class that combines a base‐date (`QDateTime`), a day offset, and an encoded “differential” time (in minutes since midnight, plus an optional UTC offset in 15‑minute increments) into a single `QDateTime`.  
If the differential time is not provided, the function returns an invalid (default‐constructed) `QDateTime`.

---

## Signature

```cpp
QDateTime FcbUtil::decodeDifferentialTime(
    const QDateTime&           baseDt,
    int                        day,
    std::optional<int>         time,
    std::optional<int>         utcOffset
);
```

---

## Parameters

| Name        | Type                    | Description                                                                                                                                                  |
|-------------|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `baseDt`    | `const QDateTime&`      | The reference (base) date‐time. Its **date** component is used as a starting point for adding `day` days.                                                   |
| `day`       | `int`                   | Number of days to add to `baseDt.date()`.  Can be negative, zero, or positive.                                                                               |
| `time`      | `std::optional<int>`    | The time of day encoded as **minutes since midnight** (0..1439). If not provided (`std::nullopt`), the function returns an invalid `QDateTime`.             |
| `utcOffset` | `std::optional<int>`    | Optional UTC offset in **15‑minute increments west of UTC** (e.g. `1` ⇒ 15 min west, `4` ⇒ 1 hour west).  
If provided, the resulting `QDateTime` will use a `QTimeZone` constructed from this offset; otherwise it will use the default Qt time spec (local). |

---

## Return Value

**Type:** `QDateTime`

- If `time.has_value()` is **false**, returns a default‐constructed (invalid) `QDateTime`.
- Otherwise:
  1. Compute new date: `baseDt.date().addDays(day)`
  2. Compute new time: `QTime(0, 0).addSecs(time.value() * 60)`
  3. If `utcOffset` is present, build a `QTimeZone` via  
     ```cpp
     QTimeZone::fromSecondsAheadOfUtc( -utcOffset.value() * 15 * 60 )
     ```
     and return `QDateTime(date, time, thatTimeZone)`.  
  4. If `utcOffset` is not present, return `QDateTime(date, time)` (default Qt::LocalTime).

---

## Exceptions / Errors

- **No exceptions are thrown** by this function itself.
- **Invalid `time` value** (e.g. `< 0` or `>= 24*60`) will produce an invalid `QTime`, and therefore an invalid `QDateTime`.  
- If the computed date or time is out of the supported range of `QDate`/`QTime`, the returned `QDateTime` will be invalid.  
- It is the caller’s responsibility to check `result.isValid()` if there is any concern over out‑of‑range inputs.

---

## Usage Examples

### Example 1 — Simple day/time decode (no UTC offset)

```cpp
#include <QDateTime>
#include <optional>

// Base date: 2023‑10‑01 00:00 local time
QDateTime base = QDateTime(QDate(2023, 10, 1), QTime(0, 0));

// Decode differential: same day, 14:30 local time
auto dt = FcbUtil::decodeDifferentialTime(
    base,
    /*day=*/ 0,
    /*time=*/ 14 * 60 + 30,
    /*utcOffset=*/ std::nullopt
);

qDebug() << dt.toString(Qt::ISODate);
// e.g. "2023-10-01T14:30:00"  (local time)
```

### Example 2 — Next‑day and UTC+2 time zone (east of UTC)

```cpp
#include <QDateTime>
#include <optional>

// Base date: 2023‑12‑31 00:00 UTC
QDateTime baseUtc = QDateTime(QDate(2023, 12, 31), QTime(0, 0), Qt::UTC);

// Suppose `utcOffset = -8` quarter‑hours means 8 * 15 min = 120 min **east** of UTC (i.e. +02:00).
// day = +1 (roll into New Year), time = 6:00
auto newYearMorning = FcbUtil::decodeDifferentialTime(
    baseUtc,
    /*day=*/ 1,
    /*time=*/ 6 * 60,
    /*utcOffset=*/ std::optional<int>(-8)
);

qDebug() << newYearMorning.toString(Qt::ISODateWithMs);
// "2024-01-01T06:00:00.000+02:00"
```

### Example 3 — Missing time yields invalid result

```cpp
QDateTime base = QDateTime::currentDateTime();
auto invalidDt = FcbUtil::decodeDifferentialTime(base, 5, std::nullopt, std::nullopt);

Q_ASSERT(!invalidDt.isValid());
```

---

## Notes & Implementation Details

1. **Optional semantics**  
   - If `time` is not specified, the function cannot build a meaningful date‑time and returns an invalid `QDateTime`.  
   - If `utcOffset` is not specified, the returned `QDateTime` uses Qt’s default (local) time spec.

2. **Time encoding**  
   - `time` is always interpreted as **minutes since midnight**  
   - Internally it is converted to seconds (`time.value() * 60`) and added to `QTime(0,0)`.

3. **UTC Offset encoding**  
   - The FCB/ICAO differential format expresses UTC offset in 15‑minute increments _west_ of UTC.  
   - `QTimeZone::fromSecondsAheadOfUtc()` expects a value “seconds _ahead_ of UTC”, so we negate the FCB offset:
     ```cpp
     // FCB: +4 ⇒ 4×15=60 min west ⇒ QTimeZone offset -3600 seconds (UTC-1)
     // FCB: -8 ⇒ -8×15=-120 min west ⇒ QTimeZone offset +7200 seconds (UTC+2)
     QTimeZone tz = QTimeZone::fromSecondsAheadOfUtc(-utcOffset.value() * 15 * 60);
     ```

4. **Range checks**  
   - This function does *not* explicitly clamp or validate the range of `time` or `utcOffset`.  
   - Out‑of‑bounds values propagate through `QDate`/`QTime` and yield invalid results.

5. **Thread safety**  
   - Purely functional; does not modify any static/global state. Thread‐safe as long as Qt’s date/time classes are properly initialized.

---

*Document prepared by the FcbUtil maintenance team. Ensure you link Qt's [QDateTime], [QDate], [QTime], and [QTimeZone] documentation for full reference.*  
```

# decodeDifferentialStartTime

# FcbUtil::decodeDifferentialStartTime

---

## Overview

`decodeDifferentialStartTime` computes a new `QDateTime` by applying a day offset, an optional time-of-day offset (in minutes), and an optional UTC‐zone offset (in 15‑minute increments) to a given base `QDateTime`. This is useful for decoding “differential” start times (for example, as defined in ARINC 424 or other flight‑plan formats) where the actual departure arrival time is expressed relative to a reference date/time.

---

## Declaration

```cpp
#include <QDateTime>
#include <optional>

namespace FcbUtil {
    QDateTime decodeDifferentialStartTime(
        const QDateTime &baseDt,
        int day,
        std::optional<int> time,
        std::optional<int> utcOffset
    );
}
```

---

## Parameters

| Name       | Type                    | Description |
|:----------:|:------------------------|:------------|
| `baseDt`   | `const QDateTime &`     | Reference date/time. The resulting `QDateTime` will be based on `baseDt.date()`. If `baseDt` is invalid, the result will also be invalid. |
| `day`      | `int`                   | Number of days to add to the date part of `baseDt`. Can be positive, zero, or negative. |
| `time`     | `std::optional<int>`    | *Optional* number of minutes after midnight (00:00) to set as the time-of-day. <br>- If provided: `time` &ge; 0 will produce a valid `QTime` at `00:00 + time minutes`. <br>- If not provided (`std::nullopt`): an invalid `QTime` is used (the resulting `QDateTime` is considered “date-only” and `isValid()` will return `false`). |
| `utcOffset`| `std::optional<int>`    | *Optional* offset from UTC in **15‑minute increments**. <br>- If provided: a `QTimeZone` is created via `QTimeZone::fromSecondsAheadOfUtc(-utcOffset × 15 × 60)`. <br>- If not provided: the returned `QDateTime` uses the default `Qt::LocalTime` spec. |

---

## Return Value

**Type:** `QDateTime`

Returns a `QDateTime` constructed as follows:

1. **Date**: `baseDt.date().addDays(day)`
2. **Time**:
   - If `time` is provided: `QTime(0, 0).addSecs((*time) * 60)`
   - Otherwise: an invalid `QTime` (no specific time-of-day)
3. **Time zone**:
   - If `utcOffset` is provided: `QTimeZone::fromSecondsAheadOfUtc(-(*utcOffset) * 15 * 60)`
   - Otherwise: default to `Qt::LocalTime`

> **Note:** If either the date, time, or time zone is invalid or out of range, the resulting `QDateTime::isValid()` will return `false`.

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- Error conditions are represented by invalid Qt types:
  - Invalid `baseDt` ⇒ invalid output.
  - Out‑of‑range day/time values ⇒ invalid `QDate` or `QTime` ⇒ invalid output.
  - Out‑of‑range UTC offset (> ±18 hours) ⇒ invalid `QTimeZone` ⇒ invalid output.
- Always check `QDateTime::isValid()` on the result before use.

---

## Examples

### Example 1: Basic date + time adjustment (no time zone)

```cpp
#include <QDateTime>
#include <iostream>

// Suppose baseDt is 2023‑03‑15 10:30:00 local time
QDateTime baseDt = QDateTime::fromString("2023-03-15T10:30:00", Qt::ISODate);

// Add 2 days, set time to 6:00 (360 minutes after midnight), no UTC offset
QDateTime dt1 = FcbUtil::decodeDifferentialStartTime(baseDt, 2, /*time=*/360, /*utcOffset=*/std::nullopt);

if (dt1.isValid()) {
    std::cout << dt1.toString(Qt::ISODateWithMs).toStdString() << "\n";
    // Output (example): "2023-03-17T06:00:00.000"
}
```

### Example 2: Date-only marker (no explicit time)

```cpp
// Use the same base date
// day = 0, no time ⇒ date-only marker (invalid QTime inside)
QDateTime dt2 = FcbUtil::decodeDifferentialStartTime(baseDt, 0, std::nullopt, std::nullopt);

std::cout << "Date part: " << dt2.date().toString(Qt::ISODate).toStdString() << "\n";
std::cout << "Has valid time? " << std::boolalpha << dt2.time().isValid() << "\n";
// Output:
//   Date part: 2023-03-15
//   Has valid time? false
```

### Example 3: With UTC offset (15‑minute increments)

```cpp
// Base date: 2023‑03‑15 00:00 UTC (we treat it as local for baseDt)
QDateTime baseUtc = QDateTime::currentDateTimeUtc();

// day = 0, time = 12:00 (720 minutes), utcOffset = -4 (i.e. UTC+1 hour)
QDateTime dt3 = FcbUtil::decodeDifferentialStartTime(
    baseUtc,
    0,
    /*time=*/720,
    /*utcOffset=*/std::optional<int>(-4)
);

// This yields a QDateTime at 12:00 local time zone = UTC+1
std::cout << "dt3: " << dt3.toString(Qt::ISODateWithMs) << "\n";
// Example output: "2023-03-15T12:00:00.000+01:00"
```

---

## Notes

- **Time-of-day wrapping:** If `time * 60` seconds exceed 24 hours or is negative, `QTime::addSecs()` will wrap through midnight or produce an invalid time.
- **UTC offset sign convention:**  
  The method negates the provided `utcOffset` when calling `QTimeZone::fromSecondsAheadOfUtc()`. This aligns with ARINC 424 differential encoding, where a positive offset usually indicates an eastward (ahead-of-UTC) zone.
- **Local vs. UTC spec:**  
  - Without `utcOffset`, the returned `QDateTime` uses the default `Qt::LocalTime`.  
  - With `utcOffset`, the returned `QDateTime` uses the explicit `QTimeZone` (i.e. not subject to system DST rules).
- **Validity checks:**  
  Always call `isValid()` on the returned `QDateTime` before relying on its date/time values. Invalid results indicate out‑of‑range or unspecified components.
- **Dependencies:**  
  ```cpp
  #include <QDateTime>
  #include <QTimeZone>
  #include <optional>
  ```
- **Thread safety:**  
  Qt date/time classes are implicitly shared and reentrant. This function does not maintain any global state.

---

*Document version: 1.0*  
*Last updated: 2023‑10‑02*

# decodeDifferentialEndTime

# `decodeDifferentialEndTime`

```cpp
QDateTime FcbUtil::decodeDifferentialEndTime(
    const QDateTime &baseDt,
    int day,
    std::optional<int> time,
    std::optional<int> utcOffset
)
{
    QDate d = baseDt.date().addDays(day);
    QTime t = time
              ? QTime(0, 0).addSecs((*time) * 60)
              : QTime(23, 59, 59);

    if (utcOffset) {
        // utcOffset is in 15-minute increments; negate to match QTimeZone convention
        return QDateTime(
            d,
            t,
            QTimeZone::fromSecondsAheadOfUtc(- (*utcOffset) * 15 * 60)
        );
    }
    // No explicit time zone → uses QDateTime default time spec (typically Qt::LocalTime)
    return QDateTime(d, t);
}
```

---

## Overview

`decodeDifferentialEndTime` computes a new **end** `QDateTime` by:

1. **Offsetting the date** of a given base `QDateTime` by a number of days.
2. **Assigning a time** either from a supplied minute‐offset (since midnight) or, if no time is specified, defaulting to **23:59:59** (the last second of the day).
3. **Optionally** applying a UTC offset (in 15‑minute increments) to the resulting `QDateTime`.

This utility is useful when you need to derive “end‐of‐day” or “specific‐time” markers relative to a reference `QDateTime`, possibly normalized into a particular time zone.

---

## Parameters

| Name         | Type                      | Description |
|--------------|---------------------------|-------------|
| `baseDt`     | `const QDateTime &`       | The **reference** or **baseline** date/time. The resulting date is computed as `baseDt.date()` plus the `day` offset. |
| `day`        | `int`                     | Number of **days** to add to `baseDt.date()`. Can be positive, zero, or negative. |
| `time`       | `std::optional<int>`      | **Optional** minutes‐since‐midnight for the resulting time-of-day. <br/>• If provided, interpreted as minutes past 00:00 of the computed date. <br/>• If not provided, defaults to `23:59:59`. |
| `utcOffset`  | `std::optional<int>`      | **Optional** UTC offset in **15‑minute** blocks. <br/>• If provided, a `QTimeZone` is created via `QTimeZone::fromSecondsAheadOfUtc(-utcOffset*15*60)`. <br/>• If not provided, the returned `QDateTime` uses the default Qt time spec (typically `Qt::LocalTime`). |

---

## Return Value

**Type:** `QDateTime`  

A new `QDateTime` whose:

- **Date** = `baseDt.date().addDays(day)`
- **Time** = either  
  - `QTime(0,0).addSecs(time * 60)` if `time` is present,  
  - or `QTime(23,59,59)` if `time` is absent.
- **Time zone** =  
  - `QTimeZone` constructed from `utcOffset` (if present),  
  - or default/local time spec (if `utcOffset` is absent).

---

## Exceptions / Error Conditions

- The function itself does **not** throw C++ exceptions.
- **Invalid inputs** (e.g., `time` outside the range `0…1439`) may produce an **invalid** `QTime`/`QDateTime`.  
  - It is the caller’s responsibility to ensure `time` is within valid bounds.
- Passing a large positive/negative `day` may exceed Qt’s `QDate` range, resulting in an invalid `QDateTime`.

---

## Examples

### 1. End‐of‐Day Two Days Later (Local Time)

```cpp
#include <QDateTime>
#include <optional>

// Suppose today is 2023-04-10 14:30:00 local time.
QDateTime base = QDateTime::currentDateTime();  // e.g. 2023-04-10 14:30
int dayOffset = 2;                              // two days later
std::optional<int> noTime;                      // will default to 23:59:59
std::optional<int> noUtcOffset;                 // local time spec

QDateTime result = FcbUtil::decodeDifferentialEndTime(
    base,
    dayOffset,
    noTime,
    noUtcOffset
);

// result → 2023-04-12 23:59:59 (in local time)
```

### 2. Specific Time & UTC Offset

```cpp
#include <QDateTime>
#include <optional>

// Base date-time in UTC:
QDateTime baseUtc(QDate(2023, 1, 1), QTime(0, 0), Qt::UTC);

// We want 1 day earlier, at 06:30, with a UTC+01:00 offset
int dayOffset = -1;               // one day back → 2022-12-31
std::optional<int> minutes = 6*60 + 30;  // 6:30 AM = 390 minutes past midnight
std::optional<int> utcOff = 4;    // in 15‑minute blocks: 4*15 = 60 minutes → UTC+1

QDateTime result = FcbUtil::decodeDifferentialEndTime(
    baseUtc,
    dayOffset,
    minutes,
    utcOff
);

// Internally: fromSecondsAheadOfUtc(-4*15*60) = UTC+01:00
// result → 2022-12-31 06:30:00 (+01:00)
```

---

## Notes & Implementation Details

- **Date arithmetic** is done via `QDate::addDays()`. Large offsets may overflow Qt’s `QDate` valid range.
- **Time calculation** uses `QTime::addSecs()`, so the input minutes (`time`) should be in `[0 … 1439]`. Values outside that range may wrap or become invalid.
- When **`time` is absent**, the function explicitly sets the time to the last second of the day (`23:59:59`).
- The **UTC offset** parameter is in **15‑minute increments** to accommodate time zones with quarter‑hour offsets (e.g., Nepal UTC+05:45).
  - A **negative** multiplier is applied inside `fromSecondsAheadOfUtc()`, because Qt expects “seconds ahead of UTC”.
- If **no** `utcOffset` is provided, the returned `QDateTime` does **not** carry a `QTimeZone`; it will default to Qt’s local‐time spec (commonly `Qt::LocalTime`).
- This helper is primarily geared toward “end‐time” computations in scheduling, logging, or message‐expiry contexts where you need a clear date boundary or a zone‑normalized timestamp.

# fromStationIdentifier

# `FcbUtil::fromStationIdentifier`

> **Since:** 1.0  
> **Header:** `FcbUtil.h`  

---

## Overview

`fromStationIdentifier` is a convenience factory method that produces a unified, human‑readable departure‑station identifier string from a document record.  Depending on the specified station code table, it either:

- **Parses and formats a UIC station ID** (numeric or IA5‑encoded) via `stringifyUicStationIdentifier`, or  
- **Falls back** to a generic station stringification (`stringifyStationIdentifier`) while emitting a warning for unhandled code tables.

This allows callers to treat all station‑identifier formats uniformly as `QString`.

---

## Function Signature

```cpp
template <typename T>
[[nodiscard]] static QString fromStationIdentifier(CodeTableTypeT stationCodeTable,
                                                   const T &doc);
```

---

## Template Requirements (`T`)

The template parameter `T` must provide the following members (publicly accessible):

| Member                         | Type             | Description                            |
|--------------------------------|------------------|----------------------------------------|
| `doc.fromStationNumIsSet()`    | `bool`           | Indicates whether the numeric ID is set. |
| `doc.fromStationNum`           | `int`            | The numeric station identifier.       |
| `doc.fromStationIA5`           | `QByteArray`     | The IA5‑encoded station identifier.   |

---

## Parameters

| Name                  | Type                 | Description                                                                                                                                                 |
|:----------------------|:---------------------|:------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `stationCodeTable`    | `CodeTableTypeT`     | An enumeration value indicating which code table governs the station identifier.  If `isUicCode(stationCodeTable)` returns `true`, the UIC path is chosen. |
| `doc`                  | `const T&`          | A document‐style object containing the raw station fields: `fromStationNumIsSet()`, `fromStationNum` and `fromStationIA5`.                                   |

---

## Return Value

**Type:** `QString`

A formatted station identifier string:

- **UIC path** (`isUicCode(stationCodeTable) == true`):  
  Delegates to `stringifyUicStationIdentifier(doc.fromStationNum, doc.fromStationIA5)`, producing `"uic:<identifier>"` or an empty string on invalid input.

- **Fallback path** (all other tables):  
  Emits a Qt warning and then calls  
  `stringifyStationIdentifier(doc.fromStationNumIsSet(), doc.fromStationNum, doc.fromStationIA5)`  
  which returns either the decimal `num` or the IA5 string (Latin‑1), or an empty string if neither is valid.

---

## Error Handling & Logging

- **No exceptions** are thrown.
- If `stationCodeTable` is **not** recognized as a UIC table:
  ```cpp
  qCWarning(Log) << "Unhandled station code table:" << stationCodeTable;
  ```
  A warning is emitted via Qt’s logging system (`qCWarning`), then the fallback stringifier is used.
- Invalid or missing input data (out‑of‑range numbers, wrong IA5 length, etc.) result in an **empty** `QString`.

---

## Examples

Below are two illustrative usage examples.  In both cases, assume a simplified enumeration for code‑table types:

```cpp
//------------------------------------------------------------------------------
// Mock-up of the CodeTableTypeT enum and isUicCode helper
enum class CodeTableTypeT : quint16 {
    Uic           = 1,
    National      = 2,
    Proprietary   = 3
};

inline bool isUicCode(CodeTableTypeT table) {
    return (table == CodeTableTypeT::Uic);
}
```

### Example 1: Formatting a UIC Station (Numeric)

```cpp
#include <QDebug>
#include <QByteArray>
#include "FcbUtil.h"     // Contains fromStationIdentifier, stringifyUicStationIdentifier, stringifyStationIdentifier

// A minimal document type satisfying the requirements:
struct Doc {
    bool fromStationNumIsSet() const { return true; }
    int fromStationNum             = 1234567;     // valid UIC numeric
    QByteArray fromStationIA5      = QByteArray(); // ignored when numeric is valid
};

Doc doc;
QString station = FcbUtil::fromStationIdentifier(CodeTableTypeT::Uic, doc);
qDebug() << station;  // Output: "uic:1234567"
```

### Example 2: Fallback for Non‑UIC with IA5 Code

```cpp
#include <QDebug>
#include <QByteArray>
#include "FcbUtil.h"

// Same Doc struct from Example 1, but numeric flag set to false:
struct Doc2 {
    bool fromStationNumIsSet() const { return false; }
    int fromStationNum             = 0;                          // ignored
    QByteArray fromStationIA5      = QByteArray::fromLatin1("ABC1234");
};

Doc2 doc2;
QString station = FcbUtil::fromStationIdentifier(CodeTableTypeT::National, doc2);
// Emits: [Warning] Unhandled station code table: 2
qDebug() << station;  // Output: "ABC1234"
```

---

## Notes

1. **Dependents**  
   - [`stringifyUicStationIdentifier(int, const QByteArray&)`] handles strict UIC logic (numeric range 1 000 000–9 999 999 or 7‑byte IA5 → `"uic:<id>"`).  
   - [`stringifyStationIdentifier(bool, int, const QByteArray&)`] handles the generic fallback (decimal or IA5).

2. **Thread Safety**  
   Stateless and reentrant; safe for concurrent use once Qt is initialized.

3. **Performance**  
   - The UIC path only performs one check and a single `QString` construction.  
   - The fallback path logs a warning and invokes the generic stringifier; ensure logging is configured to avoid overhead in hot paths.

4. **Empty Result**  
   An empty `QString` signals invalid or missing station data.  Always verify `.isEmpty()` before using the result.

5. **Custom Code Tables**  
   Extend `isUicCode` (or `CodeTableTypeT`) to recognize other UIC‑equivalent tables as needed.

---

## See Also

- [`stringifyUicStationIdentifier(int, const QByteArray&)`]  
- [`stringifyStationIdentifier(bool, int, const QByteArray&)`]  
- `isUicCode(CodeTableTypeT)`  

---

*End of `FcbUtil::fromStationIdentifier` documentation.*

# fromStationIdentifier

```markdown
# FcbUtil::fromStationIdentifier

**Header:** `FcbUtil.h`  
**Since:** 1.0

---

## Overview

`fromStationIdentifier` is a factory method that produces a unified, human‑readable departure‑station identifier string from a document record. It comes in two variants:

1. **Convenience overload** that extracts the code table from `doc.stationCodeTable` and delegates to the core variant.  
2. **Core templated variant** that takes an explicit `stationCodeTable` and a document object.

Depending on whether the code table represents a UIC table (i.e. `isUicCode(stationCodeTable) == true`), the method will:

- **UIC path:** parse and format a UIC station ID (numeric or IA5‑encoded) via `stringifyUicStationIdentifier`, producing `"uic:<identifier>"` or an empty string on invalid input.  
- **Fallback path:** emit a Qt warning for unhandled tables and call `stringifyStationIdentifier`, returning either the decimal number or the IA5 string (Latin‑1), or an empty string if neither is valid.

---

## Function Signatures

```cpp
// Convenience overload: deduce the code‑table from the document
template <typename T>
[[nodiscard]] static QString fromStationIdentifier(const T &doc)
{
    return fromStationIdentifier(doc.stationCodeTable, doc);
}

// Core templated variant: explicit code‑table + document
template <typename T>
[[nodiscard]] static QString fromStationIdentifier(CodeTableTypeT stationCodeTable,
                                                   const T &doc);
```

---

## Template Requirements (`T`)

`T` must publicly provide the following members:

| Member                       | Type        | Description                                  |
| :--------------------------- | :---------- | :------------------------------------------- |
| `doc.stationCodeTable`       | CodeTableTypeT | Code‐table enum value for this station.    |
| `doc.fromStationNumIsSet()`  | bool        | Indicates whether the numeric ID is present. |
| `doc.fromStationNum`         | int         | The numeric station identifier.              |
| `doc.fromStationIA5`         | QByteArray  | The IA5‑encoded station identifier.          |

---

## Parameters

### Convenience Overload

| Name | Type    | Description                                                                 |
| :--- | :------ | :-------------------------------------------------------------------------- |
| doc  | `const T&` | Document object containing both the `stationCodeTable` and raw station fields. |

### Core Variant

| Name                 | Type             | Description                                                                                                                                       |
| :------------------- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| stationCodeTable     | CodeTableTypeT   | Enumeration indicating which station code table to use. If `isUicCode(stationCodeTable)` returns `true`, the UIC formatting path is chosen.       |
| doc                  | `const T&`       | Document object containing raw station fields: `fromStationNumIsSet()`, `fromStationNum` and `fromStationIA5`.                                    |

---

## Return Value

**Type:** `QString`  
A formatted station identifier string:

- **UIC path** (`isUicCode(stationCodeTable) == true`)  
  Delegates to  
  ```cpp
  stringifyUicStationIdentifier(doc.fromStationNum, doc.fromStationIA5);
  ```
  Produces `"uic:<identifier>"` or an empty string on invalid input.

- **Fallback path** (non‑UIC tables)  
  Emits a Qt warning:
  ```cpp
  qCWarning(Log) << "Unhandled station code table:" << stationCodeTable;
  ```
  then calls
  ```cpp
  stringifyStationIdentifier(doc.fromStationNumIsSet(), doc.fromStationNum, doc.fromStationIA5);
  ```
  which returns either the decimal number, the IA5 string, or an empty string if neither is valid.

---

## Error Handling & Logging

- **No exceptions** are thrown.
- If `stationCodeTable` is _not_ recognized as UIC, a Qt warning is emitted via `qCWarning`.
- Invalid, missing or out‑of‑range inputs result in an **empty** `QString`.

---

## Examples

### Example 1: Convenience Overload with UIC Numeric

```cpp
#include <QDebug>
#include <QByteArray>
#include "FcbUtil.h"

// Mocked code‑table enum & helper
enum class CodeTableTypeT : quint16 { Uic = 1, National = 2, Proprietary = 3 };
inline bool isUicCode(CodeTableTypeT t) { return t == CodeTableTypeT::Uic; }

struct Doc {
    CodeTableTypeT stationCodeTable = CodeTableTypeT::Uic;
    bool fromStationNumIsSet() const { return true; }
    int fromStationNum             = 1234567;
    QByteArray fromStationIA5;
};

Doc doc;
QString station = FcbUtil::fromStationIdentifier(doc);
qDebug() << station;  // Output: "uic:1234567"
```

### Example 2: Core Variant with Non‑UIC IA5 Code

```cpp
#include <QDebug>
#include <QByteArray>
#include "FcbUtil.h"

struct Doc2 {
    bool fromStationNumIsSet() const { return false; }
    int fromStationNum             = 0;
    QByteArray fromStationIA5      = QByteArray::fromLatin1("ABC1234");
};

Doc2 doc2;
QString station = FcbUtil::fromStationIdentifier(CodeTableTypeT::National, doc2);
// Emits warning: Unhandled station code table: 2
qDebug() << station;  // Output: "ABC1234"
```

---

## Notes

- **Thread Safety:** Stateless and reentrant; safe for concurrent use once Qt is initialized.  
- **Performance:**  
  - UIC path: single branch + one `QString` construction.  
  - Fallback path: logging overhead plus generic stringifier.  Configure Qt logging appropriately in hot paths.  
- **Empty Result:** An empty `QString` signals invalid or missing data—always verify `.isEmpty()` before use.  
- **Extensibility:** To support additional UIC‑equivalent tables, extend `isUicCode(CodeTableTypeT)` or your `CodeTableTypeT` enum.

---

## See Also

- `stringifyUicStationIdentifier(int, const QByteArray&)`  
- `stringifyStationIdentifier(bool, int, const QByteArray&)`  
- `isUicCode(CodeTableTypeT)`
```


# toStationIdentifier

# `toStationIdentifier`

## Overview
`toStationIdentifier` produces a consistent station identifier string for a single document record by inspecting the station code table being used. If the requested table uses **UIC codes**, it delegates to `stringifyUicStationIdentifier` to generate a `"uic:<identifier>"` string from either the numeric UIC station number or the 7-character IA5 fallback. For all other code tables it logs a warning and falls back to the basic station stringification using `stringifyStationIdentifier`, which prioritizes a numeric value if present or decodes the IA5 bytes otherwise. This helper is useful when you only have a generic "document" type with optional station metadata and need to produce a canonical identifier for display, serialization, or comparisons across code tables.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `stationCodeTable` | `CodeTableTypeT` | The code table enum/value describing how the destination station is encoded. When this value satisfies `isUicCode`, `toStationIdentifier` attempts to produce a UIC-prefixed identifier. |
| `doc` | `const T &` | The document record that supplies station information. The template `T` must expose: <br>• `toStationNum` (int): numeric station identifier <br>• `toStationIA5` (`QByteArray`): 7-byte IA5 fallback <br>• `toStationNumIsSet()` (bool): flag indicating whether the numeric value is explicitly present. |

## Returns
**`QString`** — A string representing the destination station:

- When `stationCodeTable` corresponds to a UIC table, returns the result of `stringifyUicStationIdentifier(doc.toStationNum, doc.toStationIA5)`. This is either `"uic:<7-digit-number>"` or `"uic:<IA5-code>"`, or an empty string when neither source is valid.
- For any other table, emits a warning and returns `stringifyStationIdentifier(doc.toStationNumIsSet(), doc.toStationNum, doc.toStationIA5)`, which is either the numeric identifier (if present) or the IA5 payload interpreted as Latin-1.

## Exceptions / Errors
- This function does **not** throw exceptions.
- If `stationCodeTable` is not recognized as a UIC table, a warning is logged (`qCWarning(Log) << "Unhandled station code table:" << stationCodeTable;`) to aid diagnostics, and the fallback stringification path is used.
- An empty string is returned whenever neither the numeric nor IA5 identifiers are valid for the chosen code table.

## Examples

### Example 1: UIC Table with Numeric ID
```cpp
struct Doc { 
    int toStationNum;
    QByteArray toStationIA5;
    bool toStationNumIsSet() const { return true; }
};

Doc doc { 1234567, QByteArray() };
QString id = FcbUtil::toStationIdentifier(CodeTableType::UIC, doc);
// id == "uic:1234567"
```
When the destination uses UIC codes and the numeric value is set, `toStationIdentifier` delegates to `stringifyUicStationIdentifier`, yielding a prefixed UIC string.

### Example 2: Non-UIC Table with IA5 Fallback
```cpp
struct Doc {
    int toStationNum;
    QByteArray toStationIA5;
    bool toStationNumIsSet() const { return false; }
};

Doc doc { 0, QByteArray::fromLatin1("ABC1234") };
QString id = FcbUtil::toStationIdentifier(CodeTableType::Custom, doc);
// id == "ABC1234"
```
If a non-UIC table is requested, the function logs an “Unhandled station code table” warning and relies on `stringifyStationIdentifier`, returning the IA5 string because `toStationNumIsSet()` is `false`.

## Notes
- The function is `[[nodiscard]]` to encourage callers to handle the returned string (which may be empty when no valid identifier exists).
- UIC handling is strict: it relies on `stringifyUicStationIdentifier` to verify the numeric range (1 000 000–9 999 999) or the exact 7-byte IA5 length, returning an empty string on failure.
- For non-UIC tables, `stringifyStationIdentifier` simply converts a present numeric code using `QString::number()` or decodes IA5 bytes with `QString::fromLatin1()`, without enforcing size constraints.
- Logging via `qCWarning` ensures that unexpected code table values are recorded; make sure the corresponding `Log` category is enabled to observe these warnings.
- Since the method is templated on `T`, you can reuse it for any document-like structure that exposes the required members and signature.

# toStationIdentifier

# `toStationIdentifier`

## Overview
`toStationIdentifier` generates a canonical station identifier string for a document-like record by interpreting how the destination station is encoded based on the provided station code table. When the table corresponds to a UIC table, it delegates to `stringifyUicStationIdentifier` to return a `"uic:<identifier>"` string derived either from the numeric UIC station number or the 7-byte IA5 fallback. For other tables, it logs a warning about the unexpected code table and falls back to `stringifyStationIdentifier`, which prefers the numeric value if available or decodes the IA5 bytes otherwise. This templated helper is useful when you only have a generic document type and need a consistent display or serialization identifier.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `stationCodeTable` | `CodeTableTypeT` | Enum/value describing how the destination station is encoded. If this value satisfies `isUicCode`, the function produces a UIC-prefixed identifier. |
| `doc` | `const T &` | The document record exposing the following: <br>• `toStationNum` (int) – numeric station identifier <br>• `toStationIA5` (`QByteArray`) – 7-byte IA5 fallback <br>• `toStationNumIsSet()` (bool) – indicates whether the numeric identifier is explicitly present. |

## Returns
**`QString`** — A string representing the destination station:

- When `stationCodeTable` corresponds to a UIC table, returns the result of `stringifyUicStationIdentifier(doc.toStationNum, doc.toStationIA5)`, producing either `"uic:<7-digit-number>"`, `"uic:<IA5-code>"`, or an empty string if neither source is valid.
- For other tables, logs a warning and returns `stringifyStationIdentifier(doc.toStationNumIsSet(), doc.toStationNum, doc.toStationIA5)`, which either yields the numeric identifier (if set) or the IA5 payload interpreted as Latin-1.

## Exceptions / Errors
- This function does **not** throw exceptions.
- If `stationCodeTable` is not recognized as a UIC table, a warning is emitted via `qCWarning(Log) << "Unhandled station code table:" << stationCodeTable;`, and the fallback stringification path is used.
- An empty string is returned if neither the numeric nor the IA5 identifier is valid for the selected code table.

## Examples

### Example 1: UIC Table with Numeric Identifier
```cpp
struct Doc {
    int toStationNum;
    QByteArray toStationIA5;
    bool toStationNumIsSet() const { return true; }
};

Doc doc { 1234567, QByteArray() };
QString id = FcbUtil::toStationIdentifier(CodeTableType::UIC, doc);
// id == "uic:1234567"
```
When using a UIC table and the numeric identifier is set, the function returns a UIC-prefixed string via `stringifyUicStationIdentifier`.

### Example 2: Non-UIC Table with IA5 Fallback
```cpp
struct Doc {
    int toStationNum;
    QByteArray toStationIA5;
    bool toStationNumIsSet() const { return false; }
};

Doc doc { 0, QByteArray::fromLatin1("ABC1234") };
QString id = FcbUtil::toStationIdentifier(CodeTableType::Custom, doc);
// id == "ABC1234"
```
For a non-UIC table, a warning is logged and the IA5 string is used because the numeric identifier is not set.

### Example 3: UIC Table with IA5 Fallback
```cpp
struct Doc {
    int toStationNum;
    QByteArray toStationIA5;
    bool toStationNumIsSet() const { return false; }
};

Doc doc { 0, QByteArray::fromLatin1("ABC1234") };
QString id = FcbUtil::toStationIdentifier(CodeTableType::UIC, doc);
// id == "uic:ABC1234"
```
When the UIC numeric value is unavailable but the IA5 fallback is the correct 7-byte length, the function still produces a prefixed UIC identifier via the UIC-specific stringifier.

## Notes
- The method is marked `[[nodiscard]]` to encourage callers to handle the returned value, which may be empty when no valid identifier exists.
- UIC handling is strict: `stringifyUicStationIdentifier` validates numeric range (1 000 000–9 999 999) or exact 7-byte IA5 length; invalid data results in an empty string.
- For non-UIC tables, `stringifyStationIdentifier` converts the numeric code using `QString::number()` when available or decodes IA5 bytes with `QString::fromLatin1()` without additional constraints.
- Logging via `qCWarning` records unexpected code tables; ensure the `Log` category is enabled to view these warnings.
- Because the function is templated on `T`, it can be reused with any document-like type that provides the required members.