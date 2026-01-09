# canHandleData

# `IataBcbpDocumentProcessor::canHandleData`

---

## Overview

The `canHandleData` method determines whether a given byte array contains a valid IATA Bar Coded Boarding Pass (BCBP) payload. It is typically used in a chain‑of‑responsibility or factory pattern to select the correct document processor for a data blob. Internally, it delegates the recognition logic to the static helper `IataBcbp::maybeIataBcbp`.

---

## Function Signature

```cpp
bool IataBcbpDocumentProcessor::canHandleData(
    const QByteArray &encodedData,
    [[maybe_unused]] QStringView fileName
) const;
```

---

## Parameters

| Parameter    | Type               | Description                                                                                   |
|:-------------|:-------------------|:----------------------------------------------------------------------------------------------|
| `encodedData`| `const QByteArray&`| The raw data (bytes) to be tested for a BCBP-encoded boarding‑pass format.                    |
| `fileName`   | `QStringView`      | *(Currently unused)* May hold the source filename or URI for logging or future enhancements. |

---

## Returns

| Return Type | Description                                                                                 |
|:------------|:--------------------------------------------------------------------------------------------|
| `bool`      | `true` if `encodedData` appears to conform to an IATA BCBP boarding‑pass structure;         |
|             | `false` otherwise.                                                                          |

---

## Exceptions / Errors

- **No exceptions are thrown** by this method.  
- Any invalid or malformed data simply causes the function to return `false`.  
- Underlying logic in `IataBcbp::maybeIataBcbp` is expected to handle corrupt inputs safely.

---

## Usage Examples

Below are two practical examples showing how you might invoke `canHandleData` in real‑world scenarios.

---

### Example 1: Detecting a Valid BCBP Data Block

```cpp
#include "IataBcbpDocumentProcessor.h"
#include <QFile>
#include <QDebug>

int main()
{
    // Load raw boarding‑pass payload from disk
    QFile file("boarding_pass.bcbp");
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open boarding_pass.bcbp";
        return -1;
    }

    QByteArray data = file.readAll();
    IataBcbpDocumentProcessor processor;

    if (processor.canHandleData(data, file.fileName())) {
        qDebug() << "Valid IATA BCBP payload detected.";
        // Proceed with further BCBP processing…
    } else {
        qDebug() << "Not a BCBP payload.";
    }

    return 0;
}
```

---

### Example 2: Integrating into a Generic Document-Processing Pipeline

```cpp
#include "IataBcbpDocumentProcessor.h"
#include "OtherDocumentProcessor.h"
#include <vector>
#include <QDebug>

// A simple processor chain: each mustAnswer() in turn.
bool dispatchToProcessor(
    const QByteArray &blob,
    const QString &name,
    const std::vector<std::unique_ptr<DocumentProcessor>> &chain
) {
    for (const auto &processor : chain) {
        if (processor->canHandleData(blob, name)) {
            processor->processData(blob, name);
            return true;
        }
    }
    qWarning() << "No suitable processor found for" << name;
    return false;
}

int main()
{
    QByteArray incomingData = /* …some byte stream… */;
    QString       incomingName = "ticket123.dat";

    std::vector<std::unique_ptr<DocumentProcessor>> processors;
    processors.emplace_back(std::make_unique<IataBcbpDocumentProcessor>());
    processors.emplace_back(std::make_unique<OtherDocumentProcessor>());

    dispatchToProcessor(incomingData, incomingName, processors);
    return 0;
}
```

---

## Notes

- **Delegation**: The actual recognition logic is performed by `IataBcbp::maybeIataBcbp(encodedData)`.  
- **`fileName` parameter**: Marked with `[[maybe_unused]]`, it is reserved for logging, diagnostics, or future extension (e.g., format hints) but is not used in the current implementation.  
- **Performance**: `maybeIataBcbp` performs a lightweight, pattern‑based scan consistent with the IATA BCBP specification; no full parsing is done at this stage.  
- **Const-Correctness**: This method does not modify the state of the `IataBcbpDocumentProcessor` instance.  
- **Thread Safety**: As long as `IataBcbp::maybeIataBcbp` is thread‑safe, `canHandleData` can be invoked concurrently on distinct processor instances.

---

