# writeLicenseHeaderWikidata

```markdown
# `CodeGen::writeLicenseHeaderWikidata`

---

## Overview

`writeLicenseHeaderWikidata` is a convenience helper method in the `CodeGen` class that injects a standard CC0‑1.0 license header, along with a Wikidata copyright notice, into any writable Qt I/O device.  
This is typically used in code‑generation pipelines where source files are emitted based on Wikidata definitions. The header makes it clear that the generated code is public domain (CC0‑1.0) and auto‑generated, discouraging manual edits.

---

## Function Signature

```cpp
void CodeGen::writeLicenseHeaderWikidata(QIODevice *out);
```

---

## Parameters

| Name | Type            | Description                                                                               |
|------|-----------------|-------------------------------------------------------------------------------------------|
| `out`| `QIODevice *`   | A pointer to any Qt I/O device opened in write mode (e.g., `QFile`, `QBuffer`, `QTextStream`). Must be non-null and writable. |

---

## Return Value

This function returns `void`. Any write errors are not thrown as exceptions; instead, the underlying `QIODevice::write()` will return `-1` on failure. It is the caller’s responsibility to verify that `out` is writable and to check for any write errors if desired.

---

## Errors & Exceptions

- **Null Pointer**  
  If `out` is a null pointer, dereferencing it yields undefined behavior—typically an application crash.  
- **Write Failures**  
  If the device is not open for writing, or if an I/O error occurs, `QIODevice::write()` will return `-1`. This method does **not** catch or report the error; error handling must be done by the caller.

---

## License Header Emitted

```cpp
/*
 * SPDX-License-Identifier: CC0-1.0
 * SPDX-FileCopyrightText: Wikidata contributors
 *
 * This code is auto-generated from Wikidata, do not edit!
 */
```

---

## Examples

### Example 1: Writing to a `QFile`

```cpp
#include <QFile>
#include <QIODevice>
#include "CodeGen.h"

int main() {
    QFile outfile("GeneratedFromWikidata.cpp");
    if (!outfile.open(QIODevice::WriteOnly | QIODevice::Text)) {
        qCritical("Failed to open output file for writing.");
        return 1;
    }

    CodeGen codeGen;
    codeGen.writeLicenseHeaderWikidata(&outfile);

    // Append additional generated code...
    outfile.write("int main() { return 0; }\n");

    outfile.close();
    return 0;
}
```

### Example 2: Writing to a `QBuffer` In Memory

```cpp
#include <QBuffer>
#include <QIODevice>
#include <QDebug>
#include "CodeGen.h"

int main() {
    QBuffer buffer;
    buffer.open(QIODevice::WriteOnly);
    
    CodeGen codeGen;
    codeGen.writeLicenseHeaderWikidata(&buffer);

    // Continue writing generated definitions...
    buffer.write("\n// ... auto-generated class definitions\n");

    buffer.close();

    // Preview the result
    qDebug().noquote() << QString::fromUtf8(buffer.data());
    return 0;
}
```

---

## Notes & Implementation Details

- **C++11 Raw String Literal**  
  The license header is embedded using a raw string literal (`R"( ... )"`), which preserves formatting without escaping special characters.
- **Non‑destructive**  
  This method only writes the license header and leaves file‑positioning and error checking to the caller.
- **Qt Dependency**  
  Relies solely on `QIODevice::write()`; no additional Qt modules are required.
- **Auto‑Generation Warning**  
  The header explicitly states “do not edit” to discourage manual changes, reinforcing that the file is machine-generated from Wikidata.

---

## See Also

- [QIODevice Class Reference (Qt)](https://doc.qt.io/qt-5/qiodevice.html)
- [SPDX License List](https://spdx.org/licenses/)
```


# writeLicenseHeaderOSM

