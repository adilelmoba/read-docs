# ExtractorFilter

# `ExtractorFilter` Constructor

## Overview

The `ExtractorFilter` default constructor initializes a new filter instance by allocating its private implementation object (`ExtractorFilterPrivate`) on the heap. This follows the PIMPL (Pointer to IMPLementation) idiom, decoupling the public interface from implementation details and reducing compilation dependencies.

```cpp
ExtractorFilter::ExtractorFilter()
    : d(new ExtractorFilterPrivate)
{
}
```

---

## Parameters

This constructor takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Return Value

Constructors do not return a value. After construction, the `ExtractorFilter` object is ready for configuration and use.

---

## Exceptions

| Exception        | Condition                                                         |
|:----------------:|:-----------------------------------------------------------------:|
| `std::bad_alloc` | Thrown if allocating the `ExtractorFilterPrivate` object fails.   |

---

## Examples

### Example 1: Stack‐based Instantiation

```cpp
#include "ExtractorFilter.h"
#include <iostream>
#include <vector>
#include <string>

int main() {
    // 1) Default‑construct the filter on the stack.
    ExtractorFilter filter;

    // 2) Configure the filter (hypothetical API).
    filter.setPattern("\\w+");      // Match one or more word characters.
    filter.initialize();            // Prepare internal state.

    // 3) Extract tokens from an input string.
    std::vector<std::string> tokens = filter.extract("Sample input text");

    // 4) Process results.
    for (const auto &token : tokens) {
        std::cout << token << "\n";
    }

    // filter is automatically destroyed at the end of scope.
    return 0;
}
```

### Example 2: Heap‐based Instantiation with Smart Pointer

```cpp
#include "ExtractorFilter.h"
#include <iostream>
#include <memory>
#include <vector>
#include <string>

int main() {
    // 1) Allocate the filter on the heap using a smart pointer.
    auto filterPtr = std::make_unique<ExtractorFilter>();

    // 2) Configure the filter.
    filterPtr->setPattern("\\d+");  // Match one or more digits.
    filterPtr->initialize();

    // 3) Extract numeric tokens from a text.
    std::vector<std::string> numbers = filterPtr->extract("ID: 12345, Code: 67890");

    // 4) Convert and display results.
    for (const auto &numStr : numbers) {
        int value = std::stoi(numStr);
        std::cout << "Number: " << value << "\n";
    }

    // filterPtr will automatically delete the ExtractorFilter on scope exit.
    return 0;
}
```

---

## Notes

- **PIMPL Idiom**  
  This constructor allocates a raw pointer (`d`) to `ExtractorFilterPrivate`. All implementation details (private members, helper functions) reside in the `.cpp` file, keeping the public header clean.
  
- **Destructor Responsibility**  
  The corresponding destructor **must** delete the private implementation to avoid memory leaks:
  ```cpp
  ExtractorFilter::~ExtractorFilter() {
      delete d;
  }
  ```

- **Thread Safety**  
  A newly constructed `ExtractorFilter` is **not** inherently thread-safe. If sharing across threads, external synchronization is required.

- **Performance Consideration**  
  Heap allocation in the constructor can incur a small overhead. For high‑frequency instantiation scenarios, consider object pooling or reuse patterns.

- **Header Dependencies**  
  Users of `ExtractorFilter` do **not** need to include `ExtractorFilterPrivate` or any of its dependencies; only the public header is required.

# ExtractorFilter

```markdown
# `ExtractorFilter` Copy Constructor

```cpp
ExtractorFilter::ExtractorFilter(const ExtractorFilter&) = default;
```

## Overview
The copy constructor for the `ExtractorFilter` class creates a new filter instance by performing a member‐wise copy of an existing one. This is a defaulted copy constructor (introduced in C++11) that duplicates all internal state (primitive data members, STL containers, mutexes, etc.) exactly as they are in the source `ExtractorFilter`.

Use this constructor when you need a distinct `ExtractorFilter` object whose configuration and internal settings match an existing filter.

---

## Parameters

| Name  | Type                           | Description                                       |
|:-----:|:-------------------------------|:--------------------------------------------------|
| other | `const ExtractorFilter&`       | A reference to the existing `ExtractorFilter` to copy. |

---

## Returns
This constructor does not return a value. It initializes a new `ExtractorFilter` object as a copy of `other`.

---

## Exceptions / Error Handling
- **No-throw guarantee (nothrow)**  
  The defaulted copy constructor is `noexcept` if and only if all data members’ copy constructors are themselves `noexcept`.  
- **Potential failure**  
  - If any of the copy operations for non-primitive members (e.g., STL containers) throws (e.g., bad allocation), the copy constructor will propagate that exception.
  - No additional checks or validations are performed by this defaulted constructor.

---

## Examples

### Example 1: Basic Copy Construction
```cpp
#include "ExtractorFilter.hpp"

int main() {
    // Create and configure an initial filter
    ExtractorFilter originalFilter;
    originalFilter.setThreshold(0.75);
    originalFilter.enableStrictMode(true);

    // Use the copy constructor to clone the filter
    ExtractorFilter clonedFilter(originalFilter);

    // Both filters now share the same settings but are independent objects
    clonedFilter.setThreshold(0.50);  // Does not affect originalFilter
    return 0;
}
```

### Example 2: Copying Filters in a Container
```cpp
#include <vector>
#include "ExtractorFilter.hpp"

void processFilters(const std::vector<ExtractorFilter>& filters) {
    for (auto& filt : filters) {
        // process each filter...
    }
}

int main() {
    std::vector<ExtractorFilter> filterPool;
    
    ExtractorFilter baseFilter;
    baseFilter.setName("Base");
    
    // Populate the pool by copying the base filter multiple times
    for (int i = 0; i < 5; ++i) {
        filterPool.emplace_back(baseFilter);
    }

    // Pass the pool by const reference; copies of filters are constructed once above
    processFilters(filterPool);
    return 0;
}
```

---

## Notes
- **Member‐wise copy**  
  This defaulted constructor performs a direct copy of each member in declaration order. If your class holds raw pointers or requires deep copy semantics beyond what the compiler generates, you must define a custom copy constructor.
- **Rule of Zero/Three/Five**  
  Since the copy constructor is explicitly defaulted, ensure that your class either:
  - Relies on the compiler-generated destructor, copy/move constructors, and copy/move assignment operators (Rule of Zero), or  
  - Correctly implements (or defaults) all five special member functions (destructor, copy constructor, copy assignment, move constructor, move assignment) if any non-trivial management is required (Rule of Five).
- **Performance**  
  Defaulted copy constructors are typically optimized by modern compilers and can be as efficient as hand-written ones when member types are trivially copyable.
```

# ExtractorFilter

# ExtractorFilter Move Constructor

```cpp
ExtractorFilter::ExtractorFilter(ExtractorFilter&& other) noexcept = default;
```

---

## Overview

The move constructor for the `ExtractorFilter` class efficiently transfers (moves) the internal state and resources from an existing `ExtractorFilter` instance (`other`) to a newly constructed object. By defaulting this constructor and marking it `noexcept`, the class gains the performance benefits of move semantics (avoiding deep copies) and provides strong guarantees against exceptions during moves.

This move constructor was introduced in C++11 to enable efficient resource management when `ExtractorFilter` objects are stored in containers, returned from functions, or explicitly moved using `std::move`.

---

## Signature

```cpp
ExtractorFilter(ExtractorFilter&& other) noexcept;
```

---

## Parameters

| Name   | Type                      | Description                                                                                 |
| ------ | ------------------------- | ------------------------------------------------------------------------------------------- |
| `other`| `ExtractorFilter&&`       | An rvalue reference to an existing `ExtractorFilter` instance whose state will be moved.   |

---

## Return Value

Constructors do not return a value.

---

## Exceptions

This move constructor is declared `noexcept`. It guarantees **not** to throw any exceptions, which is essential for:

- Strong exception safety in standard containers (e.g., `std::vector`, `std::deque`).
- Optimal performance in algorithms that rely on `noexcept` move operations.

---

## Usage Examples

### Example 1: Direct Move Construction

```cpp
#include <utility>    // for std::move
#include "ExtractorFilter.h"

int main() {
    ExtractorFilter originalFilter;
    // ... configure originalFilter, e.g. originalFilter.setPattern("abc");

    // Move-construct a new filter from originalFilter.
    ExtractorFilter movedFilter(std::move(originalFilter));

    // originalFilter is now in a valid but unspecified state.
    // movedFilter holds the resources (e.g. pattern, buffer) previously owned by originalFilter.
    return 0;
}
```

### Example 2: Returning from a Factory Function

```cpp
#include "ExtractorFilter.h"

// Factory function that creates and returns an ExtractorFilter by value.
ExtractorFilter makeFilter(const std::string& pattern) {
    ExtractorFilter f;
    f.setPattern(pattern);
    return f;  // Move constructor (or RVO) will be used to initialize the caller's object.
}

int main() {
    // The returned filter is constructed in-place or moved into resultFilter.
    ExtractorFilter resultFilter = makeFilter("user-id:\\d+");
    // Use resultFilter to extract data...
    return 0;
}
```

---

## Notes

- **Defaulted Implementation**  
  By using `= default;`, the compiler generates the move constructor automatically, performing memberwise moves of all subobjects in `ExtractorFilter`.

- **State of Source Object**  
  After moving, `other` remains in a *valid but unspecified* state. You may assign a new value to it or destroy it safely.

- **Interplay with Copy Operations**  
  Declaring a move constructor suppresses the implicit copy constructor in C++11+. If you still need copy semantics, ensure you explicitly declare or default the copy constructor and copy assignment operator.

- **`noexcept` Guarantee**  
  Marking the move constructor `noexcept` is critical for:
  1. Allowing standard library containers to optimize reallocations by moving instead of copying.
  2. Providing a strong exception-safety guarantee when `ExtractorFilter` objects are transferred.

---