*End of documentation.*

# createNodeFromData

```markdown
# `createNodeFromData`

## Overview
`createNodeFromData` is a helper within `IataBcbpDocumentProcessor` that converts raw encoded boarding-pass data into an `ExtractorDocumentNode` encapsulating an `IataBcbp` ticket. It decodes the incoming `QByteArray` as UTF-8, validates the resulting `IataBcbp` object, and, if valid, stores it in the resulting node. This enables higher-level processors to work with a standardized document node that may represent a parsed boarding pass.

## Parameters
| Name         | Type             | Description |
|--------------|------------------|-------------|
| `encodedData` | `const QByteArray &` | UTF-8 encoded representation of an IATA BCBP (boarding pass) data string. |

## Returns
| Type | Description |
|------|-------------|
| `ExtractorDocumentNode` | An extractor node which contains the `IataBcbp` ticket if the data decoded into a valid ticket. Otherwise, an empty `ExtractorDocumentNode` is returned (the node contains no content). |

## Exceptions/Errors
- This method does not throw exceptions by design. If `encodedData` does not decode into a valid ticket, the method will quietly return an empty node. Downstream consumers should handle empty nodes appropriately.

## Examples

### Example 1: Handling Valid Boarding-Pass Payload
```cpp
QByteArray encodedPayload = /* UTF-8 data representing a valid IATA BCBP */;
ExtractorDocumentNode node = processor.createNodeFromData(encodedPayload);
if (node.hasContent()) {
    IataBcbp ticket = node.content<IataBcbp>();
    // process the ticket fields (airline code, flight number, etc.)
}
```

### Example 2: Graceful Handling of Invalid Payload
```cpp
QByteArray invalidPayload = "invalid-data";
ExtractorDocumentNode node = processor.createNodeFromData(invalidPayload);
if (!node.hasContent()) {
    qWarning() << "Boarding pass data could not be parsed.";
}
// Continue without assuming ticket data is available.
```

## Notes
- The method assumes UTF-8 encoding for the incoming byte array; incorrect encoding may lead to an invalid ticket and thus an empty node.
- Validation is delegated to `IataBcbp::isValid()`. Only when that returns `true` does the node get populated.
- The returned `ExtractorDocumentNode` maintains a copy (or encapsulation) of the `IataBcbp` object; the lifetime is tied to the node, so there is no need for callers to manage a separate ticket instance.
- No side effects occur if the ticket is invalid: the method simply returns an empty node, keeping the calling code responsible for detecting missing content.
```

# ticket

```markdown
# Function: `ticket`

```cpp
IataBcbp ticket(const QString &bcbpData);
```

---

## Overview

`ticket()` parses a raw IATA BCBP (Bar‑Coded Boarding Pass) data string and returns a fully populated `IataBcbp` object containing all of the boarding‑pass fields defined by IATA Resolution 792. The input must be a UTF‑8‑encoded string (e.g. obtained via `QString::fromUtf8(...)`) representing the machine‑readable BCBP payload.

---

## Parameters

| Name       | Type       | Description                                                                                 |
|------------|------------|---------------------------------------------------------------------------------------------|
| `bcbpData` | `QString`  | A UTF‑8 encoded string containing the raw IATA BCBP data. Must include all mandatory fields. |

---

## Returns

**Type:** `IataBcbp`  
A domain object representing the parsed boarding‑pass information. This object provides getters for passenger name, flight number, flight date, seat assignment, airport codes, number of legs, optional data fields, and more.

---

## Exceptions / Errors

The function performs strict validation of the input BCBP string. On failure, one of the following exceptions may be thrown:

| Exception Type          | Condition                                                                                   |
|-------------------------|---------------------------------------------------------------------------------------------|
| `std::invalid_argument` | Thrown if `bcbpData` is empty or does not begin with a valid BCBP format code.             |
| `ParseException`        | (Custom) Thrown if any individual field fails to parse (e.g. non‑numeric characters where digits are expected, incorrect field lengths, invalid dates). |
| `std::out_of_range`     | May occur during numeric conversions or string slicing if indexes fall outside valid bounds. |
| `std::runtime_error`    | For unexpected internal errors or state inconsistencies during parsing.                     |

---

## Examples

### Example 1: Basic Usage

```cpp
#include "iata_bcbp.h"
#include <QByteArray>
#include <QDebug>

