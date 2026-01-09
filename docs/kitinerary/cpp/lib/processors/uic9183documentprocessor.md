# Uic9183DocumentProcessor

# Uic9183DocumentProcessor

---

## Overview

The `Uic9183DocumentProcessor` is a lightweight helper class whose sole responsibility is to register two Qt meta‑types required for proper handling of UIC 918.3 ticket information and Vendor 0080 B/L (Booking List) order blocks within the KItinerary framework (or any other Qt‑based processing pipeline). By calling `qRegisterMetaType<>()` on these types at application startup, you enable:

- **QVariant** conversions for `KItinerary::Uic9183TicketLayoutField` and `KItinerary::Vendor0080BLOrderBlock`
- Usage of these types in **queued signal/slot** connections
- Automatic type introspection in **QML** or **QtConcurrent** jobs

Registering them once (ideally as early as possible in your `main()` function) ensures seamless integration of UIC 918.3 document parsing throughout your application.

---

## Constructor

```cpp
Uic9183DocumentProcessor::Uic9183DocumentProcessor()
```

### Parameters

This constructor takes **no** parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| —    | —    | No arguments. |

### Returns

This constructor does **not** return a value (i.e., its return type is `void`).

### Exceptions / Errors

This constructor is guaranteed **not** to throw C++ exceptions. Under the hood, `qRegisterMetaType<>()` may emit a runtime warning if a type cannot be registered, but it does not throw.

---

## Examples

Below are two practical examples demonstrating how and where to instantiate `Uic9183DocumentProcessor` in a typical Qt application.

---

### Example 1: Registering Meta‐Types at Application Startup

```cpp
#include <QCoreApplication>
#include "Uic9183DocumentProcessor.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Instantiate once to register the meta‑types globally
    Uic9183DocumentProcessor processor;

    // Now you can safely store/transfer these types in QVariant, signals, slots, etc.
    KItinerary::Uic9183TicketLayoutField layoutField;
    QVariant var = QVariant::fromValue(layoutField);
    Q_ASSERT(var.userType() == qMetaTypeId<KItinerary::Uic9183TicketLayoutField>());

    return app.exec();
}
```

---

### Example 2: Using with a QML‑Based UI

```cpp
#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include "Uic9183DocumentProcessor.h"

int main(int argc, char *argv[])
{
    QGuiApplication app(argc, argv);

    // Ensure UIC918.3 types are registered before loading QML
    Uic9183DocumentProcessor processor;

    QQmlApplicationEngine engine;
    engine.load(QUrl(QStringLiteral("qrc:/main.qml")));
    if (engine.rootObjects().isEmpty())
        return -1;

    return app.exec();
}
```

```qml
// main.qml
import QtQuick 2.12
import QtQuick.Controls 2.5

// After meta‑type registration, you can seamlessly expose these types in your QML
// (e.g. if you qmlRegisterUncreatableMetaObject them or pass them through context properties).

ApplicationWindow {
    title: qsTr("UIC 918.3 Ticket Viewer")
    width: 640
    height: 480
    visible: true

    // ...
}
```

---

## Notes

- **Single Registration**: Meta‑type registration is idempotent. Instantiating `Uic9183DocumentProcessor` multiple times is harmless but unnecessary. It is best practice to do this **once** at application startup.
- **Order of Initialization**: Always create your `Uic9183DocumentProcessor` (or otherwise call `qRegisterMetaType<>()` for these types) **before** any code paths that rely on QVariant conversions, queued signals/slots, or QML bindings involving `KItinerary::Uic9183TicketLayoutField` / `KItinerary::Vendor0080BLOrderBlock`.
- **Thread Safety**: Qt’s meta‑type system is thread‑safe for registrations up until the first use of the type in a queued connection. Registering in `main()` avoids race conditions.
- **No Additional Dependencies**: This class does not pull in heavy parsing logic itself. It only brings the two specific types into the Qt meta‑object system. Processing of UIC 918.3 XML or binary documents is handled elsewhere in the KItinerary library.

