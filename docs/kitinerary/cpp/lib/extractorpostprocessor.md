# ExtractorPostprocessor

# `ExtractorPostprocessor` Constructor

```cpp
ExtractorPostprocessor::ExtractorPostprocessor()
    : d(new ExtractorPostprocessorPrivate)
{
}
```

---

## Overview

The default constructor for the **`ExtractorPostprocessor`** class. It allocates and initializes the private implementation object (`ExtractorPostprocessorPrivate`) via the PIMPL (Private Implementation) idiom. This design hides internal details, reduces compilation dependencies, and helps maintain ABI stability when the implementation changes.

---

## Parameters

This constructor does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | Default constructor; no arguments required. |

---

## Return Value

Constructors do not have a return type. Upon completion, an instance of `ExtractorPostprocessor` is fully constructed and ready for use.

---

## Exceptions

- **`std::bad_alloc`**  
  Thrown if the allocation of the `ExtractorPostprocessorPrivate` object fails.

---

## Examples

### Example 1: Stack Allocation

```cpp
#include "ExtractorPostprocessor.h"

int main() {
    // Create a postprocessor instance on the stack
    ExtractorPostprocessor postprocessor;

    // The object is now initialized and ready for post-processing tasks
    // e.g. postprocessor.process(extractedData);

    return 0;
}
```

---

### Example 2: Heap Allocation with Smart Pointer

```cpp
#include <memory>
#include "ExtractorPostprocessor.h"

int main() {
    // Create a postprocessor instance on the heap using a smart pointer
    auto postprocessorPtr = std::make_unique<ExtractorPostprocessor>();

    // Use the postprocessor via the pointer
    // e.g. postprocessorPtr->process(extractedData);

    // postprocessorPtr goes out of scope and automatically frees memory
    return 0;
}
```

---

### Example 3: Integrating into a Pipeline

```cpp
#include "ExtractorPostprocessor.h"
#include "DataExtractor.h"

void runExtractionPipeline(const std::string &input) {
    // 1. Extract raw data
    DataExtractor extractor;
    auto rawChunks = extractor.extract(input);

    // 2. Post-process extracted chunks
    ExtractorPostprocessor postprocessor;
    auto finalResult = postprocessor.postprocess(rawChunks);

    // 3. Consume or store finalResult...
}
```

---

## Notes

- **PIMPL Idiom**  
  The private member `d` points to an `ExtractorPostprocessorPrivate` instance, encapsulating all implementation details. This approach minimizes header dependencies and preserves binary compatibility across library versions.

- **Memory Management**  
  Because the constructor uses `new`, you must ensure that a corresponding destructor (not shown here) deletes `d` to avoid memory leaks:
  ```cpp
  ExtractorPostprocessor::~ExtractorPostprocessor() {
      delete d;
  }
  ```

- **Thread Safety**  
  Construction is thread-safe in the sense that `new` uses the standard allocator, but the class itself does **not** guarantee thread-safe post-processing. Synchronize access externally if sharing an instance across threads.

- **Performance Considerations**  
  Dynamic allocation of the private implementation has a small overhead. In performance‑critical scenarios, consider:
  - Custom allocators or memory pools.
  - Providing an alternative stack‑based constructor (if feasible).

- **Future Extensions**  
  Overloaded constructors (e.g., accepting configuration flags, allocator objects, or callback hooks) can be added without breaking ABI thanks to the PIMPL setup. This makes the design flexible for future feature additions.

# ExtractorPostprocessor

# `ExtractorPostprocessor::ExtractorPostprocessor(ExtractorPostprocessor&&) noexcept = default;`

## Overview
The move constructor for the `ExtractorPostprocessor` class.  
This constructor efficiently transfers (moves) all internal resources and state from an existing `ExtractorPostprocessor` instance into a new one. By defaulting the move constructor and marking it `noexcept`, the class gains a compiler-generated implementation that performs a member-wise move, enabling optimal performance when containers or algorithms relocate `ExtractorPostprocessor` objects.

---

## Signature
```cpp
ExtractorPostprocessor(ExtractorPostprocessor&& other) noexcept = default;
```

---

## Parameters

| Name    | Type                             | Description                                                     |
|---------|----------------------------------|-----------------------------------------------------------------|
| `other` | `ExtractorPostprocessor&&`       | An rvalue reference to the source instance to be moved from.    |

---

## Returns
This is a constructor; it does **not** return a value. It initializes the newly created object by taking ownership of the resources held by `other`.

---

## Exceptions / Error Safety
- **`noexcept`**: Guaranteed not to throw any exceptions.
- As a defaulted move constructor, it performs member-wise moves. If all members themselves are non‑throwing movable types, the entire operation is exception‑safe.

---

## Examples

### Example 1: Moving into a new variable
```cpp
#include "ExtractorPostprocessor.hpp"
#include <utility>  // for std::move

int main() {
    ExtractorPostprocessor original(/* constructor args */);
    // Perform some operations on original...
    
    // Move original into movedInstance; original is now in a valid but unspecified state.
    ExtractorPostprocessor movedInstance(std::move(original));
    // Use movedInstance for further processing...
    
    return 0;
}
```

### Example 2: Returning from a factory function
```cpp
#include "ExtractorPostprocessor.hpp"

ExtractorPostprocessor makePostprocessor() {
    ExtractorPostprocessor temp(/* constructor args */);
    // Configure temp...
    return temp;  // RVO or move constructor is used here
}

int main() {
    // Either copy‐elision (RVO) or the noexcept move constructor will be used.
    ExtractorPostprocessor post = makePostprocessor();
    // post is fully constructed and ready to use.
    
    return 0;
}
```

---

## Notes
- **Defaulted Implementation**: The compiler generates a member-wise move. No custom code is executed.
- **Triviality**: If all members of `ExtractorPostprocessor` are themselves trivially movable, this move constructor may be treated as a trivial move, enabling further optimizations.
- **State of Moved‑From Object**: After moving, `other` remains valid but is left in an unspecified (but destructible) state.
- **`noexcept` Specifier**: Marking the move constructor `noexcept` allows standard containers (e.g., `std::vector`, `std::deque`) to use the move constructor during reallocation, improving performance and guaranteeing strong exception‐safety guarantees in move‑operations.

# process

# `ExtractorPostprocessor::process`

---

## Overview

The `process` function ingests a batch of heterogeneous JSON‑LD data items (wrapped in `QVariant`s), dispatches each element through the appropriate post‑processing pipeline based on its semantic type (e.g., `FlightReservation`, `Event`, `Ticket`, etc.), and merges or appends the processed results into the extractor’s internal dataset. Internally, it resets the “finalized” flag so that any previously finalized output will be recomputed once new data arrives.

---

## Signature

```cpp
void ExtractorPostprocessor::process(const QList<QVariant> &data);
```

---

## Parameters

| Parameter | Type                       | Description                                                                                      |
|:---------:|:---------------------------|:-------------------------------------------------------------------------------------------------|
| `data`    | `const QList<QVariant>&`   | A list of raw data items. Each `QVariant` must hold a registered JSON‑LD type (e.g., `FlightReservation`, `Event`, `Ticket`, etc.). |

---

## Return Value

`void`

This method does not return a value directly. Instead, it updates the internal state of the `ExtractorPostprocessor`. After calling `process()`, the internal buffer (`d->m_data`) contains the newly merged or appended results.  

---

## Exceptions / Error Handling

Although `process()` itself does not explicitly throw C++ exceptions, the following runtime issues can occur:

| Condition                                                                                            | Behavior                                                                                                                  |
|:-----------------------------------------------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------|
| Input `QVariant` does not hold the expected type when calling `elem.value<T>()`.                     | Qt may emit a warning or return a default‐constructed `T`.                                                                |
| A JSON‑LD subtype is not registered with the Qt meta‐type system.                                    | `QVariant::value<T>()` may fail or trigger an assertion in debug builds.                                                  |
| Internal `processXxx(...)` calls (e.g., `processFlightReservation`) encounter invalid data.           | Any exceptions or error codes thrown/returned by those functions will propagate according to their own documentation.     |

**Note:** It is the caller’s responsibility to ensure that each `QVariant` in `data` corresponds to one of the supported JSON‑LD types. Unsupported types will simply bypass all `if`/`else if` branches and be merged/appended unmodified.

---

## Detailed Behavior

1. **Reset Finalization Flag**  
   ```cpp
   d->m_resultFinalized = false;
   ```
   Ensures that any previous “finalized” state is invalidated, so that results will be recalculated on demand.

2. **Reserve Capacity**  
   ```cpp
   d->m_data.reserve(d->m_data.size() + data.size());
   ```
   Pre‑allocates space in the internal container to avoid repeated reallocations when merging/appending.

3. **Type Dispatch & Post‑Processing**  
   For each `elem` in the input list, the method tests for known JSON‑LD types via `JsonLd::isA<T>(elem)`. When a match is found, it replaces `elem` with the output of the corresponding `d->processXxx(…)` call:
   - **Reservation Types**: `FlightReservation`, `TrainReservation`, `LodgingReservation`, `FoodEstablishmentReservation`, `TouristAttractionVisit`, `BusReservation`, `BoatReservation`, `EventReservation`, `RentalCarReservation`, `TaxiReservation`
   - **Reservation‑For Types**: `LodgingBusiness`, `FoodEstablishment`, `Event`, `LocalBusiness`
   - **Other Types**: `ProgramMembership`, `Ticket`

4. **Merging or Appending**  
   After post‑processing (or if no known type matches), the (possibly transformed) `elem` is merged into the accumulator via:
   ```cpp
   d->mergeOrAppend(elem);
   ```

---

## Usage Examples

### Example 1: Processing a Flight Reservation

```cpp
#include <QList>
#include <QVariant>
#include "ExtractorPostprocessor.h"
#include "FlightReservation.h"

int main()
{
    ExtractorPostprocessor extractor;

    // Prepare a FlightReservation JSON‑LD object
    FlightReservation flightResv;
    flightResv.reservationNumber = "ABC123";
    flightResv.underName = Person{ "John Doe" };
    // ... populate other fields ...

    // Wrap it in a QVariant and process
    QList<QVariant> inputData;
    inputData << QVariant::fromValue(flightResv);

    extractor.process(inputData);

    // At this point, extractor.d->m_data contains the merged FlightReservation.
    // You can now call extractor.finalize() or extractor.results() (per your API)
    // to retrieve the final dataset.
    return 0;
}
```

### Example 2: Mixed Reservations, Events & Memberships

```cpp
#include <QList>
#include <QVariant>
#include "ExtractorPostprocessor.h"
#include "EventReservation.h"
#include "ProgramMembership.h"
#include "Ticket.h"
#include "LodgingBusiness.h"

void demoMixedProcessing()
{
    ExtractorPostprocessor extractor;
    QList<QVariant> batch;

    // 1) Event reservation
    EventReservation evResv;
    evResv.reservationNumber = "EV-2023";
    // ... fill event reservation data ...
    batch << QVariant::fromValue(evResv);

    // 2) Direct lodging business reference (reservationFor)
    LodgingBusiness hotel;
    hotel.name = "Grand Plaza";
    batch << QVariant::fromValue(hotel);

    // 3) Customer’s loyalty membership
    ProgramMembership membership;
    membership.programName = "FlyHigh Club";
    membership.membershipNumber = "FH-999";
    batch << QVariant::fromValue(membership);

    // 4) Ticket (non‑reservation)
    Ticket boardingPass;
    boardingPass.ticketNumber = "BP-456";
    batch << QVariant::fromValue(boardingPass);

    extractor.process(batch);

    // extractor.d->m_data now holds the processed and merged variants of all 4 items.
}
```

---

## Notes & Considerations

- **Meta‑type Registration**  
  All JSON‑LD classes (e.g., `FlightReservation`, `Event`, `ProgramMembership`, etc.) **must** be registered with Qt’s meta‑type system (`Q_DECLARE_METATYPE` and `qRegisterMetaTypeStreamOperators`) so that `QVariant` can carry and reconstruct them.

- **Order of Dispatch**  
  The `if`/`else if` sequence enforces a priority: a `FoodEstablishmentReservation` will never be processed as a plain `FoodEstablishment`, even though both types share similar semantics.

- **Performance**  
  - Reserving space in `d->m_data` up front prevents repeated reallocations when merging/appending.  
  - The type checks use `JsonLd::isA<T>`, which internally may inspect a type discriminator. If you have very large batches or performance‑sensitive contexts, consider pruning unsupported types earlier.

- **Idempotency**  
  Calling `process()` multiple times with overlapping data may result in merging duplicates—depending on `mergeOrAppend` semantics. Ensure that inputs are deduplicated upstream if that is a concern.

- **Thread Safety**  
  This method is **not** thread‑safe if multiple threads invoke `process()` on the same `ExtractorPostprocessor` instance simultaneously. Serializing calls or using external synchronization is recommended in multi‑threaded scenarios.

---

_End of Documentation_

# mergeBaseReservation

```markdown
# `mergeBaseReservation`

## Overview
`mergeBaseReservation` is a helper utility that performs a deep merge of two reservation records represented as `QVariant` instances. It iterates through the meta-properties of `Reservation`, reading values from both the destination (`lhs`) and source (`rhs`) variants, and selectively updates the destination with non-null values from the source. When both sides provide a value for the same property, it merges them using `MergeUtil::merge`. The function deliberately ignores read-only, non-stored properties and the `reservationFor` relationship to avoid unintended overwrites. Thanks to its `[[nodiscard]]` annotation, callers are prompted to use the returned merged result.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `lhs` | `QVariant` | The mutable destination reservation that will be updated in-place. This argument is passed by value so a local copy is modified before being returned. |
| `rhs` | `const QVariant&` | The source reservation whose non-null properties will be merged into `lhs`. Properties with null values in `rhs` are ignored. |

## Returns
`QVariant` – The merged reservation object. It contains all properties from `lhs`, overwritten or merged with corresponding non-null properties from `rhs`. If a property exists only in `rhs`, it is adopted; if both sides have a value, `MergeUtil::merge` determines the merged result.

## Exceptions / Errors
- The function does not throw explicitly. However, underlying Qt meta-object calls (`JsonLdDocument::readProperty`, `JsonLdDocument::writeProperty`) might emit warnings or error states if the provided variants are malformed or do not represent a valid `Reservation`.
- If `MergeUtil::merge` throws or handles incompatible types internally, the exception behavior will propagate from that utility.

## Examples

### Example 1: Filling Missing Reservation Details
```cpp
QVariant incompleteReservation = JsonLdDocument::toVariant(reservationA);
QVariant supplementalData = JsonLdDocument::toVariant(reservationB);

QVariant enrichedReservation = mergeBaseReservation(incompleteReservation, supplementalData);
// enrichedReservation now contains all original reservationA data,
// with non-null fields from reservationB added or merged.
```

### Example 2: Consolidating Multiple Data Sources
```cpp
QVariant primaryReservation = JsonLdDocument::toVariant(primarySource);
QVariant secondaryReservation = JsonLdDocument::toVariant(secondarySource);

// Merge secondary into primary, keeping primary precedence for overlapping data where sensible.
primaryReservation = mergeBaseReservation(primaryReservation, secondaryReservation);
```

## Notes
- The function relies on Qt’s meta-object system (`Reservation::staticMetaObject`) to enumerate properties. It skips properties that are not writable or not marked as stored to prevent modifying derived or computed data.
- The `reservationFor` property is intentionally excluded to avoid overwriting the core relationship representing the reserved item or service.
- If the destination already has a value for a specific property, the function delegates to `MergeUtil::merge` to resolve conflicts. Otherwise, it simply copies the source value.
- Because the function returns the merged `QVariant`, callers should assign the result back to their working copy even though `lhs` is modified in place internally.
- The use of `JsonLdDocument::readProperty` and `writeProperty` implies the variants represent JSON-LD documents compliant with the `Reservation` schema.

# result

# `ExtractorPostprocessor::result`

## Overview
`result` finalizes and returns the processed extraction data managed by `ExtractorPostprocessor`. It runs a series of post-processing steps—merging reservation data, eliminating redundant “triangular” location changes, and combining overlapping incidences—before caching the finalized results. After the first call, it reuses the finalized data on subsequent invocations. Finally, the list is stably sorted using `SortUtil::isBefore` to ensure consistent ordering for downstream consumers.

## Parameters
_None._

This method takes no parameters and relies entirely on the internal state (`d->m_data`, `d->m_resultFinalized`, etc.) of the `ExtractorPostprocessor` instance.

## Returns
`QList<QVariant>` – The post-processed list of extraction entries (typically representing reservations or location changes). The returned list is sorted deterministically and reflects the merged, deduplicated, and optimized final output.

## Exceptions / Errors
- The method itself does not throw explicitly.
- However, any underlying operations (e.g., `JsonLdDocument::readProperty`, `JsonLdDocument::writeProperty`, `MergeUtil` helpers, or `mergeBaseReservation`) may emit warnings or errors if the managed `QVariant` objects are malformed, or if merge semantics encounter incompatible types.
- Caller code should ensure that the `QVariant` instances in `d->m_data` represent well-formed JSON-LD documents to avoid undefined behavior from property access/manipulation utilities.

## Examples

### Example 1: Accessing finalized extraction data
```cpp
ExtractorPostprocessor postprocessor;
// ... populate postprocessor with data ...
QList<QVariant> finalResults = postprocessor.result();
// Subsequent calls return the cached, sorted finalResults without repeating expensive merges.
```

### Example 2: Using results in a reservation workflow
```cpp
ExtractorPostprocessor postprocessor;
// populate with raw reservation fragments...
auto optimizedData = postprocessor.result();
// Feed optimizedData into downstream components (e.g., UI rendering, persistence)
for (const QVariant &entry : optimizedData) {
    // Handle each reservation or location change entry
}
```

## Notes
- **Result Finalization**: The post-processing steps only run once. `d->m_resultFinalized` guards the merge logic so all subsequent calls immediately return the cached result after sorting.
- **Reservation Merging**: If a non-`Reservation` entry matches the `reservationFor` target of an existing reservation, it merges the entry into that reservation using `MergeUtil::merge`, keeping the data scoped under the reservation object.
- **Triangular Pattern Removal**: To avoid redundant coarse-grained location changes, the method identifies “triangular” patterns where one entry spans from point A to C while others describe A→B and B→C. When all three exist, it merges the overlapping data into the finer-grained entries and removes the redundant one.
- **Incidence Merging**: Entries associated with the same incidence are merged pairwise using `MergeUtil::mergeIncidence`, consolidating shared information to prevent duplication.
- **Sorting**: Before returning, the resulting list is sorted using `SortUtil::isBefore` to provide deterministic ordering for consumers, even if the internal data changed.
- **Thread Safety**: The method is const, but it mutates internal data via the private d-pointer (`d->m_data` and `d->m_resultFinalized`). Callers must ensure thread-safe access if used concurrently.

# setContextDate

# `ExtractorPostprocessor::setContextDate`

```cpp
void ExtractorPostprocessor::setContextDate(const QDateTime& dt)
```

---

## Overview

The `setContextDate` method assigns a new context date/time to the post‑processing object. This date/time is used internally by `ExtractorPostprocessor` to tailor extraction or post‑processing logic based on a specific point in time (for example, filtering out items older or newer than the given date).

---

## Parameters

| Name | Type                   | Description |
| ---- | ---------------------- | ----------- |
| `dt` | `const QDateTime &`    | The date/time value to be set as the new context. This can represent any valid Qt `QDateTime`, including local, UTC, or a custom time zone. |

---

## Returns

| Type   | Description        |
| ------ | ------------------ |
| `void` | This function does not return a value. |

---

## Exceptions / Errors

This setter does not throw exceptions and does not perform validity checks on the provided `QDateTime`. Any invalid or null `QDateTime` passed in will simply overwrite the previous context date. It is the caller’s responsibility to ensure the date/time is valid if that is a requirement for subsequent processing.

---

## Examples

### Example 1: Set the context date to the current date/time

```cpp
#include <QDateTime>
// … other includes …