// Simulated raw boarding-pass payload (UTF-8)
QByteArray rawEncoded = getEncodedBoardingPassData(); 
// Convert the QByteArray into a QString and parse
IataBcbp boardingPass = ticket(QString::fromUtf8(rawEncoded));

qDebug() << "Passenger Name:"    << boardingPass.getPassengerName();
qDebug() << "Flight Number:"     << boardingPass.getFlightNumber();
qDebug() << "Flight Date:"       << boardingPass.getFlightDate().toString("yyyy-MM-dd");
qDebug() << "Source -> Dest:"    << boardingPass.getLegs().front().sourceAirportCode()
                                  << "->"
                                  << boardingPass.getLegs().front().destinationAirportCode();
```

---

### Example 2: Reading BCBP Data from a File

```cpp
#include "iata_bcbp.h"
#include <QFile>
#include <QDebug>
#include <QCoreApplication>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    QFile bcbpFile("boarding_pass.bcbp");
    if (!bcbpFile.open(QIODevice::ReadOnly)) {
        qCritical() << "Cannot open BCBP file.";
        return -1;
    }

    QByteArray fileContents = bcbpFile.readAll();
    bcbpFile.close();

    try {
        // Parse the file contents (UTF-8)
        IataBcbp bp = ticket(QString::fromUtf8(fileContents));
        qDebug() << "Parsed BCBP successfully. Number of legs:" << bp.getLegs().size();
    }
    catch (const std::exception &ex) {
        qCritical() << "Error parsing BCBP data:" << ex.what();
        return -2;
    }

    return 0;
}
```

---

## Notes

- **IATA Standard Compliance**  
  The parser adheres strictly to IATA Resolution 792. Make sure your input data includes all mandatory fields in the correct order.
  
- **Character Encoding**  
  The input must be UTF‑8. If you have a different encoding (e.g. ISO‑8859‑1), convert it to UTF‑8 using `QString::fromLatin1(...)` or a similar method before calling `ticket()`.

- **Thread Safety**  
  `ticket()` is reentrant and safe to call concurrently from multiple threads, provided each call uses its own `QString` instance.

- **Performance Considerations**  
  Internally, the function works directly on the UTF‑8 buffer and minimizes intermediate copies. For high‑volume parsing, consider pooling `QString` or invoking the parser in parallel threads.

- **Error Handling Best Practices**  
  Always guard calls to `ticket()` with appropriate `try/catch` blocks when parsing untrusted or potentially malformed data.

---

*End of documentation for `ticket()`*
```

# preExtract

# `IataBcbpDocumentProcessor::preExtract`

```cpp
void IataBcbpDocumentProcessor::preExtract(ExtractorDocumentNode &node,
                                           [[maybe_unused]] const ExtractorEngine *engine) const
{
    const auto bcbp = node.content<IataBcbp>();
    node.addResult(IataBcbpParser::parse(bcbp,
                                         node.contextDateTime()));
}
```

---

## Overview

The `preExtract` method is part of the `IataBcbpDocumentProcessor` class and is responsible for performing a pre‑extraction step on an `ExtractorDocumentNode` that contains IATA BCBP (Bar Coded Boarding Pass) data. It:

1. Retrieves the raw `IataBcbp` content from the document node.
2. Invokes the `IataBcbpParser` to parse that content into a structured result, using the node’s context‑aware date/time.
3. Adds the parsed result back to the node for downstream processing.

This hook is typically called by the extraction engine before the main extraction workflow, ensuring that a fully parsed boarding‑pass object is available for further validation or enrichment.

---

## Parameters

| Name     | Type                              | Description                                                                                   |
|:---------|:----------------------------------|:----------------------------------------------------------------------------------------------|
| `node`   | `ExtractorDocumentNode &`         | Reference to the document‑node wrapper that holds raw document content, metadata, and results. |
| `engine` | `const ExtractorEngine *`         | (Currently unused) Pointer to the extraction engine, provided for future extension or context. |

- **`node`**  
  - Must already contain an `IataBcbp` object under its content store.
  - Offers accessors for contextual information (e.g., `contextDateTime()`) and result‑aggregation APIs (e.g., `addResult()`).
