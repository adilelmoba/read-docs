# canHandleData

```markdown
# `ElbDocumentProcessor::canHandleData`

Determines whether a given block of raw data represents a valid ELB (ELBTicket) payload. This method is typically used in document processing pipelines to quickly filter out non‑ELB data before attempting more expensive parsing or decoding operations.

---

## Function Signature

```cpp
bool ElbDocumentProcessor::canHandleData(
    const QByteArray &encodedData,
    [[maybe_unused]] QStringView fileName
) const;
```

---

## Overview

`canHandleData` checks if the provided `encodedData` matches the format expected by the ELB ticket specification. Internally, it delegates the check to `ELBTicket::maybeELBTicket()`. If the data appears to conform to the ELBTicket format, the method returns `true`; otherwise, it returns `false`. The optional `fileName` parameter is currently unused but reserved for future file‑based heuristics (e.g., extension checks or metadata hints).

---

## Parameters

| Name          | Type                | Description                                                                                  |
| ------------- | ------------------- | -------------------------------------------------------------------------------------------- |
| `encodedData` | `const QByteArray&` | The raw byte buffer containing potentially encoded ELB ticket data.                           |
| `fileName`    | `QStringView`       | (Unused) A hint of the original filename or path. Reserved for future filename‑based checks. |

---

## Returns

| Type   | Description                                                                                               |
| ------ | --------------------------------------------------------------------------------------------------------- |
| `bool` | `true` if `encodedData` passes the ELBTicket format sniff test; `false` otherwise.                         |

---

## Exceptions / Errors

- This method does **not** throw exceptions.
- Any failure in the underlying `ELBTicket::maybeELBTicket()` check is surfaced as a `false` return value—no error codes or exceptions are emitted.

---

## Usage Examples

### Example 1: Basic Byte Array Check

```cpp
#include <QByteArray>
#include "ElbDocumentProcessor.h"

// Suppose you already have a QByteArray containing some data:
QByteArray rawData = ...; 

ElbDocumentProcessor processor;
if (processor.canHandleData(rawData, QStringView{})) {
    qDebug() << "Data looks like a valid ELB ticket.";
} else {
    qDebug() << "Not an ELB ticket payload.";
}
```

### Example 2: Loading from a File Before Check

```cpp
#include <QFile>
#include <QDebug>
#include "ElbDocumentProcessor.h"

QFile file("ticket.elb");
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Failed to open file for reading.";
    return;
}

QByteArray fileData = file.readAll();
file.close();

ElbDocumentProcessor processor;
if (processor.canHandleData(fileData, QStringView(file.fileName()))) {
    qDebug() << "The file contains a probable ELB ticket.";
} else {
    qDebug() << "The file is not recognized as an ELB ticket.";
}
```

---

## Notes

- **Delegation**: This method simply calls `ELBTicket::maybeELBTicket(encodedData)` under the hood. All format‑specific logic resides in the `ELBTicket` helper.
- **Performance**: The check is designed to be lightweight (a “sniff”/“magic‑number” style test). It is suitable for use in file‑type detection layers or quick‑exit paths in document pipelines.
- **`fileName` Parameter**: Marked with `[[maybe_unused]]` in the signature. Currently, no filename heuristics are applied. Future enhancements may leverage this to implement extension‑based checks or to examine metadata.
- **Thread Safety**: The method is `const` and relies only on read‑only operations; it is safe to call concurrently on the same `ElbDocumentProcessor` instance from multiple threads, provided that `ELBTicket::maybeELBTicket()` itself is thread‑safe.
```

# createNodeFromData

# `createNodeFromData`

---

## Overview

`createNodeFromData` is a convenience method of the `ElbDocumentProcessor` class that takes a raw, encoded byte stream and transforms it into a fully initialized `ExtractorDocumentNode`. Internally, it attempts to parse the incoming data as an `ELBTicket`. If parsing succeeds, the node’s content is set to the parsed ticket; otherwise, an empty node (with no content) is returned. This function encapsulates parsing logic and node creation in a single call, simplifying client‑side code for building document nodes from encoded data.

---

## Signature

