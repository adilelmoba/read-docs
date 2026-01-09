# readString

# `IataBcbpSectionBase::readString`

## Overview

`readString` is a convenience method for extracting a substring from the internal raw data buffer (`m_data`) of an IATA BC‑BP (Bar Coded Boarding Pass) section. It safely retrieves a fixed‑length field starting at a given byte offset, trims any leading or trailing whitespace, and returns it as a `QString`. If the requested range exceeds the buffer’s length, an empty string is returned.

---

## Method Signature

```cpp
QString IataBcbpSectionBase::readString(int offset, int length) const;
```

---

## Parameters

| Name    | Type | Description                                                                                 |
|:--------|:-----|:--------------------------------------------------------------------------------------------|
| `offset`| `int`| Zero‑based starting position (in bytes) from which to read the substring within `m_data`.   |
| `length`| `int`| Number of bytes to read from `offset`.                                                      |

---

## Returns

**Type:** `QString`  
**Description:**  
- If `offset + length` is within the bounds of `m_data`, returns the substring of exactly `length` bytes, with both leading and trailing whitespace removed.  
- If the requested range is out of bounds (`offset + length` > `m_data.size()`), returns an empty `QString`.

---

## Exceptions / Error Handling

- This method does **not** throw exceptions.
- Out-of-bounds requests are handled gracefully by returning an empty string.

---

## Examples

Assume `section` is a valid instance of `IataBcbpSectionBase` whose `m_data` has been populated from a boarding pass record.

### Example 1: Reading a Three‑Character Airline Designator

```cpp
// Suppose m_data contains "ABC 123456789..."
int offset      = 0;
int fieldLength = 3;

QString airlineDesignator = section.readString(offset, fieldLength);
qDebug() << "Airline Designator:" << airlineDesignator; 
// Output: "ABC"
```

### Example 2: Reading a Passenger Name Field (20 Bytes Long)

```cpp
// Passenger name field is at byte offset 20 and is fixed-length 20
int offset      = 20;
int fieldLength = 20;

QString passengerName = section.readString(offset, fieldLength);
qDebug() << "Passenger Name:" << passengerName;
// Output might be: "DOE/JOHN           "
// After trimming: "DOE/JOHN"
```

---

## Notes

- Internally, `m_data` is typically a `QByteArray` containing raw BC‑BP data.
- Uses `QByteArray::mid(offset, length)` to extract the raw bytes.
- Uses `QString::trimmed()` to strip leading/trailing whitespace (spaces, tabs, newlines).
- Converting to `QString` via `QByteArray::toString()` preserves UTF‑8 or ASCII encoding.
- If you need to detect missing or invalid fields in the BC‑BP data, check for an empty return value.
- For multibyte character sets or locale‑specific encodings, ensure `m_data` is encoded appropriately before calling this method.

# readNumericValue

```markdown
# `IataBcbpSectionBase::readNumericValue`

```cpp
int IataBcbpSectionBase::readNumericValue(int offset, int length, int base) const;
```

---

## Overview

`readNumericValue` extracts a substring of length `length` from the internal data buffer `m_data` starting at byte/index `offset`, then interprets that substring as an integer in the numeral system specified by `base`. If the requested slice is out of range or cannot be converted, the method returns `0`.

This utility is often used to parse fixed‑width numeric fields from a contiguous data block (for example, flight‑related fields in an IATA BCBP section).

---

## Parameters

| Name    | Type | Description                                                                                                                                          |
|---------|------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `offset`| `int`| Zero‑based starting index into the internal data buffer from which to read the substring.                                                            |
| `length`| `int`| Number of characters (bytes) to extract beginning at `offset`.                                                                                        |
| `base`  | `int`| Numeric base for conversion (commonly between 2 and 36). For example, use `10` for decimal, `16` for hexadecimal, `2` for binary.                      |

---

## Return Value

| Type  | Description                                                                                                 |
|-------|-------------------------------------------------------------------------------------------------------------|
| `int` | The integer value parsed from the substring. Returns `0` if the requested range is invalid or conversion fails. |

---

## Errors & Exceptions

- **Out‑of‑range**: If `offset + length` exceeds `m_data.size()`, no exception is thrown; the method returns `0`.
- **Conversion failure**: If the extracted substring contains invalid digits for the given `base`, `QString::toInt()` fails internally and yields `0`. No exceptions are thrown.
- **Overflow**: Very large values outside the representable range of `int` will also result in `0` (per `QString::toInt` behavior).

---

## Examples

```cpp
#include <QString>
#include <QDebug>

// A minimal subclass to seed m_data for demonstration.
class MySection : public IataBcbpSectionBase {
public:
    MySection(const QString& data) { m_data = data; }
};

