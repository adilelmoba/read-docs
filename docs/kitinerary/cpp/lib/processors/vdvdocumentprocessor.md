# canHandleData

# `VdvDocumentProcessor::canHandleData`

Determines whether a given byte sequence contains a valid VDV ticket format and therefore can be processed by this document processor.

---

## Overview

`canHandleData` is a quick “sniffer” function that inspects raw, encoded data and decides if it is likely a VDV (Verband Deutscher Verkehrsunternehmen) ticket. Internally, it delegates to `VdvTicketParser::maybeVdvTicket()`, which performs a lightweight check against known VDV ticket headers/signatures. This function does **not** fully parse the ticket; it only guarantees that the data *might* be a VDV ticket.

---

## Prototype

```cpp
bool canHandleData(const QByteArray &encodedData,
                   [[maybe_unused]] QStringView fileName) const;
```

---

## Parameters

| Name           | Type                    | Description                                                                                                                                         |
| -------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `encodedData`  | `const QByteArray &`    | The raw, encoded bytes of a document or ticket file. This buffer is analyzed to see if it matches the VDV ticket signature.                         |
| `fileName`     | `QStringView`           | (Currently unused) An optional view of the file name or URI associated with `encodedData`. May be used in the future for file-extension checks.     |

---

## Return Value

| Type   | Description                                                                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bool` | `true` if the provided data *may* be a valid VDV ticket; otherwise `false`. Note that `true` does **not** guarantee a fully valid ticket—only a match. |

---

## Exceptions / Errors

This function is **no‑throw**. It performs only a lightweight header/signature check and does not allocate or raise exceptions. Any deeper parsing errors are deferred to the underlying `VdvTicketParser` when you attempt a full parse.

---

## Examples

### Example 1: Checking a file on disk

```cpp
#include <QFile>
#include <QByteArray>
#include <QStringView>
#include "VdvDocumentProcessor.h"

void exampleFromFile()
{
    QFile file("ticket.vdv");
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open ticket.vdv";
        return;
    }

    QByteArray data = file.readAll();
    VdvDocumentProcessor processor;

    bool canHandle = processor.canHandleData(data, QStringView("ticket.vdv"));
    if (canHandle) {
        qDebug() << "This file is likely a VDV ticket.";
    } else {
        qDebug() << "This is not a VDV ticket.";
    }
}
```

### Example 2: Inspecting data from a network reply

```cpp
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QByteArray>
#include <QStringView>
#include "VdvDocumentProcessor.h"

void exampleFromNetwork()
{
    QNetworkAccessManager* mgr = new QNetworkAccessManager;
    QObject::connect(mgr, &QNetworkAccessManager::finished,
                     [mgr](QNetworkReply* reply) {
        QByteArray packet = reply->readAll();
        VdvDocumentProcessor processor;

        // fileName left empty because the source is dynamic
        if (processor.canHandleData(packet, QStringView())) {
            qDebug() << "Received a potential VDV ticket from server.";
        } else {
            qDebug() << "Server response is not a VDV ticket.";
        }
        reply->deleteLater();
        mgr->deleteLater();
    });

    mgr->get(QNetworkRequest(QUrl("https://api.example.com/getTicket")));
}
```

---

## Notes

- **Delegation to `VdvTicketParser`**  
  The real logic lives in `VdvTicketParser::maybeVdvTicket()`. This call usually checks for magic bytes, header fields, or version markers in the first few dozen bytes.
- **`[[maybe_unused]] fileName`**  
  The `fileName` parameter is annotated as `[[maybe_unused]]` because it is **not** used in the current implementation. It is reserved for future enhancements (for example, for a quick extension-based check before inspecting the data).
- **No full parsing**  
  A return value of `true` does not guarantee that later parsing will succeed. It only indicates that the data conforms to the minimal signature of a VDV ticket.
- **Performance**  
  `maybeVdvTicket()` is designed to be fast and non‑allocating; it only peeks at a small prefix of the data. Use `canHandleData()` to filter inputs before performing expensive operations.
- **Thread safety**  
  This function is `const` and safe to call concurrently on different instances of `VdvDocumentProcessor`. The thread safety of `VdvTicketParser::maybeVdvTicket()` depends on its own implementation (typically safe if it uses no shared mutable state).
---

*End of documentation.*

# createNodeFromData

# `VdvDocumentProcessor::createNodeFromData`

```cpp
ExtractorDocumentNode VdvDocumentProcessor::createNodeFromData(
    const QByteArray &encodedData
) const;
```

---

## Overview

Parses a raw VDV‑formatted ticket from a byte array and wraps the resulting ticket data into an `ExtractorDocumentNode`. If the parsing fails (e.g. due to corrupted or invalid input), returns an empty/default-constructed `ExtractorDocumentNode`.

---

## Parameters

| Name         | Type                  | Description                                           |
|--------------|-----------------------|-------------------------------------------------------|
| `encodedData`| `const QByteArray &`  | Raw VDV ticket data (binary or text) to be parsed.    |

---

## Returns

| Return Type              | Description                                                                                     |
|--------------------------|-------------------------------------------------------------------------------------------------|
| `ExtractorDocumentNode`  | A document node containing the parsed ticket content.                                           |
|                          | If parsing fails, this will be a default‑constructed (empty) node.                              |

---

## Exceptions / Errors

- **No exceptions** are thrown by this method itself.
- **Error Handling**  
  - If `VdvTicketParser::parse(...)` returns `false` (invalid, corrupted, or unsupported data), the method returns an empty `ExtractorDocumentNode`.
  - Callers should validate the returned node (e.g. check if it contains content).

---

## Examples

### Example 1: Parsing Valid VDV Ticket Data

```cpp
#include "VdvDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

