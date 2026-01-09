# uint32_t

```markdown
# `operator uint32_t() const`

## Overview
Provides a convenient, implicit conversion that returns the stored object reference as a `uint32_t`. This operator simply forwards to the underlying `value()` accessor (which yields a `uint64_t` reference) and casts the result down to 32 bits. It is useful when the stored reference is known to fit inside 32 bits and you want to treat the wrapper as a plain integer without calling `value()` explicitly.

> ⚠️ Because the underlying reference is 64-bit, this conversion silently truncates the upper 32 bits. Only use it when you are certain that references are within the 32-bit range (e.g., legacy data, compacted buffers, or when the high bits are known to be zero).

## Parameters
This operator does not accept any parameters.

## Returns
| Type     | Description |
|----------|-------------|
| `uint32_t` | The truncated value of the underlying object reference returned by `value()`. |

## Exceptions / Errors
`operator uint32_t()` is `constexpr` and `noexcept` under normal circumstances. It simply returns the result of `value()` cast to `uint32_t`, so:
- No exceptions are thrown by this operator itself.
- Any exceptions that could be raised by the underlying `value()` call (e.g., when resolving the reference) propagate as they normally would.

## Examples

### Example 1: Implicit conversion in arithmetic
```cpp
PListArray array = reader.root().array("Indices");

// Implicit conversion to uint32_t allows direct arithmetic.
uint32_t indexSum = array[0] + array[1]; // operator uint32_t() called implicitly on each array element
std::cout << "Sum of first two references: " << indexSum << '\n';
```

### Example 2: Passing to APIs expecting uint32_t
```cpp
void processToken(uint32_t token);

PListArray tokens = reader.root().array("TokenHandles");
processToken(tokens.value(3));          // Explicit value()
processToken(tokens.value(3));          // Or use helper object with operator uint32_t()

auto tokenWrapper = tokens[3];
processToken(tokenWrapper);             // Implicit conversion uses operator uint32_t()
```

## Notes
- This operator simply returns `value()` and then narrows the result to `uint32_t`. If the reference exceeds the 32-bit range, the high bits are silently discarded.
- Use this conversion only when you are certain the object references are safe to truncate (for example, when working with a plist format/version that guarantees 32-bit identifiers or when the reader masks the high bits).
- For full 64-bit safety, call `value()` explicitly and work with `uint64_t`.
- Because the operator is marked `constexpr`, it can be used in compile-time contexts if the operand is also `constexpr`.
```

# value

```markdown
# `value()`

```cpp
inline QDate value() const;
```

---

## Overview

The `value()` method returns a Qt [`QDate`](https://doc.qt.io/qt-5/qdate.html) object constructed from the internal Binary‑Coded Decimal (BCD)–encoded year, month, and day fields. It decodes those fields and packages them into a `QDate`, which you can then use for all standard date operations in Qt.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

**`QDate`**  
A `QDate` instance representing the decoded year, month, and day.  
- If the internal BCD fields do **not** correspond to a valid calendar date (e.g., month > 12, day > 31, or an invalid leap‐year day), the returned `QDate` will be invalid.  
- You can check validity via `QDate::isValid()`.

---

## Exceptions / Errors

- This method does **not** throw any C++ exceptions.
- It does **not** emit error codes.
- To detect an invalid result, call `QDate::isValid()` on the returned date.

---

## Examples

### Example 1: Basic date retrieval and validity check

```cpp
#include <QDate>
#include <QDebug>

// Suppose MyDateBCD stores dates in BCD form internally:
MyDateBCD dateHolder(0x20, 0x12, 0x31);  // BCD for 20-year (2020), month=12, day=31
QDate decoded = dateHolder.value();

if (decoded.isValid()) {
    qDebug() << "Decoded date:" << decoded.toString(Qt::ISODate);
    // e.g. "Decoded date: 2020-12-31"
} else {
    qDebug() << "Invalid date in BCD fields!";
}
```

### Example 2: Using the returned QDate in date arithmetic

```cpp
// BCD fields for Jan 1, 2021
MyDateBCD newYearBCD(0x21, 0x01, 0x01);
QDate newYear = newYearBCD.value();

// Add one day
QDate nextDay = newYear.addDays(1);

qDebug() << "New Year's Day:" << newYear.toString("dd MMM yyyy");
qDebug() << "Next day:"        << nextDay.toString("dd MMM yyyy");
// Expected output:
// "New Year's Day: 01 Jan 2021"
// "Next day: 02 Jan 2021"
```

---

## Notes

- **BCD decoding**: The fields `bcdYear`, `bcdMonth`, and `bcdDay` are assumed to be stored in Binary‑Coded Decimal format. This method relies on their integer representation being the correct decimal values for year/month/day.
- **QDate constructor**: Qt’s `QDate` constructor expects decimal integers. Ensure your BCD→decimal conversion is correct before storing them in these member variables.
- **Inline for performance**: Declaring this method `inline` minimizes call overhead, making it suitable for performance‑sensitive code paths.
- **Validity**: Always verify the returned date with `isValid()` if the source of the BCD data may be untrusted or potentially corrupted.
```

# uint32_t