int main()
{
    MySection section(QStringLiteral("FLIGHT001234ABCDEF"));

    // Example 1: Read a 6‑digit decimal passenger count or code "001234" → 1234
    int passengerCount = section.readNumericValue(6, 6, 10);
    qDebug() << "Passenger count:" << passengerCount;  // Output: Passenger count: 1234

    // Example 2: Read a 4‑digit hexadecimal value "ABCD" → 43981 (0xABCD)
    int hexValue = section.readNumericValue(12, 4, 16);
    qDebug() << "Hex value:" << hexValue;              // Output: Hex value: 43981

    // Example 3: Out‑of‑range request → returns 0
    int invalidRead = section.readNumericValue(20, 5, 10);
    qDebug() << "Invalid read:" << invalidRead;        // Output: Invalid read: 0

    return 0;
}
```

```cpp
// Example 4: Parsing a binary field (e.g. status flags "1011" → 11)
MySection statusSection(QStringLiteral("STATUS1011END"));
int flags = statusSection.readNumericValue(6, 4, 2);
// flags == 11 (binary 1011)
```

---

## Notes

- **Zero‑based indexing**: `offset` is zero‑based. For the first character in `m_data`, use `offset = 0`.
- **Substring allocation**: Internally uses `QString::mid(offset, length)`, which allocates a temporary `QString`. For extremely performance‑sensitive code, consider manual parsing or in‑place conversion.
- **Signed values**: `QString::toInt()` supports optional leading sign (e.g. `"-42"`). If your field is always unsigned, ensure the data does not include a ‘-’ sign or handle it appropriately.
- **Base limits**: Valid `base` values are 2 through 36. Passing an out‑of‑range base will cause `toInt()` to return `0`.
- **Future improvements**:
  - Return an `std::optional<int>` or a `bool` + output parameter to distinguish “no data” vs. “parsed zero.”
  - Provide overflow detection or use a larger integer type (e.g. `qint64`) for wide numeric ranges.

---
```

# IataBcbpUniqueMandatorySection

# IataBcbpUniqueMandatorySection

Constructor for representing the **unique mandatory section** of an IATA Bar‑Coded Boarding Pass (BCBP) as an immutable view into the raw data string.

---

## Overview

The `IataBcbpUniqueMandatorySection` class encapsulates the portion of a BCBP record that is **mandatory and unique** to each boarding pass. This constructor initializes an instance by taking a non‑owning reference (`QStringView`) to the raw section data. No parsing or validation is performed at this stage—only storage of the underlying text.

---

## Prototype

```cpp
IataBcbpUniqueMandatorySection(QStringView data);
```

---

## Parameters

| Name | Type         | Description                                                                                 |
|------|--------------|---------------------------------------------------------------------------------------------|
| `data` | `QStringView` | A view on the raw mandatory/unique section of the BCBP payload. Must remain valid for the lifetime of this object. |

---

## Returns

This is a constructor; it does not return a value. Upon successful invocation, the instance’s internal member (`m_data`) is set to refer to the passed-in `data`.

---

## Exceptions / Error Handling

- This constructor does **not** perform any checks or throw exceptions.
- **Note**: It is the caller’s responsibility to ensure that `data` indeed contains a valid BCBP mandatory section. No bounds checks or format validations are done here.

---

## Usage Examples

### Example 1: Basic Construction

```cpp
#include <QString>
#include <QStringView>
#include "IataBcbpUniqueMandatorySection.h"

int main()
{
    // Example raw section for an IATA BCBP (simplified)
    QString rawSection = "M1DOE/JOHN           E1234567890  C01Y004A       2307141230";
    // Create a non‑owning view on the raw data
    QStringView view(rawSection);

    // Construct the unique mandatory section object
    IataBcbpUniqueMandatorySection uniqueSection(view);

    // The object now holds a reference to 'rawSection'
    return 0;
}
```

### Example 2: Integrating with a Higher‑Level Parser

```cpp
#include <QString>
#include <QStringView>
#include "IataBcbpUniqueMandatorySection.h"
#include "IataBcbpParser.h"   // Hypothetical parser utility

void processBoardingPass(const QString& bcbpPayload)
{
    // Suppose the first 60 characters are the mandatory unique section:
    QStringView mandatorySectionView = QStringView(bcbpPayload).left(60);

    // Instantiate the unique mandatory section (no copying of data)
    IataBcbpUniqueMandatorySection uniqueSection(mandatorySectionView);

    // Now hand it off to a parser/validator for further interpretation
    BcbpFields fields = IataBcbpParser::parseUniqueMandatorySection(uniqueSection);
    // ... work with parsed fields ...
}

int main()
{
    QString fullPayload = /* scanned data from PDF417 or QR code */;
    processBoardingPass(fullPayload);
    return 0;
}
```

---

## Notes

- **Non‑Owning Reference**  
  The constructor stores a **view** (`QStringView`) into the caller’s data. The original `QString` (or backing buffer) **must** outlive the `IataBcbpUniqueMandatorySection` instance.  
- **No Validation**  
  Input validation (e.g., checking length, format compliance to IATA spec, character ranges) is **not** performed here. Use a dedicated validator or parser after construction if you need to enforce BCBP rules.  
- **Performance**  
  Since no copying of the underlying characters occurs, construction is very lightweight. This design is ideal when building higher‑level parsers that reference overlapping slices of the same string buffer.

---

*End of Documentation*

# isValid

# `IataBcbpUniqueMandatorySection::isValid`

