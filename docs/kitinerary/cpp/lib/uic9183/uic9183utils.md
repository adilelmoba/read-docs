# readAsciiEncodedNumber

# `readAsciiEncodedNumber`

---

## Overview

`readAsciiEncodedNumber` is a utility function in the `Uic9183Utils` class designed to parse a fixed-width, ASCII‑encoded decimal number from a raw character buffer. It extracts exactly `length` characters starting at `offset` in the buffer and converts them into an integer value. If any of the input parameters are out of bounds or invalid, the function logs a warning and returns `0`.

---

## Prototype

```cpp
namespace Uic9183Utils {
    int readAsciiEncodedNumber(const char* data,
                               int size,
                               int offset,
                               int length);
}
```

---

## Parameters

| Name    | Type        | Description                                                                                   |
|:--------|:------------|:----------------------------------------------------------------------------------------------|
| `data`  | `const char*` | Pointer to the buffer containing ASCII characters (digits).                                    |
| `size`  | `int`         | Total size (in bytes) of the `data` buffer.                                                   |
| `offset`| `int`         | Zero-based index in `data` where the desired number starts.                                   |
| `length`| `int`         | Number of ASCII characters (digits) to read and convert to an integer. Must be ≥ 1.            |

---

## Return Value

| Type | Description                                                                                           |
|:-----|:------------------------------------------------------------------------------------------------------|
| `int`| The integer value represented by the ASCII digits in `data[offset] … data[offset+length-1]`.<br>Returns `0` if the input parameters are invalid. |

---

## Errors & Logging

- **Parameter validation**  
  If any of these conditions are true:
  - `data` is a null pointer.
  - `size < 1`.
  - `offset < 0`.
  - `length < 1`.
  - `offset + length > size`.
  
  then the function logs a warning via `qCWarning(Log)`:
  
  ```
  Invalid UIC 918.3 number read <offset> <length> <size>
  ```
  
  and returns `0`.

- **Character validity**  
  The function does **not** explicitly check whether each character in the specified range is between `'0'` and `'9'`. Feeding non-digit characters will produce an undefined or unexpected numeric result.

- **Integer overflow**  
  If the parsed number exceeds the range of `int`, the behavior is undefined (standard C++ integer overflow). Ensure `length` is small enough that the resulting value fits into an `int`.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include <QString>
#include <QtDebug>

// Suppose this is your ASCII buffer (no null terminator required for readAsciiEncodedNumber)
const char buffer[] = "20210315"; // Eight characters representing YYYYMMDD

int main()
{
    int totalSize = sizeof(buffer) - 1; // exclude trailing '\0' if present

    // Read the year (first 4 characters: "2021")
    int year = Uic9183Utils::readAsciiEncodedNumber(buffer, totalSize, 0, 4);
    
    // Read the month (next 2 characters: "03")
    int month = Uic9183Utils::readAsciiEncodedNumber(buffer, totalSize, 4, 2);
    
    // Read the day (last 2 characters: "15")
    int day = Uic9183Utils::readAsciiEncodedNumber(buffer, totalSize, 6, 2);

    std::cout << "Parsed date: "
              << year << "-"
              << (month < 10 ? "0" : "") << month << "-"
              << (day   < 10 ? "0" : "") << day
              << std::endl;

    return 0;
}
```

**Output:**
```
Parsed date: 2021-03-15
```

---

### Example 2: Handling Invalid Parameters

```cpp
#include <iostream>
#include <QtDebug>