*End of documentation for `ExtractorFilter::ExtractorFilter(ExtractorFilter&&) noexcept`.*

# mimeType

# `mimeType`

Retrieves the current MIME type string stored in an `ExtractorFilter` instance.

---

## Overview

The `mimeType()` member function returns the MIME type associated with this `ExtractorFilter`. Internally, the MIME type is stored in the private data (Pimpl) of the class. This function provides read-only access to that value, allowing clients to determine what kind of content the filter is configured to handle.

---

## Declaration

```cpp
QString ExtractorFilter::mimeType() const;
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                                                                       |
|-------------|---------------------------------------------------------------------------------------------------|
| `QString`   | The MIME type string (e.g., `"text/plain"`, `"image/png"`).<br>Returns an empty string if no MIME type has been set. |

---

## Exceptions / Error Handling

This function is exception-safe and does not throw any exceptions. If no MIME type has been set on the `ExtractorFilter` instance, an empty `QString` is returned.

---

## Examples

Below are two usage examples demonstrating how to retrieve and use the MIME type from an `ExtractorFilter`.

### Example 1: Basic Retrieval

```cpp
#include <ExtractorFilter.h>
#include <QDebug>

int main()
{
    ExtractorFilter filter;
    // Suppose setMimeType() was called elsewhere, e.g. filter.setMimeType("image/jpeg");
    QString type = filter.mimeType();

    if (!type.isEmpty()) {
        qDebug() << "Configured MIME type is:" << type;
    } else {
        qDebug() << "No MIME type configured on the filter.";
    }

    return 0;
}
```

### Example 2: Conditional Processing Based on MIME Type

```cpp
#include <ExtractorFilter.h>
#include <QFile>
#include <QDebug>

void processFileWithFilter(const QString& filePath, const ExtractorFilter& filter)
{
    QString mime = filter.mimeType();
    if (mime == "text/plain") {
        qDebug() << "Processing plain-text file:" << filePath;
        // ... handle text file
    }
    else if (mime.startsWith("image/")) {
        qDebug() << "Processing image file:" << filePath;
        // ... handle image file
    }
    else {
        qDebug() << "Unsupported MIME type for file:" << filePath << "(" << mime << ")";
    }
}

// Usage
int main()
{
    ExtractorFilter filter;
    filter.setMimeType("image/png");
    processFileWithFilter("/path/to/image.png", filter);
    return 0;
}
```

---

## Notes

- **Const correctness**: This method is marked `const`, guaranteeing that no modification to the filter’s internal state will occur when retrieving the MIME type.
- **Pimpl (D-pointer) usage**: The implementation uses the private data pointer (`d`) idiom to store `m_mimeType`. Calling `mimeType()` simply returns this internal member.
- **Thread safety**: As long as the filter’s private data is not modified concurrently elsewhere, reading the MIME type is thread-safe.
- **Empty value**: An empty `QString` signals that no MIME type has been set. Clients should check for this case before proceeding with extraction or processing logic.
- **No performance overhead**: This is a simple getter; it performs no I/O or heavy computations.

---

*End of documentation for `ExtractorFilter::mimeType()`.*


# setMimeType

```markdown
# `ExtractorFilter::setMimeType`

---

## Overview

The `setMimeType` method configures the MIME type that an `ExtractorFilter` instance will use when filtering or extracting data. Internally, it performs a detach operation on the filter’s shared data (copy‑on‑write) and then updates the private member holding the MIME type. This ensures that if the filter is implicitly shared, modifications do not affect other instances.

---

## Syntax

```cpp
void setMimeType(const QString &mimeType);
```

---

## Parameters

| Name      | Type             | Description                                                                                   |
|:---------:|:----------------:|:----------------------------------------------------------------------------------------------|
| mimeType  | `const QString&` | The Internet media type (MIME type) string to set for this filter, e.g. `"image/png"` or `"text/plain"`. Must follow the `"type/subtype"` format. |

---

## Return Value

```cpp
void
```
This function does not return a value.

---

## Exceptions / Errors

- **Exceptions**: This function does not throw C++ exceptions.
- **Error conditions**:  
  - If an invalid or empty MIME type is provided, no compile‑time or run‑time error is raised, but subsequent filtering operations may not behave as expected.
  - In low‑memory conditions, a failure to allocate internal data may lead to application termination or a Qt fatal error.

---

## Examples

### Example 1: Basic usage

```cpp
#include "extractorfilter.h"

int main()
{
    ExtractorFilter filter;
    // Set the filter to only accept PNG images
    filter.setMimeType("image/png");

    // Now passing files or blobs through this filter
    // will limit the output to PNG-formatted data.
    return 0;
}
```

### Example 2: Changing MIME type at runtime

```cpp
#include "extractorfilter.h"
#include <QDebug>

void processFiles(ExtractorFilter &filter, const QList<QByteArray> &blobs)
{
    // First pass: only extract plain text
    filter.setMimeType("text/plain");
    // ... extract and process text blobs ...

    // Reconfigure filter to extract JSON payloads
    filter.setMimeType("application/json");
    // ... extract and process JSON blobs ...
}

int main()
{
    ExtractorFilter filter;
    QList<QByteArray> binaryBlobs = /* ... load data ... */;
    processFiles(filter, binaryBlobs);
    qDebug() << "Processing completed.";
    return 0;
}
```

---

## Notes and Implementation Details

- **Implicit sharing & copy‑on‑write**  
  The call to `d.detach()` ensures that if multiple `ExtractorFilter` instances share the same underlying data block (via Qt’s implicit sharing), a unique copy is created prior to modification. This preserves thread‑safety and copy semantics.

- **MIME type format**  
  The `mimeType` string should conform to the standard MIME type format:  
  ```
  type "/" subtype [ ";" parameter "=" value ]*
  ```
  Common examples: `"audio/mpeg"`, `"video/mp4; codecs=\"avc1.42E01E\""`, `"application/xml"`.

- **Thread safety**  
  Not reentrant. Do not call `setMimeType()` concurrently on the same `ExtractorFilter` instance from multiple threads without external synchronization.

- **No validation logic**  
  This method does **not** validate the semantic correctness of the MIME type beyond storing the string. For robust filtering, validate or normalize the MIME type string before calling this function.

- **Related methods**  
  - `QString ExtractorFilter::mimeType() const;` — Retrieve the currently set MIME type.  
  - `void ExtractorFilter::clearMimeType();` — Reset the MIME type to its default (empty) state.

---
```

# fieldName

```markdown
# `ExtractorFilter::fieldName()`

---

## Overview

The `fieldName()` member function provides read‑only access to the name of the field that this `ExtractorFilter` instance is configured to extract. It is a simple getter that returns the current field identifier stored in the private implementation (PIMPL) of the filter.

---

## Syntax

```cpp
QString ExtractorFilter::fieldName() const;
```

---

## Parameters

This method does not take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | No parameters. |

---

## Return Value

| Return Type | Description |
|:-----------:|:-----------:|
| `QString`   | The name of the field that the filter will extract. If no name was set (e.g. default‑constructed filter), an empty `QString` is returned. |

---

## Exceptions

This function is guaranteed not to throw any exceptions.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QDebug>
#include "ExtractorFilter.h"

int main() {
    // Assume there's a constructor that accepts a field name
    ExtractorFilter filter("username");

    // Retrieve and print the configured field name
    QString field = filter.fieldName();
    qDebug() << "Extracting field:" << field;
    // Output: "Extracting field: username"

    return 0;
}
```

### Example 2: Checking for an Empty Field Name

```cpp
#include <QDebug>
#include "ExtractorFilter.h"

void processFilter(const ExtractorFilter& filter) {
    if (filter.fieldName().isEmpty()) {
        qWarning() << "Warning: No field name specified for the ExtractorFilter!";
    } else {
        qDebug() << "Field to extract:" << filter.fieldName();
    }
}

int main() {
    // Default-constructed filter (no field name set)
    ExtractorFilter defaultFilter;
    processFilter(defaultFilter);

    // Set filter with a valid field
    ExtractorFilter idFilter("user_id");
    processFilter(idFilter);

    return 0;
}
```

---

## Notes

- **Implementation Detail**:  
  This method simply forwards the call to the private implementation pointer (`d->m_fieldName`) and returns the stored `QString`.  
- **Thread Safety**:  
  Calling `fieldName()` is thread‑safe as long as no other thread is concurrently modifying the same `ExtractorFilter` instance.  
- **Default Value**:  
  If no field name has been explicitly set (e.g., via the constructor or a setter method), `fieldName()` will return an empty string.
- **Performance**:  
  Returning `QString` by value is efficient due to Qt’s implicit sharing (copy‑on‑write) mechanism.

---

*Document generated on* `YYYY-MM-DD`  
```

# setFieldName

```markdown
# `ExtractorFilter::setFieldName`

---

## Overview

`setFieldName` is a simple setter method on the `ExtractorFilter` class that assigns or updates the name of the field this filter will extract. Internally, it ensures that any shared data is detached (via Qt’s implicit‐sharing mechanism) before performing the assignment, so that other instances sharing the same data are not affected.

---

## Signature

```cpp
void ExtractorFilter::setFieldName(const QString &fieldName);
```

---

## Parameters

| Name        | Type              | Description                                                       |
|-------------|-------------------|-------------------------------------------------------------------|
| `fieldName` | `const QString&`  | The new name of the field that the filter should target.          |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- This method itself does not explicitly throw exceptions in its implementation.
- **Note:** Under the hood, calling `d.detach()` may allocate memory if the data is shared, which in turn *could* propagate a `std::bad_alloc` (or a Qt memory‐allocation exception) if allocation fails.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "ExtractorFilter.h"

// ...

ExtractorFilter filter;
filter.setFieldName("username");

// Now `filter` will extract or process the "username" field from incoming records.
```

### Example 2: Dynamic Field Name from Configuration