---

> **Author’s Note**:  
> The `Uic9183DocumentProcessor` was introduced to centralize meta‑type registration and avoid “meta‑type not registered” runtime errors when dealing with UIC 918.3 ticket layouts and Vendor 0080 booking lists. It keeps your application initialization clean and declarative. 👷‍♂️🚆📑

# canHandleData

# `Uic9183DocumentProcessor::canHandleData`

```cpp
bool Uic9183DocumentProcessor::canHandleData(
    const QByteArray &encodedData,
    [[maybe_unused]] QStringView fileName
) const;
```

---

## Overview

`canHandleData` is a quick, heuristic check that determines whether the provided raw data conforms to the UIC‑9183 document format. Internally, it delegates to `Uic9183Parser::maybeUic9183()`, which scans the byte stream for the signature or structure typical of UIC‑9183 files. This method is used by higher‑level document loading or plugin frameworks to decide if this processor should be used for further parsing.

---

## Parameters

| Name         | Type               | Description                                                                                         |
|--------------|--------------------|-----------------------------------------------------------------------------------------------------|
| `encodedData`| `const QByteArray&`| The complete content of the file or data buffer to be inspected. This should include the file header or signature bytes that identify a UIC‑9183 document. |
| `fileName`   | `QStringView`      | (Currently unused) The file name or path hint. Reserved for future use if filename‑based heuristics or extension checks are required. |

---

## Return Value

| Type    | Description                                                                                              |
|---------|----------------------------------------------------------------------------------------------------------|
| `bool`  | Returns `true` if `encodedData` appears to match the UIC‑9183 format; otherwise returns `false`.         |

---

## Exceptions / Errors

This function does **not** throw exceptions nor set error codes. It is a simple, noexcept‑equivalent check:
- Any invalid or empty data simply leads to a `false` result.
- No side effects or logging are performed here.

---

## Examples

### Example 1: Selecting a Processor Based on Raw Data

```cpp
#include "Uic9183DocumentProcessor.h"
#include <QFile>
#include <QDebug>

int main() {
    QFile file("path/to/document.uic");
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Cannot open file for reading.";
        return -1;
    }

    QByteArray rawData = file.read(1024); // read first 1KB for heuristic scan
    Uic9183DocumentProcessor processor;

    if (processor.canHandleData(rawData, file.fileName())) {
        qDebug() << "This looks like a UIC‑9183 document.";
        // Proceed to full parsing...
    } else {
        qDebug() << "Not a UIC‑9183 document.";
    }
    return 0;
}
```

### Example 2: Integrating into a Generic Document Loader

```cpp
#include "Uic9183DocumentProcessor.h"
#include "GenericDocumentLoader.h"  // fictitious framework header

void loadDocument(const QByteArray& data, QStringView name) {
    Uic9183DocumentProcessor uicProcessor;
    GenericDocumentLoader loader;

    if (uicProcessor.canHandleData(data, name)) {
        loader.setProcessor(&uicProcessor);
        loader.parse(data);
        qDebug() << "Loaded with UIC9183 processor.";
    } else {
        qDebug() << "Delegating to default processor.";
        loader.setProcessor(loader.defaultProcessor());
        loader.parse(data);
    }
}
```

---

## Notes

- **Heuristic check only**  
  This routine does _not_ fully parse or validate the document. It merely inspects a small signature or structural marker via `Uic9183Parser::maybeUic9183()`.
  
- **Performance considerations**  
  For large files, it’s common to scan only the first few kilobytes (or even less) since UIC‑9183 signatures are typically in the header. Reading the entire file into memory solely for this check is not required.

- **Thread safety**  
  The method is `const` and does not modify any shared state or allocate external resources, making it safe for concurrent calls on the same `Uic9183DocumentProcessor` instance.

