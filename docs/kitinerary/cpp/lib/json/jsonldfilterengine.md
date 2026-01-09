# JsonLdFilterEngine

# JsonLdFilterEngine::JsonLdFilterEngine()

---

## Overview

The `JsonLdFilterEngine` default constructor initializes a new filtering engine for JSON‑LD data. When instantiated via this constructor, the engine is created with no predefined context mappings or filter rules. You can subsequently configure it by loading custom contexts, filter specifications, or rule sets before applying any filters to your JSON‑LD documents.

---

## Syntax

```cpp
JsonLdFilterEngine::JsonLdFilterEngine() = default;
```

---

## Parameters

This constructor does **not** accept any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —            |

---

## Returns

Constructors in C++ do not return values. Upon successful completion, a fully-constructed `JsonLdFilterEngine` object is available for use.

---

## Exceptions

This default constructor is trivial (defined as `= default`) and **does not** throw any exceptions.

---

## Examples

Below are two practical examples demonstrating how to instantiate and begin using the engine in a typical workflow.

---

### Example 1: Basic Instantiation

```cpp
#include "jsonld_filter_engine.h"

int main() {
    // Step 1: Create the engine with default settings
    JsonLdFilterEngine engine;

    // Engine is ready to accept filter specs and contexts
    return 0;
}
```

---

### Example 2: Instantiation and Simple Filter Application

```cpp
#include <iostream>
#include "jsonld_filter_engine.h"
#include "json/json.h"   // Assumes use of a JSON library

int main() {
    // 1. Instantiate the filter engine
    JsonLdFilterEngine engine;

    // 2. Prepare a JSON‑LD document
    Json::Value document;
    document["@context"] = "https://schema.org/";
    document["@type"]    = "Person";
    document["name"]     = "Alice";
    document["email"]    = "alice@example.com";

    // 3. Define a filter specification (e.g., only allow "name")
    Json::Value filterSpec;
    filterSpec["@type"]     = "Person";
    filterSpec["properties"].append("name");

    // 4. Apply the filter
    Json::Value filteredDoc = engine.applyFilter(document, filterSpec);

    // 5. Output the filtered result
    std::cout << filteredDoc.toStyledString() << std::endl;

    return 0;
}
```

---

## Notes

- **Default State**: After default construction, the engine has an empty registry of filter rules and no custom JSON‑LD context overrides.
- **Post-Construction Configuration**: To perform meaningful filtering, you must load or parse filter specifications and contexts (e.g., via methods like `loadContext()`, `addFilterRule()` or `parseFilter()`), depending on your API.
- **Performance**: The default constructor is `= default`, so it incurs minimal overhead. Heavy lifting occurs when loading contexts or evaluating filters.
- **Thread Safety**: A `JsonLdFilterEngine` instance is thread‑safe only if you do not mutate its configuration concurrently. For concurrent filtering, instantiate separate engines per thread or protect configuration steps with synchronization primitives.

# filterRecursive

```markdown
# `JsonLdFilterEngine::filterRecursive`

## Overview
`filterRecursive` recursively normalizes and processes a JSON-LD object according to the rules configured on the `JsonLdFilterEngine`. It walks the provided `QJsonObject`, updates `@type` values based on type mappings, renames properties defined by property mappings for a given type, and invokes any filter function registered for the resulting type. This ensures that deeply nested JSON-LD structures are consistently transformed before being consumed elsewhere.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `obj` | `QJsonObject &` | The JSON object that should be normalized and filtered. The function mutates this object in-place, applying type mappings, property renames, and filter functions, while recursing through nested objects and arrays. |

## Returns
- **Type:** `void`
- This function does not return a value; instead, it mutates the supplied `QJsonObject`.

## Exceptions / Errors
- The method does not explicitly throw exceptions. However, operations such as `JsonLd::renameProperty`, `filterFunc`, or improper mappings could exhibit undefined behavior if the mappings are inconsistent. Callers should ensure that mapping arrays (`m_typeMappings`, `m_propertyMappings`, `m_typeFilters`) are valid and properly sorted before invoking this method.
- Standard Qt operations used here (e.g., `QJsonObject` manipulation) are noexcept but may assert in debug builds if used incorrectly.

## Examples

### Example 1: Normalize a single object
```cpp
JsonLdFilterEngine engine;
// configure engine: set type & property mappings, filter functions...

