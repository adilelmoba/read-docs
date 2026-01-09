# canHandleData

## Overview
`IcalCalendarProcessor::canHandleData` determines whether the supplied data or filename represents an ICAL (iCalendar) calendar file. It inspects the raw encoded data for the signature `BEGIN:VCALENDAR`, and it also checks the filename’s extension to verify if it ends with `.ics` or `.ical`, using a case-insensitive comparison. This function is typically used to decide whether the processor should attempt to parse or import the calendar content.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `encodedData` | `const QByteArray &` | The raw byte array of data that may contain calendar content. The function checks whether the data begins with the `BEGIN:VCALENDAR` marker, ignoring leading whitespace. |
| `fileName` | `QStringView` | The name of the file associated with the data. The function inspects the file extension (`.ics` or `.ical`) in a case-insensitive manner to infer whether it contains calendar content. |

## Returns
| Type | Description |
| ---- | ----------- |
| `bool` | Returns `true` if the data starts with `BEGIN:VCALENDAR` (ignoring leading whitespace) or if the filename ends in `.ics` or `.ical`, indicating the processor can handle the data. Returns `false` otherwise. |

## Exceptions/Errors
This function does not throw exceptions and relies on safe Qt string and byte-array utilities. It gracefully handles empty input data or filenames by returning `false` unless one of the recognized indicators is present.

## Examples
### Example 1: Data-driven detection
```cpp
QByteArray data = "BEGIN:VCALENDAR\nVERSION:2.0\n...";
QStringView fileName = QStringView();
bool canHandle = processor.canHandleData(data, fileName); // returns true
```
This example shows the function returning `true` because the encoded data begins with `BEGIN:VCALENDAR`, regardless of an empty filename.

### Example 2: Filename-based detection
```cpp
QByteArray data = QByteArray(); // empty data
QStringView fileName = QStringView("meeting.ICS");
bool canHandle = processor.canHandleData(data, fileName); // returns true
```
Here, the function deduces the file is calendar data from the `.ICS` extension even though the byte content is empty.

## Notes
- The data check uses `StringUtil::startsWithIgnoreSpace` to skip any leading whitespace before checking for `BEGIN:VCALENDAR`.
- Filename comparisons use `QLatin1StringView` and `Qt::CaseInsensitive` to ensure consistent behavior across different casing (`.ics`, `.ICS`, `.iCs`, etc.).
- The function short-circuits: as soon as one of the conditions is satisfied, it returns `true`, avoiding unnecessary checks.

# createNodeFromData

# `IcalCalendarProcessor::createNodeFromData`

---

## Overview

The `createNodeFromData` method parses raw iCalendar (iCal/ICS) data and wraps the resulting calendar in an `ExtractorDocumentNode`. Internally, it uses a memory-based calendar implementation (`KCalendarCore::MemoryCalendar`) and the `KCalendarCore::ICalFormat` parser to construct a `KCalendarCore::Calendar::Ptr`. If parsing succeeds, the calendar’s product ID (as read from the file) is assigned, and an `ExtractorDocumentNode` containing the calendar is returned. On failure, a debug message is emitted and an empty node is returned.

---

## Signature

```cpp
ExtractorDocumentNode IcalCalendarProcessor::createNodeFromData(const QByteArray &encodedData) const;
```

---

## Parameters

| Name         | Type                       | Description                                                                                   |
| ------------ | -------------------------- | --------------------------------------------------------------------------------------------- |
| `encodedData`| `const QByteArray &`       | Raw iCal/ICS data (UTF-8 or other text encoding) conforming to RFC 5545, to be parsed into a calendar. |

---

## Return Value

**Type:** `ExtractorDocumentNode`

- **On Success:** an `ExtractorDocumentNode` wrapping a populated `KCalendarCore::Calendar::Ptr`.
- **On Failure:** an empty/default-constructed `ExtractorDocumentNode`. No exceptions are thrown.

---

## Errors / Logging

- If the iCal content cannot be parsed (`ICalFormat::fromRawString` returns `false`), a debug message is emitted:
  
  ```cpp
  qCDebug(Log) << "Failed to parse iCal content.";
  ```
  