- **Unused `fileName` parameter**  
  The `fileName` argument is tagged with `[[maybe_unused]]`—it exists for APIs that might choose to examine file extensions or naming conventions in the future. For now, it is ignored.

- **Extensibility**  
  If the UIC‑9183 format evolves or requires additional magic bytes, update `Uic9183Parser::maybeUic9183()` accordingly to keep this heuristic in sync.

# createNodeFromData

## Overview
`createNodeFromData` is a factory-style helper within `Uic9183DocumentProcessor` that converts raw UIC 9183 encoded byte data into an `ExtractorDocumentNode`. It delegates parsing responsibility to `Uic9183Parser`, validates the parsed result, and, if successful, populates an `ExtractorDocumentNode` with the parsed data. This method centralizes the decoding and validation steps so calling code receives a ready-to-use document node or an empty/default one when the data is invalid.

## Parameters

- `const QByteArray &encodedData`  
  The raw byte sequence representing a UIC 9183 document. This data is passed directly to `Uic9183Parser` for decoding. The method assumes ownership of a reference to the data but does not modify it.

## Returns

- `ExtractorDocumentNode`  
  Returns a populated `ExtractorDocumentNode` when the supplied byte array represents a valid UIC 9183 document. If parsing fails (the data is invalid, corrupt, or otherwise unrecognized), the method returns an empty/default-constructed `ExtractorDocumentNode`.

## Exceptions / Errors

This method does not throw exceptions. It performs validation via `Uic9183Parser::isValid()` and indicates failure by returning an empty node. Callers should check the returned node to determine if parsing succeeded.

## Examples

```cpp
QByteArray documentData = readDocumentFromStream(stream);
ExtractorDocumentNode node = processor.createNodeFromData(documentData);
if (node.isValid()) {
    ui->documentViewer->setDocument(node);
} else {
    qWarning() << "Failed to parse UIC 9183 document.";
}
```

```cpp
QByteArray encodedData = fetchEncodedDocument();
ExtractorDocumentNode node = processor.createNodeFromData(encodedData);
// Process metadata even if node might be empty:
logDocumentSummary(node);
```

## Notes

- The method relies entirely on `Uic9183Parser` for decoding. Any parser configuration or state must be handled outside before calling this method.
- The returned `ExtractorDocumentNode` is default-constructed when parsing fails; callers should use provided APIs (e.g., `isValid()`, `content()`) to detect this condition.
- Since the method takes the byte array by const reference, there are no copies unless required internally by `Uic9183Parser`.
- The implementation avoids throwing exceptions and instead uses the validity guard to inform the caller of success or failure, making it suitable for high-throughput or exception-free environments.

# expandNode

```markdown
# `Uic9183DocumentProcessor::expandNode`

## Overview
`expandNode` is responsible for ensuring that an `ExtractorDocumentNode` produced from a UIC 9183 document has a valid contextual issuance timestamp. When the node lacks a valid `contextDateTime`, this method inspects the associated parser blocks (`Uic9183Flex` and `Uic9183Head`) to extract an issuing date and time. The most precise context (a flex block’s issuing detail) is preferred, with the head block serving as a fallback. This keeps downstream processing supplied with a sensible fallback timestamp, which is especially helpful when the surrounding document layer (e.g., PDF metadata) is missing timezone-aware information.

## Parameters

| Name     | Type                                  | Description |
|----------|---------------------------------------|-------------|
| `node`   | `ExtractorDocumentNode &`             | The document node being expanded. The method may update its `contextDateTime` if it is currently invalid. |
| `engine` | `const ExtractorEngine *` (unused)    | Pointer to the extractor engine. Present for API consistency but currently unused (`[[maybe_unused]]`). No interactions with the engine occur inside this implementation. |

## Returns
- **Type:** `void`  
- **Description:** The method returns nothing. It performs in-place updates on the provided `node`.

## Exceptions / Errors
- None. The method performs safe checks (`isValid()`) before accessing parser blocks, so no exceptions are thrown or propagated by this method as implemented.

## Examples

### Example 1: Node with valid `Uic9183Flex` block but missing context
```cpp
ExtractorDocumentNode node = ...; // node built from parsed UIC 9183 data
Uic9183DocumentProcessor processor;

