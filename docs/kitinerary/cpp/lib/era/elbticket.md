# segment1

# `ELBTicket::segment1`

```cpp
ELBTicketSegment ELBTicket::segment1() const
```

---

## Overview

The `segment1` method extracts the first logical segment of an ELB ticket. It returns an `ELBTicketSegment` object initialized to reference the current ticket (`*this`) and to start reading at a fixed byte‐offset of **49**. Call this when you need to parse or examine the first portion of a ticket (for example, the client IP, load‑balancer markers, or other header fields).

---

## Parameters

This method takes **no parameters**.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | This is a `const` member function and does not accept any external parameters. |

---

## Returns

| Type                   | Description                                                                                                 |
|------------------------|-------------------------------------------------------------------------------------------------------------|
| `ELBTicketSegment`     | An `ELBTicketSegment` instance whose `m_ticket` member is set to the current `ELBTicket` and `m_offset` is set to 49. |

---

## Exceptions / Errors

This function **does not** throw any exceptions and has no error conditions. It performs a simple value‐type copy and offset assignment.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "ELBTicket.h"
#include "ELBTicketSegment.h"

// Assume ticket has already been parsed or populated elsewhere.
ELBTicket ticket = ELBTicket::parseFromBuffer(buffer, length);

// Retrieve and inspect the first segment
ELBTicketSegment seg1 = ticket.segment1();
std::cout << "Segment 1 starts at offset: " << seg1.offset() << "\n";
processSegmentData(seg1);
```

### Example 2: Method Chaining in a Pipeline

```cpp
#include <vector>

// A function that returns a fully built ELBTicket
ELBTicket buildTicket(const std::vector<uint8_t>& rawData);

void analyzeFirstSegment(const std::vector<uint8_t>& rawPacket)
{
    // Build the ticket and immediately grab segment1 in one expression
    ELBTicketSegment firstSeg = buildTicket(rawPacket).segment1();

    // Now you can directly work with the first segment
    if (firstSeg.validateHeaders()) {
        firstSeg.extractHeaderFields();
    }
}
```

---

## Notes

- **Fixed Offset**: The hard‐coded offset value of `49` bytes is derived from the ELB ticket format specification and indicates where the first logical sub‐block begins. If the ticket format ever changes, this constant must be updated accordingly.
- **Immutability**: Being a `const` method, `segment1()` does not modify the original `ELBTicket` object.
- **Lightweight Copy**: Only a small `ELBTicketSegment` struct is returned by value, making this method efficient and safe to call multiple times.
- **Related Methods**: There are analogous methods for other segments (e.g., `segment2()`, `segment3()`, etc.) that set different offsets based on the ticket layout. Ensure you pick the correct segment for your parsing needs.

# segment2

```markdown
# `ELBTicket::segment2`

---

## Overview

Retrieves the second segment of an ELB ticket.  
Internally, this method constructs an `ELBTicketSegment` at a hard‑coded byte offset (85) within the ticket buffer. If the resulting segment is valid, it is returned; otherwise, an empty (invalid) `ELBTicketSegment` is returned.

---

## Declaration

```cpp
ELBTicketSegment ELBTicket::segment2() const;
```

---

## Parameters

This method takes no parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type         | Description                                                                                           |
|---------------------|-------------------------------------------------------------------------------------------------------|
| `ELBTicketSegment`  | The second segment of the ticket if it is valid; otherwise, a default-constructed (invalid) segment. |

---

## Exceptions / Error Handling

- This function **does not** throw exceptions.
- If the segment at offset 85 is out of bounds or otherwise invalid, the method returns a default-constructed `ELBTicketSegment`, whose `isValid()` will return `false`.

---

## Examples

### Example 1: Basic usage

```cpp
#include "ELBTicket.h"
#include "ELBTicketSegment.h"

int main()
{
    ELBTicket ticket = /* assume we have a populated ELBTicket instance */;

    // Attempt to extract the second segment
    ELBTicketSegment seg2 = ticket.segment2();

    if (seg2.isValid()) {
        std::cout << "Second segment successfully retrieved (offset = "
                  << seg2.offset() << ").\n";
        // Further processing on seg2...
    } else {
        std::cout << "Second segment is invalid or out of bounds.\n";
    }

    return 0;
}
```

### Example 2: Chaining segment extraction

If you need to compare or process multiple segments in sequence:

```cpp
#include "ELBTicket.h"
#include "ELBTicketSegment.h"

void processTicket(const ELBTicket& ticket)
{
    // Extract segment #2
    auto secondSeg = ticket.segment2();

    // Only proceed if the segment is valid
    if (!secondSeg.isValid()) {
        throw std::runtime_error("ELBTicket: Unable to retrieve second segment.");
    }

    // For illustration, print raw data from the segment
    std::vector<uint8_t> rawData = secondSeg.data();
    std::cout << "Segment #2 raw data (hex): ";
    for (auto byte : rawData) {
        std::printf("%02X ", byte);
    }
    std::cout << "\n";

    // ... further decryption/validation logic ...
}
```

---

## Notes

- **Hard‑coded offset**  
  The offset `85` is baked into this method, corresponding to the start of the second ticket segment in the ELB ticket layout. Changing the ticket format requires updating this offset.

- **Validity Check**  
  The method relies on `ELBTicketSegment::isValid()` to ensure the offset and length do not exceed the underlying ticket buffer. If `isValid()` fails, a default-constructed (empty) segment is returned.

- **No side‑effects**  
  The method is `const`‑qualified and does not mutate the `ELBTicket` object.

- **Thread safety**  
  As long as the underlying `ELBTicket` instance is not being modified concurrently, `segment2()` is thread‑safe for read‑only access.

---

*Generated by [Your Name], Expert Software Engineer*  
*Last updated: YYYY‑MM‑DD*
```

# emissionDate

```markdown
# `ELBTicket::emissionDate`

---

## Overview

The `emissionDate` method reconstructs the full calendar date on which a ticket was issued, based on a compact “year‐of‐decade” and “day‐of‐year” encoding stored in the ticket object. Given a reference date/time (`contextDate`), it aligns the ticket’s one‐digit year (0–9) to the correct decade and then computes the actual `QDate` by adding the stored day‐of‐year offset. If the naive reconstruction would place the emission date in a future year (relative to `contextDate`), the algorithm rolls back one decade to stay consistent with a past issuance.

---

## Prototype

```cpp
QDate ELBTicket::emissionDate(const QDateTime &contextDate) const;
```

---

## Parameters