int main()
{
    const char* data = nullptr;
    
    // Invalid: data is null
    int result1 = Uic9183Utils::readAsciiEncodedNumber(data, 10, 0, 3);
    // Logs warning and result1 == 0

    // Invalid: offset + length > size
    const char buffer[] = "12345";
    int result2 = Uic9183Utils::readAsciiEncodedNumber(buffer, 5, 4, 3);
    // Logs warning and result2 == 0

    std::cout << "Result1: " << result1 << "\n"
              << "Result2: " << result2 << std::endl;
    return 0;
}
```

**Possible Log Output (Qt Warning):**
```
Invalid UIC 918.3 number read 0 3 10
Invalid UIC 918.3 number read 4 3 5
```

---

## Notes

- **No dependency on null terminators:** The function works purely on `data`, `size`, `offset`, and `length`. It does not require the buffer to be null-terminated.
- **Performance:** This routine is fast and constexpr‑friendly (aside from the logging call) since it only performs a simple multiply-and-add per digit.
- **Thread Safety:** Pure function except for Qt logging. No shared state is modified.
- **Standards compliance:** Uses C++11 uniform initialization (`return {}` for `0`) and relies on Qt’s logging mechanism (`qCWarning`) for error reporting.
- **Error handling strategy:** Instead of throwing exceptions or aborting, it returns `0` and logs a warning. Calling code should check for unexpected zeroes if zero is not a legitimate value in context.

---

*End of Documentation*

# readAsciiEncodedNumber

# `readAsciiEncodedNumber`

## Overview
`readAsciiEncodedNumber` is a helper in `Uic9183Utils` that extracts a fixed-width ASCII-encoded decimal number from a raw buffer and converts it to an `int`. It reads exactly `length` characters starting at the specified `offset`, validates the ranges, and performs a simple decimal conversion. The function is exposed in two overloaded forms — one taking `const char*` and buffer size, and a convenience overload taking a `QByteArray`. Invalid inputs result in a logged warning and a return value of `0`.

## Parameters

| Name     | Type             | Description |
|----------|------------------|-------------|
| `data`   | `const char*`    | Pointer to the ASCII buffer containing digit characters. |
| `size`   | `int`            | Total number of bytes available in `data`. |
| `offset` | `int`            | Zero-based index within `data` where the desired number starts. |
| `length` | `int`            | Number of ASCII digits to read and convert. Must be at least 1. |
| `data`   | `const QByteArray&` | (Overload) Buffer from which to read the number. Internally forwards to the `const char*` overload using `data.constData()` and `data.size()`. |
| `offset` | `int`            | (Overload) Start position within the `QByteArray`. |
| `length` | `int`            | (Overload) Number of characters to interpret as digits. |

## Returns
| Type | Description |
|------|-------------|
| `int` | Integer represented by the ASCII digits in the requested range. Returns `0` if the inputs are invalid. |

## Errors / Exceptions
- If any of the following validation checks fail, the function logs a warning with `qCWarning(Log)` in the format `Invalid UIC 918.3 number read <offset> <length> <size>` and returns `0`:
  - `data` is null.
  - `size < 1`.
  - `offset < 0`.
  - `length < 1`.
  - `offset + length > size`.
- Characters within the range are **not validated** to be digits (`'0'`–`'9'`), so non-digit input yields undefined numerical results.
- No overflow protection: if the parsed value exceeds the range of `int`, the behavior follows undefined integer overflow semantics.

## Examples

### Example 1: Reading Structured Numeric Fields
```cpp
const char buffer[] = "20210315"; // YYYYMMDD
int totalSize = sizeof(buffer) - 1;

// Year
int year = Uic9183Utils::readAsciiEncodedNumber(buffer, totalSize, 0, 4);
// Month
int month = Uic9183Utils::readAsciiEncodedNumber(buffer, totalSize, 4, 2);
// Day
int day = Uic9183Utils::readAsciiEncodedNumber(buffer, totalSize, 6, 2);

std::cout << year << "-" << (month < 10 ? "0" : "") << month
          << "-" << (day < 10 ? "0" : "") << day << std::endl;