QJsonObject input {
    { "@type", "example:OldType" },
    { "example:oldProp", "value" }
};

engine.filterRecursive(input);
// After this call:
// - The `@type` may be remapped to a normalized type (e.g., "example:NewType")
// - The property `example:oldProp` is renamed if configured
// - Any filter function for the new type has been applied
```

### Example 2: Process nested arrays and objects
```cpp
JsonLdFilterEngine engine;
// Assume engine is configured to rename "legacy:prop" -> "schema:prop"

QJsonObject nested {
    { "@type", "legacy:Parent" },
    { "legacy:prop", "parentValue" },
    { "children", QJsonArray {
        QJsonObject {
            { "@type", "legacy:Child" },
            { "legacy:prop", "childValue" }
        }
    }}
};

engine.filterRecursive(nested);
// - Both parent and child objects get normalized recursively.
// - Property names inside nested objects/arrays receive the configured renames.
// - Any type-specific filter functions are executed for each normalized type.
```

## Notes
- **Type normalization:** The function first normalizes the object’s `@type` string using `m_typeMappings` if provided. After normalization, the object’s `@type` is rewritten to the target type value.
- **Recursive descent:** Every nested `QJsonObject` and `QJsonArray` encountered is passed back into `filterRecursive`, allowing deep traversal of the JSON structure.
- **Property renaming:** Once the current type is determined, property mappings matching that type are applied. Properties are renamed via `JsonLd::renameProperty`.
- **Type-specific filters:** If a filter function is registered for the normalized type (`m_typeFilters`), it is invoked with the object so the caller can apply arbitrary custom transformations.
- **Mapping order:** All mapping arrays (`m_typeMappings`, `m_propertyMappings`, `m_typeFilters`) are assumed to be sorted so that `std::lower_bound` and `std::equal_range` produce correct results. The caller must ensure proper ordering when configuring the engine.

```

# filterRecursive

# `JsonLdFilterEngine::filterRecursive` (QJsonArray Overload)

## Overview
The `filterRecursive(QJsonArray &array)` method is part of the `JsonLdFilterEngine` and complements the object‑based overload by descending into JSON arrays. It walks through each element of the provided `QJsonArray` and:

1. **Detects nested objects (`QJsonObject`)** and invokes the object‑based `filterRecursive` on them.
2. **Detects nested arrays (`QJsonArray`)** and invokes itself recursively.
3. **Replaces** the original element in place with the filtered result.

By chaining with the `filterRecursive(QJsonObject &obj)` overload, this function ensures that **deeply nested** JSON‑LD structures—both objects and arrays—are normalized, have their properties renamed, and are passed through any configured type filters.

---

## Function Signature
```cpp
void JsonLdFilterEngine::filterRecursive(QJsonArray &array);
```

---

## Parameters

| Name    | Type              | Description                                                                                           |
|---------|-------------------|-------------------------------------------------------------------------------------------------------|
| `array` | `QJsonArray &`    | The JSON array to be processed. Each element is examined; nested objects and arrays are filtered in‐place. |

---

## Returns

**Type:** `void`  
This function does not return a value. Instead, it **mutates** the supplied `QJsonArray` by replacing nested `QJsonValue` entries with their filtered versions.

---

## Exceptions / Errors

- **No explicit exceptions** are thrown by this function.
- All Qt JSON operations (`QJsonArray`, `QJsonObject`, `QJsonValue`) used here are **noexcept** in release builds.  
- Misconfiguration of the engine’s type or property mappings (e.g., unsorted mapping tables) may lead to **undefined behavior** in the related object overloads.  
- Callers should ensure the `JsonLdFilterEngine` is properly configured (type mappings, property mappings, filter functions) **before** invoking array‐based recursion.

---

## Examples

### Example 1: Simple Array of Objects

```cpp
#include <QJsonArray>
#include <QJsonObject>

JsonLdFilterEngine engine;
// Configure engine: set m_typeMappings, m_propertyMappings, m_typeFilters, etc.

QJsonArray inputArray = QJsonArray{
    QJsonObject{
        { "@type", "legacy:Item" },
        { "legacy:prop", 123 }
    },
    QJsonObject{
        { "@type", "legacy:Item" },
        { "legacy:prop", 456 }
    }
};

engine.filterRecursive(inputArray);

// After filtering:
// - Each object’s "@type" is remapped to the normalized type.
// - Each "legacy:prop" is renamed per the property mapping.
// - Any type-specific filter function (if registered) has been applied.
```