| Name           | Type             | Description                                                                                                                                       |
| -------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contextDate`  | `const QDateTime&` | A reference date/time used to determine which decade the ticket’s stored “year‐of‐decade” belongs to. Only the calendar year portion is considered. |

---

## Returns

**Type:** `QDate`  
**Description:**  
The fully resolved emission date. If the stored `year()` or `emissionDay()` values are out of valid ranges (e.g. `year()` not in 0–9, `emissionDay()` < 1 or > 365/366), the returned `QDate` may be invalid. You can verify validity by calling `QDate::isValid()` on the result.

---

## Exceptions / Error Handling

This function does **not** throw C++ exceptions. Internally it uses `QDate` constructors and `QDate::addDays()`, neither of which throw. However, invalid input values will yield an invalid `QDate` rather than a runtime exception:

- If `year()` is not in [0…9], the computed year may lie outside QDate’s supported range.
- If `emissionDay()` is outside the 1…365 (or 366 in leap years) range, the resulting date may be invalid.

Always check the returned `QDate` with `QDate::isValid()` if there is any doubt about input consistency.

---

## Detailed Description & Implementation Notes

1. **Decade‐Alignment**  
   ```cpp
   const int currentYear = contextDate.date().year();
   const int decadeStart = currentYear - (currentYear % 10);
   const int y = decadeStart + year();  
   ```
   - `year()` is assumed to be an integer in [0…9], representing the offset within the decade.
   - `decadeStart` is the first year of the decade containing `contextDate`.

2. **Build a Day‐Of‐Year Offset**  
   ```cpp
   // Day-of-year is 1-based, so subtract 1 to feed into addDays()
   const QDate candidate = QDate(y, 1, 1).addDays(emissionDay() - 1);
   ```

3. **Future‐Date Correction**  
   If the reconstructed year `y` falls strictly **after** the context year, subtract one decade to ensure the emission date is not in the “future” relative to `contextDate`:
   ```cpp
   if (y > currentYear) {
       return QDate(y - 10, 1, 1).addDays(emissionDay() - 1);
   }
   return candidate;
   ```

---

## Usage Examples

### Example 1: Emission Date Within the Current Decade

```cpp
#include <QDateTime>
#include <cassert>

// Suppose ELBTicket is already defined with year() and emissionDay() setters.
ELBTicket ticket;
ticket.setYear(3);         // ticket::year() returns 3
ticket.setEmissionDay(128);

QDateTime context(QDate(2023, 5, 20), QTime(0, 0));
QDate emission = ticket.emissionDate(context);

// Calculation steps:
//   currentYear    = 2023
//   decadeStart    = 2023 - (2023 % 10) = 2020
//   y              = 2020 + 3 = 2023 (<= 2023 → use this year)
//   emissionDay    = 128 → Jan 1 + 127 days = May 8, 2023

assert(emission.isValid());
assert(emission == QDate(2023, 5, 8));
```

### Example 2: Emission Date Rolls Back a Decade

```cpp
#include <QDateTime>
#include <cassert>

ELBTicket ticket;
ticket.setYear(4);         // ticket::year() returns 4
ticket.setEmissionDay(200);

QDateTime context(QDate(2023, 8, 15), QTime(12, 0));
QDate emission = ticket.emissionDate(context);

// Calculation steps:
//   currentYear    = 2023
//   decadeStart    = 2020
//   y              = 2020 + 4 = 2024 (> 2023 → roll back 10 years)
//   corrected year = 2024 - 10 = 2014
//   emissionDay    = 200 → Jan 1, 2014 + 199 days = July 19, 2014

assert(emission.isValid());
assert(emission == QDate(2014, 7, 19));
```

---

## Notes & Considerations

- **Leap Years**: `QDate` natively handles leap-year logic when you construct January 1 of a given year and then call `addDays()`.
- **Validity Checks**: Since neither `year()` nor `emissionDay()` is validated by this method, callers should ensure:
  - `0 <= year() <= 9`
  - `1 <= emissionDay() <= 365` (or 366 if leap-year handling is intended elsewhere)
- **Time Component Ignored**: Only the calendar date portion of `contextDate` is used. The time-of-day (hours, minutes, seconds) has no effect on the result.
- **Range Limits**: `QDate` supports years in the range −4713 to 9999. If the computed year `y` (or `y − 10`) exceeds this range, the returned date will be invalid.

---

### See Also

- [`QDate` Class Reference](https://doc.qt.io/qt-5/qdate.html)
- [`QDateTime` Class Reference](https://doc.qt.io/qt-5/qdatetime.html)
- [`QDate::addDays(int days)`](https://doc.qt.io/qt-5/qdate.html#addDays)
```


# validFromDate

# `ELBTicket::validFromDate`

## Overview
`validFromDate` computes the first moment (start of day) when a ticket becomes valid, relative to a supplied `contextDate`. It derives the candidate year from the ticket’s reconstructed emission date (via `emissionDate(contextDate)`), then applies the ticket’s `beginValidityDay()` within that year. If the validity period begins earlier in the calendar year than the emission day, it rolls the year forward by one to ensure the ticket does not become valid before it was emitted.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `contextDate` | `const QDateTime &` | Reference date/time used to anchor the ticket’s encoded year. Only the calendar date portion is considered. |

## Returns

**Type:** `QDateTime`  
**Description:**  
The start-of-day `QDateTime` representing when the ticket first becomes valid. The result is computed by selecting January 1 of the resolved year (either the emission year or the subsequent year) and adding `beginValidityDay() - 1` days. The returned `QDateTime` is normalized to `00:00:00` via `QDate::startOfDay()`.

## Exceptions / Error Handling

This method does **not** throw C++ exceptions. However, invalid ticket data can yield an invalid `QDateTime`:

- If `emissionDate(contextDate)` yields an invalid `QDate` (due to an out-of-range year or day), the year used to compute validity will also be invalid.
- If `beginValidityDay()` is outside the valid range (typically 1…365/366), the resulting date may be invalid.

Always verify the returned `QDateTime` by calling `isValid()` if the ticket data may be corrupted.

## Examples

### Example 1: Validity Begins Later in the Emission Year

```cpp
QDateTime context(QDate(2023, 4, 10), QTime(12, 0));

ELBTicket ticket;
ticket.setYear(3);              // Emission year resolves to 2023 within context
ticket.setEmissionDay(120);     // Emitted on the 120th day (April 30, 2023)
ticket.setBeginValidityDay(180); // Validity starts on the 180th day (June 29, 2023)

QDateTime validFrom = ticket.validFromDate(context);

// Since beginValidityDay (180) >= emissionDay (120), the same year is used.
assert(validFrom == QDateTime(QDate(2023, 6, 29), QTime(0, 0)));
```

### Example 2: Validity Begins in the Following Year