```markdown
# `writeLicenseHeaderOSM`

## Overview
`writeLicenseHeaderOSM` is a helper method used during code generation to prepend a consistent OpenStreetMap/Wikidata license notice to generated artifacts. The header explicitly documents the SPDX license identifiers and clarifies that the generated code derives from OpenStreetMap (ODbL-1.0) and Wikidata (CC0) sources, thereby informing downstream consumers about licensing obligations and discouraging manual edits.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `out` | `QIODevice*` | The output device (typically a file or buffer) where the license header should be written. The device must be opened in write mode prior to calling this function. |

## Returns
- **Type**: `void`  
- **Description**: This function does not return a value; it synchronously writes the license header into the provided `QIODevice`.

## Exceptions/Errors
- **Write Failures**: The underlying `QIODevice::write` call may fail (e.g., if the device is not open for writing, full, or has encountered an I/O error). The function does not propagate these failures; callers must verify the device’s state or check for errors before and after invocation (e.g., using `QIODevice::isOpen`, `QIODevice::error`, or inspecting the device’s return value if wrapping this call).

## Examples

### Example 1: Writing to a QFile
```cpp
QFile file("generated_code.cpp");
if (file.open(QIODevice::WriteOnly | QIODevice::Text)) {
    CodeGen::writeLicenseHeaderOSM(&file);
    // Continue writing other generated content...
    file.close();
} else {
    qWarning() << "Failed to open file for writing license header:" << file.errorString();
}
```

### Example 2: Writing to a QBuffer
```cpp
QBuffer buffer;
buffer.open(QIODevice::WriteOnly);
CodeGen::writeLicenseHeaderOSM(&buffer);
QString header = buffer.data(); // Inspect or prepend to other in-memory content
buffer.close();
```

## Notes
- The function uses a raw string literal to ensure line breaks and formatting remain intact exactly as required for SPDX headers.
- As part of a larger code-generation pipeline, this header should appear at the top of each generated file to remain compliant with ODbL-1.0 and CC0 attribution requirements.
- The method assumes that license header writing is the first operation on the output device; if other content is present, callers must manage device positioning themselves (e.g., with `QIODevice::seek`).
- Because no return value or error checking is present, calling code should verify that the underlying `QIODevice` is writable and error-free before reliance on the written data.
```

# writeCoordinate

# `CodeGen::writeCoordinate`

Generate a concise string representation of a geographic coordinate and write it into a `QIODevice`. The output format is:

```
Coordinate{<longitude>, <latitude>}
```

If the coordinate is invalid, only `Coordinate{}` is emitted.

---

## Overview

`writeCoordinate` is a helper method in the `CodeGen` class designed to serialize a `KnowledgeDb::Coordinate` object into a text form and emit it into any `QIODevice` (e.g. file, buffer, socket). This is commonly used in code‑generation or logging scenarios where a simple, human‑readable representation of a coordinate is required.

---

## Function Signature

```cpp
void CodeGen::writeCoordinate(QIODevice* out,
                              KnowledgeDb::Coordinate coord);
```

---

## Parameters

| Parameter | Type                                | Description                                                                                  |
|:---------:|:-----------------------------------:|:---------------------------------------------------------------------------------------------|
| `out`     | `QIODevice*`                        | Pointer to the output device. Must be non-null and open for writing.                         |
| `coord`   | `KnowledgeDb::Coordinate`          | A coordinate object containing `longitude` and `latitude`. Its validity is determined via `isValid()`. |

---

## Returns

```cpp
void
```

This function does not return a value. All output is performed via calls to `QIODevice::write()`.

---

## Errors & Exceptions

- **Null `out` pointer**  
  If `out` is `nullptr`, the behavior is undefined (likely a crash).  
- **IODevice write failures**  
  Internally, each call to `out->write()` returns the number of bytes written or `-1` on error. This function does _not_ check those return values. If the device is not open for writing, or an I/O error occurs (e.g. disk full), no exception is thrown by `writeCoordinate`, and the erroneous write is silently ignored.