### Example 2: Mixed Content with Nested Arrays

```cpp
#include <QJsonArray>
#include <QJsonObject>
#include <QJsonValue>

JsonLdFilterEngine engine;
// Assume engine renames "legacy:prop" → "schema:prop" and applies a filter for "schema:Container".

QJsonArray mixed = QJsonArray{
    42,
    "plain string",
    QJsonObject{
        { "@type", "legacy:Container" },
        { "legacy:prop", "rootValue" }
    },
    QJsonArray{   // Nested array
        QJsonObject{
            { "@type", "legacy:Child" },
            { "legacy:prop", "childValue" }
        },
        QJsonArray{ // Double nesting
            QJsonObject{
                { "@type", "legacy:Grandchild" },
                { "legacy:prop", "grandchildValue" }
            }
        }
    }
};

engine.filterRecursive(mixed);

// Resulting `mixed` structure after recursion:
// - The top-level object and all nested objects/arrays are normalized.
// - Property keys inside every level are renamed.
// - Registered filters for each normalized type have been invoked.
```

---

## Implementation Notes

1. **In‑Place Mutation**  
   The method iterates over the array with an iterator and replaces each element (`*it`) when recursion returns a filtered `QJsonObject` or `QJsonArray`.

2. **Copy Semantics**  
   - `QJsonObject subObj = (*it).toObject();`  
   - `QJsonArray subArr  = (*it).toArray();`  
   These lines perform a **shallow copy** of the nested structure, which is then passed into recursion and finally assigned back to the array slot.

3. **Complementary Overloads**  
   - `filterRecursive(QJsonObject &obj)` handles type mappings, property renames, and custom filters for JSON objects.
   - This array overload ensures that any JSON‑LD payload in an array context is **fully** traversed, no matter how deeply nested.

4. **Mapping Invariants**  
   All type/property mapping tables (`m_typeMappings`, `m_propertyMappings`) and filter lists (`m_typeFilters`) **must** be sorted and configured correctly prior to invoking recursion. This guarantees that lookups (e.g., via `std::lower_bound` or `std::equal_range`) behave as expected.

5. **Performance Consideration**  
   Deeply nested structures may lead to significant recursion depth. Ensure the input JSON‑LD does not exceed the stack limits for your platform or consider transforming extremely deep documents in an iterative manner.

---

*End of `JsonLdFilterEngine::filterRecursive(QJsonArray &array)` documentation.*

# setTypeMappings

# `JsonLdFilterEngine::setTypeMappings`

```cpp
void JsonLdFilterEngine::setTypeMappings(
    const JsonLdFilterEngine::TypeMapping *typeMappings,
    std::size_t count
);
```

---

## Overview

`setTypeMappings` configures the engine’s internal type‐mapping table, which defines how JSON‑LD types (IANA-registered or custom types) are interpreted or routed within the `JsonLdFilterEngine`. By supplying an array of `TypeMapping` entries and its length, you instruct the filter engine how to translate or handle each JSON‑LD `@type` encountered during processing.

---

## Parameters

| Name          | Type                                                     | Description                                                                                                                                               |
|---------------|----------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `typeMappings`| `const JsonLdFilterEngine::TypeMapping *`                | Pointer to the first element of an array of `TypeMapping` structures. Each entry defines a mapping for a given JSON‑LD type to an internal handler or tag.|
| `count`       | `std::size_t`                                            | Number of entries in the `typeMappings` array.                                                                                                           |

---

## Returns

`void` — This method does not return a value.

---

## Exceptions / Errors

- **Throws:** _None._  
- **Error Conditions:**  
  - If `count > 0` and `typeMappings` is a null pointer, subsequent lookups will exhibit undefined behavior.  
  - The engine does **not** make a deep copy of the array; you must ensure the array’s lifetime exceeds that of the engine’s use of the mappings.

---

## Examples

### Example 1: Static Array of Mappings