```cpp
QDateTime context(QDate(2023, 9, 5), QTime(8, 30));

ELBTicket ticket;
ticket.setYear(3);               // Emission year resolves to 2023
ticket.setEmissionDay(280);      // Emitted on the 280th day
ticket.setBeginValidityDay(50);  // Validity starts on the 50th day of a year

QDateTime validFrom = ticket.validFromDate(context);

// Since beginValidityDay (50) < emissionDay (280), validity rolls to the next calendar year.
assert(validFrom == QDateTime(QDate(2024, 2, 19), QTime(0, 0)));
```

## Notes

- Reuses `emissionDate(contextDate)` to determine the appropriate year within the ticket’s encoded decade.
- If the validity period starts before the emission day (e.g., tickets valid from January when emitted in July), the function advances the year by one to prevent the ticket from becoming valid before it was issued.
- The final `QDate` is converted to `QDateTime` at midnight via `startOfDay()` so that time-of-day semantics are reset.
- Date arithmetic is handled by `QDate::addDays()` and `QDate::addYears()`, which themselves account for leap years. However, invalid input values still produce invalid dates rather than throwing.
- Returned `QDateTime` is in the local calendar and does not carry timezone adjustments; it mirrors Qt’s default `QDateTime` behavior.

# validUntilDate

# `ELBTicket::validUntilDate`

---

## Overview

Reconstructs the terminal date (at start of day) on which a ticket remains valid, based on its internal “day‐of‐year” fields and a given reference date.  
Internally, this function:

1. Determines the ticket’s **emission year** by calling `emissionDate(contextDate)`.
2. Builds a base `QDate` set to January 1 of that year.
3. Advances the year if the validity window begins **before** the emission day.
4. Advances the year again if the validity window ends **before** it begins (i.e., it wraps into a subsequent year).
5. Offsets from January 1 by `(endValidityDay() - 1)` days and converts to a `QDateTime` at the start of that day.

This ensures the computed validity end date correctly handles year‐crossings and respects the ticket’s encoded day‐of‐year ranges.

---

## Prototype

```cpp
QDateTime ELBTicket::validUntilDate(const QDateTime &contextDate) const;
```

---

## Parameters

| Name            | Type                   | Description                                                                                                               |
| --------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `contextDate`   | `const QDateTime &`    | Reference date/time used to (re)construct the emission date’s decade and drive year‑adjustments for the validity window. Only the calendar date portion is used; the time component is ignored. |

---

## Returns

**Type:** `QDateTime`  
**Description:**  
A `QDateTime` at the **start of day** (`00:00:00`) for the ticket’s **end‐of‐validity** date. If any of the internal day‑of‑year fields (`emissionDay()`, `beginValidityDay()`, `endValidityDay()`) or the reconstructed emission date are out of a valid range, the returned `QDateTime` may be invalid. Check validity with `QDateTime::isValid()`.

---

## Exceptions / Error Handling

This function does **not** throw C++ exceptions. Internally it uses `QDate` constructors and `QDate::addYears()`/`addDays()`, none of which throw. Instead:

- Invalid or out‑of‑range input (e.g. `emissionDay()`, `beginValidityDay()` or `endValidityDay()` not in 1…365/366) yields an invalid `QDate` → invalid `QDateTime`.
- If the reconstructed year exceeds `QDate`’s supported range (−4713…9999), the result will likewise be invalid.

Always verify the return value with `QDateTime::isValid()` when input consistency is uncertain.

---

## Detailed Description & Implementation Notes

```cpp
QDateTime ELBTicket::validUntilDate(const QDateTime &contextDate) const
{
    // 1) Start with Jan 1 of the emission year
    QDate d(emissionDate(contextDate).year(), 1, 1);

    // 2) If validity start is before emission → shift the validity window into the next calendar year
    if (beginValidityDay() < emissionDay()) {
        d = d.addYears(1);
    }

    // 3) If validity end is before validity start → it wraps into yet another year
    if (endValidityDay() < beginValidityDay()) {
        d = d.addYears(1);
    }

    // 4) Move from Jan 1 by (endValidityDay - 1) days and convert to start‐of‐day QDateTime
    return d.addDays(endValidityDay() - 1).startOfDay();
}
```

