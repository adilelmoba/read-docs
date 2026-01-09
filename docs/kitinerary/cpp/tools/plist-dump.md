# dumpValue

```markdown
# `dumpValue`

## Overview
`dumpValue` is a utility helper that inspects the runtime type encapsulated by a `QVariant` and prints a human-readable representation of its contents to `std::cout`. It currently understands three custom Qt metatypes—`PListArray`, `PListDict`, and `PListUid`—and provides a default fallback that prints the string representation of any other type. This function is useful for quick debugging or logging of plist-style data structures stored inside `QVariant` instances.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `v` | `const QVariant &` | The variant whose contents should be dumped. Depending on the `QVariant`’s metatype, it will be interpreted and printed as an array (`PListArray`), dictionary (`PListDict`), or UID (`PListUid`), with a fallback to the string representation for other types. |

## Returns
`void`  
This function does not return a value; it writes formatted output directly to `std::cout`.

## Exceptions / Errors
- This function does not throw exceptions.
- It assumes that the provided `QVariant` can be safely converted to the expected metatypes when `userType()` matches. If a metatype mismatch occurs due to corrupted data or misregistration, the behavior is undefined (but Qt should prevent such mismatches with proper metatype usage).

## Examples

### Example 1: Dumping a plist array
```cpp
PListArray array;
array.append("first");
array.append("second");

QVariant variant;
variant.setValue(array);

dumpValue(variant); // Output: [first,second]
```

### Example 2: Dumping a plist dictionary and UID
```cpp
PListDict dict;
dict.insert("key1", "value1");
dict.insert("key2", 42);

QVariant dictVariant;
dictVariant.setValue(dict);

dumpValue(dictVariant); // Output: {key1:value1, key2:42}

PListUid uid{12345};
QVariant uidVariant;
uidVariant.setValue(uid);

dumpValue(uidVariant); // Output: UID:12345
```

## Notes
- The function assumes that the custom metatypes (`PListArray`, `PListDict`, `PListUid`) have been registered with Qt via `qRegisterMetaType`/`qRegisterMetaTypeStreamOperators` and that `qMetaTypeId<...>()` yields the correct identifiers.
- The dictionary and array outputs are printed using simple delimiters (`[]` for arrays, `{}` for dictionaries) with comma-separated entries for readability. Dictionary entries are formatted as `key:value`.
- The fallback `qPrintable(v.toString())` ensures that any QVariant that can be converted to a string is still dumped sensibly, making the function robust for mixed data.
- There is no recursion for nested containers; if a `PListArray` contains another custom type, its `operator<<` must handle that representation internally.
```

# writeIndent

# `writeIndent`

## Overview

`writeIndent` is a simple utility function that emits a fixed amount of whitespace indentation to the standard output stream (`std::cout`). Each indentation level corresponds to **two spaces**. This helper is commonly used when pretty-printing hierarchical or nested structures (e.g., XML/JSON trees, console-based UIs, or logging subsystems).

---

## Function Signature

```cpp
static void writeIndent(int indent);
```

---

## Parameters

| Name     | Type | Description                                                                                     |
|:---------|:-----|:------------------------------------------------------------------------------------------------|
| `indent` | `int`| The number of indentation levels to write. Each level produces two space characters (`"  "`).   |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **No exceptions thrown directly.**  
  `writeIndent` performs simple I/O operations (`std::cout << ...`). If `std::cout` is in a bad state (e.g., `badbit` or `failbit` is set), it will silently fail to output characters but will not throw a C++ exception by default.
- **Negative `indent` values** are effectively ignored (the loop won’t execute).

---

## Examples

### Example 1: Indenting a JSON-like Structure