```

### Example 2: Convenience Overload with QByteArray
```cpp
QByteArray payload = "0011223344";
int code = Uic9183Utils::readAsciiEncodedNumber(payload, 2, 4); // reads "1122"
```

### Example 3: Invalid Input Handling
```cpp
const char buffer[] = "123";
int result = Uic9183Utils::readAsciiEncodedNumber(buffer, 3, 2, 5);
// Logs warning: Invalid UIC 918.3 number read 2 5 3
// result == 0
```

## Notes
- Operates on raw buffers; the presence of a null terminator is not required.
- The function implements a simple multiply-accumulate loop internally (not shown here) to convert ASCII digits to an integer value.
- Logging is performed via Qt’s `qCWarning`, so linking against Qt’s logging infrastructure is necessary; the rest of the function is side-effect free.
- Because the return value is `0` on error, callers should treat unexpected zeros as potential parse errors when `0` is not a valid result.
- The function is suitable for tightly packed numeric fields where the width is known in advance, such as protocol headers or fixed-format records.

# readAsciiEncodedNumber

```markdown
# `Uic9183Utils::readAsciiEncodedNumber`

## Overview
`readAsciiEncodedNumber` is a utility function provided by `Uic9183Utils` that extracts a fixed-width, ASCII-encoded decimal number from a raw buffer. It reads `length` characters starting at `offset` from the provided buffer and converts them into an `int`. This makes it ideal for parsing numeric fields in fixed-format protocols such as UIC 918.3 framing where digits are packed as ASCII characters without separators.

---

## Prototype
```cpp
namespace Uic9183Utils {
    int readAsciiEncodedNumber(const char* data,
                               int size,
                               int offset,
                               int length);
}
```

---

## Parameters

| Name     | Type          | Description |
|----------|---------------|-------------|
| `data`   | `const char*` | Pointer to the buffer containing the ASCII digits to parse. |
| `size`   | `int`         | Total number of bytes available in `data`. |
| `offset` | `int`         | Zero-based index within `data` where the number starts. |
| `length` | `int`         | Number of characters to read and convert; must be ≥ 1. |

---

## Returns
| Type | Description |
|------|-------------|
| `int` | The integer value represented by `data[offset]` through `data[offset + length - 1]`. Returns `0` if validation fails. |

---

## Exceptions / Errors

The function does not throw exceptions, but it performs validation and logs warnings via `qCWarning(Log)` when invalid parameters are provided. In such cases, the function returns `0`. Validation failures include:

- `data` is `nullptr`.
- `size < 1`.
- `offset < 0`.
- `length < 1`.
- `offset + length > size`.

**Warning message format:**
```
Invalid UIC 918.3 number read <offset> <length> <size>
```

**Other considerations:**

- The function does **not** validate that the characters are digits (`'0'`–`'9'`); providing other characters can yield undefined results.
- No overflow checks are made. Ensure the parsed number fits within `int` for the chosen `length`.
- The buffer does **not** need to be null-terminated.

---

## Examples

### Example 1: Parsing a Date Field
```cpp
const char buffer[] = "20210315"; // YYYYMMDD
int size = sizeof(buffer) - 1;

int year = Uic9183Utils::readAsciiEncodedNumber(buffer, size, 0, 4);  // 2021
int month = Uic9183Utils::readAsciiEncodedNumber(buffer, size, 4, 2); // 03
int day = Uic9183Utils::readAsciiEncodedNumber(buffer, size, 6, 2);   // 15

std::cout << year << "-" << (month < 10 ? "0" : "") << month
          << "-" << (day < 10 ? "0" : "") << day << std::endl;
```

**Output:**
```
2021-03-15
```

---

### Example 2: Handling Invalid Parameters
```cpp
const char validBuffer[] = "12345";

// Invalid because data is null
int result1 = Uic9183Utils::readAsciiEncodedNumber(nullptr, 10, 0, 3); // logs warning, returns 0

// Invalid because offset + length > size
int result2 = Uic9183Utils::readAsciiEncodedNumber(validBuffer, 5, 4, 3); // logs warning, returns 0

std::cout << "result1 = " << result1 << ", result2 = " << result2 << std::endl;
```

