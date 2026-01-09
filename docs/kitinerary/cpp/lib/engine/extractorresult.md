# ExtractorResult

# ExtractorResult::ExtractorResult — Default Constructor

## Overview

The default constructor for the `ExtractorResult` class.  
It initializes every member of an `ExtractorResult` instance to its default-constructed state (zero‑initialized for fundamental types, default-constructed for objects, etc.). Use this constructor when you need an “empty” or “uninitialized” extraction result that you will populate or check later in your application logic.

---

## Syntax

```cpp
ExtractorResult::ExtractorResult() = default;
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| —         | —    | Not applicable (no parameters). |

---

## Return Value

This constructor does **not** return a value in the traditional sense (it constructs an object). After invocation, you will have a valid, default-initialized `ExtractorResult` object.

---

## Exceptions / Error Handling

- This constructor is compiler‑generated (`= default`) and will not throw exceptions, provided all member types’ default constructors are also non‑throwing.
- No error codes or `std::exception`s are used or propagated here.

---

## Examples

Below are two practical examples showing how to use the default constructor in typical extraction workflows.

### 1. Creating an Empty Result for Later Population

```cpp
#include "ExtractorResult.h"

int main() {
    // Create an empty ExtractorResult;
    // all fields are default-initialized.
    ExtractorResult result;

    // Later on, populate or inspect `result`.
    if (!result.success) {
        // No extraction has been attempted yet.
        std::cout << "No data extracted yet.\n";
    }

    return 0;
}
```

### 2. Returning a Default-Initialized Result from a Factory/Helper

```cpp
#include "ExtractorResult.h"

/// Attempts to extract data from the given buffer.
/// On failure, returns a default-constructed ExtractorResult.
ExtractorResult extractFromBuffer(const std::vector<uint8_t>& buffer) {
    if (buffer.empty()) {
        // Early return: default ctor yields success == false (or equivalent).
        return ExtractorResult();
    }

    ExtractorResult result;
    result.success = true;
    result.data    = parseBuffer(buffer);
    return result;
}

int main() {
    std::vector<uint8_t> emptyBuffer;
    ExtractorResult res = extractFromBuffer(emptyBuffer);

    if (!res.success) {
        std::cerr << "Extraction failed or buffer was empty.\n";
    }
    return 0;
}
```

---

## Notes

- **Implementation Detail**  
  Being `= default`, the compiler provides this constructor automatically. There is no user‑written code to maintain.
  
- **Member Initialization**  
  All data members are value‑initialized:
  - Fundamental types (e.g., `int`, `bool`) are zero‑initialized.
  - Standard containers (e.g., `std::string`, `std::vector`) are default‑constructed, resulting in empty containers.
  - User‑defined members are likewise default‑constructed.
  
- **Triviality and `noexcept`**  
  If all member types have trivial (or non‑throwing) default constructors, this constructor will be trivial and `noexcept`, enabling certain optimizations (e.g., in containers).

- **When to Use**  
  - When you need a placeholder `ExtractorResult` before attempting any extraction.  
  - In functions or APIs that must return an `ExtractorResult` even on error/early exit.

---

*Document generated for the default constructor of `ExtractorResult`. No parameters, no side effects, guaranteed to produce a valid, default‑initialized object.*

# ExtractorResult

# ExtractorResult Constructor

Creates an `ExtractorResult` instance by wrapping a JSON‑LD array. This class is a simple value type that holds a JSON‑LD extraction result for downstream processing, serialization, or inspection.

---

## Prototype

```cpp
// Constructor: initializes the internal JSON‑LD result array.
ExtractorResult::ExtractorResult(const QJsonArray &result);
```

---

## Overview

The `ExtractorResult` constructor takes a `QJsonArray` containing JSON‑LD nodes (e.g., subjects, predicates, objects in linked‑data format) and stores a copy in its private member `m_jsonLdResult`. Use this class to encapsulate and transport raw JSON‑LD extraction results through your application in a type‑safe manner.

---

## Parameters

| Name    | Type               | Description                                                                            |
|:--------|:-------------------|:---------------------------------------------------------------------------------------|
| `result`| `const QJsonArray&`| A reference to a `QJsonArray` that holds one or more JSON‑LD objects (the extractor output). |

---

## Returns

This is a **constructor**, so it does **not** return a value. It initializes a new `ExtractorResult` object whose internal state (`m_jsonLdResult`) is a deep copy of the provided `result`.

---

## Exceptions / Errors

- **No explicit exceptions** are thrown by this constructor itself.
- Underlying Qt copy operations may throw a `std::bad_alloc` if memory allocation fails.
- There is **no built‑in validation** of JSON‑LD syntax or contents—invalid or malformed JSON‑LD arrays will be stored “as is.”

---

## Examples

### Example 1: Wrapping an existing `QJsonArray`

```cpp
#include <QJsonArray>
#include <QJsonObject>
#include "ExtractorResult.h"

