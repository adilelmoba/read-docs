# isPlausibleChar

# `isPlausibleChar`

A small utility function to quickly determine whether a given byte (character) value is a “printable‑or‑visible” character in a typical ASCII‐based context. It filters out control codes and other non‑printable values below the space character (`0x20`).

---

## Overview

```cpp
static bool isPlausibleChar(uint8_t c);
```

`isPlausibleChar` checks if the input byte:

- Is **not** a control character (per `std::iscntrl`), and  
- Has a value of **at least** `0x20` (the ASCII space character).

This function can be used to filter out non‑printable or control bytes when processing raw data streams, sanitizing user input, or parsing text-based protocols.

---

## Parameters

| Name | Type       | Description                                                                 |
| :--- | :--------- | :-------------------------------------------------------------------------- |
| `c`  | `uint8_t`  | The byte (character code) to test for plausibility/printability.           |

---

## Returns

| Type    | Description                                                                                   |
| :------ | :-------------------------------------------------------------------------------------------- |
| `bool`  | Returns `true` if `c` is **≥ 0x20** (space) **and** is **not** a control character.          |
|         | Returns `false` otherwise (i.e., for values `< 0x20` or any control code).                   |

---

## Exceptions / Errors

This function does **not** throw any C++ exceptions, nor does it set `errno`. It performs a simple range check and a call to `std::iscntrl`. Be aware that:

- **Locale dependency**: `std::iscntrl`’s behavior is affected by the global C locale. In a non‑C or non‑POSIX locale, certain byte values ≥ 0x80 may be classified differently.
- **Unsigned input**: The parameter is an unsigned 8‑bit value; passing a signed `char` directly may lead to sign-extension before conversion. It’s recommended to explicitly cast to `uint8_t` or `unsigned char` if you’re in doubt.

---

## Examples

### Example 1: Filtering a Byte Buffer

```cpp
#include <vector>
#include <cstdint>
#include <iostream>

// Assume isPlausibleChar is defined somewhere
static bool isPlausibleChar(uint8_t c)
{
    return c >= 0x20 && !std::iscntrl(c);
}

int main()
{
    std::vector<uint8_t> rawData = {0x10, 0x20, 0x41, 0x7F, 0x09, 0x5A};  // 0x10,0x09 are control bytes
    std::string filtered;
    filtered.reserve(rawData.size());

    for (auto byte : rawData) {
        if (isPlausibleChar(byte)) {
            filtered.push_back(static_cast<char>(byte));
        }
    }

    std::cout << "Filtered output: \"" << filtered << "\"\n";
    // Expected: " A Z"
    return 0;
}
```

### Example 2: Sanitizing User Input

```cpp
#include <iostream>
#include <string>

static bool isPlausibleChar(uint8_t c)
{
    return c >= 0x20 && !std::iscntrl(c);
}

std::string sanitizeUserInput(const std::string& input)
{
    std::string result;
    result.reserve(input.size());

    for (unsigned char ch : input) {
        if (isPlausibleChar(ch)) {
            result += ch;
        }
        else {
            // Replace non‑printable with a placeholder, e.g. '?'
            result += '?';
        }
    }
    return result;
}

int main()
{
    std::string raw = "Hello,\nWorld!\x07";
    std::string clean = sanitizeUserInput(raw);
    std::cout << clean << "\n";  // Prints: "Hello,?World!?"
    return 0;
}
```

---

## Notes

- **Control characters** are characters in the range `0x00–0x1F` and `0x7F` that do not represent a printable symbol (e.g., `NUL`, `BEL`, `CR`, `LF`, `ESC`).
- The extra check `c >= 0x20` ensures we **exclude** the ASCII control block entirely; in practice, `std::iscntrl(c)` will also catch many of these, but this explicit bound is a fast early‑exit check.
- On some platforms/locales, characters in the extended range (`0x80–0xFF`) may or may not be considered “control” by `std::iscntrl`. If you need Unicode‑aware checking (e.g., testing for printable Unicode code points), consider using ICU or `<codecvt>`/`<locale>` facilities.
- **Thread safety**: Calling `std::iscntrl` may use global locale data. If you change the global or thread locale at runtime, behavior could vary between threads. Use `std::ctype` facets if you require locale‑safe, per‑thread behavior.