# Overview
Provides an implicit conversion operator to `uint32_t`, enabling objects of this type to be treated as a 32‑bit integer. Under the hood, it simply forwards to the `value()` accessor and returns whatever raw object reference (`uint64_t`) that method produces, implicitly truncating it to 32 bits. This allows you to interoperate with APIs or legacy code that expect a 32‑bit token while still working with the richer 64‑bit reference model internally.

# Parameters
This operator takes no explicit parameters. It acts on the instance (`*this`) and retrieves the underlying raw reference using `value()`.

# Returns
| Type       | Description |
|------------|-------------|
| `uint32_t` | The lower 32 bits of the raw object reference returned by `value()`. The upper 32 bits are discarded. If the original `value()` is `0`, this conversion also yields `0`._

# Exceptions / Errors
- **Inherited behavior from `value()`**  
  Any exceptions thrown by `value()` (and transitively by `PListReader::readObjectRef`) propagate through this operator:
  - `std::out_of_range` — if the underlying object index is invalid.
  - `std::runtime_error` — if the plist data is corrupted or unreadable.
  - Any other exception types raised by your `PListReader` implementation.
- **No additional exceptions**  
  This operator performs no additional error handling; it simply forwards to `value()`.

# Examples

### Example 1: Casting a plist reference for a legacy API
```cpp
PListReader reader("Config.plist");
PListArray settings = reader.root().array("Settings");

// Legacy subsystem expects a 32-bit handle, so perform an implicit conversion.
uint32_t legacyHandle = static_cast<uint32_t>(settings.value(3));
legacySubsystem.processHandle(legacyHandle);
```

### Example 2: Storing truncated tokens in a compact table
```cpp
PListReader reader("Resources.plist");
PListArray assets = reader.root().array("AssetRefs");

std::vector<uint32_t> compactLookup;
compactLookup.reserve(assets.size());

for (uint64_t i = 0, n = assets.size(); i < n; ++i) {
    uint32_t entry = assets.value(i);  // implicit uint32_t conversion
    compactLookup.push_back(entry);
}

useCompactLookup(compactLookup);
```

# Notes
- **Truncation warning**: Because this operator narrows from `uint64_t` to `uint32_t`, any values that require more than 32 bits will lose the high-order portion. Use this conversion only when you are certain the reference fits within 32 bits or when interacting with APIs that mandate the truncation.
- **Zero references**: If `value()` returns `0` (e.g., because `m_reader == nullptr` or the stored reference itself is `0`), the result of this operator is also `0`.
- **Performance**: The conversion itself is extremely cheap. However, retrieving the underlying reference via `value()` may involve bounds checking or reader lookups, so batch operations should still be optimized at the higher level.
- **Thread safety**: The operator is `const`, but thread safety depends on the `PListReader`. Synchronize access if the reader is shared across threads.

*Document generated by an expert software engineer.*

# value

### Overview
`value()` decodes a compact, 32-bit timestamp and returns the corresponding [`QDateTime`](https://doc.qt.io/qt-6/qdatetime.html). The timestamp is stored in the `data` member using tightly packed bit fields: the year (offset from 1990), month, day, hour, minute, and seconds (in 2‑second increments). Calling this method reconstructs the original date and time in a human-readable `QDateTime`.

### Parameters
This method takes no parameters and is declared `const`. It merely interprets the internally stored `data`.

### Returns
- **Type:** `QDateTime`
- **Description:** A `QDateTime` composed from the decoded year, month, day, hour, minute, and second components extracted from the `data` bit field.

### Exceptions / Errors
- None. The method assumes that `data` holds a valid encoded timestamp. If `data` contains out‑of‑range values, the resulting `QDateTime` may be invalid (`QDateTime::isValid()` will be `false`), but no exceptions are thrown.

### Examples

```cpp
// Example 1: Reading the decoded timestamp.
const PackedTimestamp timestamp(0x8247A5DC); // hypothetical encoded value
QDateTime decoded = timestamp.value();
if (decoded.isValid()) {
    qDebug() << "Decoded datetime:" << decoded.toString(Qt::ISODate);
}
```

```cpp
// Example 2: Comparing decoded timestamps.
PackedTimestamp start(0x801E4C00); // start time
PackedTimestamp end(0x801E6C80);   // later time
if (start.value() < end.value()) {
    qDebug() << "Progressing forward in time.";
}
```

### Notes
- The bit layout is as follows:
  - Year: bits 25–31, added to 1990.
  - Month: bits 21–24 (1–12).
  - Day: bits 16–20 (1–31).
  - Hour: bits 11–15 (0–23).
  - Minute: bits 5–10 (0–59).
  - Seconds: bits 0–4, stored as multiples of 2 seconds (`value * 2`).
- Because seconds are multiplied by 2, the stored resolution is 2 seconds; timestamps cannot represent odd-numbered seconds.
- The `QDateTime` is constructed using Qt’s default calendar and time zone (typically UTC unless overridden elsewhere). If a specific time zone is required, further transformation should be applied after calling `value()`.
- Invalid packed data (e.g., a month of 0) results in an invalid `QDateTime`, which can be detected via `QDateTime::isValid()`.