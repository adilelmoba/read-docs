# canHandleData

```markdown
# `canHandleData`

## Overview
Determines whether the provided data or filename represents a PKPass archive that this document processor can handle. The method first inspects the raw byte array to see if it begins with the ZIP file signature (i.e., `"PK\x03\x04"`) and does not include the `.pkpass` extension within the first 256 bytes (to avoid false positives from embedded text). If that check fails, it falls back to inspecting the filename suffix for a `.pkpass` extension in a case-insensitive manner.

## Parameters

| Name       | Type             | Description |
|------------|------------------|-------------|
| `encodedData` | `const QByteArray &` | The raw byte sequence to analyze. This typically represents the contents of a file or network payload. |
| `fileName`  | `QStringView`     | A view of the filename associated with the data (if available). Used as a fallback for determining support by checking the file extension. |

## Returns
`bool` — Returns `true` if the data is a valid PKPass archive or if the filename explicitly ends with `.pkpass`. Returns `false` otherwise.

## Exceptions/Errors
This method does not throw exceptions. All input validation is performed defensively using the provided views; invalid or empty input simply results in a `false` return value.

## Examples

### Example 1: Valid PKPass Data Without Filename
```cpp
QByteArray payload = loadByteArrayFromDisk("wallet.pkpass");
PkPassDocumentProcessor processor;
bool result = processor.canHandleData(payload, QStringView());
```
If `payload` begins with the ZIP signature and does not include `.pkpass` within the first 256 bytes, `result` will be `true`.

### Example 2: Filename Indicates PKPass
```cpp
QByteArray payload = fetchDataFromNetwork();
QStringView name("ticket.pkpass");

bool result = processor.canHandleData(payload, name);
```
Even if the data itself does not start with the ZIP signature (e.g., due to streaming headers), the `.pkpass` suffix on the filename causes the method to return `true`.

## Notes
- The method inspects only the first 256 bytes of `encodedData` when checking for the `.pkpass` substring to remain efficient while avoiding false positives from embedded text elsewhere.
- ZIP file detection relies on the standard `PK\x03\x04` header; therefore, this method only accepts archives that start with this signature.
- The filename comparison is case-insensitive via `Qt::CaseInsensitive`, allowing extensible names like `event.PKPass`.
- The logic uses `QByteArrayView`/`QStringView`, so no data copies are made during inspection.

# createNodeFromData

# `createNodeFromData`

## Overview

The `createNodeFromData` method is part of the `PkPassDocumentProcessor` class and is responsible for decoding raw Apple Wallet pass data (a `.pkpass` bundle) and wrapping it in an `ExtractorDocumentNode`. Internally, it leverages the **KPkPass** library to parse the pass content, stores the parsed pass object in the node, and—if the pass contains a valid “relevant date”—adjusts the node’s context timestamp one day backwards to compensate for unknown departure time zones.

---

## Prototype

```cpp
ExtractorDocumentNode PkPassDocumentProcessor::createNodeFromData(const QByteArray &encodedData) const;
```

---

## Parameters

| Name         | Type                 | Description                                                                                   |
| ------------ | -------------------- | --------------------------------------------------------------------------------------------- |
| `encodedData` | `const QByteArray&`  | The raw, encoded `.pkpass` data (zipped JSON bundle) as a byte array.                        |

---

## Return Value

| Type                       | Description                                                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ExtractorDocumentNode`    | On success, an `ExtractorDocumentNode` containing an owned pointer to the parsed `KPkPass::Pass` and an optional adjusted context date/time. <br> If parsing fails, returns an **empty** `ExtractorDocumentNode`. |

---

## Error Handling

- **Invalid or corrupt data**:  
  If `KPkPass::Pass::fromData(encodedData)` fails (e.g., the byte array is not a valid `.pkpass` bundle or is corrupted), `createNodeFromData` returns an empty `ExtractorDocumentNode`.  
- **No exceptions thrown**:  
  The function does **not** throw; it uses failure‐safe checks and returns an empty node for error cases.

---

## Examples

Below are two practical usage examples illustrating how to invoke `createNodeFromData` in different contexts.

---

### Example 1: Standalone Usage

```cpp
#include <QFile>
#include <QByteArray>
#include "PkPassDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

int main()
{
    // 1. Read the .pkpass file from disk
    QFile passFile(QStringLiteral("boardingpass.pkpass"));
    if (!passFile.open(QIODevice::ReadOnly)) {
        qFatal("Failed to open pass file");
        return -1;
    }
    QByteArray passData = passFile.readAll();
    passFile.close();

    // 2. Create the processor and parse
    PkPassDocumentProcessor processor;
    ExtractorDocumentNode node = processor.createNodeFromData(passData);

    // 3. Check for a valid parse
    if (!node.isValid()) {
        qWarning("Unable to parse the pkpass data");
        return -1;
    }

    // 4. Retrieve the parsed KPkPass::Pass and inspect
    const auto passPtr = node.content<Internal::OwnedPtr<KPkPass::Pass>>();
    qDebug() << "Pass type:" << passPtr->passTypeIdentifier();
    return 0;
}
```

---

### Example 2: Integration into a Document Processing Pipeline

```cpp
#include "MyDocumentPipeline.h"
#include "PkPassDocumentProcessor.h"

void MyDocumentPipeline::processAllDocuments(const QList<QByteArray>& rawDocs)
{
    PkPassDocumentProcessor passProcessor;

    for (const QByteArray &raw : rawDocs) {
        // Attempt to create a document node for each raw .pkpass buffer
        ExtractorDocumentNode node = passProcessor.createNodeFromData(raw);

        if (!node.isValid()) {
            qWarning() << "Skipping invalid pass data";
            continue;
        }

        // Forward the node to the next stage of the pipeline
        this->emitNodeReady(node);
    }
}
```

---

## Notes & Implementation Details

1. **KPkPass Integration**  
   Relies on `KPkPass::Pass::fromData()` to decode and validate the `.pkpass` archive. This call returns a smart pointer or null‐equivalent if parsing fails.

2. **Memory Management**  
   The parsed `KPkPass::Pass` object is stored in the node via `Internal::OwnedPtr<KPkPass::Pass>`. This ensures the node takes ownership and cleans up the pass object appropriately.

3. **Context Date Adjustment**  
   If the pass provides a “relevant date” (`pass->relevantDate().isValid()`), the node’s context date/time is set to **one day earlier**:
   ```cpp
   node.setContextDateTime(pass->relevantDate().addDays(-1));
   ```
   This adjustment compensates for the fact that the departure timezone (for e.g. flight passes) may not yet be known at extraction time.

4. **Empty Node Semantics**  
   - An **empty** `ExtractorDocumentNode` is indicated by `node.isValid() == false`.  
   - Clients should always check `isValid()` (or equivalent) before attempting to access the node’s content.

5. **Thread Safety**  
   The method is `const` and does not modify the processor’s internal state. It can be safely called from multiple threads concurrently, provided the underlying KPkPass library is thread‑safe for reads.

---

> **See Also:**  
> - `KPkPass::Pass::fromData(const QByteArray&)`  
> - `ExtractorDocumentNode`  
> - `Internal::OwnedPtr<T>`  
> - `QDateTime` and `QByteArray` (Qt Core)

# createNodeFromContent

# `createNodeFromContent`

## Overview
`createNodeFromContent` is a helper that builds an `ExtractorDocumentNode` from decoded pass data. The method expects a QVariant containing a pointer to a `KPkPass::Pass` object, extracts it, and uses it to populate a document node that will later be consumed by the extraction pipeline. If the pass specifies a relevant date, the node’s context date/time is set to one day before that date to mitigate timezone ambiguities (for example, when a departure timezone is not yet known).

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `decodedData` | `const QVariant &` | A `QVariant` that should hold a pointer to a `KPkPass::Pass`. The method attempts to extract the pointer using both const and non-const variants of `value<>`. |

## Returns
`ExtractorDocumentNode`