- **`engine`**  
  - Marked `[[maybe_unused]]` because `preExtract` does not utilize the engine in the current implementation.
  - Reserved for plugins or extensions that might need engine state or configuration.

---

## Returns

```cpp
void
```

This method does **not** return a value. Instead, it appends the parsed boarding‑pass data to the `node`’s internal result list, making it available for subsequent stages of the extraction pipeline.

---

## Exceptions / Errors

Although `preExtract` itself does not catch exceptions, it may propagate errors thrown by:

| Source                      | Exception Type               | Cause                                                                                   |
|:----------------------------|:-----------------------------|:----------------------------------------------------------------------------------------|
| `node.content<IataBcbp>()`  | `std::bad_any_cast` (or custom) | The stored content is not of type `IataBcbp`.                                          |
| `IataBcbpParser::parse(...)`| `std::runtime_error` (or custom) | Invalid BCBP format, checksum failure, or missing mandatory fields during parsing.      |

> **Note**: If your application must tolerate malformed boarding passes, you should catch and handle these exceptions at a higher level in the extraction pipeline.

---

## Examples

### Example 1: Basic Usage in an Extraction Pipeline

```cpp
#include "ExtractorDocumentNode.h"
#include "IataBcbpDocumentProcessor.h"
#include "ExtractorEngine.h"

// Assume `rawBcbpData` is a previously populated IataBcbp object
ExtractorDocumentNode node;
node.setContent<IataBcbp>(rawBcbpData);

// Instantiate processor (usually done once)
IataBcbpDocumentProcessor processor;

// Pre‑extract step – parse and attach structured result to node
processor.preExtract(node, /* engine */ nullptr);

// Retrieve the parsed result
auto results = node.results();
if (!results.empty()) {
    ParsedBcbpRecord record = results.front().get<ParsedBcbpRecord>();
    std::cout << "Flight Number: " << record.flightNumber << "\n";
}
```

### Example 2: Integrating with a Custom ExtractorEngine

```cpp
#include "ExtractorEngine.h"
#include "IataBcbpDocumentProcessor.h"

// Custom engine may carry configuration flags, logging, etc.
std::unique_ptr<ExtractorEngine> engine = std::make_unique<ExtractorEngine>(/* config */);
ExtractorDocumentNode node;
node.setContent<IataBcbp>(incomingBcbpLine);

// Although engine is unused today, pass it for future compatibility
IataBcbpDocumentProcessor processor;
try {
    processor.preExtract(node, engine.get());
}
catch (const std::exception &ex) {
    // Log and handle parsing errors gracefully
    engine->logger().warn("BCBP preExtract failed: {}", ex.what());
}
```

---

## Notes

- **Context Date/Time**  
  The call to `node.contextDateTime()` provides temporal context (e.g., booking or extraction date). Parsers may use this to disambiguate date fields or to validate boarding‑pass timestamps.
  
- **Result Aggregation**  
  By calling `node.addResult(...)`, this method appends to an internal list of extraction results. Downstream processors can inspect `node.results()` to find all parsed entities.
  
- **Extensibility**  
  - The `engine` parameter is reserved for future enhancements (e.g., applying engine‑level configuration or plugins).
  - If you need to extend error handling or enrich the parsed result, consider subclassing `IataBcbpDocumentProcessor` and overriding `preExtract`.

- **Thread Safety**  
  This function does not maintain any internal mutable state. However, thread safety depends on the underlying implementations of `ExtractorDocumentNode` and `IataBcbpParser`.

---

*Document last updated on 2023‑10‑05*

# matches

# `IataBcbpDocumentProcessor::matches`

## Overview

`IataBcbpDocumentProcessor::matches` inspects an IATA Bar‑Coded Boarding Pass (BCBP) encoded in an `ExtractorDocumentNode` and determines whether **any** of its fields satisfy the criteria defined in an `ExtractorFilter`. It walks through:

1. The **unique mandatory** section  
2. The **unique conditional** section  
3. All **repeated mandatory/conditional** sections (one per flight leg)

and returns immediately upon finding the first matching property.

```cpp
bool IataBcbpDocumentProcessor::matches(
    const ExtractorFilter &filter,
    const ExtractorDocumentNode &node
) const;
```