```cpp
ExtractorDocumentNode ElbDocumentProcessor::createNodeFromData(
    const QByteArray &encodedData
) const;
```

---

## Parameters

| Name          | Type              | Description                                                                                                        |
|---------------|-------------------|--------------------------------------------------------------------------------------------------------------------|
| `encodedData` | `QByteArray const&` | A byte array containing the raw, encoded representation of an `ELBTicket`. This data will be parsed to extract ticket details. |

---

## Returns

| Type                   | Description                                                                                                          |
|------------------------|----------------------------------------------------------------------------------------------------------------------|
| `ExtractorDocumentNode` | A new document node. If `encodedData` was successfully parsed as an `ELBTicket`, the node’s content is set to that ticket; otherwise, it remains empty. |

---

## Exceptions / Errors

This method does **not** throw exceptions itself. However, the following considerations apply:

- **Silent Failure**  
  If `ELBTicket::parse(encodedData)` fails (e.g., due to malformed or incomplete data), the method simply returns an empty node without content.  
- **Parsing Errors**  
  Any error conditions within `ELBTicket::parse` (such as invalid format, checksum mismatch, or corruption) should be handled or logged within the `ELBTicket::parse` implementation. Clients of `createNodeFromData` can detect a “no-content” node and react accordingly.

---

## Usage Examples

### Example 1: Basic Usage

```cpp
#include "ElbDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include <QFile>
#include <QByteArray>

int main()
{
    // Load an encoded ticket file
    QFile file(":/data/ticket.elb");
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open ticket file.";
        return -1;
    }

    QByteArray rawData = file.readAll();
    ElbDocumentProcessor processor;

    // Create a document node from the raw data
    ExtractorDocumentNode node = processor.createNodeFromData(rawData);

    if (node.hasContent()) {
        qDebug() << "Ticket parsed successfully!";
        // Further processing...
    } else {
        qDebug() << "Failed to parse ticket. Node is empty.";
    }

    return 0;
}
```

### Example 2: Integrating with a Document Workflow

```cpp
void processIncomingTicket(const QByteArray& incomingData)
{
    ElbDocumentProcessor processor;
    ExtractorDocumentNode node = processor.createNodeFromData(incomingData);

    if (!node.hasContent()) {
        // Handle parse failure (e.g., send error response, retry, etc.)
        emit ticketProcessingError("Invalid or corrupted ticket data.");
        return;
    }

    // Enqueue the valid node for further steps in the extraction pipeline
    TicketExtractionQueue::instance().enqueue(node);
}

// Somewhere else in the pipeline...
processIncomingTicket(receivedByteArrayFromNetwork());
```

---

## Notes

- **Immutable Input**: The input `QByteArray` is passed by const reference to avoid unnecessary copying.  
- **Lazy Parsing**: Parsing occurs only once per call. If you need to reuse the same data for multiple nodes, consider caching the result of `ELBTicket::parse`.  
- **Content Check**: Clients should always verify `node.hasContent()` (or equivalent) before attempting to access the ticket data.  
- **Thread Safety**:  
  - The method itself is `const` and does not modify any member state of `ElbDocumentProcessor`.  
  - Ensure that `ELBTicket::parse` and `ExtractorDocumentNode::setContent` are thread-safe if used in concurrent contexts.  
- **Error Logging**: For enhanced diagnostics, consider adding logging inside `ELBTicket::parse` to capture parsing failures and reasons.

---

*Document generated on* `YYYY-MM-DD` *by the ElbDocumentProcessor team.*

# canHandleData

# `SsbDocumentProcessor::canHandleData`

```cpp
bool SsbDocumentProcessor::canHandleData(
    const QByteArray &encodedData,
    [[maybe_unused]] QStringView fileName
) const;
```

---

## Overview

`canHandleData` is a quick pre‑flight check used by the `SsbDocumentProcessor` to determine whether the given raw data is potentially an SSB (Secure Storage Blob) ticket. Internally, it delegates the actual detection logic to `SSBTicketReader::maybeSSB()`. This method is typically invoked before attempting a full parse or decryption of the document.

---

## Parameters