```cpp
#include <iostream>

static void writeIndent(int indent)
{
    while (indent) {
        std::cout << "  ";
        --indent;
    }
}

void printMockJson(int indentLevel) {
    writeIndent(indentLevel);
    std::cout << "{\n";

    writeIndent(indentLevel + 1);
    std::cout << "\"name\": \"Alice\",\n";

    writeIndent(indentLevel + 1);
    std::cout << "\"age\": 30\n";

    writeIndent(indentLevel);
    std::cout << "}\n";
}

int main() {
    printMockJson(0);
    return 0;
}
```

**Output:**
```json
{
  "name": "Alice",
  "age": 30
}
```

---

### Example 2: Pretty-Printing a Simple Tree Structure

```cpp
#include <iostream>
#include <vector>
#include <string>

static void writeIndent(int indent)
{
    while (indent) {
        std::cout << "  ";
        --indent;
    }
}

struct TreeNode {
    std::string name;
    std::vector<TreeNode> children;
};

void printTree(const TreeNode& node, int level = 0) {
    writeIndent(level);
    std::cout << node.name << "\n";
    for (const auto& child : node.children) {
        printTree(child, level + 1);
    }
}

int main() {
    TreeNode root {
        "root", {
            { "child1", {} },
            { "child2", {
                { "grandchild1", {} },
                { "grandchild2", {} }
              }
            }
        }
    };

    printTree(root);
    return 0;
}
```

**Output:**
```
root
  child1
  child2
    grandchild1
    grandchild2
```

---

## Notes

- **Indentation Width**  
  The function uses **two spaces** per indentation level. If you need a different width or character (e.g., a tab), adjust the string literal inside the loop.
  
- **Performance Consideration**  
  For very deep indentation levels, repeatedly writing to `std::cout` in a loop may incur I/O overhead. If performance becomes an issue, consider building a single `std::string` of the required length and outputting it in one operation.
  
- **Thread Safety**  
  `std::cout` is typically synchronized with C I/O and is thread-safe in most environments. However, interleaved calls from multiple threads may still produce mixed output. Use external synchronization if you require strictly ordered console output across threads.
  
- **Custom Streams**  
  If you wish to indent to a stream other than `std::cout` (for example, a file or `std::ostringstream`), you can templatize or overload this helper to accept a stream reference.

---

> **Author’s Note:**  
> This function is declared `static` in the translation unit scope to limit its visibility. If you want to use it across multiple files, consider placing it in a utility namespace or a header file (without the `static` specifier).

# dumpRecursive

# `dumpRecursive`

## Overview

`dumpRecursive` is a utility function designed to pretty-print the contents of a parsed plist (property list) data structure to the console. Given a `PListReader`—which holds an internal table of plist objects (arrays, dictionaries, strings, numbers, etc.)—it traverses that object graph recursively, formatting nested arrays (`PListArray`) and dictionaries (`PListDict`) with appropriate indentation. Scalar values and other types are forwarded to the helper `dumpValue`, which emits a human‑readable representation on `std::cout`.

---

## Function Signature

```cpp
static void dumpRecursive(const PListReader &reader,
                          uint64_t idx,
                          int indent = 0);
```

---

## Parameters

| Name     | Type                         | Description                                                                                                                                          |
|:---------|:-----------------------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `reader` | `const PListReader &`        | Reference to a `PListReader` instance that provides access to the parsed plist object table.                                                        |
| `idx`    | `uint64_t`                   | The index of the object within `reader`’s internal table to start dumping. This index must be valid (i.e. `< reader.objectCount()`).                  |
| `indent` | `int` (default: `0`)         | Current indentation level for nested structures. Each level is passed to `writeIndent` to emit two spaces per level before printing child elements. |

---

## Return Value

```cpp
void
```

This function does **not** return a value; it writes formatted output directly to `std::cout`.

---

## Exceptions / Errors

- **Out-of-range `idx`**  
  If `idx` does not correspond to a valid object in the `PListReader`, behavior is undefined (in practice, `reader.objectType(idx)` or `reader.object(idx)` may throw or assert, depending on implementation).

