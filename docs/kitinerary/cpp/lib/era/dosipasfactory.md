# decodeDataType

## `decodeDataType`

### Overview
`decodeDataType` is responsible for interpreting binary data according to a specified format descriptor. The function focuses on decoding Field Control Blocks (FCB) from an input format specifier and accompanying raw data, producing a `QVariant` that encapsulates the resulting strongly-typed value. If decoding fails or the format specifies unsupported constructs (e.g., Field Control Descriptors (FCD) or vendor extensions), the function returns an empty `QVariant`.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `format` | `QByteArrayView` | A non-owning view of the format descriptor that describes how the binary data should be decoded (e.g., FCB-specific metadata). |
| `data` | `const QByteArray &` | The raw byte sequence to be interpreted according to `format`. |

### Returns
- **Type:** `QVariant`  
- **Description:** A `QVariant` containing the decoded value corresponding to the decoded FCB. If decoding is unsuccessful (e.g., the format does not represent a supported FCB), an empty `QVariant` is returned.

### Exceptions/Errors
- The function itself does not throw exceptions. However, decoding relies on `decodeFcb`; if that helper returns `std::nullopt`, the result is an empty `QVariant`. Any errors or invalid formats detected within `decodeFcb` should be handled within that helper or propagate via optional absence.

### Examples

#### Example 1: Decoding a simple numeric field
```cpp
QByteArray format = /* format bytes describing a numeric FCB */;
QByteArray data = /* bytes representing the numeric value */;
QVariant decoded = DosipasFactory::decodeDataType(format, data);
if (decoded.isValid()) {
    qDebug() << "Decoded numeric value:" << decoded.toInt();
}
```

#### Example 2: Handling unsupported descriptors
```cpp
QByteArray unsupportedFormat = /* format for FCD or vendor extension */; 
QByteArray data = /* some payload */;
QVariant decoded = DosipasFactory::decodeDataType(unsupportedFormat, data);
if (!decoded.isValid()) {
    qWarning() << "Format not yet supported; received empty QVariant.";
}
```

### Notes
- The current implementation only handles formats decodeable via `decodeFcb`. Support for Field Control Descriptors (FCD) and vendor-specific extensions is marked as TODO.
- `std::visit` is used to convert the decoded FCB variant into a `QVariant`, ensuring type-safe extraction regardless of which variant member is active.
- An empty `QVariant` is returned when no recognizable FCB is present, which can be used as a signal to upstream callers that decoding was incomplete.
- Ensure the format descriptor passed in stays in scope and valid for the duration of the call since `QByteArrayView` does not own the underlying data.

# decodeFcb

# `DosipasFactory::decodeFcb`

```cpp
std::optional<Fcb::UicRailTicketData> 
DosipasFactory::decodeFcb(QByteArrayView format, const QByteArray &data);
```

---

## Overview

The `decodeFcb` function parses raw ticket‑encoding bytes according to the specified FCB (Front‑Code‑Back) format version (FCB1/FCB2/FCB3) and returns a high‑level `Fcb::UicRailTicketData` object on success. If the format is unsupported or the data is invalid, it returns an empty `std::optional`.

This routine centralizes the version‐dependent decoding logic for UIC rail tickets, so callers do not need to manually dispatch to version‐specific parsers.

---

## Parameters

| Name     | Type                     | Description                                                                                                                                               |
|:---------|:-------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `format` | `QByteArrayView`         | A case‑sensitive ASCII tag indicating the FCB version:<br>• `"FCB3"` → use the Fcb::v3 parser<br>• `"FCB2"` → use the Fcb::v2 parser<br>• `"FCB1"` → use the Fcb::v13 parser |
| `data`   | `const QByteArray &`     | Raw byte buffer containing the ticket payload (FCB header + body). Must be in the format specified by `format`.                                           |

---

## Return Value

`std::optional<Fcb::UicRailTicketData>`

- **Has value**: A valid `Fcb::UicRailTicketData` instance if the decoding succeeded and `isValid()` is true.
- **`std::nullopt`**:  
  - The `format` string did not match any supported FCB version (`"FCB1"`, `"FCB2"`, or `"FCB3"`), **or**  
  - The parser determined that the `data` buffer is malformed or contains invalid fields (`isValid()` returned false).

---

## Errors & Exceptions

- This function does **not** throw exceptions for format checking or validation failures.  
- Any memory or Qt‐related exceptions (e.g., from `QByteArray` operations) propagate normally according to Qt’s exception guarantees.
- Invalid input yields an empty `std::optional` rather than an exception.

---

## Examples

### Example 1: Successful decode of an FCB3 ticket

```cpp
#include <QByteArray>
#include <optional>
#include "dosipasfactory.h"
#include "uicrailticketdata.h"

int main()
{
    // Suppose this QByteArray comes from scanning a QR code or reading NFC data
    QByteArray rawFcb3 = /* … fetched FCB3 raw bytes … */;

    // Decode as FCB3
    auto ticketOpt = DosipasFactory::decodeFcb("FCB3", rawFcb3);
    if (ticketOpt) {
        const auto &ticket = *ticketOpt;
        qDebug() << "Passenger Name:" << ticket.passengerName();
        qDebug() << "Departure Station:" << ticket.departureStation();
        qDebug() << "Arrival Station:" << ticket.arrivalStation();
        // … process the rest of ticket fields …
    }
    else {
        qWarning() << "Failed to decode FCB3 ticket: invalid format or corrupted data.";
    }

    return 0;
}
```

### Example 2: Handling unsupported format or invalid data

```cpp
#include <QByteArray>
#include <optional>
#include "dosipasfactory.h"

void processTicket(const QByteArray &buffer, QByteArrayView formatTag)
{
    auto maybeTicket = DosipasFactory::decodeFcb(formatTag, buffer);

    if (!maybeTicket) {
        // Common failure path for unsupported formats or corrupted payloads
        qWarning() << "decodeFcb failed for format" << formatTag;
        // Optional: take remedial action (log, notify user, retry, etc.)
        return;
    }

    // Safe to dereference and use:
    const auto &ticket = *maybeTicket;
    // … further processing …
}
```

---

## Notes

- **Supported versions**:
  - `"FCB3"` → Uses `Fcb::v3::UicRailTicketData`.
  - `"FCB2"` → Uses `Fcb::v2::UicRailTicketData`.
  - `"FCB1"` → Uses `Fcb::v13::UicRailTicketData`.
- **Version mapping quirk**:  
  FCB1 is implemented by the `v13` namespace (legacy compatibility).
- **Validation**:  
  Each version‐specific parser invokes `isValid()` internally. Invalid or truncated payloads are rejected.
- **No side‑effects**:  
  The function does not modify the input buffers (`format` or `data`).
- **Extensibility**:  
  To support a new FCB version (e.g., `"FCB4"`), add a corresponding `if` block that instantiates `Fcb::v4::UicRailTicketData` and checks `isValid()`.
- **Thread safety**:  
  As long as Qt containers are used in a thread‑safe manner, this function is reentrant and stateless.

---

*Documentation generated for DosipasFactory::decodeFcb – April 2023*