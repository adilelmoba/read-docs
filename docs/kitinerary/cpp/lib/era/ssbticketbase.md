# SSBTicketBase

# SSBTicketBase Constructor

---

## Overview

The `SSBTicketBase` constructor is the default, compiler-generated constructor for the `SSBTicketBase` class. It performs no custom initialization logic beyond what is implicitly handled by the C++ runtime (i.e., default-initializing or zero-initializing member variables, as appropriate). This constructor allows users to create an instance of `SSBTicketBase` with its members in a valid, default state.

---

## Syntax

```cpp
SSBTicketBase::SSBTicketBase() = default;
```

---

## Parameters

This constructor does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

Constructors do not have a return type in C++; however, invoking this constructor results in an initialized instance of `SSBTicketBase`.

---

## Exceptions

This default constructor is **`noexcept`** by definition (assuming all subobjects’ default constructors are also `noexcept`). It will not throw any exceptions under normal operation.

| Exception Type | Condition                                  |
|----------------|--------------------------------------------|
| N/A            | The constructor is implicitly `noexcept`.  |

---

## Examples

### Example 1: Default Construction

```cpp
#include "SSBTicketBase.h"

int main() {
    // Create a ticket object with default-initialized members
    SSBTicketBase ticket;
    // ... use ticket in your application ...
    return 0;
}
```

### Example 2: Storing in a Standard Container

```cpp
#include <vector>
#include "SSBTicketBase.h"

int main() {
    // A vector of tickets, default-constructed
    std::vector<SSBTicketBase> tickets(5);
    
    // All five elements in 'tickets' are default-initialized
    for (auto& t : tickets) {
        // operate on each ticket
    }
    return 0;
}
```

---

## Notes

- **Triviality**: The `= default;` designation signals to the compiler that the constructor should be generated with the default behavior, potentially making it a _trivial_ constructor if all members themselves have trivial default constructors.
- **Performance**: A trivial default constructor can enable certain optimizations (e.g., aggregate initialization, faster object creation).
- **Maintenance**: By explicitly defaulting the constructor in the class definition (or source file), you document your intent clearly and preserve the class’s default initialization semantics even if other special member functions (copy/move constructors or destructors) are declared or =defaulted/=deleted in the future.
- **Compatibility**: Using `= default;` requires C++11 or later. Ensure your project’s compiler settings allow at least C++11 language features.

---

*End of documentation for `SSBTicketBase::SSBTicketBase()`*

# readNumber

# `readNumber`

```cpp
quint64 SSBTicketBase::readNumber(int start, int length) const;
```

---

## Overview

`readNumber` extracts an unsigned integer value of up to 63 bits from an internal bitstream (`m_data`) starting at a specified bit offset. Internally, it:

1. Performs boundary and argument checks.
2. Reads an aligned 8‑byte window (64 bits) from the byte buffer.
3. Shifts out unwanted bits to isolate exactly the requested bit‐field.
4. Returns the resulting `quint64` value.

This function is useful when you need to parse variable‑length integer fields (up to 63 bits) in a byte array or binary ticket/packet format.

---

## Parameters

| Name    | Type | Description                                                                                                     |
|:--------|:-----|:----------------------------------------------------------------------------------------------------------------|
| `start` | `int`| Zero‑based **bit** offset in the data stream from which to begin reading. Must be ≥ 0.                           |
| `length`| `int`| Number of bits to read, in the range **1** to **63**. Determines the width of the returned unsigned integer.     |

---

## Returns

**Type:** `quint64` (alias for `unsigned long long` in Qt)

- On **success**, returns the unsigned integer represented by the `length` bits beginning at bit position `start`.
- On **failure** (invalid arguments or out‑of‑bounds access), returns `0` (i.e. a default-constructed `quint64`) and emits a warning via `qWarning()`.

---

## Errors & Warnings

The function checks for the following invalid conditions:

| Condition                                             | Action                            |
|:------------------------------------------------------|:----------------------------------|
| `start < 0`                                           | `qWarning()` and return `0`       |
| `length < 1`                                          | `qWarning()` and return `0`       |
| `length > 63`                                         | `qWarning()` and return `0`       |
| `start/8 >= m_data.size()`                            | `qWarning()` and return `0`       |
| `(start + length)/8 >= m_data.size()`                 | `qWarning()` and return `0`       |

When any of these checks fail, the function logs:
```txt
invalid SSB read: <start> <length>
```
and returns `0`.

---

## Examples

Assume `m_data` is a `QByteArray` containing the following 4 bytes (in hexadecimal):

```cpp
// Byte index:    0    1    2    3
m_data = QByteArray::fromHex("A1 B2 C3 D4");
// Binary:
//   Byte 0: 1010 0001
//   Byte 1: 1011 0010
//   Byte 2: 1100 0011
//   Byte 3: 1101 0100
```