---

## Parameters

| Name   | Type                          | Description                                                                                                                                     |
| ------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| filter | `const ExtractorFilter &`     | Encapsulates the field name (possibly nested via dot‑notation) and the matching logic to apply (exact, partial, regex, etc.).                    |
| node   | `const ExtractorDocumentNode &` | A wrapper around the parsed document. Its `content<IataBcbp>()` method produces the `IataBcbp` gadget holding the boarding‑pass data to inspect. |

---

## Returns

**`bool`**  
- **`true`** if **any** property in the unique mandatory section, unique conditional section, or any of the per‑leg repeated sections matches the filter.  
- **`false`** if no match is found (or if any lookup fails).

---

## Exceptions / Errors

- This method does **not** throw C++ exceptions.  
- If `node.content<IataBcbp>()` yields an invalid or default‐constructed `IataBcbp`, all subsequent checks will return `false`, and thus `matches()` returns `false`.  
- All property‑lookup and matching errors (e.g. malformed field names, non‑existent properties, Qt meta‑object failures) are handled by `matchesGadget()` / `matchesGadgetInternal()`. Invalid or missing fields will fail silently (or emit Qt warnings for badly formed paths), but they will **not** crash or throw.

---

## Examples

### Example 1: Match Airline Numeric Code in the Unique Mandatory Section

```cpp
// Create a filter that looks for airlineNumericCode == "150"
ExtractorFilter filter("150");
filter.setFieldName("carrierFlightNumber.airlineNumericCode");

// Load a document node that contains a parsed IataBcbp
ExtractorDocumentNode node = loadNodeFromBarcode(...);

IataBcbpDocumentProcessor processor;
bool found = processor.matches(filter, node);
// found == true if the boarding pass's airlineNumericCode is "150"
```

### Example 2: Match Departure Airport Code in Any Flight Leg

```cpp
// We're interested in any leg departing from JFK
ExtractorFilter filter("JFK");
filter.setFieldName("departureAirportCode");

ExtractorDocumentNode node = loadNodeFromBarcode(...);
IataBcbpDocumentProcessor processor;

if (processor.matches(filter, node)) {
    qDebug() << "At least one leg departs from JFK.";
} else {
    qDebug() << "No departure from JFK found.";
}
```

### Example 3: No Match Scenario

```cpp
// Look for a code that doesn't actually exist on the boarding pass
ExtractorFilter filter("ZZZ");
filter.setFieldName("arrivalAirportCode");

ExtractorDocumentNode node = loadNodeFromBarcode(...);
IataBcbpDocumentProcessor processor;

bool hasMatch = processor.matches(filter, node);
// hasMatch == false — no leg has arrivalAirportCode "ZZZ"
```

---

## Notes

- **First‑match semantics**: The search halts on the first successful match. Subsequent sections or legs are not evaluated.  
- **Leg iteration**: The number of legs is determined by `uniqueMandatorySection().numberOfLegs()`. For each leg index `i`, both `repeatedMandatorySection(i)` and `repeatedConditionalSection(i)` are tested.  
- **Under the hood**: Delegates property‐lookup and string‐matching to `ExtractorDocumentProcessor::matchesGadget()`, which uses Qt’s meta‑object system (`QMetaObject`/`QMetaProperty`) for reflection.  
- **Performance**: Reflection and string conversions carry overhead. In high‑throughput scenarios, consider pre‑filtering or caching filters.  
- **Thread safety**: The method is `const`, but ensure that the underlying `IataBcbp` gadget is not modified concurrently if used across threads.  
- **Field names**: Must correspond exactly to `Q_PROPERTY` names on the `IataBcbp` sections (e.g. `passengerName`, `departureAirportCode`, etc.). Nested gadget properties can be specified with dot notation (e.g. `"uniqueConditionalSection.specialServiceRequest"`).

---

## See Also

- [`ExtractorDocumentProcessor::matchesGadget`](#ExtractorDocumentProcessor::matchesGadget) – helper that performs Qt‑gadget property lookup and matching.  
- [`IataBcbp` gadget sections](https://example.com/docs/IataBcbp) – definition of unique/repeated mandatory/conditional sections and their properties.