- This method does **not** throw exceptions. All error information is delivered via the return value (empty node) and the debug log.

---

## Examples

### Example 1: Parsing a Literal iCal String

```cpp
#include <QByteArray>
#include <KCalendarCore/MemoryCalendar>
#include <KCalendarCore/ICalFormat>
#include "icalcalendarprocessor.h"

// ...

IcalCalendarProcessor processor;
QByteArray rawIcal = R"(
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Example Corp.//CalApp 1.0//EN
BEGIN:VEVENT
UID:12345@example.com
DTSTAMP:20230310T120000Z
DTSTART:20230401T090000Z
DTEND:20230401T100000Z
SUMMARY:Team Meeting
END:VEVENT
END:VCALENDAR
)";

ExtractorDocumentNode node = processor.createNodeFromData(rawIcal);

if (!node.isEmpty()) {
    // Retrieve the calendar pointer from the node:
    auto calendar = node.content<KCalendarCore::Calendar::Ptr>();
    qDebug() << "Successfully parsed calendar with product ID:"
             << calendar->productId();
} else {
    qWarning() << "Failed to create calendar node from literal string.";
}
```

---

### Example 2: Loading and Parsing an `.ics` File from Disk

```cpp
#include <QFile>
#include <QDebug>
#include "icalcalendarprocessor.h"

// ...

IcalCalendarProcessor processor;
QFile file(QStringLiteral("/home/user/meeting.ics"));

if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Could not open ICS file for reading.";
} else {
    QByteArray fileData = file.readAll();
    ExtractorDocumentNode node = processor.createNodeFromData(fileData);

    if (!node.isEmpty()) {
        auto calendar = node.content<KCalendarCore::Calendar::Ptr>();
        qDebug() << "Loaded calendar events count:" << calendar->events().count();
    } else {
        qWarning() << "Parsing of ICS file failed.";
    }
}
```

---

## Notes

- **MemoryCalendar**  
  A `KCalendarCore::MemoryCalendar` is used, so the entire calendar resides in memory. This is ideal for read-only or in-memory manipulations.

- **Time Zone**  
  The calendar is constructed with `QTimeZone::systemTimeZone()`. If you need a different time zone, you may need to post-process the resulting calendar.

- **Product ID**  
  After a successful parse, the calendar’s product ID is explicitly set to whatever was read from the input via `format.loadedProductId()`. This preserves the original ICS producer information.

- **Thread Safety**  
  This method is `const`, but check the thread-safety guarantees of `KCalendarCore::MemoryCalendar` and `KCalendarCore::ICalFormat` if invoking in parallel threads.

- **Logging Category**  
  Parsing failures use the `Log` logging category (`qCDebug(Log)`). Ensure you have the appropriate logging rules enabled to capture these messages.

---

### See Also

- **KCalendarCore::ICalFormat** — iCal/ICS parser and serializer  
- **KCalendarCore::MemoryCalendar** — In-memory `Calendar` implementation  
- **ExtractorDocumentNode** — Wrapper for document nodes in the extraction framework  

---

*Document generated by the IcalCalendarProcessor team.*

# expandNode

# `IcalCalendarProcessor::expandNode`

---

## Overview

The `expandNode` method takes an existing document node that contains a `KCalendarCore::Calendar::Ptr` (an iCalendar object) and “expands” it by creating one child node per event in that calendar. Each child node wraps a `KCalendarCore::Event::Ptr` in a `QVariant` and is tagged with the node type `"internal/event"`. This allows downstream extractors or renderers to process individual calendar events rather than working on the calendar as a whole.

---

## Signature

```cpp
void IcalCalendarProcessor::expandNode(ExtractorDocumentNode &node,
                                       const ExtractorEngine *engine) const;
```

---

## Parameters

| Name    | Type                                | Description                                                                                           |
|---------|-------------------------------------|-------------------------------------------------------------------------------------------------------|
| `node`  | `ExtractorDocumentNode &`           | Reference to the document node that already contains a `KCalendarCore::Calendar::Ptr` in its content. This node will receive one child per calendar event. |
| `engine`| `const ExtractorEngine *`           | Pointer to the extraction engine, used to obtain a `DocumentNodeFactory` for creating new child nodes. Must not be `nullptr`. |