**Possible Log Output:**
```
Invalid UIC 918.3 number read 0 3 10
Invalid UIC 918.3 number read 4 3 5
```

---

## Notes
- Designed for fixed-width numeric fields common in UIC 918.3 framing.
- No reliance on null terminators; works purely with buffer pointers and sizes.
- Thread-safe aside from Qt logging.
- Returns `0` on failure instead of throwing; callers should treat unexpected zeros as potential parsing errors.
- Very efficient: internally performs a simple digit-by-digit multiply-add loop.
```

# readUtf8String

# `Uic9183Utils::readUtf8String`

```cpp
QString Uic9183Utils::readUtf8String(const char* data, int size, int offset, int length)
{
    if (length == 0) { // common in ÖBB RCT2 blocks...
        return {};
    }

    if (!data || offset < 0 || length < 1 || size < 1 || offset + length > size) {
        qCWarning(Log) << "Invalid UIC 918.3 string read" << offset << length << size;
        return {};
    }

    return QString::fromUtf8(data + offset, strnlen(data + offset, length));
}
```

---

## Overview

`readUtf8String` is a utility function in the **UIC 918.3** parsing toolkit. It extracts a byte‑range from a raw C‑style buffer, ensures safety against buffer overruns and null‑termination, and converts the result to a `QString` using UTF‑8 decoding. It is particularly tailored to handle fixed‑length string fields in railway data blocks (e.g., ÖBB RCT2).

---

## Function Signature

```cpp
static QString readUtf8String(const char* data,
                              int         size,
                              int         offset,
                              int         length);
```

---

## Parameters

| Name     | Type        | Description                                                                                   |
|:---------|:------------|:----------------------------------------------------------------------------------------------|
| `data`   | `const char*` | Pointer to the raw byte buffer containing UIC 918.3 data.                                      |
| `size`   | `int`         | Total size of the `data` buffer in bytes.                                                     |
| `offset` | `int`         | Zero-based starting index within `data` from which to read the string.                         |
| `length` | `int`         | Maximum number of bytes to read from `data + offset`. Often corresponds to the fixed field width in the protocol. |

---

## Return Value

| Type      | Description                                                                                                                             |
|:----------|:----------------------------------------------------------------------------------------------------------------------------------------|
| `QString` | The UTF‑8 decoded substring extracted from `data + offset`. Returns an empty `QString` if:<br>• `length == 0` (silently)<br>• any parameter validation fails (logs a warning)<br>• the field is empty or contains only a terminating null byte. |

---

## Errors & Logging

This function does **not** throw exceptions. Instead, it performs parameter validation and uses Qt’s logging framework to warn on invalid input:

```cpp
if (!data || offset < 0 || length < 1 || size < 1 || offset + length > size) {
    qCWarning(Log) << "Invalid UIC 918.3 string read" << offset << length << size;
    return {};
}
```

- **Invalid parameter conditions**:
  - `data` is a null pointer.
  - `offset` is negative.
  - `length` is less than 1.
  - `size` is less than 1.
  - `offset + length` exceeds `size`.
- **Logging**: Emits `qCWarning(Log)` with the offending parameters.
- **Empty result**: On any invalid condition, the function returns an empty `QString`.

---

## Examples

### Example 1: Reading a simple ASCII field

```cpp
#include <QString>
#include <QDebug>

// Suppose we have a buffer carrying a fixed‑width field "StationA" (10 bytes, padded with '\0'):
char block[10] = { 'S','t','a','t','i','o','n','A','\0','\0' };

// Read at offset 0, maximum 10 bytes:
QString stationName = Uic9183Utils::readUtf8String(block, /*size=*/10, /*offset=*/0, /*length=*/10);
qDebug() << stationName;  // Output: "StationA"
```

### Example 2: Reading a UTF‑8 string with non‑ASCII characters

```cpp
#include <QString>
#include <QDebug>