```cpp
#include "JsonLdFilterEngine.hpp"

// Define some hypothetical TypeMapping entries
static const JsonLdFilterEngine::TypeMapping g_defaultTypeMappings[] = {
    { "http://schema.org/Person",   JsonLdFilterEngine::Handler::PERSON_HANDLER },
    { "http://schema.org/Article",  JsonLdFilterEngine::Handler::ARTICLE_HANDLER },
    { "http://example.com/Custom",  JsonLdFilterEngine::Handler::CUSTOM_HANDLER }
};

int main()
{
    JsonLdFilterEngine engine;
    // Configure engine with our static mapping table
    engine.setTypeMappings(g_defaultTypeMappings,
                           sizeof(g_defaultTypeMappings) / sizeof(g_defaultTypeMappings[0]));

    // Proceed to parse or filter JSON‑LD documents...
    return 0;
}
```

### Example 2: Dynamic Vector of Mappings

```cpp
#include <vector>
#include "JsonLdFilterEngine.hpp"

int main()
{
    // Build vector of TypeMapping dynamically
    std::vector<JsonLdFilterEngine::TypeMapping> mappings;
    mappings.push_back({ "http://schema.org/Event", JsonLdFilterEngine::Handler::EVENT_HANDLER });
    mappings.push_back({ "http://schema.org/Place", JsonLdFilterEngine::Handler::PLACE_HANDLER });

    JsonLdFilterEngine engine;
    // Use vector's data() and size() to set mappings
    engine.setTypeMappings(mappings.data(), mappings.size());

    // Later you can update or clear it:
    mappings.clear();
    engine.setTypeMappings(nullptr, 0);  // Disable all mappings

    return 0;
}
```

---

## Notes

1. **Shallow Copy**  
   The engine stores only a pointer to the provided array; it does **not** duplicate or own the memory. Ensure the array remains valid for as long as the engine may use it.

2. **Reconfiguration**  
   You can call `setTypeMappings` multiple times to update or clear existing mappings. Passing `nullptr` with `count` set to zero effectively disables all type mappings.

3. **Thread Safety**  
   This function is **not** thread‑safe. If your application configures mappings concurrently across threads, synchronize calls externally.

4. **Validation**  
   The engine does not validate for duplicate or conflicting type entries. It is the caller’s responsibility to guarantee each mapping is unique and meaningful.

5. **Performance**  
   Since lookup is typically O(n) over the mapping array, keep the number of type mappings moderate or consider a custom structure if you require very large mapping tables.

# setTypeFilters

# `JsonLdFilterEngine::setTypeFilters`

---
**Header:**  
```cpp
void JsonLdFilterEngine::setTypeFilters(
    const JsonLdFilterEngine::TypeFilter* typeFilters,
    std::size_t                   count
);
```

---

## Overview

`setTypeFilters` configures the set of RDF type‐based filters that the `JsonLdFilterEngine` will apply when processing JSON‑LD data. Each filter entry allows you to specify a particular RDF type (by its URI) and an optional flag indicating whether subtypes of that type should be included. Calling this method replaces any previously configured type filters.

---

## Parameters

| Name         | Type                                       | Description                                                                                       |
|--------------|--------------------------------------------|---------------------------------------------------------------------------------------------------|
| `typeFilters`| `const JsonLdFilterEngine::TypeFilter*`    | Pointer to an array of `TypeFilter` entries. Each entry defines a type URI and a subtype flag.   |
| `count`      | `std::size_t`                              | Number of entries in the `typeFilters` array. Must be ≥ 0.                                        |

---

## Return Value

This function returns `void`.

---

## Exceptions / Error Conditions

- This method does **not** throw exceptions on its own.
- **Undefined Behavior** may occur if:
  - `typeFilters` is a non-null pointer but refers to memory that becomes invalid (e.g., goes out of scope or is deleted) **before** the engine finishes using the filters.
  - `count` does not match the actual length of the array that `typeFilters` points to.
- Passing a null pointer (`typeFilters == nullptr`) with `count > 0` is considered invalid and may lead to undefined behavior.

---

## Type Definitions

For reference, here is a typical definition of the `TypeFilter` struct:

```cpp
struct JsonLdFilterEngine::TypeFilter {
    std::string typeUri;      // The RDF type URI to filter against.
    bool        includeSubtypes; // If true, also match instances of subtypes of `typeUri`.
};
```

---

## Examples

### Example 1: Configuring a Custom Set of Type Filters

```cpp
#include "jsonld_filter_engine.hpp"
#include <iostream>

int main() {
    JsonLdFilterEngine engine;

    // Define an array of TypeFilter to accept only Person and optionally its subtypes.
    JsonLdFilterEngine::TypeFilter filters[] = {
        { "http://schema.org/Person",   true  },
        { "http://example.com/CustomType", false }
    };

    // Configure the engine with two filters
    engine.setTypeFilters(filters, 2);

    // Now the engine will only process JSON-LD nodes whose @type is Person (or its subtypes)
    // or exactly CustomType.
    engine.processDocument("input.jsonld");  
    return 0;
}
```

