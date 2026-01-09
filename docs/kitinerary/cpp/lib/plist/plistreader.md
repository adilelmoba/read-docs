# PListArray

# `PListArray::PListArray()`

---

## Overview

The `PListArray` default constructor initializes a new, empty property‐list array. This object acts as a homogeneous container for storing ordered elements (e.g., strings, numbers, dictionaries, nested arrays, or other property‐list values) in a Property List (plist) document. By default, the newly constructed `PListArray` contains no elements.

---

## Syntax

```cpp
// Default constructor
PListArray::PListArray() = default;
```

---

## Parameters

This constructor does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | No parameters for the default constructor. |

---

## Return Value

Constructors do not have a return type. Invoking `PListArray()` yields a newly constructed, empty `PListArray` instance.

---

## Exceptions / Errors

The default constructor is `noexcept` (trivially exception‐safe). It does **not** throw exceptions and does not fail under normal circumstances. All internal allocations (if any) are deferred until you add elements to the array.

| Exception Type | Condition                                |
|:--------------:|:-----------------------------------------|
| —              | None (ULZ – ubiquitously lazy zero cost) |

---

## Usage Examples

Below are two practical examples illustrating how to construct and work with a `PListArray` instance.

### Example 1: Creating and Populating an Empty Array

```cpp
#include "PListArray.h"
#include "PListString.h"
#include "PListInteger.h"

int main()
{
    // 1) Default-construct an empty PListArray
    PListArray array;

    // 2) Append a string element
    array.append(PListString("First item"));

    // 3) Append an integer element
    array.append(PListInteger(42));

    // Now 'array' contains: ["First item", 42]
    return 0;
}
```

### Example 2: Building a Nested Property List Structure

```cpp
#include "PListArray.h"
#include "PListDictionary.h"
#include "PListString.h"

int main()
{
    // Create an outer array
    PListArray rootArray;

    // Create a dictionary describing a person
    PListDictionary person;
    person.set("Name", PListString("Alice"));
    person.set("Age", PListString("30"));

    // Create a nested array of skills
    PListArray skills;
    skills.append(PListString("C++"));
    skills.append(PListString("Swift"));
    skills.append(PListString("Objective-C"));

    // Add the skills array into the person dictionary
    person.set("Skills", skills);

    // Add the person dictionary into the root array
    rootArray.append(person);

    // rootArray now holds one dictionary with nested contents
    return 0;
}
```

---

## Notes

- **Defaulted Implementation**  
  The constructor is declared `= default;`, allowing the compiler to generate a trivial, zero‐cost constructor. No custom initialization logic is performed beyond what is required for a new, empty container.

- **Lazy Allocation**  
  Internally, storage for elements is often allocated on first insert; constructing an empty `PListArray` is lightweight and does not incur heap allocations.

- **Move Semantics**  
  Because the default constructor is trivial, `PListArray` is compatible with standard container semantics and can be efficiently moved or assigned.

- **Thread Safety**  
  - **Concurrent Reads**: Multiple threads may read from the same `const PListArray` without synchronization.  
  - **Concurrent Writes**: Modifying the same `PListArray` instance from multiple threads requires external synchronization to avoid data races.

- **Integration**  
  `PListArray` is typically part of a larger plist‐handling library. After populating your arrays, you can embed them into `PListDictionary` objects or serialize them directly to XML/JSON/binary plist formats.

---

*End of documentation for `PListArray::PListArray()`.*

# PListArray

# `PListArray` Constructor

Constructs a new `PListArray` instance that refers to a slice of raw plist data and uses a provided reader to parse its contents on demand.

---

## Overview

The `PListArray` constructor initializes an array object representing an array in a Property List (plist). Rather than copying or parsing immediately, it stores:

- A non-owning view (`std::string_view`) of the raw plist data.
- A pointer to a `PListReader` responsible for parsing and interpreting that data.

This approach minimizes allocations and defers parsing until you actually query the array’s elements.

---

## Constructor Signature

```cpp
PListArray::PListArray(std::string_view data,
                       const PListReader *reader);
```

---

## Parameters

| Name    | Type                           | Description                                                                                     |
|:-------:|:-------------------------------|:------------------------------------------------------------------------------------------------|
| `data`  | `std::string_view`             | A view into the raw portion of the plist data corresponding to this array (including delimiters). Must remain valid for the lifetime of the `PListArray`. |
| `reader`| `const PListReader *`          | Pointer to an existing `PListReader` instance. Used to parse elements of the array on demand. Must not be `nullptr` and must outlive this `PListArray`.    |

---

## Return Value

This constructor does **not** return a value (it initializes a new instance). After construction, the `PListArray` is ready for element-access and query operations.

---

## Exceptions & Error Handling

- **No exceptions** are thrown directly by this constructor.
- **Preconditions**:
  - `reader` must not be `nullptr`. If `reader == nullptr`, subsequent method calls on the `PListArray` will result in undefined behavior.
  - The memory backing `data` must remain valid (unchanged) for as long as the `PListArray` is in use.

---

## Usage Examples

### Example 1: Basic Array Access

```cpp
#include "PListReader.hpp"
#include "PListArray.hpp"

// Suppose plistText contains an array: ( "one", "two", "three" )
std::string plistText = R"(
<plist version="1.0">
<array>
  <string>one</string>
  <string>two</string>
  <string>three</string>
</array>
</plist>
)";

PListReader reader(plistText);
auto arrayRange = reader.findRootArray();  // Returns std::string_view for the <array>…</array> segment

PListArray myArray(arrayRange, &reader);

// Iterate through elements
for (size_t i = 0; i < myArray.size(); ++i) {
    std::string element = myArray.getString(i);
    std::cout << "Element[" << i << "] = " << element << "\n";
}
```

### Example 2: Nested Arrays & Dictionaries

```cpp
#include "PListReader.hpp"
#include "PListArray.hpp"
#include "PListDictionary.hpp"

// Plist with nested arrays and dictionaries
std::string plistText = R"(
<plist version="1.0">
<array>
  <dict>
    <key>name</key><string>Alice</string>
    <key>age</key><integer>30</integer>
  </dict>
  <array>
    <integer>1</integer>
    <integer>2</integer>
  </array>
</array>
</plist>
)";

PListReader reader(plistText);
auto outerArrayView = reader.findRootArray();

PListArray outerArray(outerArrayView, &reader);

// Access first element as a dictionary
PListDictionary innerDict = outerArray.getDictionary(0);
std::cout << "Name: " << innerDict.getString("name")
          << ", Age: " << innerDict.getInt("age") << "\n";

// Access second element as a nested array
PListArray nestedArr = outerArray.getArray(1);
for (size_t idx = 0; idx < nestedArr.size(); ++idx) {
    std::cout << "Nested[" << idx << "] = " << nestedArr.getInt(idx) << "\n";
}
```

---

## Notes & Implementation Details

1. **Zero-Copy Design**  
   - `std::string_view m_data` avoids copying the plist segment. Users must ensure the original backing `std::string` (or memory) stays alive.

2. **Lazy Parsing**  
   - The constructor does *not* validate or parse the array contents immediately. Parsing occurs when methods like `getString()`, `getInt()`, `getDictionary()`, or `getArray()` are invoked.

3. **Lifetime Requirements**  
   - `PListReader` (pointed to by `m_reader`) manages tokenization and parsing state. It **must** outlive the `PListArray` instance.
   - The raw data buffer (e.g., the `std::string` passed to `PListReader`) must remain unmodified and alive for as long as the `PListArray` is used.

4. **Thread Safety**  
   - Instances of `PListArray` are **not** thread‑safe if they share the same `PListReader`. Synchronize access externally if using across threads.

5. **Error Checking**  
   - While the constructor itself does not throw, subsequent calls to access elements may throw if the data is malformed or if an out‑of‑range index/key is requested. Refer to `PListReader` and element‑access APIs for their specific exception guarantees.

---

*End of `PListArray` constructor documentation.*

# size

# `PListArray::size`

```cpp
uint64_t PListArray::size() const
```

---

## Overview

Returns the number of objects (elements) stored in this `PListArray`. Internally, the array holds a contiguous block of object references (`m_data`), each of fixed byte‑width as specified by the `objectRefSize` in the file trailer. If the underlying reader is not set up (i.e. `m_reader == nullptr`), this method reports an empty array (size 0).

---

## Parameters

This method takes **no** parameters.

---

## Return Value

| Type     | Description                                                                                       |
|:--------:|:--------------------------------------------------------------------------------------------------|
| `uint64_t` | The count of object references contained in the array. Returns 0 if the associated reader is null. |

---

## Exceptions / Errors

This function is `noexcept` in practice and does **not** throw C++ exceptions. However, keep in mind:

- **Null Reader**  
  If `m_reader` is `nullptr`, the method simply returns 0 rather than attempting division.
- **Division by Zero** (undefined behavior)  
  If `m_reader` is non-null but its trailer reports `objectRefSize == 0`, you will have a divide‑by‑zero scenario. In correct usage, the trailer’s `objectRefSize` is always a positive integer (typically 1, 2, or 4). Always ensure the `PListReader` has successfully read a valid property‑list file before calling `size()`.

---

## Examples

### Example 1: Simple Array Size Query

```cpp
#include "PListReader.h"
#include "PListArray.h"

// Assume PListReader successfully parses a .plist and provides top‑level objects.
PListReader reader("settings.plist");
if (!reader.isValid()) {
    std::cerr << "Failed to read plist.\n";
    return;
}

// Retrieve an array under the key "RecentFiles"
PListArray recentFiles = reader.root().asDictionary().value("RecentFiles").asArray();

// Get the number of entries in the RecentFiles array
uint64_t count = recentFiles.size();
std::cout << "You have " << count << " recent file(s) tracked.\n";
```

### Example 2: Checking for an Empty Array

```cpp
// Continuing from a properly initialized PListReader...
PListArray bookmarks = reader.root()
                              .asDictionary()
                              .value("Bookmarks")
                              .asArray();

if (bookmarks.size() == 0) {
    std::cout << "No bookmarks defined yet.\n";
} else {
    std::cout << "Bookmarks count: " << bookmarks.size() << "\n";
}
```

---

## Notes

- **Constant Time**  
  This implementation computes size in O(1) by dividing the raw byte length (`m_data.size()`) by the fixed object reference width (`objectRefSize`).
- **Data Integrity**  
  You must not modify `m_data` or the reader’s trailer once the array is in use, or the returned size may become invalid.
- **Thread Safety**  
  The method itself is `const` and does not modify class members. Concurrent calls to `size()` are safe as long as no other thread mutates the underlying data or the reader state.  
- **Underlying Storage**  
  `m_data` is typically a `std::vector<uint8_t>` (or equivalent byte‐buffer) containing consecutive object references. Each reference points to another object in the plist (string, dictionary, array, etc.).

---

*End of documentation for `PListArray::size()`*

# value

```markdown
# PListArray::value

```cpp
uint64_t PListArray::value(uint64_t index) const;
```

---

## Overview

Retrieves the raw object‐reference (an opaque 64‑bit token) stored at the specified position in this `PListArray`. Internally, this method delegates to the associated `PListReader` to look up the reference in the underlying plist data block. If no reader has been bound to this array (`m_reader == nullptr`), the function returns `0`.

---

## Parameters

| Name    | Type     | Description                                                                                 |
|:--------|:---------|:--------------------------------------------------------------------------------------------|
| `index` | `uint64_t` | Zero-based index into the array from which to retrieve the object reference.               |

---

## Returns

| Type       | Description                                                                                                                                      |
|:-----------|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `uint64_t` | An opaque reference token corresponding to the plist object at position `index`. Returns `0` if no reader is bound or if the reference itself is 0. |

---

## Exceptions / Errors

- **No exceptions thrown by this wrapper**  
  If `m_reader` is `nullptr`, this method simply returns `0` and does not throw.
- **Delegated errors**  
  Any exceptions thrown by `PListReader::readObjectRef` will propagate up. In typical implementations, this might include:
  - `std::out_of_range` — if `index` is outside the valid range of the array.  
  - `std::runtime_error`  — if the underlying plist data is corrupted or unreadable.  
  - Any custom exception type defined by your `PListReader` implementation.

---

## Examples

### Example 1: Direct access to a single element

```cpp
#include "PListReader.h"
#include "PListArray.h"

int main()
{
    // Parse a property list file into a reader.
    PListReader reader("Config.plist");

    // Obtain the top‑level array named "UserIDs".
    PListArray userIDs = reader.root().array("UserIDs");

    // Retrieve the raw reference at index 2.
    uint64_t ref = userIDs.value(2);

    if (ref != 0) {
        // Decode the actual integer stored under that reference.
        uint64_t userID = reader.readInteger(ref);
        std::cout << "User ID at index 2: " << userID << std::endl;
    } else {
        std::cerr << "Failed to get a valid reference at index 2." << std::endl;
    }

    return 0;
}
```

---

### Example 2: Iterating over all elements

```cpp
#include "PListReader.h"
#include "PListArray.h"

void printStringArrayElements(const std::string& filename, const std::string& key)
{
    PListReader reader(filename);
    PListArray stringArray = reader.root().array(key);

    // Suppose PListArray has a method size() returning number of elements.
    for (uint64_t i = 0, n = stringArray.size(); i < n; ++i) {
        uint64_t ref = stringArray.value(i);             // Raw reference
        std::string value = reader.readString(ref);      // Decode to std::string
        std::cout << "Element[" << i << "] = " << value << "\n";
    }
}

int main()
{
    printStringArrayElements("Preferences.plist", "RecentFiles");
    return 0;
}
```

---

## Notes

- **Opaque references**  
  The 64‑bit return value is not the final data itself but a handle. You must call the appropriate `PListReader::read*()` method (e.g., `readInteger`, `readString`, `readDictionary`, etc.) to obtain a usable C++ object.
- **Reader binding**  
  The behavior when `m_reader == nullptr` is to return `0`. Ensure your `PListArray` instance is properly initialized from a `PListReader` before calling `value()`.
- **Performance**  
  This call is typically very fast (just an index lookup in a memory‑mapped buffer), but if you are performing millions of lookups in a tight loop, consider caching intermediate objects or reader state.
- **Thread safety**  
  `PListArray::value` is `const`, but thread safety depends on your `PListReader` implementation. If multiple threads share the same reader, ensure appropriate synchronization around underlying data access.

---

*Document generated by an expert software engineer.*
```

# objectType

# `PListArray::objectType`

## Overview
Returns the `PListObjectType` enumerator that describes the kind of plist object stored at the specified position within this `PListArray`. Internally, the method first retrieves the opaque object reference via `value(index)` and then asks the bound `PListReader` for the actual type associated with that reference. If the array is not bound to a reader (`m_reader == nullptr`), the method conservatively returns `PListObjectType::Unused`.

This helper is useful when you need to inspect the type of each entry before deciding how to decode it (e.g., decide whether to call `readString`, `readArray`, etc.).

## Parameters

| Name    | Type       | Description                                                                 |
|---------|------------|-----------------------------------------------------------------------------|
| `index` | `uint64_t` | Zero-based position in the array whose object type should be determined.   |

## Returns

| Type                | Description |
|---------------------|-------------|
| `PListObjectType`   | The type of the object stored at `index`. Returns `PListObjectType::Unused` if no reader is associated or if the index reference resolves to an unused slot. |

## Exceptions / Errors

- **No exceptions** are thrown by this wrapper itself.
- **Delegated exceptions**:
  - Any exception propagated from `PListReader::objectType` (such as `std::out_of_range`, `std::runtime_error`, or custom errors) can surface when the reader inspects the object reference.
  - If `value(index)` throws (e.g., due to an invalid index), that exception will also propagate.

## Examples

### Example 1: Inspecting element types before decoding