| Name         | Type               | Description                                                                               |
|:-------------|:-------------------|:------------------------------------------------------------------------------------------|
| `encodedData`| `const QByteArray&`| A byte array containing the raw file data (e.g., the contents of an SSB ticket file).    |
| `fileName`   | `QStringView`      | An optional view on the file name or path. Currently unused (`[[maybe_unused]]`), but provided for future diagnostics or logging. |

---

## Returns

| Return Type | Description                                                                                  |
|:------------|:---------------------------------------------------------------------------------------------|
| `bool`      | `true` if the input bytes **may** conform to the SSB ticket format (per `maybeSSB` logic); <br>`false` otherwise.|

---

## Exceptions / Error Handling

- **No exceptions** are thrown by `canHandleData`.  
- If `encodedData` is malformed or too short to be recognized as SSB, `maybeSSB` will simply return `false`.

---

## Examples

### Example 1: Checking a file on disk

```cpp
#include <QFile>
#include <QDebug>

// ... (assume SSBTicketReader and SsbDocumentProcessor are included)

void tryProcessSSB(const QString &path)
{
    QFile file(path);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Unable to open file:" << path;
        return;
    }

    QByteArray rawData = file.readAll();
    SsbDocumentProcessor processor;

    if (processor.canHandleData(rawData, path)) {
        qDebug() << "This looks like an SSB ticket:" << path;
        // Proceed with full parsing/decryption...
    } else {
        qDebug() << "Not an SSB ticket:" << path;
    }
}
```

### Example 2: Validating raw data in memory

```cpp
#include <QDebug>

// ... (assume SSBTicketReader and SsbDocumentProcessor are included)

void validateBuffer(const QByteArray &buffer)
{
    SsbDocumentProcessor processor;

    // The fileName parameter can be left empty if unknown
    if (processor.canHandleData(buffer, QStringView{})) {
        qDebug() << "Buffer contains a valid SSB structure.";
    } else {
        qDebug() << "Buffer is not a valid SSB ticket.";
    }
}

// Usage:
QByteArray testData = /* some data source */;
validateBuffer(testData);
```

---

## Notes

- **Delegation**: This method does **not** perform full parsing or integrity checks. It merely calls `SSBTicketReader::maybeSSB(encodedData)` to detect whether the data *might* be in an SSB format.
- **Performance**: Since it only peeks at headers/magic bytes, this check is very fast and suitable for filtering data before attempting more expensive operations.
- **`fileName` Parameter**: Marked with `[[maybe_unused]]`. It is not used in the current implementation but exists to support future enhancements such as logging, MIME‐type inference, or custom heuristics based on file extension.
- **Thread Safety**: This method is `const` and stateless. Multiple threads may call it concurrently on the same `SsbDocumentProcessor` instance without any locking.
- **False Positives/Negatives**: As with any “maybe” detection function, there is a small chance of false positives (non‑SSB data passing the check) or false negatives (minimal/truncated SSB tickets failing). Always follow up with a robust parsing stage.

# createNodeFromData