### Example 2: Clearing All Type Filters

```cpp
#include "jsonld_filter_engine.hpp"

void resetFilters(JsonLdFilterEngine& engine) {
    // Pass nullptr and zero to clear any previously set filters.
    engine.setTypeFilters(nullptr, 0);
}

int main() {
    JsonLdFilterEngine engine;
    
    // Initially config some filters...
    JsonLdFilterEngine::TypeFilter tmp[] = {
        { "http://schema.org/Event", true }
    };
    engine.setTypeFilters(tmp, 1);

    // Later decide to accept all types again:
    resetFilters(engine);

    // With no filters set, the engine applies no type-based restrictions.
    engine.processDocument("events.jsonld");
    return 0;
}
```

---

## Notes

- **Ownership & Lifetime**  
  The caller retains ownership of the `typeFilters` array. It must remain valid (not modified or deallocated) for as long as the engine may reference it, or until `setTypeFilters` is called again.
- **Thread Safety**  
  This method is **not** thread-safe. Concurrent calls to `setTypeFilters` and document processing routines must be externally synchronized.
- **Performance**  
  Setting or clearing filters is an _O(1)_ operation (just stores the pointer and size). The cost of applying filters occurs later during document processing.
- **Count = 0**  
  If `count` is zero, the engine will ignore `typeFilters` (even if a non-null pointer is passed) and effectively clear any existing type-based filters. This is a convenient way to revert to an “accept-all” mode.
- **Subtypes Handling**  
  The `includeSubtypes` flag allows broader matching by including resources whose type is a subclass of the specified `typeUri` (as determined by the engine’s type hierarchy lookup).  

---

*Document last updated: July 2023*

# setPropertyMappings

# `JsonLdFilterEngine::setPropertyMappings`

---

## Overview

The `setPropertyMappings` method configures the `JsonLdFilterEngine` with an array of property‐to‐internal‐identifier mappings. It stores a pointer to a user‑provided array of `PropertyMapping` entries along with its size. These mappings are then used by the filter engine when processing JSON‑LD documents to resolve custom properties or compact IRIs into internal property identifiers.

---

## Syntax

```cpp
void JsonLdFilterEngine::setPropertyMappings(
    const JsonLdFilterEngine::PropertyMapping *propertyMappings,
    std::size_t count
);
```

---

## Parameters

| Name               | Type                                                            | Description                                                                                                                                                                                                                     |
| ------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `propertyMappings` | `const JsonLdFilterEngine::PropertyMapping *`                   | Pointer to the first element in an array of `PropertyMapping` structs. Each entry describes how a JSON‑LD term (e.g. an IRI or alias) maps to an internal property identifier.                                                     |
| `count`            | `std::size_t`                                                   | The number of elements in the `propertyMappings` array. If `propertyMappings` is `nullptr`, `count` **must** be `0`. A `count` of zero effectively clears any previously set mappings.                                             |

---

## Return Value

```cpp
void
```

This function does **not** return a value.

---

## Exceptions / Error Handling

- **No exceptions thrown.**  
  `setPropertyMappings` performs a simple pointer and size assignment; it does **not** validate the contents of the array.
- **Undefined Behavior** if:
  - `propertyMappings` is non-null but does not point to a valid array of at least `count` elements.
  - `count` does not accurately reflect the length of the provided array.
  - The lifetime of the array pointed to by `propertyMappings` ends before or during any subsequent use by the engine.

---

## Usage Examples

### Example 1: Static Array of Mappings

```cpp
#include "JsonLdFilterEngine.h"

// Define a static array of property mappings.
static const JsonLdFilterEngine::PropertyMapping myMappings[] = {
    { "http://schema.org/name",    1 },
    { "http://schema.org/age",     2 },
    { "http://schema.org/address", 3 }
};

int main()
{
    JsonLdFilterEngine engine;
    // Register the mappings. Count is computed at compile time.
    engine.setPropertyMappings(myMappings, sizeof(myMappings) / sizeof(myMappings[0]));

    // ... proceed to parse and filter JSON-LD documents ...
    return 0;
}
```

### Example 2: Dynamic Vector of Mappings