### Example 1: Read an 8‑bit value at byte-aligned offset

```cpp
// Read 8 bits starting at bit offset 8 (i.e. the second byte, 0xB2).
quint64 value = ticket.readNumber(8, 8);
// Expected: 0xB2 == 178 decimal
qDebug() << value; // outputs: 178
```

### Example 2: Read a 12‑bit value spanning two bytes

```cpp
// Read 12 bits starting at bit offset 4.
// Bits: 
//   From Byte 0 (1010|0001)  -> lower 4 bits: 0001
//   From Byte 1 (1011 0010)  -> upper 8 bits: 1011 0010
// Combined: 0001 1011 0010 == 0x1B2 == 434 decimal
quint64 value = ticket.readNumber(4, 12);
qDebug() << QString("0x%1").arg(value, 0, 16); // outputs: "0x1b2"
```

### Example 3: Invalid read (out of bounds)

```cpp
// Attempt to read 16 bits starting at bit offset 32 from a 4‑byte buffer.
// 32/8 = 4, which equals m_data.size(), so this is out of range.
quint64 bad = ticket.readNumber(32, 16);
// Emits warning: "invalid SSB read: 32 16"
// bad == 0
```

---

## Implementation Notes

1. **Byte‑aligned window**:  
   The function always reads 8 full bytes (64 bits) from the byte index `start/8`. This ensures that any bit‑range up to 63 bits (spanning across up to 8 bytes) can be isolated.

2. **Bit masking via shifts**:  
   - **Left shift** by `(start % 8)` to drop the high-order bits preceding the field.  
   - **Right shift** by `(64 - length)` to discard all bits to the right of the field.

3. **Big‑endian assumption per byte**:  
   Bytes are loaded in the order they appear in `m_data`, and each byte is treated in big‑endian bit order when shifted into the 64‑bit accumulator.

4. **Maximum length = 63 bits**:  
   - Avoids undefined behavior from shifting a 64‑bit integer by 64 or more.  
   - Guarantees the resulting value always “fits” within a `quint64`.

5. **Performance**:  
   - Only 8 byte fetches and two 64‑bit shifts are performed, making this method efficient for frequent bit‑field extraction.

---

*End of Documentation*

# readString

# SSBTicketBase::readString

```cpp
QString SSBTicketBase::readString(int start, int length) const;
```

---

## Overview

The `readString` method decodes a sequence of fixed‑width, ASCII‑encoded decimal codes from the internal ticket buffer into a `QString`. It is primarily used to extract alphanumeric fields (e.g., ticket holder names, station names) from the raw SSB ticket data.

Each character in the field is stored as a decimal number of width `SSB_CHAR_WIDTH` bytes in the buffer. Valid codes are mapped as follows:

| Numeric Code (n) | Character Result |
|:----------------:|:----------------:|
| 0 – 9            | `'0'` – `'9'`    |
| 10 – 35          | `'A'` – `'Z'`    |
| 63               | `'Ä'` (Finnish special case) |
| ≥ 36 and ≠ 63     | *Skipped* (no character appended) |
| negative (error) | `QLatin1Char(n + '0')` (undefined/garbage) |

Invalid or out‑of‑spec codes (≥ 36 and not 63) are silently dropped. No C++ exceptions are thrown by this method.

---

## Parameters

| Name     | Type | Description                                                                                             |
| :------- | :--- | :------------------------------------------------------------------------------------------------------ |
| `start`  | `int` | Zero‑based byte offset into the internal data buffer (`m_data`) where the first character code begins. |
| `length` | `int` | Number of characters to read (not bytes). Each character consumes `SSB_CHAR_WIDTH` bytes.               |

---

## Return Value

**Type:** `QString`  
**Description:**  
The decoded string of up to `length` characters. Characters with invalid codes are omitted; codes outside the buffer or non‑numeric conversions may produce undefined glyphs if not checked.

---

## Errors / Exceptions

- **Out‑of‑bounds reads:**  
  Internally calls `readNumber(start + SSB_CHAR_WIDTH * i, SSB_CHAR_WIDTH)`. If that call is out of bounds, it returns `-1`, which then maps to `QLatin1Char(-1 + '0')` ⇒ `'/'`.  
- **Invalid character codes (n ≥ 36 and n ≠ 63):**  
  Silently skipped (no placeholder in the output string).  
- **No C++ exceptions** are propagated.

> **Warning:**  
> Supplying invalid `start` or `length` values may lead to undefined or unintended characters in the output. Always ensure the range `[start, start + length * SSB_CHAR_WIDTH)` lies within the buffer.