```cpp
#include "ExtractorFilter.h"
#include <QSettings>

// ...

QSettings settings("MyCompany", "MyApp");
QString configuredField = settings.value("extractor/fieldName", "defaultField").toString();

ExtractorFilter filter;
// Use the field name read from the application settings
filter.setFieldName(configuredField);

// Proceed to apply the filter on data streams...
```

---

## Notes

1. **Qt Implicit Sharing**  
   The private data pointer `d` employs Qt’s implicit‐sharing (`QSharedDataPointer`). Calling `d.detach()` ensures that if multiple `ExtractorFilter` instances share the same underlying data, they will first be unlinked, preventing side‐effects on other instances.

2. **Performance Considerations**  
   - Detaching shared data can incur a deep copy of the private data. If you are repeatedly changing the field name on a heavily shared instance, be aware of the potential copy overhead.
   - If you only instantiate and use one `ExtractorFilter`, the cost of `detach()` is negligible.

3. **Thread Safety**  
   - This method is **not** thread-safe on the same `ExtractorFilter` instance. If you need to set the field name from multiple threads, ensure external synchronization.

4. **Valid Usage**  
   - Always call this setter before you begin processing or extracting data so that the filter is configured with the correct field name.

---

*End of Documentation*
```

# matches

```markdown
# `ExtractorFilter::matches`

---

## Overview

The `matches` method tests whether a given input string satisfies the regular‐expression filter stored in this `ExtractorFilter` instance. Internally, it uses Qt’s `QRegularExpression` API to perform the match. If the underlying pattern is invalid, it logs a debug message (containing the error string and the pattern) before attempting the match.  

---

## Parameters

| Name   | Type               | Description                                                                 |
| ------ | ------------------ | --------------------------------------------------------------------------- |
| `data` | `const QString&`   | The input string to test against the filter’s regular expression pattern.   |

---

## Returns

**Type:** `bool`  
**Description:**  
- Returns `true` if the input string `data` matches the filter’s regular expression (i.e., at least one match is found).  
- Returns `false` if the pattern is invalid or if no match is found in `data`.  

---

## Exceptions / Errors

- **No exceptions are thrown** by this method.  
- If the stored regular expression (`d->m_exp`) is not valid, a debug message is emitted via `qCDebug(Log)` containing:
  - The error message returned by `d->m_exp.errorString()`.
  - The raw pattern string returned by `d->m_exp.pattern()`.

  This debug output helps diagnose invalid patterns but does not stop execution.

---

## Examples

Below are two practical usage examples demonstrating how to configure an `ExtractorFilter` and invoke `matches()`.

### Example 1: Simple Literal Match

```cpp
#include "ExtractorFilter.h"
#include <QDebug>

int main()
{
    ExtractorFilter filter;
    // Suppose setPattern() wraps QRegularExpression::setPattern
    filter.setPattern("Hello, World\\!");  

    QString input = "Hello, World!";
    if (filter.matches(input)) {
        qDebug() << "Exact greeting matched!";
    } else {
        qDebug() << "No match found.";
    }

    return 0;
}
```

**Expected Output:**
```
Exact greeting matched!
```

---

### Example 2: Email Address Validation

```cpp
#include "ExtractorFilter.h"
#include <QDebug>

int main()
{
    ExtractorFilter emailFilter;
    // A basic email validation regex (for demonstration only)
    emailFilter.setPattern(R"((\w+)(\.\w+)*@(\w+\.)+\w+)");

    const QStringList testEmails = {
        "user@example.com",
        "invalid-email@",
        "first.last@sub.domain.org"
    };

    for (const QString &email : testEmails) {
        bool isValid = emailFilter.matches(email);
        qDebug() << email << (isValid ? "is valid." : "is NOT valid.");
    }

    return 0;
}
```

**Expected Output:**
```
"user@example.com" is valid.
"invalid-email@" is NOT valid.
"first.last@sub.domain.org" is valid.
```

---

## Notes

- **Logging**  
  - The method leverages Qt’s categorized debug logging (`qCDebug(Log)`) to report invalid regex patterns but does not otherwise interrupt the flow. Ensure your application’s debug category `Log` is configured to capture these messages if you rely on them.
- **Thread Safety**  
  - Like most Qt container‐ and regex‐based operations, this call is reentrant, but modifying the internal `QRegularExpression` (e.g., via `setPattern`) concurrently with calls to `matches()` is **not** thread-safe.
- **Performance Considerations**  
  - Complex regular-expression patterns can be expensive. If you intend to reuse the same pattern across many inputs, the cost of pattern compilation is incurred only once when you configure the filter (not per match).