void processValidTicket(const QByteArray &rawData)
{
    VdvDocumentProcessor processor;
    ExtractorDocumentNode node = processor.createNodeFromData(rawData);

    if (!node.isEmpty()) {
        // Successfully parsed – extract and use the ticket content
        QString ticketContent = node.content();
        qDebug() << "Parsed ticket content:" << ticketContent;
    } else {
        qWarning() << "Failed to parse VDV ticket data.";
    }
}
```

### Example 2: Handling Invalid or Corrupted Data

```cpp
#include "VdvDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include <Q_ASSERT>

void testInvalidData()
{
    QByteArray invalidData("not-a-valid-ticket");
    VdvDocumentProcessor processor;

    // Expect an empty node on parse failure
    ExtractorDocumentNode node = processor.createNodeFromData(invalidData);
    Q_ASSERT(node.isEmpty());  // node should be default‑constructed
    qDebug() << "As expected, invalid data returned an empty node.";
}
```

---

## Notes

- **Internal Parser**  
  Internally, this method instantiates a `VdvTicketParser` to decode and validate the input data.
  
- **Default‑Constructed Node**  
  On parse failure, `createNodeFromData` returns `{}` which invokes `ExtractorDocumentNode`’s default constructor. No content or metadata is set in that case.

- **Immutability**  
  The method is `const` and does not alter the state of the `VdvDocumentProcessor` instance.

- **Thread Safety**  
  Since both `VdvTicketParser` and `ExtractorDocumentNode` are locally instantiated within the method, this call is thread-safe provided those types have no hidden shared state.

- **Further Validation**  
  Consumers should inspect the returned `ExtractorDocumentNode` (using methods like `isEmpty()` or checking `content().isEmpty()`) before proceeding with business logic.

# preExtract

# `preExtract`

## Overview
`preExtract` prepares ticket data extracted from a `VdvTicket` embedded in an `ExtractorDocumentNode` and appends a structured `Ticket` result to the node. It interprets service class and header metadata to determine seat information, ticket naming, timing, holder data, and price/payment details before making the `Ticket` available for downstream processing.

## Parameters

| Name   | Type                                | Description |
|--------|-------------------------------------|-------------|
| `node` | `ExtractorDocumentNode &`           | Reference to the document node that contains the `VdvTicket`. The function reads ticket data from this node and writes the processed `Ticket` result back into it. |
| `engine` | `const ExtractorEngine *` (unused) | Optional pointer to the extractor engine that invoked this hook. The implementation is marked `[[maybe_unused]]` as it currently doesn’t rely on engine data but may be provided for future contextual needs. |

## Returns
- `void`  
  This function does not return a value; instead, it injects the processed `Ticket` data into the provided `node`.

## Exceptions / Errors
- **None thrown:** The function relies solely on data retrieval and setter methods; it does not throw exceptions. It does assume the presence of `VdvTicket` data and that base64 conversion succeeds. Data validity should be ensured upstream.

## Examples

### Example 1: Processing a Standard Second-Class Ticket
```cpp
ExtractorDocumentNode node = ...; // node contains a VdvTicket with serviceClass = SecondClass
VdvDocumentProcessor processor;
processor.preExtract(node, nullptr);

// Later on
const auto results = node.results();
const Ticket ticket = results.first().value<Ticket>();
Q_ASSERT(ticket.name() == i18n("Ticket"));
Q_ASSERT(ticket.seatingType() == "2");
```
This example demonstrates handling of typical second-class tickets where no special name or upgrade is applied.

### Example 2: Handling a First-Class Upgrade with Product Header
```cpp
ExtractorDocumentNode node = ...; // VdvTicket with serviceClass = FirstClassUpgrade and header productId 9999
VdvDocumentProcessor processor;
processor.preExtract(node, nullptr);

const Ticket ticket = node.results().first().value<Ticket>();
Q_ASSERT(ticket.name() == i18n("Upgrade"));
Q_ASSERT(ticket.seatingType() == "1");
Q_ASSERT(ticket.ticketToken().startsWith("aztecbin:"));
```
Here, the function recognizes first-class upgrades, assigns the "Upgrade" label, and encodes the raw VDV data as the ticket token.

## Notes
- **Seat Classification:** The function maps `VdvTicket::FirstClass` and `FirstClassUpgrade` to seating type `"1"`, `SecondClass` to `"2"`, and leaves unknown classes unset.
- **Ticket Token Generation:** to uniquely identify the ticket, raw VDV data is base64-encoded and prefixed with `"aztecbin:"`.
- **Name Resolution:** Upgrades get the localized name `"Upgrade"`. If there’s a header with specific `productId`s (9996 for Deutschlandsemesterticket, 9999 for Deutschlandticket), those localized names are used. Otherwise, the default localized term `"Ticket"` is applied.
- **Price Handling:** If `VdvTicketBasicData` is present and contains a price, it is converted from cents to euros and annotated with the `"EUR"` currency.
- **Result Injection:** The constructed `Ticket` is wrapped in a `QVariant` list and appended to the node so later stages of the extractor pipeline can consume it.

This ensures the extracted ticket is richly annotated without modifying the original extractor logic.