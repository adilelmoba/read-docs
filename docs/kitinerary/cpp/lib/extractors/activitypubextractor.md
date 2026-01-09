# ActivityPubExtractor

```markdown
# `ActivityPubExtractor` Constructor

```cpp
ActivityPubExtractor::ActivityPubExtractor() = default;
```

---

## Overview

The default constructor for the `ActivityPubExtractor` class.  
It creates a new `ActivityPubExtractor` instance in a valid, ready‑to‑use state by leveraging the compiler‑generated implementation. No custom initialization logic is performed beyond what the compiler auto‑generates.

---

## Signature

| Component                | Description                                          |
|:-------------------------|:-----------------------------------------------------|
| **Method**               | `ActivityPubExtractor::ActivityPubExtractor`          |
| **Definition**           | `= default`                                          |
| **Access**               | `public`                                             |
| **Exception guarantee**  | **No‑throw guarantee** (`noexcept` if all members/bases are `noexcept`) |

---

## Parameters

This constructor does **not** take any parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| —    | —    | —           |

---

## Returns

This constructor does not return a value. It initializes a new instance of `ActivityPubExtractor`.

---

## Exceptions / Errors

This defaulted constructor does not throw exceptions.  
Under the hood, it is implicitly `noexcept` if and only if all member subobjects and base classes’ default constructors are `noexcept`.

---

## Examples

Below are a couple of practical usage scenarios illustrating how to instantiate and use `ActivityPubExtractor`.

### Example 1: Stack Allocation

```cpp
#include "ActivityPubExtractor.h"
#include <iostream>

int main() {
    // Create an extractor on the stack
    ActivityPubExtractor extractor;

    // Hypothetical usage: extract an ActivityPub object from a JSON payload
    std::string jsonPayload = R"({
      "@context": "https://www.w3.org/ns/activitystreams",
      "type": "Note",
      "content": "Hello, world!"
    })";

    // Suppose extractFromJson is a member function that parses the payload
    auto activity = extractor.extractFromJson(jsonPayload);
    std::cout << "Extracted activity type: " << activity.type << "\n";

    return 0;
}
```

### Example 2: Dynamic Allocation with RAII

```cpp
#include "ActivityPubExtractor.h"
#include <memory>
#include <vector>

void processStream(const std::vector<char>& streamData) {
    // Allocate extractor on the heap using a smart pointer
    auto extractorPtr = std::make_unique<ActivityPubExtractor>();

    // Hypothetical method to parse a raw byte stream
    bool ok = extractorPtr->parseStream(streamData);
    if (!ok) {
        throw std::runtime_error("Failed to parse ActivityPub stream");
    }

    // Continue processing...
}

int main() {
    std::vector<char> rawStream = /* … */;
    processStream(rawStream);
    return 0;
}
```

---

## Notes

- **Compiler‑generated Implementation**  
  The `= default` specifier tells the compiler to generate the default constructor boilerplate. This is typically more efficient and less error‑prone than writing an empty body manually.
  
- **No-op if Trivial**  
  If `ActivityPubExtractor` has no non‑static data members or only members with trivial constructors, this constructor will be a no‑op at runtime.
  
- **Exception Safety**  
  Since the constructor is defaulted, it inherits the exception guarantees of its members. If all member default constructors are `noexcept`, this constructor is also `noexcept`.
  
- **Future-proofing**  
  By explicitly defaulting the constructor in the class definition, you signal intent to maintain a trivial/default initialization even if new members are added later.

---

*End of `ActivityPubExtractor` constructor documentation.*
```

# name

# `ActivityPubExtractor::name()`

```cpp
QString ActivityPubExtractor::name() const;
```

---

## Overview

The `name()` member function provides a stable, compile‐time constant identifier for the `ActivityPubExtractor` class. This identifier can be used by plugin managers, factory classes, or debugging/logging facilities to refer to this extractor in a human‐readable way. Internally, it returns the literal string `"<ActivityPub>"` to uniquely denote this specific extractor implementation.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `QString`   | A constant string `"<ActivityPub>"` that acts as the extractor’s unique identifier or “name.” |

---

## Exceptions / Errors

This function is simple and side‐effect free:

- **Throws:** _Nothing_.  
- **Errors:** There are no runtime errors possible here, as the returned string is a compile‐time literal and no dynamic allocation failures can occur.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QDebug>
#include "ActivityPubExtractor.h"