ExtractorPostprocessor postprocessor;
QDateTime now = QDateTime::currentDateTime();
postprocessor.setContextDate(now);

// Now the postprocessor will use "now" as its reference point.
```

### Example 2: Use a fixed UTC timestamp

```cpp
#include <QDateTime>
// … other includes …

ExtractorPostprocessor postprocessor;
QDateTime utcTimestamp = QDateTime::fromString("2023-09-15T12:30:00Z", Qt::ISODate);
utcTimestamp.setTimeSpec(Qt::UTC);

postprocessor.setContextDate(utcTimestamp);

// All subsequent operations will treat 2023‑09‑15 12:30 UTC as the context date.
```

---

## Notes

- **PIMPL Pattern**: Internally, this method simply forwards the provided `QDateTime` into the private data member `d->m_contextDate`. No additional logic is performed here.
- **Thread Safety**: This setter is _not_ inherently thread‑safe. If multiple threads may call `setContextDate` (or read `m_contextDate`) concurrently, you must provide proper synchronization.
- **Validation**: Because there is no built‑in validation, callers should verify `dt.isValid()` if an invalid `QDateTime` would break downstream logic.
- **Use Cases**:
  - Filtering extracted records to include only those before/after the context date.
  - Scheduling post‑processing actions relative to a specific reference time.
  - Simulating extraction runs for historical or future dates by overriding the default “now.”

---

*End of documentation for `ExtractorPostprocessor::setContextDate`.*

# setValidationEnabled

# `ExtractorPostprocessor::setValidationEnabled`

Enable or disable runtime validation checks in the postprocessing pipeline.

---

## Overview

The `setValidationEnabled` method allows clients to toggle additional validation logic within an `ExtractorPostprocessor`. When validation is enabled, the postprocessor can perform extra integrity checks on extracted data (e.g., schema conformity, value ranges, consistency rules). Disabling validation can improve throughput when you are confident that inputs are well-formed and do not require these extra safety checks.

> **Note:** In the current implementation this method is a no-op (the parameter is marked `[[maybe_unused]]`). Future versions will use this flag to gate runtime validation logic.

---

## Syntax

```cpp
void ExtractorPostprocessor::setValidationEnabled(bool validate);
```

---

## Parameters

| Name     | Type  | Description                                                                 |
|:---------|:------|:----------------------------------------------------------------------------|
| `validate` | `bool` | Pass `true` to enable additional validation checks; pass `false` to disable them. |

---

## Return Value

```cpp
void
```
This function does not return a value.

---

## Exceptions

This function does not throw any exceptions.

---

## Examples

### Example 1: Enabling Validation

```cpp
#include "ExtractorPostprocessor.h"

int main() {
    // Create the postprocessor instance
    ExtractorPostprocessor postproc;

    // Enable runtime validation checks
    postproc.setValidationEnabled(true);

    // Now run the postprocessing step (validation will be applied)
    postproc.processExtractedData(...);
    
    return 0;
}
```

### Example 2: Disabling Validation for Throughput

```cpp
#include "ExtractorPostprocessor.h"

void batchProcess(const std::vector<DataChunk>& chunks) {
    ExtractorPostprocessor postproc;
    
    // Disable validation to maximize performance on trusted input
    postproc.setValidationEnabled(false);

    for (const auto& chunk : chunks) {
        postproc.processExtractedData(chunk);
    }
}

// ...
```

---

## Notes

- **Current Implementation**  
  The parameter `validate` is annotated with `[[maybe_unused]]` and the method body is empty. No internal state is modified in this version—calls to `setValidationEnabled` are effectively no-ops.

- **Future Usage**  
  In upcoming releases, this flag will control whether postprocessing invokes additional checks (e.g., verifying data completeness, schema compliance, or range constraints). Clients can call this API prior to running `processExtractedData(...)` to adjust the level of scrutiny applied.

- **Thread Safety**  
  If the class becomes thread‑safe in the future, ensure that `setValidationEnabled()` is called before any concurrent `processExtractedData` invocations to avoid race conditions when toggling the validation flag.

- **Performance Implications**  
  Enabling validation may introduce overhead proportional to the complexity of the checks. Disable when performance is critical and input trustworthiness is guaranteed.

---

*End of documentation*

# mergeOrAppend

```markdown
# `mergeOrAppend`

## Overview
`mergeOrAppend` is a utility helper in `ExtractorPostprocessorPrivate` that maintains a collection (`m_data`) of `QVariant` elements without duplicates. When a new `elem` is processed, the method checks if an equivalent element already exists in the collection using `MergeUtil::isSame`. If a match is found, the existing element is updated by merging it with the new one via `MergeUtil::merge`. Otherwise, the new element is appended to `m_data`. This ensures that the collection remains normalized, with each logical entry consolidated rather than duplicated.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `elem` | `const QVariant &` | The new QVariant that should either be merged into an existing entry or appended as a distinct entry in `m_data`. The type must be compatible with the merge semantics provided by `MergeUtil`. |

## Returns
`void` — The method does not return a value; it mutates the internal `m_data` container of the `ExtractorPostprocessorPrivate` instance.

## Exceptions / Errors
- No explicit exception handling is performed within `mergeOrAppend`. Any exceptions that arise are dependent on the behavior of `QVariant`, the `MergeUtil::isSame`, and `MergeUtil::merge` functions. For example, exceptions could propagate if `MergeUtil::merge` internally throws due to unsupported QVariant types or invariants violation.

## Examples

### Example 1: Appending a new unique element
```cpp
QVariant newEntry = QVariant::fromValue(MyCustomStruct(...));
extractorPostprocessor->mergeOrAppend(newEntry);
// Since no matching element exists in m_data, newEntry is appended.
```
This scenario is common when processing data streams where each incoming payload is distinct and should be added to the current dataset.

### Example 2: Merging with an existing element
```cpp
QVariant existingEntry = QVariant::fromValue(MyCustomStruct{.id = 42, .value = 10});
QVariant updateEntry = QVariant::fromValue(MyCustomStruct{.id = 42, .value = 5});

extractorPostprocessor->mergeOrAppend(existingEntry);
extractorPostprocessor->mergeOrAppend(updateEntry);
// The second call merges updateEntry into existingEntry because they are considered equivalent.
// m_data now holds a single element where the values are combined via MergeUtil::merge.
```
Use this pattern when incremental updates for the same logical entity arrive and should be consolidated rather than duplicated.

## Notes
- `MergeUtil::isSame` determines equality semantics; for composite or user-defined types, ensure it correctly identifies items that should be merged.
- `MergeUtil::merge` should be designed to handle combination logic (e.g., summing counters, overriding fields, concatenating substructures) without invalidating existing data.
- Since `mergeOrAppend` relies on `std::find_if`, the operation is linear in the size of `m_data`. For large collections or frequent calls, consider whether the collection should be indexed differently to improve performance (e.g., maintaining a hash map keyed by identity).
- The method is `const`-safe with respect to the parameter, but it mutates the owning object’s state. Ensure proper synchronization if `ExtractorPostprocessorPrivate` is accessed concurrently.
```

# processFlightReservation

```markdown
# `processFlightReservation`

## Overview
`processFlightReservation` post-processes flight reservation data (`FlightReservation`) to ensure it is enriched, normalized, and consistent before further consumption. It expands and merges IATA BCBP (boarding pass) data when available, synchronizes reservation numbers with authoritative BCBP content, cleans up boarding group formatting, and delegates any flight-specific processing before handing the reservation to shared reservation post-processing logic.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `res` | `FlightReservation` | The input flight reservation object that needs to be validated and enriched with structured data (such as IATA BCBP information) and normalized flight/boarding details. |

## Returns
| Type | Description |
| --- | --- |
| `QVariant` | The processed flight reservation wrapped in a `QVariant`, representing the normalized reservation after BCBP integration, boarding group cleanup, and any nested flight processing. |

## Exceptions / Errors
This method relies on downstream components that might throw if underlying data is invalid:
- `JsonLdDocument::apply` may raise exceptions when JSON-LD transformation fails.
- `IataBcbpParser::parse` can throw if the BCBP string is malformed.
- Implicit conversions (e.g., `.value<FlightReservation>()`) assume valid types and may assert or throw in debug builds.

Callers should ensure they handle or propagate exceptions raised by those utilities.

## Examples

### Example 1: Standard reservation with BCBP ticket token
```cpp
FlightReservation reservation = fetchReservation();
reservation.reservedTicket().setValue(Ticket{
    .ticketTokenData = generateBcbpToken()
});

QVariant processed = extractor.processFlightReservation(reservation);
// `processed` now contains a reservation synchronized with BCBP and ready for downstream use.
```

### Example 2: Reservation without BCBP data
```cpp
FlightReservation reservation = createReservationWithoutBcbp();
reservation.setBoardingGroup("Group 1");

QVariant processed = extractor.processFlightReservation(reservation);
// Boarding group is normalized, and the reservation‘s nested flight data is post-processed.
```

## Notes
- The method prioritizes BCBP data when available: for a single parsed BCBP document, it entirely merges that document into the reservation and uses its reservation number. When multiple BCBP documents exist, it merges only the matching one.
- Boarding group text is normalized using `StringUtil::simplifiedNoPlaceholder`, removing extraneous whitespace or placeholder markers.
- The nested flight description (`reservationFor`) is processed using `FlightPostProcessor` to ensure consistent flight-level data before the reservation is handed to `processReservation` (a shared reservation post-processing routine).
- This function is `const`, implying it does not modify the state of `ExtractorPostprocessorPrivate` but returns a processed `QVariant` instead.

# processTrainReservation

# `processTrainReservation`

Post-processes a `TrainReservation` by first handling its associated `TrainTrip` (if present) and then applying generic reservation post-processing.

---

## Overview

The `processTrainReservation` method is a private helper in the `ExtractorPostprocessorPrivate` class that finalizes a `TrainReservation` object as part of the extractor’s post-processing pipeline. It performs two main steps:

1. **Train trip post-processing**  
   If the reservation’s `reservationFor` (the trip) is valid, it invokes `processTrainTrip` on that trip and updates the reservation accordingly.
2. **Generic reservation post-processing**  
   Delegates to `processReservation` to apply any common post-processing rules shared by all reservation types.

---

## Signature

```cpp
TrainReservation 
ExtractorPostprocessorPrivate::processTrainReservation(TrainReservation res) const;
```

---

## Parameters

| Name | Type                 | Description                                                                                       |
|:----:|:---------------------|:--------------------------------------------------------------------------------------------------|
| `res`| `TrainReservation`   | A copy of the train reservation to be post-processed. Passing by value allows in-place mutation. |

---

## Returns

**Type:** `TrainReservation`

A fully post-processed `TrainReservation` instance.  
- If the original reservation contained a valid `TrainTrip`, that trip will have been processed by `processTrainTrip`.  
- In all cases, the returned object has also undergone generic reservation post-processing via `processReservation`.

---

## Exceptions

This method itself does not throw custom exceptions, but it may propagate exceptions from:

- **`processTrainTrip(const TrainTrip&)`**  
- **`processReservation(const Reservation&)`**  
- Any underlying code used by `TrainReservation::reservationFor().value<TrainTrip>()`

Be prepared to handle standard C++ exceptions (e.g., `std::bad_variant_access`, `std::runtime_error`) or your domain-specific errors emitted by those routines.

---

## Examples

### Example 1: Reservation with a valid `TrainTrip`

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "TrainReservation.h"
#include "TrainTrip.h"

int main() {
    // 1. Create a raw TrainReservation with an embedded TrainTrip
    TrainTrip rawTrip;
    rawTrip.setOrigin("Boston");
    rawTrip.setDestination("New York");
    rawTrip.setDepartureTime("2023-08-01T09:00:00");

    TrainReservation rawReservation;
    rawReservation.setReservationFor(rawTrip);

    // 2. Post-process
    ExtractorPostprocessorPrivate processor;
    TrainReservation finalReservation =
        processor.processTrainReservation(rawReservation);

    // 3. Inspect the result
    //    finalReservation.reservationFor() now holds the processed trip
    std::cout << "Final origin: "
              << finalReservation.reservationFor()
                     .value<TrainTrip>()
                     .origin()
              << std::endl;

    return 0;
}
```

### Example 2: Reservation without a `TrainTrip`

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "TrainReservation.h"

int main() {
    // 1. Create a TrainReservation that has no trip assigned
    TrainReservation rawReservation;

    // 2. Post-process
    ExtractorPostprocessorPrivate processor;
    TrainReservation finalReservation =
        processor.processTrainReservation(rawReservation);

    // 3. Since reservationFor().isValid() was false,
    //    only the generic reservation post-processing ran.
    if (!finalReservation.reservationFor().isValid()) {
        std::cout << "No train trip to process.\n";
    }

    return 0;
}
```

---

## Notes

- **Pass by value**  
  `res` is taken by value so that modifications inside this method do not affect the caller’s original object. The final, processed copy is returned.
- **`const` correctness**  
  Declared `const` to guarantee that no member variables of `ExtractorPostprocessorPrivate` are altered.
- **Conditional trip processing**  
  The check `res.reservationFor().isValid()` ensures `value<TrainTrip>()` is only called when safe.
- **Pipeline ordering**  
  This method must be invoked before or in coordination with other extractor post-processors to maintain the correct transformation sequence.
- **Extensibility**  
  If new reservation types or trip subtypes are introduced, similar private methods (e.g., `processBusReservation`) can follow the same pattern. Adjust `processReservation` as needed to handle common fields across all reservation types.

# processTrainTrip

# `processTrainTrip`

---

## Overview

`processTrainTrip` is a post‐processing utility that cleans up and normalizes a raw `TrainTrip` object after it has been extracted (e.g. from an HTML scraper or API). It performs the following steps:

1. **Trim whitespace** from departure/arrival platform identifiers.  
2. **Normalize station names** via `processStation()`.  
3. **Resolve and adjust times** (departure and arrival) via `processTripTime()`, taking into account the departure day.  
4. **Simplify train number and name** (collapse multiple spaces, remove leading/trailing spaces).  
5. **Correct day rollovers** automatically when the arrival time is earlier than departure by less than 24 hours (i.e. crosses midnight).

This ensures that the returned `TrainTrip` is in a well‐formed, consistent state suitable for scheduling, display, or further processing.

---

## Signature

```cpp
TrainTrip ExtractorPostprocessorPrivate::processTrainTrip(TrainTrip trip) const;
```

---

## Parameters

| Name | Type       | Description                                                                          |
|:----:|:----------:|:------------------------------------------------------------------------------------:|
| trip | `TrainTrip` | The raw or “extracted” train trip data. Passed by value; fields will be modified.    |

---

## Returns

**Type:** `TrainTrip`  
**Description:** A **new** `TrainTrip` object (copy of the input) with the following fields normalized and corrected:

- `arrivalPlatform`, `departurePlatform` (trimmed)
- `departureStation`, `arrivalStation` (processed via `processStation`)
- `departureTime`, `arrivalTime` (processed via `processTripTime`, plus day‐rollover fix)
- `trainNumber`, `trainName` (simplified)

---

## Exceptions / Errors

This function itself does **not** explicitly throw exceptions. However, it *may* propagate exceptions or return invalid data if any of the following occur in the underlying calls:

| Source Function        | Possible Issue                                                       |
|------------------------|-----------------------------------------------------------------------|
| `processStation()`     | Invalid or unrecognized station name                                  |
| `processTripTime()`    | Inconsistent date/time or missing departure‐day context               |
| `QDateTime::secsTo()`  | Operating on invalid `QDateTime` instances                            |
| `QDateTime::addDays()` | Operating on invalid `QDateTime` instances                            |

Ensure that the input `trip` has valid station strings, departure day, and that Qt date/time objects are properly initialized to avoid propagation of invalid or undefined states.

---

## Examples

Below are two practical usage scenarios illustrating common cases.

### Example 1: Trip Crossing Midnight (Day Rollover)

```cpp
#include "TrainTrip.h"
#include "ExtractorPostprocessorPrivate.h"

int main()
{
    // 1) Construct a raw TrainTrip with inconsistent data:
    TrainTrip rawTrip;
    rawTrip.setDepartureStation("  Berlin Hbf  ");
    rawTrip.setArrivalStation("München Hbf");        // raw diacritics
    rawTrip.setDeparturePlatform(" 5 ");
    rawTrip.setArrivalPlatform("1A  ");
    rawTrip.setDepartureTime(QDateTime(QDate(2022, 9, 14), QTime(23, 30)));
    rawTrip.setArrivalTime(QDateTime(QDate(2022, 9, 14), QTime( 2, 15))); // actually next day
    rawTrip.setDepartureDay(QDate(2022, 9, 14));
    rawTrip.setTrainNumber(" ICE 123 ");
    rawTrip.setTrainName(" ICE Sprinter ");

    // 2) Post‐process the trip
    ExtractorPostprocessorPrivate processor;
    TrainTrip cleanTrip = processor.processTrainTrip(rawTrip);

    // 3) Verify results
    // - Arrival time is corrected to 2022-09-15 02:15
    // - Platform strings are trimmed
    // - Station names normalized via processStation()
    // - Train number/name simplified
    Q_ASSERT(cleanTrip.arrivalTime().date() == QDate(2022, 9, 15));
    Q_ASSERT(cleanTrip.departurePlatform() == "5");
    Q_ASSERT(cleanTrip.trainNumber() == "ICE 123");

    return 0;
}
```