void handleExtraction() {
    // Simulate JSON‑LD output from an extractor:
    QJsonArray jsonLd;
    jsonLd.append(QJsonObject{{"@id", "http://example.com/Alice"}, {"name", "Alice"}});
    jsonLd.append(QJsonObject{{"@id", "http://example.com/Bob"},   {"name", "Bob"}});

    // Construct an ExtractorResult to carry this JSON‑LD forward:
    ExtractorResult result(jsonLd);

    // Pass to another component for processing or serialization:
    processResult(result);
}
```

### Example 2: Directly chaining an extractor call

```cpp
#include <QJsonArray>
#include <QDebug>
#include "Extractor.h"        // Hypothetical extractor interface
#include "ExtractorResult.h"

int main() {
    Extractor extractor;
    // Assume extractJsonLd() returns a QJsonArray of JSON‑LD objects.
    QJsonArray rawJsonLd = extractor.extractJsonLd("https://api.example.com/data");

    // Wrap it in ExtractorResult for safe handling:
    ExtractorResult wrapped(rawJsonLd);

    // Example: print the JSON‑LD as a compact string
    qDebug() << wrapped.toJson().toCompactJSONString();

    return 0;
}
```

---

## Notes

- **Deep Copy & Ownership**  
  The constructor takes a `const` reference to avoid unnecessary temporaries, but internally performs a deep copy into `m_jsonLdResult` to maintain its own ownership.

- **Implicit Sharing**  
  `QJsonArray` uses Qt’s implicit sharing (copy‑on‑write), so the actual deep copy may be deferred until modification.

- **Thread Safety**  
  Once constructed, `ExtractorResult` instances are safe to pass between threads as long as each thread uses its own copy or does not mutate the same instance concurrently.

- **Performance Consideration**  
  Copying large JSON arrays can be expensive. If performance is critical and you control allocation, consider passing by value or moving the JSON array:
  ```cpp
  ExtractorResult( QJsonArray&& r ) : m_jsonLdResult(std::move(r)) { }
  ```
  (Not provided by default—requires adding a move constructor.)

- **Validation**  
  This constructor does not validate that `result` conforms to JSON‑LD standards (e.g., presence of `@context`). Upstream validation or schema checks should be performed before or after wrapping.

# ExtractorResult

```markdown
# ExtractorResult Constructor

```cpp
// ExtractorResult.h
class ExtractorResult
{
public:
    /**
     * @brief Constructs an ExtractorResult by encapsulating a list of extracted values.
     * @param result A list of QVariant values produced by some extraction routine.
     */
    explicit ExtractorResult(const QList<QVariant> &result);

    // … other members …

private:
    QList<QVariant> m_result;
};
```

## Overview
The `ExtractorResult` constructor initializes a new instance of the `ExtractorResult` class by storing a collection of values (of arbitrary types) in a private member. This class acts as a simple container or value‐object for passing around the output of a parsing/extraction step throughout your application.

---

## Signature