- **Pattern Syntax**  
  - The filter uses Qt’s `QRegularExpression` syntax. See [Qt Regular Expressions](https://doc.qt.io/qt-5/qregularexpression.html) for pattern details and advanced features (lookahead, lookbehind, etc.).

---

**See Also:**  
- `QRegularExpression`  
- `QRegularExpressionMatch`  
- `ExtractorFilter::setPattern(const QString &pattern)`
```

### Method Implementation

```cpp
bool ExtractorFilter::matches(const QString &data) const
{
    if (!d->m_exp.isValid()) {
        qCDebug(Log) << d->m_exp.errorString() << d->m_exp.pattern();
    }
    return d->m_exp.match(data).hasMatch();
}
```
```

# needsFieldName

# `needsFieldName`

Determines whether a given MIME type requires an explicit “name” (field) parameter when constructing or processing multipart MIME messages. By convention, the two most generic content types—`text/plain` and `application/octet-stream`—do **not** require a name field, whereas all other MIME types typically do.

---

## Overview

When building MIME parts (for example, attachments in an email or parts of an HTTP multipart upload), some content types need an explicit `name` parameter in their `Content-Type` header to disambiguate or to hint at how the payload should be handled.  
The `needsFieldName` helper function returns `false` for the two “fallback” types (`text/plain` and `application/octet-stream`) and `true` for any other MIME type.

---

## Function Signature

```cpp
static bool needsFieldName(const QString &mimeType);
```

---

## Parameters

| Name       | Type           | Description                                                                                   |
|------------|----------------|-----------------------------------------------------------------------------------------------|
| `mimeType` | `const QString &` | The MIME type to check, e.g. `"text/plain"`, `"image/png"`, `"application/json"`. Must be a valid, lower‑case ASCII string (no leading/trailing whitespace). |

---

## Returns

| Type  | Description                                                                                                        |
|-------|--------------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if the provided `mimeType` is **not** `"text/plain"` and **not** `"application/octet-stream"`. <br>`false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw exceptions.  
It performs a simple string comparison using `QLatin1StringView` to avoid allocations, and will return `true` for any MIME type that does not exactly match the two special cases.

---

## Examples

### Example 1: Skipping the name field for plain text

```cpp
#include <QString>
#include <iostream>

// Assume needsFieldName is declared somewhere
// static bool needsFieldName(const QString &mimeType);

int main() {
    QString mime = QStringLiteral("text/plain");

    if (needsFieldName(mime)) {
        std::cout << "Attach name parameter for: " << mime.toStdString() << "\n";
    } else {
        std::cout << "No name parameter needed for: " << mime.toStdString() << "\n";
    }
    // Output: No name parameter needed for: text/plain

    return 0;
}
```

### Example 2: Requiring the name field for an image

```cpp
#include <QString>
#include <iostream>

// static bool needsFieldName(const QString &mimeType);

void addMultipartPart(const QString &mimeType, const QByteArray &data) {
    if (needsFieldName(mimeType)) {
        std::cout << "Content-Type: " << mimeType.toStdString()
                  << "; name=\"attachment\"\n";
    } else {
        std::cout << "Content-Type: " << mimeType.toStdString() << "\n";
    }
    // ... write data ...
}

int main() {
    QString imageMime = QStringLiteral("image/png");
    QByteArray imageData; // suppose this holds your PNG bytes
    addMultipartPart(imageMime, imageData);
    // Output:
    // Content-Type: image/png; name="attachment"

    return 0;
}
```

### Example 3: Other use case with application/json

```cpp
QString jsonMime = QStringLiteral("application/json");
if (needsFieldName(jsonMime)) {
    // Will be true, since JSON is neither text/plain nor octet-stream
    // Add explicit field name or filename
}
```

---

## Notes

- **Case Sensitivity**  
  The comparison is **case-sensitive**. Pass in a lower-case ASCII string (e.g. `"image/jpeg"`, not `"Image/JPEG"`).
- **Using `QLatin1StringView`**  
  Internally, `needsFieldName` compares against two `QLatin1StringView` literals (`"text/plain"` and `"application/octet-stream"`) to minimize temporary allocations and to speed up the comparison.
- **No Defaults Beyond the Two**  
  Only the two most generic MIME types are treated as not needing a name. Any custom, vendor-specific, or less common type—such as `application/xml`, `text/html`, or `video/mp4`—will return `true`.
- **Thread Safety**  
  This function is `static` and stateless. It is safe to call concurrently from multiple threads.
- **Integration**  
  Typically used in libraries or utility modules that assemble MIME multipart payloads (e.g., email clients, HTTP uploaders). Keep your MIME-type strings canonical (trimmed and lower-case) before passing them in.

# readEnum

# `readEnum`

---

## Overview

The `readEnum` function template simplifies converting a JSON string value into a C++ enum of type `T` using Qt’s meta-object system. It reads a string from a `QJsonValue`, looks up the corresponding enum key via `QMetaEnum`, and returns the matching enum value. If the JSON value is not a string or the key lookup fails, a user-specified default enum value is returned.

---

## Function Signature

```cpp
template<typename T>
static T readEnum(const QJsonValue &v, T defaultValue = {});
```

---

## Parameters

| Name           | Type                           | Description                                                                                                                                                                     |
| -------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v`            | `const QJsonValue&`            | The JSON value to be interpreted as an enum key. Must be a string: the textual name of an enum constant declared in `T`.                                                          |
| `defaultValue` | `T`                            | The fallback enum value to return if `v` is not a string or if the lookup fails. Defaults to `T{}` (zero-initialized value of `T`).                                             |

---

## Return Value

**Type:** `T`

Returns the enum value corresponding to the string in the JSON value. If:
- `v` is not a string, **or**
- the string does not match any key in the enum meta-information,

then `defaultValue` is returned.

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- Invalid inputs (non-string JSON value or unrecognized key) are handled gracefully by returning `defaultValue`.

---

## Examples

### Example 1: Converting a Qt Enum

Assume you want to read a `Qt::DayOfWeek` value from JSON:

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonValue>
#include <QMetaEnum>
#include <iostream>

// Read day-of-week enum from JSON
QJsonObject obj = QJsonDocument::fromJson(R"({ "weekday": "Friday" })").object();
QJsonValue dayVal = obj.value("weekday");

Qt::DayOfWeek day = readEnum<Qt::DayOfWeek>(dayVal, Qt::Monday);
std::cout << "Parsed day: " << day << std::endl;  // Outputs: Parsed day: 5
```

### Example 2: Using a Custom Enum with Q_GADGET

Define a custom enum inside a Qt-enabled struct or class:

```cpp
#include <QObject>
#include <QMetaEnum>
#include <QJsonDocument>
#include <QJsonValue>
#include <QJsonObject>
#include <iostream>

struct ColorPalette {
    Q_GADGET
public:
    enum Color {
        Red,
        Green,
        Blue
    };
    Q_ENUM(Color)
};

// Read color from JSON, defaulting to Green
QJsonObject paletteObj = QJsonDocument::fromJson(R"({ "color": "Blue" })").object();
ColorPalette::Color color = readEnum<ColorPalette::Color>(
    paletteObj.value("color"),
    ColorPalette::Green
);

std::cout << "Selected color: " << color << std::endl; // Outputs: Selected color: 2
```

---

## Notes

- **Qt Meta-Object Requirement**  
  The enum type `T` must be registered with Qt’s meta-object system via `Q_ENUM` (within a `QObject` subclass) or `Q_GADGET + Q_ENUM` (within a non-`QObject` struct or class). Otherwise, `QMetaEnum::fromType<T>()` will not contain any keys, and lookups will always fail.

- **Case Sensitivity**  
  Enum key lookup is **case sensitive** and must match exactly the identifier used in the `Q_ENUM` declaration.

- **Performance**  
  `QMetaEnum::keyToValue(...)` performs a linear search through registered keys. For enums with many values or in hot loops, consider caching the `QMetaEnum` instance.

- **Default Value**  
  The default value can be explicitly provided to handle unknown or missing keys. If omitted, it defaults to the zero-initialized enum value (`T{}`).

---

*End of Documentation*

# load

```markdown
# `ExtractorFilter::load`

## Overview

The `load` method configures an `ExtractorFilter` instance from a JSON object. It reads and validates four keys from the JSON:

- **mimeType** (required): the content type this filter applies to.  
- **field** (optional): the name of the field or form parameter to extract.  
- **match** (optional): a regular‐expression pattern used for matching within the field.  
- **scope** (optional): an enum value defining where to apply the filter (defaults to `Current`).

After reading these values, `load()` verifies that the filter is consistent (e.g. the MIME type is non‐empty, the regex is valid, and a field name is provided if required by the MIME type). If everything checks out, it returns `true`; otherwise it returns `false`.

---

## Function Signature

```cpp
bool ExtractorFilter::load(const QJsonObject &obj);
```

---

## Parameters

| Name | Type                   | Description                                                                                                                                                   |
|:----:|------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `obj`| `const QJsonObject &`  | A JSON object containing the configuration for this filter. Supported keys:<br/> • `"mimeType"` (QString) — **required**; the MIME type to filter on. <br/>• `"field"` (QString) — optional; field name to extract or match.<br/>• `"match"` (QString) — optional; a regular‐expression pattern.<br/>• `"scope"` (QString or int) — optional; the filter scope (defaults to `ExtractorFilter::Current`). |

---

## Returns

| Return Type | Description                                                                                                                       |
|-------------|-----------------------------------------------------------------------------------------------------------------------------------|
| `bool`      | `true` if **all** of the following are satisfied:<br/>  • `mimeType` is non‐empty.<br/>  • The regex from `"match"` is valid.<br/>  • If the MIME type requires a field name (`needsFieldName(mimeType) == true`), then `"field"` is non‐empty.<br/><br/>Otherwise returns `false`. |

---

## Errors / Logging

- If `"mimeType"` is missing or empty, a debug message is emitted via `qCDebug(Log)`:
  ```
  unspecified filter MIME type
  ```
- Invalid or unparsable `"scope"` values fall back to the default scope (`ExtractorFilter::Current`) but do not abort `load()`.
- No exceptions are thrown; failure conditions are signaled by returning `false`.

---

## Examples

### Example 1: Load a plain‐text filter with explicit field and pattern

```cpp
// JSON file "textFilter.json":
// {
//   "mimeType": "text/plain",
//   "field":    "subject",
//   "match":    "\\bURGENT\\b",
//   "scope":    "All"
// }

QFile file(QStringLiteral("textFilter.json"));
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Could not open JSON file";
    return;
}

QJsonDocument doc = QJsonDocument::fromJson(file.readAll());
if (!doc.isObject()) {
    qWarning() << "Expected a JSON object for ExtractorFilter configuration";
    return;
}

ExtractorFilter filter;
if (!filter.load(doc.object())) {
    qWarning() << "Failed to load ExtractorFilter from JSON";
} else {
    // filter is now set to match the word "URGENT" in the "subject" field,
    // across the scope "All".
}
```

### Example 2: Load an image/png filter without specifying a field

```cpp
// Construct a JSON object in code:
// {
//   "mimeType": "image/png",
//   "match":    "^cover_.*\\.png$"
//   // "field" and "scope" omitted intentionally
// }

QJsonObject imgFilterJson;
imgFilterJson.insert(QLatin1StringView("mimeType"), QStringLiteral("image/png"));
imgFilterJson.insert(QLatin1StringView("match"), QStringLiteral("^cover_.*\\.png$"));

ExtractorFilter imgFilter;
if (imgFilter.load(imgFilterJson)) {
    // "image/png" does not strictly require a field name (see needsFieldName),
    // and the regex is valid — load() returns true.
} else {
    qWarning() << "Invalid configuration for image/png filter";
}
```

---

## Notes

### Field Name Requirement

Whether a `field` entry is mandatory depends on the MIME type. Internally, this uses the helper:

```cpp
static bool needsFieldName(const QString &mimeType);
```

As documented separately, `needsFieldName` returns `false` only for `"text/plain"` and `"application/octet-stream"`. All other MIME types require a non‐empty `"field"` in order for `load()` to succeed.

### Regular Expression Validation

- The `"match"` pattern is compiled into a `QRegularExpression`.  
- If the pattern is invalid (`d->m_exp.isValid()` returns `false`), `load()` will fail and return `false`.

### Scope Parsing

- The `"scope"` key is parsed via `readEnum<ExtractorFilter::Scope>(...)`.  
- Unrecognized or missing `"scope"` values default to `ExtractorFilter::Current`.

### Copy‑On‑Write / Thread Safety

- `d.detach()` at the start implements copy‑on‑write semantics for the private data pointer.  
- Each instance of `ExtractorFilter` can safely be configured in parallel as long as they do not share the same object.

---

*End of `ExtractorFilter::load` documentation.*
```

# toJson

# `ExtractorFilter::toJson`

Serializes an `ExtractorFilter` instance into a JSON object, capturing its MIME type, optional field name, matching pattern, and scope. This JSON representation can be used for persistence, debugging, or inter‑process communication.

```cpp
QJsonObject ExtractorFilter::toJson() const;
```

---

## Overview

The `toJson()` method builds a `QJsonObject` containing all of the filter’s key properties:

| JSON Key  | Description                                                                                                   |
|-----------|---------------------------------------------------------------------------------------------------------------|
| `mimeType`| The MIME type to filter on (e.g. `"text/plain"`, `"image/png"`).                                               |
| `field`   | _(Optional)_ The name of the part/field if the MIME type requires an explicit field name.                     |
| `match`   | The pattern (regular expression or literal) used to match content.                                             |
| `scope`   | The stringified name of the filter’s scope (converted from the `Scope` enum).                                 |

Internally, `toJson()` will only emit the `field` entry when `needsFieldName(mimeType)` returns `true`—that is, whenever the MIME type is **not** one of the two generic types (`text/plain` or `application/octet-stream`).

---

## Parameters

This member function takes **no** parameters.

---

## Returns

| Type          | Description                                                                                                                                                     |
|---------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `QJsonObject` | A JSON object containing the filter’s properties. The object will always have `mimeType`, `match`, and `scope` keys; `field` appears only if explicitly needed. |

---

## Exceptions / Errors

This function does **not** throw exceptions. All operations use Qt’s value-type APIs (`QJsonObject::insert`, `QLatin1StringView`, `QMetaEnum`) and are exception‑safe. If the internal enum-to-string conversion fails, the `scope` field will simply be an empty string.

---

## Examples

### Example 1: Basic Serialization

```cpp
#include <QCoreApplication>
#include <QDebug>
#include <QJsonDocument>
#include "extractorfilter.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Suppose ExtractorFilter has a factory or constructor that takes mimeType, fieldName, pattern, scope.
    ExtractorFilter filter(QStringLiteral("image/png"),
                           QStringLiteral("attachment"),
                           QRegularExpression("\\.(png|jpg)$"),
                           ExtractorFilter::Scope::FileName);

    QJsonObject json = filter.toJson();
    qDebug().noquote() << QJsonDocument(json).toJson(QJsonDocument::Indented);

    // Possible output:
    // {
    //     "mimeType": "image/png",
    //     "field": "attachment",
    //     "match": "\\.(png|jpg)$",
    //     "scope": "FileName"
    // }

    return 0;
}
```

### Example 2: Skipping the `field` for a Generic MIME Type

```cpp
ExtractorFilter textFilter(QStringLiteral("text/plain"),
                           QString(),  // field name is irrelevant for text/plain
                           QRegularExpression("hello"),
                           ExtractorFilter::Scope::Content);