```markdown
# `SsbDocumentProcessor::createNodeFromData`

Generate an `ExtractorDocumentNode` by decoding raw SSB‑ticket data. Internally, this function uses the `SSBTicketReader` to parse the provided byte stream and sets the resulting payload as the node’s content.

---

## Overview

The `createNodeFromData` member function of `SsbDocumentProcessor` takes a `QByteArray` containing encoded SSB‑ticket data, decodes it via `SSBTicketReader::read(...)`, and returns a fully initialized `ExtractorDocumentNode`. This utility is typically used when you need to convert a binary‑encoded SSB ticket payload into a document node suitable for further processing or indexing.

---

## Prototype

```cpp
ExtractorDocumentNode
SsbDocumentProcessor::createNodeFromData(const QByteArray &encodedData) const;
```

---

## Parameters

| Name         | Type             | Description                                                                              |
|:-------------|:-----------------|:-----------------------------------------------------------------------------------------|
| `encodedData`| `const QByteArray&` | A reference to a byte array containing the SSB‑ticket encoded payload. Must remain valid until the call completes. |

---

## Returns

**Type:** `ExtractorDocumentNode`  
**Description:**  
An `ExtractorDocumentNode` instance whose content has been set to the decoded data returned by `SSBTicketReader::read(encodedData)`. The returned node is a value object; move semantics or Return Value Optimization (RVO) will typically avoid extra copies.

---

## Exceptions / Error Handling

This function may propagate exceptions thrown by the underlying decoding or memory-allocation routines:

| Exception Type                          | Condition                                                                                        |
|:----------------------------------------|:-------------------------------------------------------------------------------------------------|
| `SSBTicketReader::ParseException` (or similar) | Thrown if the input data is malformed, truncated or fails validation according to SSB‑ticket rules. |
| `std::bad_alloc`                        | Thrown if memory allocation for the node or decoded content fails.                               |
| Other `std::exception` derived types    | Propagated if encountered by Qt or elsewhere during decoding.                                     |

> **Note:** Catch and handle these exceptions at a higher level if you need graceful degradation or error reporting.

---

## Usage Examples

### Example 1: Basic decoding and inspection

```cpp
#include "SsbDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include "SSBTicketReader.h"
#include <QFile>
#include <QByteArray>
#include <iostream>

int main()
{
    // Read the raw SSB‑ticket file into memory
    QFile file("ticket.ssb");
    if (!file.open(QIODevice::ReadOnly)) {
        std::cerr << "Failed to open ticket.ssb\n";
        return -1;
    }
    QByteArray rawData = file.readAll();
    file.close();

    // Decode into an ExtractorDocumentNode
    SsbDocumentProcessor processor;
    try {
        ExtractorDocumentNode node = processor.createNodeFromData(rawData);
        std::cout << "Decoded content size: "
                  << node.content().size() << " bytes\n";
        // Further processing...
    }
    catch (const std::exception &ex) {
        std::cerr << "Decoding failed: " << ex.what() << "\n";
        return -1;
    }

    return 0;
}
```

### Example 2: Integrating into a document‐processing pipeline

```cpp
#include "SsbDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include "DocumentPipeline.h"

void processTicketStream(const QByteArray &ticketBytes, DocumentPipeline &pipeline)
{
    SsbDocumentProcessor processor;
    try {
        // Create node from raw ticket data
        ExtractorDocumentNode node = processor.createNodeFromData(ticketBytes);

        // Feed the node into a custom processing pipeline
        pipeline.enqueue(node);
    }
    catch (const SSBTicketReader::ParseException &pe) {
        // Log or handle bad format
        qWarning() << "SSB ticket parse error:" << pe.what();
    }
    catch (const std::exception &e) {
        // Handle other errors (e.g., memory, I/O)
        qCritical() << "Unexpected error while creating node:" << e.what();
    }
}
```

---

## Notes and Considerations

- **Thread Safety**  
  The method itself is `const` and does not mutate the `SsbDocumentProcessor` instance. However, ensure that `SSBTicketReader::read()` is thread‑safe in your environment if you call this method concurrently.

- **Performance**  
  - For very large tickets, consider streaming input or chunked parsing if supported by your version of `SSBTicketReader`.  
  - The function returns by value but leverages RVO/move semantics; unnecessary copies are typically elided.

- **Memory Footprint**  
  The entire decoded content resides in memory inside the returned `ExtractorDocumentNode`. If you expect massive payloads, monitor memory usage or apply compression downstream.

- **Validation**  
  The caller is responsible for handling exceptions if the input data is invalid or corrupted. Always wrap calls in appropriate try/catch blocks when dealing with untrusted sources.

- **Extensibility**  
  If your application requires custom validation or transformation after decoding, perform these steps on the `ExtractorDocumentNode::content()` before further dispatch.

---

*End of documentation for `createNodeFromData`.*  
```

# makeStation

# `makeStation`

```cpp
[[nodiscard]] static TrainStation makeStation(int idType,
                                              const QString &alphaId,
                                              int numericId);
```

---

## Overview

`makeStation` constructs and returns a `TrainStation` object based on one of two identifier schemes:

1. **UIC numeric station code** (when `idType == 0`), possibly including a checksum digit  
2. **5‑character uppercase alpha code** (when `idType == 1`)

Depending on the inputs, it sets the station’s internal identifier (prefixed with `"uic:"`) and display name appropriately. If the inputs do not match any supported pattern, a default‑initialized `TrainStation` (with empty identifier and name) is returned.

---

## Parameters

| Name        | Type              | Description                                                                                                                                                 |
|-------------|-------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `idType`    | `int`             | **Identifier type selector**.  
&gt; `0` = numeric UIC station code.  
&gt; `1` = 5‑character uppercase alpha code.                                                                            |
| `alphaId`   | `const QString&`  | A potential 5‑letter station code (A–Z only). Only used when `idType == 1`. If the string is not exactly 5 uppercase letters, it is ignored.               |
| `numericId` | `int`             | A potential numeric station code. Only used when `idType == 0`. Must fall into one of the UIC‑defined ranges (with or without checksum digit) to be valid. |

---

## Return Value

**Type:** `TrainStation`

A `TrainStation` object whose `identifier` and `name` fields have been set according to the rules below. If no rule matches the inputs, the returned station remains default‑constructed (empty identifier and name).

---

## Behavior & Rules

| Condition                                                                                                                                                       | Action                                                                                           |
|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| `idType == 0` **and** `numericId` is 7 digits (1 000 000 < `numericId` < 9 999 999)                                                                              | • `identifier = "uic:" + numericId`  
• `name       = numericId`                                                                      |
| `idType == 0` **and** `numericId` is 8 digits (10 000 000 < `numericId` < 99 999 999) **and** last digit matches `UicStationCode::checksumDigit(numericId/10)` | • `identifier = "uic:" + (numericId/10)`  
• `name       = (numericId/10)`                                                                  |
| `idType == 1` **and** `alphaId.size() == 5` **and** all characters are uppercase                                                                              | • _Identifier is not defined (TODO)_  
• `name = alphaId`                                                                                |
| **Otherwise**                                                                                                                                                  | Return default‑constructed `TrainStation` (empty identifier and name).                           |

---

## Exceptions / Error Handling

- This function is **noexcept** with respect to application logic (does **not** throw exceptions).
- Invalid or unsupported `idType`, out‑of‑range `numericId`, or malformed `alphaId` simply yield a default station (empty identifier and name).

---

## Examples

```cpp
#include <QDebug>
#include "TrainStation.h"
#include "UicStationCode.h"

int main()
{
    // Example 1: 7‑digit UIC code without checksum
    TrainStation st1 = makeStation(0, "", 1234567);
    qDebug() << st1.identifier(); // "uic:1234567"
    qDebug() << st1.name();       // "1234567"

    // Example 2: 8‑digit UIC code with checksum
    // (Assume UicStationCode::checksumDigit(1234567) == 9)
    TrainStation st2 = makeStation(0, "", 12345679);
    qDebug() << st2.identifier(); // "uic:1234567"
    qDebug() << st2.name();       // "1234567"

    // Example 3: 5‑character uppercase alpha code
    TrainStation st3 = makeStation(1, "ABCDE", 0);
    qDebug() << st3.identifier(); // ""  (identifier not set for alpha codes)
    qDebug() << st3.name();       // "ABCDE"

    // Example 4: Invalid inputs → default station
    TrainStation st4 = makeStation(2, "aBc12", 42);
    qDebug() << st4.identifier(); // "" 
    qDebug() << st4.name();       // ""
}
```

---

## Notes

- **UIC Ranges & Checksum**  
  - Seven‑digit codes (1 000 000–9 999 999) are treated as base station IDs.  
  - Eight‑digit codes (10 000 000–99 999 999) include a trailing checksum; the function splits off the last digit and verifies it via `UicStationCode::checksumDigit(...)`.
- **Digit Separators**  
  C++14 digit separators (e.g. `10'00000`) are used in the implementation for readability.
- **Alpha Codes (`idType == 1`)**  
  Currently only the station name is set for valid 5‑letter uppercase codes. The identifier specification is marked as a TODO and may be defined in future revisions.