```cpp
explicit ExtractorResult(const QList<QVariant> &result);
```

---

## Parameters

| Name     | Type                     | Description                                                                                 |
|:---------|:-------------------------|:--------------------------------------------------------------------------------------------|
| `result` | `const QList<QVariant>&` | A constant reference to a Qt list of `QVariant`. Each `QVariant` may hold any of Qt’s types (e.g., `QString`, `int`, `double`, `QDateTime`, custom `QMetaType`, etc.). |

---

## Return Value
Constructors do not return a value. This initializer sets up an `ExtractorResult` object whose internal state (`m_result`) is a copy of the supplied `result`.

---

## Exceptions / Error Conditions
- **No explicit exceptions thrown**: Under normal use, this constructor does not throw.
- **`std::bad_alloc`**: In low‑memory situations, copying the list or its contents may propagate a `std::bad_alloc`.
- **Invalid `QVariant` contents**: If elements in `result` are uninitialized or hold unexpected types, downstream consumers of this `ExtractorResult` may fail when converting or accessing those variants.

---

## Examples

### Example 1: Basic Construction and Retrieval

```cpp
#include <QList>
#include <QVariant>
#include <QDebug>
#include "ExtractorResult.h"

int main()
{
    // Prepare some heterogeneous extracted data:
    QList<QVariant> rawData;
    rawData << QString("John Doe")
            << 35
            << 72.5
            << QDate::currentDate();

    // Construct ExtractorResult
    ExtractorResult result(rawData);

    // Imagine ExtractorResult exposes a const reference getter:
    for (const QVariant &v : result.values()) {
        qDebug() << v;
    }

    return 0;
}
```

### Example 2: Handling an Empty Extraction

```cpp
#include <QList>
#include <QVariant>
#include <QDebug>
#include "ExtractorResult.h"

void analyze(const ExtractorResult &res);

int main()
{
    // Simulate a failed extraction with no results
    QList<QVariant> emptyList;
    ExtractorResult emptyResult(emptyList);

    if (emptyResult.values().isEmpty()) {
        qWarning() << "Warning: No items extracted.";
    }

    analyze(emptyResult);
    return 0;
}

void analyze(const ExtractorResult &res)
{
    // Safely iterate even when empty
    for (const QVariant &item : res.values()) {
        // Process each QVariant, e.g.:
        if (item.canConvert<QString>()) {
            qDebug() << "String:" << item.toString();
        }
    }
}
```

---

## Notes
- **Deep vs. Shallow Copy**  
  Copying a `QList<QVariant>` duplicates the container structure; each `QVariant` itself uses Qt’s implicit‐sharing (copy‑on‑write), so the actual data is only detached if you modify it later.
- **Efficiency Considerations**  
  If you frequently handle very large result sets or operate in a performance‑critical path, consider reserving list capacity (`rawData.reserve(n)`) before building it, or add a move‑constructor overload to avoid an extra copy.
- **Thread Safety**  
  This constructor is thread‑safe as long as the incoming `QList<QVariant>` is not being modified concurrently. The resulting `ExtractorResult` instance is immutable if you only expose `const` access to `m_result`.
- **Extensibility**  
  You may extend `ExtractorResult` with helper methods (e.g., `bool isEmpty() const;`, `int size() const;`, or type‑safe accessors) to simplify downstream processing of the stored variants.
```


# isEmpty

# `ExtractorResult::isEmpty`

```cpp
bool ExtractorResult::isEmpty() const;
```

---

## Overview

The `isEmpty()` member function provides a quick check to determine whether the `ExtractorResult` object contains any meaningful data. Internally, it returns `true` only when **both** of its internal result containers—`m_result` and `m_jsonLdResult`—are empty. This is useful for early‑exit checks in parsing/extraction pipelines or for guarding further processing when no extraction data is available.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| ―    | ―    | This method has no parameters. |

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `bool`      | Returns `true` if and only if both `m_result` and `m_jsonLdResult` are empty; otherwise returns `false`. |

---

## Exceptions / Errors

`isEmpty()` is a simple value‑query and **guarantees** not to throw any exceptions.

---

## Examples

Below are two practical scenarios illustrating how to use `isEmpty()` in common workflows.

### Example 1: Early‑exit in a data extraction pipeline

```cpp
#include <iostream>
#include "ExtractorResult.h"