QJsonObject textJson = textFilter.toJson();
qDebug().noquote() << QJsonDocument(textJson).toJson();

// Output (note absence of "field"):
// {"mimeType":"text/plain","match":"hello","scope":"Content"}
```

---

## Notes

- **Conditional `field` Insertion**  
  The helper function `needsFieldName(const QString &mimeType)` (see its documentation) returns `false` for the two fallback types—`text/plain` and `application/octet-stream`—and `true` otherwise. Only when `true` will `toJson()` include the `"field"` key in the resulting object.
  
- **Enum-to-String Conversion**  
  The filter’s `Scope` enum is converted to a string using `QMetaEnum::valueToKey()`. If the enum value is invalid or not registered with Qt’s meta‑object system, `scope` becomes an empty string.
  
- **Performance Considerations**  
  All string literals are wrapped in `QLatin1StringView` to minimize temporary allocations and improve insertion performance on the `QJsonObject`.
  
- **Thread Safety**  
  `toJson()` is a `const` member function and does not modify shared state beyond the object’s own data. As long as no other thread modifies the same `ExtractorFilter` instance concurrently, this method is safe to call from multiple threads.
  
- **Usage Context**  
  This JSON serialization is ideal for:
  - Persisting filter definitions to disk or settings.
  - Transmitting filter configurations over IPC/HTTP.
  - Debugging or logging filter criteria in human‑readable form.

# pattern

# `ExtractorFilter::pattern` Method Documentation

---

## Overview

Retrieves the raw regular-expression pattern currently used by the `ExtractorFilter`. Internally, `ExtractorFilter` wraps a `QRegularExpression` (or `QRegExp`) instance via a private implementation pointer (`d->m_exp`). This accessor returns the exact pattern string that was used to construct or configure that regular expression.

---

## Syntax

```cpp
QString ExtractorFilter::pattern() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Return Value

| Return Type | Description |
|-------------|-------------|
| `QString`   | The current regular-expression pattern string stored inside the filter. If no pattern was set, an empty `QString` is returned. |

---

## Exceptions / Error Handling

This method is guaranteed **not** to throw C++ exceptions. It simply returns the stored pattern string. Any potential errors (e.g., invalid regular-expression syntax) would have been reported or handled at the time the pattern was set, not when it is retrieved.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QString>
#include "ExtractorFilter.h"

int main()
{
    ExtractorFilter filter;
    filter.setPattern(R"(\b\d{3}-\d{2}-\d{4}\b)");  // e.g. Social Security number pattern

    // Retrieve and print the pattern
    QString regexPattern = filter.pattern();
    qDebug() << "Current pattern is:" << regexPattern;
    // Output: Current pattern is: "\b\d{3}-\d{2}-\d{4}\b"

    return 0;
}
```

### Example 2: Integration in a Text-Processing Pipeline

```cpp
#include <QStringList>
#include <QDebug>
#include "ExtractorFilter.h"

void extractAndReportPattern()
{
    ExtractorFilter emailFilter;
    emailFilter.setPattern(R"(([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}))");

    // Log the filter’s pattern before processing
    qInfo() << "Using email-extraction pattern:" << emailFilter.pattern();

    // Suppose processText returns all matches for the given filter
    QString sampleText = "Contact us at support@example.com or sales@domain.org.";
    QStringList foundEmails = emailFilter.processText(sampleText);

    qInfo() << "Found emails:" << foundEmails;
}

// Sample output:
// INFO  Using email-extraction pattern: "([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})"
// INFO  Found emails: ("support@example.com", "sales@domain.org")
```

---

## Notes

- **Const Correctness:**  
  `pattern()` is marked `const`, ensuring it does not modify the internal state of `ExtractorFilter`.

- **PIMPL Usage:**  
  The implementation leverages a private data pointer (`d`) that holds a `QRegularExpression` (or similar) object. This accessor simply calls `d->m_exp.pattern()` under the hood.

- **Empty Pattern:**  
  If no pattern has been set via `setPattern()`, this method will return an empty `QString`. You may want to check for an empty result before using it in downstream operations.

- **Regular Expression Flavor:**  
  The exact syntax and supported features of the returned pattern follow Qt’s `QRegularExpression` (or `QRegExp`) rules. Refer to Qt’s documentation for details on quantifiers, look‑arounds, escape sequences, and performance considerations.

- **Thread Safety:**  
  Reading the pattern via this accessor is thread‑safe only if no other thread is modifying the `ExtractorFilter` instance concurrently. Ensure proper synchronization if accessing from multiple threads.

---

*End of `ExtractorFilter::pattern` documentation.*

# setPattern

# `ExtractorFilter::setPattern`

```cpp
void ExtractorFilter::setPattern(const QString &pattern);
```

---

## Overview

The `setPattern` method assigns a new regular‐expression pattern to this `ExtractorFilter`. Internally, it employs Qt’s copy‑on‑write semantics to ensure that changes do not affect other filter instances sharing the same internal data. Once detached, it updates the underlying `QRegularExpression` (or `QRegExp` in older Qt versions) with the provided pattern string. Subsequent calls to the filter’s matching/extraction functions will use this new pattern.

---

## Parameters

| Name      | Type           | Description                                                                                         |
|:----------|:---------------|:----------------------------------------------------------------------------------------------------|
| `pattern` | `const QString &` | A Unicode string containing the regular‐expression pattern to use for matching and extraction.  |

---

## Returns

This function does **not** return a value (`void`).

---

## Exceptions / Error Handling

- **No exceptions are thrown** by `setPattern`.  
- If `pattern` is syntactically invalid according to the underlying Qt regex engine, the internal `QRegularExpression` (or `QRegExp`) object will enter an *invalid* state.  
- You can detect this invalid state by querying:
  ```cpp
  if (!filter.pattern().isValid()) {
      qWarning() << "Invalid regex pattern:" << filter.pattern().errorString();
  }
  ```

---

## Examples

### Example 1 – Simple Line Extraction

Extract all lines that start with a timestamp (`[HH:MM:SS]`) followed by a message body:

```cpp
#include "ExtractorFilter.h"
#include <QStringList>
#include <QDebug>

int main()
{
    ExtractorFilter filter;
    // Pattern with a capturing group for the message
    filter.setPattern(R"(^\[(\d{2}:\d{2}:\d{2})\]\s*(.*)$)");

    QStringList lines = {
        "[12:34:56] System started",
        "[12:35:00] Connection established",
        "Invalid line"
    };

    for (const QString &line : lines) {
        if (filter.match(line)) {
            // Assuming match() populates capture groups
            QString timestamp = filter.captured(1);
            QString message   = filter.captured(2);
            qDebug() << timestamp << ":" << message;
        }
    }

    return 0;
}
```

### Example 2 – Extracting CSV Fields

Use a simple regex to pull out comma‐separated values (naïve CSV parsing):

```cpp
#include "ExtractorFilter.h"
#include <QString>
#include <QDebug>

int main()
{
    ExtractorFilter filter;
    // Matches non-quoted CSV fields or fields enclosed in double quotes
    filter.setPattern(R"(([^,"]+)|"([^"]*)")");

    QString csvLine = R"(John,Doe,"123, Main Street",NY)";
    if (filter.matchAll(csvLine)) {
        // matchAll() returns a list of captures for each match
        for (const auto &capture : filter.capturedList()) {
            qDebug() << "Field:" << capture;
        }
    }

    return 0;
}
```

---

## Notes

1. **Copy‑On‑Write Semantics**  
   The call to `d.detach()` ensures that if multiple `ExtractorFilter` instances share the same internal data (via `QSharedDataPointer`), this instance gets its own private copy before modifying the regex. This guarantees safe, independent modifications without unintended side effects.

2. **Qt Regex Engine**  
   - In **Qt 5+**, `m_exp` is typically a `QRegularExpression`.  
   - In **Qt 4**, it may be a `QRegExp`.  
   The supported pattern syntax and features depend on the Qt version in use. Refer to the [Qt Regular Expression Reference](https://doc.qt.io/) for details.

3. **Thread Safety**  
   - Individual instances of `ExtractorFilter` are **not** thread‑safe.  
   - After calling `setPattern`, avoid sharing the same `ExtractorFilter` object across threads without external synchronization.

4. **Performance Considerations**  
   - Setting a pattern recompiles the regex internally. For high‑frequency pattern changes, consider reusing or caching the `ExtractorFilter` when possible.  
   - Complex regex patterns (look‑arounds, backtracking) can have significant performance implications on large inputs.

5. **Validating Patterns**  
   Always check the validity of the pattern if it’s coming from an external or user‑supplied source:
   ```cpp
   filter.setPattern(userInputPattern);
   if (!filter.pattern().isValid()) {
       qWarning() << "Bad regex:" << filter.pattern().errorString();
   }
   ```

---

*End of `ExtractorFilter::setPattern` documentation.*

# scope

# `ExtractorFilter::scope` Method

Retrieves the current extraction scope of the `ExtractorFilter` instance.

---

## Overview

The `scope()` member function returns the active extraction scope for this filter.  
The extraction scope (represented by the `ExtractorFilter::Scope` enum) defines which portions or contexts of data the filter will operate on. This is often used to limit or categorize the areas where the extractor applies its logic (for example, global vs. local processing).

```cpp
ExtractorFilter::Scope scope() const;
```

---

## Declaration

```cpp
ExtractorFilter::Scope ExtractorFilter::scope() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description         |
|-----------|------|---------------------|
| —         | —    | (No parameters.)    |

---

## Return Value

| Return Type                  | Description                                                                 |
|------------------------------|-----------------------------------------------------------------------------|
| `ExtractorFilter::Scope`     | The current scope of this `ExtractorFilter` instance, as defined by the `Scope` enum. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It performs a simple, non-failing read of an internal member.