---

## Returns

**Return Type:** `void`  
**Description:** This function does not return a value. It modifies the provided `node` in place by appending new child nodes for each event.

---

## Exceptions / Error Handling

- **Invalid Calendar Content**  
  If `node.content<KCalendarCore::Calendar::Ptr>()` does not hold a valid calendar pointer (e.g. content is empty or of a different type), behavior is undefined. The caller is responsible for ensuring that the node’s content is a valid `KCalendarCore::Calendar::Ptr`.
- **Null Engine**  
  Passing a `nullptr` for `engine` will most likely lead to a crash when dereferencing `engine->documentNodeFactory()`.  
- **Factory or Append Failures**  
  If the node factory or `appendChild()` itself throws (e.g. due to out‑of‑memory), the exception will propagate out of `expandNode()`. This method does not catch any exceptions internally.

---

## Examples

### Example 1: Basic Calendar Expansion

```cpp
#include <KCalendarCore/Calendar>
#include <ExtractorDocumentNode.h>
#include <ExtractorEngine.h>
#include "IcalCalendarProcessor.h"

// Assume `calendarPtr` is a valid KCalendarCore::Calendar::Ptr loaded from an .ics file.
KCalendarCore::Calendar::Ptr calendarPtr = ...;

// Wrap the calendar in a document node.
ExtractorDocumentNode rootNode;
rootNode.setContent(calendarPtr);

// Create an extractor engine (initialized elsewhere).
ExtractorEngine *engine = /* get or create engine */;

// Expand the calendar node so that each event becomes a child node.
IcalCalendarProcessor processor;
processor.expandNode(rootNode, engine);

// After expansion, rootNode.childCount() == calendarPtr->events().size()
// Each child node has type "internal/event" and wraps a KCalendarCore::Event::Ptr.
```

---

### Example 2: Integrating into an Extraction Pipeline

```cpp
#include <KCalendarCore/ICalFormat>
#include <ExtractorManager.h>
#include "IcalCalendarProcessor.h"

// Load an iCalendar file from disk
KCalendarCore::ICalFormat icalFormat;
QFile file("appointments.ics");
file.open(QIODevice::ReadOnly);
KCalendarCore::Calendar::Ptr calendar = icalFormat.readFromDevice(&file);
file.close();

// Build the root extraction node
ExtractorDocumentNode root;
root.setContent(calendar);

// Set up the extraction engine and register the processor
ExtractorEngine engine;
engine.registerProcessor(std::make_unique<IcalCalendarProcessor>());

// Run the extraction pipeline (internally calls expandNode when it encounters a calendar)
engine.process(root);

// After processing, you can iterate over all event nodes:
for (int i = 0; i < root.childCount(); ++i) {
    const auto &eventNode = root.childAt(i);
    auto eventPtr = eventNode.content<KCalendarCore::Event::Ptr>();
    // handle each event...
}
```

---

## Notes

- **Immutability of `this`**  
  The method is marked `const`; it does not modify the `IcalCalendarProcessor` object itself, only the passed-in `node`.
- **Shared Ownership**  
  `QVariant::fromValue(event)` wraps a `KCalendarCore::Event::Ptr` (a `QSharedPointer`)—maintaining shared ownership of each event object.
- **Node Type**  
  The string literal `"internal/event"` is an internal type marker. Downstream processors or renderers should recognize and handle nodes of this type.
- **No Recursion**  
  `expandNode` only iterates one level deep (over `calendar->events()`). It does not recursively expand sub‑nodes.
- **Empty Calendars**  
  If the calendar contains zero events, no child nodes are appended; `node.childCount()` remains unchanged.
- **Threading**  
  Ensure that this method is called in a thread-safe context if the same calendar pointer might be accessed concurrently elsewhere.

---

*End of Documentation*

# matches

# `IcalEventProcessor::matches`