void processExtraction(ExtractorResult const& result) {
    if (result.isEmpty()) {
        std::cout << "No data extracted—skipping further processing.\n";
        return;
    }

    // At this point, we know there is at least one piece of data
    auto standardData = result.getResult();
    auto jsonLdData   = result.getJsonLdResult();
    // ... process standardData and jsonLdData ...
}

int main() {
    ExtractorResult extractorResult;
    // No extraction has been performed yet, both internal containers are empty.
    processExtraction(extractorResult);
    return 0;
}
```

### Example 2: Conditional handling after populating one or both result sets

```cpp
#include <cassert>
#include "ExtractorResult.h"

int main() {
    ExtractorResult extractorResult;

    // Simulate populating only the JSON‑LD part of the result
    extractorResult.getJsonLdResult().setDocument("{ \"@context\": {...}, \"@graph\": [...] }");

    // Standard result is still empty; JSON‑LD is not.
    assert(!extractorResult.getResult().isEmpty());
    assert(!extractorResult.isEmpty());  // Overall result is non‑empty

    // Now clear JSON‑LD but leave standard data empty
    extractorResult.getJsonLdResult().clear();
    assert(extractorResult.isEmpty());   // Both parts are empty again

    return 0;
}
```

---

## Notes

- **Implementation Detail**  
  Internally, `isEmpty()` simply performs:
  ```cpp
  return m_result.isEmpty() && m_jsonLdResult.isEmpty();
  ```
  Both `m_result` and `m_jsonLdResult` must provide their own `isEmpty()` method.

- **Complexity**  
  This check is **O(1)** (constant time), assuming `isEmpty()` on the sub‑objects is constant‑time.

- **Thread Safety**  
  - The method is `const` and does not modify object state.  
  - Thread safety depends on the overall synchronization guarantees of `ExtractorResult` and its sub‑objects. Do not call concurrently with mutating operations on the same instance unless externally synchronized.

- **Extensibility**  
  If new internal result containers are added to `ExtractorResult` in the future, ensure that `isEmpty()` is updated to include those containers in its emptiness check.

---

*End of documentation.*

# size

```markdown
# `ExtractorResult::size()`

## Overview
Retrieves the total number of elements stored in an `ExtractorResult` instance.  
This method returns the larger of:
1. The number of entries in the primary extraction results container (`m_result`), and  
2. The number of entries in the JSON‑LD extraction results container (`m_jsonLdResult`).  

Use this method when you need to know how many items were extracted in the “busiest” of the two internal result buffers.

---

## Declaration
```cpp
int ExtractorResult::size() const;
```

---

## Parameters
This method does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | No parameters. |

---

## Returns
| Type | Description |
| ---- | ----------- |
| `int` | The maximum of the sizes of the two internal containers (`m_result` vs. `m_jsonLdResult`). |

---

## Exceptions / Errors
This function does not throw any exceptions under normal operation.  
However, note:

- If `m_result.size()` or `m_jsonLdResult.size()` exceeds `INT_MAX`, the returned value may overflow or be truncated when converting from `size_t` to `int`.

---

## Examples

### Example 1: Basic usage
```cpp
#include <iostream>
#include "ExtractorResult.hpp"

int main() {
    ExtractorResult extractor;
    
    // Suppose we push 3 raw results and 5 JSON-LD results
    extractor.addResult("apple");
    extractor.addResult("banana");
    extractor.addResult("cherry");
    
    extractor.addJsonLdResult("{\"@id\": 1}");
    extractor.addJsonLdResult("{\"@id\": 2}");
    extractor.addJsonLdResult("{\"@id\": 3}");
    extractor.addJsonLdResult("{\"@id\": 4}");
    extractor.addJsonLdResult("{\"@id\": 5}");
    
    // size() returns the larger of (3, 5) => 5
    std::cout << "Number of extracted items: " 
              << extractor.size() 
              << std::endl;
    
    return 0;
}
```