### Example 2: Daytrip Without Rollover

```cpp
#include "TrainTrip.h"
#include "ExtractorPostprocessorPrivate.h"

int main()
{
    // A same‐day trip with no midnight crossing:
    TrainTrip rawTrip;
    rawTrip.setDepartureStation(" Paris Nord ");
    rawTrip.setArrivalStation("Lyon Part-Dieu");
    rawTrip.setDeparturePlatform("7B");
    rawTrip.setArrivalPlatform(" 3 ");
    rawTrip.setDepartureTime(QDateTime(QDate(2022, 10, 1), QTime( 8, 00)));
    rawTrip.setArrivalTime(QDateTime(QDate(2022, 10, 1), QTime(11, 30)));
    rawTrip.setDepartureDay(QDate(2022, 10, 1));
    rawTrip.setTrainNumber("TGV 5567");
    rawTrip.setTrainName("  TGV du Matin ");

    ExtractorPostprocessorPrivate processor;
    TrainTrip cleanTrip = processor.processTrainTrip(rawTrip);

    // We expect no day‐rollover for arrivalTime
    Q_ASSERT(cleanTrip.arrivalTime().date() == QDate(2022, 10, 1));
    Q_ASSERT(cleanTrip.arrivalPlatform() == "3");
    Q_ASSERT(cleanTrip.trainName() == "TGV du Matin");

    return 0;
}
```

---

## Notes

1. **Immutability of Input**  
   The function operates on a **copy** of the input `TrainTrip`, leaving the caller’s original object unchanged.

2. **Whitespace vs. Simplification**  
   - `QString::trimmed()` is used for platforms (only removes leading/trailing spaces).  
   - `QString::simplified()` is used for train number/name (collapses multiple spaces into one, and trims).

3. **Station Name Processing**  
   Custom logic in `processStation()` may handle:
   - Language‐specific accents/diacritics  
   - Common abbreviations (e.g. “Hbf” → “Hauptbahnhof”)  
   - Case normalization

4. **Time Processing and Day Rollover**  
   - `processTripTime(dateTime, departureDay, station)` normalizes ambiguous times (e.g. “24:00” → “00:00+1d”) and enforces consistency with the departure day.  
   - An extra check adds one day to the arrival time when:
     - `arrivalTime < departureTime`  
     - Both date‐times share the same `timeSpec()` (timezone/offset)  
     - The negative duration is less than 24 hours  
   This heuristic corrects scraper/API failures to detect midnight crossings.

5. **Thread Safety**  
   As the method works on a local copy and does not modify shared state, it is safe to call concurrently on multiple threads (provided that `processStation()` and `processTripTime()` are also thread‐safe).

6. **Preconditions**  
   - `trip.departureDay()` must be set correctly before calling this function.  
   - Input strings (`station`, `platform`, `trainNumber`, `trainName`) should contain the raw extracted data.

---

_End of documentation._

# applyStationData

```markdown
# `applyStationData`

> Copy missing geographic coordinates and country information from a database record into a station-like object.

---

## Overview

The `applyStationData` function is a small utility that enriches a station‐type object with geolocation (latitude/longitude) and country data extracted from a `KnowledgeDb::TrainStation` record. It only writes into the station if the corresponding fields are not already set (i.e. “missing”). This helps keep your station objects up‑to‑date with authoritative database information without overwriting any manually provided values.

---

## Declaration / Syntax

```cpp
// T must provide the following interface:
//   - GeoCoordinates geo() const;
//   - void setGeo(const GeoCoordinates&);
//   - Address address() const;
//   - void setAddress(const Address&);
template <typename T>
static void applyStationData(
    const KnowledgeDb::TrainStation& record,
    T& station
);
```

---

## Template Parameters

| Name | Description                                                                                           |
|------|-------------------------------------------------------------------------------------------------------|
| `T`  | A station-like type that exposes: <br> • `GeoCoordinates geo() const;` <br> • `void setGeo(...)` <br> • `Address address() const;` <br> • `void setAddress(...)`. |

---

## Parameters

| Parameter   | Type                                    | Description                                                                                       |
|-------------|-----------------------------------------|---------------------------------------------------------------------------------------------------|
| `record`    | `const KnowledgeDb::TrainStation&`      | Source database record containing `.coordinate` (latitude/longitude) and `.country` information. |
| `station`   | `T&`                                    | Destination station object to update; must support the interface described above.                 |

---

## Return Value

This function returns `void`. All modifications are performed in‐place on the provided `station` object.

---

## Exceptions

- **No explicit exceptions** are thrown by `applyStationData` itself.
- Underlying calls such as `GeoCoordinates::setLatitude`, `GeoCoordinates::setLongitude`, or `Address::setAddressCountry` **may** throw (e.g. on invalid parameters or allocation failures). Any such exceptions will propagate to the caller.

---

## Detailed Behavior

1. **Geolocation**  
   - Checks if `station.geo()` is _not_ valid (`!station.geo().isValid()`) and `record.coordinate` _is_ valid.  
   - If so, constructs a new `GeoCoordinates` object, sets its latitude and longitude, and calls `station.setGeo(…)`.

2. **Country**  
   - Retrieves a copy of the station’s `Address` object via `station.address()`.  
   - If the address’s country is empty (`addr.addressCountry().isEmpty()`) and `record.country.isValid()`, it sets the country on the local copy and writes it back with `station.setAddress(…)`.

---

## Examples

### Example 1: Populating an Empty Station

```cpp
#include "KnowledgeDb/TrainStation.h"
#include "GeoCoordinates.h"
#include "Address.h"
#include "MyStationType.h"    // Your station class
#include "applyStationData.h"

int main()
{
    // 1) Prepare a database record with valid geo and country info.
    KnowledgeDb::TrainStation dbRecord;
    dbRecord.coordinate.latitude  = 48.8566;
    dbRecord.coordinate.longitude = 2.3522;
    dbRecord.country = Country("FR");  // e.g. France

    // 2) Create an initially empty station object.
    MyStationType station;

    // 3) Apply missing data from the record.
    applyStationData(dbRecord, station);

    // Now:
    //   station.geo().isValid() == true
    //   station.geo().latitude()  == 48.8566
    //   station.geo().longitude() == 2.3522
    //   station.address().addressCountry() == "FR"
    return 0;
}
```

### Example 2: Merging Only Missing Fields

```cpp
#include "KnowledgeDb/TrainStation.h"
#include "GeoCoordinates.h"
#include "Address.h"
#include "MyStationType.h"
#include "applyStationData.h"

int main()
{
    // Database record with Swiss coordinates and country code.
    KnowledgeDb::TrainStation dbRecord;
    dbRecord.coordinate.latitude  = 46.9480;
    dbRecord.coordinate.longitude = 7.4474;
    dbRecord.country = Country("CH");

    // Station object already has geo set, but no country.
    MyStationType station;
    GeoCoordinates preSetGeo;
    preSetGeo.setLatitude(46.947974);
    preSetGeo.setLongitude(7.447447);
    station.setGeo(preSetGeo);

    // Address is empty as no country has been set yet.
    // Apply only the missing country.
    applyStationData(dbRecord, station);

    // Results:
    //   station.geo() remains unchanged (46.947974, 7.447447)
    //   station.address().addressCountry() == "CH"
    return 0;
}
```

---

## Notes & Considerations

- **Non‐destructive updates**: Existing `geo` or `addressCountry` values on the station will **not** be overwritten.
- **Validity checks**: The function uses `isValid()` guards on both source (`record`) and destination (`station.geo()`), ensuring only trustworthy data is propagated.
- **Interface requirements**:  
  Ensure your station‐type `T` provides:
  ```cpp
  GeoCoordinates geo() const;
  void setGeo(const GeoCoordinates&);

  Address address() const;
  void setAddress(const Address&);
  ```
- **Thread safety**: `applyStationData` itself maintains no shared state and is safe to call concurrently, provided the caller synchronizes access to `station` appropriately.
- **Header inclusion**: Don’t forget to include the headers for `KnowledgeDb::TrainStation`, `GeoCoordinates`, and your station‐type (and its `Address` definition).

---

*End of `applyStationData` documentation.*
```

# applyStationCountry

# `applyStationCountry`

```cpp
template<typename T>
static void applyStationCountry(const QString &isoCode, T &station);
```

---

## Overview

`applyStationCountry` is a utility function that ensures a station object’s address has a country code set. If the station’s address currently has an empty country field, this function will update it to the provided ISO country code (converted to uppercase) and write the modified address back to the station. If the country field is already populated, the station is left unchanged.

---

## Parameters

| Name      | Type               | Description                                                                                                          |
|:----------|:-------------------|:---------------------------------------------------------------------------------------------------------------------|
| `isoCode` | `const QString &`  | The ISO country code to apply (e.g. `"us"`, `"De"`, `"fr"`). It will be converted to uppercase using `toUpper()`.     |
| `station` | `T &`              | A reference to the station object. The template type `T` **must** provide:<br>- `AddressType address() const;`<br>- `void setAddress(const AddressType &);` |

> **Note:** The exact type returned by `station.address()` (here called `AddressType`) must support:
> ```cpp
> bool addressCountry().isEmpty() const;
> void setAddressCountry(const QString &);
> ```

---

## Returns

**Return Type:** `void`

This function does not return any value. It modifies the `station` argument in-place if the country code was missing.

---

## Exceptions / Errors

- **No explicit exceptions** are thrown by `applyStationCountry` itself.
- Underlying calls to `station.address()`, `AddressType` methods, or `station.setAddress(...)` **may** throw if the concrete implementations decide to do so.  
- `QString::toUpper()` does **not** throw under normal circumstances.

---

## Examples

### Example 1: Applying a country code to a station with no country set

```cpp
#include <QString>
#include "Station.h"    // Assume Station has address() / setAddress() methods.
#include "Address.h"    // Assume Address has addressCountry() / setAddressCountry().

int main()
{
    Station myStation;
    Address initialAddress;
    // initialAddress.addressCountry() is empty by default
    myStation.setAddress(initialAddress);

    // Apply ISO code "us" → will set to "US"
    applyStationCountry("us", myStation);

    // Verify change
    qDebug() << myStation.address().addressCountry();  // Outputs: "US"
    return 0;
}
```

### Example 2: No change when country is already set

```cpp
#include <QString>
#include "Station.h"
#include "Address.h"

int main()
{
    Station anotherStation;
    Address addr;
    addr.setAddressCountry("DE");   // Country already set to "DE"
    anotherStation.setAddress(addr);

    // Attempt to apply a new ISO code "FR"
    applyStationCountry("fr", anotherStation);

    // Country remains "DE" because it was not empty
    qDebug() << anotherStation.address().addressCountry();  // Outputs: "DE"
    return 0;
}
```

---

## Notes

1. **Template Requirement**  
   The function is a static template and works with **any** `T` that exposes the following interface:
   ```cpp
   struct AddressType {
     QString addressCountry() const;
     void    setAddressCountry(const QString &country);
   };

   struct T {
     AddressType address() const;
     void        setAddress(const AddressType &addr);
   };
   ```

2. **Uppercase Conversion**  
   `isoCode.toUpper()` uses Qt’s Unicode-aware conversion, ensuring `"äöü"` → `"ÄÖÜ"` correctly.

3. **Idempotent Behavior**  
   - If the station’s country field is non‑empty, calling `applyStationCountry` has **no effect**.
   - If `isoCode` is empty, the function sets an empty country string only when the field was empty (effectively a no-op).

4. **In-Place Update**  
   The address is copied out, modified, then assigned back. This ensures that any other fields on the address remain intact.

5. **Thread Safety**  
   Thread safety depends entirely on the thread safety of `T::address()`, `T::setAddress()` and the underlying `AddressType` methods.

---

*End of documentation for `applyStationCountry`*

# processStation

# `processStation`

## Overview

`processStation` is responsible for normalizing and enriching a station-like object based on its identifier before handing it over to `processPlace`. It examines the station’s `identifier()` value, cleans up empty identifiers, and, when the identifier corresponds to a known transport authority (e.g., SNCF, IBNR, UIC, IATA, etc.), it loads additional metadata from `KnowledgeDb` and merges it into the station via `applyStationData` and `applyStationCountry`. This ensures the station object benefits from canonical geographic coordinates and country information whenever such data is available in the knowledge base.

## Parameters

| Name     | Type | Description |
|----------|------|-------------|
| `station` | `T` | A station-like object that exposes `identifier()`, `setIdentifier()`, and the interfaces required by `applyStationData` and `applyStationCountry` (i.e., `geo()`, `setGeo()`, `address()`, `setAddress()`). The function operates on a copy of `station`, transforming and enriching it as needed. |

## Returns

| Type | Description |
|------|-------------|
| `T`  | The processed station object. It may have a cleaned identifier, populated geo/country fields, and whatever additional normalization `processPlace` performs. |

## Exceptions / Errors

- `KnowledgeDb::stationForXxx` and similar helper functions may throw exceptions if the database access fails or if invalid identifiers are provided; those propagate to the caller.
- `applyStationData` / `applyStationCountry` may throw, depending on the concrete station type’s setters and `GeoCoordinates` / `Address` implementations.
- `QString::toUInt()`, `QStringView::toUShort()`, and other Qt conversion helpers also throw if the identifier contains invalid digits.
- `processPlace(station)` may throw, depending on its own implementation.

## Detailed Behavior

1. **Identifier normalization**
   - If the identifier is empty, it explicitly resets it to `QString()` so that downstream JSON-LD output doesn’t include an unnecessary empty string.
2. **KnowledgeBase enrichment**
   - Checks for well-known identifier prefixes/lengths (e.g., `sncf`, `ibnr`, `uic`, `ir`, `benerail`, `vrfi`, `iata`, `amtrak`, `via`, `uk`, `hu`).
   - When a match is found, it:
     - Queries the corresponding `KnowledgeDb` helper by slicing the identifier (`id.mid(...)`).
     - Calls `applyStationData` to fill missing geographic coordinates and address country.
     - Calls `applyStationCountry` if the ISO country code can be confidently derived (e.g., from SNCF IDs, UIC/IBNR country digits, airport data for IATA codes).
3. **Fallback**
   - If no known prefix matches, the station is left as-is except for empty identifier cleanup.
4. **Finalization**
   - Returns the result of `processPlace(station)`, ensuring any place-level normalization is applied after station-level enrichment.

## Examples

### Example 1: Enriching an SNCF station

```cpp
MyStation station;
station.setIdentifier("sncf:123456789"); // canonical 10-character SNCF ID

auto enriched = ExtractorPostprocessorPrivate::processStation(station);

// - `enriched.geo()` now has coordinates if the SNCF record had them.
// - `enriched.address().addressCountry()` is set to the two-letter country derived from the ID.
// - Any additional place-level normalization from processPlace() has been applied.
```

### Example 2: Cleaning an empty identifier and applying a UIC station record

```cpp
MyStation station;
station.setIdentifier(QString()); // empty identifier

auto result = ExtractorPostprocessorPrivate::processStation(station);

// - Identifier remains cleared (no empty string in JSON-LD).
// - Because the identifier was empty, no KnowledgeDb lookup occurs.
// - `processPlace()` still runs, allowing shared normalization logic to execute.
```

### Example 3: Using an IATA-based station to augment country information

```cpp
MyStation station;
station.setIdentifier("iata:NYC001"); // maps to a transport node near New York

auto processed = ExtractorPostprocessorPrivate::processStation(station);

// - `applyStationData` populates geocoordinates if missing.
// - `applyStationCountry` sets the country to `"US"` by resolving the airport’s country.
// - `processPlace` runs last, ensuring downstream consumers see the normalized place.
```

## Notes

- The function expects identifiers in strict formats (prefix + fixed length), so malformed IDs will bypass enrichment.
- Country derivation often relies on embedded digits (e.g., UIC/IBNR) or auxiliary lookups (e.g., `KnowledgeDb::countryForAirport`). If the helper returns an empty country, `applyStationCountry` leaves the existing value untouched.
- For database-backed lookups (`KnowledgeDb::stationForXYZ`), the enriched `KnowledgeDb::TrainStation` may already provide coordinates/country, but `applyStationData` only writes missing fields, preserving any user-provided values.
- Because `processStation` operates on a value (`T station`) and returns the processed `T`, callers should typically assign or move the return value to continue working with the enriched station.
- The final `processPlace` call guarantees consistent place-level metadata handling (name translation, type normalization, etc.) irrespective of how the station identifier was processed.

# processTripTime