## Overview
`IcalEventProcessor::matches` determines whether a calendar event represented by an `ExtractorDocumentNode` satisfies the criteria expressed by an `ExtractorFilter`. It extracts the `KCalendarCore::Event` gadget from the document node and delegates the actual property lookup and matching logic to `ExtractorDocumentProcessor::matchesGadget`, leveraging Qt’s meta-object system to interpret the filter’s field name (including dot-delimited nested property paths).

## Parameters

| Name   | Type                                  | Description |
| ------ | ------------------------------------- | ----------- |
| `filter` | `const ExtractorFilter &`              | Encapsulates the matching rules, including the expected value and the field name to evaluate (possibly a nested property path using dot notation). |
| `node`   | `const ExtractorDocumentNode &`       | Provides access to the document content. The function expects `node.content<KCalendarCore::Event::Ptr>()` to yield a valid event gadget whose properties can be inspected. |

## Returns
`bool`  
- Returns `true` if the document node contains a valid `KCalendarCore::Event` gadget and the property specified by `filter.fieldName()` resolves to a string that satisfies the filter’s matching logic.
- Returns `false` if the event is missing/null, the property cannot be resolved, or the final value does not match.

## Exceptions / Errors
- `matches` itself does not throw exceptions. It relies on `matchesGadget`, which performs the Qt reflection-based property traversal and matching.
- If the `ExtractorFilter` contains an empty or malformed field name, or if property access fails at any point (invalid meta-object, unknown property, unreadable value, or filter mismatch), `matchesGadget` returns `false`. Warnings are emitted by `matchesGadgetInternal` only when the field name syntax is invalid (e.g., leading dot or empty segments).
- A null or empty `KCalendarCore::Event::Ptr` also results in `false`, as no gadget exists to match against.

## Examples

### Example 1: Matching a Simple Event Property
Match the `summary` property of an event against the filter’s expected string.

```cpp
ExtractorFilter filter("Team Sync");
filter.setFieldName("summary");

ExtractorDocumentNode node = ...; // Node containing the event
IcalEventProcessor processor;

bool matches = processor.matches(filter, node);
// matches == true if event->summary() returns "Team Sync"
```

### Example 2: Matching a Nested Property Path
Match a nested property such as `organizer.email`. The event gadget must expose an `organizer` sub-gadget whose `email` property is readable.

```cpp
ExtractorFilter filter("alice@example.com");
filter.setFieldName("organizer.email");

ExtractorDocumentNode node = ...; // Node containing the event with a populated organizer gadget
IcalEventProcessor processor;

bool matches = processor.matches(filter, node);
// matches == true if event->organizer().email() returns "alice@example.com"
```

### Example 3: Missing Event or Nonexistent Property
If the document node lacks an event or the field name points to a nonexistent property, the function consistently returns `false`.

```cpp
ExtractorFilter filter("any");
filter.setFieldName("nonexistent.property");

ExtractorDocumentNode node = ...; // Node missing an event gadget or with no such property
IcalEventProcessor processor;

bool matches = processor.matches(filter, node);
// matches == false
```

## Notes
- The method extracts a `KCalendarCore::Event` from the document node (`node.content<KCalendarCore::Event::Ptr>()`) and passes the raw pointer (`event.data()`) to `matchesGadget`.
- Property names are resolved via Qt’s meta-object system, so the event class must follow Qt’s gadget conventions for property introspection (including nested gadget support).
- The function is read-only and thread-safe as long as the underlying event gadget is not concurrently modified while its properties are inspected.
- Any overhead stems from Qt’s reflection and string conversions performed by `matchesGadget`. Use in performance-critical loops should be measured accordingly.

# expandNode

