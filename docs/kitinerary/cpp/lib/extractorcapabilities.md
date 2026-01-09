# capabilitiesString

# `ExtractorCapabilities::capabilitiesString()`

```cpp
QString ExtractorCapabilities::capabilitiesString();
```

Generates a human‑readable, multi‑line string summarizing the build‑time and run‑time capabilities of the extractor engine, including versions of key libraries and the number of available extractors.

---

## Overview

`capabilitiesString()` collects and formats the following information into a single `QString`:

- **Engine version** (from `KITINERARY_VERSION_STRING`)  
- **Qt version** (from `QT_VERSION_STR`)  
- **HTML support** (either “libxml2” or “not available” depending on `HAVE_LIBXML2`)  
- **PDF support** (Poppler with version `KPOPPLER_VERSION_STRING`)  
- **iCal support** (KCalendarCore with version `KCALENDARCORE_VERSION_STRING`)  
- **Barcode decoding** (ZXing with version `ZXING_VERSION_STRING`)  
- **Phone‑number decoding** (either “libphonenumber” or “not available” depending on `HAVE_PHONENUMBER`)  
- **Number of registered extractors** (queried at run‑time via `ExtractorRepository`)

This method makes it easy to log or display a quick summary of what your extractor stack can do in the current build and environment.

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `QString`   | A multi‑line, human‑readable string describing the engine’s capabilities and versions. Each capability appears on its own line, ending with a newline character (`'\n'`). |

---

## Exceptions / Errors

This function does **not** throw exceptions. Internally, it:

- Constructs a constant C‑style string (`const char s[]`) using compile‑time macros.
- Converts it to `QString` via `QString::fromLatin1()`.
- Queries `ExtractorRepository::extractors()`, which is expected to return a standard container of extractor instances.
- Appends the count of registered extractors.

If `ExtractorRepository` fails internally (e.g., due to memory allocation failure), the usual Qt or STL allocation errors may occur, but they are not explicitly caught here.

---

## Examples

### Example 1: Logging to the Console

```cpp
#include <QCoreApplication>
#include <QDebug>
#include "ExtractorCapabilities.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    ExtractorCapabilities caps;
    qDebug().noquote() << caps.capabilitiesString();

    return 0;
}
```

**Output (sample):**
```
Engine version      : 1.2.3
Qt version          : 5.15.2
HTML support        : libxml2
PDF support         : poppler (0.90.1)
iCal support        : kcal (5.79.0)
Barcode decoder     : ZXing (1.2.0)
Phone number decoder: not available
Extractors          : 42
```

---

### Example 2: Displaying in a Qt Widgets Application

```cpp
#include "MainWindow.h"
#include "ExtractorCapabilities.h"
#include <QPlainTextEdit>
#include <QVBoxLayout>

MainWindow::MainWindow(QWidget *parent)
    : QMainWindow(parent)
{
    auto *textEdit = new QPlainTextEdit(this);
    textEdit->setReadOnly(true);

    ExtractorCapabilities caps;
    textEdit->setPlainText(caps.capabilitiesString());

    auto *central = new QWidget(this);
    auto *layout = new QVBoxLayout(central);
    layout->addWidget(textEdit);
    setCentralWidget(central);

    setWindowTitle("Extractor Capabilities");
    resize(600, 300);
}
```

This will present the capabilities summary in a read‑only text box inside your application’s main window.

---

## Notes

- **Compile‑time flags**  
  - `HAVE_LIBXML2`: Enables HTML support via libxml2.  
  - `HAVE_PHONENUMBER`: Enables phone‑number decoding via libphonenumber.

- **Version macros**  
  These macros (`KITINERARY_VERSION_STRING`, `QT_VERSION_STR`, `KPOPPLER_VERSION_STRING`, `KCALENDARCORE_VERSION_STRING`, `ZXING_VERSION_STRING`) are typically defined in the build system or included headers of the respective libraries.

- **Character encoding**  
  The base C‑string is encoded in ISO‑8859‑1 (Latin‑1). Converting via `QString::fromLatin1()` ensures that no multi‑byte UTF‑8 conversions are performed at this stage, minimizing overhead.

- **Dynamic extractor count**  
  The method instantiates an `ExtractorRepository` on the fly and queries the number of available extractors. If your application supports plugin‑based extractors, this count will reflect loaded plugins at run‑time.

- **Thread safety**  
  Calling this method is thread‑safe under the assumption that `ExtractorRepository::extractors()` can be safely called from the invoking thread. If your extractor repository uses global or shared state, ensure proper synchronization.

---

*Document generated on demand. Keep this documentation up to date with any changes to compile-time flags or the extractor registry mechanism.*