- **`emissionDate(contextDate)`** returns the full `QDate` on which the ticket was issued (see [ELBTicket::emissionDate](#) for details).
- `beginValidityDay()`, `endValidityDay()`, and `emissionDay()` are 1‑based day‑of‑year values.
- `QDate::addYears()` and `addDays()` automatically handle leap years.

---

## Usage Examples

### Example 1: Validity Ends in the Same Calendar Year

```cpp
#include <QDateTime>
#include <cassert>

ELBTicket ticket;
ticket.setYear(3);               // emissionDate will resolve to year 2023 in this example
ticket.setEmissionDay(100);      // 100th day → April 10
ticket.setBeginValidityDay(120); // 120th day → May 1
ticket.setEndValidityDay(150);   // 150th day → May 30

QDateTime context(QDate(2023, 4, 10), QTime(9, 30));
QDateTime validUntil = ticket.validUntilDate(context);

// Emission:      2023-04-10
// beginValidity: day 120 (May 1) ≥ day 100 (Apr 10) → same year
// endValidity:   day 150 (May 30) ≥ day 120 → same year
// Result:        2023-05-30 00:00:00

assert(validUntil.isValid());
assert(validUntil == QDateTime(QDate(2023, 5, 30), QTime(0, 0)));
```

---

### Example 2: Validity Begins Next Year but Ends in That Year

```cpp
#include <QDateTime>
#include <cassert>

ELBTicket ticket;
ticket.setYear(3);                // emissionDate → 2023
ticket.setEmissionDay(300);       // 300th day → Oct 27
ticket.setBeginValidityDay(50);   // 50th day → Feb 19
ticket.setEndValidityDay(100);    // 100th day → Apr 10

QDateTime context(QDate(2023, 10, 27), QTime(8, 0));
QDateTime validUntil = ticket.validUntilDate(context);

// Emission:      2023-10-27
// beginValidity: day 50 (Feb 19) <  day 300 → shift to Jan 1, 2024
// endValidity:   day 100 > day 50   → stays in 2024
// Result:        2024-04-10 00:00:00

assert(validUntil.isValid());
assert(validUntil == QDateTime(QDate(2024, 4, 10), QTime(0, 0)));
```

---

### Example 3: Validity Spans Two Year Boundaries

```cpp
#include <QDateTime>
#include <cassert>

ELBTicket ticket;
ticket.setYear(5);                // emissionDate → 2025
ticket.setEmissionDay(200);       // 200th day → July 19
ticket.setBeginValidityDay(100);  // 100th day → Apr 10 (before emission → next year)
ticket.setEndValidityDay(50);     //  50th day → Feb 19 (before begin → another year)

QDateTime context(QDate(2025, 7, 19), QTime(14, 0));
QDateTime validUntil = ticket.validUntilDate(context);

// Emission:      2025-07-19
// beginValidity: day 100 < day 200 → shift to Jan 1, 2026
// endValidity:   day 50 < day 100   → shift to Jan 1, 2027
// Result:        2027-02-19 00:00:00

assert(validUntil.isValid());
assert(validUntil == QDateTime(QDate(2027, 2, 19), QTime(0, 0)));
```

---

## Notes & Considerations

- **Leap‐Year Handling**  
  All leap‐year logic is natively managed by `QDate` when you construct a year’s January 1 and call `addDays()`.  

- **Input Validation**  
  This method does **not** validate the ranges of:
  - `year()` (should be 0…9)
  - `emissionDay()` (1…365/366)
  - `beginValidityDay()` (1…365/366)
  - `endValidityDay()` (1…365/366)  
  Invalid values produce an invalid `QDateTime`.

- **Time Component**  
  The returned `QDateTime` is always set to the start of day (`00:00:00`). The time part of `contextDate` has no effect.

- **Range Limits**  
  `QDate` supports years −4713…9999. If the computed year (or year+1/+2) falls outside this range, the result will be invalid.

---

## See Also

- [ELBTicket::emissionDate](#)  
- [`QDate::addYears(int)`](https://doc.qt.io/qt-5/qdate.html#addYears)  
- [`QDate::addDays(int)`](https://doc.qt.io/qt-5/qdate.html#addDays)  
- [`QDateTime::startOfDay()`](https://doc.qt.io/qt-5/qdatetime.html#startOfDay)  
- [`QDateTime::isValid()`](https://doc.qt.io/qt-5/qdatetime.html#isValid)  
- [QDate Gregorian Calendar Reference](https://doc.qt.io/qt-5/qdate.html)  

# rawData

# `ELBTicket::rawData()`

Retrieves the raw ticket payload as a UTF‑8–decoded `QString`.

---

## Overview

The `rawData()` method returns the internally stored raw data buffer (`m_data`) decoded from UTF‑8 into a Qt `QString`. This is useful when you need to inspect or manipulate the textual content of a ticket in a human‑readable form.

---

## Syntax

```cpp
QString ELBTicket::rawData() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| —         | —    | —           |

---

## Returns

| Return Type | Description |
| ----------- | ----------- |
| `QString`   | The contents of `m_data` interpreted as a UTF‑8 string. Invalid UTF‑8 sequences (if any) are replaced with the Unicode replacement character (U+FFFD). |

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- Any invalid or malformed UTF‑8 byte sequences in `m_data` are gracefully handled by `QString::fromUtf8()`, which inserts the standard replacement character (�) for unsupported byte sequences.

---

## Examples

### Example 1: Simple retrieval and debug print

```cpp
#include <QDebug>
#include "ELBTicket.h"

void printTicketRawData(const ELBTicket& ticket)
{
    // Retrieve the raw UTF‑8 data as a QString
    QString text = ticket.rawData();
    qDebug() << "Ticket raw data:" << text;
}
```

### Example 2: Using the raw data for string comparison

```cpp
#include <QDebug>
#include "ELBTicket.h"

bool containsKeyword(const ELBTicket& ticket, const QString& keyword)
{
    // Get the raw data
    QString content = ticket.rawData();
    // Perform case‑insensitive search
    return content.contains(keyword, Qt::CaseInsensitive);
}

int main()
{
    ELBTicket ticket;
    // ... (ticket is loaded/populated somewhere here) ...

    if (containsKeyword(ticket, "CONFIDENTIAL")) {
        qDebug() << "Warning: Ticket contains the keyword CONFIDENTIAL";
    }
}
```

---

## Notes

- **Immutable Access**: Marked `const`, so calling `rawData()` does not modify the `ELBTicket` instance.
- **UTF‑8 Decoding**: Uses `QString::fromUtf8(m_data)`:
  - If `m_data` is a `QByteArray`, all bytes are decoded according to the UTF‑8 standard.
  - Invalid sequences are replaced by U+FFFD (�), ensuring no exceptions or crashes.
- **Performance**: Decoding happens on each call; if you need repeated access, consider storing the result:
  ```cpp
  static QString cached = ticket.rawData();
  ```
- **Thread Safety**: This method is thread‑safe as long as no other thread mutates the same `ELBTicket` object concurrently.
- **Cross‑Platform**: Relies solely on Qt APIs, so behavior is consistent across supported platforms (Windows, macOS, Linux, etc.).

---

*End of documentation for `ELBTicket::rawData()`*

# readString

```markdown
# ELBTicket::readString

Extracts a UTF‑8 encoded substring from the internal binary buffer (`m_data`) of an `ELBTicket`.  
Given a byte offset and a byte length, it returns the decoded string or an empty `QString` if the requested range is invalid.

---

## Overview

The `readString` method reads `len` bytes starting at byte offset `start` from the private `m_data` buffer and decodes them as UTF‑8 into a `QString`.  
If the requested range lies outside the bounds of `m_data`, it will safely return an empty string rather than causing a buffer overrun.

```cpp
QString ELBTicket::readString(int start, int len) const
{
    if (m_data.size() <= start + len) {
        return {};
    }

    return QString::fromUtf8(m_data.constData() + start, len);
}
```

---

## Parameters

| Name    | Type  | Description                                                                                   |
|---------|-------|-----------------------------------------------------------------------------------------------|
| `start` | `int` | Zero‑based byte offset in `m_data` where reading begins. Must be ≥ 0.                         |
| `len`   | `int` | Number of bytes to read and decode from that offset. Must be ≥ 0.                             |

---

## Return Value

**Type:** `QString`

- Returns the UTF‑8 decoded substring of length `len` bytes starting at offset `start` in `m_data`.
- Returns an empty `QString` if `(start + len) >= m_data.size()`.

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- If `(start + len) >= m_data.size()`, it returns an empty `QString` to prevent buffer over‑reads.
- Passing negative values for `start` or `len` leads to undefined behavior (pointer underflow). Callers **must** ensure both are non‑negative.

---

## Examples

### Example 1: Basic Extraction

Read a 10‑byte UTF‑8 string from offset 5:

```cpp
ELBTicket ticket = /* ... initialize or load your ticket ... */;
int offset = 5;
int length = 10;

QString result = ticket.readString(offset, length);
if (!result.isEmpty()) {
    qDebug() << "Extracted string:" << result;
} else {
    qWarning() << "Invalid range:" << offset << "+" << length << "bytes";
}
```

### Example 2: Reading a Tail‑End Description

Assume the last 20 bytes of `m_data` contain a UTF‑8 description:

```cpp
ELBTicket ticket = /* ... */;
int totalSize = ticket.payloadSize();        // Hypothetical method returning m_data.size()
int descLength = 20;
int descOffset = totalSize - descLength;

QString description = ticket.readString(descOffset, descLength);
if (!description.isEmpty()) {
    qDebug() << "Ticket description:" << description;
} else {
    qWarning() << "Failed to read description field";
}
```

---

## Notes

- Internally, this method uses `QString::fromUtf8(const char* str, int size)`, decoding exactly `len` bytes.
- **Byte‑based length**: `len` refers to raw bytes, **not** Unicode code points or `QChar` length.
- If `len` cuts through a multi‑byte UTF‑8 sequence, invalid/incomplete bytes are replaced with the Unicode replacement character (U+FFFD).
- The boundary check `if (m_data.size() <= start + len)` also rejects the case `start + len == m_data.size()`. In other words, you cannot read exactly up to the end of the buffer without subtracting one byte.
- For optimal performance, avoid redundant calls: `QString::fromUtf8(...)` performs a single allocation and decode pass.
```

# readNumber

```markdown
# ELBTicket::readNumber

```cpp
int ELBTicket::readNumber(int start, int len) const;
```

---

## Overview

`readNumber` extracts a substring of length `len` from the internal byte buffer (`m_data`), starting at offset `start`, and converts that substring—interpreted as an ASCII‐encoded decimal number—into an `int`. If the requested range lies outside the buffer bounds, the method returns `-1` as an error sentinel.

---

## Declaration

```cpp
int readNumber(int start, int len) const;
```

---

## Parameters

| Name   | Type | Description                                                     |
| ------ | ---- | --------------------------------------------------------------- |
| `start`| `int`| Zero‑based index in `m_data` where the decimal substring begins. |
| `len`  | `int`| Number of bytes to read and convert to an integer.               |

---

## Return Value

- **Type:** `int`
- **Description:**
  - On success, returns the parsed decimal value of the `len`‐byte substring.
  - Returns `-1` if the range `[start, start + len)` is out of bounds of `m_data`.

---

## Errors / Exceptions

- **Out‑of‑bounds access:**  
  No exception is thrown. The function simply returns `-1` if `start + len` exceeds `m_data.size()`.
- **Conversion failure (non‑numeric data):**  
  Internally uses `QByteArrayView::toInt()`, which returns `0` on a conversion error (e.g. if the bytes are not all digits or are out of the `int` range).  
  - If you need to distinguish a conversion failure from a legitimate zero, consider using `toInt(bool *ok, int base)` in a custom implementation.
- **No C++ exceptions** are propagated by this method.

---

## Usage Examples

### Example 1: Basic numeric extraction

```cpp
#include <QByteArray>
#include "ELBTicket.h"  // assume this header declares ELBTicket

int main()
{
    // Suppose m_data = "20211231ABCD"
    ELBTicket ticket(QByteArray("20211231ABCD"));

    // Read the year (first 4 bytes: "2021")
    int year = ticket.readNumber(0, 4);      // returns 2021

    // Read the month (next 2 bytes: "12")
    int month = ticket.readNumber(4, 2);     // returns 12

    // Read the day   (next 2 bytes: "31")
    int day   = ticket.readNumber(6, 2);     // returns 31

    return 0;
}
```

### Example 2: Out‑of‑range and non‑numeric handling

```cpp
#include <QByteArray>
#include "ELBTicket.h"

int main()
{
    ELBTicket ticket(QByteArray("X9Y8"));

    // Range check: start=2, len=5 -> goes beyond buffer end, returns -1
    int oob = ticket.readNumber(2, 5);       // returns -1

    // Conversion check: bytes [0..1] = "X9" -> non‑numeric prefix => toInt() -> 0
    int mixed = ticket.readNumber(0, 2);     // returns 0

    return 0;
}
```

---

## Notes & Implementation Details

1. **Boundary check logic**  
   ```cpp
   if (m_data.size() <= start + len) {
       return -1;
   }
   ```
   - This guard prevents out‑of‑bounds reads.  
   - **Off‑by‑one**: When `start + len == m_data.size()`, this check still returns `-1`, even though a zero‑based read of `[start ... size-1]` would be valid. Adjust if you need to allow exactly-to-the-end reads.

2. **Conversion via `QByteArrayView`**  
   ```cpp
   return QByteArrayView(m_data.constData() + start, len).toInt();
   ```
   - Leading zeros are dropped (e.g. `"07"` → `7`).
   - Only ASCII digits (and an optional leading `+`/`-`) are recognized.
   - On conversion failure or overflow/underflow, `toInt()` returns `0`. No exception is thrown.

3. **Negative indices or lengths**  
   - The function does _not_ explicitly guard against negative `start` or `len`. Supplying negative values may lead to undefined behavior.

4. **Qt Version**  
   - `QByteArrayView` is available since Qt 6.1. For earlier Qt versions, you may adapt the code to use `QByteArray::mid()` or `QString::mid()`.

---

*Document generated on* YYYY‑MM‑DD  
*Last reviewed by* Your Name  
```



# maybeELBTicket

# `ELBTicket::maybeELBTicket`

Determine whether a raw data buffer **may** represent a valid E‑LB ticket by performing a quick, preliminary sanity check on its size and signature byte.

---

## Overview

`ELBTicket::maybeELBTicket` is a lightweight, fast check to rule out obviously invalid data buffers before performing more expensive or detailed parsing/validation. It ensures that the incoming `QByteArray` is at least 85 bytes long and that its first byte matches the expected ticket‐type signature `'e'`.  

This function does **not** fully validate or parse the ticket; it only provides a quick “yes/no” hint as to whether the data might be an E‑LB ticket.

---

## Declaration

```cpp
bool ELBTicket::maybeELBTicket(const QByteArray &data);
```

---

## Parameters

| Name | Type                   | Description                                                                 |
|:----:|:-----------------------|:----------------------------------------------------------------------------|
| data | `const QByteArray &`   | The raw byte buffer to inspect. This buffer is expected to contain the entire ticket payload. |

---

## Returns

| Type   | Description                                                                                                 |
|:------:|:------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if `data` is at least 85 bytes long **and** the first byte is the character `'e'`.<br>`false` otherwise. |

---

## Error Handling / Exceptions

- This function does **not** throw any exceptions.
- It relies on short‐circuit evaluation of `&&` to avoid out‑of‑bounds access:
  1. It first checks `data.size() >= 85`.
  2. Only if the size check passes does it inspect `data[0]`.
- If `data.size()` is less than 85, the function simply returns `false` without accessing `data[0]`.

---

## Examples

### Example 1: Simple Usage

```cpp
#include <QByteArray>
#include <QFile>
#include <QDebug>

// ... assume ELBTicket class is available ...

QFile file(":/tickets/ticket.bin");
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Failed to open ticket file.";
    return;
}

QByteArray rawData = file.readAll();
if (ELBTicket::maybeELBTicket(rawData)) {
    qDebug() << "This data might be an E‑LB ticket. Proceeding to full parse...";
    // e.g. ELBTicket ticket = ELBTicket::fromData(rawData);
} else {
    qDebug() << "Not a valid E‑LB ticket (preliminary check failed).";
}
```

### Example 2: Quick Programmatic Check

```cpp
#include <QByteArray>
#include <QDebug>

int main() {
    QByteArray tooShort = QByteArray(10, 'e');      // only 10 bytes long
    QByteArray wrongSig = QByteArray(100, 'x');     // 100 bytes but first byte != 'e'
    QByteArray goodData = QByteArray(85, '\0');
    goodData[0] = 'e';                              // correct signature

    qDebug() << ELBTicket::maybeELBTicket(tooShort); // prints: false
    qDebug() << ELBTicket::maybeELBTicket(wrongSig); // prints: false
    qDebug() << ELBTicket::maybeELBTicket(goodData); // prints: true

    return 0;
}
```

---

## Notes

- **Minimum size**: The function uses `>= 85` as the lower bound. This threshold must match the **minimum** ticket length defined by the E‑LB ticket specification.
- **Signature byte**: The literal `'e'` is used as the first‐byte signature. If the ticket format ever evolves (e.g., selects a different magic byte or requires a longer magic header), this check should be updated accordingly.
- **Short‑circuit safety**: By ordering the logical `&&` check as `data.size() >= 85 && data[0] == 'e'`, we guarantee no out‑of‑bounds access on `data[0]`.
- **Preliminary filter**: This function is not a substitute for full structural validation or cryptographic verification. It merely weeds out the majority of invalid inputs to save processing time in downstream parsing routines.

# parse

# `ELBTicket::parse`

## Overview

`ELBTicket::parse` performs a thorough validation of a raw `QByteArray` and, if the data represents a valid E‑LB ticket, returns a fully constructed `ELBTicket`. This function goes beyond the quick preliminary `maybeELBTicket()` check by enforcing multiple content invariants—ASCII-only payload, known barcode version, sane sequence number values, embedded timestamp digits, and a valid first segment—before accepting the data. It is designed to be tolerant of trailing content (e.g., signed variants) while still rejecting malformed or unrelated data.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `data` | `const QByteArray &` | The raw byte buffer that is expected to contain the entire serialized E‑LB ticket payload. This buffer is validated in place; no copies of the payload are made unless the data successfully parses.

## Returns

| Type | Description |
|------|-------------|
| `std::optional<ELBTicket>` | Returns a populated `ELBTicket` upon successful validation. If any validation step fails (non-ASCII bytes, invalid control digit, incorrect barcode version, wrong sequence ordering, missing timestamp digits, etc.), the function returns an empty `std::optional`, indicating that the input is not a recognized or trusted E‑LB ticket.

## Exceptions / Errors

- The function does **not** throw exceptions.
- All validation failures are silently reported by returning an empty `std::optional`, allowing callers to decide how to handle invalid data.
- `maybeELBTicket()` (called internally) ensures that the buffer is at least 85 bytes long and starts with the expected signature before any further inspection occurs, preventing out-of-bounds access.

## Examples

### Example 1: Parsing data read from disk

```cpp
#include <QFile>
#include <QDebug>

void processTicketFile(const QString &path)
{
    QFile file(path);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Could not open ticket file:" << path;
        return;
    }

    QByteArray rawData = file.readAll();
    auto ticketOpt = ELBTicket::parse(rawData);
    if (!ticketOpt) {
        qWarning() << "Invalid or corrupted E-LB ticket data.";
        return;
    }

    const ELBTicket &ticket = *ticketOpt;
    qDebug() << "Parsed ticket successfully. Sequence:"
             << ticket.sequenceNumberCurrent() << "/" << ticket.sequenceNumberTotal()
             << "Barcode version:" << ticket.barcodeVersion();
}
```

### Example 2: Guarding downstream logic with full validation

```cpp
#include <QByteArray>
#include <QDebug>

void handleIncomingData(const QByteArray &payload)
{
    if (auto ticketOpt = ELBTicket::parse(payload); ticketOpt) {
        qDebug() << "Valid E-LB ticket. Segment 1 status:"
                 << ticketOpt->segment1().statusDescription();
        // Safe to proceed with ticket-specific processing...
    } else {
        qWarning() << "Rejected payload: not a valid E-LB ticket.";
    }
}
```

## Notes

- The method first invokes `ELBTicket::maybeELBTicket(data)` to quickly eliminate obviously invalid buffers by checking the minimum size (≥85 bytes) and signature byte (`'e'`), ensuring subsequent checks are safe.
- Validation steps include:
  1. Ensuring every byte is printable ASCII (`' '` to `'~'`), with the exception of position 19 which must explicitly be `'0'` or `'1'`.
  2. Confirming that the barcode version stored in the payload equals 2.
  3. Verifying the current sequence number is at least 1 and no greater than the total sequence count.
  4. Making sure bytes 35–48 represent decimal digits (typically part of a timestamp or checksum).
  5. Ensuring the first ticket segment (`segment1()`) reports itself as valid.
- Because ELB tickets lack a strongly unique signature, these layered checks help reduce false positives while remaining tolerant of trailing signatures or metadata.
- Any failure during these checks results in the function returning `{}` so callers can treat the payload as invalid without dealing with exceptions or error codes.

# isValid

# `ELBTicketSegment::isValid`

## Overview
Validates whether the current ELB ticket segment is both structurally complete and semantically correct. Internally, this method performs two checks:

1. **Data‐length check**: Ensures that the raw ticket buffer (`m_ticket.m_data`) contains at least 36 bytes from the segment’s starting offset (`m_offset`), so that all fixed‐size fields (departure day/time, class code, etc.) are present.  
2. **Field validity check**: Verifies that:
   - `departureDay()` yields a positive (valid) date.
   - `classOfTransport()` is either first class (`'1'`) or second class (`'2'`).

This function is typically used to filter out incomplete, corrupted or unsupported segments before further processing or display.

---

## Parameters
This method takes **no** parameters.

---

## Returns
- **Type:** `bool`  
- **Description:**  
  - Returns `true` if and only if:
    1. The raw segment data buffer has at least 36 bytes available at the current offset.
    2. `departureDay() > 0` (i.e. a valid, positive date).
    3. `classOfTransport()` equals `QLatin1Char('1')` (first class) or `QLatin1Char('2')` (second class).  
  - Returns `false` otherwise (any of the above checks fails).

---

## Exceptions/Errors
- This method is `noexcept`‑style and will **never** throw an exception.
- Any invalid or incomplete internal state is handled by returning `false`.

---

## Examples

```cpp
#include "elbticketsegment.h"
#include <QDate>
#include <QLatin1Char>
#include <QDebug>

void exampleValidSegment(const ELBTicketSegment& segment)
{
    if (segment.isValid()) {
        QDate day = segment.departureDay();
        QChar klass = segment.classOfTransport();
        qDebug() << "Segment is valid."
                 << "Departure day:" << day
                 << "Class:" << klass;
    } else {
        qDebug() << "Segment is invalid.";
    }
}

void exampleInvalidCases()
{
    // Example 1: Truncated data buffer
    ELBTicketSegment truncatedSeg;
    truncatedSeg.m_offset = 50;
    truncatedSeg.m_ticket.m_data.resize(80);  // only 30 bytes beyond offset → too short
    Q_ASSERT(!truncatedSeg.isValid());

    // Example 2: Unsupported transport class
    ELBTicketSegment wrongClassSeg;
    // … populate m_ticket.m_data and m_offset so buffer length ≥ offset+36 …
    // … also set departureDay() to a valid QDate via internal data …
    // Manually force classOfTransport to '3'
    wrongClassSeg.setClassOfTransport(QLatin1Char('3'));
    Q_ASSERT(!wrongClassSeg.isValid());
}
```

---

## Notes
- The **36‑byte** threshold (`m_offset + 36`) corresponds to the minimum fixed‑length layout required for an ELB ticket segment (date/time fields, class code, etc.).
- The check `departureDay() > 0` leverages `QDate`’s Julian‑day comparison: a positive result implies a valid, non‑null date. It is functionally equivalent to:
  ```cpp
  departureDay().isValid() && departureDay().toJulianDay() > 0
  ```
- Only **first class** (`QLatin1Char('1')`) and **second class** (`QLatin1Char('2')`) tickets are accepted. Any other class code yields an invalid segment.
- This method is marked `const`, guaranteeing no modification of the segment object when called.
- Always invoke `isValid()` before accessing other segment fields (departureDay, departureTime, classOfTransport, etc.) to avoid undefined behavior on malformed data.

# departureDate

# `ELBTicketSegment::departureDate`

## Overview
Calculates the calendar date on which a ticket segment departs, based on:
1. The ticket’s emission date (to establish the “reference year”),  
2. The stored departure day as a day‑of‑year value, and  
3. A context date (to choose the correct emission year when the ticket has a dynamic emission window).

This method ensures that if the departure day (day‑of‑year) falls **before** the ticket’s emission day in the same year, the departure is assumed to occur in the **next** calendar year. Otherwise, it remains in the emission year.

---

## Parameters

| Name             | Type                 | Description                                                                 |
| :--------------- | :------------------- | :-------------------------------------------------------------------------- |
| `contextDate`    | `const QDateTime &`  | A reference date/time used by `m_ticket.emissionDate(...)` to determine the emission year. This allows tickets with flexible or rolling issuance windows to compute the correct departure calendar year. |

---

## Returns

**Type:** `QDate`  

A `QDate` representing the actual departure date of this segment.  
- If the stored departure‐day or emission‐day is invalid, the resulting `QDate` will also be invalid.  
- Otherwise, you get a valid calendar date in the correct year (accounting for year rollover when needed).

---

## Exceptions / Errors

- This method does **not** throw C++ exceptions.
- All date arithmetic is handled internally by `QDate` methods (`addYears()`, `addDays()`).  
- If invalid values propagate (e.g. `departureDay()` or `emissionDay()` < 1, or `emissionDate()` returns an invalid date), the final `QDate` will be invalid. Callers should verify validity with `QDate::isValid()`.

---

## Examples

### Example 1: Departure in the same year as emission
```cpp
// Suppose the ticket was emitted on 2023-03-15 (day 74 of the year),
// and the segment's departure day is set to day 200 (July 19).
QDateTime contextDate(QDate(2023, 3, 15), QTime(12, 0));
ELBTicketSegment segment(/*...*/);
segment.setDepartureDay(200);  // day-of-year

QDate depDate = segment.departureDate(contextDate);
// depDate == QDate(2023, 7, 19)
```

### Example 2: Departure in the next calendar year
```cpp
// Emission on 2023-11-20 (day 324), but departureDay == 60 (Feb 29 or Mar 1 for a non-leap year).
QDateTime emissionCtx(QDate(2023, 11, 20), QTime(9, 0));
ELBTicketSegment segment(/*...*/);
segment.setDepartureDay(60);

QDate depDate = segment.departureDate(emissionCtx);
// Since  60 < 324, the method rolls over to the next year:
// depDate == QDate(2024, 3, 1)  (2024 is a leap year; day 60 → Feb 29, but addDays logic accounts for it)
```

### Example 3: Invalid departure-day yields invalid date
```cpp
// No valid departure day set (e.g. 0 or > 366).
QDateTime ctx(QDate::currentDate(), QTime::currentTime());
ELBTicketSegment segment(/*...*/);
segment.setDepartureDay(0);

QDate depDate = segment.departureDate(ctx);
// depDate.isValid() == false
```

---

## Notes

1. **Day‑of‑year arithmetic**  
   Internally, the method constructs a QDate on January 1 of the emission year:
   ```cpp
   QDate d(emissionYear, 1, 1);
   ```
   It then checks if the stored departure day is strictly less than the ticket’s emission day:
   ```cpp
   if (departureDay() < m_ticket.emissionDay())
       d = d.addYears(1);
   ```
   Finally, it offsets from that January 1 by `(departureDay() – 1)` days:
   ```cpp
   return d.addDays(departureDay() - 1);
   ```

2. **Year rollover**  
   - If the segment’s day‑of‑year is earlier than the ticket’s emission day‑of‑year, it must be interpreted in the **following** calendar year.  
   - Otherwise, it remains in the same year as the emission.

3. **Validity contracts**  
   - Consumers of `departureDate()` should always call `QDate::isValid()` before using the result in further calculations or UI rendering.  
   - Invalid input (e.g. `departureDay() <= 0` or an invalid `emissionDate`) will propagate an invalid `QDate`.

4. **Immutability**  
   This method is marked `const`; it does **not** modify the state of `ELBTicketSegment`.

5. **Dependencies**  
   - **`m_ticket.emissionDate(const QDateTime &)`**: Returns the date the ticket was (or will be) issued, based on the supplied context and internal emission rules.  
   - **`m_ticket.emissionDay()`**: Returns the ticket’s emission day as a day‑of‑year integer.  
   - **`departureDay()`**: Returns the segment’s departure day as a day‑of‑year integer (1–366).  

---

*End of `departureDate` documentation.*

# readString

# `ELBTicketSegment::readString`

```cpp
QString ELBTicketSegment::readString(int start, int len) const;
```

---

## Overview

Reads a substring of length `len` from the underlying ticket data, beginning at a position `start` measured relative to the start of this segment. Internally, this method delegates the work to the parent `ELBTicket` object, offsetting the request by the segment’s internal base offset (`m_offset`).

---

## Parameters

| Parameter | Type | Description |
|:---------:|:----:|-------------|
| `start`   | `int` | Zero‑based index within the **segment** from which to begin reading. Must be ≥ 0. |
| `len`     | `int` | Number of characters to read. Must be ≥ 0. |

---

## Returns

**Type:** `QString`  
**Description:**  
A `QString` containing up to `len` characters read from the ticket, starting at segment‐relative offset `start`.  

---

## Exceptions / Error Handling

| Condition                                                       | Behavior                                                         |
|-----------------------------------------------------------------|------------------------------------------------------------------|
| `start < 0` or `len < 0`                                        | Undefined behavior (should be avoided).                          |
| `(m_offset + start + len)` exceeds the total ticket length      | Depends on `ELBTicket::readString` implementation; typically throws `std::out_of_range` or returns an empty/trimmed `QString`. |
| `len == 0`                                                      | Returns an empty `QString`.                                      |

---

## Examples

### Example 1: Read a fixed‑length field at the beginning of the segment

```cpp
// Suppose 'segment' represents a slice of 'ticket' starting at offset 100
ELBTicketSegment segment(ticket, /* m_offset = */100);

// Read a 16‑character username of the very first field in this segment
QString username = segment.readString(0, 16);
qDebug() << "Username:" << username;
```

### Example 2: Read a user‑ID starting 4 bytes into the segment

```cpp
// Layout of this segment:
// bytes [0..3]   -> record header
// bytes [4..13]  -> user ID (10 characters)
// bytes [14..]   -> other fields
QString userId = segment.readString(4, 10);
qInfo() << "User ID:" << userId;
```

### Example 3: Safe read with explicit bounds checking

```cpp
int fieldStart  = 20;
int fieldLength = 12;

// Assume ELBTicketSegment::length() returns the segment’s total length
if (fieldStart >= 0 &&
    fieldLength >= 0 &&
    fieldStart + fieldLength <= segment.length())
{
    QString fieldValue = segment.readString(fieldStart, fieldLength);
    // Process fieldValue…
}
else
{
    qWarning() << "Requested range is out of segment bounds.";
}
```

---

## Notes

- **Delegation**: This method simply calls  
  ```cpp
  m_ticket.readString(m_offset + start, len);
  ```
  so any behavior (boundary handling, exceptions, performance characteristics) of `ELBTicket::readString` applies here.
- **Indexing**: `start` is relative to the *segment*, **not** the entire ticket. Internally, `m_offset` shifts that into the ticket’s global coordinate space.
- **Performance**: Returns a fresh `QString`; minimal overhead beyond the allocation/copy of the requested substring.
- **Thread Safety**: Marked `const`, but actual thread safety depends on concurrent access to the underlying `ELBTicket` object.
- **Validity**: Always ensure `start >= 0` and `len >= 0` to avoid undefined behavior. Bound checks can be performed against `segment.length()`.

# readNumber

# `ELBTicketSegment::readNumber` Documentation

---

## Overview

`readNumber` is a const member function of the `ELBTicketSegment` class that extracts an integer value from the underlying ticket data. Internally, it delegates to the parent ticket’s `readNumber` method, applying the segment’s offset so that callers can read a numeric field relative to the start of this specific segment.

---

## Function Signature

```cpp
int ELBTicketSegment::readNumber(int start, int len) const;
```

---

## Parameters

| Name  | Type | Description                                                                                         |
|-------|------|-----------------------------------------------------------------------------------------------------|
| start | `int`  | Zero-based index (relative to the beginning of this segment) where the numeric field begins.       |
| len   | `int`  | Number of characters to read for the numeric field. Must be ≥ 1.                                    |

---

## Returns

**Type:** `int`  
**Description:**  
The integer value parsed from the specified substring of the ticket segment. Leading zeros (if any) are ignored. If the substring contains non‑digit characters (other than an optional leading `+` or `-`), behavior depends on the underlying ticket implementation (see **Exceptions/Errors**).

---

## Exceptions / Errors

`ELBTicketSegment::readNumber` may propagate exceptions thrown by `m_ticket.readNumber`. Common error cases include:

- **`std::out_of_range`**  
  Thrown if `start` or `len` specify a range that extends beyond the segment’s data boundaries.
- **`std::invalid_argument`**  
  Thrown if the substring (of length `len`) does not form a valid integer (e.g., contains alphabetic characters, empty string, or only sign without digits).
- **Custom Ticket Exceptions**  
  Any domain‑specific exceptions defined by the ticket implementation (e.g., `TicketParseException`) may also be propagated.

---

## Examples

Below are two usage examples illustrating how to read numeric fields from an `ELBTicketSegment`.

### Example 1: Reading a 4‑digit flight number

```cpp
#include "ELBTicketSegment.h"

// Assume `segment` has been initialized and represents a ticket segment,
// whose numeric flight number is stored at segment-relative position 2, length 4.
ELBTicketSegment segment = /* ... */;

try {
    int flightNumber = segment.readNumber(2, 4);
    std::cout << "Flight Number: " << flightNumber << "\n";
}
catch (const std::exception& ex) {
    std::cerr << "Error reading flight number: " << ex.what() << "\n";
}
```

### Example 2: Parsing a negative adjustment code

```cpp
#include "ELBTicketSegment.h"

// Suppose the segment contains an adjustment code like "-015" at offset 0, length 4.
ELBTicketSegment adjustmentSeg = /* ... */;

try {
    int adjustment = adjustmentSeg.readNumber(0, 4);
    // adjustment == -15
    std::cout << "Adjustment code: " << adjustment << "\n";
}
catch (const std::exception& ex) {
    std::cerr << "Failed to parse adjustment code: " << ex.what() << "\n";
}
```

---

## Notes

- **Offset Handling**  
  The method internally adds the segment’s own `m_offset` to the `start` index before delegating to `m_ticket.readNumber`. Callers only need to think in terms of the segment’s local coordinate space.
- **Leading Zeros & Signs**  
  The underlying ticket parser typically ignores leading zeros and interprets a leading `+` or `-` sign appropriately.
- **Performance Consideration**  
  Since this call merely forwards to `m_ticket.readNumber`, it incurs minimal overhead beyond the bounds check and integer parsing.
- **Thread Safety**  
  Marked `const`, this method does not modify the `ELBTicketSegment` instance. However, thread‑safety depends on the concurrency guarantees of the parent ticket object and any shared state it may hold.

---

*End of documentation for `ELBTicketSegment::readNumber`.*