- **`[[nodiscard]]`**  
  The annotation ensures callers do not inadvertently discard the newly created `TrainStation`.

---

*End of documentation for `makeStation`.*

# preExtract

# `preExtract`

## Overview
`preExtract` inspects an `ExtractorDocumentNode` for embedded `SSBv3Ticket` content and maps it into the internal reservation/ticket model used by the extractor pipeline. When a ticket is present, it populates the appropriate fields such as provider, departure/arrival stations, seat information, validity window, and price. Depending on the ticket type and the completeness of station information, it either emits a fully populated `TrainReservation` or a more generic `Ticket` result so downstream processors can continue with whatever data is available.

## Parameters

| Name    | Type                             | Description |
|---------|----------------------------------|-------------|
| `node`  | `ExtractorDocumentNode &`        | The document node that may contain an `SSBv3Ticket`. `preExtract` reads ticket data from this node, enriches it, and writes extraction results back into the node. |
| `engine` | `const ExtractorEngine *`        | The extractor engine context. Not currently used by this method (`[[maybe_unused]]`), but provided for future needs such as logging or configuration access. |

## Returns
`void` – The function does not return a value. Instead, it populates the provided `node` with extraction results by calling `node.addResult(...)` when ticket data is successfully translated.

## Exceptions / Errors
`preExtract` does not throw exceptions. Any unsupported ticket types (e.g., `SSBv3Ticket::RPT`) or incomplete station information are handled gracefully:
- Unsupported ticket types log a warning via `qCWarning(Log)` and the method returns without adding results.
- Tickets lacking either departure or arrival station information result in a partially populated `Ticket` instance (with issuer and basic metadata) being emitted so that downstream logic can still work with the available data.

## Examples

### Example 1 – Processing an IRT/BOA Ticket (Type 1)
```cpp
ExtractorDocumentNode node = ...; // node contains an SSBv3Ticket of type IRT_RES_BOA
SsbDocumentProcessor processor;

processor.preExtract(node, nullptr);

// Result: node now holds a TrainReservation with provider, departure/arrival stations,
// coach/seat, departure day, and a Ticket referencing the reservation.
```

### Example 2 – Processing an NRT Ticket (Type 2)
```cpp
ExtractorDocumentNode node = ...; // node contains SSBv3Ticket representing a flexible NRT ticket
ExtractorEngine engine = ...;

processor.preExtract(node, &engine);

// Result: node contains a TrainReservation whose ticket has:
// - validFrom/validUntil spanning the whole travel window,
// - optional passenger name extracted from open text,
// - departure station, arrival station, and reservation metadata.
```

## Notes
- **Ticket Type Handling**  
  The method branches behavior based on `SSBv3Ticket::ticketTypeCode()`:
  - `IRT_RES_BOA`: Sets departure day, train number, coach/seat, and numeric stations as per type 1 fields.
  - `NRT`: Sets flexible validity range, possible passenger name, and station data from type 2 fields.
  - `GRT`: Similar to NRT but additionally records the group leader via `Person`.
  - `RPT`: Unsupported; the method logs a warning and exits.

- **Price Extraction**  
  After setting the ticket name, a `PriceFinder` is invoked to parse the highest price mentioned in the ticket’s `name` field. If a price is found, the ticket name is cleared and the price data is stored in the reservation.

- **Fallback to Generic Ticket**  
  If either departure or arrival station name is missing, the method adds only a `Ticket` result (with issuer information) instead of a full `TrainReservation`. This keeps data flowing for incomplete tickets such as platform passes.

- **Issuer and Ticket Tokens**  
  All ticket types set:
  - `issuer` from the ticket’s `issuerCode`.
  - `ticketToken` to `aztecbin:` plus the Base64-encoded raw ticket payload.
  - Reservation and ticket numbers from `ssb.tcn()`.

- **Seat Information**  
  Only type 1 tickets populate `TrainReservation::ticketedSeat` with coach and seat numbers derived from the type 1 fields.

- **Result Emission**  
  Results are stored in the `node` as a `QList<QVariant>` containing either a `Ticket` or `TrainReservation` (wrapped via `QVariant::fromValue`).