> **Tip:** If you need guaranteed write success, wrap calls to `write()` and verify the return codes before or after invoking `writeCoordinate`.

---

## Examples

### Example 1: Writing to a File

```cpp
#include <QFile>
#include "KnowledgeDb/Coordinate.h"
#include "CodeGen.h"

void exampleToFile() {
    QFile file("output.txt");
    if (!file.open(QIODevice::WriteOnly | QIODevice::Text)) {
        qWarning() << "Failed to open file for writing!";
        return;
    }

    KnowledgeDb::Coordinate coord(12.3456789, 98.7654321);
    CodeGen codegen;
    codegen.writeCoordinate(&file, coord);
    // File now contains: "Coordinate{12.3456789, 98.7654321}"

    file.close();
}
```

### Example 2: Writing to a Memory Buffer (QBuffer)

```cpp
#include <QBuffer>
#include <QDebug>
#include "KnowledgeDb/Coordinate.h"
#include "CodeGen.h"

void exampleToBuffer() {
    QByteArray bufferData;
    QBuffer buffer(&bufferData);
    buffer.open(QIODevice::WriteOnly);

    // An invalid coordinate (both longitude & latitude are out of range or unset)
    KnowledgeDb::Coordinate invalidCoord;
    CodeGen codegen;
    codegen.writeCoordinate(&buffer, invalidCoord);
    // bufferData == "Coordinate{}"

    qDebug() << bufferData;  // prints: "Coordinate{}"
}
```

---

## Notes

1. **Validity Check**  
   - `coord.isValid()` must return `true` for the numeric values to be output. An invalid coordinate yields the empty braces form (`Coordinate{}`).

2. **Parameter Passing**  
   - The coordinate is passed **by value**. If `KnowledgeDb::Coordinate` is large or expensive to copy in your context, consider overloading or refactoring to use a `const &` parameter.

3. **Multiple `write()` Calls**  
   - The implementation invokes `out->write()` multiple times (for the prefix, each number, separator, and suffix). For high‑performance requirements, aggregating into a single `QByteArray` or `QString` before writing may reduce system calls and improve throughput.

4. **No Trailing Newline**  
   - This function does _not_ append a newline (`\n`) at the end. If the caller needs line separation, it must be added explicitly (e.g. `out->write("\n")`).

5. **Thread Safety**  
   - Ensure that the `QIODevice` instance (`out`) is accessed in a thread-safe manner if used concurrently.

---

*End of Documentation*

# writeCountryIsoCode

```markdown
# `CodeGen::writeCountryIsoCode`

## Overview
`writeCountryIsoCode` is a helper method used during code generation to serialize the provided country ISO code into a compact textual representation. It writes a `CountryId{...}` token to a `QIODevice`, inserting the ISO code in quotes when a non-empty string is supplied. This is typically used in serialization contexts where a country identifier must be embedded in generated source or data files.

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `out` | `QIODevice *` | Output device to which the serialized country identifier is written. Must be a valid, writable `QIODevice`. |
| `isoCode` | `const QString &` | The country ISO code to be serialized. If empty, the resulting output will omit the quoted code (`CountryId{}`). |

## Returns
- **Type**: `void`  
- **Description**: This function does not return a value. It performs side effects by writing to the supplied `QIODevice`.

## Exceptions / Errors
- The function itself does not throw exceptions. However, callers should ensure that `out` is valid and writable. Failure to do so means the write operations will not succeed, potentially leaving the output in an invalid state.
- `QIODevice` may set error flags if writing fails. Callers should inspect `out->error()` or rely on `out->isOpen()`/`out->isWritable()` before invoking this method.

## Examples

### Example 1: Writing a country code to a `QBuffer`
```cpp
QBuffer buffer;
buffer.open(QIODevice::WriteOnly);

CodeGen generator;
generator.writeCountryIsoCode(&buffer, "US");