- **I/O state of `std::cout`**  
  If `std::cout` is in an error state (`failbit` or `badbit`), output operations will fail silently without throwing C++ exceptions by default.

- **Invalid plist structure**  
  If the plist data is corrupted or the reader was not initialized correctly, calls into `reader` may error out or trigger assertions.

---

## Detailed Behavior

Internally, `dumpRecursive` performs the following steps:

1. **Query the object type** via `reader.objectType(idx)`.
2. **Switch on the type**:
   - **Array (`PListObjectType::Array`)**  
     - Retrieves a `PListArray` via `reader.object(idx).value<PListArray>()`.
     - Prints `[` and a newline.
     - Iterates over each element index in the array:
       - Emits indentation (`writeIndent(indent + 1)`).
       - Recurses into `dumpRecursive(...)` with the element’s object index.
     - Emits closing `]` at the current indentation level.
   - **Dictionary (`PListObjectType::Dict`)**  
     - Retrieves a `PListDict` via `reader.object(idx).value<PListDict>()`.
     - Prints `{` and a newline.
     - Iterates over each key/value pair:
       - Emits indentation (`writeIndent(indent + 1)`).
       - Dumps the key (via `dumpValue`).
       - Prints `": "`.
       - Recurses into `dumpRecursive(...)` with the value’s object index.
     - Emits closing `}` at the current indentation level.
   - **Other types (default)**  
     - Delegates to `dumpValue(reader.object(idx))`.
     - Prints a newline.

---

## Examples

Below are two illustrative examples demonstrating how `dumpRecursive` can be used in practice. In both cases, we assume you have a fully populated `PListReader` named `plistReader`.

---

### Example 1: Dumping a Simple Array

```cpp
// Suppose the plist document is simply: ["alpha", "beta", 42]
PListReader plistReader = PListReader::fromFile("simple.plist");

// The top‐level object is at index 0.
dumpRecursive(plistReader, /* idx = */ 0);

// Expected console output:
//
//[
//  alpha
//  beta
//  42
//]
```

---

### Example 2: Dumping a Nested Dictionary

```cpp
// Suppose the plist document has structure:
// {
//   "Name": "Alice",
//   "Scores": [ 85, 92, 78 ],
//   "Metadata": {
//      "ID": 12345,
//      "Active": true
//   }
// }

PListReader plistReader = PListReader::fromData(rawPlistBytes);

dumpRecursive(plistReader, /* idx = */ 0);

// Expected console output:
//
//{
//  Name: Alice
//  Scores: 
//  [
//    85
//    92
//    78
//  ]
//  Metadata: 
//  {
//    ID: 12345
//    Active: true
//  }
//}
```

---

## Notes

- **Indentation Control**  
  `dumpRecursive` relies on the helper `writeIndent(int indent)`, which emits two spaces per indentation level. You can adjust that helper if you prefer a different indentation width or character (e.g., tabs).

- **Customizable Output Stream**  
  The function is hard‑wired to `std::cout`. To redirect output (e.g., to a file or `std::ostringstream`), consider overloading/templating both `dumpRecursive` and `writeIndent` to accept an `std::ostream &`.

- **Recursion Depth**  
  Deeply nested plists may lead to deep recursion. Ensure your environment can handle the expected nesting levels without stack overflow.

- **Static Linkage**  
  `dumpRecursive` is declared `static` in the translation unit to limit linkage. If you need to call it from multiple files, either remove the `static` specifier or wrap it in a shared namespace/header.

- **Dependency on `dumpValue`**  
  Simple (non-array/dict) plist types—strings, numbers, UIDs, data blobs—are handled by `dumpValue(const QVariant &)`. Make sure your `dumpValue` implementation is up to date with any new plist metatypes you introduce.

---

*End of `dumpRecursive` documentation.*

# main

# `main`

## Overview

The `main` function serves as the entry point for **plist-dump**, a command‑line utility that reads a binary Apple Property List (plist) from a file or standard input, parses its objects, and prints:

1. A flat list of all top‑level objects with their types.  
2. A human‑readable, indented tree of the object graph.  
3. A JSON dump of any NSKeyedArchiver‑encoded content (if present).

Internally, it leverages Qt’s `QCoreApplication` and `QCommandLineParser` for command‑line handling, `PListReader` for parsing, and the helper functions `dumpValue` and `dumpRecursive` for formatting the output.

---

## Function Signature

```cpp
int main(int argc, char **argv);
```

---

## Parameters

| Name     | Type            | Description                                                                                   |
|:---------|:----------------|:----------------------------------------------------------------------------------------------|
| `argc`   | `int`           | The number of command‑line arguments passed to the program.                                   |
| `argv`   | `char **`       | The array of null‑terminated strings representing each argument.                              |

---

## Return Value

| Return Code | Description                                                                                   |
|:------------|:----------------------------------------------------------------------------------------------|
| `0`         | Success (the plist was read, parsed, and dumped without errors).                              |
| `1`         | Failure (unable to open the input file).                                                      |

---

## Errors & Exceptions

- **File open error**  
  If a positional `input` argument is provided but cannot be opened for reading, an error message (from `QFile::errorString()`) is printed to `std::cerr` and the program exits with code **1**.
- **Invalid command‑line arguments**  
  Unknown options or malformed arguments will trigger Qt’s `QCommandLineParser` to display an error or usage message, then exit with a non‑zero code.
- **Help/Version requests**  
  If `--help` or `--version` is specified, `QCommandLineParser` will print the corresponding information and terminate the application with exit code **0**.
- **Parsing errors / corrupted plist**  
  Malformed or unsupported plist data may lead to assertions or exceptions inside `PListReader`. Such behavior depends on the reader’s implementation.

---

## Examples

### 1. Dumping a plist file from disk

```bash
# Read "MyData.plist" and dump its contents to the console.
plist-dump MyData.plist
```

**Sample Output**  
```
0: [4] <UID 1000>
1: [2] "Hello, world!"
2: [8] {
  value: 42
}
...

[
  <UID 1000>
  "Hello, world!"
  {
    value: 42
  }
]

{"$archiver":"NSKeyedArchiver","$objects":[ ... ]}
```

### 2. Piping plist data via stdin

```bash
# Fetch a remote plist and pipe it directly.
curl -s https://example.com/data.plist | plist-dump
```

### 3. Displaying help or version

```bash
# Show usage instructions
plist-dump --help

# Show program version (must match KDE Kitinerary version)
plist-dump --version
```

---

## Notes

- **Reading from stdin**  
  If no positional `input` is provided, the program reads raw plist bytes from standard input (`stdin`). This allows seamless integration into shell pipelines.
- **Command‑line options**  
  Implements `--help` and `--version` via `QCommandLineParser` for a consistent Qt‑style CLI interface.
- **Output formatting**  
  - The first section prints each object’s index and raw type code in brackets.  
  - The second section uses `dumpRecursive` (see dependency docs) to emit an indented tree for arrays/dictionaries.  
  - The final section attempts to unpack any `NSKeyedArchiver` data into a `QJsonObject` and prints it as JSON.
- **Dependencies**  
  - **PListReader**: Parses binary plist data into a table of `QVariant` objects.  
  - **dumpValue**: Renders individual `QVariant` values (arrays, dicts, UIDs, etc.) to `std::cout`.  
  - **dumpRecursive**: Recursively traverses and prints nested containers with indentation.
- **Exit codes**  
  - `0`: Successful parse and dump (or help/version).  
  - `1`: Input file could not be opened.  
  - *Other non‑zero codes* may be emitted by Qt on malformed CLI usage.
- **Thread safety & reentrancy**  
  This utility is single‑threaded and relies on Qt’s event loop only for command‑line parsing; no Qt signals/slots or GUI modules are involved.

---

*End of documentation for `main`.*

# app

# `app`