---

## Overview

`isValid()` verifies that the IATA BCBP (Boarding Pass) **unique mandatory section** contains a valid number of flight legs. According to the IATA specification, a boarding‑pass section must list **at least one** but **no more than four** flight segments (legs). This method returns `true` if the internal leg count meets that requirement, and `false` otherwise.

---

## Declaration

```cpp
bool IataBcbpUniqueMandatorySection::isValid() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description       |
|:---------:|:----:|:------------------|
| —         | —    | — (none)          |

---

## Returns

| Return Type | Description                                                                                     |
|:-----------:|:------------------------------------------------------------------------------------------------|
| `bool`      | `true` if the number of legs is between **1** and **4** (inclusive); otherwise, `false`.         |

---

## Exceptions / Errors

This function does **not** throw any exceptions. It performs a simple range check on the result of `numberOfLegs()`.

---

## Examples

### Example 1: Valid section with 2 legs

```cpp
#include "IataBcbpUniqueMandatorySection.h"
#include <iostream>

int main()
{
    IataBcbpUniqueMandatorySection section;
    section.parseFromRawData("...");  // Suppose this sets up 2 legs internally

    if (section.isValid())
        std::cout << "The boarding pass section is valid.\n";
    else
        std::cout << "Invalid boarding pass section!\n";

    return 0;
}
```

**Expected output:**
```
The boarding pass section is valid.
```

---

### Example 2: Invalid section with 0 or 5 legs

```cpp
#include "IataBcbpUniqueMandatorySection.h"
#include <cassert>

void testZeroLegs()
{
    IataBcbpUniqueMandatorySection section;
    // No legs added, numberOfLegs() == 0
    assert(section.isValid() == false);
}

void testFiveLegs()
{
    IataBcbpUniqueMandatorySection section;
    // Manually simulate five legs
    for (int i = 0; i < 5; ++i)
        section.addLeg(...);

    assert(section.numberOfLegs() == 5);
    assert(section.isValid() == false);
}

int main()
{
    testZeroLegs();
    testFiveLegs();
    return 0;
}
```

---

## Notes

- **Internal call**:  
  `isValid()` relies on the private or protected helper `numberOfLegs()`, which returns the current leg count.
- **Range enforcement**:  
  The valid range (1–4 inclusive) is mandated by the IATA Bar Coded Boarding Pass specification.
- **Const correctness**:  
  Marked `const`, this method does not modify any member variables.
- **Thread safety**:  
  Caller must ensure that no other thread is modifying the section’s legs concurrently (no internal locking).

---

*End of documentation.*

# IataBcbpUniqueConditionalSection

# IataBcbpUniqueConditionalSection

---

## Overview

`IataBcbpUniqueConditionalSection` is a utility class that extracts and stores the **Unique Conditional Section** from a raw IATA Bar Coded Boarding Pass (BCBP) data string.  
It enforces a minimum‐length check and then truncates the input to exactly the size defined by the BCBP standard (i.e. `MinimumUniqueConditionalSize + fieldSize()`).

---

## Constructor

```cpp
explicit IataBcbpUniqueConditionalSection(QStringView data);
```

### Parameters

| Name   | Type         | Description                                                                 |
| ------ | ------------ | --------------------------------------------------------------------------- |
| `data` | `QStringView`| Raw BCBP data payload containing (or potentially containing) the unique conditional section. |

### Returns

This is a constructor; it does **not** return a value.

### Exceptions / Error Handling

- **No exceptions are thrown** by this constructor.
- If the input `data.size()` is **less** than `MinimumUniqueConditionalSize`, the constructor returns early and the internal storage (`m_data`) remains empty.  
  Callers should verify the result by checking whether the instance’s data is empty.

### Behavior

1. **Validation**  
   If `data.size() < MinimumUniqueConditionalSize`, abort initialization (the object remains in a “null” or empty state).
2. **Assignment**  
   Otherwise, assign the entire `data` to the internal member `m_data`.
3. **Truncation**  
   Immediately truncate `m_data` to the first  
   `MinimumUniqueConditionalSize + fieldSize()`  
   characters, which exactly matches the length of the unique conditional section as defined by the IATA specification.

---

## Examples

### Example 1: Valid BCBP Data

```cpp
#include "IataBcbpUniqueConditionalSection.h"
#include <QDebug>

int main()
{
    // Imagine MinimumUniqueConditionalSize == 10, fieldSize() == 5 => total == 15
    QString rawBcbp = "ABCDEFGHIJKLMNO"   // 15 chars or more
                       "PQRSTUVWXYZ..."; // additional payload

    IataBcbpUniqueConditionalSection section(rawBcbp);
    if (!section.data().isEmpty()) {
        qDebug() << "Extracted unique conditional section:"
                 << section.data();  // prints "ABCDEFGHIJKLMNO"
    }
    return 0;
}
```

### Example 2: Too-Short Input

```cpp
#include "IataBcbpUniqueConditionalSection.h"
#include <cassert>