buffer.close();
qDebug() << buffer.data(); // Outputs: CountryId{"US"}
```

### Example 2: Omitting the ISO code when it is empty
```cpp
QFile file("output.txt");
file.open(QIODevice::WriteOnly);

CodeGen generator;
generator.writeCountryIsoCode(&file, QString());

file.close();
// Contents of output.txt: CountryId{}
```

## Notes
- The method always wraps the country identifier in the literal `CountryId{}`. The ISO code is only included within quotes if `isoCode` is not empty.
- The ISO code is converted to UTF-8 before being written to ensure consistent encoding in generated output.
- This function assumes ownership and lifetime of the `QIODevice` are managed by the caller; it does not open or close the device.
```

# writeTimezone

```markdown
# `CodeGen::writeTimezone`

---

## Overview

The `CodeGen::writeTimezone` method generates a C++ enumeration literal for a given time‑zone name and writes it to a provided `QIODevice` stream. If the time‑zone name is empty, it emits the sentinel value `Tz::Undefined`; otherwise, it prepends `Tz::` and delegates the remainder of the formatting to `writeTimezoneEnum()`.

This function is typically used when auto‑generating C++ code (e.g. in a `.cpp` or `.h` file) that needs to embed a time‑zone enumeration constant.

---

## Signature

```cpp
void CodeGen::writeTimezone(QIODevice *out, const QByteArray &tzName);
```

---

## Parameters

| Parameter | Type                   | Description                                                                                                                                   |
|:---------:|:-----------------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| `out`     | `QIODevice *`          | A pointer to an open `QIODevice` (e.g. `QFile`, `QBuffer`, etc.). Must be non-null and in write mode; the generated code is written into this stream. |
| `tzName`  | `const QByteArray &`   | The time‑zone identifier (for example, `"UTC"` or `"America/New_York"`). If empty, the function writes `Tz::Undefined`. Otherwise, it writes `Tz::` followed by the enumeration literal corresponding to `tzName`. |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Error Handling / Exceptions

- **No C++ exceptions** are thrown by `writeTimezone` itself.
- If `out` is `nullptr` or not open for writing, the call to `out->write()` will result in undefined behavior (likely a crash).
- Underlying write failures (for example, I/O errors) will cause `QIODevice::write()` to return `-1`, but this function does **not** check the return code. If robust error detection is required, you should verify the write results or connect to the `bytesWritten()`/`errorOccurred()` signals of your `QIODevice` implementation.

---

## Examples

### Example 1: Writing to a File

```cpp
#include <QFile>
#include <QDebug>
#include "CodeGen.h"   // assumes CodeGen::writeTimezone is declared here

int main()
{
    QFile file("generated_timezone.cpp");
    if (!file.open(QIODevice::WriteOnly)) {
        qCritical() << "Cannot open output file for writing.";
        return 1;
    }

    CodeGen codegen;
    // Generate code for an explicit time zone:
    codegen.writeTimezone(&file, QByteArray("Europe/London"));
    // Optionally add a newline or semicolon in the generated file:
    file.write(";\n");

    // Generate code for an undefined time zone:
    codegen.writeTimezone(&file, QByteArray());
    file.write(";\n");

    file.close();
    return 0;
}
```

*Generated `generated_timezone.cpp` snippets might contain:*
```cpp
Tz::Europe_London;
Tz::Undefined;
```

---

### Example 2: Capturing Output in a QBuffer

```cpp
#include <QBuffer>
#include <QDebug>
#include "CodeGen.h"