---

*End of Documentation*

# main

# Function: `main`

```cpp
int main(int argc, char **argv)
```

---

## Overview

The `main` function serves as the entry point for **uper-strings**, a command‑line utility that scans a raw U​PER‑encoded bitstream (from a file or standard input) and heuristically extracts both IA5String and UTF8String candidates. It:

1. Initializes a Qt `QCoreApplication` (setting application name, version, and organization).
2. Parses command‑line arguments with `QCommandLineParser`.
3. Reads the input bitstream (from a file or stdin).
4. Iterates over all possible bit alignments to locate printable character sequences:
   - First, it searches for **IA5String** candidates by interpreting 7 bits per character.
   - Then, it searches for **UTF8String** candidates by interpreting 8 bits per character.
5. Sorts and prints the offset and the discovered string candidates.

---

## Parameters

| Name     | Type              | Description                                                                                  |
| :------- | :---------------- | :------------------------------------------------------------------------------------------- |
| `argc`   | `int`             | The number of command‑line arguments passed to the program.                                  |
| `argv`   | `char **`         | Array of null‑terminated C‑strings representing the actual arguments.                        |

---

## Returns

| Type | Description                                                                                               |
| :--- | :-------------------------------------------------------------------------------------------------------- |
| `int`| Exit code of the program:<br>• `0` on success.<br>• `1` if the program fails to open the specified file. |

---

## Errors / Exceptions

- **File open failure**  
  If a positional argument (input filename) is provided but the file cannot be opened for reading, the program writes the error message to `std::cerr` and returns exit code `1`.  
- **Qt exceptions**  
  The code does not explicitly throw C++ exceptions; any Qt failure during parsing or application setup will typically result in an assert or program termination according to Qt’s own error-handling policy.

---

## Examples

### 1. Reading from a file

```bash
# Scan the file "data.ber" for IA5String/UTF8String candidates
$ uper-strings data.ber

IA5String candidates:
16: Hello
112: WORLD
224: KDE

UTF8String candidates:
16: Hello
224: KDE
```

### 2. Reading from standard input

```bash
# Pipe a U​PER‐encoded bitstream into the tool
$ cat stream.bin | uper-strings

IA5String candidates:
8: Test
104: Goodbye

UTF8String candidates:
8: Test
104: Goodbye
```

---

## Notes

- **Bit alignment loops**  
  The code tries every possible bit offset (`0…6` for IA5String, `0…7` for UTF8String) to avoid missing strings that do not start on a byte boundary.
- **`isPlausibleChar` filter**  
  A helper function (not shown here) determines whether a byte value is a printable ASCII (≥ 0x20 and not a control character). Strings shorter than 3 characters are discarded as noise.
- **Sorting results**  
  Each pass collects `(offset, length_in_bits, data)` results in a vector, which is sorted by the bit offset before printing.
- **Qt Core setup**  
  The use of `QCoreApplication` and `QCommandLineParser` provides standard infrastructure for `--help` and `--version` flags as well as positional argument handling.
- **Performance**  
  For very large inputs, this approach is O(n) per alignment (up to 8 passes) and may require several scans of the bitstream. If performance is critical, consider buffering or parallelizing the scans.
- **Extensibility**  
  You can adapt the code to detect other ASN.1 string types (e.g., PrintableString, VisibleString) by changing the bit width and character‐plausibility rules.

---

*End of documentation for `main`.*

# app