```markdown
# `processTripTime`

## Overview
`processTripTime` is a helper used in `ExtractorPostprocessorPrivate` to ensure a provided trip timestamp is fully qualified for a trip leg. When only a time component is available (e.g., the date defaults to 1970), it supplements the missing date with a known departure day before normalizing the resulting `QDateTime` for the specific trip location via `processTimeForLocation`. This ensures downstream systems receive consistent, location-aware timestamps even when the source only includes the time-of-day.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `dt` | `QDateTime` | The original date/time value extracted from a trip leg. Can be partially filled (time-only) or fully qualified. |
| `departureDay` | `QDate` | The known departure day associated with the trip. Used to populate the missing date portion when `dt` defaults to the epoch year (1970). |
| `place` | `const T&` | Location-specific context (templated) that is forwarded to `processTimeForLocation` for additional adjustments, such as timezone correction or platform-specific business rules. |

## Returns
`QDateTime` – A normalized trip timestamp. If the input `dt` was invalid, it is returned unchanged. Otherwise, the method ensures the date component matches `departureDay` when necessary and applies location-specific adjustments.

## Exceptions / Errors
This method does not throw exceptions. It relies on Qt’s `QDateTime` validity checks and assumes `processTimeForLocation` handles its own error conditions. Invalid input `QDateTime` values are returned directly without modification.

## Examples

### Example 1: Time-only input with known departure day
```cpp
QDateTime extractedTime = QDateTime(QTime(14, 30)); // only time
QDate departureDay(2024, 9, 15);
auto normalized = processor.processTripTime(extractedTime, departureDay, boardingStation);
```
**Result:** `normalized` will contain `2024-09-15 14:30` adjusted by `processTimeForLocation` (e.g., timezone conversion).

### Example 2: Fully qualified timestamp
```cpp
QDateTime fullTimestamp = QDateTime(QDate(2024, 9, 15), QTime(8, 0));
auto adjusted = processor.processTripTime(fullTimestamp, departureDay, destinationPlatform);
```
**Result:** Since `fullTimestamp` already has a valid date, no replacement occurs, but `processTimeForLocation` still applies location-specific adjustments.

## Notes
- The method checks `dt.date().year() <= 1970` to detect placeholders that lack a real date (Qt defaults to 1970 for time-only `QDateTime` objects).
- If `dt` is invalid (`!dt.isValid()`), it’s returned immediately to avoid introducing incorrect data.
- `processTimeForLocation` is expected to implement contextual logic such as timezone conversion, day rollovers, or platform-specific offsets, meaning the template parameter `T` should provide all necessary data for that adjustment.
- Since the method is `const`, it does not mutate the state of `ExtractorPostprocessorPrivate`.
```

# processBusReservation

# `processBusReservation`

```cpp
BusReservation ExtractorPostprocessorPrivate::processBusReservation(BusReservation res) const;
```

---

## Overview

The `processBusReservation` method is an internal post‐processing function that takes a `BusReservation` object, optionally processes its embedded `BusTrip`, and then applies generic reservation‐level transformations. In essence, it:

1. Checks if the `BusReservation` has a valid `reservationFor` (a `BusTrip` reference).
2. If valid, it calls `processBusTrip` to post‐process the trip details and attaches the result back to the reservation.
3. Delegates the finalized reservation object to `processReservation`, which performs common reservation post‐processing steps (such as normalization, validation, or enrichment).

This method ensures that all bus reservations and their associated trips conform to the expected internal schema and business rules before they enter downstream workflows.

---

## Parameters

| Name | Type            | Description |
|------|-----------------|-------------|
| `res`  | `BusReservation` | A **copy** of the bus reservation to post‐process. Contains fields such as reservation ID, reservation status, and (optionally) a `BusTrip` under `reservationFor`. |

> **Note:** The parameter is passed **by value**. Modifications are made on the copy, and the updated copy is returned to the caller.

---

## Returns

| Type            | Description |
|-----------------|-------------|
| `BusReservation`  | The post‐processed reservation object. If the input had a valid `reservationFor` trip, that trip will have been processed via `processBusTrip`. In all cases, the result is passed through `processReservation` for generic reservation post‐processing. |

---

## Exceptions / Error Handling

Although `processBusReservation` itself does not explicitly throw, the following underlying operations **may** raise exceptions or trigger error conditions:

| Operation                                  | Possible Error                                    |
|--------------------------------------------|----------------------------------------------------|
| `res.reservationFor().value<BusTrip>()`    | Throws or asserts if the stored value is not a `BusTrip`. |
| `processBusTrip(...)`                      | May throw if the bus trip fails validation or required fields are missing. |
| `processReservation(res)`                  | May throw if reservation‐level constraints (e.g., missing IDs, invalid dates) are violated. |

Clients should be prepared to catch and handle exceptions arising from trip or reservation processing.

---

## Examples

### Example 1: Processing a Reservation with a Valid `BusTrip`

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "schema/BusReservation.h"
#include "schema/BusTrip.h"

int main() {
    // Create a BusTrip and attach to a BusReservation
    schema::BusTrip trip;
    trip.setTripNumber("BT123");
    trip.setDepartureStation("Downtown Station");
    trip.setArrivalStation("Uptown Station");
    
    schema::BusReservation reservation;
    reservation.setReservationId("RES-001");
    reservation.setReservationFor(trip);  // Set a valid BusTrip

    // Post-process the reservation
    ExtractorPostprocessorPrivate postprocessor;
    schema::BusReservation processed = postprocessor.processBusReservation(reservation);

    // After processing:
    // - processed.reservationFor() is a processed BusTrip
    // - processed has gone through common reservation post-processing
    return 0;
}
```

### Example 2: Reservation without a `BusTrip`

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "schema/BusReservation.h"

int main() {
    // Create a reservation with no associated trip
    schema::BusReservation reservation;
    reservation.setReservationId("RES-002");
    // reservation.reservationFor() remains invalid

    // Post-process the reservation
    ExtractorPostprocessorPrivate postprocessor;
    schema::BusReservation processed = postprocessor.processBusReservation(reservation);

    // Since reservationFor() was not valid, only generic reservation
    // post-processing (processReservation) is applied.
    return 0;
}
```

---

## Notes

- **Pass-by-Value Semantics**  
  By accepting `res` by value, the method ensures the original `BusReservation` remains unchanged; all modifications apply to the copy that is ultimately returned.

- **Processing Order**  
  1. **Trip Processing** (`processBusTrip`)  
     Executed only if `res.reservationFor().isValid()`.  
  2. **Reservation Processing** (`processReservation`)  
     Always executed, applying cross‐reservation rules (normalization of IDs, date/time validation, enrichment with metadata, etc.).

- **Extensibility**  
  - If new fields are added to `BusTrip` or `BusReservation`, update `processBusTrip` and/or `processReservation` accordingly to keep the post‐processing pipeline consistent.
  - You may override or extend `processReservation` for custom behaviors specific to other reservation types (e.g., `TrainReservation`, `FlightReservation`).

- **Thread-Safety**  
  `ExtractorPostprocessorPrivate` should be treated as stateless or externally synchronized if used across threads, since it carries no user‐specific state between calls.

---

*End of `processBusReservation` Documentation*

# processBusTrip

# `processBusTrip`

```cpp
BusTrip ExtractorPostprocessorPrivate::processBusTrip(BusTrip trip) const;
```

## Overview

`processBusTrip` takes a raw `BusTrip` object (by value), normalizes and enriches its constituent fields—including departure/arrival stations, departure/arrival times, bus number, and bus name—and returns the processed copy. In particular, it:

- **Enriches** the departure and arrival stations via `processStation`, pulling in geo‑coordinates, country codes, and other place‑level metadata.
- **Normalizes** the departure and arrival timestamps via `processTripTime`, ensuring that time‑only values are qualified with the correct trip date and adjusted for local context (e.g., timezones or platform rules).
- **Trims** extraneous whitespace and control characters from the bus number and bus name using Qt’s `QString::simplified()`.

This post‑processing step ensures downstream consumers receive a fully qualified, clean, and consistent `BusTrip` record.

---

## Parameters

| Name | Type     | Description |
| ---- | -------- | ----------- |
| `trip` | `BusTrip` | A copy of the raw bus trip to process. All normalization and enrichment are applied to this local copy; the original argument remains unchanged by callers. |

---

## Returns

| Type    | Description |
| ------- | ----------- |
| `BusTrip` | A processed copy of the input trip, with:<br>• Enriched departure/arrival stations<br>• Fully qualified and location‑adjusted departure/arrival times<br>• Simplified (trimmed) bus number and name |

---

## Exceptions / Errors

`processBusTrip` does not catch exceptions internally; any thrown error will propagate to the caller. Potential sources include:

- **`processStation`**: May throw if station enrichment fails (e.g., database access errors, invalid identifier parsing).
- **`processTripTime`**: Never throws but returns invalid `QDateTime` unchanged if input is invalid. Downstream logic should handle invalid times if necessary.
- **`BusTrip` setters** (`setDepartureBusStop`, `setArrivalTime`, etc.): May throw if the provided data does not meet internal invariants.
- **Qt string operations** (`QString::simplified()`): Will not throw but assumes valid input strings.

---

## Examples

### Example 1: Basic Station & Time Normalization

```cpp
#include "extractor_postprocessor_p.h"  // for ExtractorPostprocessorPrivate
#include "bus_trip.h"                   // for BusTrip

// Raw bus trip extracted from upstream logic:
BusTrip rawTrip;
rawTrip.setDepartureBusStop(unprocessedStation);
rawTrip.setArrivalBusStop(unprocessedStation2);
rawTrip.setDepartureTime(QDateTime(QTime( 9, 15)));     // time‑only, defaults to 1970‑01‑01
rawTrip.setArrivalTime(  QDateTime(QDate(2024,5,1), QTime(11, 0)));
rawTrip.setDepartureDay(QDate(2024,5,1));
rawTrip.setBusNumber(" 42A ");
rawTrip.setBusName(" Regional Express  ");

// Post‑process:
ExtractorPostprocessorPrivate processor;
BusTrip normalizedTrip = processor.processBusTrip(std::move(rawTrip));

// Results:
// - normalizedTrip.departureBusStop() is enriched with geo/country data.
// - normalizedTrip.arrivalBusStop() is likewise enriched.
// - departureTime is now 2024‑05‑01 09:15, adjusted for station timezone.
// - arrivalTime is 2024‑05‑01 11:00, adjusted for station timezone.
// - busNumber == "42A"
// - busName   == "Regional Express"
```

### Example 2: Handling Invalid Times Gracefully

```cpp
// Setup a trip with an invalid departureTime:
BusTrip badTimeTrip;
badTimeTrip.setDepartureBusStop(validStation);
badTimeTrip.setArrivalBusStop(validStation);
badTimeTrip.setDepartureTime(QDateTime());               // invalid QDateTime
badTimeTrip.setArrivalTime(QDateTime(QTime(16, 30)));    // time‑only
badTimeTrip.setDepartureDay(QDate(2024, 10, 20));
badTimeTrip.setBusNumber("900");
badTimeTrip.setBusName("Night Line");

ExtractorPostprocessorPrivate processor;
BusTrip result = processor.processBusTrip(badTimeTrip);

// Results:
// - result.departureTime() remains invalid (unchanged).
// - result.arrivalTime() is normalized to 2024‑10‑20 16:30 (with location adjustments).
// - Stations are enriched, number/name simplified as usual.
```

---

## Notes

1. **Order of Operations**  
   Stations are processed first so that the subsequent time normalization (`processTripTime`) receives the enriched station context (for timezone/offset application).

2. **By-Value Parameter**  
   Accepting `BusTrip` by value allows in-place mutation of the local copy and guarantees the original object passed by the caller remains unchanged.

3. **Dependency on `processStation` & `processTripTime`**  
   - **`processStation`** enriches a station‑like object by identifier, merging in geographic coordinates and country codes from a knowledge base, then applies shared place‑level normalization.  
   - **`processTripTime`** ensures a `QDateTime` has the correct date (using `departureDay` if only time‑of‑day is provided) and applies location‑specific adjustments (e.g., timezone corrections).

4. **String Simplification**  
   The use of `QString::simplified()` collapses consecutive whitespace and trims leading/trailing spaces, ensuring bus numbers/names are safe for display and indexing.

5. **Thread Safety & Const‑Correctness**  
   As a `const` method, `processBusTrip` does not modify the state of `ExtractorPostprocessorPrivate`. Thread safety depends on the internal implementation of `processStation` and `processTripTime` (not typically sharing mutable state).

By invoking `processBusTrip`, callers can be confident that their `BusTrip` records are coherent, fully qualified, and ready for downstream consumption (e.g., JSON‑LD serialization, database inserts, or UI rendering).

# processBoatReservation

# `processBoatReservation`

Processes a `BoatReservation` by post-processing its nested `BoatTrip` (if present) and then applying generic reservation post-processing. This method is part of the internal extractor‑postprocessor pipeline and performs both specialized and general transformations on a boat‑based reservation object.

---

## Overview

The `processBoatReservation` function takes a `BoatReservation` instance, checks for a valid nested `BoatTrip`, applies boat‑trip‑specific post‑processing, and finally invokes the generic `processReservation` routine to perform common reservation adjustments (e.g., normalizing dates, populating defaults, validating fields). This ensures that any domain‑specific tweaks for boat trips are applied before the standard reservation workflow.

---

## Declaration

```cpp
BoatReservation
ExtractorPostprocessorPrivate::processBoatReservation(BoatReservation res) const;
```

---

## Parameters

| Name | Type                    | Description                                                                                     |
| ---- | ----------------------- | ----------------------------------------------------------------------------------------------- |
| `res`| `BoatReservation`       | The boat reservation object to be post‑processed. Passed by value so modifications do not affect the original instance. |

---

## Returns

**Type:** `BoatReservation`

The fully post‑processed `BoatReservation`. If the original reservation contained a valid `BoatTrip`, that trip will have been transformed by `processBoatTrip()`, and the resulting reservation will then have gone through the generic `processReservation()` step.

---

## Exceptions / Errors

This method itself does not throw custom exceptions. However, underlying calls may throw if invalid data is encountered:

- `processBoatTrip(...)`  
  - May throw `std::invalid_argument` or a domain‑specific exception if the nested trip data is malformed.
- `processReservation(...)`  
  - May throw validation or normalization errors (e.g., date parsing failures, missing required fields).

Callers should be prepared to catch exceptions propagated from these routines.

---

## Usage Examples

### Example 1: Simple Post‑Processing of a Boat Reservation

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "BoatReservation.h"
#include "BoatTrip.h"

int main() {
    // Create a basic BoatTrip
    BoatTrip rawTrip;
    rawTrip.setDepartureDate("2023-08-15T10:00:00Z");
    rawTrip.setDestination("Harbor Island");

    // Embed trip in a BoatReservation
    BoatReservation rawReservation;
    rawReservation.setReservationFor(rawTrip);
    rawReservation.setName("Sunset Cruise");

    // Post-process using the internal extractor
    ExtractorPostprocessorPrivate postprocessor;
    BoatReservation processed = postprocessor.processBoatReservation(rawReservation);

    // 'processed' now has normalized dates, mandatory fields set,
    // and any boat-trip-specific transformations applied.
    std::cout << "Processed reservation: "
              << processed.name().value_or("Unnamed") << std::endl;

    return 0;
}
```

---

### Example 2: Handling a Reservation Without a BoatTrip

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "BoatReservation.h"

int main() {
    // Create a BoatReservation that has no trip information
    BoatReservation orphanReservation;
    orphanReservation.setName("Mystery Cruise");

    // Even without a BoatTrip, processReservation still runs common logic
    ExtractorPostprocessorPrivate postprocessor;
    BoatReservation processed = postprocessor.processBoatReservation(orphanReservation);

    // Since there was no valid trip, only generic reservation post-processing occurred.
    if (!processed.reservationFor().isValid()) {
        std::cout << "No trip was attached, but generic processing succeeded." << std::endl;
    }

    return 0;
}
```

---

## Notes

- **Pass‑by‑Value**  
  The function signature takes `BoatReservation res` by value. This intentionally decouples the input from the returned object, ensuring the original remains unchanged.
- **Processing Order**  
  1. **Boat‑Trip Processing**: If `reservationFor()` is valid, the embedded `BoatTrip` is extracted and passed to `processBoatTrip()`.  
  2. **Generic Reservation Processing**: The (possibly updated) reservation is forwarded to `processReservation()`, which handles common schema adjustments.
- **Const‑Correctness**  
  The method is marked `const` because it does not modify the state of the `ExtractorPostprocessorPrivate` instance—only the data of the reservation it processes.
- **Extensibility**  
  Future specialized fields (e.g., `reservationVia()`, `reservationFrom()`) can be handled in a similar fashion before calling `processReservation()`, following the same pattern.

---

*End of documentation for `processBoatReservation`.*


# processBoatTrip

```markdown
## `processBoatTrip`

### Overview
`processBoatTrip` is a helper method in `ExtractorPostprocessorPrivate` responsible for normalizing and post-processing a single `BoatTrip` object extracted from raw data. It ensures that the terminal location and scheduled times for both departure and arrival are cleaned up, and it also handles the common extractor issue of failing to detect day rollovers by adjusting the arrival time when necessary.

### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `trip` | `BoatTrip` | A `BoatTrip` instance containing raw data for departure and arrival times/locations. Passed by value so the original trip remains unchanged outside the method. |

### Returns
- **Type:** `BoatTrip`
- **Description:** A new `BoatTrip` with processed departure/arrival terminals and times. The returned trip has both terminals passed through `processPlace`, times normalized with `processTimeForLocation`, and any necessary day rollover correction applied to the arrival time.

### Exceptions/Errors
- This method does not throw exceptions and assumes the helper methods it calls (`processPlace`, `processTimeForLocation`, etc.) handle any domain-specific validation or error reporting internally.

### Examples

```cpp
BoatTrip rawTrip = extractor.extractBoatTrip();
BoatTrip processedTrip = postprocessor.processBoatTrip(rawTrip);

// The returned trip now has cleaned terminal names and times,
// ensuring further processing sees consistent data.
```

```cpp
BoatTrip eveningTrip;
eveningTrip.setDepartureBoatTerminal("Terminal A");
eveningTrip.setArrivalBoatTerminal("Terminal B");
eveningTrip.setDepartureTime(QTime(23, 45));
eveningTrip.setArrivalTime(QTime(0, 15)); // same calendar day

BoatTrip normalizedTrip = postprocessor.processBoatTrip(eveningTrip);
// normalizedTrip.arrivalTime() is now 00:15 on the next day to reflect the actual crossing.
```

### Notes
- The method relies on domain-specific helpers (`processPlace`, `processTimeForLocation`) to standardize location strings and convert times into the correct context for each terminal.
- After processing both departure and arrival, it computes the duration between times. If the arrival time appears earlier than the departure time but within 24 hours (suggesting the extractor did not account for a day rollover), it increments the arrival time by one day.
- Because the trip parameter is passed by value, the caller continues to own the original `BoatTrip` instance while receiving a new, post-processed copy.

# processLodgingReservation

```markdown
# `processLodgingReservation`

## Overview
`processLodgingReservation` is a post-processing helper that prepares a `LodgingReservation` instance for downstream use. It ensures that if the reservation is tied to a valid lodging business, the associated place, check-in, and check-out times are normalized through dedicated processing helpers before handing the reservation back for any final reservation-level adjustments.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `res` | `LodgingReservation` | The reservation object to normalize. The function inspects the `reservationFor` relationship and, if valid, reprocesses the lodging business details and related time data before delegating to `processReservation`.