- Returns an empty/default `ExtractorDocumentNode` if `decodedData` does not contain a valid `KPkPass::Pass` pointer.
- Returns a node whose content is set to the extracted pass. If the pass reports a valid relevant date, the node’s context date/time is set to one day before that date to provide a buffer for uncertain timezone information.

## Exceptions/Errors
- This method does not throw exceptions. It relies on QVariant’s `value<>` method to safely return `nullptr` when the desired type is not stored, and it gracefully handles that scenario by returning an empty node.

## Examples

### Example 1: Building a node from a valid pass pointer
```cpp
QVariant passVariant = QVariant::fromValue(passPointer);
ExtractorDocumentNode node = processor.createNodeFromContent(passVariant);
// node.content() now contains passPointer, and contextDateTime is set
// to relevantDate minus one day if relevantDate is valid.
```

### Example 2: Handling non-pass input
```cpp
QVariant invalidVariant; // empty or containing an incompatible type
ExtractorDocumentNode node = processor.createNodeFromContent(invalidVariant);
// node is empty because decodedData did not yield a valid KPkPass::Pass pointer.
```

## Notes
- The method first attempts to interpret the QVariant as `const KPkPass::Pass*`. If that fails, it tries `KPkPass::Pass*`. This covers both const and non-const pointer storage.
- The adjustment of `contextDateTime` by subtracting one day helps ensure that the document node is still considered relevant even if a user’s timezone is different or unknown (e.g., when storing departure or boarding passes before the actual travel date is confirmed).
- Because the method returns an empty node instead of raising an error when the pass pointer is absent, callers should verify the returned node before proceeding.
- `ExtractorDocumentNode` is assumed to require ownership of the pass pointer via `setContent`, so any lifetime management relies on how that class stores its content.

# expandNode

# `expandNode`

Expand the given document node by extracting any barcode payloads from a PKPass and appending them as child nodes. This method attempts to recover raw (possibly binary) barcode data that may not survive a round‑trip through JSON or `QString`, falling back to ISO‑8859‑1 (Latin‑1) decoding when non‑printable or null characters are detected.

---

## Overview

The `expandNode` function is part of the `PkPassDocumentProcessor` class. It takes an existing `ExtractorDocumentNode`—which must hold a `KPkPass::Pass*`—and the `ExtractorEngine` used to create new document nodes. If the pass contains barcode(s), the function:

1. Retrieves each barcode’s message (`QString`).
2. Converts the message to UTF‑8 by default.
3. Checks for non‑printable or null characters in the message.
4. If such characters are found and the barcode’s declared encoding is ISO‑8859‑1, re‑encodes the message to Latin‑1 bytes.
5. Wraps the resulting raw bytes in a new document node.
6. Appends each new node as a child of the original node.

This preserves any binary payloads embedded in the barcode, which would otherwise be lost if treated strictly as Unicode text.

---

## Signature

```cpp
void PkPassDocumentProcessor::expandNode(
    ExtractorDocumentNode &node,
    const ExtractorEngine     *engine
) const;
```

---

## Parameters

| Parameter | Type                           | Description |
| :-------- | :----------------------------- | :---------- |
| `node`    | `ExtractorDocumentNode &`      | Input/output document node whose content must be a `const KPkPass::Pass*`. New child nodes are appended here, one per barcode found in the pass. |
| `engine`  | `const ExtractorEngine *`      | Engine instance used to create new document nodes via `engine->documentNodeFactory()->createNode()`. Cannot be null. |

---

## Returns

`void`  
This function does not return a value. If the pass contains no barcodes, the method returns immediately without modifying `node`.

---

## Exceptions / Errors

- **Type Mismatch / Null Dereference**  
  If `node.content<const KPkPass::Pass*>()` does not hold a valid `KPkPass::Pass*`, behavior is undefined (likely a null-pointer dereference). Ensure that the `node` was previously populated with a `KPkPass::Pass*`.
- **Null `engine` or Factory**  
  Passing a null `engine` or if `engine->documentNodeFactory()` returns null will lead to undefined behavior.
- **Memory Issues**  
  Very large barcode payloads may increase memory usage when creating child nodes.

This function does *not* throw C++ exceptions under normal conditions. All Qt methods used (`toUtf8()`, `toLatin1()`, `compare()`, etc.) are noexcept with respect to exceptions, though they may trigger Qt warnings on encoding failures.

---

## Examples

### Example 1: Basic Usage in an Extraction Pipeline

```cpp
#include <ExtractorDocumentNode.h>
#include <PkPassDocumentProcessor.h>
#include <ExtractorEngine.h>
#include <KPkPass/Pass>

void processPkPass(const KPkPass::Pass *pass, ExtractorEngine *engine) {
    // Create a root node and attach the pass pointer
    ExtractorDocumentNode rootNode;
    rootNode.setContent(pass);  // store the Pass* in the node

    // Expand the node with any barcode data
    PkPassDocumentProcessor processor;
    processor.expandNode(rootNode, engine);

    // Now rootNode.children() contains one child per barcode
    for (auto &child : rootNode.children()) {
        QByteArray rawBarcodeData = child.content<QByteArray>();
        // do something with rawBarcodeData, e.g. save or analyze
    }
}
```

### Example 2: Handling ISO‑8859‑1 Encoded Barcodes

```cpp
// Assume `pass` has barcodes declared with messageEncoding "iso-8859-1"
KPkPass::Pass *pass = loadPassFromFile("boardingpass.pkpass");
ExtractorEngine *engine = new ExtractorEngine();

// Pre-populate a node with the pass, then expand
ExtractorDocumentNode passNode;
passNode.setContent(pass);

PkPassDocumentProcessor proc;
proc.expandNode(passNode, engine);

// Inspect decoded data; non-printable bytes have been preserved.
for (const auto &childNode : passNode.children()) {
    QByteArray payload = childNode.content<QByteArray>();
    // e.g. parse PDF417 or Aztec payload from `payload`
    processBarcodePayload(payload);
}

delete engine;
```

---

## Notes

- **Binary Preservation**  
  JSON-based serialization and the `QString` class may drop or alter non‑printable and null characters. To mitigate this, we detect such characters and, if the barcode’s declared encoding is ISO‑8859‑1, re‑encode the `QString` to Latin‑1 bytes (`toLatin1()`), preserving the raw 8‑bit values.
- **Qt Literal Suffix**  
  The `"iso-8859-1"_L1` literal requires Qt’s Latin‑1 literal operator. Ensure your Qt version supports this or replace with `QStringLiteral("iso-8859-1")`.
- **Extensibility**  
  If additional encodings need support (e.g., CP1252), extend the `if (barcode.messageEncoding() == …)` block accordingly.
- **Thread Safety**  
  This method is `const` and does not modify `PkPassDocumentProcessor` state, but it does mutate the supplied `node`. Ensure no concurrent modifications to the same node in multi-threaded contexts.
- **Performance**  
  Converting large payloads can be costly. If barcodes are known to be pure text (ASCII/UTF-8), you may skip the non-printable check for a slight speedup.

---

*End of Documentation*

# destroyNode

# `destroyNode`

> **Namespace/Module**: `PkPassDocumentProcessor`  
> **Declaration**:  
> ```cpp
> void PkPassDocumentProcessor::destroyNode(ExtractorDocumentNode &node) const;
> ```

---

## Overview

The `destroyNode` method is a cleanup utility in the `PkPassDocumentProcessor` class. It inspects the given `ExtractorDocumentNode` and, if the node holds an instance of `KPkPass::Pass` that this processor “owns,” safely destroys (deallocates) that pass object. Under the hood, it delegates to the templated helper `destroyIfOwned<T>()`, ensuring only owned resources are freed.

---

## Syntax

```cpp
void PkPassDocumentProcessor::destroyNode(ExtractorDocumentNode &node) const;
```

---

## Parameters

| Name  | Type                                   | Description                                                                                  |
| :---- | :------------------------------------- | :------------------------------------------------------------------------------------------- |
| `node`| `ExtractorDocumentNode &`              | Reference to a document node to be examined. If `node` contains an owned `KPkPass::Pass`, it will be destroyed. |

---

## Return Value

This function returns **void**. After calling `destroyNode`, either:

- The owned `KPkPass::Pass` inside `node` has been destroyed.
- No action was taken because the node did not contain an owned `KPkPass::Pass`.

---

## Exceptions & Error Handling

`destroyNode` itself does not explicitly throw exceptions in its signature, but be aware of the following:

- **Memory Deallocation Errors**  
  If the underlying deallocation in `destroyIfOwned<T>()` fails (e.g., due to out-of-memory situations or custom delete operator faults), standard C++ exceptions such as `std::bad_alloc` or user-defined exceptions may propagate.
- **Invalid Node State**  
  If `node` is in an inconsistent or corrupted state, behavior is undefined. Ensure `node` is a valid, well-formed `ExtractorDocumentNode`.

---

## Examples

### Example 1: Simple Pass Node Destruction

```cpp
#include "PkPassDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

// ... assume these classes and KPkPass::Pass are properly included ...

int main() {
    PkPassDocumentProcessor processor;
    ExtractorDocumentNode passNode;

    // Initialize passNode with a KPkPass::Pass owned by this processor
    // (omitted: code that attaches a Pass to passNode)

    // Safely destroy the Pass if this processor owns it
    processor.destroyNode(passNode);

    // At this point, passNode no longer holds the owned KPkPass::Pass
    return 0;
}
```

---

### Example 2: Bulk Cleanup in a Document Processing Pipeline

```cpp
#include <vector>
#include "PkPassDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

// Suppose we have a vector of heterogeneous document nodes
std::vector<ExtractorDocumentNode> allNodes = /* ... populate nodes ... */;

PkPassDocumentProcessor processor;

// Iterate through all nodes at the end of processing
for (auto &node : allNodes) {
    // This will only destroy nodes containing an owned KPkPass::Pass
    processor.destroyNode(node);
}

// After this loop, any owned pass objects have been properly deallocated.
```

---

## Notes

- **Ownership Semantics**  
  The `destroyIfOwned<T>()` helper template is designed to check internal ownership flags before invoking deletion of the resource. Thus, calling `destroyNode` on a node not owned by this processor is a no-op.
- **Const-Correctness**  
  The method is marked `const` because it does not conceptually alter the state of the `PkPassDocumentProcessor` itself—only the contents of the passed-in node.
- **Template Helper**  
  Internally, the call expands to something akin to:
  ```cpp
  template<typename T>
  void destroyIfOwned(ExtractorDocumentNode &node) const;
  ```
  ensuring compile-time type safety and zero-overhead when `node` does not match the template parameter.
- **Thread Safety**  
  If multiple threads may invoke `destroyNode` on the same `ExtractorDocumentNode`, external synchronization is required to avoid race conditions on resource deallocation.
- **Exception Safety**  
  Because memory deallocation may throw, you may wish to wrap calls to `destroyNode` in a `try`/`catch` block if you require strong exception guarantees in your pipeline.

---

*End of documentation.*

# contentToScriptValue

```markdown
# `contentToScriptValue`

Convert the pass content of a document node into a `QJSValue` so it can be used within a Qt JavaScript (QJSEngine) context.

---

## Signature

```cpp
QJSValue PkPassDocumentProcessor::contentToScriptValue(
    const ExtractorDocumentNode &node,
    QJSEngine *engine
) const;
```

---

## Overview

The `contentToScriptValue` method extracts a `KPkPass::Pass*` object from an `ExtractorDocumentNode` and wraps it in a Qt JavaScript value (`QJSValue`) using the provided `QJSEngine`. This allows C++ pass objects to be passed into scripts, inspected, or manipulated from JavaScript running in the `QJSEngine`.

---

## Parameters

| Name    | Type                                    | Description                                                                                 |
|:--------|:----------------------------------------|:--------------------------------------------------------------------------------------------|
| `node`  | `const ExtractorDocumentNode&`          | Document node holding arbitrary content. Expected to contain a `KPkPass::Pass*` pointer.    |
| `engine`| `QJSEngine*`                            | The JavaScript engine into which the pass object will be converted. Must be non-null.      |

---

## Return Value

**Type:** `QJSValue`

- A JavaScript value wrapping the `KPkPass::Pass*` extracted from `node`.  
- If the `node` does not hold a `KPkPass::Pass*` or conversion fails, an invalid/undefined `QJSValue` is returned (equivalent to `undefined` in JS).

---

## Exceptions / Errors

| Condition                                        | Behavior                                                                                             |
|:-------------------------------------------------|:-----------------------------------------------------------------------------------------------------|
| `engine` is `nullptr`                            | **Undefined behavior**. In practice this will likely crash; the caller must ensure a valid engine.    |
| `node` does not contain a `KPkPass::Pass*`        | Returns an undefined `QJSValue`.                                                                      |
| No meta‑type or conversion registered for `Pass*` | `QJSEngine::toScriptValue` yields an empty/undefined `QJSValue`.                                      |
| Wrong thread usage                               | Qt requires `QJSEngine` to be used in the thread it was created. Cross-thread calls may crash.        |

---

## Examples

### Example 1: Expose Pass to a Global JavaScript Variable

```cpp
// Assume pkPassProcessor is a valid instance of PkPassDocumentProcessor.
// Assume passNode is an ExtractorDocumentNode holding a KPkPass::Pass*.
QJSEngine engine;

// Convert the pass content to a QJSValue
QJSValue passValue = pkPassProcessor.contentToScriptValue(passNode, &engine);

// Check for a valid conversion and assign to a global JS variable
if (!passValue.isUndefined() && !passValue.isError()) {
    engine.globalObject().setProperty("currentPass", passValue);
}

// Now, in scripts run by 'engine', 'currentPass' refers to the Pass object.
```

### Example 2: Passing the Pass Object into a JS Callback

```cpp
// Prepare engine and script function
QJSEngine engine;
engine.evaluate(R"(
    function onPassLoaded(passObj) {
        // Inspect or manipulate passObj in JS
        console.log("Pass serial number:", passObj.serialNumber);
    }
)");

// Extract and convert
ExtractorDocumentNode passNode = /* ... */;
QJSValue passValue = pkPassProcessor.contentToScriptValue(passNode, &engine);

// Call the JS function with the converted pass object
QJSValue onPassLoaded = engine.globalObject().property("onPassLoaded");
if (onPassLoaded.isCallable()) {
    onPassLoaded.call({ passValue });
}
```

---

## Notes

- **Meta‑type registration**: Before calling this method, ensure that `KPkPass::Pass*` is registered with the Qt meta‑object system for script conversion. For example:
  ```cpp
  qRegisterMetaType<KPkPass::Pass*>("KPkPass::Pass*");
  qjsRegisterMetaType<KPkPass::Pass*>(engine);
  ```
- **No deep copy**: The returned `QJSValue` holds a pointer to the original `KPkPass::Pass` instance. Lifetime of the native object must outlive the script usage.
- **Thread affinity**: `QJSEngine` and its values must be used from the thread in which the engine was created.
- **Error propagation**: Invalid or missing content simply yields an undefined JS value rather than throwing a C++ exception.
```

# frontFieldsForPass