int main()
{
    QBuffer buffer;
    buffer.open(QIODevice::ReadWrite);

    CodeGen codegen;
    codegen.writeTimezone(&buffer, QByteArray("UTC"));
    // No semicolon here — this is just for demonstration
    buffer.seek(0);

    QByteArray result = buffer.readAll();
    qDebug() << "Generated enum literal:" << result;
    // Output: Generated enum literal: "Tz::UTC"

    buffer.close();
    return 0;
}
```

---

## Notes

- **Delegation:** The actual conversion from a raw time‑zone name to a valid C++ enum identifier is performed by `CodeGen::writeTimezoneEnum()`. This function simply handles the `Tz::` prefix and the empty‑string special case.
- **Prefix Hard‑coding:** The `Tz::` prefix is hard‑coded; if your enum namespace changes, this method must be updated accordingly.
- **Thread Safety:** `QIODevice` is not inherently thread‑safe for simultaneous reads/writes. Ensure that `out` is accessed in a thread‑safe manner if used across threads.
- **I/O Performance:** This is a very lightweight wrapper around `QIODevice::write()`. For high‑performance code generation of many time zones, batching writes or using a larger buffer may yield better throughput.
- **See Also:**  
  - `CodeGen::writeTimezoneEnum(QIODevice *out, const QByteArray &tzName)`

---

*Documented on: 2023-XX-XX*  
*Author: CodeGen Team*  
```

# writeTimezoneEnum

# `writeTimezoneEnum`

Generate a sanitized enumeration name from a timezone string by replacing path‑style delimiters (`/` and `-`) with underscores and writing the result to a Qt I/O device.

---

## Overview

`CodeGen::writeTimezoneEnum` takes a raw timezone identifier (e.g. `"America/New_York"`) and converts it into a valid C++-style enum name by replacing all `/` and `-` characters with `_`. The sanitized name is then written directly to the provided `QIODevice` stream or buffer.

---

## Function Signature

```cpp
void CodeGen::writeTimezoneEnum(QIODevice* out, const QByteArray& tzName);
```

---

## Parameters

| Name    | Type            | Description                                                                                     |
|---------|-----------------|-------------------------------------------------------------------------------------------------|
| `out`   | `QIODevice*`    | An open Qt I/O device (e.g. `QFile`, `QBuffer`, `QTextStream`) to which the enum name is written. Must be writable. |
| `tzName`| `QByteArray`    | The raw timezone identifier (e.g. `"Europe/London"`, `"Asia/Kolkata"`) that will be sanitized.  |

---

## Return Value

`void`

This function does not return a value. On success, the sanitized enum name is written into the `out` device.

---

## Exceptions / Error Handling

- **Qt Error Reporting**  
  - This function itself does not throw C++ exceptions.  
  - I/O errors (e.g. device not open, write failure) must be checked by querying the `QIODevice` afterwards:
    ```cpp
    if (!out->isWritable()) {
        qWarning() << "Device is not writable!";
    }
    if (out->error() != QIODevice::NoError) {
        qWarning() << "Write error:" << out->errorString();
    }
    ```
- **Preconditions**  
  - `out` must be a non-null pointer and opened in a writeable mode.  
  - `tzName` should represent a valid timezone string; otherwise, the result may not correspond to any known timezone enum.

---

## Examples

### 1. Writing to a File

```cpp
#include <QFile>
#include <QDebug>

// ...

QFile file("timezone_enum.txt");
if (!file.open(QIODevice::WriteOnly)) {
    qCritical() << "Failed to open file:" << file.errorString();
    return;
}

// Suppose tzName = "America/Los_Angeles"
QByteArray tzName("America/Los-Angeles");
CodeGen codegen;
codegen.writeTimezoneEnum(&file, tzName);

file.close();
qDebug() << "Enum name written to file.";
```

*Result in `timezone_enum.txt`:*  
```
America_Los_Angeles
```

---

### 2. Writing to an In-Memory Buffer

```cpp
#include <QBuffer>
#include <QDebug>

// ...

QBuffer buffer;
buffer.open(QIODevice::WriteOnly);

QByteArray tzName("Asia/Kolkata");
CodeGen codegen;
codegen.writeTimezoneEnum(&buffer, tzName);

// Retrieve the sanitized enum string
buffer.close();
QByteArray enumName = buffer.data();
qDebug() << "Generated enum name:" << enumName;
// Output: "Asia_Kolkata"
```

