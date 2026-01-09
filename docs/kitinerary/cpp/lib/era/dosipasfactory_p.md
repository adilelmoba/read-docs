# decodeDataType

# `decodeDataType`

## Overview
`decodeDataType` is a templated helper that simplifies decoding a binary data payload by delegating to the core `decodeDataType(format, data)` overload. It accepts a descriptor object (`dataType`) that exposes two members—`dataFormat` and `data`—and forwards them to the format-aware decoder. This allows clients holding decoded metadata structures to transparently obtain a strongly-typed representation (`QVariant`) of the payload without manually unpacking the descriptor.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `dataType` | `const T &` | A descriptor object of type `T` that must provide accessible `dataFormat` (e.g., `QByteArray`, `QByteArrayView`) and `data` (`QByteArray`). The function forwards these members to the format-aware decoder, so they must describe the Field Control Block (FCB) and raw value, respectively. |

> **Requirement:** `T` must expose `dataFormat` and `data` members compatible with the base `decodeDataType(QByteArrayView, const QByteArray &)`. If these members are missing or do not represent a valid format/data pair, the result will be an empty `QVariant`.

## Returns
- **Type:** `QVariant`  
- **Description:** A `QVariant` encapsulating the decoded FCB value produced by `decodeDataType(dataType.dataFormat, dataType.data)`. If decoding fails—for example, due to unsupported descriptors or malformed input—an empty `QVariant` is returned.

## Exceptions/Errors
- The method itself is `[[nodiscard]]` and marked `static inline`. It does not throw exceptions directly.
- Underlying decoding logic relies on `decodeFcb`. If `decodeFcb` is unable to interpret the provided format/data pair (returns `std::nullopt`), the final result is an empty `QVariant`.
- Unsupported constructs (e.g., Field Control Descriptors (FCD), vendor extensions) currently result in an empty `QVariant`, signalling to callers that decoding could not be completed.

## Examples

### Example 1: Decoding from a descriptor object
```cpp
struct Descriptor {
    QByteArray dataFormat;
    QByteArray data;
};

// Populate descriptor with format bytes for an integer FCB.
Descriptor descriptor = { formatPayload, rawData };
QVariant decodedValue = DosipasFactory::decodeDataType(descriptor);
if (decodedValue.isValid()) {
    qDebug() << "Decoded value:" << decodedValue.toInt();
} else {
    qWarning() << "Unable to decode descriptor.";
}
```

### Example 2: Using a parsed message component
```cpp
// Assume `messageComponent` is of a type that stores both format and data.
auto decoded = DosipasFactory::decodeDataType(messageComponent);
if (!decoded.isValid()) {
    qWarning() << "Unsupported or invalid format; received empty QVariant.";
}
```

## Notes
- This helper acts as a thin wrapper around `decodeDataType(QByteArrayView, const QByteArray &)`. It is particularly convenient when client code already maintains structures that bundle format and payload bytes.
- The templated signature promotes reuse without duplicating decoding logic.
- Caller must ensure the lifetime of `dataFormat` (and the underlying data it references) spans the duration of the call, because `QByteArrayView` is non-owning.
- An empty `QVariant` communicates decoding failure, letting upstream callers decide how to handle unsupported formats or corrupted data.

# decodeFcb

# `decodeFcb`

## Overview
`decodeFcb` is a convenience template helper that extracts the FCB format tag and raw payload from an arbitrary ticket-like structure and delegates to `DosipasFactory::decodeFcb`. It centralizes the decoding logic by forwarding the `dataFormat` and `data` members of the provided object, enabling uniform parsing of FCB (Front-Code-Back) rail ticket payloads without requiring callers to manually unwrap the container structure.

## Parameters

| Name       | Type | Description |
|------------|------|-------------|
| `dataType`  | `const T &` | Any value (typically a Qt or domain-specific datatype) that exposes two members:<br>• `dataFormat` (a `QByteArrayView` tag such as `"FCB1"`, `"FCB2"`, `"FCB3"`) and<br>• `data` (a `QByteArray` containing the ticket bytes). This function forwards those members to the actual decoder. |

> **Note:** `T` must provide `dataFormat` and `data` members compatible with `DosipasFactory::decodeFcb`. No compile-time constraint enforcement is present in this helper, so misuse will result in compilation errors due to missing members.

## Returns

`std::optional<Fcb::UicRailTicketData>`

- **Has value**: The parsed ticket when the forwarded format tag is recognized and the inner decoder validates the payload.
- **`std::nullopt`**: Either the format tag is unsupported (`"FCB1"`, `"FCB2"`, or `"FCB3"` are the only supported tags), or the forwarded payload is malformed/incomplete and the underlying decoder rejects it (`isValid()` returns false).

## Exceptions / Errors

- This helper function does not throw exceptions for format or validation failures.
- Any exceptions arising from copying/moving `QByteArray` or `QByteArrayView` propagate as per Qt’s guarantees.
- Invalid input or an unsupported format simply results in an empty `std::optional` rather than an exception.

## Examples

### Example 1: Decoding from a QR scan result object

```cpp
struct TicketScanResult {
    QByteArrayView dataFormat;
    QByteArray data;
};

std::optional<Fcb::UicRailTicketData> decodeScanResult(const TicketScanResult &scan)
{
    return decodeFcb(scan); // forwards scan.dataFormat and scan.data
}

void handleScan(const TicketScanResult &scan)
{
    if (auto ticket = decodeScanResult(scan)) {
        qInfo() << "Decoded passenger:" << ticket->passengerName();
    } else {
        qWarning() << "Invalid scan result for format" << scan.dataFormat;
    }
}
```

### Example 2: Processing nested ticket container

```cpp
struct TicketEnvelope {
    QString id;
    QByteArrayView dataFormat;
    QByteArray data;
    QDateTime receivedAt;
};

void processEnvelope(const TicketEnvelope &envelope)
{
    auto maybeTicket = decodeFcb(envelope);
    if (!maybeTicket) {
        qWarning() << "Failed to decode envelope" << envelope.id << "format" << envelope.dataFormat;
        return;
    }

    const auto &ticket = *maybeTicket;
    qDebug() << "Envelope" << envelope.id << "contains ticket for" << ticket.departureStation()
             << "→" << ticket.arrivalStation();
}
```

## Notes

- Internally, this helper simply calls `DosipasFactory::decodeFcb(dataType.dataFormat, dataType.data)`.
- Supported format tags are `"FCB1"` (mapped to `Fcb::v13` parser), `"FCB2"`, and `"FCB3"`.
- Because it is `static inline`, this function is header-only, zero-cost, and suitable for use in template-heavy contexts.
- The function is reentrant and side-effect-free; it does not modify the passed-in data structures.
- To add support for additional FCB versions, the underlying `DosipasFactory::decodeFcb` must be extended.