```cpp
#include "PListReader.h"
#include "PListArray.h"

void dumpArrayTypes(const std::string& filename, const std::string& arrayKey)
{
    PListReader reader(filename);
    PListArray array = reader.root().array(arrayKey);

    for (uint64_t i = 0, n = array.size(); i < n; ++i) {
        auto type = array.objectType(i);
        std::cout << "Index " << i << " is ";
        switch (type) {
            case PListObjectType::String:
                std::cout << "a string\n";
                break;
            case PListObjectType::Dictionary:
                std::cout << "a dictionary\n";
                break;
            case PListObjectType::Array:
                std::cout << "an array\n";
                break;
            default:
                std::cout << "of type " << static_cast<int>(type) << "\n";
                break;
        }
    }
}
```

### Example 2: Conditional decoding based on type

```cpp
#include "PListReader.h"
#include "PListArray.h"

void printUserData(const std::string& filename)
{
    PListReader reader(filename);
    PListArray users = reader.root().array("Users");

    for (uint64_t i = 0; i < users.size(); ++i) {
        auto type = users.objectType(i);
        if (type == PListObjectType::Dictionary) {
            uint64_t ref = users.value(i);
            auto userDict = reader.readDictionary(ref);
            std::cout << "User " << i << ": " << reader.readString(userDict.string("name")) << "\n";
        } else {
            std::cout << "User entry " << i << " is not a dictionary.\n";
        }
    }
}
```

## Notes

- The returned `PListObjectType` is an enumeration that indicates how the raw reference should be decoded (e.g., string, integer, array, dictionary).
- A `PListArray` must be initialized from a `PListReader` before calling `objectType`; otherwise, the method will always return `PListObjectType::Unused`.
- The method relies on `value(index)` to fetch the 64-bit reference token, so any constraints on indexes (e.g., bounds checking) stem from that helper or the reader.
- Typically, `PListArray::objectType` is a cheap call and suitable for tight loops, but if you only need to decode values once, consider calling the relevant `PListReader::read*` directly after fetching the reference.
- Thread-safety depends on the underlying `PListReader`; concurrent readers should ensure their implementation supports shared access if needed.

# objectType

# `PListArray::objectType`

## Overview
Determines the kind of object held within this `PListArray` corresponding to the provided opaque UID reference. The helper simply forwards the numeric reference (`uid.value`) to the overload that inspects the underlying data. This is useful when you already have a `PListUid` (e.g., obtained from a dictionary or previously cached reference) and want to quickly determine what decoder (`readString`, `readArray`, etc.) should be invoked.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `uid` | `PListUid` | Opaque identifier referring to an object stored inside this `PListArray`. Only the contained `value` is used to look up the object’s type. |

## Returns

| Type | Description |
|------|-------------|
| `PListObjectType` | Enumeration describing what kind of plist object the UID references. Returns `PListObjectType::Unused` when no reader is bound or the UID is invalid/unused. |

## Exceptions / Errors

- **None are thrown directly** by this forwarding helper.
- **Delegated exceptions**:
  - If `objectType(uint64_t)` (the overload that uses the UID’s numeric value) throws (e.g., due to a missing reader or invalid reference), that exception will propagate unchanged.
  - Any validation/checks performed when dereferencing the UID may also raise standard or custom errors (`std::out_of_range`, `std::runtime_error`, etc.).

## Examples

### Example 1: Inspecting UID-based references

```cpp
void describeUid(const PListArray& array, PListUid entryUid)
{
    auto type = array.objectType(entryUid);
    std::cout << "The UID references an object of type " << static_cast<int>(type) << "\n";
}
```

### Example 2: Conditional handling with cached UIDs

```cpp
void processEntries(PListReader& reader, const PListArray& array, const std::vector<PListUid>& uids)
{
    for (auto uid : uids) {
        switch (array.objectType(uid)) {
            case PListObjectType::String:
                std::cout << "String: " << reader.readString(uid) << "\n";
                break;
            case PListObjectType::Dictionary:
                handleDictionary(reader, uid);
                break;
            default:
                std::cout << "Unsupported type: " << static_cast<int>(array.objectType(uid)) << "\n";
                break;
        }
    }
}
```

## Notes

- This overload is primarily a convenience wrapper over `objectType(uint64_t)`; it simply extracts `uid.value` and delegates the decision.
- If the array was not obtained from a reader (i.e., `m_reader == nullptr`), the result will consistently be `PListObjectType::Unused`.
- Use this helper when you are working with persisted or cached UIDs and want to avoid re-fetching index-based references.
- Any constraints (bounds, reader availability) are enforced by the underlying dispatch path in the `uint64_t` overload.
- The method is lightweight and suitable for looping over many UIDs, but always ensure that you have a valid `PListReader` bound before relying on the returned value.

# object

```markdown
# `PListArray::object`

```cpp
QVariant PListArray::object(uint64_t index) const
{
    return m_reader ? m_reader->object(value(index)) : QVariant();
}
```

## Overview

Retrieves the actual property‑list object stored at the given index in this `PListArray` as a `QVariant`. Internally, this method first looks up the raw object reference (a 64‑bit token) via `value(index)`, then delegates to the associated `PListReader` to decode that token into a concrete QVariant (e.g. `QString`, `qint64`, `bool`, `QDateTime`, `QMap<QString,QVariant>`, etc.). If no reader (`m_reader`) is bound, or if the lookup fails, this call yields a default‑constructed (null) `QVariant`.

---

## Parameters

| Name    | Type         | Description                                                         |
|:--------|:-------------|:--------------------------------------------------------------------|
| `index` | `uint64_t`   | Zero‑based position in the array whose element you want to retrieve.|

---

## Returns

| Type        | Description                                                                                                                                      |
|:------------|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `QVariant`  | The decoded plist object at the specified index. Returns a null (invalid) `QVariant` if `m_reader == nullptr`, if the raw reference is zero, or if the reader fails to decode it. |

---

## Exceptions / Errors

This method itself does not throw directly. However, it may propagate exceptions thrown by the underlying `PListReader::object()` implementation, such as:

- `std::out_of_range`  
  If `index` is beyond the bounds of the array (as detected by the reader or by `value()`).
- `std::runtime_error`  
  If the plist data is malformed, corrupted, or cannot be interpreted.
- Any custom exception types defined by your `PListReader` (e.g. I/O errors, validation failures).

> **Note:** If `m_reader` is `nullptr`, this method simply returns a null `QVariant` and does **not** throw.

---

## Examples

### Example 1: Retrieving a string from an array of file paths

```cpp
#include <QCoreApplication>
#include <QVariant>
#include <QStringList>
#include "PListReader.h"
#include "PListArray.h"

int main(int argc, char* argv[])
{
    QCoreApplication app(argc, argv);

    // Load a plist containing an array of recent file paths.
    PListReader reader("RecentFiles.plist");
    PListArray recentFiles = reader.root().array("RecentDocuments");

    // Fetch the third element as a QVariant and convert to QString.
    QVariant var = recentFiles.object(2);
    if (var.isValid() && var.type() == QVariant::String) {
        QString path = var.toString();
        qDebug() << "Recent document #3:" << path;
    } else {
        qWarning() << "Failed to retrieve a valid string at index 2";
    }

    return 0;
}
```

### Example 2: Iterating over heterogeneous elements

```cpp
#include <QCoreApplication>
#include <QVariant>
#include "PListReader.h"
#include "PListArray.h"

void dumpArray(const QString& filename, const QString& key)
{
    PListReader reader(filename);
    PListArray array = reader.root().array(key);

    uint64_t count = array.size();  // Assumes size() is available
    for (uint64_t i = 0; i < count; ++i) {
        QVariant element = array.object(i);

        // Print type and value
        switch (element.type()) {
            case QMetaType::Int:
            case QMetaType::LongLong:
                qDebug() << "[" << i << "] (Int):" << element.toLongLong();
                break;
            case QMetaType::Bool:
                qDebug() << "[" << i << "] (Bool):" << element.toBool();
                break;
            case QMetaType::QString:
                qDebug() << "[" << i << "] (String):" << element.toString();
                break;
            case QMetaType::QMap:
                qDebug() << "[" << i << "] (Dictionary):" << element.toMap();
                break;
            default:
                qDebug() << "[" << i << "] (Other):" << element;
                break;
        }
    }
}

int main(int argc, char* argv[])
{
    QCoreApplication app(argc, argv);
    dumpArray("Config.plist", "MixedArray");
    return 0;
}
```

---

## Notes

- **Opaque references vs. decoded objects**  
  `PListArray::object()` hides the two‐step lookup (raw reference + decode) and returns you a ready‑to‑use `QVariant`. If you only need the raw token, call `value(index)` directly.
- **Default QVariant**  
  A default‑constructed `QVariant` is returned if there is no bound reader (`m_reader == nullptr`) or if the reference is invalid (zero). Always check `QVariant::isValid()` or `QVariant::isNull()`.
- **Performance**  
  Each call to `object()` may perform type‑switching and memory allocations inside `PListReader::object()`. For hot loops, consider caching decoded results or retrieving raw references first and batch‑decoding.
- **Thread safety**  
  `PListArray::object()` is marked `const`, but concurrent access to the same `PListReader` may require external synchronization, depending on your reader’s implementation.
- **Error handling**  
  Be prepared to handle exceptions from the reader, especially when parsing large or untrusted plist files.

---

*End of documentation for `PListArray::object`*  
```

# object

```markdown
# `PListArray::object`

```cpp
QVariant PListArray::object(PListUid uid) const;
QVariant PListArray::object(uint64_t index) const;
```

---

## Overview

Retrieves the property‑list object stored in this `PListArray` and returns it as a `QVariant`. You can fetch an element either by its opaque UID token (`PListUid`) or directly by a zero‑based integer index. Internally, the UID overload simply unwraps the token into an index and forwards to the index‐based overload, which calls into the bound `PListReader` to decode the raw reference into a concrete `QVariant` (for example, `QString`, `qint64`, `bool`, `QDateTime`, `QMap<QString,QVariant>`, etc.). If no reader is bound, or if the reference is invalid, a null `QVariant` is returned.

---

## Parameters

### `object(PListUid uid)`

| Name | Type     | Description                                                                                   |
|:-----|:---------|:----------------------------------------------------------------------------------------------|
| uid  | PListUid | An opaque 64‑bit token referencing an element in the array (typically obtained via `valueUid()`). |

### `object(uint64_t index)`

| Name    | Type       | Description                                                      |
|:--------|:-----------|:-----------------------------------------------------------------|
| index   | uint64_t   | Zero‑based position in the array of the element to retrieve.     |

---

## Returns

| Type       | Description                                                                                                                                          |
|:-----------|:-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `QVariant` | The decoded plist object at the specified UID or index. Returns a null/invalid `QVariant` if `m_reader == nullptr`, if the raw reference is zero, or if decoding fails. |

---

## Exceptions / Errors

The `object()` overloads themselves do **not** throw when no reader is bound; however, because they delegate to `PListReader::object()`, you may encounter:

- **`std::out_of_range`**  
  If the index (derived from the UID or passed directly) is beyond the array’s bounds.
- **`std::runtime_error`**  
  If the plist data is malformed, corrupted, or cannot be interpreted.
- **Reader‑specific exceptions**  
  Any custom exception types thrown by your `PListReader` (I/O errors, validation failures, etc.).

> **Note:** If `m_reader` is `nullptr`, both overloads simply return a null `QVariant` and do **not** throw.

---

## Examples

### Example 1: Retrieving a string from an array of file paths (by index)

```cpp
#include <QCoreApplication>
#include <QVariant>
#include <QStringList>
#include "PListReader.h"
#include "PListArray.h"

int main(int argc, char* argv[])
{
    QCoreApplication app(argc, argv);

    // Load a plist containing an array of recent file paths.
    PListReader reader("RecentFiles.plist");
    PListArray recentFiles = reader.root().array("RecentDocuments");

    // Fetch the third element as QVariant and convert to QString.
    QVariant var = recentFiles.object(2);
    if (var.isValid() && var.type() == QVariant::String) {
        QString path = var.toString();
        qDebug() << "Recent document #3:" << path;
    } else {
        qWarning() << "Failed to retrieve a valid string at index 2";
    }

    return 0;
}
```

### Example 2: Iterating over heterogeneous elements (by UID)

```cpp
#include <QCoreApplication>
#include <QVariant>
#include "PListReader.h"
#include "PListArray.h"

void dumpArray(const QString& filename, const QString& key)
{
    PListReader reader(filename);
    PListArray array = reader.root().array(key);

    // Retrieve all UID tokens in one shot.
    QVector<PListUid> uids = array.valueUids();
    for (const PListUid& uid : uids) {
        QVariant element = array.object(uid);

        // Print type and value
        switch (element.type()) {
            case QMetaType::Int:
            case QMetaType::LongLong:
                qDebug() << "[" << uid.value << "] (Int):" << element.toLongLong();
                break;
            case QMetaType::Bool:
                qDebug() << "[" << uid.value << "] (Bool):" << element.toBool();
                break;
            case QMetaType::QString:
                qDebug() << "[" << uid.value << "] (String):" << element.toString();
                break;
            case QMetaType::QMap:
                qDebug() << "[" << uid.value << "] (Dictionary):" << element.toMap();
                break;
            default:
                qDebug() << "[" << uid.value << "] (Other):" << element;
                break;
        }
    }
}

int main(int argc, char* argv[])
{
    QCoreApplication app(argc, argv);
    dumpArray("Config.plist", "MixedArray");
    return 0;
}
```

---

## Notes

- **Wrapper overload:**  
  The `PListUid` variant is a thin wrapper around the index‐based overload:

  ```cpp
  QVariant PListArray::object(PListUid uid) const
  {
      return object(uid.value);
  }
  ```

- **Raw vs. decoded references:**  
  If you only need the raw 64‑bit token (for deferred decoding or bookkeeping), call `PListArray::value(uint64_t)` or `valueUid()` instead of `object()`.

- **Default QVariant:**  
  Always verify the result with `QVariant::isValid()` (or `QVariant::isNull()`). A null QVariant indicates an invalid reference or missing reader.

- **Performance considerations:**  
  Each call to `object()` may perform type-switching and memory allocations inside `PListReader::object()`. In performance‑critical loops, consider caching decoded values or batching lookups.

- **Thread safety:**  
  Although `object()` is marked `const`, concurrent access to the same `PListReader` may require external synchronization, depending on your reader’s implementation.

- **See also:**  
  - `QVariant PListArray::object(uint64_t index) const`  
  - `PListArray::value(uint64_t)`, `PListArray::valueUid(uint64_t)`  
  - `PListReader::object(uint64_t)`
```

# PListDict

```markdown
# `PListDict::PListDict()`

```cpp
PListDict::PListDict() = default;
```

---

## Overview
The default constructor for the `PListDict` class.  
It initializes an empty property‐list dictionary that can hold key/value pairs (of type `PListNode` or its derivatives), ready for population, serialization, or other manipulations.

---

## Parameters

This constructor does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | No parameters. |

---

## Return Value

Constructors do not return values. After calling this constructor, you have a valid, empty `PListDict` instance.

---

## Exceptions / Error Handling

| Condition                              | Guarantee / Behavior                                 |
|----------------------------------------|------------------------------------------------------|
| Allocating internal containers (empty) | No exceptions. Defaulted constructor is `noexcept`.  |

> **Note:** Because this constructor is `= default`, it inherits the exception‐safety of its members. In typical implementations (using `std::map` or `std::unordered_map` internally), constructing an empty container does not throw.

---

## Examples

### Example 1: Building a simple property list dictionary

```cpp
#include "PListDict.hpp"
#include "PListString.hpp"
#include "PListInteger.hpp"