```markdown
# Function Documentation: `expandNode`

## Overview
`IcalEventProcessor::expandNode` inspects a given document node representing an iCalendar event, checks whether the event contains an `X-APPLE-STRUCTURED-DATA` non-standard property, and if so, decodes that structured data and appends it as a child node using the document node factory supplied by the extractor engine. This enables integration of Apple-specific structured metadata into the generic extraction tree.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `node` | `ExtractorDocumentNode &` | The node within the extraction tree that represents a calendared event. This node already contains the `KCalendarCore::Event` as its payload. |
| `engine` | `const ExtractorEngine *` | Pointer to the extractor engine used to access supporting services such as the document node factory. This engine is used to create new nodes from the decoded structured data. |

## Returns
`void`  
This method performs in-place modification and does not return a value.

## Exceptions / Errors
- No exceptions are explicitly thrown within this function.
- Implicit failures:
  - If `engine` is `nullptr`, dereferencing it will lead to undefined behavior (avoid calling with null engine).
  - If the structured data is malformed Base64 or invalid, `QByteArray::fromBase64` will return an empty array and the created node may contain no meaningful data, but no exception is raised.
  - If `event` is null (which typically shouldn’t happen for a node containing an event), calling `nonKDECustomProperty` would lead to undefined behavior as well.

## Examples

### Example 1: Directory ingestion pipeline
```cpp
ExtractorDocumentNode rootNode = ...; // contains a KCalendarCore::Event::Ptr
ExtractorEngine *engine = ...;

IcalEventProcessor processor;
processor.expandNode(rootNode, engine);
// If the event had X-APPLE-STRUCTURED-DATA, rootNode now has an additional child node
```

### Example 2: Unit test examining structured data expansion
```cpp
KCalendarCore::Event::Ptr event = new KCalendarCore::Event();
event->setCustomProperty("X-APPLE-STRUCTURED-DATA", QByteArray("{\"key\":\"value\"}").toBase64());
ExtractorDocumentNode node;
node.setContent(event);

MockExtractorEngine engine;
processor.expandNode(node, &engine);

REQUIRE(node.childCount() == 1);
```

## Notes
- The function relies on `KCalendarCore::Event::nonKDECustomProperty` to retrieve the Apple-specific metadata, so it only expands nodes for events that explicitly contain the `X-APPLE-STRUCTURED-DATA` property.
- The retrieved structured data is expected to be Base64 encoded and is decoded via `QByteArray::fromBase64` before being turned into a new document node.
- The child node is created through `ExtractorEngine::documentNodeFactory()`, so custom node types or memory ownership policies are handled consistently with the rest of the extraction framework.
- This method does not validate the contents of the structured data beyond Base64 decoding; downstream consumers should perform any necessary semantic checks.
```

# preExtract

## `preExtract`

### Overview
The `preExtract` method prepares an `ExtractorDocumentNode` for downstream extraction by populating it with relevant event data that can be processed further. It inspects a KCalendarCore event stored in the node, checks for embedded JSON reservation data, honors recurrence conditions, and, if appropriate, constructs a normalized `Event` representation that captures key metadata such as title, description, timing, and venue. This ensures that simple calendar entries are translated into a structured format for the extraction pipeline.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `node` | `ExtractorDocumentNode &` | Reference to the document node that contains the event payload and where the prepared extraction result should be attached. |
| `engine` | `const ExtractorEngine *` | Optional pointer to the extractor engine invoking this method. Currently unused (`[[maybe_unused]]`), but provided for interface consistency and future extensions. |

### Returns
`void`  
This method does not return a value. Instead, it mutates the provided `ExtractorDocumentNode` by appending extraction results via `node.addResult(...)`.

### Exceptions / Errors
- No explicit exceptions are thrown by this method. Any thrown by underlying methods (e.g., JSON parsing or Qt data accessors) propagate naturally.
- If the event contains invalid JSON in the `KITINERARY:RESERVATION` property, `QJsonDocument::fromJson` will mark it as invalid, resulting in an empty array being added (if no other errors occur).

### Examples

#### Example 1: Event with embedded reservation JSON
```cpp
ExtractorDocumentNode node = ...;
auto event = node.content<KCalendarCore::Event::Ptr>();
event->setCustomProperty("KITINERARY", "RESERVATION", R"([{"id":"123","type":"flight"}])");

processor.preExtract(node, engine);

// node.result() now contains the parsed reservation array and method exits early
```