```cpp
QCoreApplication app(argc, argv);
```

## Overview
The statement above declares a stack‐allocated instance of Qt’s core application object, `QCoreApplication`, named `app`.  
`QCoreApplication` provides the event loop and basic application infrastructure for non‑GUI (console) applications built with Qt. It initializes the Qt framework, parses Qt-specific command‑line options, and manages the lifetime and global state needed by most Qt classes.

---

## Parameters

| Parameter | Type            | Description                                                                                  |
|-----------|-----------------|----------------------------------------------------------------------------------------------|
| `argc`    | `int &`         | Reference to the count of command‑line arguments. Qt may consume or modify some arguments.  |
| `argv`    | `char **`       | Pointer to the array of C‑strings representing the command‑line arguments.                   |

> **Note:** Both `argc` and `argv` are passed by reference/pointer so that Qt can strip out any Qt-specific command‑line options before you parse the remaining arguments yourself.

---

## Returns
This line itself does **not** return a value. Instead, it constructs an `app` object of type `QCoreApplication` on the stack.  
To start processing events, you typically call:
```cpp
return app.exec();
```
from your `main()`, which returns an `int` exit code once the event loop finishes.

---

## Exceptions / Errors

Although `QCoreApplication` does not throw C++ exceptions by default, the following runtime issues may occur:

| Condition                                                                                       | Behavior / Error Message                                                       |
|-------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------|
| More than one `QCoreApplication` (or `QApplication`) instance created per process                | Qt assertion failure: “QCoreApplication: There should be only one application instance.” |
| Qt platform plugin not found or failed to initialize                                            | Fatal error: “This application failed to start because no Qt platform plugin could be initialized.” |
| Calling **any** Qt GUI or core functionality before constructing `QCoreApplication`             | Undefined behavior or Qt assertion failures                                     |
| Calling `app.exec()` from any thread other than the main (GUI) thread                          | May deadlock, assert or exhibit undefined behavior                              |

---

## Examples

### Example 1: Basic Console Application

```cpp
#include <QCoreApplication>
#include <QDebug>

int main(int argc, char *argv[])
{
    // Initialize the Qt core application
    QCoreApplication app(argc, argv);

    // qDebug can now be used
    qDebug() << "Application name:" << app.applicationName()
             << "Version:" << app.applicationVersion();

    // Enter the Qt event loop
    return app.exec();
}
```

### Example 2: Scheduling a One‑Shot Timer

```cpp
#include <QCoreApplication>
#include <QTimer>
#include <iostream>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    app.setApplicationName("MyConsoleTool");
    app.setApplicationVersion("1.0.0");

    // After event loop starts, print a message then quit
    QTimer::singleShot(0, [](){
        std::cout << "Event loop started; now quitting." << std::endl;
        QCoreApplication::quit();
    });

    return app.exec();
}
```

---

## Notes

- **Singleton requirement**: Only one `QCoreApplication` (or derived `QApplication`) may exist per process.
- **Initialization order**: Construct `QCoreApplication` before creating any other Qt objects.
- **Argument modification**: Qt may remove its own options (e.g., `-style`, `-platform`) from `argc/argv` when the constructor returns.
- **Event loop**: `app.exec()` starts the event loop; it blocks until `quit()`, `exit()`, or an unhandled exception in an event handler terminates the loop.
- **Global access**: Retrieve the pointer to the application instance at any time via `QCoreApplication::instance()`.
- **Platform plugins**: Console applications using Qt still require the appropriate Qt platform plugin (e.g., “minimal” or “offscreen”) to be deployed alongside the executable if using certain Qt modules.