## Returns
- **Type**: `LodgingReservation`
- **Description**: The processed reservation. It will have an updated `reservationFor` (via `processPlace`) and normalized `checkinTime`/`checkoutTime` (via `processTimeForLocation`) when the original reservation referenced a valid `LodgingBusiness`. The result is also wrapped through `processReservation` to apply any generic reservation-level post-processing.

## Exceptions/Errors
- No exceptions are explicitly thrown within this function. However, callers should ensure:
  - `res.reservationFor()` is safe to access (i.e., the returned object supports `.isValid()` and `.value<LodgingBusiness>()`).
  - `processPlace` and `processTimeForLocation` do not throw or that such exceptions are managed at a higher level.

## Examples

### Example 1: Basic reservation processing
```cpp
LodgingReservation rawReservation = fetchReservationFromInput();
LodgingReservation normalizedReservation = extractor.processLodgingReservation(rawReservation);
// normalizedReservation now has a processed lodging place and standardized times.
```

### Example 2: Handling reservations without a target business
```cpp
LodgingReservation resWithoutBusiness;
resWithoutBusiness.setReservationFor(LodgingBusiness()); // invalid or empty
LodgingReservation processed = extractor.processLodgingReservation(resWithoutBusiness);
// Since reservationFor is invalid, only processReservation() logic is applied.
```

## Notes
- This function guards against invalid `reservationFor` entries by checking `isValid()` before dereferencing, preventing access to malformed or absent lodging targets.
- Processing functions (`processPlace`, `processTimeForLocation`) allow consistent transformations of embedded business and temporal data, ensuring compatibility with downstream consumers.
- Final call to `processReservation` allows shared reservation-level adjustments (e.g., metadata standardization) to occur regardless of whether the reservation referenced a lodging business.
- The implementation assumes the presence of `LodgingBusiness`, `processPlace`, `processTimeForLocation`, and `processReservation` helpers defined elsewhere in the `ExtractorPostprocessorPrivate` scope.
```

# processTaxiReservation

# `processTaxiReservation`

---

## Overview

The `processTaxiReservation` method is part of the `ExtractorPostprocessorPrivate` class and performs a three‑step post‑processing pipeline on a `TaxiReservation` object:

1. **Normalize/Validate Pickup Location** via `processPlace`
2. **Adjust/Validate Pickup Time** for the (potentially modified) location via `processTimeForLocation`
3. **Finalize Reservation Processing** via `processReservation`

Effectively, it takes an initial `TaxiReservation`, cleans and enriches its pickup location and time, then applies any remaining reservation‐level post‑processing before returning the fully prepared reservation.

---

## Signature

```cpp
TaxiReservation 
ExtractorPostprocessorPrivate::processTaxiReservation(TaxiReservation res) const;
```

---

## Parameters

| Name | Type             | Description                                                                                   |
|:----:|:-----------------|:----------------------------------------------------------------------------------------------|
| res  | `TaxiReservation`| A copy of the reservation to process. Contains raw pickup location and time information.      |

**Note:** The reservation is passed by value so that modifications apply to the local copy. The original object passed by the caller remains unchanged.

---

## Returns

| Type             | Description                                                                                   |
|:-----------------|:----------------------------------------------------------------------------------------------|
| `TaxiReservation`| The post‐processed reservation. Pickup location and time have been normalized/validated, and any additional business rules have been applied via `processReservation`. |

---

## Exceptions / Error Handling

While `processTaxiReservation` does not declare its own exceptions, the underlying helpers may throw, for example:

| Exception Type                | Cause                                                                                     |
|:------------------------------ |:------------------------------------------------------------------------------------------|
| `std::invalid_argument`        | The input pickup location or time is malformed or cannot be parsed.                       |
| `LocationProcessingException`  | Failure during `processPlace` (e.g., unsupported or unrecognized address).                |
| `TimeProcessingException`      | Failure during `processTimeForLocation` (e.g., time zone lookup failed for the location). |
| `ReservationProcessingException`| Failure during the final `processReservation` (e.g., business‐rule violation).           |

**Recommendation:** Wrap calls in a try/catch block if you need to handle these errors gracefully.

---

## Examples

Below are two typical usage scenarios for `processTaxiReservation`.

---

### Example 1: Basic Post‐Processing

```cpp
#include "TaxiReservation.h"
#include "ExtractorPostprocessorPrivate.h"

int main() {
    // Original reservation (raw data from upstream)
    TaxiReservation rawRes;
    rawRes.setPickupLocation("123 Main St, Springfield");
    rawRes.setPickupTime("2023-08-01T14:30");

    // Create the postprocessor
    ExtractorPostprocessorPrivate processor;

    try {
        // Process the reservation end‑to‑end
        TaxiReservation finalRes = processor.processTaxiReservation(rawRes);

        // finalRes now has normalized location, adjusted time, and other rules applied
        std::cout << "Pickup at: " << finalRes.pickupLocation() << "\n"
                  << "Scheduled time: " << finalRes.pickupTime() << std::endl;
    }
    catch (const std::exception &ex) {
        std::cerr << "Failed to process reservation: " << ex.what() << std::endl;
    }

    return 0;
}
```

---

### Example 2: Integrating into a Reservation Pipeline

```cpp
#include "TaxiReservation.h"
#include "ExtractorPostprocessorPrivate.h"
#include <vector>

void handleBatchReservations(std::vector<TaxiReservation>& batch) {
    ExtractorPostprocessorPrivate processor;

    for (auto &res : batch) {
        try {
            // Each reservation is normalized & validated
            TaxiReservation processed = processor.processTaxiReservation(res);
            // Forward to dispatch system
            dispatchToTaxiFleet(processed);
        }
        catch (const ReservationProcessingException &e) {
            // Log and continue with next reservation
            logError("Reservation ID " + res.id() + ": " + e.what());
        }
    }
}
```

---

## Notes

- **Immutable Original:** Because `res` is passed by value, the caller’s original `TaxiReservation` remains intact.
- **Chained Helpers:**  
  1. `processPlace(res.pickupLocation())` normalizes or enriches the pickup address.  
  2. `processTimeForLocation(res.pickupTime(), res.pickupLocation())` adjusts the time (e.g., time‑zone alignment) based on the (possibly updated) location.  
  3. `processReservation(res)` applies any remaining domain‑specific rules (payment checks, availability windows, etc.).
- **Thread Safety:** The method is marked `const` and does not modify any member variables of `ExtractorPostprocessorPrivate`, so concurrent calls on the same instance are safe (provided the helper functions themselves are thread‑safe).
- **Extensibility:** You can override or extend the individual helper functions (`processPlace`, `processTimeForLocation`, `processReservation`) to introduce custom business logic (e.g., special pricing, surge conditions).
- **Validation Guarantee:** After invocation, the returned `TaxiReservation` is guaranteed to satisfy all of your system’s base requirements for location formatting and time consistency.

---

*End of Documentation*

# processRentalCarReservation

# `processRentalCarReservation`

---
**Namespace/Scope**: `ExtractorPostprocessorPrivate`  
**Signature**  
```cpp
RentalCarReservation
ExtractorPostprocessorPrivate::processRentalCarReservation(RentalCarReservation res) const;
```

---

## Overview

`processRentalCarReservation` is a post‐processing helper method that takes a `RentalCarReservation` object (typically extracted from a raw schema or JSON‐LD document) and normalizes or enriches its nested properties—namely the reserved car, pickup/dropoff places, and their associated times. After processing its sub‐components through dedicated handlers (`processRentalCar`, `processPlace`, `processTimeForLocation`), it delegates final normalization to `processReservation` before returning the fully processed reservation.

---

## Parameters

| Name | Type                  | Description                                                                                                                        |
|:----:|:----------------------|:-----------------------------------------------------------------------------------------------------------------------------------|
| `res`| `RentalCarReservation` | A copy of the reservation to be post‐processed. Contains information about the reserved car, locations, and pickup/dropoff times. |

---

## Returns

**Type:** `RentalCarReservation`  
**Description:**  
A new `RentalCarReservation` instance in which:
1. **reservationFor** (the `RentalCar` object) has been processed/enriched.  
2. **pickupLocation** and **dropoffLocation** have been normalized to valid `Place` instances.  
3. **pickupTime** and **dropoffTime** have been converted or annotated according to their respective location contexts.  
4. All common reservation fields have been finalized via `processReservation`.

---

## Exceptions / Errors

While this method itself does not explicitly catch exceptions, the following error conditions may propagate from its internal calls:

| Source Function                  | Possible Exception Type         | Condition                                                              |
|:---------------------------------|:--------------------------------|:-----------------------------------------------------------------------|
| `processRentalCar(...)`          | `std::invalid_argument`         | The `RentalCar` object is missing required fields or is malformed.     |
| `processPlace(...)`              | `std::invalid_argument`         | The pickup/dropoff location data is invalid or incomplete.             |
| `processTimeForLocation(...)`    | `std::runtime_error`            | The time string is unparsable or conflicts with the given location’s timezone. |
| `processReservation(...)`        | any user‑defined exception      | Postprocessing rules (e.g. date consistency checks) are violated.      |

> **Note:** Callers should ensure their logging or error‐handling logic is prepared to catch these exceptions if they originate from the deeper post‐processing pipeline.

---

## Examples

### Example 1: Standard Reservation

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "Models.h"  // RentalCarReservation, RentalCar, Place

int main() {
    // 1. Create a raw reservation extracted from input
    RentalCarReservation rawRes;
    rawRes.setReservationFor(RentalCar{"Tesla Model 3", "EV1234"});
    rawRes.setPickupLocation(Place{"San Francisco Airport", "SFO"});
    rawRes.setDropoffLocation(Place{"Los Angeles Airport", "LAX"});
    rawRes.setPickupTime("2023-07-15T09:00:00Z");
    rawRes.setDropoffTime("2023-07-20T17:30:00Z");

    // 2. Post‐process the reservation
    ExtractorPostprocessorPrivate postprocessor;
    RentalCarReservation finalRes = postprocessor.processRentalCarReservation(rawRes);

    // 3. finalRes now contains enriched/validated data for downstream consumption
    std::cout << "Processed Pickup Time: " << finalRes.pickupTime() << std::endl;
    std::cout << "Processed Dropoff Location: " << finalRes.dropoffLocation().name() << std::endl;

    return 0;
}
```

### Example 2: Reservation Without a Predefined Car

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "Models.h"

int main() {
    // 1. Create a reservation without an explicit RentalCar (e.g., partner will fill in later)
    RentalCarReservation partialRes;
    // No rawRes.setReservationFor(...) call
    partialRes.setPickupLocation(Place{"Downtown Station", "DTS"});
    partialRes.setDropoffLocation(Place{"Uptown Station", "UTS"});
    partialRes.setPickupTime("2023-08-01T08:30:00");
    partialRes.setDropoffTime("2023-08-05T20:00:00");

    // 2. Post‐process the reservation
    ExtractorPostprocessorPrivate postprocessor;
    RentalCarReservation finalRes = postprocessor.processRentalCarReservation(partialRes);

    // 3. finalRes.reservationFor() remains unset or receives defaults; locations and times are normalized
    if (!finalRes.reservationFor().isValid()) {
        std::cout << "No RentalCar specified; waiting for partner input." << std::endl;
    }
    std::cout << "Pickup Zone: " << finalRes.pickupLocation().postalCode() << std::endl;

    return 0;
}
```

---

## Notes

- **Immutability of Input**:  
  `res` is passed by value so the original `RentalCarReservation` remains unchanged in the caller’s scope.
  
- **Conditional Car Processing**:  
  The method only invokes `processRentalCar` if `res.reservationFor().isValid()`, guarding against absent or invalid car details.
  
- **Location‐Aware Time Conversion**:  
  Both `pickupTime` and `dropoffTime` are run through `processTimeForLocation`, which can adjust the timestamps based on the associated place’s timezone or locale rules.
  
- **Final Reservation Pass**:  
  `processReservation(res)` applies any shared/reservation‐level postprocessing (e.g., validation of rental duration, merging metadata) to produce a consistent output object.
  
- **Thread Safety**:  
  As a `const` member function that operates on local copies, this method is thread‐safe provided its inner callees (`process*`) do not alter shared mutable state.
  
- **Intended Usage**:  
  This is an internal/private helper in the postprocessing pipeline. External consumers should typically call a higher‐level API that orchestrates extraction → postprocessing → serialization, rather than invoking this method directly.

# processRentalCar

```markdown
# `processRentalCar`

---

## Overview

`processRentalCar` is a small helper method in the `ExtractorPostprocessorPrivate` class that normalizes the name of a `RentalCar` object by trimming any leading or trailing whitespace. It accepts a copy of the input `RentalCar`, applies the trim operation to its internal name string, and returns the modified copy. This ensures that any spurious spaces around car names are removed before further processing or storage.

---

## Function Signature

```cpp
RentalCar ExtractorPostprocessorPrivate::processRentalCar(RentalCar car) const;
```

---

## Parameters

| Name | Type       | Description                                                                                     |
|------|------------|-------------------------------------------------------------------------------------------------|
| car  | `RentalCar`| A copy of the `RentalCar` object whose `name` property will be normalized (whitespace-trimmed). |

---

## Returns

| Type     | Description                                                                                                         |
|----------|---------------------------------------------------------------------------------------------------------------------|
| `RentalCar` | A copy of the input `RentalCar` with its internal name string trimmed of leading and trailing whitespace.       |

---

## Exceptions / Errors

This method is designed to be safe and **does not** throw any exceptions under normal operation:

- **No exceptions** are thrown by the trimming operation itself (uses Qt’s `QString::trimmed()`).
- Internally, `setName()` is expected to accept an empty or trimmed string; if your implementation of `RentalCar::setName()` enforces constraints, any violations would be handled there.

> **Note:** If the trimmed name becomes empty (e.g., the original name was all spaces), the resulting `RentalCar` will hold an empty string as its name.  

---

## Examples

### Example 1: Basic Trimming of Whitespace

```cpp
#include "RentalCar.h"
#include "ExtractorPostprocessorPrivate.h"
#include <QDebug>

int main() {
    // Original name has leading/trailing spaces
    RentalCar rawCar;
    rawCar.setName("  Toyota Corolla  ");

    // Process and trim the name
    ExtractorPostprocessorPrivate postproc;
    RentalCar cleanCar = postproc.processRentalCar(rawCar);

    // Output: "Toyota Corolla"
    qDebug() << "Trimmed name:" << cleanCar.name();
    return 0;
}
```

### Example 2: Handling an All-Whitespace Name

```cpp
#include "RentalCar.h"
#include "ExtractorPostprocessorPrivate.h"
#include <cassert>

int main() {
    // Name consists only of spaces
    RentalCar blankCar;
    blankCar.setName("     ");

    // After processing, name becomes an empty string
    ExtractorPostprocessorPrivate postproc;
    RentalCar trimmedCar = postproc.processRentalCar(blankCar);

    // Validate that name() is now empty
    assert(trimmedCar.name().isEmpty());
    return 0;
}
```

---

## Notes

1. **Pass-by-Value Semantics**  
   The method signature takes its `RentalCar` argument by value. This means:
   - A copy of the original car is made on function entry.
   - The original object (caller’s variable) remains unmodified unless you explicitly assign the returned value back.

2. **String-Trimming Complexity**  
   - Time complexity is proportional to the length of the string being trimmed (O(n)).
   - Uses Qt’s `QString::trimmed()` under the hood, which creates a new `QString` without leading/trailing whitespace.

3. **Integration Points**  
   - This postprocessor can be chained with other normalization or validation routines.
   - Ideal for sanitizing user input or data parsed from external sources (e.g., CSV imports, web forms).

4. **Thread Safety**  
   - The operation itself is thread-safe so long as each thread works on its own `RentalCar` instances.  
   - `ExtractorPostprocessorPrivate` does not hold any mutable shared state in this method.

---

*Document generated for the `processRentalCar` method in `ExtractorPostprocessorPrivate`.*  
```

# processFoodEstablishmentReservation

```markdown
## `processFoodEstablishmentReservation`

### Overview
Processes a `FoodEstablishmentReservation` instance to ensure its referenced place and reservation times are normalized for the associated food establishment. When the reservation includes a valid `reservationFor` entity, this function re-processes the place, start time, and end time to align them with the specific location context before performing any additional reservation-level post-processing.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `res` | `FoodEstablishmentReservation` | The reservation object to be post-processed. Passed by value to allow localized modifications without mutating the caller’s copy directly.

### Returns
`FoodEstablishmentReservation` – The fully processed reservation, which includes:
- A processed `reservationFor` place (if one exists).
- Processed start and end times that take the location into account.
- Any additional reservation-level normalization performed by `processReservation`.

### Exceptions/Errors
- This function assumes that calls to `processPlace`, `processTimeForLocation`, and `processReservation` succeed. Any exceptions or errors would originate from those helper methods. No additional error handling is performed within this function.

### Examples

```cpp
FoodEstablishmentReservation reservation = buildReservation();
FoodEstablishmentReservation processed = extractor.processFoodEstablishmentReservation(reservation);
// The returned reservation now has a normalized reservationFor place and adjusted date/times.
```

```cpp
FoodEstablishmentReservation emptyReservation;
FoodEstablishmentReservation result = extractor.processFoodEstablishmentReservation(emptyReservation);
// Since no reservationFor is present, only reservation-level processing is applied.
```

### Notes
- The input reservation is passed by value so that the function works on a modifiable copy, preventing unintended side-effects on the caller’s object.
- Processing order matters: the place is normalized before the times to ensure that any location-specific timezone/data impacts are applied consistently.
- If `reservationFor` is invalid or missing, only the generic reservation post-processing (via `processReservation`) is executed, preserving the original reservation’s state aside from any overarching cleanup.
```

# processTouristAttractionVisit

```markdown
# `processTouristAttractionVisit`

## Overview
`processTouristAttractionVisit` is a post-processing helper that normalizes the details of a `TouristAttractionVisit`. It maps the embedded tourist attraction information through additional processing, and adjusts arrival/departure timestamps relative to the target attraction, ensuring consistent and enriched visit data before further use.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `visit` | `TouristAttractionVisit` | The visit object whose attraction and timing details require normalization. This object is processed by reference internally (via setter methods) to update its components with enriched data.