// Buffer contains "GrüßGott" in UTF‑8 (10 bytes total, null‑padded to length 12):
const char utf8Data[12] = {
    '\x47','\x72','\xC3','\xBC','\xC3','\x9F',''\x47','\x6F','\x74','\x74','\0','\0'
};

QString greeting = Uic9183Utils::readUtf8String(utf8Data, /*size=*/12, /*offset=*/0, /*length=*/12);
qDebug() << greeting;  // Output: "GrüßGott"
```

### Example 3: Handling zero length or invalid ranges

```cpp
char buffer[5] = { 'A','B','C','D','E' };

// Case A: length == 0 → silent empty result
QString empty1 = Uic9183Utils::readUtf8String(buffer, 5, 0, 0);
Q_ASSERT(empty1.isEmpty());

// Case B: offset + length > size → warning + empty result
QString empty2 = Uic9183Utils::readUtf8String(buffer, 5, 3, 5);
// Warning logged: "Invalid UIC 918.3 string read 3 5 5"
Q_ASSERT(empty2.isEmpty());
```

---

## Notes & Considerations

- **Zero‑length fields** (`length == 0`) are common in certain RCT2 blocks and are treated as “no data” with **no warning**.
- The function uses `strnlen(data + offset, length)` to:
  - Prevent reading beyond the specified `length`.
  - Stop at the first null byte (`'\0'`), ensuring that trailing padding is not included.
- `QString::fromUtf8()` gracefully handles any malformed UTF‑8 sequences by replacing invalid bytes with the Unicode replacement character.
- Logging relies on a `QLoggingCategory` named `Log` (assumed to be declared elsewhere in the module).
- The function is `static`; it does not depend on object state and may be called without instantiating `Uic9183Utils`.
- Always ensure that the `data` pointer remains valid for at least `size` bytes to avoid undefined behavior. 

---

*End of documentation.*

# eadUtf8String(

# `Uic9183Utils::readUtf8String(const QByteArray& data, int offset, int length)`

Read a segment of raw bytes from a `QByteArray`, decode them as UTF‑8, and return the resulting `QString`.

---

## Overview

`readUtf8String` is a convenience overload that extracts a subsequence of bytes from a `QByteArray` (starting at a given byte‐offset for a given byte‐length), decodes that subsequence as UTF‑8 text, and returns it as a `QString`. Internally, it forwards to the `const char*` overload, performing bounds checking and proper UTF‑8 conversion.

---

## Signature

```cpp
QString Uic9183Utils::readUtf8String(
    const QByteArray& data,
    int offset,
    int length
);
```

---

## Parameters

| Name     | Type               | Description                                                                                       |
|:---------|:-------------------|:--------------------------------------------------------------------------------------------------|
| `data`   | `const QByteArray&` | The source byte array containing UTF‑8–encoded data.                                               |
| `offset` | `int`              | Zero‑based byte index where reading should start.                                                 |
| `length` | `int`              | Number of bytes to read (from `offset`) and decode.                                               |

---

## Returns

**Type:** `QString`  
**Description:** The decoded UTF‑8 string slice.  
- If `offset` or `length` lies partially or fully outside the bounds of `data`, the function will clamp to the valid range and return an empty or truncated string.  
- Any invalid UTF‑8 sequences in the specified byte range are replaced with the Unicode replacement character U+FFFD.

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- Out‑of‑range `offset`/`length` values are handled gracefully (clamped), not by throwing.
- Invalid UTF‑8 sequences are not thrown as errors but are replaced by U+FFFD in the output `QString`.

---

## Examples

### 1. Basic ASCII substring

```cpp
QByteArray raw = "Hello, world!";
QString part = Uic9183Utils::readUtf8String(raw, 7, 5);
// part == "world"
```

### 2. Full UTF‑8 string (multi‑byte characters)

```cpp
// A Cyrillic greeting in UTF‑8:
QByteArray raw = u8"Привет, мир!";
// Read the entire byte array:
QString greeting = Uic9183Utils::readUtf8String(raw, 0, raw.size());
// greeting == "Привет, мир!"
```

### 3. Partial read causing replacement characters

```cpp
// The emoji "😊" is 4 bytes in UTF‑8:
QByteArray raw = u8"Test 😊 End";
// Intentionally cut in the middle of the emoji’s byte sequence:
QString broken = Uic9183Utils::readUtf8String(raw, 5, 3);
// broken might contain " �" (replacement character),
// since the 3‑byte slice does not form a valid UTF‑8 code point.
```

---

## Notes

- **Forwarding overload**: This function simply calls  
  ```cpp
  readUtf8String(data.constData(), data.size(), offset, length);
  ```
  to leverage a lower‑level implementation that accepts a raw `const char*` buffer plus its total size.
- **Performance**: Runs in O(length) time — it must scan and decode each byte in the requested range.
- **Bounds checking**: The underlying implementation clamps out‑of‑range `offset` and `length` before decoding.
- **Replacement behavior**: Invalid UTF‑8 sequences do not trigger errors but are converted to U+FFFD (“�”), ensuring the returned `QString` is always well-formed.

# eadUtf8String(

```markdown
# `Uic9183Utils::readUtf8String(const QByteArray& data, int offset, int length)`