For further details, consult the [Qt Documentation for QCoreApplication](https://doc.qt.io/qt-5/qcoreapplication.html).

# reader

# `PListReader` Constructor Documentation

## Overview
The `PListReader` constructor initializes a reader object that can parse Apple Property List (plist) data directly from an in‑memory buffer. The buffer may contain plist data in either XML or binary format. Once constructed, the `PListReader` instance provides APIs to navigate and extract values from the plist structure without requiring any temporary file I/O.

---

## Prototype
```cpp
// Constructs a PListReader to parse the given buffer.
// Throws on invalid or unparsable data.
explicit PListReader(const std::vector<uint8_t>& buffer);
```

---

## Parameters

| Name     | Type                           | Description                                                                                   |
|----------|--------------------------------|-----------------------------------------------------------------------------------------------|
| `buffer` | `const std::vector<uint8_t>&`  | A contiguous byte buffer holding the entire plist data (XML or binary). Must not be empty.   |

---

## Returns
This is a constructor and does not return a value.  
After successful construction, you will have a valid `PListReader` object ready to query.

---

## Exceptions / Error Handling

| Exception Type           | Condition                                                                                  |
|--------------------------|---------------------------------------------------------------------------------------------|
| `std::invalid_argument`  | Thrown if `buffer` is empty.                                                               |
| `std::runtime_error`     | Thrown if the data in `buffer` is not a valid XML or binary plist, or if parsing fails.   |

---

## Examples

### Example 1: Parsing an XML Plist from a String
```cpp
#include <vector>
#include <string>
#include "PListReader.hpp"

int main() {
    // A simple XML plist as a UTF-8 string
    const std::string xmlPlist = R"(
        <?xml version="1.0" encoding="UTF-8"?>
        <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" 
            "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
        <plist version="1.0">
          <dict>
            <key>Username</key>
            <string>alice</string>
            <key>Age</key>
            <integer>30</integer>
          </dict>
        </plist>
    )";

    // Copy into a byte buffer
    std::vector<uint8_t> buffer(xmlPlist.begin(), xmlPlist.end());

    try {
        PListReader reader(buffer);
        auto username = reader.getString("Username");  // "alice"
        auto age      = reader.getInteger("Age");      // 30
        // ... use parsed values ...
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to parse plist: " << ex.what() << "\n";
    }

    return 0;
}
```

### Example 2: Reading a Binary Plist from File into Memory
```cpp
#include <vector>
#include <fstream>
#include "PListReader.hpp"

std::vector<uint8_t> readFileBytes(const std::string& path) {
    std::ifstream in(path, std::ios::binary | std::ios::ate);
    if (!in) throw std::runtime_error("Unable to open file: " + path);

    std::streamsize size = in.tellg();
    in.seekg(0, std::ios::beg);

    std::vector<uint8_t> buffer(size);
    if (!in.read(reinterpret_cast<char*>(buffer.data()), size)) {
        throw std::runtime_error("Failed to read file: " + path);
    }
    return buffer;
}

int main() {
    try {
        auto buffer = readFileBytes("config.plist");  // binary plist on disk
        PListReader reader(buffer);

        bool enabled = reader.getBoolean("FeatureEnabled");
        double pi    = reader.getReal("PiValue");
        // ... further processing ...
    }
    catch (const std::exception& ex) {
        std::cerr << "Error: " << ex.what() << "\n";
    }

    return 0;
}
```

---

## Notes

- **In‑Memory Only**  
  `PListReader` operates on the provided buffer in memory. If you have a file on disk, read it fully into a byte buffer before constructing the reader.

- **Supported Formats**  
  Both XML-based and Apple’s binary plist formats are supported automatically. The constructor auto-detects the format.

- **Thread Safety**  
  Once constructed, read-only operations on the same `PListReader` instance are thread-safe, provided no other thread is modifying the underlying buffer.

- **Performance Considerations**  
  - Large plists will consume memory proportional to the buffer size.  
  - Parsing is done eagerly in the constructor; any parse errors are reported immediately.
- **Encoding**  
  XML plists must be UTF-8 encoded. Binary plists follow Apple’s standard binary format.

---

*End of documentation for `PListReader::PListReader(const std::vector<uint8_t>&)`*