int main()
{
    ActivityPubExtractor extractor;
    // Print the extractor’s name to stdout
    qDebug() << "Extractor Name:" << extractor.name();
    // Expected output: "Extractor Name: <ActivityPub>"
    return 0;
}
```

### Example 2: Registry or Factory Lookup

```cpp
#include <QString>
#include <QVector>
#include "ActivityPubExtractor.h"
#include "OtherExtractor.h"
#include "IExtractor.h"

int main()
{
    // Suppose we have a list of different extractor plugins
    QVector<IExtractor*> extractors = {
        new ActivityPubExtractor(),
        new OtherExtractor()
    };

    // Find and use the ActivityPub extractor by name
    for (IExtractor* ext : extractors) {
        if (ext->name() == QStringLiteral("<ActivityPub>")) {
            // Found it — proceed with ActivityPub‐specific logic
            qDebug() << "Using ActivityPub extractor!";
            // ext->extract(...);
        }
    }

    // Clean up
    qDeleteAll(extractors);
    return 0;
}
```

---

## Notes

- **Compile‐time literal:**  
  The implementation uses `QStringLiteral`, which embeds the string directly in the read‐only section of the binary. This yields zero‐cost conversions and avoids heap allocations at runtime.

- **Thread safety:**  
  Since the returned `QString` is backed by an immutable, static storage, calling `name()` concurrently from multiple threads is safe.

- **Const correctness:**  
  The method is marked `const`, guaranteeing it does not modify object state.

- **Plugin/Factory integration:**  
  In many designs, `name()` serves as the key in plugin registries or factories. Changing the literal string will break existing configurations or scripts that rely on `"<ActivityPub>"`. Ensure backward compatibility if this string must evolve.

- **No side effects:**  
  `name()` does not perform I/O, logging, or any heavy computations. It simply returns a pre‐defined identifier.

---

*End of documentation.*

# isActivityStreamsContext

# `isActivityStreamsContext`

Determine whether a given JSON value represents the official Activity Streams JSON‑LD context URI.

---

## Overview

The `isActivityStreamsContext` function checks if a `QJsonValue` holds a string equal to the Activity Streams context URI (`https://www.w3.org/ns/activitystreams`). This is commonly used when parsing or validating JSON‑LD documents to ensure they conform to the Activity Streams specification.

---

## Function Signature

```cpp
#include <QJsonValue>
#include <QLatin1StringView>

static bool isActivityStreamsContext(const QJsonValue &context);
```

---

## Parameters

| Name     | Type              | Description                                                                                   |
|----------|-------------------|-----------------------------------------------------------------------------------------------|
| `context`| `const QJsonValue &` | The JSON value to inspect. Expected to represent a JSON‑LD `@context` entry (string form). |

---

## Return Value

| Type   | Description                                                                                      |
|--------|--------------------------------------------------------------------------------------------------|
| `bool` | Returns `true` if `context` is a JSON string and exactly equals `"https://www.w3.org/ns/activitystreams"`. Returns `false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw any exceptions. It relies on the `QJsonValue` API, which itself does not throw when querying the type or converting to a string.

---

## Examples

### Example 1: Validating a JSON‑LD Document’s `@context`

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonValue>
#include <iostream>

// ... (include your isActivityStreamsContext definition here)

int main()
{
    // Sample JSON‑LD document
    const QByteArray rawJson = R"json(
    {
      "@context": "https://www.w3.org/ns/activitystreams",
      "type": "Note",
      "content": "Hello, ActivityPub!"
    }
    )json";

    auto doc = QJsonDocument::fromJson(rawJson);
    if (!doc.isObject()) {
        std::cerr << "Invalid JSON document\n";
        return -1;
    }

    QJsonObject obj = doc.object();
    QJsonValue ctx = obj.value("@context");

    if (isActivityStreamsContext(ctx)) {
        std::cout << "This is a valid Activity Streams context.\n";
    } else {
        std::cout << "Unexpected or missing @context.\n";
    }

    return 0;
}
```

### Example 2: Filtering an Array of Context URIs

```cpp
#include <QJsonArray>
#include <QJsonValue>
#include <iostream>

// ... (include your isActivityStreamsContext definition here)

int main()
{
    QJsonArray contexts = QJsonArray{
        "https://www.w3.org/ns/activitystreams",
        "https://schema.org",
        42,
        QJsonObject{ {"foo", "bar"} },
        "https://www.w3.org/ns/activitystreams"
    };

    // Count how many entries match the Activity Streams context
    int count = 0;
    for (const QJsonValue &entry : contexts) {
        if (isActivityStreamsContext(entry)) {
            ++count;
        }
    }

    std::cout << "Found " << count
              << " occurrences of the Activity Streams context URI.\n";
    return 0;
}
```