## Returns
- **Type**: `TouristAttractionVisit`
- **Description**: Returns a new `TouristAttractionVisit` instance (typically a copy of the input) with:
  - The `touristAttraction` field replaced by the processed result of `processPlace`.
  - Arrival and departure times adjusted via `processTimeForLocation` based on the processed attraction.

## Exceptions/Errors
- There are no explicit exceptions thrown within this function.
- Any errors would be propagated from:
  - `processPlace`, if it throws due to invalid place data.
  - `processTimeForLocation`, if it fails when computing times for the given attraction.
- Ensure the input `visit` contains valid attraction and timestamp data to avoid downstream failures.

## Examples

### Example 1: Normalizing a Standard Visit
```cpp
TouristAttractionVisit visit = buildVisit("Louvre", "2024-04-01T09:00:00", "2024-04-01T12:00:00");
TouristAttractionVisit processed = extractor.processTouristAttractionVisit(visit);
// processed now contains the canonical Louvre attraction reference and localized arrival/departure.
```

### Example 2: Handling a Visit With Legacy Timestamps
```cpp
TouristAttractionVisit legacyVisit = getLegacyVisit("Eiffel Tower", legacyArrival, legacyDeparture);
TouristAttractionVisit normalizedVisit = extractor.processTouristAttractionVisit(legacyVisit);
// The arrival/departure times are adjusted to the expected format/location context.
```

## Notes
- This method assumes that `processPlace` and `processTimeForLocation` handle the heavy lifting of enriching the attraction metadata and normalizing timestamps relative to the provided attraction.
- It is typically used as part of a larger data ingestion pipeline where raw visit records are transformed before persistence or analytics.
- Because the function takes `visit` by value and returns the processed copy, it avoids mutating the original argument while still providing an updated result.
- Internally, it relies on the `visit` setters to update fields; therefore, those setter methods must not have side effects outside the expected behavior.

# processEventReservation

# `processEventReservation`

```cpp
EventReservation ExtractorPostprocessorPrivate::processEventReservation(EventReservation res) const;
```

---

## Overview

The `processEventReservation` method is responsible for post‐processing an `EventReservation` object in two steps:

1. **Event Normalization**  
   If the reservation includes a valid `Event` (via its `reservationFor()` field), the method invokes `processEvent(...)` to normalize or enrich the event object before reassigning it back into the reservation.

2. **Reservation Post‐Processing**  
   Finally, it delegates to the generic `processReservation(...)` routine to perform any additional reservation‐level transformation or validation.

By chaining these operations, `processEventReservation` ensures that both the event and the reservation data are fully processed according to the extractor’s business rules.

---

## Parameters

| Name | Type               | Description                                                                          |
|:-----|:-------------------|:-------------------------------------------------------------------------------------|
| `res`| `EventReservation` | A copy of the reservation to be processed. This object may contain an event reference.|

- **Pass‐by‐value**: The function takes `res` by value to allow in‐place mutation without affecting the caller’s original object.

---

## Returns

| Type                | Description                                                                                     |
|:--------------------|:------------------------------------------------------------------------------------------------|
| `EventReservation`  | The fully processed reservation object. This includes an updated `reservationFor` (if originally valid) and any further changes applied by `processReservation(...)`. |

---

## Exceptions

This function does **not** throw exceptions of its own, but the following may propagate:

| Source                                 | Exception Type                          | Conditions                                                                           |
|:---------------------------------------|:----------------------------------------|:-------------------------------------------------------------------------------------|
| `reservationFor().value<Event>()`      | `std::bad_variant_access` / `std::logic_error` | If the optional/variant-like wrapper does not actually contain an `Event`.           |
| `processEvent(...)`                    | (implementation-specific)                | Any exception thrown during event normalization (e.g., validation or I/O errors).    |
| `processReservation(...)`              | (implementation-specific)                | Any exception thrown during reservation post‐processing.                             |

> **Tip:** Always ensure that `res.reservationFor().isValid()` returns `true` before calling `.value<Event>()` to avoid undefined behavior or exceptions.

---

## Examples

### Example 1: Simple Event Reservation Pipeline

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "Schema/Event.h"
#include "Schema/EventReservation.h"

void runReservationProcessing() {
    ExtractorPostprocessorPrivate processor;
    EventReservation rawRes = /* ... obtain a raw reservation ... */;

    // Post-process the reservation (normalizes event & applies additional rules)
    EventReservation finalizedRes = processor.processEventReservation(rawRes);

    // finalizedRes now contains the normalized event and any extra reservation adjustments
    saveReservation(finalizedRes);
}
```

### Example 2: Skipping Uninitialized Events

```cpp
#include "ExtractorPostprocessorPrivate.h"
#include "Schema/EventReservation.h"

void exampleSkipInvalidEvent() {
    ExtractorPostprocessorPrivate processor;

    // Create a reservation without an associated event
    EventReservation noEventRes;
    // noEventRes.reservationFor().isValid() == false

    // processEventReservation will only run processReservation & leave reservationFor untouched
    EventReservation result = processor.processEventReservation(noEventRes);

    assert(!result.reservationFor().isValid());
    // Further code can handle a reservation with no event accordingly
}
```

---

## Notes

- **Immutable Member Function**  
  The method is marked `const` because it does not modify the state of `ExtractorPostprocessorPrivate` itself; it only transforms the input `EventReservation` argument.

- **Pass‐by‐Value for Safety**  
  Taking `res` by value allows safe in‐place updates (via `setReservationFor`) while preserving the original object passed by the caller.

- **Two‐Stage Processing**  
  1. **Event Stage**: Checks for a valid `Event` and applies `processEvent(...)`.  
  2. **Reservation Stage**: Delegates to `processReservation(...)` for any generic reservation enhancements (e.g., adding metadata, enforcing business constraints).

- **Error Handling**  
  Make sure the upstream code handles or logs exceptions from `processEvent` and `processReservation` according to your application’s error‐reporting policy.

---

*End of Documentation*

# processEvent

```markdown
# `processEvent`

## Overview
`processEvent` performs post-processing on an `KItinerary::Event` object by cleaning up textual fields, normalizing location representations, and ensuring date/time values are interpreted within the correct geographic context. The function standardizes the event name, converts any embedded postal address into a proper `Place`, refines the `Place` object itself, and reprocesses start, end, and door times with the associated location to capture accurate time zones.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `event` | `KItinerary::Event` | The event instance to be normalized and enriched. This object is passed by value and updated before being returned. |

## Returns
| Type | Description |
| ---- | ----------- |
| `KItinerary::Event` | The normalized and post-processed copy of the input event, with a cleaned name, location normalized to a `Place`, and date/time fields adjusted according to the place's timezone context. |

## Exceptions/Errors
- No explicit exceptions are thrown by this method. Underlying processing (e.g., `processPlace`, `processTimeForLocation`) may rely on their own guarantees and should handle internal errors appropriately.

## Examples

### Example 1: Normalizing event name and postal address location
```cpp
KItinerary::Event rawEvent;
rawEvent.setName("  Summer Concert  ");
rawEvent.setLocation(PostalAddress{/* ... */});
auto cleanEvent = extractor.processEvent(rawEvent);
// cleanEvent.name() no longer contains surrounding whitespace
// Location is now represented as a Place, with processed dates/time if available
```

### Example 2: Adjusting event times for a known Place
```cpp
KItinerary::Event eventWithPlace;
eventWithPlace.setLocation(Place{/* already populated */});
eventWithPlace.setStartDate(QDateTime::fromString("2024-06-15T20:00:00", Qt::ISODate));
eventWithPlace.setEndDate(QDateTime::fromString("2024-06-15T22:00:00", Qt::ISODate));

auto postprocessed = extractor.processEvent(eventWithPlace);
// The event's start/end/door times are reinterpreted via processTimeForLocation to respect the place's timezone.
```

## Notes
- The name is cleaned using `StringUtil::clean`, removing extraneous whitespace and normalizing the text.
- If the incoming location is a `PostalAddress`, it is wrapped in a `Place` so downstream processing always works with `Place` objects.
- `processPlace` is invoked on every `Place` location to apply further normalization or enrichment (e.g., geocoding or normalization of address components).
- `processTimeForLocation` ensures that date/time fields take into account the timezone information inferred from the `Place` location, preserving temporal accuracy across regions.
- The method operates on a copy of the event to avoid mutating the caller’s object directly, returning the post-processed version instead.

# processCurrency

# `processCurrency`

---

## Overview

`processCurrency` is a utility function that validates and normalizes a currency code represented as a `QString`. It ensures the input string:

1. Is exactly **3 characters** long.
2. Contains only **uppercase** letters (e.g., `"USD"`, `"EUR"`, `"JPY"`).

If the input fails these criteria, the function returns an empty `QString`. Otherwise, it returns the original 3‑letter currency code unmodified.

---

## Function Signature

```cpp
static QString processCurrency(const QString &currency);
```

---

## Parameters

| Name       | Type      | Description                                                                                 |
|------------|-----------|---------------------------------------------------------------------------------------------|
| `currency` | `QString` | The candidate currency code. Must be exactly three uppercase letters, according to ISO 4217. |

---

## Returns

| Type      | Description                                                                                                        |
|-----------|--------------------------------------------------------------------------------------------------------------------|
| `QString` | - A valid 3‑letter uppercase currency code (same as the input) if validation succeeds.<br>- An empty `QString` if validation fails. |

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- Invalid inputs (wrong length or non-uppercase characters) are indicated by returning an empty `QString` (`QString()`).

---

## Examples

### Example 1: Valid Currency Code

```cpp
#include <QString>
#include <QDebug>

// ...

QString code = "USD";
QString result = processCurrency(code);

if (!result.isEmpty()) {
    qDebug() << "Valid currency code:" << result;  // Output: "Valid currency code: USD"
} else {
    qDebug() << "Invalid currency code!";
}
```

### Example 2: Invalid Currency Code (Wrong Length)

```cpp
#include <QString>
#include <QDebug>

// ...

QString code = "EURO";
QString result = processCurrency(code);

qDebug() << result.isEmpty();  // Output: true
```

### Example 3: Invalid Currency Code (Lowercase Letters)

```cpp
#include <QString>
#include <QDebug>

// ...

QString code = "usd";
QString result = processCurrency(code);

if (result.isEmpty()) {
    qDebug() << "Error: Currency code must be 3 uppercase letters.";  
    // Output: "Error: Currency code must be 3 uppercase letters."
}
```

---

## Notes

- **ISO 4217 Compliance**: This function only checks format (length and case). It does **not** verify that the code actually exists in the ISO 4217 list.
- **Performance**: The implementation uses `std::all_of` with a small fixed-size input (3 characters), so the overhead is negligible.
- **Thread Safety**: As a pure function with no shared state, `processCurrency` is thread-safe.
- **Return-by-Value**: Returning a `QString` by value is efficient in Qt (due to implicit sharing).
- **Edge Cases**:
  - Empty or null `QString` → returns empty.
  - Non-letter characters (digits, symbols) → returns empty.

---

*End of Documentation*

# processTicket

# `processTicket`

---

## Overview
`processTicket` is a post-processing helper that normalizes the individual components of a `Ticket` object. It is designed to be used within the `ExtractorPostprocessorPrivate` class to apply consistent formatting rules before a ticket is stored or displayed. The function performs the following steps:

1. **Cleans the passenger name** using `StringUtil::clean`, which removes leading/trailing whitespace and fixes common formatting issues.
2. **Standardizes the ticket number** by calling `simplified()` to collapse consecutive whitespace into a single space.
3. **Processes related entities** (`underName`, `ticketedSeat`, `priceCurrency`) through dedicated helper functions (`processPerson`, `processSeat`, `processCurrency`) to validate and normalize their data.

The function accepts a `Ticket` by value, mutates the copy, and returns the processed ticket.

---

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `ticket` | `Ticket` | A `Ticket` instance representing passenger information; it is passed by value, so the original object remains unchanged. The function applies normalization steps to the components of this copy. |

---

## Returns

| Type | Description |
|------|-------------|
| `Ticket` | The sanitized/normalized ticket with updated `name`, `ticketNumber`, `underName`, `ticketedSeat`, and `priceCurrency` fields. |

---

## Exceptions / Errors
- The function does not throw exceptions.
- Any invalid data in the nested fields is handled by their respective processors (`processPerson`, `processSeat`, `processCurrency`). For example, `processCurrency` returns an empty `QString` for invalid currency codes instead of raising errors.

---

## Examples

### Example 1: Normalizing a Simple Ticket
```cpp
Ticket original;
original.setName("  john  doe ");
original.setTicketNumber("  999  12345 ");
original.setUnderName(Person("  Smith "));
original.setTicketedSeat(Seat(" 12A "));
original.setPriceCurrency("usd");

Ticket normalized = ExtractorPostprocessorPrivate::processTicket(original);
// normalized.name()          -> "john doe"
// normalized.ticketNumber()  -> "999 12345"
// normalized.priceCurrency() -> ""        (because "usd" is not uppercase)
// other fields are processed by their respective helpers
```

### Example 2: Ensuring Valid Currency Codes
```cpp
Ticket ticket;
ticket.setName("Jane Q. Public");
ticket.setTicketNumber("ABC123");
ticket.setPriceCurrency("EUR");

Ticket processed = ExtractorPostprocessorPrivate::processTicket(ticket);
if (!processed.priceCurrency().isEmpty()) {
    // Proceed with downstream logic because currency is valid
}
```

---

## Notes
- **Immutability Concern**: The ticket is passed by value; callers must capture the returned `Ticket` to persist changes.
- **Helper Delegation**: `processPerson`, `processSeat`, and `processCurrency` encapsulate their own validation/normalization logic, allowing `processTicket` to remain concise.
- **String Normalization**: `StringUtil::clean` and `QString::simplified()` ensure consistent naming and ticket number formatting by trimming whitespace and collapsing repeated spaces.
- **Currency Handling**: If the currency code is invalid (e.g., wrong length or lowercase), `processCurrency` returns an empty string, which becomes the ticket’s `priceCurrency`. Downstream code should handle this scenario appropriately.

# processProgramMembership

# `processProgramMembership`

## Overview
`processProgramMembership` is a post-processing helper used to sanitize and normalize `ProgramMembership` instances, ensuring the stored program name is free from empty or invalid entries and that the associated member data is processed. It removes entries that lack meaningful program names (e.g., entries containing only whitespace or dummy data) and delegates further person-specific normalization to `processPerson`.

## Parameters
- `ProgramMembership program`: The `ProgramMembership` instance that requires normalization. It is passed by value so that modifications are applied to a copy, avoiding side effects on the caller’s original object.

## Returns
- `ProgramMembership`: The processed `ProgramMembership` instance with a cleaned-up `programName` and a normalized member via `processPerson`.

## Exceptions / Errors
- **None**: This function does not throw exceptions explicitly. It operates under the assumption that `ProgramMembership` and related methods (`programName()`, `setProgramName()`, `member()`, etc.) behave correctly and do not signal errors.

## Examples

### Example 1: Cleaning an empty dummy program name
```cpp
ProgramMembership membership;
membership.setProgramName("----"); // placeholder data, no letters
membership.setMember(person);

ProgramMembership cleaned = extractor.processProgramMembership(membership);
// cleaned.programName() is now an empty QString (and not just whitespace)
```

### Example 2: Normalizing whitespace
```cpp
ProgramMembership membership;
membership.setProgramName("  Loyalty Program  ");
membership.setMember(rawPersonData);

ProgramMembership normalized = extractor.processProgramMembership(membership);
// normalized.programName() == "Loyalty Program"
// normalized.member() is processed via processPerson(rawPersonData)
```

## Notes
- The routine first checks whether the current `programName` contains any alphabetic characters. If not, it clears the name to avoid nonsensical dummy entries that may appear in certain scraped datasets.
- After removing dummy names, it simplifies the name (trimming whitespace and collapsing consecutive spaces).
- There is an additional safeguard against empty but non-null names, which can arise from JSON-LD or Microdata feeds, by explicitly setting such names to a null `QString`.
- `processPerson` is invoked on the member portion of the `ProgramMembership` to ensure nested person data undergoes the same normalization pipeline.

# processSeat

# `processSeat`

## Overview

The `processSeat` method performs simple post‐processing on a `Seat` object by normalizing its textual fields. Specifically, it trims leading/trailing whitespace and collapses consecutive internal spaces for each of the seat’s attributes: section, row, number, and seating type. This ensures that all seat-related strings are in a clean, consistent format before further use (e.g., display, storage, or comparison).

---

## Declaration

```cpp
// In ExtractorPostprocessorPrivate (private helper)
Seat ExtractorPostprocessorPrivate::processSeat(Seat seat) const;
```

---

## Parameters

| Name | Type   | Description                                                       |
| ---- | ------ | ----------------------------------------------------------------- |
| `seat` | `Seat` | The `Seat` object to be post‐processed. Passed by value so that the original remains unmodified. |

---

## Returns

| Type   | Description                                                                           |
| ------ | ------------------------------------------------------------------------------------- |
| `Seat` | A new `Seat` instance in which `seatSection`, `seatRow`, `seatNumber`, and `seatingType` have all been normalized via `QString::simplified()`. |

---

## Exceptions / Errors

This method does not throw exceptions or report errors directly. It assumes that the incoming `Seat` object is valid. Any issues with invalid or empty fields should be handled by callers prior to invoking `processSeat`.

---

## Examples

### Example 1: Basic Usage in Post‐Processing Pipeline

```cpp
#include "seat.h"
#include "extractorpostprocessor_p.h"

void someFunction() {
    // Original seat data (possibly read from OCR or a CSV file)
    Seat rawSeat;
    rawSeat.setSeatSection("  Orchestra  ");
    rawSeat.setSeatRow("  A   ");
    rawSeat.setSeatNumber("  12  ");
    rawSeat.setSeatingType(" Premium Lounge   ");

    // Normalize whitespace and formatting
    ExtractorPostprocessorPrivate postprocessor;
    Seat cleanSeat = postprocessor.processSeat(rawSeat);

    // cleanSeat fields are now:
    //   section = "Orchestra"
    //   row     = "A"
    //   number  = "12"
    //   type    = "Premium Lounge"
}
```

### Example 2: Chaining with Further Validation