```cpp
#include <vector>
#include "JsonLdFilterEngine.h"

int main()
{
    std::vector<JsonLdFilterEngine::PropertyMapping> dynamicMappings;
    dynamicMappings.push_back({ "ex:customField", 100 });
    dynamicMappings.push_back({ "ex:anotherField", 101 });

    JsonLdFilterEngine engine;
    // Use .data() and .size() to pass the vector’s buffer to the engine
    engine.setPropertyMappings(dynamicMappings.data(), dynamicMappings.size());

    // ... use engine ...

    // To clear mappings later (e.g. reconfigure or shutdown):
    engine.setPropertyMappings(nullptr, 0);

    return 0;
}
```

---

## Notes

- **Shallow Assignment**:  
  The method does _not_ deep‐copy the mappings. It simply stores the pointer and size internally. Ensure the array remains alive and unchanged for as long as the engine may use it.
  
- **Thread Safety**:  
  Calling `setPropertyMappings` is not inherently thread‐safe. If your application uses the engine concurrently across threads, synchronize calls to this method or set mappings before spawning worker threads.

- **Clearing Mappings**:  
  Passing `nullptr` with `count = 0` clears any previously registered mappings.

- **No Validation**:  
  The engine does not check for duplicate IRIs, out‐of‐range identifiers, or other logical consistency issues in the mapping array. All validation must be performed by the caller prior to registration.

---

_End of documentation for `JsonLdFilterEngine::setPropertyMappings`._

# setTypeMappings

# `setTypeMappings`

## Overview
`setTypeMappings` is a convenience overload that allows configuring the `JsonLdFilterEngine`’s type-mapping table by passing a fixed-size array of `TypeMapping` entries. Instead of manually passing both a pointer and a count, this overload deduces the array size (compile-time `N`) and forwards both the pointer and its count to the primary `setTypeMappings` method. It simplifies configuration when you already have a static or stack-allocated array.

## Parameters

| Name           | Type                                       | Description |
|----------------|--------------------------------------------|-------------|
| `typeMappings` | `const TypeMapping (&)[N]`                 | Reference to a fixed-size array of `TypeMapping` entries that define how JSON‑LD `@type` values should be handled or routed. The size `N` is deduced at compile time, so you do not need to provide the length explicitly.

## Returns
`void` — This helper overload does not return a value. It forwards the array and its size to `JsonLdFilterEngine::setTypeMappings(const TypeMapping*, std::size_t)`.

## Exceptions / Errors
- **Throws:** None.
- **Error Conditions:**
  - If `typeMappings` refers to an array whose lifetime ends before the `JsonLdFilterEngine` finishes using the mappings, undefined behavior may follow. Ensure the array lives as long as the engine requires it.
  - Because the engine only stores a pointer to the array, it expects the array to remain valid; do not pass temporary arrays that go out of scope immediately.

## Examples

### Example 1: Static Array of Mappings

```cpp
#include "JsonLdFilterEngine.hpp"

// Static array of mappings
static const JsonLdFilterEngine::TypeMapping staticMappings[] = {
    { "http://schema.org/Person", JsonLdFilterEngine::Handler::PERSON_HANDLER },
    { "http://schema.org/Article", JsonLdFilterEngine::Handler::ARTICLE_HANDLER }
};

int main()
{
    JsonLdFilterEngine engine;
    // Infer array size automatically.
    engine.setTypeMappings(staticMappings);

    // Engine now uses the provided mappings.
    return 0;
}
```

### Example 2: Stack-Allocated Array

```cpp
#include "JsonLdFilterEngine.hpp"

int main()
{
    JsonLdFilterEngine::TypeMapping runtimeMappings[] = {
        { "http://schema.org/Event", JsonLdFilterEngine::Handler::EVENT_HANDLER },
        { "http://example.com/Custom", JsonLdFilterEngine::Handler::CUSTOM_HANDLER }
    };

    JsonLdFilterEngine engine;
    engine.setTypeMappings(runtimeMappings);

    // Ensure runtimeMappings remains in scope while engine uses them.
    return 0;
}
```

## Notes
1. **Array Lifetime**  
   The engine stores only a pointer to the array and does not take ownership. Keep the array alive for the duration of the engine’s usage of the mappings.

2. **Size Deduction**  
   The array size `N` is deduced automatically, so there is no risk of mismatching the pointer and length. This overload reduces boilerplate compared to passing `data()` and `size()`.