int main() {
    // 1) Create an empty dictionary
    PListDict dict;

    // 2) Populate with various node types
    dict.set("AppName",     PListString("ExampleApp"));
    dict.set("Version",     PListString("1.2.3"));
    dict.set("BuildNumber", PListInteger(42));

    // 3) Serialize to XML
    std::string xmlData = dict.toXml();
    std::cout << xmlData << std::endl;

    return 0;
}
```

### Example 2: Using operator[] and querying values

```cpp
#include "PListDict.hpp"

int main() {
    // Construct an empty user-preferences dictionary
    PListDict userPrefs;

    // Add or modify entries using the indexing operator
    userPrefs["username"]  = "jdoe";
    userPrefs["autoLogin"] = true;
    userPrefs["maxItems"]  = 100;

    // Retrieve and print the username if it exists
    if (auto *unameNode = userPrefs.get<PListString>("username")) {
        std::cout << "User: " << unameNode->value() << std::endl;
    }

    return 0;
}
```

---

## Notes

- **Implementation detail**:  
  The defaulted constructor sets up the internal mapping container (e.g., `std::map<std::string, PListNode>`) in an empty state.  
- **Complexity**:  
  ‑ **O(1)** — constructing an empty dictionary is constant‐time.  
- **Extensibility**:  
  Since it is `= default`, any future additions of data members (e.g., debug flags, allocators) automatically propagate to this constructor without extra maintenance.  
- **No implicit parsing**:  
  This constructor does _not_ load or parse any existing plist—use `PListDict::parse(...)` or similar factory methods for that purpose.

---

## See Also

| Method                        | Description                                                                        |
|-------------------------------|------------------------------------------------------------------------------------|
| `PListDict::set(key, node)`   | Insert or overwrite a key/value pair into the dictionary.                         |
| `PListDict::get<T>(key)`      | Retrieve a node of type `T` by key (returns `nullptr` if not found or wrong type). |
| `PListDict::toXml()`          | Serialize the dictionary (and its children) to an Apple‑style XML plist string.    |
| `PListDict::toBinary()`       | Serialize the dictionary (and its children) to a binary plist.                     |
```

# PListDict

# `PListDict` Constructor Documentation

---

## Overview

The `PListDict` constructor initializes a dictionary‑style wrapper around raw Property List (plist) data. Internally, it associates a block of plist text or binary data with a `PListReader`, which knows how to parse and traverse plist structures. Use this constructor to create a lightweight, read‑only dictionary view of your plist‑encoded content.

---

## Declaration

```cpp
PListDict::PListDict(std::string_view data,
                     const PListReader *reader);
```

---

## Parameters

| Name     | Type                        | Description                                                                                               |
|:---------|:----------------------------|:----------------------------------------------------------------------------------------------------------|
| `data`   | `std::string_view`          | A view into the raw plist data (text or binary) that encodes a dictionary at its top level.             |
| `reader` | `const PListReader*`        | A pointer to a `PListReader` instance (or subclass) responsible for parsing and extracting the dictionary. |

---

## Returns

This is a constructor. It does **not** return a value. After invocation, you obtain a fully initialized `PListDict` object.

---

## Exceptions

Although this constructor itself performs only member initialization, logical precondition checks deeper in the class may throw. Be prepared for:

| Exception Type          | Condition                                                                                          |
|:------------------------|:---------------------------------------------------------------------------------------------------|
| `std::invalid_argument` | If `reader == nullptr` (no parser provided), or if `data` is empty and your use case requires nonempty input. |
| `std::runtime_error`    | If you later invoke methods on the dictionary and the underlying `data` is not valid plist‑formatted dictionary data. |
| `std::bad_alloc`        | If internal allocations fail during any subsequent parsing or lookup operations.                   |

> **Note:** This constructor itself does not immediately parse `data` — parsing errors will surface when you first attempt to traverse or query the dictionary.

---

## Examples

### Example 1: Basic Usage with Default Reader

```cpp
#include "PListReader.h"
#include "PListDict.h"
#include <iostream>

int main() {
    // Raw XML plist text containing a top‑level dictionary:
    std::string xmlPlist =
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>"
        "<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" "
        "\"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">"
        "<plist version=\"1.0\"><dict>"
        "<key>Name</key><string>Alice</string>"
        "<key>Age</key><integer>30</integer>"
        "</dict></plist>";

    // Create a default reader for XML-format plists
    PListReader defaultReader = PListReader::CreateDefaultXMLReader();

    // Initialize the dictionary wrapper
    PListDict dict(xmlPlist, &defaultReader);

    // Access values (example API; actual method names may vary)
    std::string name = dict.getString("Name");    // -> "Alice"
    int age         = dict.getInteger("Age");     // -> 30

    std::cout << "Name: " << name << ", Age: " << age << "\n";
    return 0;
}
```

### Example 2: Using a Custom Binary‐Plist Reader

```cpp
#include "PListReader.h"
#include "PListDict.h"
#include <vector>

int main() {
    // Suppose we have binary plist data in a vector:
    std::vector<uint8_t> binaryData = loadBinaryPlist("settings.plist");

    // Wrap the raw byte buffer in a string_view (binary-safe)
    std::string_view rawData(reinterpret_cast<char*>(binaryData.data()),
                             binaryData.size());

    // Create a reader specifically for binary plist format
    std::unique_ptr<PListReader> binReader = PListReader::CreateBinaryReader();

    // Construct the PListDict
    PListDict settings(rawData, binReader.get());

    // Query nested values
    bool darkModeEnabled = settings.getBool("UserPreferences.DarkMode");
    std::cout << "Dark Mode: " << (darkModeEnabled ? "On" : "Off") << "\n";

    return 0;
}
```

---

## Notes

- **Lazy Parsing**  
  The constructor does _not_ immediately parse or validate the entire dictionary. Actual parsing is deferred until you invoke lookup or iteration methods on the `PListDict` instance. This can improve startup performance when dealing with large plists.

- **Ownership & Lifetime**  
  - `data` is stored as a `std::string_view`; ensure the underlying buffer remains valid for the lifetime of the `PListDict`.  
  - `reader` is stored as a raw pointer. It must outlive the `PListDict` object and remain in a valid state for all subsequent accesses.

- **Thread Safety**  
  - Concurrent _reads_ from a shared `PListDict` and its underlying `data`/`reader` are safe if the `PListReader` implementation supports reentrant parsing.  
  - Do **not** mutate or destroy `data` or `reader` while dictionary lookups are in progress.

- **Performance Considerations**  
  - For small plists, the overhead of deferred parsing is negligible.  
  - For very large plists or performance‑critical loops, consider eagerly parsing to a more compact in‑memory structure if repeated lookups are required.

---

*End of `PListDict` constructor documentation.*

# size

```markdown
# `PListDict::size`

---

## Overview

The `size()` member function returns the number of key–value pairs currently stored in a binary property‐list (plist) dictionary representation (`PListDict`). Internally, a `PListDict` holds a contiguous buffer (`m_data`) of raw object references for keys and values. Each entry in the dictionary consumes exactly two object references (one for the key and one for the value), and the size (in bytes) of each object reference is determined by the parser's trailer (`objectRefSize`).  

This method computes the total number of entries by dividing the buffer length by twice the reference‐size. If the dictionary instance is not associated with a valid reader (i.e. `m_reader == nullptr`), it safely returns 0.

---

## Declaration

```cpp
uint64_t PListDict::size() const;
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| _none_    | —    | —           |

---

## Return Value

| Type      | Description                                                                                  |
|:---------:|:---------------------------------------------------------------------------------------------|
| `uint64_t`| The number of key–value pairs contained in this `PListDict`. Returns 0 if uninitialized.    |

---

## Exceptions / Error Handling

- This function does **not** throw any exceptions.
- If the internal reader pointer (`m_reader`) is `nullptr`, the function simply returns 0.
- Under normal parser invariants, `objectRefSize` is guaranteed to be ≥ 1, so no division‐by‐zero can occur.

---

## Examples

### Example 1: Retrieving the dictionary size

```cpp
#include "PListDict.h"
#include <iostream>

void printDictSize(const PListDict& dict) {
    uint64_t count = dict.size();
    std::cout << "Dictionary has " << count << " entries.\n";
}

// ... elsewhere, after parsing a binary plist into `reader` ...
PListDict myDict = reader.rootDictionary();
printDictSize(myDict);
```

### Example 2: Iterating over entries using the size

```cpp
#include "PListDict.h"
#include <cassert>

void traverseDictionary(const PListDict& dict) {
    uint64_t entryCount = dict.size();
    for (uint64_t i = 0; i < entryCount; ++i) {
        auto key   = dict.keyAtIndex(i);
        auto value = dict.valueAtIndex(i);
        // Process key/value pair...
    }
}

int main() {
    // Construct an empty/uninitialized dictionary
    PListDict emptyDict(nullptr);
    assert(emptyDict.size() == 0);  // size() should be zero when no reader is set

    // Assume `reader` is a valid PListReader that parsed some data...
    // PListDict dict = reader.rootDictionary();
    // traverseDictionary(dict);

    return 0;
}
```

---

## Notes

- **Internal Data Layout**  
  The dictionary’s raw storage (`m_data`) is a byte buffer of length  
  ```
    m_data.size()
  ```
  which contains alternating object references:  
  ```
    [ keyRef0 | valueRef0 | keyRef1 | valueRef1 | … ]
  ```
- **Reference Size**  
  Each object reference is `objectRefSize` bytes long (obtained from `m_reader->trailer()->objectRefSize`). Since there are two references per entry, the number of entries is:
  ```
     m_data.size() 
     -------------------------- 
     objectRefSize * 2
  ```
- **Const‐correctness & Thread Safety**  
  The method is marked `const` and performs a simple arithmetic computation, so it can be invoked concurrently on the same `PListDict` instance without modifying its state.
- **Performance**  
  This operation executes in O(1) time regardless of the dictionary size.

---
```

# key

```markdown
# `PListDict::key`

---

## Overview

Retrieves the object‐reference identifier for the key at a given position in a property‐list (plist) dictionary. Internally, this method delegates to an associated `PListReader` instance (if present) to look up the object reference; if no reader is bound, it returns `0`.

---

## Declaration

```cpp
uint64_t key(uint64_t index) const;
```

---

## Parameters

| Name    | Type        | Description                                                   |
|:--------|:------------|:--------------------------------------------------------------|
| `index` | `uint64_t`  | Zero‐based position of the dictionary key whose reference you wish to retrieve. |

---

## Return Value

**Type:** `uint64_t`

| Value | Meaning                                                                 |
|:-----:|:------------------------------------------------------------------------|
| `> 0` | A valid object reference (object ID) for the key at the specified index. |
| `0`   | Either the internal `m_reader` is `nullptr` or an invalid reference.     |

---

## Exceptions / Error Conditions

This method itself does **not** throw exceptions. However, be aware that:

- If `m_reader` is `nullptr`, you will unconditionally get `0` back.
- Out‐of‐bounds indices or corrupted plist data may cause `PListReader::readObjectRef` to produce undefined behavior or throw, depending on the reader’s implementation.
- Always validate or bound‐check `index` before calling to avoid unexpected behavior.

---

## Usage Examples

### Example 1: Simple Key Lookup

```cpp
// Assume 'reader' is a valid PListReader* and 'rawData' contains the plist bytes.
PListDict dict(reader, rawData);

// Fetch the object reference for the first key (index = 0).
uint64_t firstKeyRef = dict.key(0);

if (firstKeyRef != 0) {
    // Resolve the reference into an actual plist object (e.g. string, number).
    auto keyObject = reader->objectForRef(firstKeyRef);
    std::cout << "First key: " << keyObject.toString() << std::endl;
} else {
    std::cerr << "Unable to retrieve key at index 0." << std::endl;
}
```

---

### Example 2: Iterating Through All Keys

```cpp
// Hypothetical method to get the total number of keys in the dictionary.
uint64_t keyCount = dict.count();

for (uint64_t i = 0; i < keyCount; ++i) {
    uint64_t keyRef = dict.key(i);
    if (keyRef == 0) {
        std::cerr << "Invalid key reference at index " << i << std::endl;
        continue;
    }

    auto keyObj   = reader->objectForRef(keyRef);
    std::string k = keyObj.asString();  // Assuming the key is a string

    std::cout << "Key[" << i << "] = " << k << std::endl;
}
```

---

## Notes

- **Object Reference vs. Object**  
  This function returns only an object reference (an ID), *not* the actual object. Use `PListReader::objectForRef(uint64_t)` (or a similar API on your reader) to translate that reference into a usable object.

- **Null Reader Handling**  
  If the internal `m_reader` pointer is `nullptr`, `key()` will return `0`. Always ensure your `PListDict` was constructed with a valid reader before calling this method.

- **Bounds Checking**  
  There is no internal bounds checking on `index` within `key()`. You should ensure `index < dict.count()` (or the equivalent number of keys) to avoid undefined behavior.

- **Complexity**  
  The call to `key()` and the underlying `readObjectRef()` are expected to be **O(1)** (constant time) operations.

- **Thread Safety**  
  Thread safety depends on the underlying `PListReader`. If sharing a single reader across threads, ensure proper synchronization.

---

*Document generated on [YYYY‑MM‑DD]*  
```

**Legend**  
- `PListDict`: A wrapper representing a plist dictionary.  
- `PListReader`: A helper that knows how to parse raw plist bytes and resolve object references.  
- `objectForRef()`: Hypothetical reader function that returns the actual plist object given its reference ID.  
```
```


# value

# `PListDict::value`

## Overview
Retrieves the serialized object reference stored at the specified entry within this dictionary’s backing data. The method delegates to the associated reader (`m_reader`) to interpret the raw bits held in `m_data`, using the total bit-length (as reported by `size()`) plus the requested index to compute the proper offset. If no reader is bound, it safely returns `0` to indicate that the reference cannot be resolved.

## Parameters

| Name    | Type        | Description |
|---------|-------------|-------------|
| `index` | `uint64_t`  | Zero-based index of the desired object reference. This offset is added to the total bit count returned by `size()` to locate the reference within `m_data`. |

## Returns
`uint64_t` – The numeric reference returned by `m_reader->readObjectRef(...)` for the calculated offset. If `m_reader` is null, the function returns `0`, indicating that no valid reference could be retrieved.

## Exceptions / Errors
This method does not throw. It defensively checks `m_reader` before dereferencing it. Any error handling is assumed to occur within `m_reader->readObjectRef`, whose contractual guarantees apply.

## Examples

### Example 1: Retrieving a reference when a reader exists
```cpp
PListDict dict(reader, rawData);
uint64_t entryIndex = 5;
uint64_t ref = dict.value(entryIndex);

// ref now holds the object reference at index 5 of the dictionary’s data.
// The caller can pass this reference back to the reader to materialize the actual object.
auto obj = reader->readObject(ref);
```

### Example 2: Safe fallback when no reader is configured
```cpp
PListDict dict(nullptr, rawData);
uint64_t ref = dict.value(0);  // reader is null, so this call returns 0