int main()
{
    // Input shorter than MinimumUniqueConditionalSize (e.g. < 10)
    QString shortData = "HELLO";
    IataBcbpUniqueConditionalSection section(shortData);

    // Since data was too short, internal m_data remains empty
    assert(section.data().isEmpty());
    return 0;
}
```

---

## Notes

- **Constants**  
  - `MinimumUniqueConditionalSize`: the smallest number of characters required for a valid unique conditional section header.  
  - `fieldSize()`: a member function returning the airline‐specific conditional payload length appended after the header.
- **Internal Storage**  
  - `m_data` (typically a `QString`) holds the truncated unique conditional section or remains empty on invalid input.
- **Efficiency**  
  Uses `QStringView` to avoid unnecessary copies until truncation is confirmed.
- **Validation**  
  Always verify the resulting `data()` (or check `isEmpty()`) to determine if parsing succeeded.
- **Thread Safety**  
  Instances are not inherently thread–safe; synchronize externally if using across threads.

# isValid

# `isValid`

## Overview
`isValid` is a validation helper within the `IataBcbpUniqueConditionalSection` class that ensures the issue date information embedded in the section data conforms to expected formatting and value constraints. Specifically, it validates that the issue date characters (when present) are numeric or a single blank placeholder and that the derived day-of-year value does not exceed the maximum of 366.

## Parameters
This method takes **no parameters**; it operates on the internal state of the `IataBcbpUniqueConditionalSection` instance.

## Returns
- **Type:** `bool`
- **Description:** Returns `true` if either the stored data is too short to contain the issue date or, when the issue date is present, it is composed only of digits (or a single allowed blank placeholder) and the computed day-of-year value is within the valid range (1–366). Returns `false` if any of these conditions fail.

## Exceptions/Errors
- **None:** The method does not throw exceptions or produce error codes. It performs purely local validation and returns a boolean flag.

## Examples

### Example 1: Valid issue date
```cpp
IataBcbpUniqueConditionalSection section(/* initialized with data containing a valid issue date */);
if (section.isValid()) {
    // Proceed with processing; the issue date segment is numeric and within day 1-366.
}
```

### Example 2: Invalid issue date due to invalid characters
```cpp
IataBcbpUniqueConditionalSection section(/* data with non-digit characters in the issue date */);
if (!section.isValid()) {
    // Reject or log: issue date contains invalid characters (non-digit and not the blank placeholder).
}
```

## Notes
- The method only performs validation when the underlying buffer (`m_data`) contains at least 11 characters, which is the minimum length required to include the issue date substring (positions 8 through 10).
- Validation of the issue date consists of two checks:
  1. Each character must be either a digit or the `_L1` blank placeholder (`' '`), and
  2. The numeric day-of-year value obtained via `dayOfIssue()` must not exceed 366.
- If the section does not contain enough data to hold an issue date, the method assumes there is nothing to validate and returns `true`.
- This design allows partial data (e.g., during incremental parsing) to bypass strict checks until enough data is present.

# dateOfIssue

## `dateOfIssue`

### Overview
Calculates the ticket’s date of issue from the encoded fields stored in the `IataBcbpUniqueConditionalSection`, using the supplied context date to resolve the decade ambiguity inherent in the IATA BCBP encoding schema. If the encoded data is incomplete or invalid, the function returns an invalid `QDate`. Otherwise, it reconstructs the `QDate` by combining the encoded day and year offsets with the nearest decade that matches the context date.

### Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `contextDate` | `const QDateTime &` | The reference date that provides the current year and decade context. This date is used to infer which decade the encoded year belongs to so that the resulting `QDate` remains close to the time of processing.

### Returns
`QDate` – The calculated date of issue assembled from the stored day-of-issue and year-of-issue fields. If the internal data is incomplete (`m_data.size() < 11`) or the day value is invalid (`dayOfIssue() <= 0`), the function returns a null/invalid `QDate`. Otherwise, it returns the resolved `QDate` that falls within the appropriate decade relative to `contextDate`.

### Exceptions/Errors
- None. This function does not throw exceptions but will return a default-constructed (invalid) `QDate` when the underlying encoded data is insufficient or malformed.

### Examples

#### Example 1: Normal case within the current decade
```cpp
QDateTime contextDate(QDate(2023, 5, 15), QTime(0, 0));
auto issueDate = section.dateOfIssue(contextDate);
// Suppose dayOfIssue() == 120, yearOfIssue() == 5.
// Computed year = 2020 + 5 = 2025, day index = 119.
// Resulting date: 2025-04-30 (depending on leap years/days).
```
This resolves to a `QDate` within the 2020–2029 decade because 2025 is not greater than the current year 2023.

#### Example 2: Encoded year would fall in a future decade
```cpp
QDateTime contextDate(QDate(2023, 5, 15), QTime(0, 0));
auto issueDate = section.dateOfIssue(contextDate);
// Suppose dayOfIssue() == 50, yearOfIssue() == 6.
// Computed year = 2020 + 6 = 2026.
// Since 2026 > 2023, the function subtracts 10 years, yielding 2016 and the corresponding day.
```
This ensures the issued date remains in the recent past instead of jumping ahead beyond the reference year.

### Notes
- The function relies on `dayOfIssue()` and `yearOfIssue()` helpers (presumably part of the same class) that decode the day index (1-based) and year offset (0–9) from the ticket data.
- It checks for sufficient encoded data (`m_data.size() >= 11`) and rejects a negative/zero day index by returning an invalid `QDate`.
- The year is computed using the formula `contextYear - (contextYear % 10) + yearOfIssue()` to anchor the encoded year within the same decade as the context date. If that results in a year *after* the context year, the code subtracts 10 years to keep the issue date in the recent past.
- The `TODO` comment inside the function suggests that the condition `year > contextDate.date().year()` might need reconsideration—possibly to compare the final date `d` against the full `contextDate` rather than only the year component.
- Because the method returns a `QDate`, callers should verify the returned date (`date.isValid()`) before use.

# IataBcbpRepeatedMandatorySection

```markdown
# IataBcbpRepeatedMandatorySection