```markdown
### `frontFieldsForPass`

#### Overview
`frontFieldsForPass` aggregates all the front section fields of a given `KPkPass::Pass` in the canonical display order. It is useful when you need a single, ordered `QList` containing every field that appears on the front of a pass (header, primary, secondary, and auxiliary) without having to query each field group separately.

#### Parameters
- `const KPkPass::Pass *pass`  
  Pointer to a fully populated pass from which to collect front-facing fields. This pointer must be valid (non-null) and the pass should have its fields initialized before calling this function.

#### Returns
- `QList<KPkPass::Field>`  
  A copy of the concatenated list of header, primary, secondary, and auxiliary fields. The order in the list reflects the presentation order on a pass, making it convenient for rendering or inspection.

#### Exceptions/Errors
- None.  
  However, passing a null pointer leads to undefined behavior. Ensure `pass` points to a valid pass instance before calling.

#### Examples
```cpp
const KPkPass::Pass *boardingPass = passManager.currentPass();
QList<KPkPass::Field> frontFields = frontFieldsForPass(boardingPass);
// Iterate through fields to render them on a custom UI widget.
for (const auto &field : frontFields) {
    renderField(field);
}
```

```cpp
KPkPass::Pass myPass = createPassFromTemplate();
const QList<KPkPass::Field> front = frontFieldsForPass(&myPass);
Q_ASSERT(!front.isEmpty()); // Ensure we have fields before displaying them.
displayFields(front);
```

#### Notes
- The function returns a full copy of the field list, so be mindful of performance if you are calling it frequently or working with passes that contain a large number of fields.
- The order of concatenation (header → primary → secondary → auxiliary) matches the visual layout in most wallet/passbook interfaces, ensuring consistency with rendering logic.
- Since the function is `static`, it can be called without an instance of the containing class, which makes it handy for utility or helper contexts.

# isAirportName

# `isAirportName`

Determines whether a given string represents an airport name that contains a specific IATA code.

---

## Overview

The `isAirportName` function checks if the provided airport name string includes the specified IATA code. It first filters out names that are too short to contain a valid three‑letter IATA code, then leverages the `KnowledgeDb::iataCodesFromName` utility to parse all codes embedded in the name. Finally, it returns whether the target IATA code appears in that parsed list.

---

## Function Signature

```cpp
static bool isAirportName(
    const QString &name,
    KnowledgeDb::IataCode iataCode
);
```

---

## Parameters

| Name       | Type                         | Description                                                                                   |
|:-----------|:-----------------------------|:----------------------------------------------------------------------------------------------|
| `name`     | `const QString &`            | The full airport name or description string to inspect (e.g., `"Los Angeles International"`). |
| `iataCode` | `KnowledgeDb::IataCode`      | The three‑letter IATA code to search for within `name` (e.g., `KnowledgeDb::IataCode::LAX`).  |

---

## Returns

| Type   | Description                                                                                                               |
|:-------|:--------------------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if `name` is longer than 3 characters **and** contains the specified `iataCode`; otherwise, `false`.               |

---

## Exceptions / Errors

- This function does **not** explicitly throw any exceptions.
- Any exceptions thrown by `KnowledgeDb::iataCodesFromName(name)` (e.g., memory allocation failures, database errors) will propagate to the caller.

---

## Examples

### Example 1: Simple check

```cpp
#include <QString>
#include "KnowledgeDb.h"

// Suppose we are checking “John F. Kennedy International”
QString airportName = "John F. Kennedy International";
auto code = KnowledgeDb::IataCode::JFK;

bool result = isAirportName(airportName, code);
// result == true
```

### Example 2: Name too short or code not present

```cpp
#include <QDebug>
#include <QString>
#include "KnowledgeDb.h"

// Name shorter than 4 characters always returns false
QString shortName = "LAX";
auto codeLAX = KnowledgeDb::IataCode::LAX;
bool res1 = isAirportName(shortName, codeLAX);
// res1 == false

// Name contains a different code (“ORD”), so searching for “LAX” fails
QString chicagoAirport = "Chicago O'Hare International (ORD)";
auto codeCHI = KnowledgeDb::IataCode::LAX;
bool res2 = isAirportName(chicagoAirport, codeCHI);
// res2 == false
```

---

## Notes

- **Minimum length check**: Any string of length ≤ 3 cannot contain a valid 3‑letter IATA code, so the function immediately returns `false` in that case.
- **IATA code extraction**: Internally, `KnowledgeDb::iataCodesFromName(name)` scans for all valid 3‑letter codes in the input. The complexity depends on the length of `name` and the efficiency of that helper function.
- **Case sensitivity**: Depending on the implementation of `iataCodesFromName`, code matching may be case‑insensitive. Ensure that `name` uses consistent casing if you rely on exact matches.
- **Unicode / localization**: `QString` handles Unicode, so non‑ASCII airport names are supported, provided that `iataCodesFromName` properly normalizes/filters non‑letter characters.
- **Thread safety**: This is a pure function with no internal state; thread‑safety depends solely on the thread‑safety of `KnowledgeDb::iataCodesFromName`.
- **Performance tip**: If you need to check multiple codes against the same `name`, consider calling `KnowledgeDb::iataCodesFromName(name)` once and reusing the resulting list instead of invoking `isAirportName` repeatedly.

# isPlausibleGate

# `isPlausibleGate`

A utility function that performs a quick “sanity check” on a candidate gate‐name string, ensuring it meets simple plausibility rules before further processing.

---

## Overview

`isPlausibleGate` validates whether a given `QString` can reasonably represent a gate identifier. It enforces the following rules:

1. The string is **non‑empty**.
2. Its length does not exceed **10 characters**.
3. It contains at most **one** hyphen (`-`).
4. It contains at most **two** spaces.
5. All characters are **letters**, **digits**, or **spaces**.

If **all** checks pass, the function returns `true`; otherwise, it returns `false`.

---

## Function Signature

```cpp
static bool isPlausibleGate(const QString &s);
```

---

## Parameters

| Name | Type                  | Description                                      |
|:----:|:----------------------|:-------------------------------------------------|
| `s`  | `const QString &`      | The candidate gate‑name string to validate.      |

---

## Return Value

| Type   | Description                                                                 |
|:------:|:----------------------------------------------------------------------------|
| `bool` | `true` if `s` passes all plausibility checks; `false` otherwise.            |

---

## Exceptions / Errors

This function does **not** throw any exceptions. All checks are performed via Qt string/character methods, and invalid inputs simply result in a `false` return value.

---

## Examples

### Example 1 – Basic Valid and Invalid Checks

```cpp
#include <QString>
#include <QDebug>

// Assume isPlausibleGate is declared/defined in scope.

int main()
{
    QString a = "G1";
    QString b = "Control-F";
    QString c = "";              // empty
    QString d = "VeryLongGate";  // length = 12
    QString e = "A--B";          // two hyphens
    QString f = "Gate#1";        // invalid character '#'

    qDebug() << isPlausibleGate(a); // true
    qDebug() << isPlausibleGate(b); // true
    qDebug() << isPlausibleGate(c); // false (empty)
    qDebug() << isPlausibleGate(d); // false (too long)
    qDebug() << isPlausibleGate(e); // false (more than one '-')
    qDebug() << isPlausibleGate(f); // false (invalid char)
    return 0;
}
```

### Example 2 – Space Constraints

```cpp
#include <QString>
#include <QDebug>