if (ref == 0) {
    std::cerr << "Cannot resolve dictionary entry because no reader is attached.\n";
}
```

## Notes
- The index is offset by `size()` (often implemented via `BitVectorView::size()`) to compute the absolute bit position inside `m_data`. This makes it compatible with dictionaries that may be embedded alongside other structures in the same buffer.
- Complexity is constant time, as it performs a fixed amount of pointer and arithmetic work.
- The method is `const`, so it can be called on immutable instances. However, if `m_data` or `m_reader` can be mutated concurrently, appropriate synchronization is the caller’s responsibility.
- Returning `0` on a missing reader lets callers easily detect “no-op” dictionaries without throwing exceptions.

# value

# `PListDict::value`

```cpp
std::optional<uint64_t> PListDict::value(QLatin1StringView keyName) const;
```

---

## Overview

Retrieves the object-reference token associated with a dictionary key by name. This overload of `value` searches the dictionary entries for a key whose string representation matches `keyName`. If the key is found, it returns the same opaque 64-bit reference that `value(uint64_t index)` would return for that key’s position; otherwise it returns an empty `std::optional`. An empty key name immediately results in no value being returned.

This method is convenient when you know the key name but not its positional index in the plist dictionary.

---

## Parameters

| Name      | Type                               | Description |
|-----------|------------------------------------|-------------|
| `keyName` | `QLatin1StringView`                | The dictionary key to look up, provided as a Latin‑1 string view for zero-copy comparison. |

---

## Returns

| Type | Description |
|------|-------------|
| `std::optional<uint64_t>` | `std::optional` containing the 64-bit object reference for the matching key if found and readable; otherwise, returns `std::nullopt`. |

- If the key name is empty, the method returns `std::nullopt` without performing any lookup.
- If the key does not exist in the dictionary, it returns `std::nullopt`.
- If the key exists but `value(uint64_t index)` fails (e.g., because the underlying reader is `nullptr`), the result is `std::nullopt`.

---

## Exceptions / Errors

- `PListDict::value(QLatin1StringView)` itself does not throw, but it iterates through the dictionary and calls:
  - `PListDict::key(uint64_t)` — may return `0` if the internal `m_reader` is `nullptr`.
  - `PListDict::value(uint64_t)` — may propagate exceptions thrown by `PListReader` implementations (e.g., `std::out_of_range`, `std::runtime_error`, or other reader-specific errors) if the dictionary data is invalid or the index is out of bounds.
- The comparison `n == keyName` is safe and noexcept, but keep in mind that an invalid or corrupted key string returned by the reader could result in undefined behavior upstream.

---

## Examples

### Example 1: Look up the value reference of a named key

```cpp
#include "PListReader.h"
#include "PListDict.h"

void printDictionaryValue(PListReader& reader, const std::string& dictKey, const std::string& lookupKey)
{
    PListDict dict = reader.root().dict(dictKey);
    auto ref = dict.value(QLatin1StringView(lookupKey.c_str()));

    if (ref) {
        // Decode the actual value using the reader
        auto value = reader.readString(*ref);
        std::cout << lookupKey << " = " << value << '\n';
    } else {
        std::cout << "Key \"" << lookupKey << "\" not found.\n";
    }
}
```

### Example 2: Guarded access with fallback

```cpp
#include "PListReader.h"
#include "PListDict.h"

uint64_t extractUnsignedInteger(PListDict const& settings, QLatin1StringView name, uint64_t defaultValue)
{
    if (auto ref = settings.value(name)) {
        try {
            return settings.reader()->readUnsignedInteger(*ref);
        } catch (...) {
            // Reader may throw if the data is malformed.
            return defaultValue;
        }
    }

    return defaultValue;
}
```

---

## Notes

- **Linear search**: This method performs a linear scan over the dictionary keys, comparing each string with `keyName`. For large dictionaries, consider caching key indices or using other lookup mechanisms if available.
- **Reader dependency**: Internally the method depends on the bound `PListReader`. If the reader is not present (`m_reader == nullptr`), the lookup will fail because `key(i)` will return `0`, and subsequent calls to `value(i)` will also produce an empty result.
- **Optional semantics**: The function returns `std::optional<uint64_t>` to express the possibility of failure without throwing. Always check `.has_value()` before dereferencing.
- **Thread safety**: The method is `const`, but thread safety depends on the underlying `PListReader` implementation. Do not call it concurrently without proper synchronization if the reader is shared across threads.
- **Performance**: Each invocation potentially invokes `PListDict::key` and `PListDict::value`, which generally operate in constant time for each index, but the overall search is O(n) with respect to the number of keys.

---

# object

```markdown
# `PListDict::object`

## Overview
Retrieves the actual Qt variant representation of the plist entry associated with the given key name from this dictionary. Internally, it looks up the raw 64-bit object reference stored for `keyName` and, if a reader (`m_reader`) is bound, asks the reader to materialize the referenced plist object into a `QVariant`. If no reader is attached or if the key has no entry, the method returns an empty `QVariant`.

## Parameters

| Name        | Type                 | Description |
|-------------|----------------------|-------------|
| `keyName`   | `QLatin1StringView`  | Zero-terminated key name whose value should be retrieved from the dictionary. |

## Returns

| Type        | Description |
|-------------|-------------|
| `QVariant`   | The decoded plist object (wrapped as a QVariant) stored under `keyName`. Returns an empty `QVariant` if the key does not exist, the stored reference is invalid, or no reader is bound. |

## Exceptions / Errors

- **No exceptions thrown directly.**  
  If `m_reader` is `nullptr`, the method reports failure by returning an empty `QVariant` without throwing.
- **Delegated exceptions.**  
  Any exceptions thrown by `PListReader::object` (for example, due to corrupted plist data or out-of-range access) propagate through to the caller. These may include:
  - `std::out_of_range` – if the key lookup maps to an invalid reference.
  - `std::runtime_error` – if the plist data cannot be decoded.
  - Custom exceptions defined by `PListReader`.

## Examples

### Example 1: Reading a string preference

```cpp
#include "PListReader.h"
#include "PListDict.h"

void printAppName(const QString& plistFile)
{
    PListReader reader(plistFile);
    PListDict root = reader.root().dictionary(); // Assume root() returns a container

    QVariant appNameVar = root.object("AppName");
    if (appNameVar.isValid())
        qDebug() << "Application name:" << appNameVar.toString();
    else
        qWarning() << "AppName missing or unreadable.";
}
```

### Example 2: Accessing a nested dictionary

```cpp
#include "PListReader.h"
#include "PListDict.h"

void processWindowSettings(const QString& plistFile)
{
    PListReader reader(plistFile);
    PListDict root = reader.root().dictionary();
    QVariant graphicsVariant = root.object("Graphics");

    if (graphicsVariant.canConvert<QVariant::Map>()) {
        QVariantMap graphicsMap = graphicsVariant.toMap();
        qDebug() << "Resolution:" << graphicsMap.value("Resolution").toString();
        qDebug() << "FullScreen:" << graphicsMap.value("FullScreen").toBool();
    } else {
        qWarning() << "Graphics settings missing or not a dictionary.";
    }
}
```

## Notes

- **Reader dependency**: This method is only meaningful when the dictionary has been initialized with a `PListReader`. Without it (`m_reader == nullptr`), the method simply returns an empty `QVariant`.
- **Opaque references**: Internally, the dictionary stores opaque reference tokens. `object()` hides this detail by invoking `PListReader::object` to resolve the reference before returning a `QVariant`.
- **Type safety**: The returned `QVariant` may contain any plist-backed type (string, integer, array, dictionary, etc.). Use `QVariant::type()`/`canConvert()` or helper functions to inspect the actual type before conversion.
- **Performance**: Decoding an object typically involves interpreting the plist structure via the reader. Cache the resulting `QVariant` if you need to reuse it frequently to avoid repeated decoding.
- **Threading**: `object()` is `const`, but thread safety is governed by the underlying `PListReader`. If sharing readers between threads, ensure synchronization as needed.

*Document generated by an expert software engineer.*
```

# PListReader

# PListReader

---

## Overview

The `PListReader` class provides a lightweight wrapper for ingesting and validating raw plist (property list) data in either XML or binary format. Its constructor (`PListReader(const QByteArray &data)`) performs a quick header check to ensure the input data is a well‑formed plist. If the data passes this “maybe‑plist” check, it is stored internally for later parsing; otherwise, the reader is left in an invalid state.

---

## Constructor

```cpp
explicit PListReader(const QByteArray &data);
```

#### Parameters

| Name | Type                      | Description                                                                                      |
|:-----|:--------------------------|:-------------------------------------------------------------------------------------------------|
| data | `const QByteArray &`      | A byte array containing the raw contents of a property list (plist). Accepts both XML and binary formats. |

#### Returns

Constructors in C++ do not have a return type. However, upon completion:

- **Valid instance**: If `data` passes the internal plist‐header check (`maybePList`), the byte array is stored in the reader (`m_data`), and the object is considered valid.
- **Invalid instance**: If `data` does _not_ resemble a plist, the constructor returns early without storing any data in `m_data`. Subsequent calls to methods such as `isValid()` will report failure.

#### Exceptions / Errors

- This constructor does **not** throw C++ exceptions.
- It will **silently** leave the object in an invalid state if the provided `data` fails the initial header check.

Use `isValid()` (or an equivalent validation method) immediately after construction to detect this condition:

```cpp
PListReader reader(rawBytes);
if (!reader.isValid()) {
    qWarning() << "Provided data is not a valid plist.";
    // Handle error...
}
```

---

## Examples

### 1. Reading a Binary Plist from a File

```cpp
#include <QFile>
#include <QDebug>
// … (include PListReader header) …

QFile file("config.bplist");
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Cannot open plist file.";
    return;
}

QByteArray binaryData = file.readAll();
PListReader reader(binaryData);

if (!reader.isValid()) {
    qWarning() << "Invalid binary plist.";
    return;
}

// Proceed with parsing the valid binary plist...
auto rootDict = reader.parseDictionary();
qDebug() << "Loaded settings:" << rootDict;
```

### 2. Initializing from an XML Plist String

```cpp
#include <QDebug>
// … (include PListReader header) …

// A small in‑memory XML plist snippet
const char *xmlPlist = R"(
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
  "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>AppVersion</key>
    <string>2.5.1</string>
  </dict>
</plist>)";

QByteArray xmlData = QByteArray(xmlPlist);
PListReader reader(xmlData);

if (reader.isValid()) {
    auto dict = reader.parseDictionary();
    qDebug() << "AppVersion =" << dict.value("AppVersion").toString();
} else {
    qWarning() << "Failed XML plist header check.";
}
```

---

## Notes

- **Header Check Only**: The constructor does **not** fully parse or validate the entire plist structure. It only inspects the header/magic bytes (via the internal `maybePList()` helper) to quickly reject non‑plist data.
- **Invalid State**: On failure, `m_data` remains unset (default‐constructed). Always guard further calls with `isValid()`.
- **Deferred Parsing**: Actual parsing routines (e.g., `parseDictionary()`, `parseArray()`, etc.) should be invoked after confirming validity.
- **Performance**: Early‐exit on invalid data avoids unnecessary memory copies or deeper parsing overhead.
- **Thread Safety**: Instances are not inherently thread‑safe. If you share `PListReader` objects across threads, ensure external synchronization.
- **Qt Dependency**: Relies on Qt’s `QByteArray` for data storage and any Qt facilities used in parsing.

---

> **See Also**:  
> - `maybePList(const QByteArray &)` – Internal helper for header validation  
> - `isValid()` – Checks whether the reader holds a valid plist  
> - Parsing methods: `parseDictionary()`, `parseArray()`, `parseValue()`, etc.

# isValid

# `PListReader::isValid`

Determines whether the `PListReader` instance has successfully loaded any data and is in a usable state.

---

## Overview

The `isValid()` member function returns a boolean indicating whether the internal data store of the `PListReader` object is non‑empty. In other words, it tells you if the reader has parsed or loaded at least one element from the property list (PLIST) source. This is commonly used after attempting to read or parse a PLIST to verify that meaningful data was actually obtained.

```cpp
bool PListReader::isValid() const
{
    return !m_data.isEmpty();
}
```

---

## Syntax

```cpp
bool isValid() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method is parameterless. |

---

## Return Value

| Return Type | Description |
|-------------|-------------|
| `bool`      | Returns `true` if the internal data container (`m_data`) is not empty, indicating that the PLIST was successfully read and contains at least one entry. Returns `false` if no data has been loaded or parsing yielded no elements. |

---

## Exceptions / Error Handling

`isValid()` itself does not throw any exceptions. It simply inspects the existing internal data structure:

- **No exceptions** are thrown by this function.
- Any error or exception that occurs during parsing/loading of the PLIST (e.g., file‑I/O errors, malformed XML) must be handled by the methods that perform those operations (e.g., `PListReader::loadFromFile()`, `PListReader::parseFromString()`, etc.).

---

## Usage Examples

Below are two practical examples demonstrating how to use `isValid()` in conjunction with different PLIST loading methods.

### Example 1: Reading from a File

```cpp
#include "PListReader.h"
#include <iostream>

int main()
{
    PListReader reader;
    bool loaded = reader.loadFromFile("/path/to/config.plist");
    if (!loaded || !reader.isValid()) {
        std::cerr << "Failed to load or parse PLIST file." << std::endl;
        return EXIT_FAILURE;
    }

    // Safe to query data from reader
    QVariant rootValue = reader.valueForKey("RootKey");
    std::cout << "RootKey: " << rootValue.toString().toStdString() << std::endl;
    return EXIT_SUCCESS;
}
```

### Example 2: Parsing from a String (In‐Memory)

```cpp
#include "PListReader.h"
#include <iostream>
#include <QString>

int main()
{
    const QString xmlData = R"(
        <?xml version="1.0" encoding="UTF-8"?>
        <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" 
              "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
        <plist version="1.0">
        <dict>
            <key>AppName</key><string>MyApp</string>
            <key>Version</key><string>1.2.3</string>
        </dict>
        </plist>
    )";

    PListReader reader;
    if (!reader.parseFromString(xmlData) || !reader.isValid()) {
        std::cerr << "PLIST string is invalid or empty." << std::endl;
        return EXIT_FAILURE;
    }

    // Access parsed entries
    auto appName  = reader.valueForKey("AppName").toString();
    auto version  = reader.valueForKey("Version").toString();
    std::cout << "AppName: " << appName.toStdString()
              << ", Version: " << version.toStdString() 
              << std::endl;

    return EXIT_SUCCESS;
}
```

---

## Notes

- **Internal Container (`m_data`)**  
  The `m_data` member typically holds the parsed representation of the PLIST (for example, a `QVariantMap`, `std::map`, or similar container). Calling `isValid()` simply checks whether this container is non‑empty.
  
- **Const‐correctness & Thread Safety**  
  As a `const` member function, `isValid()` does not modify the state of the `PListReader` object. Multiple threads may safely call `isValid()` concurrently as long as no thread is modifying the reader (i.e., loading or parsing data).

- **Integration with Parsing Methods**  
  Always invoke your load/parse routine (e.g., `loadFromFile()`, `parseFromString()`) before calling `isValid()`. A `PListReader` in its default-constructed state will return `false` as it contains no data.

- **Error Diagnosis**  
  For detailed error information (parsing errors, file-not-found, permission issues, etc.), refer to the return values or error-reporting mechanisms of the specific parsing/loading methods rather than `isValid()`.

---

*End of Documentation*

# objectCount

# `PListReader::objectCount`

```cpp
uint64_t PListReader::objectCount() const;
```

---

## Overview

Retrieves the total number of objects stored in the trailer section of a parsed property list (plist). Internally, this method simply returns the `numObjects` field from the `Trailer` structure that was read during parsing.

Use this method after successfully parsing a plist to determine how many top‑level and nested objects (dictionaries, arrays, strings, numbers, etc.) were recorded in the trailer.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Type     | Description                                                                     |
| -------- | ------------------------------------------------------------------------------- |
| `uint64_t` | The total count of objects as indicated by the plist trailer’s `numObjects` field. |

---

## Exceptions / Errors

This method itself does **not** throw any C++ exceptions. However, you must ensure that:

- The `PListReader` instance has been successfully initialized and parsed a plist before calling `objectCount()`.  
- The internal pointer returned by `trailer()` is valid. Failing to parse or initialize the reader may lead to undefined behavior (e.g., null-pointer dereference).

---

## Examples