## Overview

`IataBcbpRepeatedMandatorySection` represents one “repeated mandatory section” of an IATA Bar‑Coded Boarding Pass (BCBP) data stream. In the IATA BCBP specification, after the fixed‐length mandatory section, certain fields can repeat (passenger name, passenger type, etc.). This class captures the raw data slice for one such repetition, deferring detailed parsing and validation to higher‑level logic or accessor methods.

---

## Constructor

```cpp
IataBcbpRepeatedMandatorySection::IataBcbpRepeatedMandatorySection(QStringView data);
```

### Parameters

| Name | Type         | Description                                                                                                                        |
|------|--------------|------------------------------------------------------------------------------------------------------------------------------------|
| data | `QStringView` | A view onto the raw substring for one repeated mandatory section in the BCBP data stream. This is a **shallow copy**; the lifetime of the underlying string must outlive this object. |

### Return Value

This is a constructor; it initializes an instance of `IataBcbpRepeatedMandatorySection`. There is no return value.

### Exceptions / Error Handling

- This constructor does **not** perform any format validation on `data`.  
- No exceptions are thrown directly.  
- Any validation, bounds‐checking or parsing errors should be handled by the calling code or accessor methods.

---

## Usage Examples

### Example 1: Basic Instantiation from a Full String

```cpp
#include "IataBcbpRepeatedMandatorySection.h"

// Suppose fullData holds the entire BCBP payload string,
// and we know the byte range [offset, length) for one repeated section.
QString fullData = "M1DOE/JOHN           E1234567890ABC...";  
int offset = 3;     // start of passenger name block
int length = 30;    // length of this repeated section

QStringView sectionView = QStringView(fullData).mid(offset, length);
IataBcbpRepeatedMandatorySection section(sectionView);

// Later, call section.parsePassengerName() or similar...
```

### Example 2: Inline Literal or StringView without Copy

```cpp
#include "IataBcbpRepeatedMandatorySection.h"

// When you already have a QStringView or literal segment:
QStringView rawSegment = "SMITH/ALICE            045";  
IataBcbpRepeatedMandatorySection section(rawSegment);

// Since we used QStringView, no QString copy was made.
// Accessors will interpret rawSegment as needed.
```

---

## Notes

- **Shallow Copy / Lifetime**  
  `QStringView` holds a non-owning view into another QString (or string literal). Ensure the original QString/string outlives instances of `IataBcbpRepeatedMandatorySection`.  

- **No Immediate Parsing**  
  This constructor only stores the raw data view. Actual field‑level parsing (e.g., extracting seat number, passenger name, document type) should be performed via dedicated methods or helpers in this class or in a related parser module.  

- **Performance**  
  Using `QStringView` avoids unnecessary memory allocations and copies, which is important when processing many repeated sections in a high‑throughput environment (e.g., scanning multiple boarding passes).  

- **Thread Safety**  
  Instances are not inherently thread‐safe if multiple threads share and mutate the underlying QString. If you need concurrent parsing or inspection, clone the data into thread-local structures or synchronize access to the original buffer.
```

# isValidAirportCode

```markdown
# `isValidAirportCode`

---

## Overview

`isValidAirportCode` is a utility function that determines whether a given string consists **exclusively** of uppercase alphabetic characters. It is typically used to validate airport codes (e.g., IATA codes), ensuring that the input contains only letters in the range `A`–`Z` (though note it will accept any Unicode letter in its uppercase form).

---

## Function Signature

```cpp
static bool isValidAirportCode(QStringView s);
```

---

## Parameters

| Name | Type           | Description                                                                                     |
|------|----------------|-------------------------------------------------------------------------------------------------|
| `s`  | `QStringView`  | A view into the text to validate. This can be any contiguous sequence of characters (string).  |

---

## Returns

| Type   | Description                                                                                           |
|--------|-------------------------------------------------------------------------------------------------------|
| `bool` | Returns `true` if **every** character in `s` is an uppercase letter (according to `QChar::isLetter()` and `QChar::isUpper()`). Returns `false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw any exceptions. It performs a simple character‑by‑character check and relies on standard Qt and C++ facilities:

- No bounds checks or allocations are performed beyond those already managed by `QStringView`.
- No locale or I/O errors can occur.
- If `s` is empty, the function returns `true` (vacuously, since there are no invalid characters).

---

## Examples

### Example 1: Valid 3‑Letter IATA Code

```cpp
#include <QStringView>
#include <QDebug>