processor.expandNode(node, nullptr);

// After expansion, node.contextDateTime() now contains the issuingDateTime from
// the Uic9183Flex block, assuming one exists.
```

### Example 2: Node without flex block but with valid `Uic9183Head`
```cpp
ExtractorDocumentNode node = ...; // Document parsed without flex block but with head
Uic9183DocumentProcessor processor;

processor.expandNode(node, nullptr);

// The node now holds the issuingDateTime from the Uic9183Head block as its context.
// This is useful when U_HEAD is the best available timestamp for the document.
```

## Notes
- The method first checks whether the node already has a valid `contextDateTime`. No updates are made if this timestamp is already set.
- When searching for a date/time, `Uic9183Flex` is inspected first because it typically provides richer context (including timezone information via `issuingDetail`). `std::visit` is used to access the variant-like structure returned by `u_flex.fcb()`.
- If the flex block is unavailable, the method falls back to `Uic9183Head`, which usually supplies `issuingDateTime()` but lacks timezone data.
- The `engine` parameter is annotated with `[[maybe_unused]]` to indicate it is intentionally unused. This allows the method to match an interface requirement without generating unused-parameter warnings.
- No exceptions are thrown, as all checks guard against invalid or missing parser blocks.
```

# xtractCustomerCard(

# `extractCustomerCard`

## Overview

The `extractCustomerCard` function is a lightweight helper that transforms a low‑level card reference structure (`CardReferenceTypeT`) into a high‑level `ProgramMembership` object. It copies the card’s program name and a human‑readable membership number (either a numeric or IA5‑encoded ID) into the output object. This utility centralizes the conversion logic for consistent downstream handling of customer card data.

---

## Function Signature

```cpp
static ProgramMembership extractCustomerCard(const CardReferenceTypeT &card);
```

---

## Parameters

| Name | Type                         | Description                                                                                           |
|------|------------------------------|-------------------------------------------------------------------------------------------------------|
| `card` | `const CardReferenceTypeT &` | A constant reference to the source card structure. Contains the program name and one of two card ID formats. |

**`CardReferenceTypeT` fields overview**  
Although not part of this function, it is expected that `CardReferenceTypeT` provides at least these members:
- `QString cardName` – The name of the loyalty/program card.
- `bool cardIdNumIsSet() const` – Returns `true` if the numeric ID (`cardIdNum`) is present.
- `long cardIdNum` – The numeric ID of the card (valid only when `cardIdNumIsSet()` is `true`).
- `bool cardIdIA5IsSet() const` – Returns `true` if the IA5‐encoded ID (`cardIdIA5`) is present.
- `char const* cardIdIA5` (or array) – A C‑string with the IA5 (ASCII) encoded card ID.

---

## Returns

| Type                   | Description                                                                                          |
|------------------------|------------------------------------------------------------------------------------------------------|
| `ProgramMembership`    | An instance of `ProgramMembership` populated with the program name and the converted membership ID. |

**`ProgramMembership` usage notes**  
- `.setProgramName(const QString&)` sets the loyalty/program name.  
- `.setMembershipNumber(const QString&)` sets the (string‑formatted) membership number.

---

## Exceptions / Error Handling

This function does **not** throw any exceptions of its own. However, a few considerations apply:

| Condition                                           | Outcome                                                                                 |
|-----------------------------------------------------|-----------------------------------------------------------------------------------------|
| Both `cardIdNumIsSet()` and `cardIdIA5IsSet()` are `false` | The returned `ProgramMembership` will have an empty membership number (`""`).               |
| `cardIdNumIsSet()` is `true`, but numeric overflow occurs on conversion to `QString` | **Unlikely** with typical integer ranges; `QString::number()` will produce a best‐effort string. |
| `cardIdIA5IsSet()` is `true`, but the byte sequence is invalid UTF‑8 | `QString::fromUtf8()` replaces invalid sequences with the Unicode replacement character (U+FFFD). |

