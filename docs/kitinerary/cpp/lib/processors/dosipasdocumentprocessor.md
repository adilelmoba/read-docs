# canHandleData

# `canHandleData`

---

## Overview

The `canHandleData` method of the `DosipasDocumentProcessor` class inspects a raw data buffer to determine whether it matches one of the known Dosipas document signatures. Specifically, it checks if the leading bytes correspond to one of the supported Dosipas prefixes (`0x01Uc`, `0x01Ue`, `0x81Uc`, or `0x81Ue`). This is useful for dispatching or filtering data streams—before attempting a full parse—to ensure only compatible Dosipas-encoded documents are processed.

---

## Declaration

```cpp
bool DosipasDocumentProcessor::canHandleData(
    const QByteArray &encodedData,
    [[maybe_unused]] QStringView fileName
) const;
```

---

## Parameters

| Name         | Type                              | Description                                                                                  |
|--------------|-----------------------------------|----------------------------------------------------------------------------------------------|
| `encodedData`| `const QByteArray &`              | The raw binary data (byte array) to be checked for a Dosipas-specific signature.             |
| `fileName`   | `QStringView` _(ignored)_         | (Currently unused) A hint at the file name or path. Reserved for future, context-aware use.  |

> **Note:** The `fileName` parameter is annotated with `[[maybe_unused]]`, indicating that it is part of the interface but not used in the current implementation.

---

## Return Value

| Type    | Description                                                                 |
|---------|-----------------------------------------------------------------------------|
| `bool`  | Returns `true` if `encodedData` begins with one of the supported prefixes; otherwise, `false`. |

---

## Exceptions / Errors

This method does not throw any C++ exceptions. It relies on the `QByteArray::startsWith()` function and simple byte-pattern checks, both of which are exception-safe.

---

## Usage Examples

### Example 1: Simple Prefix Check

```cpp
#include <QByteArray>
#include <QStringView>
#include <QDebug>

// Assume DosipasDocumentProcessor is already included and in scope.
DosipasDocumentProcessor processor;

// Sample data starting with the 0x01Uc signature
QByteArray data1 = "\x01UcExamplePayload...";
if (processor.canHandleData(data1, QStringView{})) {
    qDebug() << "Data1: Valid Dosipas document.";
} else {
    qDebug() << "Data1: Not a Dosipas document.";
}
```

**Expected output:**
```
Data1: Valid Dosipas document.
```

---

### Example 2: Handling an Unrecognized Prefix

```cpp
#include <QByteArray>
#include <QStringView>
#include <QDebug>

DosipasDocumentProcessor processor;

// Sample data with no matching Dosipas signature
QByteArray data2 = "\x02XXNotDosipasPayload...";
if (!processor.canHandleData(data2, QStringView("ignored_filename.bin"))) {
    qDebug() << "Data2: Skipping, unsupported format.";
}
```

**Expected output:**
```
Data2: Skipping, unsupported format.
```

---

## Notes

1. **Supported Signatures**  
   The method returns `true` if `encodedData` begins with any of the following 3-byte or 4-byte sequences:
   - `\x01Uc`
   - `\x01Ue`
   - `\x81Uc`
   - `\x81Ue`

2. **Performance Considerations**  
   - Uses `QByteArray::startsWith()` for a fast, constant-time prefix check.  
   - Does **not** allocate additional memory or perform heavy parsing—ideal for quick pre-filters.

3. **Thread Safety**  
   - Marked `const`.  
   - Safe to call concurrently on the same `DosipasDocumentProcessor` instance, provided `encodedData` is thread-safe (which `QByteArray` generally is for read-only operations).

4. **Future Extensions**  
   - The `fileName` parameter is reserved for potential future logic (e.g., differentiating based on file extensions or metadata).  
   - Additional signatures or version checks may be added to this method without changing its signature.

---

*End of documentation for `canHandleData`.*

# createNodeFromData

