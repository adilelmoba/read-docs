# printNode

```markdown
# `printNode`

## Overview
`printNode` is a diagnostic utility that recursively traverses an `ExtractorDocumentNode` hierarchy and writes a human-readable summary of each node to `std::cout`. For each node, it prints selectable attributes such as the MIME type, context timestamp, location (if available), content type name, and the number of results associated with the node. Child nodes are indented to visually represent the tree structure, making it useful for inspecting document extraction trees during debugging or logging.

## Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `node` | `const ExtractorDocumentNode &` | The document node to print. If the node is null, the function returns without output. |
| `indent` | `int` (default: `0`) | The current indentation level used to align output for nested child nodes. Internally used to add spaces before each line, increasing by 2 for every recursion depth. |

## Returns
This function returns `void`. It writes output directly to `std::cout` and does not produce a return value.

## Exceptions / Errors
- The function itself does not explicitly throw exceptions.
- Standard I/O errors (e.g., failures on `std::cout`) are not handled and would propagate according to the C++ standard library behavior.
- Accessors like `node.mimeType()` and `node.contextDateTime()` are assumed to be safe for the provided nodes; if they were to throw, it would come from the `ExtractorDocumentNode` implementation rather than `printNode` itself.

## Examples

### Example 1: Inspect a Single Node
```cpp
ExtractorDocumentNode root = extractor.extractDocument(...);
printNode(root);
```
Outputs the MIME type, context time, location (if present), content type, result count, and recursively prints all child nodes with indentation indicating depth.

### Example 2: Debugging Nested Documents
```cpp
void debugDocumentTree(const ExtractorDocumentNode &root)
{
    printNode(root, 2); // start with small indentation to align with other debug output
}
```
Useful when you already have indented logging and want the node tree to align with surrounding debug messages.

## Notes
- Indentation is implemented by writing space characters (`" "`) repeatedly; each recursion increases the indentation by 2 spaces to reflect tree depth.
- The function skips null nodes early, making it safe to call even if some children are placeholders.
- The use of `qPrintable()` converts `QString` attributes to `const char *` before printing, which is a convenience for standard output formatting.
- `node.result().size()` prints the count of results associated with the node rather than the actual content; further inspection requires accessing the result collection directly.
- Since the function prints directly to `std::cout`, consider redirecting standard output or capturing it when used in unit tests or GUI applications.

# main

```markdown
# `main`

```cpp
int main(int argc, char **argv);
```

## Overview

The `main` function is the entry point of the **extractor-document-dump** command‑line utility. This tool reads serialized extractor document data from a file (or standard input), feeds it into an `ExtractorEngine`, and then prints the resulting document node tree in a human‑readable form by calling the diagnostic helper `printNode()`. Internally, it uses Qt’s `QCoreApplication` and `QCommandLineParser` to manage application metadata and command‑line arguments (`--help`, `--version`, and a single positional `input` argument).

---

## Parameters

| Name   | Type        | Description                                                                                       |
|--------|-------------|---------------------------------------------------------------------------------------------------|
| `argc` | `int`       | The count of command‑line arguments, including the program name.                                   |
| `argv` | `char **`   | A null‑terminated array of C‑strings representing the actual arguments passed from the shell.      |

---

## Return Value

| Return Type | Description                                                                                                           |
|-------------|-----------------------------------------------------------------------------------------------------------------------|
| `int`       | Exit status code:  
|             | – `0` if the document node tree was successfully dumped.  
|             | – Non‑zero in case of missing arguments, file open/read errors, or if Qt’s help/version options trigger an exit.     |

---

## Errors & Exit Codes

| Condition                                           | Action                                                                                   | Exit Code |
|-----------------------------------------------------|------------------------------------------------------------------------------------------|-----------|
| No positional argument supplied                      | Prints the help text (`--help`) and exits immediately.                                  | `1`       |
| Failed to open the specified file for reading       | Prints the Qt file error to `std::cerr` and terminates.                                 | `1`       |
| Any uncaught exception (from Qt or ExtractorEngine) | Causes abnormal termination (standard C++/Qt exception behavior).                       | —         |

> **Note:** Qt’s `QCommandLineParser::showHelp(int exitCode)` writes usage information to stdout and then calls `QCoreApplication::exit()`, so the program will terminate in that call.

---

## Examples

### 1. Dumping a document tree from a file

```bash
$ extractor-document-dump itinerary.json
```
_Reads_ `itinerary.json` _from disk, parses it via_ `ExtractorEngine`, _and prints the entire document node hierarchy_.

### 2. Displaying help or version information

```bash
# Show the usage/help message
$ extractor-document-dump --help

# Show the application version
$ extractor-document-dump --version
```

### 3. (Intended) Reading from standard input

```bash
$ cat itinerary.json | extractor-document-dump -
```
_Pipes JSON data into the tool. The single dash (`-`) is a common convention to denote stdin.  
Note that the current implementation requires you to supply a positional argument; omitting it will trigger the help message._ 

---

## Notes