### Example 2: Handling empty and unequal buffers
```cpp
#include <iostream>
#include "ExtractorResult.hpp"

void reportSizes(const ExtractorResult& er) {
    std::cout << "Primary results count: " << er.getRawResults().size()  << "\n"
              << "JSON-LD results count: "   << er.getJsonLdResults().size() << "\n"
              << "Overall maximum count: "    << er.size()                  << "\n\n";
}

int main() {
    ExtractorResult a, b;
    
    // 'a' only has JSON-LD entries
    a.addJsonLdResult("{\"@type\": \"Person\"}");
    a.addJsonLdResult("{\"@type\": \"Place\"}");
    
    // 'b' only has raw results
    b.addResult("foo");
    b.addResult("bar");
    b.addResult("baz");
    
    reportSizes(a);  // Expected size = 2
    reportSizes(b);  // Expected size = 3
    
    return 0;
}
```

---

## Notes

- **Implementation detail**:  
  ```cpp
  int ExtractorResult::size() const {
      return std::max(m_result.size(), m_jsonLdResult.size());
  }
  ```
  Uses `std::max<size_t>` to compare two `size_t` values, then implicitly converts to `int`.

- **Type considerations**:  
  - Internally, both `m_result.size()` and `m_jsonLdResult.size()` return `size_t`.  
  - Converting the larger size to `int` may lead to overflow/truncation if the container sizes exceed `INT_MAX`.  
  - If very large result sets are expected, consider changing the return type to `size_t` or `std::ptrdiff_t`.

- **Performance**:  
  - Both calls to `.size()` are constant‑time operations.  
  - The overhead of `std::max` on two scalar values is negligible.

- **Thread safety**:  
  - This method is `const`-qualified and does not modify the object.  
  - If other threads modify the underlying containers concurrently, external synchronization is required.
```


# jsonLdResult

# `ExtractorResult::jsonLdResult`

Retrieves the JSON‑LD representation of the extraction result, caching it on first use to avoid repeated conversions.

---

## Overview

`jsonLdResult()` is a `const` member function of the `ExtractorResult` class that returns a `QJsonArray` containing the JSON‑LD output for the underlying extraction result. Internally, it lazily initializes and caches the JSON‑LD payload (in `m_jsonLdResult`) on the first call by invoking `JsonLdDocument::toJson(m_result)`. Subsequent calls simply return the already‑computed `QJsonArray` without recomputing.

---

## Declaration

```cpp
QJsonArray ExtractorResult::jsonLdResult() const;
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
| :--: | :--: | :----------: |
| —    | —    | —           |

---

## Return Value

| Type         | Description                                                                         |
| :----------: | :---------------------------------------------------------------------------------: |
| `QJsonArray` | A JSON array representing the JSON‑LD serialization of this extractor’s result. |

---

## Exceptions / Error Handling

- **No internal catch blocks**: Any exceptions thrown by `JsonLdDocument::toJson()` (for example, due to invalid input data or internal allocation failures) will propagate out of `jsonLdResult()`.
- If `m_result` contains malformed or incomplete data for JSON‑LD conversion, you may encounter exceptions such as `std::runtime_error` or custom exceptions defined by `JsonLdDocument`.

---

## Usage Examples

### Example 1: Basic Extraction & Output

```cpp
#include <QDebug>
#include "ExtractorResult.h"

// ... assume extractor has run and returned an ExtractorResult object
ExtractorResult result = extractor.extract(...);

// Fetch the JSON‑LD array (conversion happens here)
QJsonArray jsonLdArray = result.jsonLdResult();

// Print it to the debug output
qDebug().noquote() << QJsonDocument(jsonLdArray).toJson(QJsonDocument::Indented);
```