```markdown
# `createNodeFromData`

## Overview
`createNodeFromData` is a helper method of `DosipasDocumentProcessor` that constructs an `ExtractorDocumentNode` by interpreting raw encoded barcode data. It attempts to parse the data first using the Dosipas v2 UIC barcode schema, falling back to the legacy Dosipas v1 schema if the v2 parse is invalid. The method ensures the resulting node contains the first valid barcode header it can decode.

## Parameters
- `const QByteArray &encodedData`  
  The raw encoded barcode payload that should be interpreted and converted into a structured document node. The data is expected to represent a Dosipas UIC barcode header in either v2 or v1 format.

## Returns
- `ExtractorDocumentNode`  
  An `ExtractorDocumentNode` whose content is populated with the parsed Dosipas UIC barcode header, if parsing succeeds. If neither v2 nor v1 parsing produces a valid header, the node will remain empty (default constructed).

## Exceptions/Errors
- This method does not explicitly throw exceptions. Any failure to parse the provided `encodedData` results in the returned node remaining empty. Downstream consumers should verify that the node contains content before use.

## Examples

### Example 1: Parsing a v2 UIC barcode header
```cpp
QByteArray payload = loadEncodedBarcode(); // hypothetical helper
ExtractorDocumentNode node = processor.createNodeFromData(payload);
if (node.hasContent()) {
    auto header = node.content<Dosipas::v2::UicBarcodeHeader>();
    processHeader(header);
}
```
In this example, the method is used to decode a v2 barcode header and process it if parsing succeeded.

### Example 2: Handling legacy v1 data
```cpp
QByteArray legacyPayload = getLegacyBarcodeBytes();
ExtractorDocumentNode node = processor.createNodeFromData(legacyPayload);
if (node.hasContent()) {
    // Even though the v2 parser was attempted first, the method will fill the node
    // with the v1 header once the v2 attempt fails and v1 succeeds.
    auto header = node.content<Dosipas::v1::UicBarcodeHeader>();
    logLegacyHeader(header);
}
```
This example demonstrates graceful fallback to v1 parsing when newer formats are not present.

## Notes
- The method prefers Dosipas v2 headers over v1 by attempting v2 parsing first.
- Each call results in only one parsed container being stored in the node.
- The caller is responsible for checking whether the returned node actually contains content before dereferencing it.
- No explicit error handling is provided; invalid data simply leads to an empty node.
```

# preExtract

# `preExtract`

---

## Overview

The `preExtract` method is part of the `DosipasDocumentProcessor` class. Its main responsibility is to perform an initial extraction pass on a UIC (International Union of Railways) ticket barcode node prior to detailed parsing. In this step, it:

1. Reads the raw AZTEC barcode data and encodes it into a base64 ticket token.
2. Attempts to locate FCB (Fare Collection Backend) ticket data in the signed payload.
3. If no FCB data is found, returns a minimal “AZTEC only” ticket.
4. If FCB data is present, delegates to the `FcbExtractor` to extract reservations, open tickets, and customer‑card products.
5. If no sub‑products (reservations, open tickets, etc.) are found, populates a generic ticket object with name, seat, issuer, PNR, validity, and price.

This method always **appends** at least one `Ticket` result to the provided `ExtractorDocumentNode`.

---

## Declaration

```cpp
void DosipasDocumentProcessor::preExtract(
    ExtractorDocumentNode &node,
    [[maybe_unused]] const ExtractorEngine *engine
) const;
```

---

## Parameters

| Parameter | Type                                  | Description                                                                                             |
|:---------:|:--------------------------------------|:--------------------------------------------------------------------------------------------------------|
| `node`    | `ExtractorDocumentNode &`             | The document tree node containing the Dosipas UIC barcode header. Results (Tickets, etc.) are stored here. |
| `engine`  | `const ExtractorEngine *` _(unused)_  | Pointer to the extractor engine context. Currently unused by this implementation, reserved for future use.|