- **Application Metadata**  
  The calls to `QCoreApplication::setApplicationName()`, `setApplicationVersion()`, `setOrganizationDomain()`, and `setOrganizationName()` configure Qt’s internal metadata. This information is used by `QCommandLineParser` (for `--version`) and other Qt subsystems.

- **Command‑Line Parsing**  
  `QCommandLineParser` is configured with:
  1. A description: “Dump extractor document node tree.”
  2. Standard help (`-h, --help`) and version (`-v, --version`) options.
  3. A single positional argument `input` (file path).

- **File I/O**  
  `QFile` is opened in read‑only mode. On error, `file.errorString()` is printed to `std::cerr` via `qPrintable()` conversion.

- **Data Lifetime**  
  The entire input is slurped into memory (`file.readAll()`). For very large documents, this may increase memory usage significantly.

- **ExtractorEngine & printNode**  
  After reading the raw data, it is handed off to `ExtractorEngine::setData()`, followed by `extract()`. The extracted `ExtractorDocumentNode` tree is then displayed with the helper `printNode()`, which formats the output to `std::cout`.

- **Error Handling**  
  This `main` does **not** wrap the core logic in try/catch blocks. Any exceptions thrown by Qt or the `ExtractorEngine` will propagate and result in an abnormal termination. For robust production use, consider adding structured exception handling around the extract/print phases.

```markdown
```


# app

# `app`

```cpp
QCoreApplication app(argc, argv);
```

---

## Overview

The line above declares and constructs a **QCoreApplication** object named `app`. In Qt-based console (non-GUI) applications, `QCoreApplication`:

- Initializes the application environment.
- Parses and manages command-line arguments.
- Sets up the Qt event loop (message dispatch system).
- Provides application-wide services such as logging, translation, and object trees.

Typically, one (and only one) `QCoreApplication` instance must be created in `main()`. It is the foundation for running timers, event-based communication, and any QObject-derived classes in a console application.

---

## Parameters

| Name    | Type               | Description                                                                                                  |
|---------|--------------------|--------------------------------------------------------------------------------------------------------------|
| `argc`  | `int &`            | Reference to the argument count. On return, Qt may remove or consume internal parameters (e.g., `-style`).  |
| `argv`  | `char **`          | Array of null-terminated C‑strings; the content of command-line arguments. Qt may modify this array content. |

> **Note:** Passing `argc` by reference allows `QCoreApplication` to strip out Qt-specific command‑line options so your own argument parsing sees only application-relevant parameters.

---

## Returns

This is a **constructor call**, so it does **not** return a value. Upon completion, you have a fully-initialized `app` object of type `QCoreApplication` living on the stack.

---

## Exceptions / Errors

- Qt’s core classes, including `QCoreApplication`, do **not** throw standard C++ exceptions.
- **Runtime assertions** may fire if:
  - You attempt to create more than one `QCoreApplication` (or subclass) instance in the same process.
  - You instantiate `QCoreApplication` outside of the main (GUI) thread in a Qt GUI application.
- Misuse (e.g., destroying `app` before calling `exec()`) leads to undefined behavior and premature application termination.

---

## Examples

### Example 1: Standard Console Application

```cpp
#include <QCoreApplication>
#include <QTimer>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // A single-shot timer to exit the event loop after 2 seconds
    QTimer::singleShot(2000, &app, &QCoreApplication::quit);

    qDebug() << "Starting event loop...";
    return app.exec();  // Blocks here until quit() is called
}
```

### Example 2: Custom Argument Parsing

```cpp
#include <QCoreApplication>
#include <QCommandLineParser>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    QCoreApplication::setApplicationName("MyTool");
    QCoreApplication::setApplicationVersion("1.0");

    QCommandLineParser parser;
    parser.setApplicationDescription("Demo tool showing QCoreApplication usage");
    parser.addHelpOption();
    parser.addVersionOption();
    parser.addPositionalArgument("input", "Input file to process.");
    parser.process(app);

    const QStringList args = parser.positionalArguments();
    if (args.isEmpty()) {
        qWarning() << "No input file specified.";
        return EXIT_FAILURE;
    }

    qDebug() << "Processing file:" << args.first();
    // ... do work ...
    return EXIT_SUCCESS;
}
```

---

## Notes

1. **Single Instance**  
   Only one `QCoreApplication` (or its GUI sibling, `QApplication`/`QGuiApplication`) may exist per process. Creating multiple instances will trigger a runtime assertion.

2. **Event Loop**  
   Calling `app.exec()` starts Qt’s central event loop. Control returns from `exec()` only when `quit()` (or exiting the last window in a GUI app) is invoked.

3. **Thread Affinity**  
   Instantiate `QCoreApplication` in the main thread (especially important for GUI apps using `QApplication`).

4. **Non‑GUI vs. GUI**  
   - Use `QCoreApplication` for command‑line and server applications without widgets.  
   - Switch to `QApplication` or `QGuiApplication` if you need widget support or windowing system integration.

5. **Argument Consumption**  
   Qt parses and removes its own command-line options (`-style`, `-plugin`, `-platform`, etc.) from `argc`/`argv`. This simplifies custom argument handling but modifies the original values.

---

*Document generated for the Qt 5/6 framework. Adjust specifics if targeting a different Qt version.*