#### Example 2: Standard calendar event
```cpp
ExtractorDocumentNode node = ...;
auto event = node.content<KCalendarCore::Event::Ptr>();
event->setSummary("Team Meeting");
event->setDescription("Discuss Q4 roadmap");
event->setDtStart(QDateTime(QDate(2024, 9, 1), QTime(10, 0)));
event->setDtEnd(QDateTime(QDate(2024, 9, 1), QTime(11, 0)));
event->setLocation("Conference Room A");
event->setGeoLatitude(37.7749);
event->setGeoLongitude(-122.4194);

processor.preExtract(node, engine);

// node.result() contains QVariant-wrapped Event with structured metadata
```

### Notes
- Reservation Data Priority: If the event contains a `KITINERARY:RESERVATION` custom property, the JSON array derived from it is immediately added to the node result and no further processing occurs.
- Recurrence Filtering: Events that recur or reference a recurrence instance (`event->recurs()` or `event->hasRecurrenceId()`) are skipped after checking the above condition to avoid redundant extraction.
- All-Day Handling: All-day events are normalized to start at midnight and end at 23:59:59 local time to preserve the full-day span.
- Venue Population: The event’s location string is stored as the venue name; if geographic coordinates are present, they are stored as a geo pair. There is a TODO to parse more complex addresses later.
- Attachments and Other Properties: Currently not processed — marked as a TODO for future enhancement.
- Result Format: When no reservation data exists and the event is non-recurring, a `QList<QVariant>` containing a single `Event` object is appended to `node.result()`.

# postExtract

# `IcalEventProcessor::postExtract`

---

## Overview

The `postExtract` method is a cleanup hook in the iCalendar extraction pipeline. After attempting to extract iCal‐based events into a document node, this function will remove a *generic* placeholder event if, and only if, **no** custom extractor script touched the node and **no** hint was set to preserve generic iCal events. This prevents stray, non‑customized event objects from leaking into the final extraction results.

---

## Function Signature

```cpp
void IcalEventProcessor::postExtract(ExtractorDocumentNode &node,
                                     const ExtractorEngine* engine) const;
```

---

## Parameters

| Name     | Type                           | Description                                                                                                                                      |
|:---------|:-------------------------------|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `node`   | `ExtractorDocumentNode &`      | Reference to the document node that holds the intermediate extraction results (and metadata such as which extractor was used).                    |
| `engine` | `const ExtractorEngine *`      | Pointer to the extractor engine. Used to query runtime hints (bitflags) that influence generic iCal event handling.                              |

---

## Return Value

This method returns **void**.  
It mutates the supplied `node` in place by potentially clearing its extraction results (if conditions are met).

---

## Exceptions

This method is **no‑throw** under normal circumstances.  
- It performs safe bounds checks before accessing result entries.  
- It relies on `JsonLd::isA<Event>(...)` for type checking, which is not expected to throw.  

---

## Behavior & Conditions

`postExtract` will **early‐return** (i.e., do nothing) if **any** of the following is true:

1. **Generic iCal event hint is set**  
   ```cpp
   engine->hints() & ExtractorEngine::ExtractGenericIcalEvents
   ```
2. **There is not exactly one result** in `node.result()`.  
3. **A custom extractor script was used**, i.e. `node.usedExtractor()` is non‑empty.

Only if **none** of the above conditions are met, and the single result is indeed a JSON‑LD `Event`, will it clear the result set:

```cpp
// remove the generic result again that we added above if no extractor script touched it
if (JsonLd::isA<Event>(node.result().result().at(0))) {
    node.setResult({});
}
```

---

## Practical Examples

Below are two common scenarios illustrating how `postExtract` interacts with the extraction pipeline.

### Example 1: Generic iCal Event Removed

In this scenario, no custom extractor script ran, no special hint was set, and exactly one `Event` object is present. `postExtract` will clear the result.