---

## Returns

```cpp
void
```

`preExtract` does **not** return a value. Instead, it populates the passed-in `node` with one or more `QVariant`‑wrapped results (`Ticket`, seat data, etc.) via `node.addResult()`.

---

## Exceptions & Error Handling

- **No explicit exceptions are thrown** by this method.  
- Possible failure modes are handled gracefully:
  - If the barcode cannot be parsed into raw data, the method will *not* add an FCB ticket and will simply append the AZTEC-only token.
  - If no FCB payload is found in the level‑2 signed data, the method returns early with the AZTEC-only `Ticket`.
  - All variant visits and optional checks are performed safely; invalid variants or missing data result in early returns rather than uncaught exceptions.

---

## Examples

### Example 1: Processing a v1 UIC Barcode Header

```cpp
#include "DosipasDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include "ExtractorEngine.h"

// Imagine we have an ExtractorDocumentNode populated with a v1 header
ExtractorDocumentNode node(/*...*/);
ExtractorEngine* engine = /* pointer to engine context */;

DosipasDocumentProcessor processor;
processor.preExtract(node, engine);

// The node now contains at least one QVariant-wrapped Ticket:
//  - If FCB data was present: detailed ticket (reservations, open tickets, etc.)
//  - Otherwise: basic AZTEC-only ticket token.
```

### Example 2: Handling Multiple Transport Documents in v2

```cpp
#include <QList>
#include <QVariant>
#include "DosipasDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include "FcbExtractor.h"

// Prepare node with a v2 UicBarcodeHeader that carries multiple transportDocument entries
ExtractorDocumentNode node(/* header = Dosipas::v2::UicBarcodeHeader, etc. */);
ExtractorEngine* engine = /* engine instance */;

DosipasDocumentProcessor processor;
processor.preExtract(node, engine);

// Iterate over extracted results
const auto results = node.results();  // QList<QVariant>
for (const QVariant &item : results) {
    if (item.canConvert<Ticket>()) {
        Ticket ticket = item.value<Ticket>();
        // Process ticket (e.g., display summary, store in database)
    }
}
```

---

## Notes & Implementation Details

1. **VariantVisitor Usage**  
   - The code uses a `VariantVisitor` to handle both `Dosipas::v1::UicBarcodeHeader` and `Dosipas::v2::UicBarcodeHeader` in a unified way.
   - The first visit extracts raw barcode data (`rawData()`), the second locates an optional `Fcb::UicRailTicketData`.

2. **Ticket Token**  
   - Always sets a base64‑encoded AZTEC token prefixed with `"aztecbin:"`. This ensures there is always a minimal ticket representation—even if FCB data is missing.

3. **FCB Payload Inspection**  
   - Iterates over `level2SignedData.level1Data.dataSequence` to find the first non-null `.fcb()` payload.
   - If no payload is found (`std::nullopt`), the function returns early after adding the AZTEC‑only `Ticket`.

4. **Delegation to `FcbExtractor`**  
   - For each transport document in the FCB payload, the code attempts three extraction routines:
     1. `extractReservation(...)`
     2. `extractOpenTicket(...)`
     3. `extractCustomerCard(...)`
   - If any sub‑product is successfully extracted, they are all appended to the node’s results in bulk.

5. **Fallback to Generic Ticket**  
   - If no reservations, open tickets or customer cards are extracted, the method populates a generic `Ticket` with:
     - Passenger name
     - Seating type
     - Issuer (railway company)
     - PNR/ticket number
     - Validity window (from / until)
     - Price details

6. **Thread Safety & Reentrancy**  
   - This method is marked `const` and does not modify any member state. It is safe to call concurrently on different nodes.

7. **Future Extensions**  
   - The `engine` parameter is reserved for potential use in more advanced extraction strategies (logging, metrics, custom rules) but is unused in the current implementation.

---

*End of documentation for `DosipasDocumentProcessor::preExtract`.*