```markdown
# `app` — QCoreApplication Instance

## Overview
`app` is a named instance of Qt’s `QCoreApplication` class. In Qt-based console (non-GUI) applications, you must create exactly one `QCoreApplication` (or a subclass such as `QApplication`/`QGuiApplication`) object in order to:

- Initialize the Qt event loop.
- Parse and handle standard Qt command‑line options.
- Manage application‑wide resources (translations, timers, event dispatching).

This line:

```cpp
QCoreApplication app(argc, argv);
```

typically lives at the top of your `main()` function and sets up the core application environment before you start creating objects that rely on Qt’s event system.

---

## Syntax
```cpp
#include <QCoreApplication>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    // ...
    return app.exec();
}
```

---

## Parameters

| Parameter | Type        | Description                                                                                 |
|:---------:|:-----------:|:--------------------------------------------------------------------------------------------|
| argc      | `int &`     | Reference to the count of command‑line arguments passed to your program.                     |
| argv      | `char*[]`   | Array of C‑style strings containing the program arguments (including `argv[0]`, the program name). |

> **Note:** Qt may modify `argc`/`argv` to strip out any Qt‑specific options (e.g. `-platform`, `-style`).

---

## Returns

### Constructor
- **Return Type:** *none* (constructors do not return a value).  
- **Effect:** Instantiates the `app` object and initializes the Qt core subsystems.

### `app.exec()`
After you finish setting up your application logic, you normally call:

```cpp
int exitCode = app.exec();
```

- **Return Type:** `int`  
- **Description:** Starts the main event loop. The call blocks until `quit()` is called or the last event source is removed. The returned integer is typically used as the process exit code.

---

## Exceptions / Errors

| Condition                                              | Behavior                                                             |
|:-------------------------------------------------------|:---------------------------------------------------------------------|
| More than one QCoreApplication/QApplication instance   | **Undefined behavior**; likely resource conflicts or crashes.        |
| Memory allocation failure during construction          | May throw `std::bad_alloc` (rare on modern desktop/server platforms).|
| Creating GUI classes (e.g. `QWidget`) without QApplication | **Runtime errors** or assertions in debug mode.               |

---

## Examples

### 1. Basic Timer‐driven Console App
```cpp
#include <QCoreApplication>
#include <QTimer>
#include <iostream>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Schedule a one‑shot timer to print a message and quit.
    QTimer::singleShot(2000, [](){
        std::cout << "Hello from QCoreApplication!" << std::endl;
        QCoreApplication::quit();
    });

    return app.exec();
}
```

### 2. Command‑line Argument Parsing with QCommandLineParser
```cpp
#include <QCoreApplication>
#include <QCommandLineParser>
#include <iostream>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    QCommandLineParser parser;
    parser.setApplicationDescription("Sample CLI with Qt");
    parser.addHelpOption();
    parser.addVersionOption();
    parser.addOption({{"n", "name"}, "Name of the user to greet.", "name", "World"});
    parser.process(app);

    QString name = parser.value("name");
    std::cout << "Hello, " << name.toStdString() << "!" << std::endl;

    // No event loop needed for a simple CLI tool
    return 0;
}
```

---

## Notes & Considerations

1. **Single Instance Rule**  
   Only one instance of `QCoreApplication` (or its GUI variants) is permitted per application. Creating multiple instances leads to subtle bugs and crashes.

2. **Thread Affinity**  
   The `QCoreApplication` object must be created in the **main thread**. By default, all Qt objects are associated with the thread in which they are constructed.

3. **Argument Modification**  
   Qt strips out any internal command‑line options from `argv` (e.g. for style, translation or platform settings), adjusting `argc` accordingly. Don’t rely on untouched `argv` after constructing the application object.

4. **GUI vs. Non‑GUI**  
   - Use `QCoreApplication` for **non‑GUI** / console apps.  
   - Use `QGuiApplication` if you need only the GUI subsystem (no QWidget support).  
   - Use `QApplication` if you require full QWidget support.

---

*Document generated by a Qt expert for reference and best practices.*  
```