### Example 1: Basic usage after parsing

```cpp
#include <iostream>
#include "PListReader.h"

int main()
{
    // Construct a PListReader for a binary plist file
    PListReader reader("config.plist");

    // Parse the file (throws or reports errors internally if parsing fails)
    if (!reader.parse()) {
        std::cerr << "Failed to parse plist." << std::endl;
        return 1;
    }

    // Query the number of objects in the plist
    uint64_t count = reader.objectCount();
    std::cout << "Total objects in plist: " << count << std::endl;

    return 0;
}
```

### Example 2: Using objectCount to preallocate containers

```cpp
#include <vector>
#include "PListReader.h"

void processPlistObjects(const std::string& path)
{
    PListReader reader(path);
    reader.parse();  // Assume parse() returns true on success

    // Reserve a vector to hold references/IDs for each object read
    uint64_t total = reader.objectCount();
    std::vector<PListObjectID> objectIDs;
    objectIDs.reserve(static_cast<size_t>(total));

    // Now iterate and collect each object ID
    for (uint64_t idx = 0; idx < total; ++idx) {
        objectIDs.push_back(reader.objectIDAtIndex(idx));
    }

    // Further processing...
}
```

---

## Notes

- **Implementation detail**:  
  ```cpp
  uint64_t PListReader::objectCount() const
  {
      return trailer()->numObjects;
  }
  ```
  The method directly accesses the `Trailer` structure (via `trailer()`) that was read at the end of the plist parsing phase.

- **Preconditions**:  
  Ensure that the plist has been parsed—i.e., `trailer()` is non-null and contains a valid `numObjects` field—before invoking this method.

- **Thread safety**:  
  Calling `objectCount()` is safe from multiple threads **only if** the underlying `PListReader` object is not being modified concurrently (e.g., no simultaneous parse or reset operations).

- This count reflects the total number of serialized objects in the file’s trailer; it does **not** differentiate by object type (dictionary vs. array vs. string). Use the reader’s object‑inspection APIs to analyze each item’s actual type.

# rootObjectIndex

```markdown
# `PListReader::rootObjectIndex`

Retrieves the index of the “root” object in a property‐list (plist) file that has been loaded by a `PListReader` instance. This method reads the `rootObjectIndex` field from the trailer portion of a binary plist and returns it as a 64‑bit unsigned integer.

---

## Table of Contents

1. [Overview](#overview)  
2. [Signature](#signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Error Conditions](#exceptions--error-conditions)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

When parsing a binary property list (`.plist`), the trailer section contains metadata about how the objects in the file are stored and referenced. The `rootObjectIndex()` method provides quick, read‑only access to the index of the top‑level (root) object in the object table.

This index is crucial for clients that wish to deserialize the plist into in‑memory data structures, since it tells you which object in the internal object table represents the plist’s starting point.

---

## Signature

```cpp
uint64_t PListReader::rootObjectIndex() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Return Value

| Type     | Description                                                                     |
|:--------:|:--------------------------------------------------------------------------------|
| `uint64_t` | The zero-based index of the root object in the internal object table of the plist. |

---

## Exceptions / Error Conditions

- **No exceptions thrown.**  
- If the reader has not yet loaded or parsed a valid trailer (e.g., you forgot to call the parse/load method), then calling `rootObjectIndex()` will result in **undefined behavior** (typically a null‐pointer dereference inside `trailer()`).

---

## Examples

### Example 1: Loading from a File

```cpp
#include "PListReader.h"
#include <iostream>

int main() {
    PListReader reader;
    reader.parseFromFile("UserSettings.plist");   // Parses header, object table, and trailer

    uint64_t rootIdx = reader.rootObjectIndex();
    std::cout << "Root object index: " << rootIdx << std::endl;

    // Further deserialization:
    auto rootValue = reader.objectAt(rootIdx);
    // ... process rootValue ...
    return 0;
}
```

### Example 2: Parsing from Memory Buffer

```cpp
#include "PListReader.h"
#include <vector>
#include <fstream>
#include <iostream>

std::vector<char> loadFile(const std::string& path) {
    std::ifstream in(path, std::ios::binary);
    return std::vector<char>(std::istreambuf_iterator<char>(in),
                             std::istreambuf_iterator<char>());
}

int main() {
    // Read a binary plist into memory
    auto buffer = loadFile("Config.plist");

    PListReader reader;
    reader.parseFromMemory(buffer.data(), buffer.size());

    // Retrieve the index of the root object
    uint64_t rootIndex = reader.rootObjectIndex();
    std::cout << "Binary plist root index: " << rootIndex << std::endl;

    // Use the index to fetch the actual plist root object
    auto rootObj = reader.objectAt(rootIndex);
    // ... use rootObj ...
    return 0;
}
```

---

## Notes

- **Performance**: This call is O(1)—it simply returns a stored integer from the trailer block.  
- **Preconditions**:  
  - The plist’s trailer must already be loaded (e.g., via `parseFromFile()`, `parseFromMemory()`, or an equivalent method).  
  - Calling this method before a successful parse will almost certainly crash your application.  
- **Thread Safety**: Read‐only as long as no other thread is mutating the `PListReader` instance.  
- **Binary vs. XML**: This index is meaningful only for **binary** property lists. XML‐ or text‐based plists do not have a trailer with a rootObjectIndex field.  
- **Underlying Implementation**:  
  ```cpp
  uint64_t PListReader::rootObjectIndex() const {
      return trailer()->rootObjectIndex;
  }
  ```
  Internally, `trailer()` returns a pointer/reference to a parsed trailer‐structure containing metadata (including offset tables, object count, and the root index).

---
```

# objectOffset

## `objectOffset`

### Overview
`objectOffset` retrieves the byte offset of an object within a property list (plist) file, indexed by its object table entry. It reads the trailer metadata to validate the requested object index and then reconstructs the multi-byte offset value stored in the offset table. This is typically used when parsing binary plists to locate and extract objects directly from the underlying data buffer.

### Parameters

- `uint64_t index`  
  The zero-based index of the object whose offset should be retrieved from the offset table. This index must be less than the total number of objects listed in the trailer (`numObjects`).

### Returns

- `uint64_t` — The byte offset of the object in the original plist data buffer. Returns `0` if the trailer is unavailable or if the provided index is out of range.

### Exceptions / Errors

- `std::out_of_range` — May be thrown by `m_data.at(...)` if `index` is out of bounds for the underlying data buffer. Prior validation against `numObjects` mitigates this risk, but the exception can still occur if the data buffer is corrupted or truncated.

### Examples

#### Example 1: Valid index retrieval
```cpp
PListReader reader(dataBuffer);
uint64_t objectIndex = 5;
uint64_t offset = reader.objectOffset(objectIndex);
// Use the offset to read the object from dataBuffer starting at 'offset'
```
This example retrieves the offset for object index `5` assuming the trailer reports at least six objects. The returned offset can be used to directly parse that object from the raw plist data.

#### Example 2: Handling invalid indices
```cpp
PListReader reader(dataBuffer);
uint64_t objectIndex = 999; // index beyond available objects
uint64_t offset = reader.objectOffset(objectIndex);
// offset will be 0 since index exceeds numObjects, indicating invalid request
```
When the index is out of range, `objectOffset` returns `0`, signaling that no valid offset exists for that index. This enables callers to detect and handle invalid requests without throwing exceptions.

### Notes

- The method relies on the plist trailer (accessed via `trailer()`) to obtain `numObjects`, `offsetIntSize`, and `offsetTableOffset`. If the trailer is missing (`nullptr`), a default offset of `0` is returned.
- Offsets are read as big-endian multi-byte integers. The loop shifts the current value left by 8 bits before OR’ing the next byte, reconstructing the full offset value as stored in the offset table.
- If the underlying data buffer (`m_data`) is corrupted, truncated, or the offset table extends past the available bytes, `m_data.at(...)` may throw `std::out_of_range`. Callers should be prepared to handle this exception where needed.
- Returning `0` for error cases aligns with the typical plist convention where `0` is not a valid offset for real objects in a well-formed plist.

# objectTypeFromMarker

# `objectTypeFromMarker`

---

## Overview

The `objectTypeFromMarker` function inspects a single byte marker and determines the corresponding `PListObjectType`. Internally, it iterates over a pre-defined mapping (`marker_map`) of bitmasks and marker values to object types. If the input byte matches one of these marker definitions, the function returns the associated `PListObjectType`. Otherwise, it returns `PListObjectType::Unused`.

---

## Function Signature

```cpp
static PListObjectType objectTypeFromMarker(uint8_t b);
```

---

## Parameters

| Name | Type     | Description                                          |
|:----:|:--------:|:-----------------------------------------------------|
| b    | `uint8_t`| The raw marker byte to inspect and decode into a `PListObjectType`. |

---

## Returns

| Type                 | Description                                                               |
|:--------------------:|:--------------------------------------------------------------------------|
| `PListObjectType`    | The object type corresponding to the marker. If no mapping is found, returns `PListObjectType::Unused`. |

---

## Exceptions / Errors

This function does **not** throw exceptions.  
- If `b` does not match any entry in `marker_map`, the function simply returns `PListObjectType::Unused`.
- No error conditions or error codes are generated internally.

---

## Examples

Below are two practical usage scenarios demonstrating how `objectTypeFromMarker` can be used to decode marker bytes into plist object types.

### Example 1: Decoding a Known Marker

```cpp
#include <cstdint>
#include <iostream>

// Hypothetical definition of PListObjectType for illustration
enum class PListObjectType {
    Simple,
    Integer,
    Real,
    Date,
    Unused
};

// Hypothetical marker_map setup
struct MarkerEntry {
    uint8_t mask;
    uint8_t marker;
    PListObjectType type;
};

static const std::vector<MarkerEntry> marker_map = {
    { 0xF0, 0x00, PListObjectType::Simple  }, // 0b1111 0000 & b == 0x00  → Simple
    { 0xF0, 0x10, PListObjectType::Integer }, // 0b1111 0000 & b == 0x10  → Integer
    { 0xF0, 0x20, PListObjectType::Real    }, // 0b1111 0000 & b == 0x20  → Real
    { 0xF0, 0x30, PListObjectType::Date    }  // 0b1111 0000 & b == 0x30  → Date
};

static PListObjectType objectTypeFromMarker(uint8_t b) {
    for (const auto &m : marker_map) {
        if ((b & m.mask) == m.marker) {
            return m.type;
        }
    }
    return PListObjectType::Unused;
}

int main() {
    uint8_t byteMarker = 0x12; // binary: 0001 0010
    PListObjectType type = objectTypeFromMarker(byteMarker);
    
    std::cout << "Decoded type: ";
    if (type == PListObjectType::Integer) {
        std::cout << "Integer\n";
    }
    return 0;
}
```

**Output:**
```
Decoded type: Integer
```

---

### Example 2: Handling an Unknown Marker

```cpp
#include <cstdint>
#include <iostream>

// (Assume same enum and marker_map as Example 1)

int main() {
    uint8_t byteMarker = 0xFF; // no entry in marker_map matches this byte
    PListObjectType type = objectTypeFromMarker(byteMarker);
    
    if (type == PListObjectType::Unused) {
        std::cout << "Marker not recognized. Type = Unused\n";
    }
    return 0;
}
```

**Output:**
```
Marker not recognized. Type = Unused
```

---

## Notes

- **Mapping Data Structure**  
  The function relies on a global/static `marker_map` (or equivalent container) that pairs `(mask, marker, type)`. You must ensure `marker_map` is populated before calling `objectTypeFromMarker`.

- **Bitmask Matching**  
  Matching is done via `(b & mask) == marker`. This allows grouping multiple marker values under a single object type (e.g., different low‑order bits can vary while still mapping to the same type).

- **Performance Considerations**  
  - The function performs a linear search through `marker_map`. If the map grows large and performance becomes critical, consider:
    - Using a fixed-size lookup table (array indexed by `b`).
    - A hash map keyed by `(b & mask)` if masks/markers vary widely.
  - For most Property List (plist) parsers, the marker set is small (typically under a dozen entries), so a simple loop is very efficient.

- **Thread Safety**  
  - The function itself is reentrant and thread-safe **provided** that `marker_map` is not modified concurrently.
  - If `marker_map` is immutable (e.g., `const`), it can safely be shared across threads.

- **Extensibility**  
  To support new plist object types, append new `{ mask, marker, type }` entries to `marker_map`. Ensure that no two entries conflict in `(mask, marker)` space unless they intentionally map to the same type.

---

_Last updated: 2023-10-13_

# objectType

# `PListReader::objectType`

---

## Overview

Retrieves the plist object type for a given object-table index by:

1. Computing the byte offset of the object in the underlying data buffer (`objectOffset`).
2. Reading the marker byte at that offset.
3. Decoding the marker byte into a `PListObjectType` via `objectTypeFromMarker`.

If the computed offset lies outside the data buffer, this function returns `PListObjectType::Unused`, signaling an invalid or unrecognized object entry.

---

## Function Signature

```cpp
PListObjectType PListReader::objectType(uint64_t index) const;
```

---

## Parameters

| Name   | Type       | Description                                                                 |
|:------:|:----------:|:----------------------------------------------------------------------------|
| `index`| `uint64_t` | Zero-based index into the plist’s object table. Determines which object’s marker byte to inspect. |

---

## Returns

| Type                 | Description                                                                                      |
|:--------------------:|:-------------------------------------------------------------------------------------------------|
| `PListObjectType`    | The decoded object type at the specified index.                                                   |
|                      | Returns `PListObjectType::Unused` if the index is out of range or the marker is unrecognized.    |

---

## Exceptions / Errors

Although `objectType` itself does not explicitly throw, the calls it makes **may**:

| Source                          | Exception                | When / Why                                                                                          |
|---------------------------------|--------------------------|-----------------------------------------------------------------------------------------------------|
| `objectOffset(index)`           | —                        | Returns `0` on invalid index or missing trailer—does not throw by design.                           |
| `m_data.at(offset)`             | `std::out_of_range`      | If `offset < m_data.size()` check is incorrect (e.g. concurrent modification or corrupted buffer).  |
| `objectTypeFromMarker(...)`     | —                        | Guaranteed not to throw; returns `PListObjectType::Unused` on no-match.                             |

> **Note:** Under normal usage—after verifying buffer integrity—no exception should be thrown.

---

## Examples

### Example 1: Querying a Valid Object

```cpp
#include "PListReader.hpp"
#include <iostream>

int main() {
    // Suppose dataBuffer holds a valid binary plist
    std::vector<uint8_t> dataBuffer = /* ... load plist bytes ... */;
    PListReader reader(dataBuffer);

    uint64_t objectIndex = 2; 
    PListObjectType type = reader.objectType(objectIndex);

    std::cout << "Object #" << objectIndex << " type: ";
    switch (type) {
      case PListObjectType::Integer: std::cout << "Integer\n"; break;
      case PListObjectType::Real:    std::cout << "Real\n";    break;
      case PListObjectType::String:  std::cout << "String\n";  break;
      // handle other types...
      default:                       std::cout << "Unused/Unknown\n"; break;
    }

    return 0;
}
```

**Possible output:**
```
Object #2 type: String
```

---

### Example 2: Handling an Invalid Index

```cpp
#include "PListReader.hpp"
#include <iostream>