---

## Examples

### Example 1: Extracting from a Numeric Card ID

```cpp
#include "CardReferenceTypeT.h"
#include "ProgramMembership.h"

// ...

CardReferenceTypeT cardRef;
cardRef.cardName = "SuperSavings";
cardRef.cardIdNum = 123456789;
cardRef.setCardIdNumIsSet(true);    // Indicate the numeric ID is valid
cardRef.setCardIdIA5IsSet(false);   // No IA5 field in this example

ProgramMembership membership = extractCustomerCard(cardRef);

qDebug() << membership.programName();       // Output: "SuperSavings"
qDebug() << membership.membershipNumber();  // Output: "123456789"
```

### Example 2: Extracting from an IA5‑Encoded Card ID

```cpp
#include "CardReferenceTypeT.h"
#include "ProgramMembership.h"

// ...

CardReferenceTypeT cardRef;
cardRef.cardName = "HolidayRewards";
const char* ia5Id = "HR-2021-0001";
cardRef.cardIdIA5 = ia5Id;
cardRef.setCardIdNumIsSet(false);    // No numeric ID in this example
cardRef.setCardIdIA5IsSet(true);     // Indicate the IA5 field is valid

ProgramMembership membership = extractCustomerCard(cardRef);

qDebug() << membership.programName();       // Output: "HolidayRewards"
qDebug() << membership.membershipNumber();  // Output: "HR-2021-0001"
```

---

## Notes

1. **Priority of ID fields**  
   Numeric ID (`cardIdNum`) takes precedence over IA5 (`cardIdIA5`). If both are set, only the numeric ID is used.

2. **Default-constructed membership number**  
   If neither ID is set, `ProgramMembership::membershipNumber()` remains its default (empty string). Consumers should handle this case (e.g., by validating the result).

3. **UTF-8 decoding**  
   IA5 IDs are assumed to be ASCII/IA5. Any non‑conformant byte sequences are safely replaced when converting with `QString::fromUtf8()`.

4. **Thread safety**  
   This is a pure‑function style helper that does not modify `card` and manages only local state. It is thread‑safe as long as `ProgramMembership::set*` methods and `QString` are thread‑safe under your Qt build settings.

5. **Extension points**  
   - You may extend this function to log warning/info messages if neither ID is set or both IDs are present.
   - For international programs, consider additional encoding conversions if card IDs contain non‑ASCII characters.

---

*End of documentation for `extractCustomerCard`.*

# xtractCustomerCard(

# `xtractCustomerCard`

## Overview
`xtractCustomerCard` searches through a collection of tariff specifications (`TariffTypeT`) to locate the first available customer reduction card and converts it into a `ProgramMembership` object. It is typically used when processing a booking or fare that may contain multiple discount cards; the function currently returns the first reduction card encountered and delegates the actual conversion logic to the lower-level `extractCustomerCard(const CardReferenceTypeT&)` helper.

> **Note:** There's a pending TODO about how to handle multiple cards simultaneously. As it stands, only the first one found is returned.

---

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `tariffs` | `const QList<TariffTypeT> &` | A list of tariff entries. Each `TariffTypeT` may contain zero or more `reductionCard` entries that reference customer discount cards. |

- `TariffTypeT::reductionCard` is expected to be iterable and to hold instances of `CardReferenceTypeT`, which describe the program name and membership ID.

---

## Returns

| Type | Description |
|------|-------------|
| `ProgramMembership` | A `ProgramMembership` instance populated by converting the first reduction card encountered in the tariffs list. If no cards are present, a default-constructed (empty) `ProgramMembership` is returned. |

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- If the tariff list is empty or none of the tariffs contain reduction cards, the return value is an empty `ProgramMembership` (no program name or membership number set).
- If multiple reduction cards exist, only the **first one encountered** is processed; the rest are silently ignored.