---

## Examples

### Example 1: Querying and Printing the Current Scope

```cpp
#include <iostream>
#include "extractorfilter.h"

int main() {
    ExtractorFilter filter;
    // Assume default-constructed scope is Scope::Global
    ExtractorFilter::Scope current = filter.scope();

    std::cout << "Current extraction scope: ";
    switch (current) {
        case ExtractorFilter::Scope::Global:
            std::cout << "Global\n";
            break;
        case ExtractorFilter::Scope::Local:
            std::cout << "Local\n";
            break;
        case ExtractorFilter::Scope::Custom:
            std::cout << "Custom\n";
            break;
        // handle other enum values as needed
    }

    return 0;
}
```

### Example 2: Adapting Behavior Based on Scope

```cpp
#include "extractorfilter.h"

void processData(const ExtractorFilter& filter) {
    if (filter.scope() == ExtractorFilter::Scope::Local) {
        // Perform a quick, localized extraction
        performLocalExtraction();
    } else {
        // Perform a full dataset (global) extraction
        performGlobalExtraction();
    }
}

int main() {
    ExtractorFilter myFilter;
    myFilter.setScope(ExtractorFilter::Scope::Local);
    processData(myFilter);
    return 0;
}
```

---

## Notes

- **Pimpl Idiom**  
  This method uses the private implementation pointer (`d`) to read the internal `m_scope` member:
  ```cpp
  return d->m_scope;
  ```
  This keeps header dependencies minimal and preserves binary compatibility when implementation details change.

- **Const-Correctness**  
  Marked `const`, so it can be called on `const ExtractorFilter&` or temporary objects without modifying the filter state.

- **Performance**  
  Returning a simple enum is extremely lightweight (no heap allocation or locks).

- **Related Methods**  
  - `ExtractorFilter::setScope(Scope newScope)` — set or change the extraction scope  
  - `ExtractorFilter::Scope` — definition of the possible scope values  

---

*End of `scope()` documentation.*

# setScope

# `ExtractorFilter::setScope`

---

## Overview

The `setScope` function allows you to specify the operational “scope” of an `ExtractorFilter` instance. Internally, the filter uses a shared-data (d-pointer) mechanism; calling this method ensures that the filter’s private data is detached (copy‑on‑write) before updating its scope. Once set, the filter will apply extraction logic according to the newly assigned `Scope` value.

---

## Signature

```cpp
void ExtractorFilter::setScope(Scope scope);
```

---

## Parameters

| Name    | Type  | Description                                                                                       |
| :------ | :---- | :------------------------------------------------------------------------------------------------ |
| `scope` | `Scope` | An enumeration value indicating the desired filtering scope. This will replace the filter’s current scope. |

> **Related Type**:  
> ```cpp
> enum class Scope {
>     Global,   // Apply filter across all available resources
>     Local,    // Restrict filter to current context or module
>     Custom    // Use a user-defined or extended scope
> };
> ```

---

## Returns

`void` — This method does not return a value.

---

## Exceptions / Errors

- **No exceptions are thrown** by `setScope` itself.
- **Undefined behavior** may occur if the internal data pointer (`d`) is in an invalid state (e.g., uninitialized).  
  Ensure the `ExtractorFilter` object has been properly constructed before calling this method.

---

## Usage Examples

### Example 1: Switching to a Global Scope

```cpp
#include "ExtractorFilter.h"

int main()
{
    ExtractorFilter filter;
    // By default, the filter might be in Local scope.
    // Switch to Global scope to process all available resources.
    filter.setScope(Scope::Global);

    // Execute extraction logic...
    filter.apply();
    return 0;
}
```

### Example 2: Dynamically Changing Scope at Runtime

```cpp
#include "ExtractorFilter.h"
#include <iostream>

void processData(ExtractorFilter& filter, bool useLocal)
{
    if (useLocal) {
        filter.setScope(Scope::Local);
        std::cout << "Filter set to Local scope.\n";
    } else {
        filter.setScope(Scope::Global);
        std::cout << "Filter set to Global scope.\n";
    }

    // Run the filter and collect results based on the new scope
    auto results = filter.extract();
    // ...
}

int main()
{
    ExtractorFilter myFilter;
    // Start processing in global mode
    processData(myFilter, /*useLocal=*/false);

    // Later switch to local mode
    processData(myFilter, /*useLocal=*/true);
    return 0;
}
```

---

## Notes