```cpp
#include "seatvalidator.h"
#include "extractorpostprocessor_p.h"

void validateAndStoreSeat(Seat inputSeat) {
    ExtractorPostprocessorPrivate postprocessor;
    Seat normalized = postprocessor.processSeat(inputSeat);

    // Further validate the cleaned data
    if (!SeatValidator::isValid(normalized)) {
        qWarning() << "Invalid seat specification:" << normalized;
        return;
    }

    // Proceed to store or display the seat
    storeSeatInDatabase(normalized);
}
```

---

## Notes

- **Use of `QString::simplified()`**  
  Each setter invocation uses `simplified()`, which:
  1. Removes leading/trailing whitespace.
  2. Replaces any sequence of internal whitespace (spaces, tabs, line breaks) with a single space.

- **Immutable Input**  
  Passing `Seat` by value guards the original object from mutation. Any un‑sanitized `Seat` data remains available if needed.

- **Performance Considerations**  
  For large-scale batch processing, avoid unnecessary copies by considering alternative overloads (e.g., a non‐const reference variant) if profiling shows a bottleneck.

- **Error Handling**  
  This method does not validate semantic correctness (e.g., row “Z” out of range). It solely focuses on text normalization. Upstream or downstream components should enforce business rules.

- **Thread Safety**  
  The method itself is reentrant and thread-safe as it operates only on its local copy of `Seat` and does not modify shared state.

---

*End of `processSeat` documentation.*

# processReservation

# `processReservation`

---

## Overview

`processReservation` is a template helper method in `ExtractorPostprocessorPrivate` that normalizes and sanitizes a **Reservation‑like** object (denoted by template parameter `T`). The routine applies a sequence of post‑processing steps to ensure consistency across nested fields (e.g., person names, actions, currency codes, program memberships) and to eliminate redundant information between a reservation and its associated ticket.

Key post‑processing steps include:

1. **Person Normalization**  
   Cleans up the `underName` (`Person`) via `processPerson`.

2. **Action Normalization**  
   Normalizes the potential actions (`Action` list) via `processActions`.

3. **Reservation Number Simplification**  
   Collapses extra whitespace in the reservation number.

4. **Program Membership Cleanup**  
   Sanitizes any program membership entries via `processProgramMembership`.

5. **Currency Validation**  
   Validates and normalizes the reservation’s currency code via `processCurrency`.

6. **Ticket–Reservation Deduplication** (if a `Ticket` is present)  
   - Moves `underName` from the `Ticket` to the `Reservation` if the reservation lacks it.  
   - Removes duplicate `underName`, `priceCurrency`, `totalPrice`, and `ticketNumber` from the ticket when they match the reservation, preventing redundant data.  
   - Finally, re‑processes the cleaned ticket via `processTicket`.

---

## Function Signature

```cpp
template <typename T>
T ExtractorPostprocessorPrivate::processReservation(T res) const;
```

---

## Template Parameter

| Name | Requirements                                                                                             |
|------|----------------------------------------------------------------------------------------------------------|
| `T`  | A type representing a reservation-like object that supports the following methods:<br>  • `underName()`, `setUnderName(Person)`<br>  • `potentialAction()`, `setPotentialAction(...)`<br>  • `reservationNumber()`, `setReservationNumber(...)`<br>  • `programMembershipUsed()`, `setProgramMembershipUsed(...)`<br>  • `priceCurrency()`, `setPriceCurrency(...)`<br>  • `reservedTicket()`, `setReservedTicket(...)`<br>  • `totalPrice()`, `setTotalPrice(...)` |

---

## Parameters

| Name | Type | Description                                                    |
|------|------|----------------------------------------------------------------|
| `res` | `T` | A **by‑value** reservation object to be normalized. The copy is mutated and returned. |

---

## Returns

| Type | Description |
|------|-------------|
| `T`   | The normalized reservation object, with cleaned nested fields and deduplicated ticket data. |

---

## Exceptions / Errors

- This function **does not** throw exceptions.
- All invalid or empty data conditions are handled gracefully by downstream helpers (e.g., `processCurrency` returns an empty `QString` for invalid codes).

---

## Examples

### Example 1: Basic Reservation Normalization

```cpp
#include <QDebug>

// Assume Person, Reservation classes and ExtractorPostprocessorPrivate are in scope
ExtractorPostprocessorPrivate processor;

Reservation raw;
raw.setUnderName(Person("  alice   smith  "));
raw.setPotentialAction({ /* ... some raw Action objects ... */ });
raw.setReservationNumber("  ABC 123   ");
raw.setProgramMembershipUsed({ /* raw ProgramMembership entries */ });
raw.setPriceCurrency("EUR");

Reservation cleaned = processor.processReservation(raw);

qDebug() << "UnderName:" << cleaned.underName().name();
// Output: "UnderName: alice smith"

qDebug() << "ReservationNumber:" << cleaned.reservationNumber();
// Output: "ReservationNumber: ABC 123"
```

---

### Example 2: Reservation with Embedded Ticket Deduplication

```cpp
#include <QDebug>

ExtractorPostprocessorPrivate processor;

// Create a Ticket that duplicates some Reservation fields:
Ticket ticket;
ticket.setUnderName(Person("John Doe"));
ticket.setPriceCurrency("USD");
ticket.setTotalPrice(150.0);
ticket.setTicketNumber("TCK-456");

// Create a Reservation lacking an underName, but otherwise matching:
Reservation booking;
booking.setUnderName(Person());              // empty
booking.setReservationNumber("TCK-456");
booking.setPriceCurrency("USD");
booking.setTotalPrice(150.0);
booking.setReservedTicket(QVariant::fromValue(ticket));

Reservation result = processor.processReservation(booking);

// The reservation should now inherit the ticket's underName:
qDebug() << "Reservation UnderName:" 
         << result.underName().name();        // "John Doe"

// The embedded ticket should have these fields cleared to avoid duplication:
Ticket cleanedTicket = result.reservedTicket().value<Ticket>();
qDebug() << "Ticket UnderName empty? " 
         << cleanedTicket.underName().isEmpty();      // true
qDebug() << "Ticket PriceCurrency empty? " 
         << cleanedTicket.priceCurrency().isEmpty();  // true
qDebug() << "Ticket TotalPrice isNaN? " 
         << std::isnan(cleanedTicket.totalPrice());   // true
```

---

## Notes

- **Pass‑by‑Value Semantics**  
  The reservation `res` is passed by value. Callers **must** capture the returned object to observe any changes.
- **Helper Functions**  
  This method relies on the following post‑processors to handle deeper normalization:
  - `processPerson(...)`
  - `processActions(...)`
  - `processProgramMembership(...)`
  - `processCurrency(...)`
  - `processTicket(...)`
- **Whitespace & Formatting**  
  - `QString::simplified()` collapses multiple spaces and trims text.  
  - `std::isnan` is used to detect and reset duplicate `totalPrice` in embedded tickets.
- **No-op on Absent Ticket**  
  If the reservation’s `reservedTicket()` does not hold a `Ticket`, the ticket‑deduplication block is skipped.
- **Thread Safety**  
  Purely functional helpers and local copies ensure that `processReservation` is thread‑safe as long as the underlying data types are themselves thread‑safe.

---

*End of `processReservation` Documentation*

# isSeparator

# `isSeparator`

Determines whether a given `QChar` represents a separator character (specifically, a space `' '` or a forward slash `'/'`).

---

## Overview

The static function `isSeparator` is a utility routine intended for quick identification of delimiter characters in text parsing routines. It returns `true` if the input character is either a space (`' '`) or a forward slash (`'/'`), and `false` otherwise. This can be useful when tokenizing or splitting strings on those delimiters.

---

## Function Signature

```cpp
static bool isSeparator(QChar c);
```

---

## Parameters

| Name | Type   | Description                                           |
|:----:|:------:|:------------------------------------------------------|
| `c`  | `QChar`| The character to be tested.                           |

---

## Returns

| Type    | Description                                                                 |
|:-------:|:----------------------------------------------------------------------------|
| `bool`  | `true` if `c` is a space (`' '`) or a forward slash (`'/'`); otherwise `false`. |

---

## Exceptions / Errors

This function does not throw exceptions and has no error conditions. It performs a simple comparison and returns a boolean result.

---

## Examples

### Example 1: Splitting a string on spaces and slashes

```cpp
#include <QString>
#include <QList>
#include <QDebug>

// Assume isSeparator is a static member of TextUtils
// static bool TextUtils::isSeparator(QChar c);

QList<QString> splitOnSeparators(const QString& input) {
    QList<QString> tokens;
    QString current;

    for (QChar ch : input) {
        if (TextUtils::isSeparator(ch)) {
            if (!current.isEmpty()) {
                tokens.append(current);
                current.clear();
            }
        } else {
            current.append(ch);
        }
    }
    if (!current.isEmpty())
        tokens.append(current);

    return tokens;
}

int main() {
    QString data = "apple/orange banana/kiwi";
    auto parts = splitOnSeparators(data);
    qDebug() << parts;
    // Output: ("apple", "orange", "banana", "kiwi")
    return 0;
}
```

---

### Example 2: Validating user input characters

```cpp
#include <QDebug>
#include <QtGlobal>

// Standalone usage if isSeparator is in the global namespace
// static bool isSeparator(QChar c);

bool containsOnlyWords(const QString& text) {
    for (QChar ch : text) {
        if (isSeparator(ch)) {
            // allow separators
            continue;
        }
        if (!ch.isLetter()) {
            // reject if not a letter
            return false;
        }
    }
    return true;
}

int main() {
    QString a = "Hello World";
    QString b = "Hello/World";
    QString c = "Hello123";

    qDebug() << containsOnlyWords(a); // true  (space is allowed separator)
    qDebug() << containsOnlyWords(b); // true  (slash is allowed separator)
    qDebug() << containsOnlyWords(c); // false (digits not allowed)
    return 0;
}
```

---

## Notes

- The function uses `QLatin1Char` to compare against literal characters `' '` and `'/'`, which avoids constructing a full `QChar` from UTF‑16 and can yield a minor performance benefit.
- Being `static`, `isSeparator` can be invoked without an object instance (e.g., `MyClass::isSeparator(ch)`).
- This routine is simple and has **O(1)** time complexity per character.
- No locale or Unicode considerations are taken into account beyond the ASCII space and slash. If additional separator characters (e.g., tabs, newlines) are required, the implementation should be extended accordingly.

# simplifyNamePart

# simplifyNamePart

A utility function to normalize a single “word” or segment of a personal name by trimming extra whitespace and removing common name prefixes (e.g. “von”, “de”, “van”, “jr”) when they appear as a distinct part at the beginning or end.

---

## Function Signature

```cpp
static QString simplifyNamePart(QString n);
```

---

## Overview

`simplifyNamePart` takes a `QString` representing one part of a name, performs basic whitespace simplification, and strips off any recognized name‐prefix that appears at the start or end (provided it is separated from the remainder by a space or slash). This helps in normalizing name components for display, sorting, or comparison.

---

## Parameters

| Name | Type      | Description |
|:----:|:---------:|:-----------:|
| `n`  | `QString` | The input string to simplify. May contain extra spaces, tabs (converted by `simplified()`), or common name prefixes at its edges. |

---

## Returns

| Type      | Description |
|:---------:|:-----------:|
| `QString` | The simplified string: trimmed, internal‐whitespace‐collapsed, with a leading or trailing name prefix removed if detected. If no prefix is matched, returns the trimmed/collapsed original. |

---

## Dependencies

| Name           | Description |
|:---------------|:------------|
| `name_prefixes`| A static array of C‐strings listing the prefixes to strip (e.g. `"von"`, `"van"`, `"de"`, `"jr"`, `"sr"`, …). |
| `isSeparator`  | Helper that returns `true` if a character is a valid separator (space `' '` or slash `'/'`). |