int main() {
    std::vector<uint8_t> dataBuffer = /* ... load plist bytes ... */;
    PListReader reader(dataBuffer);

    uint64_t badIndex = 999; // Out of range
    PListObjectType type = reader.objectType(badIndex);

    if (type == PListObjectType::Unused) {
        std::cerr << "Index " << badIndex << " is invalid or unrecognized.\n";
    }

    return 0;
}
```

**Output:**
```
Index 999 is invalid or unrecognized.
```

---

## Notes

- **Dependency on `objectOffset`**  
  The first step calls `objectOffset(index)`, which returns a 64‑bit byte offset into `m_data`. If the index is out of range or the trailer metadata is missing, `objectOffset` returns `0`, which will either map to a valid object at offset 0 or be caught by the subsequent bounds check.

- **Bounds Check**  
  Before reading the marker byte, `objectType` verifies:
  ```cpp
  if (offset >= m_data.size()) {
      return PListObjectType::Unused;
  }
  ```
  This prevents undefined behavior when accessing `m_data`.

- **Marker Decoding via `objectTypeFromMarker`**  
  Once a valid marker byte is fetched (`m_data.at(offset)`), decoding is delegated to `objectTypeFromMarker(uint8_t)`. That function applies bitmasking rules to classify the byte into a `PListObjectType` or `Unused` if it doesn’t match known patterns.

- **Thread Safety**  
  The method is `const` and thread‑safe provided:
  1. The underlying data buffer (`m_data`) is not modified concurrently.
  2. The plist trailer and offset table metadata remain read‑only.

- **Performance**  
  This operation is **O(1)** aside from the cost of:
  - Reading multi‑byte offsets in `objectOffset` (looping over at most 8 bytes).
  - A single `at()` bounds‑checked access.
  - A tiny lookup loop in `objectTypeFromMarker` (typically fewer than a dozen entries).

- **Extensibility**  
  - To support new object categories (e.g., new marker patterns), extend the `marker_map` in `objectTypeFromMarker`.
  - Ensure any additions do not conflict with existing `(mask, marker)` definitions unless they intentionally map to the same type.

---

_Last updated: 2023-10-13_

# object

# `PListReader::object`

```cpp
QVariant PListReader::object(uint64_t index) const;
```

---

## Overview

`PListReader::object` retrieves and decodes the plist (Property List) object at the given object‐table index from a binary plist blob. Under the hood, it:

1. Looks up the byte offset of the object in the binary data (via `objectOffset`).
2. Reads a single “marker” byte to determine the object’s type (with `objectTypeFromMarker`).
3. Parses the payload—integers, booleans, data blobs, strings (UTF‑8/Latin1/UTF‑16BE), UID values, arrays, or dictionaries—into a `QVariant`.
4. Returns an empty/invalid `QVariant` if the index is out of range, the data is corrupted, or the object type is unsupported or “null.”

This method is the primary entry point for turning raw binary‐plist data into Qt‐friendly types (`bool`, `quint64`, `QString`, `QByteArray`, `PListUid`, `PListArray`, `PListDict`, etc.).

---

## Parameters

| Name    | Type        | Description                                                                                  |
|:-------:|:-----------:|:---------------------------------------------------------------------------------------------|
| `index` | `uint64_t`  | Zero‐based index into the plist’s object table. Must be less than the total objects count.   |

---

## Returns

| Type          | Description                                                                                                                                 |
|:-------------:|:--------------------------------------------------------------------------------------------------------------------------------------------|
| `QVariant`    | A Qt variant holding the decoded plist object. Possible contained types include:  
|               | - **Invalid/Null** (`!isValid()`) if `index` is out of range, the object is null/fill/unused, or the type isn’t supported yet.  
|               | - **`bool`** for plist booleans.  
|               | - **`quint64`** for integers.  
|               | - **`QByteArray`** for raw data blobs.  
|               | - **`QString`** for Unicode/Latin1/UTF‑8 text.  
|               | - **`PListUid`** for UID objects.  
|               | - **`PListArray`** or **`PListDict`** for container types.  |

---

## Exceptions / Errors

| Condition                                                                                                 | Behavior                                                                                                  |
|-----------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| `index` ≥ number of objects in plist trailer (or trailer missing)                                         | Returns invalid (`QVariant{}`) without throwing.                                                          |
| Calculated `offset` ≥ `m_data.size()`                                                                    | Returns invalid (`QVariant{}`).                                                                            |
| Underlying data buffer is corrupted/truncated, causing `m_data.at(...)` to throw                          | Propagates `std::out_of_range`. Callers may catch this to detect malformed/corrupt input.                 |
| Encounter unsupported/newer plist types (Real, Date, URL, UUID, OrderedSet, Set)                         | Emits a debug message via `qDebug()` and returns invalid (`QVariant{}`).                                   |

---

## Examples

### Example 1: Reading Simple Scalar Values

```cpp
#include <QFile>
#include <QVariant>
#include "PListReader.h"
#include "PListUid.h"

int main()
{
    // 1) Load a binary plist into memory
    QFile file("config.plist");
    file.open(QIODevice::ReadOnly);
    QByteArray rawData = file.readAll();
    file.close();

    // 2) Create a reader and parse the trailer
    PListReader reader(rawData);
    if (!reader.parseTrailer()) {
        qFatal("Invalid or unsupported plist trailer");
        return 1;
    }

    // 3) Read Boolean and Integer values from known object indices
    QVariant boolVar    = reader.object(2);   // e.g. index 2 is a plist <true/> or <false/>
    QVariant integerVar = reader.object(5);   // e.g. index 5 is a plist integer

    if (boolVar.isValid() && boolVar.type() == QVariant::Bool) {
        bool flag = boolVar.toBool();
        qDebug() << "Flag value:" << flag;
    }

    if (integerVar.isValid() && integerVar.canConvert<quint64>()) {
        quint64 count = integerVar.value<quint64>();
        qDebug() << "Count value:" << count;
    }

    return 0;
}
```

### Example 2: Extracting Strings, Data Blobs, and UIDs

```cpp
#include <QDebug>
#include <QFile>
#include <QVariant>
#include "PListReader.h"
#include "PListUid.h"

int main()
{
    QFile plistFile("items.plist");
    if (!plistFile.open(QIODevice::ReadOnly)) {
        qFatal("Cannot open plist file");
        return 1;
    }

    PListReader reader(plistFile.readAll());
    plistFile.close();

    if (!reader.parseTrailer()) {
        qFatal("Malformed plist");
        return 1;
    }

    // String at index 10
    auto strVar = reader.object(10);
    if (strVar.isValid() && strVar.type() == QVariant::String) {
        qDebug() << "Name:" << strVar.toString();
    }

    // Data blob at index 12
    auto dataVar = reader.object(12);
    if (dataVar.isValid() && dataVar.canConvert<QByteArray>()) {
        QByteArray blob = dataVar.toByteArray();
        qDebug() << "Raw Data (hex):" << blob.toHex();
    }

    // UID at index 15
    auto uidVar = reader.object(15);
    if (uidVar.isValid() && uidVar.canConvert<PListUid>()) {
        PListUid uid = uidVar.value<PListUid>();
        qDebug() << "UID value:" << uid.value;
    }

    return 0;
}
```

### Example 3: Navigating Nested Arrays and Dictionaries

```cpp
#include <QDebug>
#include <QFile>
#include <QVariant>
#include "PListReader.h"
#include "PListArray.h"
#include "PListDict.h"

int main()
{
    // Load binary plist
    QFile f("Library.plist");
    f.open(QIODevice::ReadOnly);
    PListReader reader(f.readAll());
    f.close();

    if (!reader.parseTrailer()) {
        qFatal("Invalid plist trailer");
        return 1;
    }

    // The top‐level object index is typically in the trailer
    uint64_t topIndex = reader.trailer()->topObject;
    QVariant rootVar = reader.object(topIndex);

    // Extract as PListDict
    if (rootVar.canConvert<PListDict>()) {
        PListDict dict = rootVar.value<PListDict>();

        // Suppose the dictionary has a key "Items" that is an array
        if (auto *itemsArray = dict.get<PListArray>("Items")) {
            for (int i = 0; i < itemsArray->size(); ++i) {
                QVariant elemVar = reader.object(itemsArray->at(i));
                qDebug() << "Item" << i << "=>" << elemVar;
            }
        }
    }

    return 0;
}
```

---

## Notes

- **Dependency on `objectOffset` & `objectTypeFromMarker`.**  
  This method first calls `objectOffset(index)` to find the byte position of the object, then uses `objectTypeFromMarker` on the marker byte to choose the parsing path.
- **Big‑endian multi‐byte reads.**  
  Integers, UIDs, container sizes, and offsets are reconstructed via `readBigEndianNumber`/`readContainerSize`.
- **String encodings.**  
  - If the marker denotes UTF‑16BE (`0b0110'xxxx`), data is converted with `QStringDecoder(Utf16BE)`.  
  - Latin1 (`0b0101'xxxx`) and UTF‑8 (`0b0111'xxxx`) are also handled automatically; otherwise raw bytes become `QByteArray`.
- **Container types.**  
  - **Array** → `PListArray`  
  - **Dict** → `PListDict`  
  Both are wrapped via `QVariant::fromValue`, so you can extract them with `variant.value<PListArray>()` or `variant.value<PListDict>()`.
- **Unsupported types (Real, Date, URL, UUID, Ordset, Set).**  
  Currently logged to debug output and return an invalid `QVariant`. These can be implemented in a future revision.
- **Error signaling.**  
  Instead of throwing on every error, this method prefers returning an invalid `QVariant`. Exceptions may still propagate from out‑of‑range access into `m_data.at(...)`.

---

## See Also