- **Copy-on-Write (COW) Detach**  
  Internally, `d.detach()` is invoked to ensure that any shared data is unlinked before modification. This is a typical [pImpl (pointer-to-implementation)](https://en.cppreference.com/w/cpp/language/pimpl) or Qt-style `QSharedDataPointer` pattern to maintain efficient copy semantics.
  
- **Thread Safety**  
  Modifying the scope (and thus detaching the private data) is **not** inherently thread-safe. If multiple threads share the same `ExtractorFilter` instance, external synchronization (e.g., a mutex) is required when calling `setScope`.
  
- **Default Scope**  
  If no scope is explicitly set after construction, the filter may default to `Scope::Local` (implementation-defined). Always call `setScope(...)` if you need a specific behavior.

- **Performance Consideration**  
  Detaching shared data has a minor performance cost. Avoid changing the scope in tight inner loops; instead, batch your scope updates when possible.

---

*End of documentation for `ExtractorFilter::setScope`*

# valueForJsonPath

# `valueForJsonPath`

```cpp
static QString valueForJsonPath(const QJsonObject &obj, const QString &path)
{
    const auto pathSections = QStringView(path).split(QLatin1Char('.'));
    QJsonValue v(obj);
    for (const auto &pathSection : pathSections) {
        if (!v.isObject()) {
            return {};
        }
        v = v.toObject().value(pathSection.toString());
    }
    return v.toString();
}
```

---

## Overview

`valueForJsonPath` is a utility function that traverses a `QJsonObject` using a dot‑delimited path and returns the resulting value as a `QString`.  

- If **every** section of the path exists and the final node is a JSON string, that string is returned.  
- If any section of the path does not exist (or is not an object midway), or if the final JSON value is not a string, the function returns an empty `QString`.

This is especially handy for quick reads of deeply nested JSON data when you only care about string values.

---

## Parameters

| Name   | Type                 | Description                                                                                     |
| ------ | -------------------- | ----------------------------------------------------------------------------------------------- |
| `obj`  | `const QJsonObject&` | The root JSON object from which to begin traversal.                                             |
| `path` | `const QString&`     | A dot‑delimited sequence of keys (e.g. `"user.address.city"`). Each segment must correspond to a JSON object member. |

---

## Returns

**Type:** `QString`  
**Description:**  
- The string stored at the end of the JSON path if it exists and is of type `QJsonValue::String`.  
- An empty `QString` (`""`) in all other cases:
  - A section in the path is missing.
  - Along the way, a non-object value is encountered before the last segment.
  - The final value exists but is not a string (e.g. number, boolean, array, object).

---

## Exceptions / Errors

- **No exceptions are thrown** by this function.
- Failure conditions (missing key, wrong type, non-string final value) are reported by returning an empty `QString`.

---

## Examples

### Example 1: Simple Nested Access

```cpp
#include <QCoreApplication>
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>

// Suppose our JSON is:
// {
//     "user": {
//         "name": "Alice",
//         "address": {
//             "city": "Wonderland",
//             "zip": "12345"
//         }
//     }
// }

QJsonObject root = QJsonDocument::fromJson(R"(
{
    "user": {
        "name": "Alice",
        "address": {
            "city": "Wonderland",
            "zip": "12345"
        }
    }
}
)").object();

// Retrieve the city:
QString city = valueForJsonPath(root, "user.address.city");
qDebug() << city;  // Output: "Wonderland"

// Attempt to retrieve a non-existent field:
QString phone = valueForJsonPath(root, "user.phone.number");
qDebug() << phone; // Output: ""  (empty string)
```

---

### Example 2: Handling Non-String Values

```cpp
// JSON example with mixed types:
// {
//     "product": {
//         "id": 101,
//         "name": "Gadget",
//         "price": 19.99,
//         "tags": ["tech", "sale"]
//     }
// }

QJsonObject productObj = QJsonDocument::fromJson(R"(
{
    "product": {
        "id": 101,
        "name": "Gadget",
        "price": 19.99,
        "tags": ["tech","sale"]
    }
}
)").object();

// Retrieve the product name (string):
QString name = valueForJsonPath(productObj, "product.name");
qDebug() << name;  // "Gadget"

// Attempt to retrieve the numeric ID as a string:
QString idString = valueForJsonPath(productObj, "product.id");
qDebug() << idString;  // ""  (empty, because id is not a JSON string)

// Attempt to access an array element (unsupported):
QString firstTag = valueForJsonPath(productObj, "product.tags.0");
qDebug() << firstTag; // ""  (empty, because tags is an array, not an object)
```

---

## Notes

1. **Dot-Delimited Only**  
   Path segments are split on the literal dot character (`.`). JSON keys containing dots (`"weird.key"`) cannot be accessed with this function.

2. **String-Only Return**  
   Internally, the final `QJsonValue::toString()` is called without a default.  
   - If the final value is not of type `String`, `toString()` yields `""`.  
   - There is no automatic conversion of numbers, booleans, arrays, or objects into string form.

3. **Early Exit on Non-Object**  
   As soon as a path segment points to a non-object before the last segment, the function bails out and returns an empty string.

4. **Performance Considerations**  
   - Uses `QStringView` to split without extra memory allocations for the path segments.  
   - Each lookup invokes `QJsonObject::value()`, which is O(log n) or better, depending on the underlying implementation.

5. **Thread Safety**  
   - The function itself is reentrant and does not modify shared state.  
   - Ensure the `QJsonObject` passed in is not being mutated concurrently elsewhere if used in a multithreaded context.

---

By following this pattern, `valueForJsonPath` offers a concise way to read deeply nested string values out of a `QJsonObject` with minimal boilerplate.

# v

# `v`

Constructs a `QJsonValue` representing a JSON object. This lightweight factory function (or inline wrapper) makes it more concise to convert a `QJsonObject` into a `QJsonValue` for use in JSON documents, arrays, or other APIs that consume `QJsonValue`.

```cpp
QJsonValue v(const QJsonObject& obj);
```

---

## Overview

In Qt’s JSON API, a `QJsonValue` is a generic container for any JSON type (null, bool, number, string, object, array). The helper function `v()` accepts a `QJsonObject` and returns a `QJsonValue` of type `Object` that wraps the given object. This is particularly useful when you want to embed or serialize nested objects without repeatedly spelling out the `QJsonValue(obj)` constructor call.

---

## Parameters

| Name | Type            | Description                                               |
|:-----|:----------------|:----------------------------------------------------------|
| `obj`| `QJsonObject`   | The JSON object to wrap. The returned `QJsonValue` will hold this object by value. |

---

## Returns

| Type          | Description                                                                          |
|:--------------|:-------------------------------------------------------------------------------------|
| `QJsonValue`  | A JSON value of type `QJsonValue::Object` containing a copy of the provided object. |

---

## Exceptions / Error Handling

Qt’s JSON classes (`QJsonObject`, `QJsonValue`, etc.) do not throw exceptions by design. This function does not perform any run‑time checks that would raise an exception:

- **Invalid Inputs**: Passing an empty or malformed `QJsonObject` simply results in an empty or “null” JSON object being wrapped.  
- **No-throw Guarantee**: This function is safe in contexts where exceptions are disabled or not desired.

---

## Examples

### Example 1: Embedding an object in a JSON document

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonValue>
#include <QDebug>

// Helper declaration (could live in a common header)
inline QJsonValue v(const QJsonObject& obj) {
    return QJsonValue(obj);
}

int main() {
    QJsonObject address;
    address.insert("street", "123 Maple St");
    address.insert("city",   "Springfield");
    
    QJsonObject person;
    person.insert("name",    "John Doe");
    person.insert("age",     30);
    person.insert("address", v(address));  // wrap address object

    QJsonDocument doc(person);
    qDebug() << doc.toJson(QJsonDocument::Indented);
    return 0;
}
```

**Output (pretty-printed):**
```json
{
    "address": {
        "city": "Springfield",
        "street": "123 Maple St"
    },
    "age": 30,
    "name": "John Doe"
}
```

---

### Example 2: Building a nested JSON array of objects

```cpp
#include <QJsonArray>
#include <QJsonObject>
#include <QJsonValue>
#include <QDebug>

inline QJsonValue v(const QJsonObject& obj) {
    return QJsonValue(obj);
}

int main() {
    QJsonArray users;

    QJsonObject user1;
    user1.insert("id",   101);
    user1.insert("name", "Alice");
    users.append(v(user1));

    QJsonObject user2;
    user2.insert("id",   102);
    user2.insert("name", "Bob");
    users.append(v(user2));

    // Now wrap the array in a top-level object
    QJsonObject root;
    root.insert("users", QJsonValue(users));

    qDebug().noquote() << QJsonDocument(root).toJson();
    return 0;
}
```

**Output:**
```json
{"users":[{"id":101,"name":"Alice"},{"id":102,"name":"Bob"}]}
```

---

## Notes

- **Shallow Copy**: Wrapping a `QJsonObject` in a `QJsonValue` performs a shallow copy of the underlying data. Modifications to the original `QJsonObject` after calling `v()` will **not** affect the `QJsonValue`, and vice versa.
- **Performance**: Because Qt’s JSON classes use implicit data sharing (copy-on-write), this wrapper function is efficient and does not incur deep copies unless you modify the data.
- **Inline Convenience**: Defining `v()` as an `inline` function (or even a macro) reduces verbosity in codebases where JSON object nesting is common.
- **Alternative Constructors**: `QJsonValue` can also be constructed directly from booleans, integers, doubles, strings, or arrays. This wrapper specifically targets the `QJsonObject → QJsonValue` use‑case.

---

*End of documentation for `v`.*

# filterMachesNode

# `filterMachesNode`

## Overview

`filterMachesNode` is a recursive helper function that determines whether an `ExtractorDocumentNode` (and optionally its relatives) satisfies a given `ExtractorFilter`. It handles strict MIME-type matches, optional field/pattern filters, and special handling for JSON-LD results. Based on the selected `Scope` (`Ancestors`, `Descendants`, or others) and `MatchMode` (`All` or `Any`), the function populates a list of matching nodes and propagates match success up or down the document tree.

- **MIME-Type Filtering**: Only nodes whose `mimeType()` exactly matches the filter’s MIME type are considered.
- **Field/Pattern Matching**: If the filter specifies a field name or pattern, the node’s processor is asked to evaluate the match.
- **JSON-LD Handling**: For JSON-LD documents (`application/ld+json`), the function can inspect the node’s `jsonLdResult()`, resolve values along a dot-delimited path using `valueForJsonPath`, and match against the filter without relying on the processor.
- **Scope Navigation**:
  - `Ancestors`: recurses upward through parent nodes.
  - `Descendants`: recurses through child nodes.
  - Other scopes (e.g., `NodeItself`) only consider the given node.

`matchMode` controls whether the function should collect *all* matches (`All`) or stop at the first match (`Any`). When `All` is used, the `matches` vector is populated with every qualifying node; with `Any`, the function can bail out early once a match is found.

---

## Parameters

| Name       | Type                                               | Description |
|------------|----------------------------------------------------|-------------|
| `filter`   | `const ExtractorFilter &`                          | The filter defining MIME type, optional field name, and optional pattern. Matching logic depends on both MIME type and the availability of field/pattern constraints. |
| `scope`    | `ExtractorFilter::Scope`                           | Defines the tree traversal direction: `Ancestors` to search upward, `Descendants` to search downward, or default (the current node only). |
| `node`     | `const ExtractorDocumentNode &`                    | The node to evaluate against the filter. Nodes expose MIME type, processors, child nodes, parent nodes, and JSON-LD results. |
| `matches`  | `std::vector<ExtractorDocumentNode> &`             | Output parameter: when `matchMode` is `All`, matching nodes are appended to this vector. |
| `matchMode`| `MatchMode`                                         | Controls match collection policy. `All` means all matching nodes are collected; `Any` stops once the first qualifying node is found, making the traversal more efficient. |

---

## Returns

**Type:** `bool`

**Description:**  
- Returns `true` if the filter matches the evaluated node (or any scoped ancestor/descendant), `false` otherwise.
- When `matchMode` is `All`, the function returns `true` if **any** matches were appended to `matches`.
- When `matchMode` is `Any`, returning `true` indicates an early success allowing callers to stop traversing further.

---

## Exceptions / Errors

- The function does **not throw exceptions**.
- Filter mismatches, missing MIME-type alignment, or failure to satisfy field/pattern criteria simply manifest as a `false` return value.
- Recursion depth is bounded by the tree depth; stack overflows are not anticipated unless extremely deep document trees exist.

---

## Examples

### Example 1: Matching the Node Itself

```cpp
ExtractorFilter filter;
filter.setMimeType("text/plain");
filter.setFieldName(QString());       // no field constraint
filter.setPattern(QString());         // no pattern constraint

std::vector<ExtractorDocumentNode> matches;
bool matched = filterMachesNode(filter, ExtractorFilter::NodeItself, documentNode, matches, MatchMode::Any);

// Since we're only interested in the node itself and there are no field/pattern constraints,
// `matched` is true if the node has MIME type "text/plain".
```

### Example 2: Collecting JSON-LD Descendants

```cpp
ExtractorFilter jsonLdFilter;
jsonLdFilter.setMimeType("application/ld+json");
jsonLdFilter.setFieldName("author.name");
jsonLdFilter.setPattern("Alice");

std::vector<ExtractorDocumentNode> matches;
bool matched = filterMachesNode(jsonLdFilter, ExtractorFilter::Descendants, rootNode, matches, MatchMode::All);

// The function walks all descendant nodes, inspects JSON-LD results, resolves "author.name",
// and collects every node whose value matches "Alice". `matches` contains all qualifying leaf nodes.
```

---

## Notes

1. **Early Exit for Null Nodes**  
   The function immediately returns `false` if the provided `node.isNull()`.

2. **Filter Matching Logic**
   - If the MIME type matches and the filter lacks field/pattern constraints, the node is considered a match immediately.
   - If a field or pattern is specified, the node’s associated processor (via `node.processor()->matches`) must affirm the match.

3. **JSON-LD Property Resolution**
   - For `application/ld+json` nodes with non-empty `result()`, the function iterates over the JSON-LD array, uses `valueForJsonPath` to resolve the desired property, and matches against the filter.
   - When collecting all matches (`All`) within descendants, it prefers leaf nodes by checking children first—if any descendants match, parent nodes are not added redundantly.

4. **Traversal Strategy**
   - `Ancestors`: After evaluating the current node, recursion continues up through `node.parent()`.
   - `Descendants`: In addition to evaluating the node itself, the function recursively calls itself on every child node.
   - The traversal is depth-first and respects the selected `matchMode` for early exit when `Any` is used.

5. **Match Collection**
   - Matches are appended to `matches` only when `matchMode == All`.
   - For `MatchMode::Any`, results are not collected; the function simply returns `true` upon finding the first match.

6. **Thread Safety**
   - The function itself does not mutate shared state beyond pushing acceptable nodes into the provided `matches` vector.
   - Concurrent mutation of nodes, filters, or processors while traversing may lead to undefined behavior—ensure synchronization externally if needed.

By combining MIME-type checks, optional processor-based evaluation, JSON-LD value extraction, and scoped recursion, `filterMachesNode` provides a flexible foundation for filter-based node selection within complex document extraction pipelines.

# matches

# `ExtractorFilter::matches`

## Overview

`matches` evaluates whether a given `ExtractorDocumentNode` satisfies the filter criteria defined by an `ExtractorFilter` instance. It delegates the detailed matching logic to the helper `filterMachesNode`, choosing the traversal direction (`Current`, `Parent`, `Ancestors`, `Children`, `Descendants`) based on the filter’s configured `Scope`. This function handles simple checks (current node) as well as scoped searches through ancestors or descendants, automatically stopping early when a match is found or continuing traversal as dictated by the scope.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `node` | `const ExtractorDocumentNode &` | The document node against which the filter should be evaluated. This node and/or its relatives (parent or child nodes) will be inspected depending on the filter’s scope. |

## Returns

**Type:** `bool`  
**Description:**  
- Returns `true` if the filter matches the evaluated node or any of its scoped relatives.  
- Returns `false` if no qualifying node exists within the requested scope.  
- Relies on `filterMachesNode` to determine matches; the function immediately returns once a scoped match is found (for scopes that can exit early).

## Exceptions / Errors

- The function does **not** throw exceptions.
- Non-matching nodes or scopes with no matches simply result in `false`.
- If `filterMachesNode` encounters an invalid state (e.g., null nodes), it handles it gracefully by returning `false`.

## Examples

### Example 1: Matching the Current Node’s MIME Type

```cpp
ExtractorFilter filter;
filter.setScope(ExtractorFilter::Current);
filter.setMimeType("text/html");

ExtractorDocumentNode node = document.rootNode();
bool isMatch = filter.matches(node);

// `isMatch` is true if the root node has MIME type "text/html" and satisfies any additional
// field/pattern constraints defined in `filter` (if present).
```

### Example 2: Searching Descendant Nodes for a JSON-LD Property

```cpp
ExtractorFilter jsonLdFilter;
jsonLdFilter.setScope(ExtractorFilter::Descendants);
jsonLdFilter.setMimeType("application/ld+json");
jsonLdFilter.setFieldName("author.name");
jsonLdFilter.setPattern("Alice");

ExtractorDocumentNode root = document.rootNode();
bool found = jsonLdFilter.matches(root);

// The function searches all descendants of `root` for JSON-LD nodes where the resolved
// `author.name` value matches "Alice" and returns true as soon as one qualifying node is found.
```

### Example 3: Inspecting Ancestor Nodes

```cpp
ExtractorFilter ancestorFilter;
ancestorFilter.setScope(ExtractorFilter::Ancestors);
ancestorFilter.setMimeType("application/xml");

ExtractorDocumentNode deepNode = document.nodeAtPath("/html/body/div/p");
bool ancestorMatch = ancestorFilter.matches(deepNode);

// Traverses upward from `deepNode`, checking each ancestor’s MIME type. It returns true if any ancestor
// matches "application/xml".
```

## Notes

- **Scope Handling:**  
  - `Current`: Evaluates only the provided node.  
  - `Parent`: Evaluates the immediate parent of the provided node.  
  - `Ancestors`: Walks up through all parent nodes until a match is found or the root is reached.  
  - `Children`/`Descendants`: Iterates over the node’s child nodes. `Children` only inspects direct children, whereas `Descendants` explores the entire subtree recursively.

- **Match Delegation:**  
  The function always calls `filterMachesNode`, supplying the appropriate `Scope` (sometimes adjusting—for example, using `Current` when evaluating the parent) and an empty matches vector. The actual matching logic, including MIME-type checks, field/pattern evaluation, and JSON-LD handling, is encapsulated in that helper.

- **Early Exit:**  
  For most scopes, the loop exits as soon as `filterMachesNode` reports a match, making the function efficient for the common “first match” scenario.

- **Vector Usage:**  
  A local `std::vector<ExtractorDocumentNode>` named `matches` is passed to `filterMachesNode`. While unused in `matches` itself, `filterMachesNode` populates it when needed (e.g., `MatchMode::All`), but for this caller, only the boolean result matters.

- **Null Nodes:**  
  If `node` is null or lacks the required relationships (e.g., no parent when requesting `Parent` scope), the helper will gracefully return `false`.

- **Thread Safety:**  
  The function does not modify shared state. Concurrency concerns should be addressed externally when using mutable document trees.

# allMatches

# `allMatches`

## Overview
`ExtractorFilter::allMatches` provides a convenient entry point to collect **all** nodes within a document tree that satisfy the filter’s requirements, based on the configured scope. It delegates the actual matching logic to `filterMachesNode`, always invoking it in `MatchMode::All`, and traverses upwards, downwards, or sideways depending on whether the filter is scoped to the current node, its parent, ancestors, children, or descendants.

## Parameters

| Name      | Type                                                | Description |
|-----------|-----------------------------------------------------|-------------|
| `node`    | `const ExtractorDocumentNode &`                     | The starting node from which the scope-based traversal begins. |
| `matches` | `std::vector<ExtractorDocumentNode> &`              | Output vector that is populated with every node that successfully matches the filter within the requested scope. |

## Returns
- **Type:** `void`  
- **Description:**  
  The function does not return a value; it populates the provided `matches` vector with every node that satisfies the filter constraints. Matching itself is performed entirely by helper `filterMachesNode` with `MatchMode::All`.

## Exceptions / Errors
- `allMatches` does not throw exceptions.
- If the traversal encounters empty or invalid nodes, those are simply ignored (matching logic is handled within `filterMachesNode`).
- Any filtering errors (e.g., MIME-type mismatch, missing field/pattern satisfaction) result in the node not being added to `matches`.

## Examples

### Example 1: Collecting All Matching Children
```cpp
ExtractorFilter filter;
filter.setMimeType("text/plain");
filter.setScope(ExtractorFilter::Children);

std::vector<ExtractorDocumentNode> matches;
filter.allMatches(currentNode, matches);

// `matches` now contains every child node of `currentNode` whose MIME type is "text/plain" 
// and satisfies any additional field/pattern constraints defined on `filter`.
```

### Example 2: Gathering All Ancestor Matches
```cpp
ExtractorFilter filter;
filter.setMimeType("application/pdf");
filter.setScope(ExtractorFilter::Ancestors);

std::vector<ExtractorDocumentNode> matches;
filter.allMatches(currentNode, matches);

// Starting from the parent of `currentNode`, the function walks upward through each ancestor, 
// appending all matching nodes with MIME type "application/pdf" into `matches`.
```

### Example 3: Deep Descendant JSON-LD Capture
```cpp
ExtractorFilter jsonLdFilter;
jsonLdFilter.setMimeType("application/ld+json");
jsonLdFilter.setFieldName("author.email");
jsonLdFilter.setPattern(".*@example.com");
jsonLdFilter.setScope(ExtractorFilter::Descendants);

std::vector<ExtractorDocumentNode> matches;
jsonLdFilter.allMatches(rootNode, matches);

// Collects every descendant node that resolves "author.email" via JSON-LD and matches the pattern,
// leveraging JSON-LD-aware logic within `filterMachesNode`.
```

## Notes
- The function always uses `MatchMode::All`, ensuring that every qualifying node within the requested scope is captured in `matches`.
- Scope handling is performed via a `switch`:
  - `Current`: filters the node itself.
  - `Parent`: evaluates the immediate parent.
  - `Ancestors`: walks upward through all parents.
  - `Children` and `Descendants`: iterate over child nodes; for descendants, the recursive helper handles deep traversal.
- When the scope is `Descendants`, child traversal delegates to `filterMachesNode`, which further traverses grandchildren, ensuring a complete search.
- Because matching is deferred to `filterMachesNode`, all MIME-type checks, field/pattern matching, and optional JSON-LD handling described in that helper apply here as well.
- The function avoids accumulating duplicate nodes by trusting the helper’s traversal strategy (e.g., preferring leaf matches when appropriate).

# fromJSValue

# `ExtractorFilter::fromJSValue`

## Overview
Constructs an `ExtractorFilter` object from a `QJSValue` representation. Commonly used when translating filter definitions received from JavaScript contexts (e.g., QML) into the native C++ `ExtractorFilter` type. Only specific properties are read from the JavaScript object: `mimeType`, `field`, `match`, and `scope`.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `js` | `const QJSValue &` | JavaScript object that describes the filter. Expected to contain any of the following string properties: `mimeType`, `field`, `match`, and `scope`.|

## Returns
`ExtractorFilter` – A fully-initialized filter whose fields are populated from the corresponding properties of the JavaScript object. If certain properties are missing or not strings, the corresponding fields remain unset or default.

## Exceptions / Errors
The function does not throw exceptions. Invalid or missing properties are silently ignored, and default values are used:
- `mimeType`, `field`, and `match` remain empty if their properties are absent or not strings.
- `scope` is parsed via `readEnum`; invalid or missing values fall back to `ExtractorFilter::Current`.

## Examples

```cpp
// Example 1: Converting a JS object with all fields set
QJSValue jsFilter = engine->newObject();
jsFilter.setProperty("mimeType", "image/png");
jsFilter.setProperty("field", "Content-Type");
jsFilter.setProperty("match", "png");
jsFilter.setProperty("scope", "Global");

ExtractorFilter filter = ExtractorFilter::fromJSValue(jsFilter);
// filter now expects PNG content types, looks in "Content-Type", uses the Global scope.
```

```cpp
// Example 2: Handling partial definitions safely
QJSValue jsFilter = engine->newObject();
jsFilter.setProperty("match", "error");
jsFilter.setProperty("scope", "Current");

ExtractorFilter filter = ExtractorFilter::fromJSValue(jsFilter);
// Only the pattern and scope are set; mimeType and field remain default/empty.
```

## Notes
- Only string values are honored; non-string types are ignored.
- `readEnum<ExtractorFilter::Scope>` attempts to parse `scope` from the provided string, defaulting to `ExtractorFilter::Current` if parsing fails or the property is absent.
- This function is useful for bridging between dynamic JavaScript-based filter definitions and the strongly-typed internal filtering infrastructure.