---

## Examples

### Example 1: Tariffs with a single reduction card

```cpp
QList<TariffTypeT> tariffs;

TariffTypeT tariff;
CardReferenceTypeT card;
card.cardName = "TravelerClub";
card.cardIdNum = 987654321;
card.setCardIdNumIsSet(true);
card.setCardIdIA5IsSet(false);
tariff.reductionCard.append(card);

tariffs.append(tariff);

ProgramMembership membership = xtractCustomerCard(tariffs);

qDebug() << membership.programName();      // "TravelerClub"
qDebug() << membership.membershipNumber(); // "987654321"
```

### Example 2: Tariffs without any reduction cards

```cpp
QList<TariffTypeT> tariffs;
TariffTypeT tariffWithoutCard;
tariffs.append(tariffWithoutCard);

ProgramMembership membership = xtractCustomerCard(tariffs);

Q_ASSERT(membership.programName().isEmpty());
Q_ASSERT(membership.membershipNumber().isEmpty());
```

---

## Notes

1. **Single-card assumption**  
   The current implementation assumes that even if multiple reduction cards exist, only the first one is relevant. The TODO comment indicates that handling multiple active discount cards is a future enhancement.

2. **Delegates conversion**  
   The method simply iterates through tariffs → reduction cards and delegates to the lower-level `extractCustomerCard(const CardReferenceTypeT&)` function for the actual conversion into `ProgramMembership`.

3. **Early exit**  
   Once a valid card is found, the loops terminate immediately via `return`, so traversal stops at the very first reduction card encountered.

4. **Empty result handling**  
   Callers should be ready to handle empty `ProgramMembership` instances for cases where no reduction cards exist in the supplied tariffs.

5. **Thread safety**  
   The function operates purely on input copies and local state; it is thread-safe provided the helper (`extractCustomerCard(const CardReferenceTypeT&)`) and `ProgramMembership` are themselves thread-safe.

---

# reExtract(

# Uic9183DocumentProcessor::preExtract

```cpp
void Uic9183DocumentProcessor::preExtract(ExtractorDocumentNode &node,
                                          [[maybe_unused]] const ExtractorEngine *engine) const;
```

---

## Overview

The `preExtract` method is part of the UIC‑918.3 (AZTEC‑BIN) boarding‑pass/document processor. It inspects the parsed content of an `ExtractorDocumentNode` (which holds UIC‑918.3 data), builds one or more domain objects (e.g., `Ticket`, `TrainReservation`, `TrainTrip`), validates them, and then appends the results back into the node.  

In essence, this method translates raw AZTEC‑BIN payload (PNR, seat, train, pricing, flex‑ticket details, etc.) into structured Qt‑variants that downstream consumers (e.g., a UI or persistence layer) can handle uniformly.

---

## Syntax

```cpp
void preExtract(ExtractorDocumentNode &node,
                [[maybe_unused]] const ExtractorEngine *engine) const;
```

---

## Parameters

| Name    | Type                              | Description                                                                                             |
|---------|-----------------------------------|---------------------------------------------------------------------------------------------------------|
| `node`  | `ExtractorDocumentNode &`         | The document node containing parsed UIC‑918.3 content. Results (tickets, reservations, trips, etc.) will be added back into this node. |
| `engine`| `const ExtractorEngine *` (unused)| Pointer to the extraction engine context. Marked `[[maybe_unused]]` because in the current implementation it is not required.             |

---

## Return Value

- **Type:** `void`  
- **Description:** Results are not returned directly from the function but are instead appended to the provided `node` via `node.addResult(...)`.  

---

## Exceptions / Errors