### Example 2: Saving JSON‑LD to File

```cpp
#include <QFile>
#include <QJsonDocument>
#include "ExtractorResult.h"

// Perform extraction
ExtractorResult result = extractor.extract(...);

// Get (and cache) JSON‑LD
QJsonArray jsonLdArray = result.jsonLdResult();

// Write the JSON‑LD array to disk
QFile file("output.json");
if (file.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
    QJsonDocument doc(jsonLdArray);
    file.write(doc.toJson(QJsonDocument::Indented));
    file.close();
}
```

### Example 3: Demonstrating Caching Behavior

```cpp
ExtractorResult result = extractor.extract(...);

// First call: triggers conversion
QJsonArray firstCall = result.jsonLdResult();

// Modify underlying data (NOT recommended after first call)
// result.modifyInternalState(...);

// Second call: returns cached QJsonArray, no re‑conversion
QJsonArray secondCall = result.jsonLdResult();

// firstCall and secondCall refer to the same cached data
assert(firstCall == secondCall);
```

---

## Notes

- **Lazy Initialization**  
  The JSON‑LD array is only generated on the first invocation. If `m_jsonLdResult` is already populated (i.e. not empty), the costly conversion (`JsonLdDocument::toJson`) is skipped.

- **Immutability After Conversion**  
  Because the result is cached, any changes to the internal state (`m_result`) _after_ the first call to `jsonLdResult()` will **not** be reflected in subsequent calls. Ensure that the extractor’s result is finalized before fetching JSON‑LD.

- **Thread Safety**  
  This method is **not** thread‑safe if multiple threads call it concurrently on the same `ExtractorResult` instance. To avoid race conditions around the lazy‑initialization of `m_jsonLdResult`, synchronize externally (e.g., via a mutex) or call `jsonLdResult()` once in a single‑threaded context before sharing.

- **Performance**  
  Caching the `QJsonArray` improves performance by avoiding repeated JSON serializations. However, it increases memory usage proportional to the size of the generated JSON‑LD payload. Adjust caching strategy if memory is constrained.

---

*End of documentation.*

# result

# `ExtractorResult::result()` Documentation

## Overview

Retrieves the extracted JSON-LD result as a list of Qt variants. On first invocation, this method lazily parses the raw JSON-LD string (`m_jsonLdResult`) into a `QList<QVariant>` via `JsonLdDocument::fromJson()`, caches the parsed result in `m_result`, and returns it. Subsequent calls return the cached `m_result` without re‑parsing.

---

## Declaration

```cpp
QList<QVariant> ExtractorResult::result() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:-----|:------------|
| —    | —    | —           |

---

## Returns

| Return Type        | Description                                                                                         |
|:------------------:|:----------------------------------------------------------------------------------------------------|
| `QList<QVariant>`  | A list of `QVariant` values representing the parsed JSON-LD document. If the raw JSON-LD is empty or invalid, the list may be empty. |

---

## Exceptions / Error Handling

- **`JsonLdParsingException`** *(or implementation‑specific exception)*  
  If the underlying JSON-LD parser (`JsonLdDocument::fromJson`) encounters invalid or malformed JSON-LD, it **may** throw an exception (for example, a custom `JsonLdParsingException`, `std::invalid_argument`, or another Qt exception).  
- **Empty Result**  
  If no JSON-LD was provided or parsing fails without an exception, `result()` will return an empty `QList<QVariant>`.  

> **Note:** The exact exception type depends on your `JsonLdDocument::fromJson` implementation. Consult its documentation for details.

---

## Usage Examples

### Example 1: Basic Retrieval

```cpp
#include "ExtractorResult.h"
#include <QDebug>