// ...
QStringView code1 = QStringView("SFO");
bool ok1 = isValidAirportCode(code1);
qDebug() << code1 << "is valid?" << ok1;  // Output: "SFO is valid? true"
```

### Example 2: Invalid Code Containing Digits or Lowercase

```cpp
#include <QStringView>
#include <QDebug>

// ...
QStringView code2 = QStringView("L4X");
QStringView code3 = QStringView("lon");

bool ok2 = isValidAirportCode(code2);  // false: contains digit '4'
bool ok3 = isValidAirportCode(code3);  // false: contains lowercase letters

qDebug() << code2 << "is valid?" << ok2;  // Output: "L4X is valid? false"
qDebug() << code3 << "is valid?" << ok3;  // Output: "lon is valid? false"
```

### Example 3: Empty String

```cpp
#include <QStringView>
#include <QDebug>

// ...
QStringView emptyCode = QStringView("");
bool okEmpty = isValidAirportCode(emptyCode);
qDebug() << "Empty code is valid?" << okEmpty;  // Output: "Empty code is valid? true"
```

---

## Notes

- **Length is not enforced**: The function does **not** check or restrict the length of the airport code. If you need to enforce a specific length (e.g., exactly 3 characters for IATA codes), you should add an explicit length check before or after calling this function.
- **Unicode letters**: `QChar::isLetter()` accepts letters from any script (Latin, Greek, Cyrillic, etc.). If you need to restrict to ASCII letters (`A`–`Z`), consider checking `c.unicode() >= 'A' && c.unicode() <= 'Z'` instead of using `isLetter()`.
- **Performance**: Uses `std::all_of` and a simple lambda, resulting in a single-pass O(n) check with minimal overhead.
- **Static linkage**: Because the function is declared `static`, it has internal linkage in its translation unit. If you want to expose it more broadly, remove `static` or move it into a shared utility namespace/class.
```

# isValid

```markdown
# `IataBcbpRepeatedMandatorySection::isValid`

---

## Overview

`isValid` is a validator method of the `IataBcbpRepeatedMandatorySection` class. It ensures that the underlying binary/ASCII representation stored in `m_data` satisfies the structural constraints defined by the IATA Bar Coded Boarding Pass (BCBP) specification for a repeated mandatory section. This validation makes sure the payload is large enough, that both origin and destination airport codes are valid, that the departure day field contains only digits or spaces, and that the day-of-flight value is within the allowed range.

---

## Parameters

This method takes **no** explicit parameters. It operates on the internal state of the `IataBcbpRepeatedMandatorySection` instance (primarily the `m_data` buffer) and is marked `const`, meaning it does not modify any member variables.

---

## Returns

| Type   | Description |
|--------|-------------|
| `bool` | Returns `true` if and only if: <br>1. `m_data` contains at least `RepeatedMandatoryMinimalViableSize` bytes, <br>2. The 3-byte origin and destination airport codes (at offsets 7 and 10, respectively) consist of valid uppercase alphabetic characters, <br>3. The departure day field (bytes 21–23) contains only digits or space characters, and <br>4. The computed day-of-flight value is between `0` and `366` inclusive. Returns `false` otherwise. |

---

## Exceptions / Errors

This method does **not** throw exceptions. It performs simple length checks, character inspections, and numeric comparisons based on the in-memory `QString`/`QStringView` data; all operations are safe under normal circumstances. If `RepeatedMandatoryMinimalViableSize` is larger than `m_data.size()`, the method short-circuits and returns `false` before attempting any further access.

---

## Examples

### Example 1: Valid Repeated Mandatory Section

```cpp
IataBcbpRepeatedMandatorySection section;
section.setData("Example..."); // assume this fills m_data with a correctly formatted string
if (section.isValid()) {
    qDebug() << "The repeated mandatory section is valid.";
}
```

*Explanation*: The method returns `true` when the buffer contains valid airport codes (e.g., “JFK” and “LAX”), a numeric day-of-flight string, and a day number ≤ 366.

### Example 2: Invalid Section Due to Malformed Day Field

```cpp
IataBcbpRepeatedMandatorySection section;
section.setData("...XYZ...123..."); // day field contains non-digit characters or invalid day number
if (!section.isValid()) {
    qDebug() << "Invalid repeated mandatory section detected.";
}
```

*Explanation*: This returns `false` because bytes 21–23 are required to be digits or spaces only, and the day-of-flight must be 366 or less. Any deviation triggers validation failure.

---

## Notes

- **Fixed-field offsets**: The method assumes the origin and destination airport codes reside at offsets `7` and `10` respectively, each spanning 3 characters. These offsets are fixed by the BCBP layout.
- **Airport code validation**: Calls `isValidAirportCode` for both codes, ensuring they contain only uppercase alphabetic characters.
- **Day field semantics**: The characters at offsets `21`–`23` must be digits or spaces. This check accommodates right-aligned numeric strings padded with spaces.
- **Day-of-flight limit**: The `dayOfFlight()` helper (not shown here) must return a positive integer no greater than `366`; otherwise, the method returns `false`.
- **Minimum size guard**: `RepeatedMandatoryMinimalViableSize` is a compile-time constant ensuring the buffer is large enough to contain all required fields before indexing into it.
- **Early exit**: The method uses short-circuit evaluation so that once any subcheck fails, it immediately returns `false` without evaluating the remaining conditions.

```