int main()
{
    QString gate1 = "A B C";     // 2 spaces → OK
    QString gate2 = "X Y Z W";   // 3 spaces → too many
    QString gate3 = "NODE 1";    // 1 space → OK
    QString gate4 = "NODE  2";   // 2 consecutive spaces → OK

    qDebug() << isPlausibleGate(gate1); // true
    qDebug() << isPlausibleGate(gate2); // false (more than two spaces)
    qDebug() << isPlausibleGate(gate3); // true
    qDebug() << isPlausibleGate(gate4); // true
    return 0;
}
```

---

## Notes

- **Performance**:  
  - Time complexity is _O(n)_, where _n_ = `s.size()`, since it scans the string a constant number of times.  
  - Space complexity is _O(1)_ (in‑place checks, no extra allocations beyond Qt’s internal).
- **Character Checks**:  
  - Relies on `QChar::isLetter()`, `QChar::isDigit()`, and literal space checks via `QLatin1Char(' ')`.  
- **Redundant Condition**:  
  - The implementation contains a duplicated check for the space character (`c != QLatin1Char(' ')` appears twice). This does not change the outcome but could be cleaned up in a future refactoring.
- **Customization**:  
  - Threshold values (max length, max hyphens, max spaces) are hard‑coded. If your domain requires different limits, adjust them accordingly.
- **Thread Safety**:  
  - The function itself is stateless and thread‑safe; it only reads from the input `QString`.
- **Usage Context**:  
  - Often used as a preliminary validator before accepting or displaying gate names in a UI, logging system, or configuration file.

# extractBoardingPass

# `extractBoardingPass`

## Overview
`extractBoardingPass` is a helper function designed to populate missing flight metadata from a `KPkPass::Pass` boarding pass record. Starting from a partially filled `Flight` object, it inspects both pass field metadata and derived sources (such as front-facing fields, location hints, and relevant dates) to set missing boarding/departure times, gate, terminal, airport names, geo-coordinates, and airline name. The function performs a best-effort extraction without mutating the original pass, and it is meant to be used as part of a larger boarding pass ingestion pipeline that post-processes and validates flight information.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `pass` | `const KPkPass::Pass *` | Pointer to the parsed pass data. Must refer to a valid pass whose fields and metadata are accessible. |
| `flight` | `Flight` | A `Flight` object that may already contain some metadata. The function will inspect `pass` and `frontFieldsForPass` to fill in unspecified fields. |

## Returns
| Type | Description |
| --- | --- |
| `Flight` | Returns a copy of `flight` with additional information populated from the boarding pass (e.g., times, gate, terminal, airport names, geo position, airline). Fields that were already set are left intact unless overwritten by newly discovered data. |

## Exceptions / Errors
- The function itself does not throw exceptions directly.
- Underlying utility functions (e.g., `KnowledgeDb::timezoneForAirport`, `KnowledgeDb::IataCode` constructors, `KnowledgeDb::iataCodesFromName`, or any Qt-related routines) may throw or trigger Qt warnings if they encounter invalid inputs; such propagation is dependent on those utilities.
- Passing a null `pass` pointer results in undefined behavior; ensure the pointer is valid before invoking the function.

## Examples

### Example 1: Populating Missing Times and Gate
```cpp
KPkPass::Pass *boardingPass = passManager.currentPass();
Flight recordedFlight = createFlightFromStorage(); // may lack boarding/departure times and gate

Flight completedFlight = extractBoardingPass(boardingPass, recordedFlight);

if (completedFlight.boardingTime().isValid()) {
    ui->boardingTimeLabel->setText(completedFlight.boardingTime().toString());
}
if (!completedFlight.departureGate().isEmpty()) {
    ui->gateLabel->setText(completedFlight.departureGate());
}
```
In this scenario, `extractBoardingPass` fills boarding/departure times and gate values based on field keys (e.g., “boarding”, “gate”) and the searchable field values.

### Example 2: Deriving Airport Names and Airline
```cpp
KPkPass::Pass *pass = loadPass("example.pkpass");
Flight flight = FlightParser::fromPass(pass);
flight.clearAirportNames(); // intentionally blank to test extraction

Flight enrichedFlight = extractBoardingPass(pass, flight);

qDebug() << "Departure Airport:" << enrichedFlight.departureAirport().name();
qDebug() << "Airline:" << enrichedFlight.airline().name();
```
`extractBoardingPass` scans the pass front fields and `organizationName` to infer the departure/arrival airport names and the airline name when they are missing.

## Notes
- **Field-based Extraction**: The function iterates over both the pass’s raw fields and front-facing fields (via `frontFieldsForPass`) to detect keywords such as “boarding”, “departure”, “gate”, and “terminal”. It uses `TimeFinder` to locate single time values embedded in the field text and `isPlausibleGate` to validate gate candidates before setting them.
- **Terminal Disambiguation**: For terminal information, the function only sets the terminal if there is a single unique candidate found. If multiple fields claim different terminals, the terminal remains untouched to avoid ambiguity.
- **Time Handling**: Time extraction initially sets the time component with an arbitrary placeholder date (`QDate(1, 1, 1)`); a postprocessor is responsible for injecting the proper date later. If the pass contains a valid `relevantDate`, it serves as a fallback boarding time, potentially adjusted to the departure airport’s timezone via `KnowledgeDb::timezoneForAirport`.
- **Airport Names**: `isAirportName` (using `KnowledgeDb::iataCodesFromName`) ensures that inferred names actually reference the relevant IATA codes before they are written into the `Flight`.
- **Geo-Coordinates**: If the pass exposes exactly one location and the departure airport lacks geo data, those coordinates are adopted as the departure airport’s location.
- **Airline Identification**: When the airline name is empty, `organizationName` from the pass is used as the best guess.
- **Thread Safety**: The function is stateless with respect to its own data and relies entirely on local copies, making it safe to call from multiple threads provided that the underlying pass object is not mutated concurrently.
- **Performance**: The function performs linear scans over the available fields and does not allocate large containers; the dominant cost is the repeated string inspections and `KnowledgeDb` lookups.

# extractTrainTicket

```markdown
# `extractTrainTicket`

## Overview

`extractTrainTicket` enriches a partially populated `TrainReservation` with additional metadata parsed from a `KPkPass::Pass`. It iterates through the pass fields to extract the departure platform, departure time, coach/seat details, and supplements missing location or provider information using the pass’s `relevantDate`, `locations`, and `organizationName`. This function is typically used during pass import to engineer a more complete reservation/ticket model that downstream consumers can display or persist.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `pass` | `const KPkPass::Pass *` | Pointer to the parsed pass. Must not be null. The function reads fields, locations, relevant date, and organization name from this object. |
| `res` | `TrainReservation` | The reservation object to augment. It should already contain `reservationFor()` (a `TrainTrip`) and `reservedTicket()` (a `Ticket`). The function returns an updated copy with enriched data. |

---

## Returns

| Type | Description |
| --- | --- |
| `TrainReservation` | A new `TrainReservation` instance derived from `res`, but with additional data filled in using the pass content. |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- It assumes `pass` is not `nullptr`. Passing a null pointer leads to undefined behavior.
- Field parsing is best-effort; missing data is simply left unchanged (e.g., if no departure time can be inferred, it remains invalid).

---

## Examples

### Example 1 – Basic extraction from pass fields

```cpp
#include <KPkPass>
#include <QDebug>

// Assume extractTrainTicket is declared/defined.

int main()
{
    KPkPass::Pass pass = loadPassFromFile("train.pkpass");
    TrainReservation reservation = parseReservationMinimal(pass);

    TrainReservation enriched = extractTrainTicket(&pass, reservation);

    qDebug() << "Departure platform:" << enriched.reservationFor().value<TrainTrip>().departurePlatform();
    qDebug() << "Coach/seat:" << enriched.reservedTicket().value<Ticket>().ticketedSeat().seatSection()
             << enriched.reservedTicket().value<Ticket>().ticketedSeat().seatNumber();
}
```

This example demonstrates how the function scans platform and seat fields, filling in the `TrainTrip` and `Ticket` entries.

### Example 2 – Falling back to pass metadata

```cpp
TrainReservation reservation; // already contains minimal trip/ticket
KPkPass::Pass pass;            // loaded pass lacks explicit time/platform/seat fields

const TrainReservation complete = extractTrainTicket(&pass, reservation);
QDateTime departure = complete.reservationFor().value<TrainTrip>().departureTime();
QGeoCoordinate geo = complete.reservationFor().value<TrainTrip>().departureStation().geo();

qDebug() << "Inferred departure time:" << departure;
qDebug() << "Inferred departure geo:" << geo;
```

Here, since the pass does not expose explicit departure data, the function falls back to `pass->relevantDate()` for the time and the sole entry in `pass->locations()` for the station coordinates. It also copies the organization name into the trip provider if missing.

---

## Notes

- **Field heuristics**:  
  - A `TimeFinder` helper is used to parse any field containing the substring `"departure"` (case-insensitive) as a departure time. If only a time-of-day is available, the calling post-processor is expected to supply the actual date.
  - Platform entries are detected when their key contains `"track"` and the value satisfies `isPlausibleGate()`.

- **Seat assignment**:  
  - Coach (`seatSection`) is set when a field’s key contains `"coach"`; seat number when the key contains `"seat"`.

- **Fallback data**:  
  - If no explicit departure time is extracted, `pass->relevantDate()` (often set to show time of travel) becomes the trip’s departure.
  - A single location entry in the pass is treated as the departure station’s geographic coordinates.
  - The pass’s `organizationName()` is used for the provider name if it was previously empty.