---

## Notes

- **In‑Place Replacement**  
  The method uses `QByteArray::replace()` on a copy of `tzName`, so the original `tzName` remains unmodified.
- **Character Mapping**  
  Only the characters `/` and `-` are replaced with underscores (`_`). If your enum naming conventions require handling additional special characters (e.g. `+`, `.`), you must extend this logic.
- **Encoding Considerations**  
  `QByteArray` holds raw 8‑bit data. Ensure your timezone identifiers use an ASCII‑compatible encoding to avoid unexpected byte sequences.
- **Thread Safety**  
  There is no internal thread synchronization. If multiple threads write to the same `QIODevice`, external synchronization is required.
- **Portability**  
  The implementation relies on Qt Core (`QIODevice`, `QByteArray`) and is portable across all platforms supported by Qt.

---

*End of documentation for `CodeGen::writeTimezoneEnum`.*/

# enumName

# `enumName`

```cpp
std::string enumName(Timezone tzName);
```

---

## Overview

`enumName` converts a `Timezone` enumeration value into its human‑readable string representation. This is useful for logging, user interfaces, serialization, or any other scenario where you need a textual form of a timezone enum instead of its numeric value.

---

## Parameters

| Name    | Type       | Description                                                 |
|:--------|:-----------|:------------------------------------------------------------|
| `tzName`| `Timezone` | The timezone enum constant whose name should be retrieved.  |

---

## Returns

**Type:** `std::string`  
**Description:**  
A standard string containing the canonical name of the timezone (e.g. `"UTC"`, `"Eastern Standard Time"`, `"India Standard Time"`).  

---

## Exceptions

| Exception Type           | Condition                                                                 |
|:-------------------------|:--------------------------------------------------------------------------|
| `std::invalid_argument`  | Thrown if `tzName` does not correspond to a known `Timezone` enum value.  |

---

## Examples

```cpp
#include <iostream>
#include <stdexcept>

// Example enum definition
enum class Timezone {
    UTC,
    EST,
    CST,
    MST,
    PST,
    CET,
    IST
};

// Declaration of enumName (implementation may live in a .cpp file)
std::string enumName(Timezone tzName);

int main() {
    // Example 1: Basic usage
    Timezone tz = Timezone::UTC;
    std::cout << "Selected zone: " << enumName(tz)
              << " (" << static_cast<int>(tz) << ")\n";
    // Output: Selected zone: UTC (0)

    // Example 2: Loop through all zones
    for (Timezone d : {Timezone::EST, Timezone::CET, Timezone::IST}) {
        std::cout << enumName(d) << "\n";
    }
    // Output:
    // Eastern Standard Time
    // Central European Time
    // India Standard Time

    return 0;
}
```

---

## Notes

- **Implementation Details**  
  Internally, `enumName` typically employs a `switch` statement (or a static lookup table) to map each `Timezone` enum constant to its corresponding string literal. If an unrecognized value is passed in, it raises a `std::invalid_argument`.

- **Performance**  
  Lookup is constant‑time (`O(1)`). Since all strings are static literals (or come from a fixed array), there is no dynamic allocation overhead beyond the returned `std::string` copy.

- **Thread Safety**  
  The function is thread‑safe as it only reads from static data (string literals or constant tables) and does not modify shared state.

- **Extensibility**  
  Whenever you add a new member to the `Timezone` enum, be sure to update `enumName` with the corresponding case. Failure to do so will cause the function to throw `std::invalid_argument` for the new value.

---

> **See Also:**  
> - `enumValue()` – reverse lookup: convert a string to a `Timezone` enum.  
> - [magic_enum (C++ Reflection)](https://github.com/Neargye/magic_enum) – header‑only library for compile‑time enum-to-string conversion without hand‑written switch.