For details on `isSeparator`, see [Dependency Documentation](#dependency-documentation).

---

## Exceptions / Errors

This function does **not** throw exceptions. It safely handles empty or very short strings by simply returning the simplified input.

---

## Examples

### Example 1: Removing a leading prefix

```cpp
QString name = "  von Goethe  ";
QString simplified = simplifyNamePart(name);
// simplified == "Goethe"
```

### Example 2: Removing a trailing prefix (with slash)

```cpp
// Suppose name_prefixes contains "jr" among others
QString name = "Martin Luther Jr/";
QString simplified = simplifyNamePart(name);
// simplified == "Martin Luther"
```

### Example 3: No prefix to remove

```cpp
QString name = "Alice";
QString simplified = simplifyNamePart(name);
// simplified == "Alice"
```

---

## Notes

1. **Whitespace Simplification**  
   The call to `QString::simplified()` collapses runs of whitespace (spaces, tabs, newlines) into single spaces and trims leading/trailing whitespace.

2. **Prefix Matching**  
   The function loops over each entry in `name_prefixes`. For each prefix:
   - If the string **starts** with that prefix (case‐insensitive) **and** the next character is a separator, it returns the substring after `prefix + separator`.
   - Else if the string **ends** with that prefix (case‐insensitive) **and** the character before it is a separator, it returns the substring before `separator + prefix`.

3. **Separator Definition**  
   A separator is defined as either a space (`' '`) or a slash (`'/'`), as determined by `isSeparator(QChar)`.

4. **First‐Match Behavior**  
   Only the first matching prefix (in the order given by `name_prefixes`) is stripped. If multiple prefixes apply, later ones are ignored.

5. **Complexity**  
   Let *N* = input length, *P* = number of prefixes, and *L* = average prefix length.  
   - `simplified()` runs in O(*N*).  
   - The subsequent loop does at most *P* prefix checks, each O(*L*) + boundary checks.  
   Overall O(*N* + P·L), which is fast for typical name‑prefix lists.

---

## Dependency Documentation

### `isSeparator`

Determines whether a given `QChar` represents a separator character (specifically, a space `' '` or a forward slash `'/'`).

```cpp
static bool isSeparator(QChar c);
```

| Parameter | Type   | Description                                 |
|:---------:|:------:|:--------------------------------------------|
| `c`       | `QChar`| The character to be tested.                 |

| Returns | Description                                           |
|:-------:|:------------------------------------------------------|
| `bool`  | `true` if `c` is a space (`' '`) or slash (`'/'`); otherwise `false`. |
- This function never throws and has constant (O(1)) time complexity per character check.

# processPerson

# `processPerson`

```cpp
KItinerary::Person ExtractorPostprocessorPrivate::processPerson(KItinerary::Person person) const
```

---

## Overview

`processPerson` takes a `KItinerary::Person` object, normalizes its individual name components (full name, family name, given name) by applying whitespace/prefix simplification, and ensures that the full name (`name`) is properly populated when it is empty or redundant. The returned `Person` instance has all name fields sanitized and, if necessary, reconstructed from the given and family name parts.

Under the hood, `processPerson` uses the utility function [`simplifyNamePart`](#simplifyNamePart) to:

- Trim and collapse extra whitespace.
- Remove common name prefixes (e.g. “von”, “de”, “jr”) at the start or end of a name part.

If the (simplified) full name is empty or exactly the same as one of the name parts, and **both** the family name and given name are non‑empty, the method will set the full name to `"〈givenName〉 〈familyName〉"`.

---

## Parameters

| Name     | Type                      | Description                                                                                           |
|:--------:|:-------------------------:|:------------------------------------------------------------------------------------------------------|
| `person` | `KItinerary::Person`      | A copy of the `Person` object whose name fields (`name`, `familyName`, `givenName`) will be processed. |

---

## Returns

| Type                   | Description                                                                                           |
|:----------------------:|:------------------------------------------------------------------------------------------------------|
| `KItinerary::Person`   | The input `Person` (by value) with its name fields normalized. If the original `name` was missing or redundant, it may be reconstructed from the given and family names. |

---

## Exceptions / Errors

This function is **no‑throw** under normal circumstances:

- It only invokes `QString` and `QLatin1Char` operations, which do not throw exceptions.
- `simplifyNamePart` itself never throws.
- The `KItinerary::Person` setter calls (`setName`, `setFamilyName`, `setGivenName`) are assumed to be non‑throwing.

---

## Examples

### Example 1: Simplifying prefixes and whitespace

```cpp
#include <KItinerary/Person>
#include "extractorpostprocessordata_p.h"  // for ExtractorPostprocessorPrivate

// Imagine simplifyNamePart strips "von" and collapses whitespace
KItinerary::Person p;
p.setName("  von Goethe  ");
p.setGivenName(" Johann  ");
p.setFamilyName("von  Goethe Jr");

ExtractorPostprocessorPrivate processor;
auto result = processor.processPerson(p);

// After processing:
// result.name()       == "Johann Goethe"
// result.givenName()  == "Johann"
// result.familyName() == "Goethe"
```

### Example 2: Reconstructing the full name when name is empty

```cpp
#include <KItinerary/Person>
#include "extractorpostprocessordata_p.h"

KItinerary::Person p;
p.setName("");                  // empty full name
p.setGivenName("Alice");
p.setFamilyName("Smith");

ExtractorPostprocessorPrivate processor;
auto result = processor.processPerson(p);

// Since name() was empty and both givenName/familyName are present,
// result.name() == "Alice Smith"
```

### Example 3: Leaving a custom full name untouched

```cpp
#include <KItinerary/Person>
#include "extractorpostprocessordata_p.h"

KItinerary::Person p;
p.setName("Dr. Marie Curie");   // a custom full name
p.setGivenName("Marie");
p.setFamilyName("Curie");

ExtractorPostprocessorPrivate processor;
auto result = processor.processPerson(p);

// prefix "Dr." is not stripped by simplifyNamePart (not in prefix list):
// result.name() still == "Dr. Marie Curie"
// result.givenName() == "Marie"
// result.familyName() == "Curie"
```

---

## Notes

1. **Name‐part Simplification**  
   Each of the three name components (`name`, `familyName`, `givenName`) is passed through `simplifyNamePart`, which:
   - Calls `QString::simplified()` to collapse multiple whitespace characters into a single space and trim edges.
   - Strips off recognized prefixes (e.g. “von”, “de”, “jr”, etc.) if they appear at the start or end of the string (with a space or slash separator).

2. **Full‐name Reconstruction**  
   After simplification, if **all** of the following hold:
   - The `name` field is empty **OR** equals exactly the simplified `givenName` **OR** equals exactly the simplified `familyName`.
   - **AND** both `givenName` and `familyName` are non‑empty.
   
   then `name` is reset to `<givenName> + ' ' + <familyName>`.

3. **Copy‐and‑Return Semantics**  
   The method accepts its `Person` argument by value, mutates the copy, and returns it. Original callers’ objects remain unaffected unless they assign the returned value.

4. **Const Correctness**  
   `processPerson` is a `const` member of `ExtractorPostprocessorPrivate`; it does not modify any of the object’s internal state beyond processing the provided `Person`.

---

<a name="simplifyNamePart"></a>
### See Also

- **simplifyNamePart**  
  A utility function for trimming, simplifying, and stripping name prefixes from individual name segments.  
  _(Refer to its standalone documentation for details on prefix lists, separators, and behavior.)_

--- End of Documentation ---

# processAddress

# `processAddress`

```cpp
PostalAddress ExtractorPostprocessorPrivate::processAddress(
    PostalAddress addr,
    const QString &phoneNumber,
    const GeoCoordinates &geo
);
```

---

## Overview

`processAddress` takes a raw `PostalAddress` object along with optional phone number and geographic coordinates, then applies a series of normalization and country‐resolution steps to produce a clean, fully‐parsed address. In particular, this function:

- Simplifies whitespace in all textual fields.
- Converts any country names or ISO‑3 codes into ISO 3166‑1 alpha‑2 codes (uppercased).
- Attempts to recover the country from a provided phone number.
- Attempts to recover the country from provided geographic coordinates.
- Finally invokes an `AddressParser` (with a locale-based fallback country) to re-parse and refine the address components.

---

## Parameters

| Name         | Type                       | Description                                                                                                                                          |
|--------------|----------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `addr`       | `PostalAddress`            | The address object to normalize. Contains fields such as street, postal code, locality, region, and country.                                        |
| `phoneNumber`| `const QString &`          | An optional phone number (e.g. `"+1‑202‑555‑0156"`). Used to infer the country code if the address’s country is missing or not a valid ISO alpha‑2.   |
| `geo`        | `const GeoCoordinates &`   | Optional latitude/longitude coordinates. Used to infer the country if phone‑based inference fails or is not provided.                                 |

---

## Returns

**Type:** `PostalAddress`

Returns a new `PostalAddress` instance whose fields have been normalized, with a best‑effort ISO 3166‑1 alpha‑2 country code assigned and address components re-parsed by `AddressParser`.

---

## Exceptions / Errors

This function itself does not explicitly throw exceptions. However, it may propagate errors or throw exceptions from the underlying libraries:

- **`KCountry` lookups** (`fromAlpha3`, `fromName`, `fromLocation`) may assert or throw if given invalid data.
- **`PhoneNumberUtil::GetInstance()`** or `AddressParser` may throw in exceptional circumstances (e.g., library initialization failures).

In typical use, country lookups and phone parsing failures are handled gracefully, falling back to secondary methods (name lookup, geo lookup, locale fallback).

---

## Examples

### Example 1: Normalizing a European address with an ISO 3‑letter country code

```cpp
#include <GeoCoordinates>
#include <QString>
#include "PostalAddress.h"
#include "ExtractorPostprocessorPrivate.h"

int main()
{
    // Raw address from a third‑party source using ISO 3166‑1 alpha‑3 ("DEU")
    PostalAddress raw;
    raw.setStreetAddress("Unter den Linden 77");
    raw.setPostalCode("10117");
    raw.setAddressLocality("Berlin");
    raw.setAddressRegion("Berlin");
    raw.setAddressCountry("DEU");  // ISO 3166‑1 alpha‑3

    QString phone;                 // No phone number available
    GeoCoordinates coords(52.5170365, 13.3888599);  // Berlin, Germany

    ExtractorPostprocessorPrivate pp;
    PostalAddress clean = pp.processAddress(raw, phone, coords);

    // Result: clean.addressCountry() == "DE"
    // AddressParser will have split components if needed
}
```

### Example 2: Recovering country from phone number for a US address

```cpp
#include <GeoCoordinates>
#include <QString>
#include "PostalAddress.h"
#include "ExtractorPostprocessorPrivate.h"

int main()
{
    // Raw address missing the country
    PostalAddress raw;
    raw.setStreetAddress("1600 Amphitheatre Parkway");
    raw.setPostalCode("94043");
    raw.setAddressLocality("Mountain View");
    raw.setAddressRegion("CA");
    raw.setAddressCountry("");    // No country

    QString phone = "+1 650-253-0000";  // Googleplex phone number
    GeoCoordinates invalidGeo;          // Empty / invalid coords

    ExtractorPostprocessorPrivate pp;
    PostalAddress clean = pp.processAddress(raw, phone, invalidGeo);

    // Result: clean.addressCountry() == "US"
    // All whitespace-collapsed; fields simplified
}
```

---

## Notes

1. **Country Code Normalization**  
   - If `addr.addressCountry()` length is > 2, tries:
     1. ISO 3166‑1 alpha‑3 → alpha‑2 (e.g. `"DEU"` → `"DE"`).
     2. Full country name → alpha‑2 (e.g. `"Germany"` → `"DE"`).
   - If the result is 2 letters, it is uppercased.

2. **Whitespace Simplification**  
   - All textual fields (`streetAddress`, `postalCode`, `addressLocality`, `addressRegion`, `addressCountry`) are “simplified” (leading/trailing spaces removed; internal runs of whitespace collapsed to single spaces).

3. **Phone‑based Country Recovery** *(requires `HAVE_PHONENUMBER`)*  
   - Uses `i18n::phonenumbers::PhoneNumberUtil` to parse international phone formats.
   - Falls back to “ZZ” (unknown region) if parsing fails.

4. **Geolocation‑based Country Recovery**  
   - If still no valid alpha‑2 country, falls back to `KCountry::fromLocation(latitude, longitude)`.

5. **Final Parsing**  
   - An `AddressParser` is configured with a fallback country determined by `QLocale().territory()`.
   - The parser may split street numbers, unit designators, and other subfields as needed.

6. **Thread Safety**  
   - Dependencies (`KCountry`, `PhoneNumberUtil`, `AddressParser`) may have their own thread-safety guarantees. Ensure correct initialization in multi-threaded contexts.

---

*End of documentation.*

# processPhoneNumber

```markdown
# `processPhoneNumber`

## Overview
`processPhoneNumber` normalizes and potentially completes a phone number string extracted from a postal address. When built with the `HAVE_PHONENUMBER` flag and supplied with a two-letter ISO country code, it attempts to parse the provided number, detect whether it was assumed from a default country, and then format it into an international representation. In all other cases, or if the parsing attempt fails, it falls back to simplifying the original string for consistency.

## Parameters

| Name        | Type                 | Description |
|-------------|----------------------|-------------|
| `phoneNumber` | `const QString &`     | The raw phone number string that was extracted and may need normalization or completion. |
| `addr`      | `const PostalAddress &` | The postal address associated with the extracted phone number, used to determine the country context for parsing. |

## Returns
- **Type:** `QString`
- **Description:** The normalized phone number. If international formatting was successfully applied (and the library is available), returns the formatted number; otherwise, returns a simplified version of the original input.

## Exceptions/Errors
- No exceptions are thrown directly by this function.
- Parsing failures (e.g., invalid number or mismatched country code) are silently ignored, and the function falls back to returning the simplified original string.
- If the code is compiled without the `HAVE_PHONENUMBER` feature, the country information is not used, and only simplification is performed.

## Examples

### Example 1: International Formatting with Country Context
```cpp
PostalAddress addr;
addr.setAddressCountry("US");
QString rawNumber = "(555) 123-4567";
QString normalized = extractor.processPhoneNumber(rawNumber, addr);
// normalized might become "+1 555-123-4567" when HAVE_PHONENUMBER is enabled
```

### Example 2: Simplification When Phone Library is Unavailable
```cpp
PostalAddress addr;
addr.setAddressCountry("DE");
QString rawNumber = "0049 30 123456";
QString normalized = extractor.processPhoneNumber(rawNumber, addr);
// normalized will be "0049 30 123456" simplified (e.g., trimming whitespace) if HAVE_PHONENUMBER is not defined
```

## Notes
- The function relies on the international phone number library when the `HAVE_PHONENUMBER` compile-time flag is enabled, enabling country-aware parsing and formatting.
- `addr.addressCountry()` must return a two-letter ISO country code for the international formatting logic to trigger.
- When formatting succeeds and the library indicates the number was interpreted using a default country, the number is reformatted into the international style before being returned.
- The fallback `simplified()` call ensures that even without parsing, the returned phone number has normalized whitespace and formatting cleanup.
```

# processActions

# `processActions`

## Overview
`processActions` filters and normalizes a list of JSON-LD actions, ensuring only valid, unique actions remain. It removes any entries that are not convertable to `Action`, actions without valid targets, or duplicates/conflicting entries. Additionally, it preserves the URL of the last encountered `ViewAction` and ensures consistent ordering to support deterministic comparison (e.g., for tests or caching).

## Parameters

| Name     | Type         | Description |
|----------|--------------|-------------|
| `actions` | `QVariantList` | A mutable list of JSON-LD action objects. Each QVariant is expected to represent an `Action`. This list is filtered and normalized in-place, with the resulting list returned.

## Returns
- **Type**: `QVariantList`
- **Description**: A filtered and normalized copy of the provided actions, containing only valid, non-duplicate actions with valid targets. The returned list is sorted by QVariant type name to provide deterministic ordering.

## Exceptions/Errors
- This function does not throw exceptions. Invalid entries are silently removed from the list. Any failure stems from invalid input data but is handled via filtering.

## Examples

### Example 1: Filter out non-action entries
```cpp
QVariantList actions = { QVariant("invalid"), QVariant::fromValue(someAction), QVariant::fromValue(nonActionObject) };
QVariantList filtered = extractor.processActions(actions);
// `filtered` now contains only valid Action-derived QVariant objects with valid targets.
```

### Example 2: Remove duplicates and ensure deterministic ordering
```cpp
QVariantList mixedActions = { actionVariantA, actionVariantB, duplicateActionVariantB };
QVariantList normalized = extractor.processActions(mixedActions);
// Duplicate actionVariantB is removed and list is sorted by QVariant type name for deterministic comparison.
```

## Notes
- The function relies on `JsonLd::canConvert<Action>` to determine which QVariant entries represent valid actions and `JsonLd::convert<Action>` for casting.
- View actions (`JsonLd::isA<ViewAction>`) receive special treatment: the last valid view action’s target URL is preserved (`viewUrl`), and duplicate view actions or those targeting the view URL are removed unless they have unique targets.
- Sorting is done using `strcmp(lhs.typeName(), rhs.typeName())` to normalize order across QVariant type names—a deterministic order that aids unit tests or diff-based comparisons.
- The function tracks the last processed action target and type to avoid retaining duplicate action-target combinations (the check is case-sensitive).

# processTimeForLocation

# `processTimeForLocation`

> **Location:** `ExtractorPostprocessorPrivate` (private helper method)

---

## Overview

`processTimeForLocation` adjusts a given `QDateTime` to the most appropriate time zone based on a geographic location (latitude, longitude, country, region) provided by a generic `place` object. It leverages an internal `KnowledgeDb` to:

1. **Validate** whether an existing time zone in the `QDateTime` is plausible for the location.
2. **Lookup** the “correct” time zone for the specified geographic coordinates.
3. **Rebase** or **reassign** the `QDateTime` so that its representation matches the expected local time, offset, or zone for that place.

This ensures that dates and times produced by upstream extraction logic are rendered consistently with user‐ or application‐specific locales.

---

## Function Prototype

```cpp
template <typename T>
QDateTime ExtractorPostprocessorPrivate::processTimeForLocation(
    QDateTime dt,
    const T &place
) const;
```

---

## Parameters

| Name   | Type         | Description |
| ------ | ------------ | ----------- |
| `dt`   | `QDateTime`  | The date/time value to normalize. May have any of the Qt time specs (`Qt::UTC`, `Qt::OffsetFromUTC`, `Qt::LocalTime`, `Qt::TimeZone`). Passed **by value** so that it can be modified and returned. |
| `place`| `const T &`  | A generic place descriptor that **must** provide:  
1. `place.geo().latitude()` (double)  
2. `place.geo().longitude()` (double)  
3. `place.address().addressCountry()` (QString)  
4. `place.address().addressRegion()` (QString)  

These four pieces of information are used to validate and/or look up the correct time zone via `KnowledgeDb`. |

---

## Return Value

**Type:** `QDateTime`

Returns a possibly modified copy of the input `dt` that:

- Keeps the original `dt` unchanged if it is invalid, if no suitable time zone can be found, or if the existing UTC offset clashes with expected values.
- Adjusts its time specifier and/or time zone to match the “plausible” or “looked up” time zone for `place`.

---

## Error Handling & Logging

| Condition                                                                                                   | Action                                                                                                               |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `dt` is not valid (`dt.isValid() == false`)                                                                 | Returns `dt` unmodified.                                                                                             |
| `dt.timeSpec() == Qt::TimeZone` but the zone is implausible for `place`                                      | Drops the existing zone (falls back to `Qt::LocalTime`).                                                             |
| `KnowledgeDb::timezoneForLocation(...)` returns an invalid `QTimeZone`                                      | Returns `dt` (either with a reset to local time above or completely unchanged if no reset was needed).              |
| `dt.timeSpec() == Qt::OffsetFromUTC` and its offset clashes with the expected offset from the looked‑up zone | Logs a debug message (`qCDebug(Log) << "UTC offset clashes with expected timezone!"`) and returns `dt` unmodified. |

> **Note:** No exceptions are thrown by this method. All error or mismatch conditions result in early returns, possibly accompanied by a debug log.

---

## Detailed Behavior

1. **Invalid DateTime**  
   Immediately returns if the input `QDateTime` is invalid.

2. **Preserve Plausible TimeZone**  
   If `dt` already has a named time zone (`Qt::TimeZone`) that is **not** UTC and is deemed **plausible** for the provided location (`KnowledgeDb::isPlausibleTimeZone`), the datetime is returned as-is.

3. **Drop Implausible Zone**  
   If the existing named zone is implausible, it is dropped (set to `Qt::LocalTime`) so that downstream logic can apply a new zone.

4. **Lookup Location TimeZone**  
   Calls `KnowledgeDb::timezoneForLocation(latitude, longitude, country, region)`. If this returns an invalid `QTimeZone`, the method returns the current `dt`.

5. **Offset Clash Check**  
   If `dt` is specified as an offset from UTC (`Qt::OffsetFromUTC`) and that offset does **not** match the expected offset for the looked‑up zone at that instant, the method logs a debug warning and returns `dt` without further modification.

6. **Reassign or Convert**  
   - For `Qt::OffsetFromUTC` or `Qt::LocalTime`, calls `dt.setTimeZone(tz)` to reassign the date/time to the looked‑up zone without shifting the clock wall‑time.  
   - For pure `Qt::UTC` or a `Qt::TimeZone` that is exactly `QTimeZone::utc()`, calls `dt.toTimeZone(tz)` to convert the moment in time into the new local representation.

---

## Examples

Below are two practical examples. We assume you have a minimal `Place` type with the required interface.

```cpp
//----------------------------------------------------------------------
// Mock types for illustration
//----------------------------------------------------------------------

struct GeoPoint {
    double latitude;
    double longitude;
};

struct Address {
    QString addressCountry;
    QString addressRegion;
};

struct Place {
    GeoPoint geo() const;
    Address address() const;
};
```

---

### Example 1: Converting a UTC Timestamp to Local Time

```cpp
// Suppose we extracted a UTC timestamp from some API or markup:
QDateTime utcDt = QDateTime::fromString("2022-10-15T14:30:00Z", Qt::ISODate);
utcDt.setTimeSpec(Qt::UTC);

// Define a place in New York, USA
Place ny;
ny.geo().latitude  = 40.7128;
ny.geo().longitude = -74.0060;
ny.address().addressCountry = QStringLiteral("US");
ny.address().addressRegion  = QStringLiteral("NY");

// Process and obtain the New York local time
ExtractorPostprocessorPrivate processor;
QDateTime nyLocal = processor.processTimeForLocation(utcDt, ny);

qDebug() << "NY Local Time:" << nyLocal.toString(Qt::ISODateWithMs);
// e.g. "2022-10-15T10:30:00-04:00" (Eastern Daylight Time)
```

---

### Example 2: Handling an Explicit Time Zone on the Input

```cpp
// Input datetime carries an explicit Europe/Paris time zone
QDateTime parisDt(
    QDate(2023, 5, 1),
    QTime(9, 0),
    QTimeZone("Europe/Paris")
);

// Define the same place in Paris, France
Place paris;
paris.geo().latitude  = 48.8566;
paris.geo().longitude = 2.3522;
paris.address().addressCountry = QStringLiteral("FR");
paris.address().addressRegion  = QStringLiteral("Île-de-France");

ExtractorPostprocessorPrivate processor;
QDateTime result = processor.processTimeForLocation(parisDt, paris);

// Since the input zone is already plausible, result == parisDt unmodified
qDebug() << "Resulting Time:" << result.toString(Qt::ISODateWithMs);
// e.g. "2023-05-01T09:00:00+02:00"
```

---

## Notes & Considerations

- **Generic `T` Requirements**  
  The template parameter `T` must expose the methods:
  ```cpp
  double   geo().latitude() const;
  double   geo().longitude() const;
  QString  address().addressCountry() const;
  QString  address().addressRegion()  const;
  ```
  If your `place` type does not satisfy this interface, you will encounter a compile‑time error.

- **`QDateTime::setTimeZone` vs `toTimeZone`**  
  - `setTimeZone(tz)` reassigns the time zone *in place* without altering the wall‑clock time.  
  - `toTimeZone(tz)` converts the instant in time from one time zone to another, adjusting the clock time accordingly.

- **LocalTime Fallback**  
  When dropping an implausible named zone, the code falls back to `Qt::LocalTime` to allow the new `tz` to be applied cleanly.

- **Logging**  
  UTC offset mismatches are logged with `qCDebug(Log)` so that developers can trace when an external offset clashes with the expected offset for that location.

- **No Exceptions**  
  Error conditions do **not** throw; the method uses early returns and logging for diagnostics.

- **Thread-Safety**  
  This function is `const` and works on a local copy of `QDateTime`. External calls to `KnowledgeDb` must be thread-safe if used concurrently.

---

*End of Documentation*