- [`objectOffset(uint64_t index)`](#objectOffset) – Compute the byte‐offset for a given object index.  
- [`objectTypeFromMarker(uint8_t b)`](#objectTypeFromMarker) – Decode a marker byte into `PListObjectType`.  
- [`PListArray`](#PListArray) / [`PListDict`](#PListDict) – Container types returned for array and dictionary plist objects.  
- [`readBigEndianNumber`](#) / [`readContainerSize`](#) – Helper routines for reading multi‐byte numbers.  

---

*Last updated: 2023‑10‑13*

# trailer

# `PListReader::trailer`

```cpp
const PListTrailer* PListReader::trailer() const;
```

---

## Overview

The `trailer()` method returns a pointer to the `PListTrailer` structure located at the very end of the reader’s internal byte buffer (`m_data`). In a binary property‐list (plist) file, the trailer contains essential metadata—such as object count, offset table location, and other parsing hints—that the parser needs in order to locate and interpret the rest of the file. If the reader is not in a valid state (for example, if loading/parsing failed or the data is corrupted), `trailer()` returns `nullptr`.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| *(none)* | — | — |

---

## Returns

| Return Type            | Description                                                                                   |
|:-----------------------|:----------------------------------------------------------------------------------------------|
| `const PListTrailer*`  | Pointer to the trailer structure at the end of the internal buffer (`m_data`).<br>Returns `nullptr` if the reader is not valid (`isValid()` returns `false`). |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If `isValid()` incorrectly returns `true` when `m_data.size() < sizeof(PListTrailer)`, dereferencing the returned pointer will lead to undefined behavior. Under normal circumstances, `isValid()` guards against this by ensuring the buffer is large enough and well‐formed.

---

## Examples

### Example 1: Basic Trailer Access

```cpp
#include "PListReader.h"
#include <iostream>

int main()
{
    PListReader reader;
    if (!reader.loadFromFile("example.plist")) {
        std::cerr << "Error: could not load plist file.\n";
        return 1;
    }

    const PListTrailer* trailer = reader.trailer();
    if (trailer) {
        std::cout << "Object count: " << trailer->objectCount << "\n";
        std::cout << "Offset table offset: " << trailer->offsetTableOffset << "\n";
    } else {
        std::cerr << "Error: invalid plist or trailer not found.\n";
    }

    return 0;
}
```

### Example 2: Asserting Validity Before Use

```cpp
#include "PListReader.h"
#include <cassert>
#include <stdexcept>

PListTrailer fetchTrailerOrThrow(const QString& path)
{
    PListReader reader;
    if (!reader.loadFromFile(path)) {
        throw std::runtime_error("Failed to load plist file.");
    }

    assert(reader.isValid() && "PListReader is not in a valid state.");

    const PListTrailer* t = reader.trailer();
    if (!t) {
        throw std::runtime_error("Trailer section is missing or corrupt.");
    }

    // Return a copy of the trailer
    return *t;
}
```

---

## Notes

- **Lifetime:** The returned pointer aliases the internal buffer (`m_data`). Do **not** modify or free `m_data` while using the pointer.  
- **Validity Check:** Internally, `trailer()` invokes `isValid()`. This ensures that the buffer has been parsed correctly and is large enough to contain a trailer.  
- **POD & Endianness:** `PListTrailer` must be a POD (Plain‐Old‐Data) type whose in‐memory layout (including packing and endianness) exactly matches the on‐disk trailer format.  
- **Thread Safety:** This method is `const` and safe for concurrent reads, provided no other thread mutates `PListReader` or its internal buffer simultaneously.  
- **See Also:** `PListReader::isValid()`.

# readBigEndianNumber

# `readBigEndianNumber`

```cpp
uint64_t PListReader::readBigEndianNumber(uint64_t offset, int size) const;
```

---

## Overview

Reads an unsigned integer of variable byte‑length from the internal data buffer (`m_data`), interpreting the bytes in **big‑endian** order. This function is typically used to parse binary Property List (plist) data where integer fields are stored in network byte order (big‑endian).

- **Supports** sizes from **0** up to **7** bytes.
- **Logs** invalid read attempts (oversized integer or out‑of‑bounds access) via `qDebug()`.
- **Does not throw** exceptions; returns `0` on error.

---

## Parameters

| Name     | Type        | Description                                                                                  |
|----------|-------------|----------------------------------------------------------------------------------------------|
| `offset` | `uint64_t`  | Zero‑based index into `m_data` where the first byte of the integer is located.              |
| `size`   | `int`       | Number of bytes to read (must be **0 ≤ size < 8**). Each byte is processed in big‑endian.    |

---

## Return Value

| Type       | Description                                                                                                 |
|------------|-------------------------------------------------------------------------------------------------------------|
| `uint64_t` | The resulting unsigned integer value read from `m_data`. Returns **0** if `size` is invalid or out of range. |

---

## Errors / Logging

Instead of throwing exceptions, this function emits debug messages and returns `0` in the following scenarios:

| Condition                                                                                 | Logged Message (via `qDebug()`)                         | Return Value |
|-------------------------------------------------------------------------------------------|----------------------------------------------------------|--------------|
| `size >= 8` (oversized integer)                                                          | `"oversized int not supported", offset, size`            | `0`          |
| `offset + size >= m_data.size()` (out‑of‑bounds access)                                   | `"attempting to read number beyond input data", offset, size` | `0`      |

> **Note:** A `size` of **0** is valid—no bytes are read and the function simply returns `0`.

---

## Examples

### Example 1: Reading a 4‑byte Big‑Endian Integer

```cpp
#include <QDebug>
#include "PListReader.h"

int main() {
    // Suppose m_data = { 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, ... }
    PListReader reader(/* binary plist data loaded into m_data */);

    uint64_t offset = 2;   // Start at the third byte: 0x01
    int size      = 4;     // Read 4 bytes: 0x01 0x02 0x03 0x04

    uint64_t value = reader.readBigEndianNumber(offset, size);
    // Expected value: 0x01020304 == 16909060
    qDebug() << "Parsed 32-bit integer:" << value;
    return 0;
}
```

### Example 2: Reading a 2‑byte Unsigned Short

```cpp
// Inside some parsing routine of PListReader...
uint64_t offset = 10;
int size      = 2;

uint64_t shortValue = readBigEndianNumber(offset, size);
// If m_data at [10..11] = { 0x7F, 0xFF }, then shortValue == 0x7FFF == 32767
```

### Example 3: Handling Errors Gracefully

```cpp
PListReader reader(dataBuffer);

// Oversized size (>=8)
uint64_t tooLarge = reader.readBigEndianNumber(0, 8);
// Debug output: "oversized int not supported 0 8"
// tooLarge == 0

// Out-of-bounds read
uint64_t oob = reader.readBigEndianNumber(1000, 4);
// Debug output: "attempting to read number beyond input data 1000 4"
// oob == 0
```

---

## Notes

- **Performance**: A simple loop with bit‑shifts and byte‑wise OR operations is used for maximum portability and minimal dependencies.
- **Endianess**: This routine specifically targets big‑endian representation; it is **not** suitable for little‑endian data.
- **Size Limitation**:  
  - Maximum supported `size` is **7** bytes; an 8‑byte (64‑bit) integer would exceed the intermediate range check.  
  - If you need to read a full 64‑bit big‑endian value, consider extending this method (and corresponding size checks) or using a dedicated utility.
- **Zero‑Length Reads**: A `size` of **0** is allowed and will simply return `0` without logging errors.
- **Thread Safety**: The method is `const` and does not modify `m_data`; however, concurrent modifications to `m_data` outside this method may lead to undefined behavior.

---

*Document generated by an expert software engineer for clarity and maintainability.*

# readBigEndianInteger

```markdown
# `readBigEndianInteger`

```cpp
uint64_t PListReader::readBigEndianInteger(uint64_t& offset) const;
```

## Overview
`readBigEndianInteger` parses a variable-length unsigned integer from the reader’s internal buffer (`m_data`) using **big-endian** byte order. The function first reads a size descriptor byte, where the lower three bits encode the power-of-two byte length (`1 << (b & 0b0000'0111)`), then delegates to `readBigEndianNumber` to fetch the integer value. This function is tailored for parsing binary Property List (plist) structures where integers are length-prefixed and stored in network byte order.

## Parameters

| Name     | Type         | Description |
|----------|--------------|-------------|
| `offset` | `uint64_t&`  | Reference to the current byte offset within `m_data`. The function consumes the size descriptor byte and the integer bytes, updating `offset` accordingly. Users should pass the offset of the next byte to parse; upon return, `offset` points just past the parsed integer. |

## Returns
| Type       | Description |
|------------|-------------|
| `uint64_t` | The unsigned integer value parsed from `m_data`. If the size descriptor indicates an unsupported length or the read would go beyond the bounds of `m_data`, the function returns `0`. |

## Errors / Logging
- **Size descriptor is invalid or too large:** The size is computed as `1 << (b & 0b0000'0111)`. Valid sizes are powers of two (`1`, `2`, `4`, `8`, etc.), but only up to 4 bytes (since the encoded value ranges from 0..7, limited by the caller or context). If `readBigEndianNumber` detects an unsupported size (>= 8 bytes) or an out-of-bounds read, it logs a descriptive message via `qDebug()` and returns `0`. `readBigEndianInteger` propagates this `0` result.
- **Bounds check:** The initial assert (`assert(offset < m_data.size())`) enforces that `offset` references a valid byte for the size descriptor. In builds with assertions enabled, an invalid offset will trigger a runtime assertion failure.

## Examples

### Example 1: Parsing a 4-byte big-endian integer with length descriptor
```cpp
// Assume m_data contains: [0x83, 0x00, 0x00, 0x01, 0x02, ...]
// 0x83 = size descriptor: lower 3 bits = 3 -> size = 1 << 3 = 8 bytes (not supported here),
// but for illustration, assume descriptor 0x82 for 4 bytes.

uint64_t offset = 0;
uint64_t value = reader.readBigEndianInteger(offset);
// - Reads descriptor byte (0x82) -> size = 1 << 2 = 4
// - Calls readBigEndianNumber at offset 1 for 4 bytes: 0x00 0x00 0x01 0x02
// - Returns 0x00000102 == 258
// - `offset` advances to 5 (descriptor + 4-byte integer)
```

### Example 2: Sequential parsing of plist integers
```cpp
uint64_t offset = headerSize;
auto first = reader.readBigEndianInteger(offset);   // offset advanced to next descriptor
auto second = reader.readBigEndianInteger(offset);  // continues parsing subsequent integers
// Each call consumes exactly the size descriptor plus the indicated number of bytes,
// making it easy to walk through the plist record stream.
```

## Notes
- The actual integer size is determined dynamically from the descriptor byte’s lower three bits (`size = 1 << (b & 0b0000'0111)`), so possible sizes are `1`, `2`, `4`, `8`, etc. The implementation relies on `readBigEndianNumber` for the heavy lifting, so the supported maximum size ultimately depends on that helper.
- After reading the descriptor byte, the function immediately increments `offset`, then delegates to `readBigEndianNumber`, and finally increments `offset` by the detected size, allowing callers to continue parsing without manual bookkeeping.
- Since `readBigEndianNumber` returns `0` on failure and logs via `qDebug()`, calling code should interpret `0` carefully (it could be a valid parsed value). Consider validating the descriptor byte or checking bounds before invoking this method if distinguishing errors from real zeros is critical.
- The method is `const`, so it does not modify `m_data`, but concurrent mutations to the underlying data can still lead to undefined behavior. Ensure the buffer remains stable during parsing.
```

# readContainerSize

# `readContainerSize`

```cpp
uint64_t PListReader::readContainerSize(uint64_t &offset, uint8_t marker) const;
```

---

## Overview

`readContainerSize` extracts the element count of a plist container (array or dictionary) from a marker byte and, if necessary, reads an extended count from the reader’s internal buffer (`m_data`). In the binary Property List format, the lower bits of the marker byte encode either:

1. **An inline count** (when the bits are less than a predefined mask), or  
2. **A flag** indicating that the actual count follows as a big‑endian, length‑prefixed integer (when those bits equal the mask).

This method handles both cases, performs bounds checking, and advances the offset past any extended‐size bytes.

---

## Parameters

| Name     | Type          | Description                                                                                                                                      |
|:---------|:--------------|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `offset` | `uint64_t &`  | **[in,out]** Byte offset into `m_data` immediately **after** the marker byte.  
On return, if an extended size was read, `offset` is advanced past the size descriptor and integer bytes; otherwise it is left unchanged. |
| `marker` | `uint8_t`     | The container marker byte. Its lower bits (masked by `PListContainerSizeMask`) encode either the inline element count or signal an extended count. |

---

## Returns

| Type       | Description                                                                                  |
|:-----------|:---------------------------------------------------------------------------------------------|
| `uint64_t` | The number of elements in the container.  
Returns `0` if a bounds check fails or if reading the extended size encounters an error.          |

---

## Errors / Logging

- **Out‑of‑bounds (inline size)**  
  If `offset + size > m_data.size()`, logs via `qDebug()`:
  ```
  attempt to read data beyond bounds
  ```
  and returns `0`.

- **Extended‑size errors**  
  If the inline size equals `PListContainerSizeMask`, the call to `readBigEndianInteger(offset)` may itself log errors (invalid descriptor, unsupported length, or bounds violation) and return `0`. Such a failure propagates, yielding a final return of `0`.

> **Note:** A return value of `0` is ambiguous—it may signal an empty container **or** a parsing error. To distinguish, examine the marker byte or check debug output.

---

## Examples

### Example 1: Inline size (no extended count)

```cpp
// Assume:
static constexpr uint8_t PListContainerSizeMask = 0x0F;

// m_data layout: [ marker=0xA3, /* 3 elements follow */ ... ]
std::vector<uint8_t> rawData = { 0xA3, /* elements... */ };
PListReader reader(rawData);

uint64_t offset = 1;                 // Byte after the marker
uint8_t  marker = rawData[0];        // 0xA3: lower nibble = 3 (< mask)

uint64_t count = reader.readContainerSize(offset, marker);

// Results:
//   count  == 3
//   offset == 1   (no extended size was read)
// Next 3 elements start at rawData[1..].
```

---

### Example 2: Extended size (big‑endian integer)

```cpp
// Assume:
static constexpr uint8_t PListContainerSizeMask = 0x0F;

// m_data layout:
// [ marker=0xAF, size-descriptor=0x01, length-byte=0x05, /* 5 elements follow */ ]
// marker & 0x0F = 0x0F => use extended size.
// size-descriptor 0x01 => low 3 bits = 1 => 1<<1 = 2 bytes of length follow.
// Next 2 bytes form the big‑endian integer 0x0005 = 5.
std::vector<uint8_t> rawData = { 0xAF, 0x01, 0x00, 0x05, /* elements... */ };
PListReader reader(rawData);

uint64_t offset = 1;                 // Byte after the marker
uint8_t  marker = rawData[0];        // 0xAF

uint64_t count = reader.readContainerSize(offset, marker);

// Results:
//   count  == 5
//   offset == 4   (1 byte for descriptor + 2 bytes for length)
// Next 5 elements start at rawData[4..].
```

---

## Notes

- **Mask constant**  
  `PListContainerSizeMask` (typically `0x0F`) defines the inline‐size limit.  
  When `(marker & PListContainerSizeMask) == PListContainerSizeMask`, the true count is read via `readBigEndianInteger()`.

- **Offset advancement**  
  - If the inline size is _below_ the mask, `offset` remains unchanged.  
  - If an extended size is needed, `offset` is advanced by `1 + N` bytes (`1` for the size descriptor inside `readBigEndianInteger`, plus `N` bytes of integer data).

- **Bounds checking strategy**  
  - A quick check (`offset + size > m_data.size()`) covers small inline sizes.  
  - For extended sizes, `readBigEndianInteger` performs its own safe‐read checks and logs errors if necessary.

- **Zero return ambiguity**  
  Because both an actual zero‐element container and a parsing error yield `0`, callers should validate the marker or inspect debug logs when distinguishing these cases is critical.

- **Thread safety**  
  This method is `const` with respect to `m_data`, but concurrent mutations of the buffer may produce undefined behavior. Ensure the data remains stable during parsing.

---

## See Also

- **`readBigEndianInteger(uint64_t &offset)`**: Reads a length‑prefixed big‑endian unsigned integer and advances `offset` accordingly.  
- **`readBigEndianNumber(uint64_t &offset, size_t length)`**: Low‐level helper for fetching raw big‑endian byte sequences.  
- **Binary Property List Format Documentation**: for details on marker encoding and container layout.

# view

# PListReader::view

```cpp
std::string_view PListReader::view(uint64_t offset, uint64_t size) const
{
    return offset + size < (uint64_t)m_data.size()
        ? std::string_view(m_data.constData() + offset, size)
        : std::string_view();
}
```

---

## Overview

`PListReader::view` returns a non‑owning, constant `std::string_view` that references a contiguous slice of the reader’s internal data buffer. If the requested byte range `[offset, offset + size)` falls outside the valid bounds of the internal buffer, the method returns an empty `std::string_view` (i.e. length == 0) instead of throwing an exception or causing undefined behavior.

---

## Parameters

| Name    | Type       | Description                                                  |
|:--------|:-----------|:-------------------------------------------------------------|
| offset  | `uint64_t` | Zero‑based byte offset from the start of the internal buffer.|
| size    | `uint64_t` | Number of bytes to include in the view.                      |

---

## Returns

**Type:** `std::string_view`

- A view into the internal buffer starting at `offset` with length `size` if and only if  
  `offset + size < m_data.size()`.  
- Otherwise, returns an empty `std::string_view` (equivalent to `std::string_view(nullptr, 0)`).

---

## Exceptions / Error Handling

- **No exceptions are thrown.**  
- Out‑of‑range requests are signaled by returning an empty view rather than throwing.

---

## Examples

```cpp
#include <iostream>
#include "PListReader.h"

void checkHeader(PListReader const& reader) {
    // Example 1: Read the first 8 bytes (PList magic header).
    std::string_view header = reader.view(0, 8);
    if (header == "bplist00") {
        std::cout << "Valid binary PList header.\n";
    } else {
        std::cout << "Invalid or malformed header.\n";
    }
}
```

```cpp
#include <iostream>
#include "PListReader.h"

void dumpKeyValue(PListReader const& reader,
                  uint64_t keyOffset,
                  uint64_t keySize,
                  uint64_t valueOffset,
                  uint64_t valueSize)
{
    // Example 2: Extract a key and its corresponding value.
    std::string_view key   = reader.view(keyOffset,  keySize);
    std::string_view value = reader.view(valueOffset, valueSize);

    if (!key.empty() && !value.empty()) {
        std::cout << "Key:   " << key << "\n"
                  << "Value: " << value << "\n";
    } else {
        std::cerr << "Failed to extract key/value (out of range).\n";
    }
}
```

---

## Notes

- **Non‑owning view:**  
  The returned `std::string_view` does **not** own its data. It directly references the internal buffer (`m_data.constData()`). Ensure that the `PListReader` instance (and its underlying buffer) remains alive and unmodified for the entire lifetime of the `string_view`.

- **Range check uses `<` not `<=`:**  
  Because the code checks `offset + size < m_data.size()`, you cannot request a view that ends exactly at the last byte of the buffer. For example, `view(bufferSize - 1, 1)` will return an empty view. Adjust logic if inclusive‐end slicing is desired.

- **Performance:**  
  This operation is O(1) and does not allocate or copy memory—only a pointer and a length are stored in the `string_view`.

- **Integer wrapping caution:**  
  If `offset + size` overflows `uint64_t`, the comparison may wrap around and incorrectly appear smaller than `m_data.size()`. Validate or clamp your inputs if you expect untrusted or extremely large offsets/sizes.

- **Zero‑length slices:**  
  Requesting `size == 0` will return an empty `std::string_view` (length 0), regardless of whether `offset` is in bounds.


# readObjectRef

# PListReader::readObjectRef

```cpp
uint64_t PListReader::readObjectRef(std::string_view data,
                                    uint64_t index) const;
```

---

## Overview

Parses a fixed‐width object reference from a raw byte buffer (typically the offset‐table region of a binary plist). This method uses the `objectRefSize` value stored in the plist trailer to determine how many bytes to read for each reference, then assembles those bytes (in big‑endian order) into a 64‑bit unsigned integer.

---

## Parameters

| Name   | Type                 | Description                                                                                           |
|:------:|:---------------------|:------------------------------------------------------------------------------------------------------|
| `data` | `std::string_view`   | A contiguous span of raw bytes containing one or more object references (e.g., an offset‐table slice). |
| `index`| `uint64_t`           | Zero‑based index of the object reference to read within `data`.                                       |

---

## Returns

| Return Type | Description                                                                                           |
|:-----------:|:------------------------------------------------------------------------------------------------------|
| `uint64_t`  | The assembled object reference (big‑endian) as a 64‑bit unsigned integer. <br>On error (out‑of‑bounds), returns `0`. |

---

## Errors & Logging

- **Buffer overflow check**  
  Before reading, the method verifies that `(index + 1) * trailer()->objectRefSize <= data.size()`.  
  - If this check fails, a debug message is emitted via `qDebug()`:
    ```
    object reference read beyond data size
    ```
    and the function returns `0`.
- **Undefined behavior**  
  Calling `trailer()->objectRefSize` when `trailer() == nullptr` (i.e. reader not valid) is undefined. Always ensure the reader is in a valid state (`isValid() == true`) before invoking this method.

> **Note:** This function does **not** throw C++ exceptions.

---

## Examples

### Example 1: Reading a Single Offset‑Table Entry

```cpp
// Assume 'reader' has successfully loaded and validated a binary plist.
const PListTrailer* tt = reader.trailer();
if (!tt) {
    throw std::runtime_error("Invalid plist or missing trailer.");
}

// Extract the raw offset‐table bytes from the internal buffer:
uint64_t offsetTableOffset = tt->offsetTableOffset;
uint64_t objectCount       = tt->objectCount;
uint64_t entrySize         = tt->objectRefSize;

std::string_view offsetTableSlice =
    std::string_view(reader.data()).substr(offsetTableOffset, objectCount * entrySize);

// Read the 5th object’s offset:
uint64_t fifthOffset = reader.readObjectRef(offsetTableSlice, /*index=*/4);
std::cout << "Object[4] offset = " << fifthOffset << "\n";
```

### Example 2: Iterating Through All Object References

```cpp
// Precondition: reader.isValid() == true
auto tt = reader.trailer();
assert(tt);

// Create a view onto the offset‐table region:
std::string_view rawOffsets{
    reader.data().data() + tt->offsetTableOffset,
    static_cast<size_t>(tt->objectCount * tt->objectRefSize)
};

// Read and print every object reference:
for (uint64_t i = 0; i < tt->objectCount; ++i) {
    uint64_t objRef = reader.readObjectRef(rawOffsets, i);
    std::cout << "Object index " << i << " -> reference: " << objRef << "\n";
}
```

---

## Notes

- **Endianness:** The function shifts and OR’s bytes in big‑endian order, matching the on‑disk plist format.
- **Trailer Dependency:** Relies on `trailer()->objectRefSize` to determine the number of bytes per reference. Ensure `trailer()` is non‑null and the reader is valid.
- **Performance:** Uses a simple loop and bit‑shifts; optimized for small `objectRefSize` (1–8 bytes).
- **Thread Safety:** This method is `const` and safe for concurrent reads, provided no other thread mutates the reader or its internal buffer.
- **Logging:** Uses Qt’s `qDebug()` for out‑of‑bounds warnings. If you build without Qt debug support, these messages won’t appear.

---

## See Also

- **`const PListTrailer* PListReader::trailer() const`**  
  Retrieves the trailer structure from the end of the internal data buffer, providing `objectCount`, `objectRefSize`, and other metadata required for parsing.  
- **`bool PListReader::isValid() const`**  
  Checks that the reader has successfully loaded and parsed a valid plist, guaranteeing `trailer() != nullptr`.itlements.

# unpackKeyedArchive

# `PListReader::unpackKeyedArchive`

---

## Overview

`unpackKeyedArchive()` is a convenience method for deserializing a macOS-style **NSKeyedArchiver**‐encoded property list into a `QJsonValue` representation.  Internally, it:

1. Reads the root object of the plist.
2. Verifies that it was archived with `NSKeyedArchiver`.
3. Extracts the “top” dictionary (`$top`) and the list of objects (`$objects`).
4. Recursively resolves object references (UIDs) via `unpackKeyedArchiveRecursive()`.

If the plist is not in the expected keyed-archive format (i.e. `$archiver != "NSKeyedArchiver"`), or if any step fails, it returns an empty (`undefined`) `QJsonValue`.  Note that cycle detection is **not** yet implemented (see **Notes**).

---

## Signature

```cpp
QJsonValue PListReader::unpackKeyedArchive() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Return Value

| Type           | Description                                                                                         |
|:--------------:|:---------------------------------------------------------------------------------------------------|
| `QJsonValue`   | A JSON value (typically an object) representing the fully unpacked keyed-archive.                  |
|                | If the root `$archiver` is not `NSKeyedArchiver`, or on failure, an empty/undefined `QJsonValue` is returned. |

---

## Exceptions / Error Conditions

- **No guaranteed exceptions** are thrown by `unpackKeyedArchive()` itself—on an unsupported archive it simply logs a message via `qDebug()` and returns an empty `QJsonValue`.
- **Preconditions**:
  - The `PListReader` must have already parsed a valid plist (binary or XML)—otherwise calls such as `object(rootObjectIndex())` may lead to undefined behavior.
  - The plist must conform to the Apple keyed‐archive ($archiver = `NSKeyedArchiver`) schema.
- **Underlying errors**:
  - Depending on your build of `PListReader`, calls to `.value<PListDict>()`, `.value<PListArray>()`, or `unpackKeyedArchiveRecursive()` may throw (e.g. `std::out_of_range`, `std::runtime_error`) if the structure is malformed.
  - If the archive contains cyclic references, the current implementation may recurse indefinitely (see **Notes**).

---

## Examples

### Example 1: Unpack from a File and Print JSON

```cpp
#include <QCoreApplication>
#include <QJsonDocument>
#include <QDebug>
#include "PListReader.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    PListReader reader;

    // Load and parse a binary or XML plist file
    reader.parseFromFile("MyKeyedArchive.plist");

    // Attempt to unpack an NSKeyedArchiver dictionary to QJsonValue
    QJsonValue unpacked = reader.unpackKeyedArchive();
    if (unpacked.isUndefined()) {
        qWarning() << "The file is not a valid NSKeyedArchiver plist or unpacking failed.";
        return -1;
    }

    // Pretty-print the JSON result
    QJsonDocument doc(unpacked.toObject());
    qDebug().noquote() << doc.toJson(QJsonDocument::Indented);
    return 0;
}
```

### Example 2: Unpack from a Memory Buffer

```cpp
#include <QFile>
#include <QJsonDocument>
#include <QDebug>
#include "PListReader.h"

QByteArray loadFile(const QString& path) {
    QFile f(path);
    if (!f.open(QIODevice::ReadOnly))
        return {};
    return f.readAll();
}

int main()
{
    // Read the entire plist into memory first
    QByteArray buffer = loadFile("ArchivedSettings.plist");
    if (buffer.isEmpty()) {
        qWarning() << "Failed to load file into memory.";
        return -1;
    }

    PListReader reader;
    reader.parseFromMemory(buffer.constData(), buffer.size());

    // Unpack the keyed archive
    QJsonValue result = reader.unpackKeyedArchive();
    if (result.isUndefined()) {
        qWarning() << "Not an NSKeyedArchiver archive or parse error.";
        return -1;
    }

    // Use the resulting JSON however you like:
    // e.g. access a sub‑object:
    QJsonObject rootObj = result.toObject();
    qDebug() << "Username stored under key 'user':"
             << rootObj.value("user").toString();
    return 0;
}
```

---

## Notes

- **Cycle detection**  
  The implementation currently has a `// TODO cycle detection` comment.  If your keyed-archive data contains object graphs with cycles, you may encounter infinite recursion or stack overflow.
- **Performance**  
  This call is effectively **O(1)** plus the cost of the subsequent recursive walk in `unpackKeyedArchiveRecursive()`.  Large archives with deeply nested or repeated structures can become expensive.
- **Logging**  
  When the root `$archiver` value is not `"NSKeyedArchiver"`, a debug message is emitted via `qDebug()`.  You can adjust your Qt logging rules if you wish to suppress or promote that output.
- **Return semantics**  
  A default-constructed (`undefined`) `QJsonValue` signals either a format mismatch or an error—always check `QJsonValue::isUndefined()` before proceeding.
- **Thread Safety**  
  Marked `const`; safe for concurrent reads if no other thread is mutating the same `PListReader` instance.
- **Underlying dependencies**  
  - `rootObjectIndex()` must be valid (i.e. the trailer section of the plist was parsed).  
  - `object(...)` returns a `QVariant` which is then cast to `PListDict` / `PListArray` / `PListUid`.  

---

*End of documentation for `PListReader::unpackKeyedArchive()`*

# unpackKeyedArchiveRecursive

# `unpackKeyedArchiveRecursive`

```cpp
QJsonValue PListReader::unpackKeyedArchiveRecursive(PListUid uid,
                                                    const PListArray &objects) const;
```

---

## Overview

`unpackKeyedArchiveRecursive` is a helper function in `PListReader` that traverses an Apple‐style keyed archive (a “Keyed Archive” in a binary or XML property list) and converts it into a Qt JSON representation (`QJsonValue`). It recognizes dictionaries (`NSDictionary`), arrays (`NSArray`), integers, and strings. The function recurses into nested structures and builds up a `QJsonObject` or `QJsonArray` as appropriate. Unrecognized object types are logged for debugging.

---

## Parameters

| Name      | Type                   | Description                                                                                                                                                             |
|-----------|------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `uid`     | `PListUid`             | Unique identifier of the root object to unpack within the keyed archive.                                                                                                |
| `objects` | `const PListArray &`   | An array-like wrapper containing **all** objects in the keyed archive. Each element can be fetched by UID and queried for its type and contents.                         |

---

## Return Value

**Type:** `QJsonValue`

`QJsonValue` representing the unpacked structure:

- **If the object is a keyed‐archive dictionary (`NSDictionary`)**, returns a `QJsonObject` mapping keys to their recursively unpacked values.
- **If the object is a keyed‐archive array (`NSArray`)**, returns a `QJsonArray` of its recursively unpacked elements.
- **If the object is an integer**, returns a JSON integer.
- **If the object is a string**, returns a JSON string.
- **Otherwise** (unsupported or unhandled type), returns an undefined (`QJsonValue{}`) and logs a debug message.

---

## Error Handling / Debug Logging

This function does **not** throw exceptions. However, it will output debug messages via `qDebug()` in the following scenarios:

1. **Unhandled dictionary class**  
   If the object’s `$classes` list does not contain `"NSDictionary"` or `"NSArray"`.

   ```text
   qDebug() << "unhandled dict object" << uid.value;
   ```

2. **Unhandled basic object type**  
   If the object is neither a dictionary, integer, nor string:

   ```text
   qDebug() << "unhandled class" << static_cast<int>(type);
   ```

> **Note:** In a production environment, you may wish to replace these `qDebug()` calls with your project’s logging framework or error‐handling strategy.

---

## Examples

### Example 1: Unpacking a Simple Dictionary

Suppose you have a keyed‐archive containing a flat dictionary:

```cpp
// Assume 'reader' has parsed a .plist keyed archive into 'objects'
// and 'rootUid' is the UID of the top-level dictionary.
QJsonValue rootValue = reader.unpackKeyedArchiveRecursive(rootUid, objects);

if (rootValue.isObject()) {
    QJsonObject dict = rootValue.toObject();
    qDebug() << "Name =" << dict.value("Name").toString();
    qDebug() << "Age ="  << dict.value("Age").toInt();
}
```

**Keyed‐Archive Structure (Conceptual)**  
```text
$classes: ["NSDictionary", "NSObject"]
NS.keys:    ["Name", "Age"]
NS.objects: [<uidString>, <uidNumber>]
```

### Example 2: Nested Arrays and Dictionaries

Imagine the archive encodes a user profile with a list of scores:

```cpp
// Unpack the entire structure from the root UID
QJsonValue profileValue = reader.unpackKeyedArchiveRecursive(rootUid, objects);

// Convert to a QJsonObject for field access
if (profileValue.isObject()) {
    QJsonObject profileObj = profileValue.toObject();
    qDebug() << "Username:" << profileObj["username"].toString();
    
    // The "scores" key is an NSArray -> QJsonArray
    QJsonArray scores = profileObj["scores"].toArray();
    for (const QJsonValue &entry : scores) {
        qDebug() << "Score entry:" << entry.toInt();
    }
}
```

**Keyed‐Archive Structure (Conceptual)**  
```text
$classes: ["NSDictionary", "NSObject"]
NS.keys:    ["username", "scores"]
NS.objects: [<uidUsernameString>, <uidScoresArray>]

scores $classes: ["NSArray", "NSObject"]
NS.objects: [<uidScore1>, <uidScore2>, <uidScore3>]
```

---

## Notes & Implementation Details

1. **Recursive Descent**  
   The function calls itself for every nested `NSDictionary` or `NSArray`, ensuring arbitrary nesting depths are handled naturally.

2. **Type Dispatch**  
   - **`PListObjectType::Dict`**  
     Extracts `PListDict`, reads its `$class` UID, inspects the `$classes` array for the literal class names `"NSDictionary"` or `"NSArray"`.
   - **`PListObjectType::Int`** → returns an integer (`QJsonValue::toInt()`).
   - **`PListObjectType::String`** → returns a string (`QJsonValue::toString()`).

3. **Key/Value Pair Extraction**  
   For `NSDictionary`:
   ```cpp
   const auto keys = obj.object("NS.keys").value<PListArray>();
   const auto vals = obj.object("NS.objects").value<PListArray>();
   for (uint64_t i = 0; i < std::min(keys.size(), vals.size()); ++i) {
       QString key = objects.object(keys.object(i).value<PListUid>()).toString();
       PListUid valUid = vals.object(i).value<PListUid>();
       result.insert(key, unpackKeyedArchiveRecursive(valUid, objects));
   }
   ```

4. **Array Extraction**  
   For `NSArray`:
   ```cpp
   const auto elems = obj.object("NS.objects").value<PListArray>();
   for (uint64_t i = 0; i < elems.size(); ++i) {
       PListUid elemUid = elems.object(i).value<PListUid>();
       result.push_back(unpackKeyedArchiveRecursive(elemUid, objects));
   }
   ```

5. **Logging vs. Robust Error Handling**  
   Currently, unsupported or malformed data paths only emit `qDebug()` messages. Depending on your application’s stability requirements, you may want to:
   - Fallback to default values.
   - Throw an exception or return an error code.
   - Record the issue in a persistent log.

6. **Performance Considerations**  
   - For very large archives or deeply nested structures, recursion depth and memory usage can grow significantly.
   - Ensure you have sufficient stack size or consider an iterative approach if stack overflows are a concern.

---

By using `unpackKeyedArchiveRecursive`, you can seamlessly convert Apple keyed‐archive plists into a Qt‐native `QJsonValue` tree, enabling easy access, modification, and eventual re‐serialization to JSON or other formats.

# maybePList

```markdown
# `maybePList`

## Overview
`maybePList` is a fast, lightweight predicate that checks whether a given `QByteArray` contains a valid binary property list (plist). It performs enough validation to rule out non-plist data before more heavyweight parsing is attempted. The function verifies plausibility by checking the magic header, supported version, and trailer metadata (offset size, object reference size, and the bounds of the offset table).

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `data` | `const QByteArray &` | A byte array holding the raw data to inspect. This should contain at least enough bytes for the plist header, trailer, and offset table metadata. |

## Returns
- **Type:** `bool`
- **Description:** Returns `true` if `data` appears to be a valid binary plist (magic header matches `bplist`, version present, offsets/trailer fields sane). Returns `false` if the size is too small, the magic header mismatches, invalid trailer fields are detected, or the computed offset table would extend past the buffer bounds.

## Exceptions/Errors
- This function does not throw exceptions. It handles all validation locally and signals failure via a `false` return value.
- No logging is performed except for the debug output that reports the detected plist version if the header is valid. Depending on the logging configuration, this may or may not appear in release builds.

## Examples

### Example 1: Quick plist sanity check
```cpp
QFile file("/path/to/some.plist");
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Cannot open file";
    return;
}
QByteArray fileData = file.readAll();

PListReader reader;
if (reader.maybePList(fileData)) {
    qDebug() << "Seems like a valid binary plist; proceed with parsing.";
} else {
    qDebug() << "Data is not a binary plist.";
}
```

### Example 2: Filtering network payloads
```cpp
QByteArray payload = receiveNetworkPayload();
PListReader reader;
if (reader.maybePList(payload)) {
    processPlistPayload(payload);
} else {
    handleInvalidData();
}
```

## Notes
- The size check ensures the data buffers are large enough to contain both a header and a trailer (`PListHeader` and `PListTrailer`), which guards against buffer overflow.
- The header validation compares the first bytes against the canonical `PListMagic` value (typically `"bplist"`), ensuring the buffer starts with the expected identifier.
- The trailer is expected at the end of the buffer. The function validates `offsetIntSize` and `objectRefSize` are within the allowed range (1..8 bytes) and that the offset table described by the trailer fits entirely within the input.
- The function intentionally avoids parsing or dereferencing any objects—it merely infers plausibility, making it safe for use in filtering or pre-validation paths before full plist parsing.
- Debug output reports the detected plist version (two bytes) whenever the magic header is valid, aiding diagnostics during development.
```