void printExtractionResult(const ExtractorResult& extractor) {
    try {
        QList<QVariant> items = extractor.result();
        if (items.isEmpty()) {
            qDebug() << "No items were extracted.";
        } else {
            qDebug() << "Extracted" << items.size() << "items:";
            for (const QVariant& item : items) {
                qDebug() << item;
            }
        }
    } catch (const std::exception& e) {
        qWarning() << "Parsing failed:" << e.what();
    }
}
```

### Example 2: Repeated Calls (Demonstrating Caching)

```cpp
#include "ExtractorResult.h"
#include <QElapsedTimer>
#include <QDebug>

void benchmarkExtraction(ExtractorResult& extractor) {
    QElapsedTimer timer;

    // First call: incurs JSON-LD parsing overhead
    timer.start();
    QList<QVariant> firstPass = extractor.result();
    qDebug() << "First pass took" << timer.elapsed() << "ms.";

    // Second call: uses cached result, should be much faster
    timer.restart();
    QList<QVariant> secondPass = extractor.result();
    qDebug() << "Second pass took" << timer.elapsed() << "ms.";

    // Validate that both results are identical
    Q_ASSERT(firstPass == secondPass);
}
```

---

## Notes

- **Lazy Initialization**  
  The result is parsed and cached on the first call only. This helps avoid unnecessary parsing when `result()` is never invoked.
  
- **Thread Safety**  
  This method is **not** inherently thread-safe. If multiple threads may call `result()` on the same `ExtractorResult` instance, protect calls with appropriate synchronization (e.g., a mutex).
  
- **Mutable Cache in a `const` Method**  
  Although `result()` is marked `const`, it modifies the internal cache `m_result` via a mutable data member. This design is intentional to support lazy initialization while preserving a `const` interface.
  
- **Memory Considerations**  
  The cached `QList<QVariant>` remains in memory for the lifetime of the `ExtractorResult` object. If the JSON-LD payload is large, be mindful of memory usage.
  
- **Error Propagation**  
  Any errors encountered during parsing are propagated from `JsonLdDocument::fromJson`. Ensure calling code handles or documents these exceptions appropriately.

---

*Document last updated: 2023‑10‑04*

# append

```markdown
## Overview
`ExtractorResult::append` merges the contents of another `ExtractorResult` into the current instance. It consumes an rvalue reference, allowing the caller to append results from a temporary or a moved-from instance. If the current object holds no data, it directly steals the other result’s storage; otherwise it appends the individual result vectors (`m_result` and `m_jsonLdResult`) by copying their elements.

## Parameters

| Name   | Type                          | Description |
|--------|-------------------------------|-------------|
| `other` | `ExtractorResult &&`           | The source result whose data will be appended into this object. It must be movable; after the call, `other` can be in a moved-from state (its contents may have been cleared or moved).

## Returns
This function returns `void`. It performs its operation in-place on the current object.

## Exceptions / Errors
- This method does **not** throw exceptions.
- No error handling is performed; the method assumes that all moved resources are valid and that copying is safe.

## Examples

### Example 1: Appending from a temporary result
```cpp
ExtractorResult loadFromFile(const QString &path);

void process()
{
    ExtractorResult combined;
    combined.append(loadFromFile("a.json"));
    combined.append(loadFromFile("b.json"));
    // combined now contains all entries from both loads
}
```

### Example 2: Merging multiple partial results
```cpp
ExtractorResult first = extractor.extractOne();
ExtractorResult second = extractor.extractTwo();

if (!second.isEmpty()) {
    first.append(std::move(second));
}
// first now contains first + second; second is moved-from
```

## Notes
- If `other` is empty, the method returns immediately without making any changes.
- When the current object is empty and `other` contains data, both `m_result` and `m_jsonLdResult` are moved (`std::move`), avoiding unnecessary copies.
- When both objects already contain data, the method reserves sufficient space in the current vectors before copying from `other`.
- The method assumes that `ExtractorResult::isEmpty()`, `result()`, and `jsonLdResult()` provide accurate accessors; it uses `std::copy` and `std::back_inserter` to append.
- After the call, if data was moved, `other` should be considered in a valid but unspecified state (typical for moved-from objects).
```