- **Immutability**:  
  - The function works on copies of `TrainTrip` and `Ticket` (obtained via `value<>()`), modifies them, and reassigns them into `res`.

- **Thread Safety**:  
  - Since the function only reads from the provided pass and operates on local copies, it is thread-safe as long as the caller guarantees that `pass` itself is not being mutated concurrently.

- **Edge Cases**:  
  - If multiple pass fields match the same heuristic (e.g., two “seat” fields), the last encountered value overwrites previous ones.
  - There is no timezone recovery for inferred times; they remain in the timezone returned by `pass->relevantDate()` or the raw time string.

---
```

# extractBusTicket

```markdown
# `extractBusTicket`

## Overview
`extractBusTicket` populates missing bus reservation details based on the information available in a `KPkPass::Pass`. When called, it backfills fields such as departure time, departure station coordinates, and provider name on a given `BusReservation` if they are not explicitly set. This utility is helpful when interpreting wallet pass data where some fields are implied rather than explicitly provided.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `pass` | `const KPkPass::Pass *` | Pointer to the pass from which inferred reservation data is extracted. The pass is queried for `relevantDate`, `locations`, and `organizationName`. |
| `res` | `BusReservation` | A bus reservation object that may already contain some information; missing pieces are filled in with data inferred from the pass. |

## Returns
| Type | Description |
|------|-------------|
| `BusReservation` | Returns a copy of the input reservation with additional inferred details. The returned reservation contains updated departure time, departure station coordinates, and provider name as applicable. |

## Exceptions/Errors
- None. The function assumes the input pointer is valid and the pass methods return valid objects. It relies on checking validity through the returned value methods but does not throw exceptions or report errors.

## Examples

### Example 1: Populating missing departure time
```cpp
BusReservation reservation = loadReservationFromDatabase();
const KPkPass::Pass *pass = passManager.passForId("pass123");

BusReservation updatedReservation = extractBusTicket(pass, reservation);
if (updatedReservation.reservationFor().value<BusTrip>().departureTime().isValid()) {
    qDebug() << "Departure time was filled from pass relevant date.";
}
```

### Example 2: Recovering departure station coordinates and provider
```cpp
BusReservation reservation = createBasicReservation();
const KPkPass::Pass *pass = walletPassStore.pass("busTicket");

BusReservation enriched = extractBusTicket(pass, reservation);
auto trip = enriched.reservationFor().value<BusTrip>();
if (!trip.provider().name().isEmpty()) {
    qDebug() << "Provider name set to" << trip.provider().name();
}
```

## Notes
- The method does not modify the original `BusReservation` reference passed in; it returns an updated copy. Callers must use the returned value to persist any changes.
- Departure time is only set when the reservation’s `departureTime` is invalid and the pass contains a valid `relevantDate`. No timezone recovery is attempted currently, meaning the interpreted time is used as-is.
- Departure station coordinates are inferred only when the pass contains exactly one location and the reservation’s departure stop lacks geo coordinates.
- Provider name is set only if the trip’s current provider name is empty. The organization name from the pass becomes the provider name.
- The function ensures minimal assumptions are made; existing reservation data is preserved unless missing.

# extractEventTicketPass

```markdown
# `extractEventTicketPass`

## Overview
`extractEventTicketPass` populates an `EventReservation` object using information extracted from a KPK pass (`KPkPass::Pass`). This helper function is tailored for ticket-stub style passes where event metadata such as description, relevant/expiration dates, location, and potential price fields are available. It intelligently fills in missing event name, start/end dates, venue location, and pricing information without overwriting already specified reservation data.

---

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `pass` | `const KPkPass::Pass *` | A pointer to the pass object containing ticket metadata. This data is used as the primary source of truth for event details. |
| `eventRes` | `EventReservation &` | An `EventReservation` instance that will be augmented with extracted event information. Primarily, the `reservationFor()` entry is updated along with price and location data. |

---

## Returns

| Type | Description |
|------|-------------|
| `void` | The function applies modifications in place on the supplied `EventReservation` instance; no value is returned. |

---

## Exceptions / Errors

- The function does not explicitly throw exceptions.
- It assumes valid ownership of the supplied pointers/references. Invalid or null `pass` pointers may lead to undefined behavior depending on the caller.
- All validation relies on the underlying `KPkPass::Pass` API; invalid pass states simply result in missing data rather than explicit errors.

---

## Examples

### Example 1: Populating a reservation from a pass with no prior event metadata
```cpp
KPkPass::Pass *ticketPass = loadPassFromWallet(); // hypothetical loader
EventReservation eventReservation; // initially empty reservation

extractEventTicketPass(ticketPass, eventReservation);

// After invocation, eventReservation.reservationFor() now has the event name from pass->description(),
// start/end dates inferred from relevantDate/expirationDate, and venue/location metadata populated.
```

### Example 2: Preserving existing event details while enhancing price/location
```cpp
KPkPass::Pass *tokenizedPass = fetchPassFromSource();
EventReservation reservationWithPlace;
Event placeholderEvent;
placeholderEvent.setName(QStringLiteral("Annual Tech Expo"));
reservationWithPlace.setReservationFor(placeholderEvent);

// Extract only missing pieces such as price and refined location, without overwriting the provided name.
extractEventTicketPass(tokenizedPass, reservationWithPlace);
```

---

## Notes

- `reservationFor()` is expected to already contain a `Event`; the function calls `.value<Event>()` and mutates that object directly.
- Event name is only set when missing; the pass description is used as a fallback.
- Start date is derived from `pass->relevantDate()`. End date is only set when both `relevantDate()` and `expirationDate()` exist, fall on the same day, and the expiration is strictly later. This prevents inaccurate multi-day assumptions.
- Location enrichment copies the first available pass location’s coordinates and text into the event’s venue only if no geographic data already exists.
- Pricing information is extracted via a `PriceFinder` that scans all pass fields for monetary values, selecting the highest detected amount as the total reservation price while also setting the currency.
- The function relies on Qt/KDE data types (e.g., `QString`, `QDateTime`), so it must run in an environment where these types are valid and properly initialized.

```

# extractPerson

```markdown
# `extractPerson`

## Overview
The `extractPerson` function iterates through all the displayed fields of a given `KPkPass::Pass` and refines an initial `Person` object by repeatedly invoking `NameOptimizer::optimizeName`. In practice, this extracts or enhances the name components (first name, last name, title, suffix, etc.) from the pass’s fields and returns a fully optimized `Person`.

---

## Function Signature
```cpp
static Person extractPerson(const KPkPass::Pass* pass,
                            Person person);
```

---

## Parameters

| Name     | Type                   | Description                                                                                                                                      |
|----------|------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `pass`   | `const KPkPass::Pass*` | Pointer to a PKPass container. Must not be `nullptr`. Provides the sequence of fields whose `valueDisplayString()` values are used for name extraction. |
| `person` | `Person`               | An initial `Person` object (possibly empty or partially populated). Each pass field may add or update parts of the person’s name (e.g., first name, last name, title). |

---

## Returns

**Type:** `Person`

Returns a `Person` instance whose name-related attributes have been updated/optimized based on the pass fields. Because `person` is passed by value, the function works on a copy and then returns it.

---

## Exceptions / Errors

- **Undefined Behavior**:  
  - If `pass == nullptr`, dereferencing `pass` leads to undefined behavior. Always verify `pass` is valid before calling.
- **Propagated Exceptions**:  
  - Any exception thrown by `NameOptimizer::optimizeName` (e.g., due to invalid data in a field) will bubble up through `extractPerson` unless caught by the caller.

---

## Examples

### Example 1: Basic Usage with an Empty `Person`
```cpp
#include <memory>
#include "Person.h"
#include "NameOptimizer.h"
#include "KPkPass/Pass.h"

// Utility to load a pass; not shown.
std::unique_ptr<KPkPass::Pass> loadPass(const std::string& path);