This method does not throw exceptions under normal operation. It performs validity checks on parsed data (e.g., `Rct2Ticket::isValid()`, presence of currency, date/time validity). Invalid or unsupported ticket types simply result in no output or partial output rather than an exception.

---

## Examples

### Example 1: Basic invocation in an extraction pipeline

```cpp
// Suppose 'engine' is your ExtractorEngine pointer; 'inputNode' wraps the raw AZTEC‑BIN payload.
Uic9183DocumentProcessor processor;
ExtractorDocumentNode inputNode(/* ...parsed AZTEC‑BIN data... */);

// Perform the extraction step
processor.preExtract(inputNode, engine);

// Retrieve and inspect the results
const auto results = inputNode.results();
for (const QVariant &var : results) {
    if (var.canConvert<TrainReservation>()) {
        const auto reservation = var.value<TrainReservation>();
        qDebug() << "Reservation PNR:" << reservation.reservationNumber();
    } else if (var.canConvert<Ticket>()) {
        const auto ticket = var.value<Ticket>();
        qDebug() << "Standalone ticket issued by:" << ticket.issuedBy();
    }
}
```

### Example 2: Handling flex‑ticket add‑ons (`Uic9183Flex`)

```cpp
// In a real scenario, 'inputNode' might contain both standard RCT2 ticket data and a flex block.
Uic9183DocumentProcessor processor;
ExtractorDocumentNode inputNode(/* parsed document with Uic9183Flex block */);

processor.preExtract(inputNode, nullptr);  // engine not needed here

// FCB blocks produce add‑on tickets, open tickets, or customer cards
for (const QVariant &v : inputNode.results()) {
    if (auto ticket = v.value<Ticket>(); !ticket.ticketNumber().isEmpty()) {
        qDebug() << "[FCB] Ticket #" << ticket.ticketNumber()
                 << "Currency:" << ticket.priceCurrency()
                 << "Total:" << ticket.totalPrice();
    }
}
```

---

## Notes

1. **Ticket & Seat Construction**  
   - A base `Ticket` and `Seat` object are always created. The seat’s coach and seat number are populated if the RCT2 ticket type is a reservation or transport reservation.
   - Reservation number (PNR), customer name, validity window (`validFrom`/`validUntil`), issuer code, and raw‐data‑based ticket token are initialized from the parser.

2. **RCT2 Ticket Handling**  
   - Only valid `Rct2Ticket` objects are processed.  
   - Depending on the ticket type (`Unknown`, `RailPass`, `Reservation`, `TransportReservation`, `Transport`, `Upgrade`), different fields are set:
     - **Reservation / TransportReservation**: fills train number, coach & seat number.  
     - **Transport / Upgrade**: fills outbound (and possibly return) station/time, and provider.

3. **Price & Currency**  
   - If the RCT2 payload provides a currency code, the reservation’s and/or ticket’s price and currency fields are set.
   - In the flex‐ticket (`Uic9183Flex`) branch, price may be overridden via `FcbExtractor::applyPrice(...)`.

4. **Flex Block Extraction**  
   - When a valid `Uic9183Flex` block is present, the method iterates over each transport document and delegates add‑on extraction to `FcbExtractor` helpers (`extractReservation`, `extractOpenTicket`, `extractCustomerCard`).
   - These helpers append additional tickets or reservations based on FCB (flex) details.

5. **Validation & Result Emission**  
   - An `ExtractorValidator` (configured for `TrainTrip` type) ensures only valid trips are returned.
   - If any valid `TrainTrip` or return‐trip is detected, a `TrainReservation` entry is built and pushed.
   - If _no_ reservation/trip results are produced, a fallback “ticket‐only” result is appended (useful for non‐train or standalone ticket data).

6. **Thread Safety & Reentrancy**  
   - This method is `const` and operates only on local data plus the mutable `ExtractorDocumentNode`. It can be invoked from multiple threads provided each thread uses its own `ExtractorDocumentNode`.

---

<div style="page-break-after: always;"></div>