# dateOfFlight

# `dateOfFlight`

## Overview
`dateOfFlight` determines the actual calendar date of a flight based on a stored day-of-year value and a provided contextual date. It is useful when the booking or data structure only contains the day-of-year relative to the start of a year, and the method needs to resolve that to a concrete `QDate`, taking into account whether the desired day has already occurred in the current calendar year.

The method ensures that:
- If the stored day is not set (negative), an invalid `QDate` is returned.
- The computed date defaults to the same calendar year as `contextDate` unless that date would chronologically precede the context, in which case it is assumed to fall in the following year.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `contextDate` | `const QDateTime&` | Reference date/time used to determine whether the calculated flight date should belong to the current year or the next. Typically represents the date the ticket was issued or the request was made. |

## Returns
| Type | Description |
| ---- | ----------- |
| `QDate` | The resolved date of the flight. Returns an invalid `QDate` if the day-of-flight value is unset or negative. Otherwise, returns the date either in the year of `contextDate` or the following year if the computed date would otherwise fall before `contextDate`. |

## Exceptions / Errors
- This function does not throw exceptions.
- If `dayOfFlight()` returns a value less than `1`, an invalid `QDate` (`{}`) is returned to signal that no flight date has been configured.

## Examples

### Example 1: Flight in the same year
```cpp
// Suppose the context date is May 15, 2024, and the flight is scheduled for the 200th day of the year.
QDateTime contextDate(QDate(2024, 5, 15));
QDate flightDate = iataSection.dateOfFlight(contextDate); // If dayOfFlight() == 200
// flightDate == QDate(2024, 7, 18)
```

### Example 2: Flight rolls over to next year
```cpp
// Context date is December 20, 2024, but the stored day-of-year is 50.
// Since day 50 (Feb 19) has already passed in 2024, the flight must be Feb 19, 2025.
QDateTime contextDate(QDate(2024, 12, 20));
QDate flightDate = iataSection.dateOfFlight(contextDate); // If dayOfFlight() == 50
// flightDate == QDate(2025, 2, 19)
```

## Notes
- The implementation assumes `dayOfFlight()` returns a 1-based day-of-year value. Internally, it is converted to a 0-based index (`day - 1`) for use with `QDate::addDays`.
- If the computed date (`d`) falls before the provided `contextDate`, the year is incremented to ensure the flight date lies in the future relative to the context.
- The method relies on Qt’s `QDate` arithmetic for year roll-over handling, which seamlessly accommodates leap years when computing the final date.
- No validation is performed on the provided `contextDate`; ensure it represents the appropriate reference moment when invoking this method.

# IataBcbpRepeatedConditionalSection

# IataBcbpRepeatedConditionalSection Constructor

```cpp
IataBcbpRepeatedConditionalSection::IataBcbpRepeatedConditionalSection(QStringView data)
{
    if (data.size() < 2) {
        return;
    }
    m_data = data;
    m_data = data.left(conditionalFieldSize() + 2);
}
```

---

## Overview

The `IataBcbpRepeatedConditionalSection` constructor parses and stores a single repeated‐conditional section from an IATA Bar‑Coded Boarding Pass (BCBP) data stream. According to the IATA standard, each repeated‑conditional section begins with a two‑character length indicator (ASCII digits), followed by that many characters of actual conditional data. This constructor:

1. **Validates** that at least two bytes (the length indicator) are present.  
2. **Extracts** the two‑digit length (via `conditionalFieldSize()`).  
3. **Slices** the input to exactly `(length indicator) + 2` characters, storing the result in `m_data`.  

If the input is too short (fewer than two characters), the constructor leaves the object in an “empty” state.

---

## Signature

```cpp
explicit IataBcbpRepeatedConditionalSection(QStringView data);
```

| **Parameter** | **Type**      | **Description**                                                                                     |
| ------------- | ------------- | --------------------------------------------------------------------------------------------------- |
| `data`        | `QStringView` | A view onto the raw BCBP repeated‑conditional section data. Must contain at least two characters.   |

---

## Returns

This is a **constructor**, so it does not return a value. Instead, it initializes the internal member:

```cpp
QStringView m_data;
```

After construction, `m_data` will contain:
- An empty view if the input was too short (`data.size() < 2`), or
- A view of the first `conditionalFieldSize() + 2` characters of the original input.

---

## Exception Safety

- **No exceptions** are thrown by this constructor.
- If `data.size() < 2`, construction simply returns early, leaving `m_data` empty.
- If the declared section length (parsed by `conditionalFieldSize()`) exceeds the actual input length, `data.left(n)` in Qt will safely return the entire available string—no out‑of‑bounds access occurs.