```cpp
#include "ical_event_processor.h"
#include "extractor_engine.h"
#include "extractor_document_node.h"
#include "jsonld.h"

// --- Setup a dummy node with a single generic Event ---
ExtractorDocumentNode node;
node.setResult({ JsonLd::make<Event>() });  // Pretend we added a generic Event earlier
// No extractor script touched the node:
assert(node.usedExtractor().isEmpty());

// Engine with no special hints:
ExtractorEngine engine;
engine.clearHints();  // Ensure ExtractGenericIcalEvents is _not_ set

// Run postExtract
IcalEventProcessor proc;
proc.postExtract(node, &engine);

// After postExtract, the generic Event is removed:
assert(node.result().empty());
```

### Example 2: Generic iCal Event Preserved Due to Hint or Custom Script

In these scenarios, the single generic `Event` remains in the node because either a hint was set or a custom extractor script was used.

#### 2a. Hint to preserve generic events

```cpp
ExtractorDocumentNode node;
node.setResult({ JsonLd::make<Event>() });

ExtractorEngine engine;
engine.setHints(ExtractorEngine::ExtractGenericIcalEvents);  // We want generic events

IcalEventProcessor proc;
proc.postExtract(node, &engine);

// The result is unchanged — we preserve the generic Event
assert(node.result().size() == 1);
```

#### 2b. Custom extractor script ran

```cpp
ExtractorDocumentNode node;
node.setResult({ JsonLd::make<Event>() });
// Simulate that a script wrote something:
node.setUsedExtractor(QStringLiteral("MyCustomIcalScript"));

ExtractorEngine engine;
engine.clearHints();  // No generic-event hint

IcalEventProcessor proc;
proc.postExtract(node, &engine);

// A custom script has priority: we leave the Event intact
assert(node.result().size() == 1);
```

---

## Notes

- **Bitflag Hint**  
  `ExtractorEngine::ExtractGenericIcalEvents` is a bitflag. When set, it instructs the processor to keep generic iCal events even if no custom script ran.
- **`usedExtractor()` Guard**  
  If any custom extractor touched the node, we assume its work is relevant and must not be overridden.
- **Single‐Result Check**  
  We only clear the result if there is exactly one entry. If multiple events were extracted (or none), we do nothing.
- **`JsonLd::isA<Event>`**  
  Ensures we only remove JSON‑LD objects of type `Event`. Other types in the result would be left untouched.
- **Non‑Mutable Engine State**  
  This function does not alter the engine state; it only reads hints and mutates the `node`.

---

*End of documentation for `IcalEventProcessor::postExtract`.*


# contentToScriptValue

# `IcalEventProcessor::contentToScriptValue`

Converts an `ExtractorDocumentNode` that wraps a `KCalendarCore::Event` into a JavaScript value (`QJSValue`) using a given `QJSEngine`. This helper is typically used when exposing iCalendar events (KCal `Event` objects) to QML/JavaScript contexts.

---

## Overview

The `contentToScriptValue` method extracts a `KCalendarCore::Event::Ptr` from an `ExtractorDocumentNode`, dereferences the underlying `KCalendarCore::Event` instance, and hands it off to a `QJSEngine` for conversion into a `QJSValue`. This allows C++ event objects to be manipulated directly in JavaScript/QML code.

---

## Function Prototype

```cpp
QJSValue IcalEventProcessor::contentToScriptValue(
    const ExtractorDocumentNode &node,
    QJSEngine *engine
) const;
```

---

## Parameters

| Name    | Type                                 | Description                                                                                   |
|---------|--------------------------------------|-----------------------------------------------------------------------------------------------|
| `node`  | `const ExtractorDocumentNode &`      | Document node containing the extracted `KCalendarCore::Event::Ptr`.                           |
| `engine`| `QJSEngine *`                        | Pointer to the JavaScript engine used for conversion. Must not be `nullptr`.                  |

---

## Returns

**Type:** `QJSValue`

A JavaScript value wrapping the underlying `KCalendarCore::Event` object. This `QJSValue` can be assigned to QML properties, used in script evaluation, or passed around in JavaScript code running in the provided `QJSEngine`.

---

## Exceptions / Error Conditions