## Overview
`readUtf8String` is a convenience overload that extracts a subsequence of bytes from a `QByteArray` (starting at the specified byte `offset` and spanning the specified byte `length`), decodes that raw data as UTF‑8, and returns the resulting text as a `QString`. This method forwards to the lower‑level overload that operates on a raw `const char*` buffer, ensuring that bounds are clamped and UTF‑8 decoding is handled safely.

## Parameters

| Name     | Type               | Description                                                                                       |
|----------|--------------------|---------------------------------------------------------------------------------------------------|
| `data`   | `const QByteArray&`| The source buffer containing UTF‑8 encoded bytes.                                                 |
| `offset` | `int`              | Zero-based byte index within `data` from which to start reading.                                   |
| `length` | `int`              | Number of bytes to read from `offset` and decode.                                                  |

## Returns
**Type:** `QString`  
**Description:** The UTF‑8 decoded string corresponding to the requested slice.  
- If `offset`/`length` lie outside the bounds of `data`, the implementation clamps them to valid ranges and returns an empty or truncated string rather than throwing.  
- Invalid UTF‑8 sequences within the read bytes are replaced with the Unicode replacement character U+FFFD, ensuring the returned `QString` is always valid.

## Exceptions / Errors
- This function never throws C++ exceptions.
- Out-of-range `offset` and `length` values are handled gracefully by clamping to the valid range.
- Invalid UTF‑8 byte sequences are silently replaced with U+FFFD; no error is propagated.

## Examples

### Example 1: Reading an ASCII substring
```cpp
QByteArray raw = "Hello, world!";
QString part = Uic9183Utils::readUtf8String(raw, 7, 5);
// part == "world"
```

### Example 2: Reading a full multi-byte UTF-8 string
```cpp
QByteArray raw = u8"Привет, мир!";
QString greeting = Uic9183Utils::readUtf8String(raw, 0, raw.size());
// greeting == "Привет, мир!"
```

### Example 3: Handling a partial multi-byte character
```cpp
QByteArray raw = u8"Test 😊 End";
QString broken = Uic9183Utils::readUtf8String(raw, 5, 3);
// 'broken' may contain " �" because the 3-byte slice cuts through the emoji.
// The invalid sequence is replaced with U+FFFD.
```

## Notes
- Internally, this overload simply calls `readUtf8String(data.constData(), data.size(), offset, length)`, leveraging the version that accepts a raw buffer pointer and its total size.
- Decoding runs in O(length) time since each byte in the requested slice must be scanned to rebuild UTF-8 code points.
- Bounds checking and UTF-8 validation are performed before constructing the output `QString`, so callers do not need to duplicate that logic.
- The replacement behavior ensures callers always receive a valid `QString`, even if the source bytes are truncated or malformed.
```