---

## Examples

### Example 1 – Parsing a Well‑Formed Section

```cpp
#include <QDebug>
#include <QStringView>

// Suppose the first two digits "05" indicate that 5 bytes of conditional data follow.
QString rawSection = "05HELLOXYZ...";
IataBcbpRepeatedConditionalSection section(rawSection);

// section.data() == "05HELLO"
qDebug() << section.data();  // Output: "05HELLO"
```

### Example 2 – Handling Insufficient Input

```cpp
#include <cassert>
#include <QStringView>

// Input shorter than 2 characters → invalid/empty section
QString rawSection = "A";  
IataBcbpRepeatedConditionalSection section(rawSection);

// section.data() is empty
assert(section.data().isEmpty());
```

### Example 3 – Non‑Numeric Length Indicator

```cpp
#include <QDebug>
#include <QStringView>

// A non‑numeric length indicator yields conditionalFieldSize() == 0 (or implementation‑defined).
// In this scenario, only the two‑byte length indicator is returned.
QString rawSection = "XXPAYLOAD";
IataBcbpRepeatedConditionalSection section(rawSection);

// section.data() == "XX"
qDebug() << section.data();  // Output: "XX"
```

---

## Notes & Implementation Details

- **Length Extraction**  
  The two‑character length indicator is parsed by `conditionalFieldSize()`, which typically interprets the first two ASCII digits of `m_data` as an integer.
  
- **Redundant Assignment**  
  The line `m_data = data;` is immediately overridden by `m_data = data.left(…);`. It can be safely removed without changing behavior.

- **QStringView Semantics**  
  - `QStringView` is a non‑owning, read‑only view. No deep copies of the string data are made.  
  - After construction, `m_data` simply points into the original `data` buffer. Ensure that the lifetime of the original string exceeds that of this object.

- **Safety on Over‑Length**  
  If `conditionalFieldSize() + 2` exceeds `data.size()`, Qt’s `QStringView::left()` automatically clamps to `data.size()`, avoiding out‑of‑range access.

- **Threading**  
  Instances of this class are safe to move between threads **only if** the underlying character buffer referenced by `QStringView` remains valid.

---

### See Also

- **`conditionalFieldSize()`** – Parses the first two characters of `m_data` into an integer.  
- **Qt Documentation: [`QStringView::left()`](https://doc.qt.io/qt-5/qstringview.html#left)** – Returns a view of the leftmost `n` characters.

---

*End of documentation.*

# IataBcbpSecuritySection

# `IataBcbpSecuritySection::IataBcbpSecuritySection`

## Overview
Constructs a `IataBcbpSecuritySection` instance by parsing and normalizing a raw IATA BCBP security section encoded as text. This constructor first validates that the provided data buffer is at least as long as the minimum allowed security section; if not, construction aborts and the section stays empty. When the input buffer is sufficiently large, the constructor stores the data and trims it to the length dictated by the current bitvector `size()` plus `MinimumSecuritySectionSize`, ensuring that only the expected portion of the buffer is retained.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `data` | `QStringView` | Input text representing the raw security section. The constructor uses this view directly; no copying occurs unless trimming is required. |

## Returns
Constructors do not return values. On success, the `IataBcbpSecuritySection` instance owns a normalized view of the security section; on failure (input too short), the object remains in its default-constructed, empty state.

## Exceptions / Errors
This constructor does **not** throw exceptions. Any failure is expressed through returning early when `data.size()` is below `MinimumSecuritySectionSize`, leaving the object empty. No other error states exist.

## Examples

### Example 1: Valid security section
```cpp
QString rawSection = "ABC123..."; // assume length >= MinimumSecuritySectionSize
IataBcbpSecuritySection section(rawSection);

if (section.isValid()) {
    // Process security information safely knowing the view is complete.
}
```
This example demonstrates constructing the section with sufficient data so the constructor stores and trims the buffer according to `size()` + `MinimumSecuritySectionSize`.

### Example 2: Too-short input fails gracefully
```cpp
QString shortData = "X"; // deliberately shorter than MinimumSecuritySectionSize
IataBcbpSecuritySection section(shortData);

// Since the constructor returned early, the section is empty.
assert(section.empty());
```
When the input buffer does not meet the minimum size requirement, the constructor leaves the object empty without throwing.

## Notes
- `MinimumSecuritySectionSize` defines the smallest valid security section; inputs smaller than this are ignored.
- The constructor references `size()` (from `BitVectorView`) when trimming data, which depends on the currently interpreted bit vector; therefore, the stored data length equals `size()` + `MinimumSecuritySectionSize`, ensuring alignment with the expected bit layout.
- Because it uses `QStringView`, the constructor avoids copying the source data unless trimming is necessary; the view remains valid only as long as the original string remains alive.
- No dynamic memory allocation beyond existing `QStringView` semantics is performed by this constructor.
- This constructor assumes that any requisite validation beyond minimum length (such as checksum or format verification) occurs elsewhere.