| Condition                                                   | Behavior / Exception                       |
|-------------------------------------------------------------|---------------------------------------------|
| `engine == nullptr`                                         | **Undefined behavior** (likely a crash).    |
| `node.content<KCalendarCore::Event::Ptr>()` is empty/null   | Dereferencing a null pointer → **crash**.   |
| No metatype registration for `KCalendarCore::Event` in engine | The returned `QJSValue` may be an invalid object or undefined. |

> **Recommendation:**  
> 1. Ensure the engine has the `KCalendarCore::Event` metatype registered via `qmlRegisterUncreatableMetaObject()` or `qjsRegisterMetaType()`.  
> 2. Validate that the node actually contains an event (`node.hasContent<KCalendarCore::Event::Ptr>()`) before calling.  
> 3. Always pass a valid `QJSEngine*`.

---

## Usage Examples

### Example 1: Converting and Injecting into QML Context

```cpp
#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include <QJSEngine>
#include "ical_event_processor.h"
#include "extractordocumentnode.h"

// Assume `extractor` yields an ExtractorDocumentNode for a VEvent
ExtractorDocumentNode node = extractor.extractEventNode("meeting.ics");

int main(int argc, char *argv[])
{
    QGuiApplication app(argc, argv);
    QQmlApplicationEngine engine;

    IcalEventProcessor processor;
    // Convert the KCalendarCore::Event into a QJSValue
    QJSValue jsEvent = processor.contentToScriptValue(node, engine.engine());

    // Expose it to QML as a context property
    engine.rootContext()->setContextProperty("eventData", jsEvent);

    engine.load(QUrl(QStringLiteral("qrc:/main.qml")));
    return app.exec();
}
```

_In QML (`main.qml`):_
```qml
import QtQuick 2.15
import QtQuick.Controls 2.15

ApplicationWindow {
    title: "ICS Event Viewer"
    width: 400; height: 300; visible: true

    Column {
        anchors.centerIn: parent
        Text { text: "Event Summary: " + eventData.summary }
        Text { text: "Starts At: " + eventData.startDate.toString() }
        Text { text: "Location: " + eventData.location }
    }
}
```

---

### Example 2: Evaluating Script on-the-fly

```cpp
#include <QJSEngine>
#include <QJSValue>
#include "ical_event_processor.h"
#include "extractordocumentnode.h"

void analyzeEvent(const ExtractorDocumentNode &node) {
    QJSEngine engine;
    IcalEventProcessor processor;

    // Convert the ICS event into a script value
    QJSValue jsEvent = processor.contentToScriptValue(node, &engine);

    // Define a small JS snippet to compute duration in hours
    const QString script = R"(
        function getDurationHours(event) {
            var ms = event.endDate.getTime() - event.startDate.getTime();
            return ms / (1000 * 60 * 60);
        }
        getDurationHours(eventObj);
    )";

    // Inject the event into the global object and evaluate
    engine.globalObject().setProperty("eventObj", jsEvent);
    QJSValue result = engine.evaluate(script);

    if (!result.isError())
        qDebug() << "Event duration (hours):" << result.toNumber();
    else
        qWarning() << "Script error:" << result.toString();
}
```

---

## Notes

- **Metatype Registration**  
  For `QJSEngine` to recognize and wrap `KCalendarCore::Event`, ensure you register the meta-object:
  ```cpp
  #include <KCalendarCore/Event>
  qmlRegisterUncreatableMetaObject(
      KCalendarCore::Event::staticMetaObject,
      "org.kde.ical",
      1, 0,
      "ICalEvent",
      QStringLiteral("Event only accessible from C++")
  );
  ```
- **Lifetime Considerations**  
  The returned `QJSValue` holds a reference to the original `KCalendarCore::Event`. Do **not** destroy or modify the underlying `Event` while it’s still in use by your JavaScript/QML logic.
- **Null-Checking**  
  Always verify that `node.content<KCalendarCore::Event::Ptr>()` yields a valid shared pointer before calling. Failing to do so results in dereferencing a null pointer and undefined behavior.
- **Thread Affinity**  
  `QJSEngine` and all `QJSValue` objects must be used from the same thread they were created on. Do not pass `QJSValue` across threads.

---

*Document version: 1.0 — for IcalEventProcessor (KCalendarCore integration)*