int main() {
    // Load a boarding pass
    auto pass = loadPass("/path/to/boarding.pkpass");

    // Start from a default-constructed Person
    Person passenger;
    passenger = extractPerson(pass.get(), passenger);

    std::cout << "Passenger name: "
              << passenger.firstName() << " "
              << passenger.lastName() << "\n";
    return 0;
}
```

### Example 2: Refining an Existing `Person` with a Pre-set Title
```cpp
#include <memory>
#include "Person.h"
#include "NameOptimizer.h"
#include "KPkPass/Pass.h"

std::unique_ptr<KPkPass::Pass> loadPass(const std::string& path);

int main() {
    auto eventPass = loadPass("/path/to/conference.pkpass");

    // Create a Person with a known title
    Person speaker;
    speaker.setTitle("Dr.");
    speaker.setFirstName("Emily");

    // Let extractPerson fill in last name, suffix, etc.
    Person refinedSpeaker = extractPerson(eventPass.get(), speaker);

    std::cout << "Speaker: "
              << refinedSpeaker.title() << " "
              << refinedSpeaker.firstName() << " "
              << refinedSpeaker.lastName() << "\n";
    return 0;
}
```

---

## Notes

1. **Copy Overhead**  
   Because `Person` is passed by value and reassigned in each iteration, you may incur repeated copies. If `Person` is heavyweight, consider providing an overload that takes `Person&` or `Person&&` to reduce copying.

2. **Field Order Matters**  
   The order in which `pass->fields()` returns elements can affect how the name is built (e.g., suffixes applied after last names). Ensure your pass template yields fields in a logical sequence.

3. **Thread Safety**  
   `extractPerson` itself is stateless and thread‑safe, provided that `NameOptimizer::optimizeName` is also thread‑safe.

4. **Extensibility**  
   You can enhance name‑optimization rules by extending `NameOptimizer` without modifying `extractPerson`.

5. **Null Checks**  
   Always perform a `nullptr` check on `pass` before calling to avoid undefined behavior.

---

*End of Documentation for `extractPerson`*
```

# pickBestBarcode

```markdown
# `pickBestBarcode`

## Overview
`pickBestBarcode` inspects a collection of `KPkPass::Barcode` objects and selects the most scan-friendly option. The function prefers 2D barcode formats (Aztec or QR), which tend to be more robust in real-world scanning scenarios. If no such 2D barcode exists, it falls back to the first barcode in the provided list.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `barcodes` | `const QList<KPkPass::Barcode> &` | A non-empty list of barcode objects to choose from. Each barcode encapsulates format information that allows the function to prioritize more scan-friendly types.

## Returns
`KPkPass::Barcode` – The selected barcode, prioritizing 2D formats (Aztec or QR); otherwise, the first barcode in the list.

## Exceptions / Errors
- `std::out_of_range`: Thrown by `barcodes.at(0)` if the input list is empty. Callers must ensure the list contains at least one barcode before invoking the function.

## Examples

### Example 1: Selecting a preferred 2D barcode
```cpp
QList<KPkPass::Barcode> barcodes = {
    KPkPass::Barcode::fromFormat(KPkPass::Barcode::Type::PDF417),
    KPkPass::Barcode::fromFormat(KPkPass::Barcode::Type::Aztec),
    KPkPass::Barcode::fromFormat(KPkPass::Barcode::Type::Code128)
};

auto best = pickBestBarcode(barcodes);
// `best` will be the Aztec barcode because it is a 2D format and is preferred.
```

### Example 2: Falling back to the first entry when no 2D barcode exists
```cpp
QList<KPkPass::Barcode> barcodes = {
    KPkPass::Barcode::fromFormat(KPkPass::Barcode::Type::Code128),
    KPkPass::Barcode::fromFormat(KPkPass::Barcode::Type::PDF417)
};

auto best = pickBestBarcode(barcodes);
// `best` will be the first barcode (Code128) since no Aztec/QR entry was found.
```

## Notes
- The function uses `std::ranges::find_if` to iterate over the list and detect the first barcode whose format equals `Aztec` or `QR`.
- Because `barcodes.at(0)` is accessed unconditionally when no 2D barcode is found, the caller must guarantee that `barcodes` is non-empty to avoid an exception.
- `[[nodiscard]]` attribute indicates the caller should not ignore the returned barcode; dropping the result would defeat the function’s purpose.
- Designed for use within the `KPkPass` namespace, which handles passbook and boarding pass data structures, ensuring compatibility with existing barcode handling utilities.
```

# preExtract

# `preExtract`

> _Part of the `PkPassDocumentProcessor` class in the PKPass extractor pipeline._

## Overview

`preExtract` is a pre‑processing hook that inspects a wallet/passbook (`KPkPass::Pass`) and emits an initial JSON‑LD representation for boarding passes (flight, train, bus, boat) and event tickets. It performs the following high‑level tasks:

1. **Type Classification**  
   Maps the pass’s type (and `BoardingPass::transitType()`) to a Schema.org reservation type (`FlightReservation`, `TrainReservation`, `BusReservation`, `BoatReservation`, `EventReservation`).

2. **Ticket Token Injection**  
   Picks the most scan‑friendly barcode (QR, Aztec, PDF417, Code128) as a ticket token and inserts it under `reservedTicket.ticketToken`.

3. **Child‑node Merging**  
   Merges any already‑decoded barcode/BCBP child‑node JSON‑LD (e.g., IATA BCBP flight info) into the top‑level reservation object, adapting flights→trains when appropriate.

4. **Detailed Extraction**  
   Delegates to specialized helpers—`extractBoardingPass`, `extractTrainTicket`, `extractBusTicket`, `extractEventTicketPass` and `extractPerson`—to backfill structured data (times, airports, stations, event details, passenger name, etc.).

5. **Result Publishing**  
   Stores the enriched JSON‑LD reservation in the `ExtractorDocumentNode` so that downstream processors/consumers can index or serialize it.

Pass types not handled (coupons, store cards, generic passes, or boarding passes of type “Generic”) are skipped.

---

## Function Signature

```cpp
void PkPassDocumentProcessor::preExtract(
    ExtractorDocumentNode &node,
    [[maybe_unused]] const ExtractorEngine *engine
) const;
```

---

## Parameters

| Name    | Type                              | Description                                                                                                 |
|---------|-----------------------------------|-------------------------------------------------------------------------------------------------------------|
| `node`  | `ExtractorDocumentNode &`         | The document node representing a single PKPass. Provides access to the pass content, child nodes, and result. |
| `engine`| `const ExtractorEngine *` _(unused)_ | The extraction engine orchestrating document processors (present for signature consistency; not used).       |

---

## Returns

This function does **not** return a value. Instead, it may assign a structured JSON‑LD reservation (`FlightReservation`, `TrainReservation`, `BusReservation`, or `EventReservation`) into the supplied `node` via:

```cpp
node.setResult(QList<QVariant>({ res }));
```

If the pass type is unsupported or insufficient data is present, `preExtract` returns early without setting a result.

---

## Exceptions / Errors

- **No C++ Exceptions Thrown**  
  `preExtract` itself does not `throw`.  
- **Assertions**  
  A `Q_UNREACHABLE()` is hit if a `BoardingPass` unexpectedly falls through the type‑switch (logically impossible).  
- **Early Returns**  
  Unsupported pass types or ambiguous child‑node states simply cause an early `return`, skipping result publication.

---

## Examples

### Example 1: Extracting an Air Boarding Pass

```cpp
// Assume `node` wraps a KPkPass::BoardingPass of transitType() == Air,
// and childNodes()[0] has already parsed the IATA BCBP barcode into JSON‑LD.

// 1. preExtract sets @type = "FlightReservation".
// 2. It picks the QR/BCBP barcode as ticketToken.
// 3. Merges detailed flight data from the child node.
// 4. Fills in missing flight and passenger details via extractBoardingPass/extractPerson.

PkPassDocumentProcessor processor;
ExtractorDocumentNode node = loadNodeForPass("boarding.pkpass");
processor.preExtract(node, /* engine */ nullptr);

if (!node.result().isEmpty()) {
    auto flightRes = node.result().jsonLdResult().at(0).toObject();
    qDebug() << "Reservation Type:" << flightRes.value("@type").toString();          // "FlightReservation"
    qDebug() << "Ticket Token:"     << flightRes["reservedTicket"].toObject()
                                           .value("ticketToken").toString();
    // Downstream: serialize flightRes into a JSON‑LD document for indexing.
}
```