---

## Examples

### Example 1: Basic Alphanumeric Extraction

Assume `SSB_CHAR_WIDTH == 2` and the raw buffer at offset 10 contains the ASCII bytes `"10 11 12 01 02 03"` (without spaces), representing codes for `A`, `B`, `C`, `1`, `2`, `3`:

```cpp
// m_data.mid(10, 12) == "101112010203"
QString result = ticket.readString(10, 6);
// result == "ABC123"
```

### Example 2: Skipping Invalid Codes and Handling 'Ä'

Suppose the data contains the following codes (SSB_CHAR_WIDTH=2):
- `"00"` → '0'
- `"63"` → 'Ä'
- `"40"` → invalid (≥36 and ≠63)
- `"10"` → 'A'

```cpp
// Buffer snippet: "00634010"
QString result = ticket.readString(offset, 4);
// result == "0ÄA"
// The code "40" is skipped because 40 ≥ 36 and ≠ 63.
```

### Example 3: Out‑of‑Bounds and Error Code Propagation

If you accidentally request beyond the buffer end, `readNumber` returns `-1`, which then becomes `/`:

```cpp
// Let's say m_data.size() is 5 bytes; requesting beyond that:
QString result = ticket.readString(4, 2);
// Internally readNumber at start=4 is OK, but at start=6 is out of range => -1
// result might be something like "X/" or just "/" depending on the first code.
```

---

## Notes & Implementation Details

1. **Fixed‑Width Character Encoding**  
   Each character is stored as an ASCII‐decimal number of exactly `SSB_CHAR_WIDTH` bytes in the buffer.  
2. **Dependency on `readNumber`**  
   This method uses:
   ```cpp
   int readNumber(int start, int len) const;
   ```
   which reads `len` bytes from `m_data` at `start`, converts to `int`, and returns `-1` on out‑of‑bounds.
3. **Silent Skipping**  
   Codes outside the specification (≥36 and ≠63) do not produce placeholder characters; they are simply not appended.
4. **No Exception Safety**  
   The method does not throw. However, improper parameters can lead to invalid or garbage characters.
5. **Special Character 'Ä'**  
   The code `63` is a non‑standard extension (used in some Finnish fields) and maps to the Unicode character U+00C4.

---

*Document generated on* YYYY‑MM‑DD  
*Last reviewed by* Your Name

# ayNumberToDate(

```markdown
# `dayNumberToDate(int days, const QDateTime &context)`

## Overview
`dayNumberToDate` converts a 1-based day-of-year index into an actual `QDate` that falls on or after the date represented in the provided `context`. The function uses the calendar year from the `context` to interpret the day index, and, if necessary, rolls over to the following year to ensure the returned date is not earlier than the context date.

## Parameters

| Name      | Type        | Description |
|-----------|-------------|-------------|
| `days`    | `int`       | A 1-based index of the day within a year (valid range: 1–366). This corresponds to the nth day of the year. |
| `context` | `const QDateTime &` | A reference date/time whose year is used as the base year. The returned date will be on or after `context.date()`; if the computed day falls before the context date, the function advances to the next year. |

## Returns
| Type | Description |
|------|-------------|
| `QDate` | The computed date that corresponds to the given day number. If `days` is outside the valid range (less than 1 or greater than 366), the function returns an invalid (null) `QDate` using `{}` notation. Otherwise, it returns the date in the appropriate year (current year or next year if rollover occurs). |

## Exceptions / Errors
- The function does **not** throw exceptions.
- Instead of throwing, it returns a null `QDate` when `days` is not between 1 and 366 (inclusive).

## Examples

### Example 1: Same-year conversion
```cpp
QDateTime context(QDate(2024, 3, 15), QTime(0, 0));
QDate result = SSBTicketBase::dayNumberToDate(60, context);
// Result: 2024-02-29 (since 2024 is a leap year, day 60 is February 29)
```

### Example 2: Rollover to next year
```cpp
QDateTime context(QDate(2024, 11, 10), QTime(0, 0));
QDate result = SSBTicketBase::dayNumberToDate(15, context);
// Result: 2025-01-15 (day 15 in 2024 would be Jan 15, which is before Nov 10, so function moves to the next year)
```

## Notes
- The function assumes `days` refers to a valid day within a year; it does not validate leap-year awareness beyond the provided range.
- The day index is treated as 1-based; `1` corresponds to January 1 of the determined year, `365` to December 31 on non-leap years, and `366` only makes sense in leap years.
- Rollover to the next year happens purely based on comparing the initially calculated date with `context.date()`. No additional month or day offset logic is applied beyond this comparison.
- Because the function returns a `QDate`, additional time components (hours, minutes, seconds) from `context` are not preserved.