3. **Reconfiguration**  
   You can call this overload multiple times with different arrays to update or clear mappings.

4. **Thread Safety**  
   This method is not thread-safe. External synchronization is required if configuring mappings concurrently.

# setTypeFilters

```markdown
# `JsonLdFilterEngine::setTypeFilters` (array‐wrapper overload)

```cpp
template <std::size_t N>
inline void JsonLdFilterEngine::setTypeFilters(
    const TypeFilter (&typeFilters)[N]
);
```

---

## Overview

This is a convenience overload of `JsonLdFilterEngine::setTypeFilters` that automatically deduces the number of entries in a C‐style array of `TypeFilter`. It forwards the array pointer and its length (`N`) to the underlying method:

```cpp
void JsonLdFilterEngine::setTypeFilters(
    const JsonLdFilterEngine::TypeFilter* typeFilters,
    std::size_t                           count
);
```

Use this overload to avoid manually passing the array size.

---

## Template Parameters

| Name | Description                                                                       |
|:----:|:----------------------------------------------------------------------------------|
| `N`  | The number of elements in the `typeFilters` array (deduced at compile time).      |

---

## Parameters

| Name          | Type                                     | Description                                                                                         |
|:--------------|:-----------------------------------------|:----------------------------------------------------------------------------------------------------|
| `typeFilters` | `const JsonLdFilterEngine::TypeFilter (&)[N]` | A reference to a C‐style array of `TypeFilter` entries. The array size `N` is deduced automatically. |

Each `TypeFilter` entry consists of:
```cpp
struct JsonLdFilterEngine::TypeFilter {
    std::string typeUri;       // The RDF type URI to filter against.
    bool        includeSubtypes; // If true, also match instances of subtypes of `typeUri`.
};
```

---

## Returns

`void`

---

## Exceptions / Error Conditions

This overload itself does not throw, but it forwards to the underlying method, which has the following caveats:

- **Undefined Behavior** if:
  - The memory referenced by `typeFilters` becomes invalid while the engine still holds the pointer.
  - The deduced count `N` does not match the actual number of valid entries.
- Passing an empty array (i.e. `N == 0`) is valid and clears any previously set filters.
- This call is **not** thread-safe; concurrent calls or concurrent document processing must be externally synchronized.

---

## Examples

### Example 1: Configure a Fixed Array of Type Filters

```cpp
#include "jsonld_filter_engine.hpp"

int main() {
    JsonLdFilterEngine engine;

    // Define a C-array of TypeFilter entries.
    JsonLdFilterEngine::TypeFilter filters[] = {
        { "http://schema.org/Person", true  },
        { "http://example.com/CustomType", false }
    };

    // Automatically deduce N == 2 and set the filters.
    engine.setTypeFilters(filters);

    // ... Proceed to process JSON-LD documents ...
    engine.processDocument("input.jsonld");
    return 0;
}
```

### Example 2: Clear All Type Filters with an Empty Array

```cpp
#include "jsonld_filter_engine.hpp"

void clearAllFilters(JsonLdFilterEngine& engine) {
    // An empty C-array (N == 0) clears any existing filters.
    JsonLdFilterEngine::TypeFilter noFilters[] = {};
    engine.setTypeFilters(noFilters);
}

int main() {
    JsonLdFilterEngine engine;
    // Initially configure some filters...
    JsonLdFilterEngine::TypeFilter tmp[] = { { "http://schema.org/Event", true } };
    engine.setTypeFilters(tmp);

    // Now clear them:
    clearAllFilters(engine);

    // With no active filters, all types are accepted.
    engine.processDocument("events.jsonld");
    return 0;
}
```

---

## Notes

- **Convenience Wrapper**  
  This function simply deduces the array length `N` at compile time and calls the pointer+count overload.
- **Ownership & Lifetime**  
  The caller retains ownership of the `typeFilters` array. It **must** remain valid (not modified or freed) until you set new filters or destroy the engine.
- **Thread Safety**  
  Not thread-safe. Synchronize calls to `setTypeFilters` and any document‐processing methods externally.
- **Performance**  
  The overload itself is _O(1)_. The work of filtering is deferred to the document‐processing stage.
- **Clearing Filters**  
  Passing an empty array (`N == 0`) is the idiomatic way to revert the engine to “no type‐based restrictions.”

---
*Document last updated: July 2023*  
```