### Example 2: Extracting an Event Ticket

```cpp
// An event pass (type EventTicket) with no barcode child nodes.
// preExtract will classify it as EventReservation, inject QR code token if present,
// then call extractEventTicketPass to backfill event name, dates, location, and price.

PkPassDocumentProcessor processor;
ExtractorDocumentNode node = loadNodeForPass("concert.pkpass");
processor.preExtract(node, nullptr);

if (!node.result().isEmpty()) {
    auto evRes = node.result().jsonLdResult().at(0).toObject();
    qDebug() << "Reservation Type:" << evRes.value("@type").toString();       // "EventReservation"
    qDebug() << "Event Name:"       << evRes.value("reservationFor").toObject()
                                           .value("name").toString();
    qDebug() << "Start Date:"       << evRes.value("reservationFor").toObject()
                                           .value("startDate").toString();
}
```

### Example 3: Handling a Train Boarding Pass with Flight Fallback

```cpp
// A boarding pass flagged as Train transitType, but whose BCBP barcode was
// initially parsed as FlightReservation (IATA default). preExtract will detect
// this scenario, convert flight→train if necessary, and then enrich the train ticket.

PkPassDocumentProcessor processor;
ExtractorDocumentNode node = loadNodeForPass("rail.pkpass");
// childNodes()[0] → FlightReservation from BCBP parse
processor.preExtract(node, nullptr);

if (!node.result().isEmpty()) {
    auto trainRes = node.result().jsonLdResult().at(0).toObject();
    qDebug() << "Reservation Type:" << trainRes.value("@type").toString(); // "TrainReservation"
    // Coach/Seat, departure platform, passenger name populated by extractTrainTicket/extractPerson
}
```

---

## Notes

- **Type Mapping**  
  - `BoardingPass::Air` → `FlightReservation`  
  - `BoardingPass::Train` → `TrainReservation`  
  - `BoardingPass::Bus` → `BusReservation`  
  - `BoardingPass::Boat` → `BoatReservation`  
  - `Pass::EventTicket` → `EventReservation`  
  - Other pass types (Coupon, StoreCard, Generic) are ignored.

- **Barcode Selection**  
  Uses `pickBestBarcode(...)` to prefer QR/Aztec over PDF417/Code128. Prepends a token prefix (`"qrCode:"`, `"aztecCode:"`, etc.) before the raw message and stores it under `reservedTicket.ticketToken`.

- **JSON‑LD Merging**  
  - Constructs a minimal `QJsonObject result` with `@type` and possibly a bare `reservedTicket.ticketToken`.  
  - Converts to a `JsonLdDocument` and, for flights/trains, merges with child‑node results (`BCBP` or other extractor output) via `JsonLdDocument::apply()`.  
  - Special logic converts an extracted `FlightReservation` to a `TrainReservation` when a boarding pass is marked `TransitType::Train` but the child extractor assumed a flight.

- **Delegated Extraction**  
  Once the correct reservation type and child merges are done, `preExtract` calls into:
  - `extractBoardingPass(pass, Flight)` / `extractTrainTicket(pass, TrainReservation)` / `extractBusTicket(pass, BusReservation)`  
  - `extractEventTicketPass(pass, EventReservation&)`  
  - `extractPerson(pass, Person)` — to fill in the passenger/attendee name.

- **Early‑return Conditions**  
  - No barcodes → skip ticketToken injection.  
  - Ambiguous or missing child‑node results for flights/trains → skip merging to avoid incomplete data.  
  - Generic boarding passes or non‑ticket pass types → no result.

- **Thread Safety & Side Effects**  
  - Reads exclusively from the `KPkPass::Pass` and local copies of JSON objects.  
  - No global state modification.  
  - Safe to call in parallel provided the underlying pass object is not mutated concurrently.

---

*End of `preExtract` Documentation*

# postExtract

# `postExtract`

```cpp
void PkPassDocumentProcessor::postExtract(ExtractorDocumentNode &node,
                                          [[maybe_unused]] const ExtractorEngine *engine) const;
```

---

## Overview

`postExtract` is a post‑processing hook in the `PkPassDocumentProcessor` extraction pipeline. After a `KPkPass::Pass` has been extracted, this method enriches each resulting document node with PKPass‑specific metadata:

- **Unique Document ID** — based on the pass type identifier and serial number.
- **Pass Type Identifier** — added as a JSON‑LD property.
- **Serial Number** — added as a JSON‑LD property.
- **Modified Time** (optional) — sourced from the parent node’s context date‑time when available.

These additions enable downstream systems (e.g., search indexes or registries) to uniquely identify and reference PKPass items.

---

## Parameters

| Name     | Type                      | Description                                                                                 |
|:--------:|:-------------------------:|:-------------------------------------------------------------------------------------------:|
| `node`   | `ExtractorDocumentNode &` | The document node wrapping the extracted `KPkPass::Pass*` and its intermediate results.     |
| `engine` | `const ExtractorEngine *` | **Unused**. Pointer to the extractor engine invoking this hook. Reserved for future use.    |

---

## Returns

**Type:** `void`  
This method does not return a value. Instead, it mutates the provided `ExtractorDocumentNode` by augmenting its JSON‑LD result set.

---

## Exceptions / Errors

- **No exceptions are thrown.**
- **Early Exit**:  
  If the extracted pass’s `passTypeIdentifier()` _or_ `serialNumber()` is empty, the method returns immediately without modifying the node. This safeguards against indexing incomplete or invalid passes.

---

## Examples

### Example 1: Basic Post‑Extraction Enrichment

```cpp
#include "pkpassdocumentprocessor.h"
#include "extractordocumentnode.h"
#include "extractorengine.h"

void handleExtraction(ExtractorDocumentNode &node, const ExtractorEngine *engine)
{
    // Assume node.content<KPkPass::Pass*>() has been populated earlier in the pipeline
    PkPassDocumentProcessor processor;
    processor.postExtract(node, engine);

    // After calling postExtract, node.results() now contains:
    // - A generated document ID
    // - JSON‑LD properties "pkpassPassTypeIdentifier" and "pkpassSerialNumber"
}
```

### Example 2: Including Parent Context Date‑Time as Modified Time

```cpp
#include <QDateTime>
#include "extractordocumentnode.h"
#include "pkpassdocumentprocessor.h"

void handleDocumentWithDateContext()
{
    // Create and timestamp the parent node
    ExtractorDocumentNode parentNode;
    parentNode.setContextDateTime(QDateTime::currentDateTimeUtc());

    // Child node inherits parent context
    ExtractorDocumentNode childNode;
    childNode.setParent(&parentNode);
    // Assume childNode.content<KPkPass::Pass*>() is valid

    PkPassDocumentProcessor processor;
    processor.postExtract(childNode, /* engine */ nullptr);

    // childNode.results() will now include:
    //   "modifiedTime" : "<ISO-8601 timestamp from parentNode>"
}
```

---

## Notes

- **Document ID vs. JSON‑LD Properties**  
  - `DocumentUtil::addDocumentId(...)` injects a unique identifier into the node’s result.  
  - `JsonLdDocument::writeProperty(...)` explicitly writes JSON‑LD properties for compatibility. A future refactoring may unify both approaches under a standardized JSON‑LD context.

- **Modified Time Source**  
  The pass’s internal `relevantDate()` often remains static. Therefore, when available, the parent node’s `contextDateTime()` is preferred for the `"modifiedTime"` property.

- **Const Correctness & Thread Safety**  
  `postExtract` is a `const` method that does not modify `PkPassDocumentProcessor`’s internal state. It can be invoked concurrently, assuming `DocumentUtil` and `JsonLdDocument` helpers are themselves thread‑safe.

- **Unused Engine Parameter**  
  The `engine` argument is marked `[[maybe_unused]]` and currently not utilized. Future enhancements may leverage it for logging, metrics, or conditional logic based on engine configuration.