---

## Notes

- **String Comparison**:  
  We use `QLatin1StringView` to compare against the literal `"https://www.w3.org/ns/activitystreams"` for efficiency (avoiding a dynamic `QString` allocation when the literal is already in Latin‑1).
- **Type Checking**:  
  The function first ensures that the `QJsonValue` is a string (`context.isString()`). If it is not a string (e.g., an object, array, number, or boolean), the function immediately returns `false`.
- **JSON‑LD Variation**:  
  Some JSON‑LD documents may represent `@context` as an object or an array of contexts. This helper only recognizes the simplest form—an exact string match. In more complex scenarios, you may need additional logic to handle array‑based or object‑based contexts.
- **Thread Safety**:  
  This utility is thread‑safe as it does not modify any shared state.
- **Qt Version**:  
  Uses `QLatin1StringView`, which is available in Qt 6 and later. If you are targeting Qt 5, you may substitute with `QLatin1String` or compare with a `QStringLiteral`.

---

> **See Also:**  
> - [Activity Streams 2.0 Specification](https://www.w3.org/TR/activitystreams-core/)  
> - `QJsonValue`, `QJsonDocument`, `QJsonObject`, `QJsonArray` in Qt documentation.

# canHandle

# `ActivityPubExtractor::canHandle`

Determine whether a given `ExtractorDocumentNode` contains any ActivityPub-compatible Activity Streams context declarations.

## Overview

`canHandle` inspects the JSON content of an `ExtractorDocumentNode` to detect Activity Streams context identifiers, which indicate that a document is likely ActivityPub-compliant. It iterates through the document elements, looking for `@context` entries that either directly match the Activity Streams URI or contain it within an array. This function is typically used to gate further ActivityPub processing by verifying that the node actually represents Activity Streams data.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `node` | `const ExtractorDocumentNode &` | Represents the document fragment to inspect. Internally, it exposes JSON content that should be parsed as a `QJsonArray`. |

## Returns

| Type | Description |
|------|-------------|
| `bool` | Returns `true` if at least one object within the node’s array contains an `@context` entry matching the Activity Streams context URI (`https://www.w3.org/ns/activitystreams`) directly or inside an array. Otherwise, returns `false`. |

## Exceptions / Errors

This function does **not** throw exceptions. It relies on Qt’s JSON APIs (`QJsonArray`, `QJsonValue`, `QJsonObject`) which are designed to be exception-safe when querying types and values.

## Examples

### Example 1: Simple Activity Streams Document Detection

```cpp
const ExtractorDocumentNode node = ...; // somehow obtained
if (activityPubExtractor.canHandle(node)) {
    // Node contains Activity Streams context; proceed with ActivityPub-specific processing
} else {
    // Skip this node; it is not Activity Streams
}
```

### Example 2: Filtering a List of Nodes

```cpp
std::vector<ExtractorDocumentNode> nodes = fetchNodes();
std::vector<ExtractorDocumentNode> activityPubNodes;

for (const auto &node : nodes) {
    if (activityPubExtractor.canHandle(node)) {
        activityPubNodes.push_back(node);
    }
}

// Process only the ActivityPub-compatible subset
processActivityPubNodes(activityPubNodes);
```

## Notes

- `node.content<QJsonArray>()` assumes the document node stores its payload as an array. Each entry is checked independently.
- When an entry is not a JSON object, it is skipped (`continue`), as `@context` can only be stored within JSON objects.
- The `isActivityStreamsContext` helper (see dependency documentation) encapsulates the string comparison logic against the canonical Activity Streams context URI. The `canHandle` method also checks whether the `@context` entry is itself an array and uses `std::any_of` to find a matching context within it.
- This function is lightweight and suitable for pre-filtering nodes before more expensive parsing or extraction steps are taken.
- Thread safety depends solely on `ExtractorDocumentNode` and the Qt JSON types; the method itself does not maintain any mutable shared state.

# convertPlace

```markdown
# `convertPlace`

## Overview
`convertPlace` enriches a JSON object representing a place by embedding a structured `geo` sub-object. It extracts the existing `latitude` and `longitude` properties from the input `QJsonObject` and wraps them into a schema-compliant `GeoCoordinates` object, accessible via the `geo` key. This is useful for normalizing place data to match schema.org’s geolocation expectations before serialization or transmission.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `obj` | `QJsonObject &` | A mutable reference to the JSON object that contains the place data. The object must already contain `latitude` and `longitude` entries; these values are copied into the nested `geo` object. The function modifies this object in place.

## Returns
- **Return Type**: `void`  
The function does not return a value; it operates by modifying the provided `QJsonObject` reference directly.

## Exceptions / Errors
- This function does not explicitly throw exceptions.
- If `obj` lacks `latitude` or `longitude`, the resulting `geo` object will contain `null` values for those keys.
- If an existing `geo` key is present, it is overwritten with the newly constructed `GeoCoordinates` object.

## Examples

### Example 1: Basic place object enrichment
```cpp
QJsonObject place;
place.insert("name", "Central Park");
place.insert("latitude", 40.785091);
place.insert("longitude", -73.968285);

convertPlace(place);

// Result:
// {
//   "name": "Central Park",
//   "latitude": 40.785091,
//   "longitude": -73.968285,
//   "geo": {
//     "@type": "GeoCoordinates",
//     "latitude": 40.785091,
//     "longitude": -73.968285
//   }
// }
```

### Example 2: Replacing an existing geo structure
```cpp
QJsonObject place;
place.insert("name", "Statue of Liberty");
place.insert("latitude", 40.689247);
place.insert("longitude", -74.044502);
place.insert("geo", QJsonObject{{"old", "value"}});

convertPlace(place);

// The previous "geo" entry is replaced with the standardized GeoCoordinates object.
```

## Notes
- The function uses `QLatin1StringView` for constant string keys, optimizing for performance with Latin-1 literal strings.
- The nested `geo` object always uses the `@type` key with value `"GeoCoordinates"` to maintain compatibility with structured data consumers (e.g., schema.org).
- Because `convertPlace` directly inserts the newly built `geo` object, any existing `geo` data is replaced rather than merged.
- The latitude and longitude entries remain at the top level even after the `geo` object is inserted, which might be desirable for backwards compatibility.
```

# extract

```markdown
# `extract`

## Overview
`extract` is a converter function inside `ActivityPubExtractor` that transforms an `ExtractorDocumentNode` containing ActivityPub data into an array of ActivityStream objects. It retrieves the node’s JSON array representation, converts each element using `convertActivityStreamObject`, and returns the resulting array. This is typically used to normalize ActivityPub payloads before further processing in the extractor pipeline.

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `node` | `const ExtractorDocumentNode &` | The document node whose content is expected to be a `QJsonArray` of ActivityPub entries. |
| `engine` | `[[maybe_unused]] const ExtractorEngine *` | Optional pointer to the extractor engine instance; it is marked `[[maybe_unused]]` because this implementation does not require it, but it is provided for interface compatibility. |

## Returns
`ExtractorResult` – A `QJsonArray` where each element is the result of converting the corresponding entry from the input array via `convertActivityStreamObject`. The returned array contains normalized ActivityStream objects ready for downstream processing.

## Exceptions / Errors
- If `node.content<QJsonArray>()` does not represent a valid `QJsonArray`, `node.content<QJsonArray>()` may throw or return an empty array depending on implementation, which would result in an empty `ExtractorResult`.
- Any exceptions thrown by `convertActivityStreamObject` (e.g., due to malformed ActivityPub objects) will propagate through this function unless handled elsewhere.

## Examples

### Example 1: Converting a List of Activities
```cpp
ExtractorDocumentNode node = document.node("activities");
node.setContent(QJsonArray{
    QJsonObject{{"type", "Create"}, {"object", QJsonObject{{"type", "Note"}, {"content", "Hello"}}}},
    QJsonObject{{"type", "Like"}, {"object", QJsonObject{{"type", "Note"}, {"id", "note/123"}}}}
});
ActivityPubExtractor extractor;
ExtractorResult activities = extractor.extract(node, nullptr);
// activities now contains normalized ActivityStream objects for the Create and Like activities.
```

### Example 2: Pipeline Integration
```cpp
ExtractorDocumentNode node = fetcher.fetchNode("inbox");
ActivityPubExtractor extractor;
ExtractorResult result = extractor.extract(node, engine);
if (!result.isEmpty()) {
    // Pass result to the next step in the pipeline
    processor.process(result);
}
```

## Notes
- The function uses `std::transform` with `convertActivityStreamObject` to apply a consistent conversion logic to each element in the source array.
- The `engine` parameter is part of the extractor interface but is not used in this implementation (`[[maybe_unused]]`), ensuring compatibility while avoiding unused-parameter warnings.
- The function assumes `node.content<QJsonArray>()` is a valid JSON array; callers should ensure the node contains array data to avoid runtime issues.
- The transformation preserves the order of the input array, which is often important for ActivityPub timelines or ordered collections.
```