# setPropertyMappings

# `JsonLdFilterEngine::setPropertyMappings` (Array Overload)

```cpp
template <std::size_t N>
inline void JsonLdFilterEngine::setPropertyMappings(
    const PropertyMapping (&propertyMappings)[N]
);
```

---

## Overview

This is a convenient, compile‑time overload of `setPropertyMappings` that accepts a C‑style array of `PropertyMapping` structs.  The compiler automatically deduces the array length `N` and forwards both the pointer to the first element and the count (`N`) to the primary pointer‑based overload:

```cpp
void JsonLdFilterEngine::setPropertyMappings(
    const PropertyMapping* propertyMappings,
    std::size_t count
);
```

Use this overload whenever you have a statically sized array of mappings and want to avoid manually computing its length.

---

## Parameters

| Name               | Type                                        | Description                                                                                                                                           |
| ------------------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `propertyMappings` | `const PropertyMapping (&)[N]`              | Reference to a compile‑time array of `PropertyMapping` structs.                                                                                       |

> **Template Parameter**  
> `N` &mdash; The number of elements in the `propertyMappings` array (deduced by the compiler).

---

## Return Value

```cpp
void
```

This function does **not** return a value.

---

## Exceptions / Error Handling

- **No exceptions are thrown.**  
- **Undefined Behavior** if:
  - The array reference `propertyMappings` does not actually refer to `N` valid elements.
  - The lifetime of the passed‑in array ends before or during subsequent use by the engine.

> **Note:** All validation (duplicate IRIs, invalid identifiers, etc.) is the caller’s responsibility.

---

## Usage Examples

### Example 1: Registering a Static Array of Mappings

```cpp
#include "JsonLdFilterEngine.h"

// Define a static array of property mappings.
// The compiler will deduce N = 3.
static const JsonLdFilterEngine::PropertyMapping myMappings[] = {
    { "http://schema.org/name",    1 },
    { "http://schema.org/age",     2 },
    { "http://schema.org/address", 3 }
};

int main()
{
    JsonLdFilterEngine engine;

    // No need to compute the size manually: use the array overload.
    engine.setPropertyMappings(myMappings);

    // ... parse and filter JSON-LD documents ...

    return 0;
}
```

### Example 2: Clearing Previously Set Mappings

Because this overload only accepts a valid C‑style array reference, you cannot pass `nullptr`. To clear mappings, call the pointer overload directly:

```cpp
#include "JsonLdFilterEngine.h"

int main()
{
    JsonLdFilterEngine engine;

    // ... at some point, mappings were set ...

    // Clear all mappings:
    engine.setPropertyMappings(nullptr, 0);

    return 0;
}
```

### Example 3: Combining Both Overloads

If you have both compile‑time and run‑time sources of mappings, you can mix the array overload and the pointer overload in the same application:

```cpp
#include <vector>
#include "JsonLdFilterEngine.h"

static const JsonLdFilterEngine::PropertyMapping compileTimeMap[] = {
    { "ex:alpha", 10 },
    { "ex:beta",  11 }
};

int main()
{
    JsonLdFilterEngine engine;

    // 1) Fast, compile-time array version:
    engine.setPropertyMappings(compileTimeMap);

    // 2) Dynamic, vector‑based version:
    std::vector<JsonLdFilterEngine::PropertyMapping> runtimeMap;
    runtimeMap.push_back({ "ex:gamma", 12 });
    runtimeMap.push_back({ "ex:delta", 13 });
    engine.setPropertyMappings(runtimeMap.data(), runtimeMap.size());

    return 0;
}
```

---

## Notes

- **Shallow Forwarding**  
  This overload does _not_ copy or own the array’s contents. It simply forwards the pointer and size to the underlying engine. Ensure the array remains valid for as long as the engine might use it.

- **Compile‑Time Deduction**  
  By using this template overload, you eliminate manual errors in computing `sizeof(array)/sizeof(array[0])`.

- **Thread Safety**  
  Calls to `setPropertyMappings` (both overloads) are _not_ inherently thread‑safe. Synchronize or configure mappings before spawning concurrent parser/filter threads.

- **Clearing Mappings**  
  To remove all mappings, use the pointer overload with `nullptr` and `count = 0`.

- **No Content Validation**  
  The engine does not validate IRIs, detect duplicates, or verify identifier ranges; such checks must be done by the caller prior to registration.