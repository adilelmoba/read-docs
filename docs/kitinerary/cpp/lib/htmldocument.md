# HtmlElement

```markdown
# `HtmlElement::HtmlElement()` Constructor

---

## Overview

The `HtmlElement` default constructor creates a new, empty HTML element object. Internally, it initializes the internal implementation pointer (`d`) to `nullptr`, following the pImpl (pointer-to-implementation) idiom. This ensures that the object starts in a well‑defined, empty state and that its implementation details remain hidden and decoupled from the public interface.

---

## Parameters

This constructor does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

Constructors in C++ do not have a return type. After invocation, you obtain a fully constructed `HtmlElement` instance.

---

## Exceptions / Error Handling

This constructor is guaranteed **not** to throw any exceptions:

- It performs a simple pointer initialization.
- No dynamic memory allocation or complex logic is involved.

---

## Examples

Below are two practical usage scenarios for the default constructor of `HtmlElement`.

### Example 1: Creating and setting up a `<div>` element

```cpp
#include "HtmlElement.h"

int main() {
    // Create an empty HtmlElement
    HtmlElement div;

    // Configure the element (assuming a setter API exists)
    div.setTag("div")
       .setAttribute("class", "container")
       .setInnerText("Hello, world!");

    // Render or append to document tree...
    std::cout << div.render() << std::endl;
    return 0;
}
```

### Example 2: Building a list of elements

```cpp
#include "HtmlElement.h"
#include <vector>

int main() {
    // Create a vector of 3 empty HtmlElement instances
    std::vector<HtmlElement> items(3);

    // Initialize each element
    for (size_t i = 0; i < items.size(); ++i) {
        items[i].setTag("li")
                .setInnerText("Item " + std::to_string(i + 1));
    }

    // Wrap them in a <ul>
    HtmlElement list;
    list.setTag("ul");
    for (auto &item : items) {
        list.appendChild(item);
    }

    std::cout << list.render() << std::endl;
    return 0;
}
```

---

## Notes

- **pImpl idiom**:  
  The member `d` is typically a pointer to a private implementation struct. This design:
  - Hides implementation details from users of the class.
  - Minimizes compilation dependencies.
  - Improves ABI (Application Binary Interface) stability when internals change.

- **Null initialization**:  
  By initializing `d` to `nullptr`, the constructor ensures the object starts in a well‑defined “empty” state. Subsequent methods should check `d` and allocate or initialize the implementation on first use (lazy initialization) if needed.

- **No dynamic allocation**:  
  The constructor itself does not perform any `new` or other dynamic allocation. Any memory allocation for the implementation is deferred until you invoke methods that require it.

- **Exception safety**:  
  Since no operations in this constructor can fail, it is trivially noexcept. This allows `HtmlElement` objects to be stored in containers and used in other low‑overhead contexts without worrying about exceptions during construction.

---

*End of documentation for `HtmlElement::HtmlElement()`.*  
```

# HtmlElement

```markdown
# `HtmlElement` Constructor

## Overview
The `HtmlElement` constructor creates a lightweight C++ wrapper around a libxml2 `xmlNode` pointer. This class is typically used in HTML/XML parsing libraries to provide higher‑level, object‑oriented access to the underlying DOM node. The constructor simply stores the raw `xmlNode*` for later operations (e.g., querying tag names, attributes, children).

---

## Syntax
```cpp
HtmlElement::HtmlElement(xmlNode *dd);
```

---

## Parameters

| Name | Type        | Description                                                                                          |
|------|-------------|------------------------------------------------------------------------------------------------------|
| dd   | `xmlNode*`  | Pointer to an existing `xmlNode` (from libxml2). Represents the HTML/XML node this object will wrap. |

---

## Returns
This is a constructor; it does not return a value. Instead, it initializes a new instance of `HtmlElement`, storing the provided `xmlNode*` internally.

---

## Exceptions / Errors

- **Throws**: _None_  
- **Error Conditions**:
  - Passing a `nullptr` for `dd` is allowed but results in an empty/invalid `HtmlElement`. Any subsequent member calls that dereference the internal pointer will lead to undefined behavior.
  - No runtime checks are performed in this constructor; the caller is responsible for ensuring that `dd` points to a valid, live `xmlNode`.

---

## Examples

### Example 1: Wrapping the Root Element of an HTML Document
```cpp
#include <libxml/HTMLparser.h>
#include <libxml/tree.h>
#include "HtmlElement.hpp"  // Path to your HtmlElement header

int main() {
    // Initialize libxml2 parser
    htmlInitParser();

    // Parse an HTML file into a libxml2 document
    htmlDocPtr doc = htmlReadFile("example.html", nullptr, HTML_PARSE_RECOVER | HTML_PARSE_NOERROR);
    if (doc == nullptr) {
        fprintf(stderr, "Failed to parse example.html\n");
        return 1;
    }

    // Get the root element (<html>)
    xmlNode *rootNode = xmlDocGetRootElement(doc);
    if (rootNode == nullptr) {
        fprintf(stderr, "Empty document\n");
        xmlFreeDoc(doc);
        return 1;
    }

    // Construct an HtmlElement wrapper around the root node
    HtmlElement rootElem(rootNode);

    // ... perform operations on rootElem ...

    // Clean up
    xmlFreeDoc(doc);
    htmlCleanupParser();
    return 0;
}
```

### Example 2: Iterating Over Child Nodes
```cpp
#include <libxml/HTMLparser.h>
#include <libxml/tree.h>
#include "HtmlElement.hpp"
#include <iostream>

void printChildTags(HtmlElement parent) {
    for (HtmlElement child = parent.firstChild(); !child.isNull(); child = child.nextSibling()) {
        std::cout << "Tag name: " << child.tagName() << "\n";
    }
}

int main() {
    htmlInitParser();
    htmlDocPtr doc = htmlReadFile("page.html", nullptr, HTML_PARSE_RECOVER);

    if (!doc) return -1;
    xmlNode *bodyNode = xmlDocGetRootElement(doc)->children;  // assuming <body> is first child
    HtmlElement body(bodyNode);

    printChildTags(body);

    xmlFreeDoc(doc);
    htmlCleanupParser();
    return 0;
}
```

---

## Notes

- **Ownership & Lifetime**  
  The constructor does **not** take ownership of the `xmlNode`. The caller remains responsible for the lifetime of the underlying libxml2 document and its nodes. Ensure that the `xmlNode*` remains valid for the entire duration of the `HtmlElement` object’s use.

- **No Deep Copy**  
  This wrapper performs **no** deep copy of the node or its subtree. All mutations via `HtmlElement` methods (if any) affect the original libxml2 DOM.

- **Thread Safety**  
  libxml2 is not thread‑safe by default. If you access or modify the same `xmlDoc` (and thus its `xmlNode`s) from multiple threads, you must serialize access using external synchronization primitives.

- **Integration Requirements**  
  - Include the proper libxml2 headers (`<libxml/HTMLparser.h>` or `<libxml/tree.h>`).  
  - Link against `libxml2` (e.g., `-lxml2`).  
  - Call `htmlInitParser()` / `xmlInitParser()` before parsing and `htmlCleanupParser()` / `xmlCleanupParser()` after you’re done.

---

*End of `HtmlElement` constructor documentation.*  
```

# HtmlDocument

# `HtmlDocument` Constructor

---

## Overview

The `HtmlDocument` constructor initializes a new instance of the `HtmlDocument` class. It sets up the base `QObject` (optionally with a parent for Qt’s parent/child memory management) and allocates a private implementation object (`HtmlDocumentPrivate`) following the PIMPL idiom. This constructor is typically the first step in creating and manipulating an HTML document within a Qt application or component.

---

## Signature

```cpp
explicit HtmlDocument(QObject *parent = nullptr);
```

---

## Parameters

| Name    | Type         | Description                                                                                               |
|---------|--------------|-----------------------------------------------------------------------------------------------------------|
| `parent`| `QObject *`  | *(Optional)* Pointer to a parent `QObject`. If non-null, the `HtmlDocument` instance is automatically deleted when the parent is destroyed. |

---

## Returns

This constructor does **not** return a value. It initializes the newly created `HtmlDocument` object in-place.

---

## Exceptions / Errors

- **`std::bad_alloc`**: Thrown if memory allocation for the private implementation (`HtmlDocumentPrivate`) fails.
- **Qt Runtime Warnings**: While Qt itself does not throw exceptions for invalid parent relationships, you might see runtime warnings if an object is assigned an inappropriate parent in the QObject hierarchy.

---

## Examples

### Example 1: Default Construction

Create an `HtmlDocument` on the stack with no parent.  
```cpp
#include "HtmlDocument.h"

void loadDocument() {
    // Creates a standalone HtmlDocument; no QObject parent is set.
    HtmlDocument doc;
    doc.setHtml("<h1>Welcome</h1><p>This is a simple HTML document.</p>");
    // Further processing...
}
```

### Example 2: As a Child of a QWidget

Attach the `HtmlDocument` to a QWidget so that it is cleaned up automatically when the widget is destroyed.  
```cpp
#include <QWidget>
#include "HtmlDocument.h"

void initializeViewer(QWidget *viewerWidget) {
    // 'doc' will be deleted when 'viewerWidget' is deleted.
    auto *doc = new HtmlDocument(viewerWidget);
    doc->setHtml("<p>Displayed in a custom viewer widget.</p>");
    // Connect signals/slots or embed the document into your UI...
}
```

### Example 3: Integrating with QTextEdit

Combine `HtmlDocument` with a `QTextEdit` to reflect live changes in a text editor.  
```cpp
#include <QApplication>
#include <QTextEdit>
#include "HtmlDocument.h"

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);

    QTextEdit editor;
    HtmlDocument *doc = new HtmlDocument(&editor);

    // Initial HTML content
    doc->setHtml("<h2>Live Preview</h2><p>Type below to update the preview.</p>");
    
    // Update the editor view whenever the document changes
    QObject::connect(doc, &HtmlDocument::htmlChanged, [&editor, doc]() {
        editor.setHtml(doc->html());
    });

    editor.show();
    return app.exec();
}
```

---

## Notes

- **PIMPL Idiom**:  
  The implementation details are hidden in `HtmlDocumentPrivate`, reducing header dependencies and improving compile times.

- **QObject Parent/Child Memory Management**:  
  By passing a `QObject *parent`, Qt will automatically delete the child object when the parent is destroyed, helping to prevent memory leaks.

- **Non-Copyable**:  
  As a subclass of `QObject`, `HtmlDocument` is neither copyable nor movable. Manage its lifetime via pointers (e.g., raw or smart pointers) or parent ownership.

- **Q_OBJECT Macro**:  
  Ensure your class definition (`HtmlDocument`) includes the `Q_OBJECT` macro to enable signals and slots (e.g., `htmlChanged()`).

- **Thread Affinity**:  
  Since `HtmlDocument` inherits from `QObject`, it has thread affinity. Create and use it in the same thread unless you explicitly move it.

---

*End of Documentation*

# isNull

# HtmlElement::isNull

---

## Overview

The `isNull` method provides a simple, fast check to determine whether an `HtmlElement` instance is empty (i.e., does not reference a valid underlying DOM element). This is especially useful when working with optional or filtered element lookups, where you need to guard against dereferencing an uninitialized or null element.

```cpp
bool HtmlElement::isNull() const
{
    return d == nullptr;
}
```

---

## Signature

```cpp
bool isNull() const;
```

---

## Parameters

This method does **not** take any explicit parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —            |

> **Note:** It is an instance (non-static) member function, so it implicitly operates on `this`.

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `bool`      | Returns `true` if the internal pointer (`d`) is `nullptr`, indicating that the `HtmlElement` is empty or uninitialized. Returns `false` otherwise. |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions:

- **No exceptions thrown** – the implementation is a direct null‐pointer comparison.
- **No error conditions** to handle, aside from the normal guarantee that `this` is a valid object.

---

## Usage Examples

Below are two practical examples demonstrating when and how to use `isNull()` in common HTML-processing scenarios.

### Example 1: Guarding Against a Missing Element

```cpp
#include "HtmlDocument.h"
#include "HtmlElement.h"

void printTitle(HtmlDocument& doc) {
    // Attempt to find a <title> element in the head section
    HtmlElement titleElem = doc.findFirst("head > title");
    
    if (titleElem.isNull()) {
        std::cout << "No <title> element found." << std::endl;
    } else {
        std::cout << "Page title: " << titleElem.text() << std::endl;
    }
}
```

### Example 2: Filtering Out Null Elements in a Collection

```cpp
#include "HtmlDocument.h"
#include "HtmlElement.h"
#include <vector>

std::vector<std::string> collectImageSources(const HtmlDocument& doc) {
    std::vector<std::string> sources;
    auto images = doc.findAll("img");

    for (const HtmlElement& img : images) {
        // Skip any placeholder or null-wrapped element
        if (img.isNull()) {
            continue;
        }
        std::string src = img.attribute("src");
        if (!src.empty()) {
            sources.push_back(src);
        }
    }
    return sources;
}
```

---

## Notes

- **Internal Representation**  
  The method checks the private member pointer `d` (commonly part of a PIMPL or internal data structure). If `d == nullptr`, the instance does not wrap a real DOM node.

- **Complexity**  
  This is an **O(1)** operation—just a single pointer comparison—so it can be used freely in tight loops or performance-critical paths.

- **Const-Correctness**  
  Marked as `const`, so calling `isNull()` does not modify the object’s state. It is thread-safe for concurrent reads, provided no other thread is modifying this instance.

- **Best Practices**  
  - Always call `isNull()` before invoking methods like `text()`, `attribute()`, `appendChild()`, etc., to avoid undefined behavior or access violations.
  - In chained lookups (e.g., `doc.find("div").find("span")`), consider checking `isNull()` at each stage if you need to handle missing elements gracefully.

---

*End of documentation for `HtmlElement::isNull`*

# name

```markdown
# `HtmlElement::name()`

Retrieves the tag name of the HTML element.

---

## Overview

The `name()` method returns the tag name of the current HTML element as a UTF‑8 encoded `QString`. Internally, when compiled with libxml2 support, it will fetch the raw `d->name` field from the underlying libxml2 node structure and convert it into a `QString`. If the element is not backed by a valid libxml2 node or if libxml2 is not available at compile time, the method yields an empty string.

---

## Signature

```cpp
QString HtmlElement::name() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | This method does not require any arguments. |

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `QString`   | The tag name of the HTML element. Returns an empty `QString` if the internal libxml2 node pointer is null, or if libxml2 support is not enabled at compile time. |

---

## Exceptions / Errors

This function is **no‑throw**; it does not throw exceptions. In error conditions (e.g., invalid node or missing libxml2), it simply returns an empty `QString`.

---

## Examples

### Example 1: Basic usage

```cpp
#include "HtmlDocument.h"
#include "HtmlElement.h"

int main()
{
    // Parse a simple HTML snippet
    HtmlDocument doc;
    doc.setContent("<body><div>Hello, World!</div></body>");
    
    // Get the first <div> element
    HtmlElement divElem = doc.documentElement()
                              .firstChildElement("body")
                              .firstChildElement("div");
    
    // Retrieve and print its tag name
    QString tagName = divElem.name();  // "div"
    qDebug() << "Tag name is:" << tagName;
    
    return 0;
}
```

### Example 2: Handling missing or unsupported nodes

```cpp
#include "HtmlDocument.h"
#include "HtmlElement.h"

void printElementName(const HtmlElement& elem)
{
    QString tagName = elem.name();
    if (tagName.isEmpty()) {
        qWarning() << "Element has no name or libxml2 support is disabled.";
    } else {
        qDebug() << "Element tag:" << tagName;
    }
}

int main()
{
    HtmlDocument doc;
    // Empty document → no root element
    doc.setContent("");
    
    HtmlElement root = doc.documentElement();
    printElementName(root);  // Warns about missing name
    
    return 0;
}
```

---

## Notes

- **libxml2 dependency**  
  This method is only effective if the library is compiled with `HAVE_LIBXML2` defined. Otherwise, it always returns an empty `QString`.
- **Pointer safety**  
  Internally, the implementation checks the internal `d` pointer (the private data node). If it is null, the function returns an empty string.
- **Encoding**  
  Conversion from the libxml2 C string (`xmlChar *`) to `QString` is done via `QString::fromUtf8()`. This ensures correct handling of UTF‑8 encoded tag names.
- **No side‐effects**  
  Calling `name()` does not modify the underlying document or change any internal state.
- **Performance**  
  The cost of converting a small C‑string to `QString` is minimal, but if you call this in a tight loop on a large document, consider caching the result if the tag name is repeatedly queried.
```

# attribute

# `attribute`

## Overview
`HtmlElement::attribute` retrieves the value of a specified attribute from an HTML element. When libxml2 support is available and the underlying DOM node (`d`) exists, the method queries the attribute via `xmlGetProp`, converts the resulting UTF-8 string to a `QString`, and returns it. If the attribute is absent, libxml2 is unavailable, or the element is invalid, the function safely returns an empty `QString`.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `attr` | `const QString &` | The name of the attribute to look up. The attribute name is converted to UTF-8 before being passed to the libxml2 API. |

## Returns
`QString` – The value of the attribute as a UTF-8 decoded string. Returns an empty `QString` if the attribute does not exist, if the element has no underlying DOM (`d` is null), or if libxml2 support is not compiled in (`HAVE_LIBXML2` is false).

## Exceptions / Errors
- The method does not throw exceptions.
- When libxml2 support is disabled, the method ignores the input attribute and just returns an empty string.
- No explicit error handling is provided for failed memory allocation from `xmlGetProp`; the function simply returns an empty `QString` if `xmlGetProp` returns `nullptr`.

## Examples

```cpp
HtmlElement element = document.findElementById("user-profile");
QString href = element.attribute("href");
if (!href.isEmpty()) {
    qDebug() << "Profile link:" << href;
}
```

```cpp
HtmlElement img = document.findFirst("img");
QString altText = img.attribute("alt");
qDebug() << "Image alt attribute:" << (altText.isEmpty() ? QStringLiteral("not provided") : altText);
```

## Notes
- The method is only functional when the application is compiled with `HAVE_LIBXML2`. Without libxml2, the method cannot access element attributes and will always return an empty `QString`.
- Attribute retrieval uses `xmlGetProp`, and the returned `xmlChar*` is managed by a `std::unique_ptr` with `xmlFree` as the deleter to ensure proper memory cleanup even if `QString::fromUtf8` throws or otherwise.
- UTF-8 encoding is assumed for attribute names and values; the attribute name passed in is converted via `attr.toUtf8()`, and the returned `QString` is created using `QString::fromUtf8`.
- Because the method performs no locking, callers should ensure the underlying DOM node is not modified concurrently when invoking `attribute`.

# parent

# `HtmlElement::parent()` Method

---

## Overview

`HtmlElement::parent()` provides access to the parent element within the DOM-like tree represented by `HtmlElement`. When invoked on an element that has a parent node of type `XML_ELEMENT_NODE`, it returns a new `HtmlElement` instance wrapping that parent. If the current element has no valid parent (e.g., it is the root node, no parent is set, or the parent is not an element node), the method returns a default-constructed, empty `HtmlElement`.

This method is conditionally compiled and only performs its lookup when built with `libxml2` support (`HAVE_LIBXML2`). In other configurations, it will always return an empty element.

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method takes no parameters. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `HtmlElement` | A newly constructed `HtmlElement` that wraps the parent node if one exists and is an element node. Returns an empty/default `HtmlElement` otherwise. |

---

## Exceptions / Error Handling

This method is noexcept; it does not throw exceptions. It safely checks pointer validity before dereferencing and simply returns an empty `HtmlElement` if conditions are not met.

---

## Examples

### Example 1: Navigating from a child to its parent

```cpp
#include "HtmlElement.h"

void processChild(HtmlElement child) {
    HtmlElement parent = child.parent();
    if (parent.isValid()) {
        std::cout << "Parent tag: " << parent.tagName() << std::endl;
    } else {
        std::cout << "This element has no parent." << std::endl;
    }
}
```

### Example 2: Verifying whether an element is a direct child of `<body>`

```cpp
#include "HtmlElement.h"

bool isDirectBodyChild(const HtmlElement &element) {
    HtmlElement parent = element.parent();
    return parent.isValid() && parent.tagName() == "body";
}
```

---

## Notes

- **Conditional behavior**: The implementation is guarded by `#if HAVE_LIBXML2`. Without `libxml2`, this method will always return an empty `HtmlElement`.
- **pImpl idiom**: The method relies on the private implementation pointer (`d`). It checks that `d` and `d->parent` are non-null before accessing XML node information, preventing dereference errors.
- **Node type check**: Only parent nodes of type `XML_ELEMENT_NODE` are exposed to the public API; other node types (such as text or comment nodes) are ignored.
- **Empty return value**: Returning a default-constructed `HtmlElement` provides a safe “null object” behavior, allowing callers to check validity via methods like `isValid()` before proceeding.

# firstChild

# `HtmlElement::firstChild()`

---

## Overview

Returns the first child HTML element of the current element. When the underlying implementation is available (via libxml2), it queries the underlying DOM node to locate and wrap the first element child. If the element has no children, or if the internal implementation is not available, it returns an empty `HtmlElement` object.

---

## Parameters

This method takes no parameters.

---

## Returns

| Type | Description |
|------|-------------|
| `HtmlElement` | The first child element of the current node. If there is no child element or the internal implementation pointer (`d`) is null (e.g., libxml2 is unavailable or the element is empty), an empty `HtmlElement` is returned. |

---

## Exceptions / Errors

This method does **not** throw exceptions:

- It only performs a null check on the internal implementation pointer and delegates to `xmlFirstElementChild` when available.
- No dynamic allocation or other operations that could fail are performed within this method.

---

## Examples

### Example 1: Inspecting the first child of a `<ul>` list

```cpp
#include "HtmlElement.h"

void printFirstListItem(const HtmlElement &list)
{
    HtmlElement firstItem = list.firstChild();
    if (!firstItem.isNull()) {
        std::cout << "First list item: " << firstItem.render() << std::endl;
    } else {
        std::cout << "List has no child items." << std::endl;
    }
}
```

### Example 2: Traversing a nested element structure

```cpp
#include "HtmlElement.h"

void traverseFirstChild(const HtmlElement &root)
{
    HtmlElement current = root;
    while (!current.isNull()) {
        std::cout << "Visiting: " << current.tagName() << std::endl;
        current = current.firstChild();
    }
}
```

---

## Notes

- **Libxml2 dependency**: `firstChild()` relies on the libxml2 API (`xmlFirstElementChild`) to inspect the DOM. When compiled without libxml2 (`HAVE_LIBXML2` not defined) or if the implementation pointer (`d`) is `nullptr`, it gracefully returns an empty `HtmlElement`.
- **Empty element handling**: The returned `HtmlElement` may be empty (i.e., its internal pointer is `nullptr`). Users should check for nullity via whatever API the class provides (e.g., `isNull()`) before accessing child-specific functionality.
- **Const-correct**: As a `const` method, it does not modify the current element nor its internal state.
- **Lightweight**: This method is a thin wrapper around the DOM API and does not perform additional allocations, making it suitable for lightweight traversal of element trees.

---

# nextSibling

# `HtmlElement::nextSibling()` Method

---

## Overview

`HtmlElement::nextSibling()` retrieves the next sibling element in the HTML document tree relative to the current element. It provides a convenient way to traverse horizontally across nodes at the same hierarchical level, effectively allowing you to iterate over adjacent elements without directly manipulating low-level DOM structures. When the class is built with libxml2 support, it delegates the lookup to `xmlNextElementSibling`; otherwise, it returns an empty `HtmlElement`, indicating that sibling traversal is unavailable.

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `HtmlElement` | The next sibling element if one exists; otherwise, a default-constructed (empty) `HtmlElement`. |

The returned `HtmlElement` wraps the sibling `xmlNodePtr` and shares the same lifetime semantics as the original element. If there is no next sibling, or if the class was built without libxml2 support, you receive an empty element that behaves as a safe “null” reference in your code.

---

## Exceptions / Errors

This method does **not** throw exceptions.

- When compiled with libxml2, it safely returns an empty `HtmlElement` if no next sibling exists.
- In builds without libxml2 (`HAVE_LIBXML2` not defined), the method always returns an empty `HtmlElement`.

---

## Examples

### Example 1: Traverse to the immediate next element

```cpp
#include "HtmlElement.h"

void printNextSiblingTag(const HtmlElement &element) {
    HtmlElement sibling = element.nextSibling();
    if (!sibling.isEmpty()) {
        std::cout << "Next sibling tag: " << sibling.tagName() << std::endl;
    } else {
        std::cout << "No next sibling found." << std::endl;
    }
}
```

### Example 2: Collect all following siblings of a node

```cpp
#include "HtmlElement.h"
#include <vector>

std::vector<HtmlElement> collectFollowingSiblings(HtmlElement element) {
    std::vector<HtmlElement> siblings;
    for (HtmlElement sibling = element.nextSibling(); !sibling.isEmpty(); sibling = sibling.nextSibling()) {
        siblings.push_back(sibling);
    }
    return siblings;
}
```

---

## Notes

- **libxml2 dependency**:  
  This method relies on `xmlNextElementSibling` internally. If the project is compiled without libxml2 support (`HAVE_LIBXML2` undefined), the method unconditionally returns an empty `HtmlElement`.

- **Empty state signalling**:  
  The default-constructed `HtmlElement` used to signal the absence of a sibling remains useful; you can safely call `isEmpty()` (or equivalent helper) before acting on the result.

- **Const-correctness**:  
  Since `nextSibling()` is a `const` method, it does not mutate the current element. The returned sibling shares the same immutability guarantees.

- **Traversal usage**:  
  Combine this method with loops (e.g., `for (auto sibling = el.nextSibling(); !sibling.isEmpty(); sibling = sibling.nextSibling())`) to iterate over consecutive sibling elements efficiently.

---

# normalizingAppend

## normalizingAppend

### Overview
`normalizingAppend` is a utility function that appends a source `QString` (`in`) to a destination `QString` (`out`) while normalizing whitespace and line break characters. It ensures clean concatenation by inserting a single separating space if necessary, trimming leading whitespace from `in`, converting non-standard spaces to regular spaces, and normalizing carriage-return sequences. This is useful when building text fragments that may come from inconsistent or user-generated sources.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `out` | `QString &` | The destination string that is appended to. It is modified in place. |
| `in` | `QString const &` | The source string to be appended after normalization. It is left untouched. |

### Returns
- **Type:** `void`  
- **Description:** This function does not return a value. It mutates `out` directly.

### Exceptions/Errors
- The function does not throw exceptions and relies on Qt string operations, which are exception-safe in this context.
- There is no explicit error handling; if `in` is empty, the function simply returns without altering `out`.

### Examples

```cpp
QString result = "Hello";
normalizingAppend(result, "   world");
// result == "Hello world" (leading spaces from source are trimmed, a separator space added)

normalizingAppend(result, "Line1\r\nLine2");
/// result == "Hello world Line1\nLine2"
/// - Carriage returns normalized to '\n'
/// - Non-breaking spaces would also be replaced with regular spaces if present
```

```cpp
QString message;
normalizingAppend(message, "\u00A0\u00A0Qt\u00A0Framework");
// message == "Qt Framework"
// - leading non-breaking spaces trimmed
// - internal non-breaking spaces normalized to regular spaces

normalizingAppend(message, "  Cross\rPlatform\rText");
// message == "Qt Framework Cross\nPlatform\nText"
// - leading spaces removed, extra space added only if needed
// - '\r' replaced with '\n'
```

### Notes
- The function avoids inserting redundant separator spaces: a single space is added only if `out` is non-empty and does not already end with whitespace.
- Leading whitespace (including spaces, tabs, etc.) in `in` is trimmed before being appended.
- Non-breaking spaces (`U+00A0`) are converted to standard ASCII spaces to prevent regex or display issues.
- Carriage returns (`\r`) are normalized to line feeds (`\n`). A standalone `\r` without a subsequent `\n` becomes a single `\n`, while `\r\n` sequences are reduced to a single `\n`.
- `out.reserve(...)` is used to minimize reallocations by anticipating the size increase.


# normalizingLineBreakAppend

# `normalizingLineBreakAppend`

```cpp
static void normalizingLineBreakAppend(QString &s)
```

---

## Overview

`normalizingLineBreakAppend` is a small utility function that ensures a given `QString`:

1. Is trimmed of any leading or trailing whitespace (including existing line‑breaks).
2. Always ends with exactly one Unix‑style line‑feed character (`\n`).

This can be particularly useful when constructing multi‑line text blobs (e.g., log entries, generated code, configuration files, etc.) where you want consistent line endings and no superfluous blank lines.

---

## Parameters

| Name | Type           | Description                                                                                           |
|:----:|:--------------:|:------------------------------------------------------------------------------------------------------|
| `s`  | `QString &`    | **[in,out]** Reference to the `QString` to normalize. Upon return, `s` is trimmed and has a single `\n` appended. |

---

## Returns

| Return Type | Description                                 |
|:-----------:|:--------------------------------------------|
| `void`      | This function modifies the input string in place and does not return a value. |

---

## Exceptions / Errors

- **No exceptions are thrown** by this function.  
- The function relies on Qt’s `QString::trimmed()` and `QString::push_back()` which do not throw under normal circumstances.

---

## Examples

### Example 1: Simple trimming and newline append

```cpp
#include <QString>
#include <QDebug>

// Trim trailing spaces and line breaks, then add a single '\n'
int main()
{
    QString text = "  Hello, Qt world!   \r\n\r\n";
    normalizingLineBreakAppend(text);
    // text == "Hello, Qt world!\n"
    
    qDebug().noquote() << "Result:" << text;
    return 0;
}
```

### Example 2: Building a multi-line message

```cpp
#include <QString>
#include <QDebug>

void appendLogEntry(QString &log, const QString &entry)
{
    QString line = entry; 
    normalizingLineBreakAppend(line);
    log += line;  // Each entry ends up on its own line, no extra blank lines
}

int main()
{
    QString log;
    appendLogEntry(log, "Initialization complete");
    appendLogEntry(log, "Loading resources");
    appendLogEntry(log, "Shutdown");

    // log ==
    // "Initialization complete\n"
    // "Loading resources\n"
    // "Shutdown\n"

    qDebug().noquote() << "Log contents:\n" << log;
    return 0;
}
```

---

## Notes

- **Platform‑independent line breaks**: This function always uses `QChar::LineFeed` (`'\n'`). If you need Windows‑style CRLF (`"\r\n"`), you should post‑process the string (e.g., via a global search-replace).
- **Idempotency**: Calling `normalizingLineBreakAppend` multiple times on the same string will not accumulate extra line feeds. The string is trimmed first, so only one `'\n'` remains at the end.
- **Unicode awareness**: `QString::trimmed()` removes not only ASCII spaces but all Unicode whitespace from both ends.
- **Static linkage**: As a `static` function, its scope is limited to the translation unit in which it is defined. Move or expose it as needed if you require wider visibility.

---

### See Also

- [`QString::trimmed()`](https://doc.qt.io/qt-5/qstring.html#trimmed)
- [`QString::push_back`](https://doc.qt.io/qt-5/qstring.html#push_back)
- [`QChar::LineFeed`](https://doc.qt.io/qt-5/qchar.html#LineFeed)

# content

# HtmlElement::content

---

## Overview

Retrieves the textual content of an HTML element by traversing its child nodes, normalizing whitespace, and handling special cases such as `<br>` tags and entity references. This function is available only when the library is built with **libxml2** support (`HAVE_LIBXML2`). It omits any markup (other than converting line‐break tags to newline characters) and returns a trimmed, human‐readable string.

---

## Signature

```cpp
QString HtmlElement::content() const;
```

---

## Parameters

This method does **not** take any parameters.

---

## Return Value

| **Type** | **Description**                         |
|:--------:|-----------------------------------------|
| `QString`| The concatenated and trimmed text content of the element. If the element has no children or if libxml2 support is disabled (or the internal data pointer is null), an empty `QString` is returned. |

---

## Exceptions / Errors

- **No exceptions thrown.**  
- If `HAVE_LIBXML2` is **not** defined at compile time, this method always returns an empty string (`QString{}`).  
- If the internal data pointer (`d`) is null, it returns an empty string without error.

---

## Examples

### Example 1: Simple text node

```cpp
// Suppose <p>Hello, <em>world</em>!</p> has been parsed into `HtmlElement`
HtmlElement paragraph = parser.parse("<p>Hello, <em>world</em>!</p>");
QString txt = paragraph.content();
// txt == "Hello, world!"
```

### Example 2: Handling <br> tags and entity references

```cpp
// Example HTML:
//   <div>Line1<br>Line2 &amp; Co.<br/>Line3</div>
HtmlElement block = parser.parse("<div>Line1<br>Line2 &amp; Co.<br/>Line3</div>");
QString txt = block.content();
/* txt == 
   "Line1
    Line2 & Co.
    Line3" 
   – each <br> converted into '\n' 
   – entity &amp; decoded to '&' 
   – leading/trailing whitespace trimmed
*/
```

---

## Notes

- **libxml2 dependency**: The logic is guarded by `#if HAVE_LIBXML2`. Without libxml2 support, this function will compile to a stub that always returns an empty string.
- **Node iteration**: Iterates over all child nodes (`XML_TEXT_NODE`, `XML_CDATA_SECTION_NODE`, `XML_ENTITY_REF_NODE`, and `XML_ELEMENT_NODE`) to build the output.
- **Whitespace & trimming**:  
  - Uses `normalizingAppend` to append text fragments while normalizing whitespace (see [normalizingAppend](#normalizingappend) for details).  
  - Finally applies `QString::trimmed()` to remove leading and trailing whitespace.
- **Line breaks**: Explicitly converts `<br>` (case‐insensitive) to `'\n'`. Other element nodes are skipped.
- **Entity references**: Retrieves entity content via `xmlNodeGetContent` and frees it with `xmlFree`.
- **Performance**: Only one pass over the child nodes; trailing trimming is done on the final string to avoid unnecessary reallocations.

---

## See Also

### normalizingAppend

A helper function that appends and normalizes whitespace in `QString` fragments. It:

- Trims leading whitespace from the source.
- Inserts a single separating space when needed.
- Converts non-breaking spaces and carriage returns to standard spaces and `'\n'`.
- Avoids redundant spaces and minimizes reallocations by reserving capacity.

Refer to its documentation for full details.

# recursiveContent

# `recursiveContent`

```cpp
static void recursiveContent(_xmlNode *node, QString &s);
```

---

## Overview

`recursiveContent` traverses a libxml2 DOM subtree and extracts **normalized**, human‑readable text into a `QString`. It handles text nodes, CDATA sections and entity references, skips style blocks and comments, and injects line breaks for structural elements (`<table>`, `<br>`, `<p>`, `<tr>`). Internally, it leverages two helper routines:

- **normalizingAppend**: appends a text fragment while collapsing and normalizing whitespace.
- **normalizingLineBreakAppend**: trims trailing whitespace/line‑breaks and ensures exactly one `\n` at the end.

This function is ideal when you want to convert arbitrary XML/HTML content into a clean plain‑text representation.

---

## Parameters

| Name   | Type            | Description                                                                                                            |
|:------:|:---------------:|:-----------------------------------------------------------------------------------------------------------------------|
| `node` | `_xmlNode*`     | **[in]** Pointer to the current libxml2 node (text, element, entity ref, comment, etc.). Must not be `nullptr`.        |
| `s`    | `QString &`     | **[in,out]** Accumulated output string. The function appends normalized content to this string as it traverses `node`. |

---

## Returns

| Return Type | Description                                                                                   |
|:-----------:|:----------------------------------------------------------------------------------------------|
| `void`      | The result is stored in the `s` parameter. There is no return value.                          |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- Passing a null `node` leads to undefined behavior (dereferencing a null pointer).
- Underlying calls (`xmlNodeGetContent`, `xmlFree`, `QString::fromUtf8`, etc.) are exception‑safe in normal use.
- Invalid UTF‑8 sequences in node content are replaced by Qt’s replacement character (no exceptions).

---

## Examples

The following examples illustrate how to parse an XML/HTML fragment using libxml2, invoke `recursiveContent`, and obtain a plain‑text `QString`.

---

### Example 1: Extracting simple HTML paragraphs and line breaks

```cpp
#include <QtCore/QString>
#include <libxml/parser.h>

// Forward declaration
static void recursiveContent(_xmlNode *node, QString &s);

int main()
{
    const char* html =
        R"(<!DOCTYPE html>
           <html>
             <body>
               <p>Hello <b>World</b>!</p>
               <p>Second line<br/>Third line.</p>
             </body>
           </html>)";

    // Parse HTML into a libxml2 document
    xmlDocPtr doc = xmlReadMemory(html, strlen(html),
                                  /*URL=*/nullptr,
                                  /*encoding=*/"UTF-8",
                                  XML_PARSE_RECOVER | XML_PARSE_NOERROR | XML_PARSE_NOWARNING);

    QString plainText;
    recursiveContent(xmlDocGetRootElement(doc), plainText);

    // Print the result; expected:
    // "Hello World!\nSecond line\nThird line.\n"
    qDebug().noquote() << plainText;

    xmlFreeDoc(doc);
    xmlCleanupParser();
    return 0;
}
```

---

### Example 2: Handling tables, entities and skipping <style> blocks

```cpp
#include <QtCore/QString>
#include <libxml/parser.h>

int main()
{
    const char* xml =
        R"(<?xml version="1.0"?>
           <root>
             <style>
               /* This CSS should be skipped entirely */
               body { font-size: 12pt; }
             </style>
             <table>
               <tr><td>Cell 1</td><td>Cell 2&amp;More</td></tr>
             </table>
             Some &amp; text outside table.
           </root>)";

    xmlDocPtr doc = xmlReadMemory(xml, strlen(xml), nullptr, "UTF-8", 0);
    QString result;
    recursiveContent(xmlDocGetRootElement(doc), result);

    // Expected 'result':
    // "Cell 1 Cell 2&More\nSome & text outside table.\n"

    qDebug().noquote() << result;

    xmlFreeDoc(doc);
    xmlCleanupParser();
    return 0;
}
```

---

## Notes

1. **Node Types**  
   - **XML_TEXT_NODE**, **XML_CDATA_SECTION_NODE** → appended via `normalizingAppend`.  
   - **XML_ENTITY_REF_NODE** → resolved with `xmlNodeGetContent()`, then appended.  
   - **XML_ELEMENT_NODE** →  
     - `<style>` → skipped (no content, no recursion).  
     - `<table>` → inserts a normalized line break *before* descending into children.  
     - other elements → recurse into children.  
   - **XML_COMMENT_NODE**, **XML_ATTRIBUTE_NODE** → skipped (no recursion).

2. **Post‑Order Line Feeds**  
   After processing children of an element node, if the element’s tag name (case‑insensitive) is one of `{ "br", "p", "tr" }`, a normalized line break is appended. This preserves paragraph and table‑row boundaries in the output.

3. **Whitespace & UTF‑8 Normalization**  
   - `normalizingAppend()` ensures that runs of whitespace/newlines are collapsed to a single space (and trims leading/trailing whitespace).  
   - `normalizingLineBreakAppend()` guarantees exactly one `'\n'` (Unix line‑feed) at the end of the string, trimming any extra whitespace or line breaks beforehand.  
   - Invalid UTF‑8 in node content is replaced using Qt’s default strategy.

4. **Resource Management**  
   - A `std::unique_ptr<xmlChar, decltype(xmlFree)>` ensures proper deallocation of entity reference content.  
   - The function does not allocate persistent heap memory beyond what Qt and libxml2 manage.

5. **Recursion Depth**  
   - Deeply nested XML documents may exhaust the C++ call stack. For extremely large or pathological inputs, consider an iterative approach or increasing the stack size.

6. **Dependencies**  
   - **QtCore** for `QString` and `qstricmp()`.  
   - **libxml2** for DOM parsing (`_xmlNode`, `xmlReadMemory`, `xmlNodeGetContent`, etc.).  

---

_By consolidating XML text, entity references and structure-aware line breaks, `recursiveContent` provides a robust foundation for converting XML/HTML fragments into neatly formatted plain text._

# recursiveContent

# HtmlElement::recursiveContent

Retrieve the combined text content of an HTML element and all of its descendant nodes in document order, with leading and trailing whitespace removed.

---

## Syntax

```cpp
QString HtmlElement::recursiveContent() const;
```

---

## Overview

The `recursiveContent()` member function walks the subtree rooted at the current `HtmlElement`, extracts all text nodes in document order, concatenates them into a single `QString`, and finally returns a trimmed version of that string (i.e. with leading and trailing whitespace removed). Internally, it leverages libxml2 (when available) to traverse the underlying XML/HTML node structure.

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method uses the calling object (`this`) as the root of traversal. |

---

## Return Value

| Return Type | Description |
|-------------|-------------|
| `QString`   | The concatenated text content of this element and all descendants, with leading and trailing whitespace trimmed. If the element has no text or if libxml2 support is disabled (or the internal representation is null), an empty `QString` is returned. |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If the internal data pointer (`d`) is null or if the library was compiled without libxml2 support (`HAVE_LIBXML2` not defined), the function simply returns an empty string (`QString()`).

---

## Examples

### Example 1: Basic usage

```cpp
#include <QDebug>
#include "HtmlDocument.h"
#include "HtmlElement.h"

int main()
{
    // Parse a simple HTML snippet
    HtmlDocument doc;
    doc.setContent("<div>Hello <b>World</b>!</div>");

    // Get the root element and extract its recursive text content
    HtmlElement root = doc.documentElement();
    QString text = root.recursiveContent();

    qDebug() << text;
    // Output: "Hello World!"
    return 0;
}
```

### Example 2: Nested elements and trimming whitespace

```cpp
#include <QDebug>
#include "HtmlDocument.h"
#include "HtmlElement.h"

int main()
{
    HtmlDocument doc;
    doc.setContent(R"(
        <div>
          Example 
          <span> text </span>
          with <i>whitespace</i>   
        </div>
    )");

    QString trimmed = doc.documentElement().recursiveContent();
    qDebug() << "[" << trimmed << "]";
    // Output: "[Example  text with whitespace]"
    // Notice leading/trailing whitespace removed, internal whitespace preserved.
    return 0;
}
```

### Example 3: Empty element or missing parser support

```cpp
HtmlElement emptyElement;
QString result = emptyElement.recursiveContent();
// result is an empty QString

// If compiled without libxml2 (HAVE_LIBXML2 not defined),
// any call to recursiveContent() simply returns an empty QString.
```

---

## Notes

- **Dependency on libxml2**  
  The implementation is guarded by `#if HAVE_LIBXML2`. Without libxml2, this routine is a no-op and always returns an empty string.

- **Internal data pointer check**  
  Before traversing, the method checks if the internal node pointer (`d`) is valid. If not, it immediately returns an empty result.

- **Efficient trimming**  
  After building the concatenated string, `s.trimmed()` is called to drop leading/trailing whitespace. The accompanying comment in the source notes that “trailing trim can be done without copying,” relying on Qt’s internal optimizations to avoid unnecessary allocations.

- **Read-only / thread-safety**  
  The method is marked `const`. As long as no other thread mutates the same `HtmlElement` instance concurrently, calling `recursiveContent()` is thread-safe.

- **Behavior on large documents**  
  For very deep or wide HTML trees, this method performs a full recursive traversal. Consider streaming approaches or partial traversal if you only need specific subtrees or the operation becomes a performance bottleneck.

---

*End of Documentation*

# eval

```markdown
# `HtmlElement::eval`

## Overview
Evaluates an XPath expression against the current `HtmlElement` node and returns the result as a `QVariant`. Depending on the evaluated type, the returned value can be a list of `HtmlElement` objects, a boolean, a number, or a string. This allows you to conveniently query slices of the document tree or extract data without manually traversing nodes.

> **Note:** This function requires `libxml2`. When `libxml2` is not available, the function is a no-op and always returns an invalid `QVariant`.

---

## Parameters

| Name     | Type         | Description |
|----------|--------------|-------------|
| `xpath`  | `const QString &` | The XPath expression to evaluate relative to this element. The expression must be valid according to the XPath 1.0 specification supported by `libxml2`. |

---

## Returns

| Type      | Description |
|-----------|-------------|
| `QVariant` | The result of the XPath evaluation. Depending on the XPath expression, this may be: <br> • A `QVariantList` of `HtmlElement` instances when the expression yields a node set. <br> • A `bool` when the expression yields a boolean. <br> • A `double` when the expression yields a number. <br> • A `QString` when the expression yields a string. If the evaluation fails or `libxml2` is unavailable, an invalid `QVariant` is returned. |

---

## Exceptions / Errors

- The method does **not throw** exceptions.
- Possible failure modes (resulting in an invalid `QVariant`):
  - Invalid or null document/context (`d` is null).
  - Failure to allocate the XPath context.
  - Failure to evaluate the XPath expression.
  - `libxml2` is not available at compile time (`HAVE_LIBXML2` is not defined).

---

## Examples

### Example 1: Retrieving all child links
```cpp
HtmlElement root = ...; // assume `root` is a valid element
QVariant result = root.eval("//a[@class='menu-link']");
if (result.canConvert<QVariantList>()) {
    QVariantList links = result.toList();
    for (const QVariant &linkVar : links) {
        HtmlElement link = linkVar.value<HtmlElement>();
        // work with each link element
    }
}
```

### Example 2: Checking for an attribute existence
```cpp
HtmlElement section = ...; // current element to inspect
QVariant hasSidebar = section.eval("boolean(.//div[@id='sidebar'])");
if (hasSidebar.canConvert<bool>() && hasSidebar.toBool()) {
    qDebug() << "Sidebar exists within this section.";
} else {
    qDebug() << "No sidebar found.";
}
```

---

## Notes

- The implementation uses `libxml2`’s XPath API (`xmlXPathNewContext`, `xmlXPathEvalExpression`, etc.). If `libxml2` is unavailable, the function becomes a stub that always returns an empty `QVariant`.
- When the XPath result is a node set, each node is converted into an `HtmlElement` and inserted into a `QVariantList`. Ensure `HtmlElement` is registered with Qt’s meta-type system (`Q_DECLARE_METATYPE(HtmlElement)`) for conversion to work.
- The XPath string is converted to UTF-8 before it is passed to `libxml2`. Ensure the XPath expression is valid in UTF-8.
- The current element’s document (`d->doc`) is used when creating the XPath context. The function sets the context node so the expression is evaluated relative to the element instead of the entire document.
- If you rely on specific XPath return types, always validate the `QVariant` type before using it to avoid unexpected conversions.
```

# hasAttribute

```markdown
# `HtmlElement::hasAttribute`

## Overview
Determines whether the `HtmlElement` currently holds an attribute with the specified name. When compiled with libxml2 support, this method traverses the underlying XML node's property list and performs a case-insensitive comparison against each attribute name. If the attribute name matches, the method returns `true`. If libxml2 support is not available or the internal data is uninitialized, the method always returns `false`.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `attr` | `const QString&` | The name of the attribute to search for. The comparison is case-insensitive (ASCII only) to match the behavior of `qstricmp`. |

## Returns
`bool` – Returns `true` if the element defines an attribute with the given name; otherwise, returns `false`. When the `HtmlElement` instance is not backed by valid data (e.g., `d` is `nullptr`) or libxml2 support is missing, the method returns `false`.

## Exceptions / Errors
- No exceptions are thrown by this method.
- When `HAVE_LIBXML2` is not defined, the argument is unused and the method always returns `false`. 

## Examples

```cpp
HtmlElement element = parseHtml("<div id=\"content\" class=\"main\"></div>");
if (element.hasAttribute("id")) {
    // Safe to access the "id" attribute
    QString idValue = element.attribute("id");
}
```

```cpp
HtmlElement element = parseHtml("<button type=\"button\"></button>");
if (!element.hasAttribute("disabled")) {
    element.setAttribute("disabled", "disabled");
}
```

## Notes
- The attribute name comparison uses `qstricmp`, which is a case-insensitive ASCII comparison. Non-ASCII characters will be compared byte-wise.
- The method relies on libxml2 for actual attribute enumeration. If the code is compiled without libxml2 support (`HAVE_LIBXML2` undefined), this implementation simply ignores the attribute name and always returns `false`.
- The method assumes the internal `d` pointer is valid when libxml2 is available; otherwise, it short-circuits and safely returns `false`.

# attributes

```markdown
## `HtmlElement::attributes`

### Overview
Retrieves all attribute names declared on the HTML element as a list of strings. When built with `libxml2`, the method traverses the underlying `xmlNode` attribute list and collects each attribute name into a `QStringList`. If the element contains no attributes or if the XML backing node is absent, it returns an empty list.

### Parameters
This method accepts no parameters.

### Returns
- **Type:** `QStringList`
- **Description:** A list of attribute names (`QString`s) declared on the element. If the element has no attributes or the underlying XML node has not been initialized, the returned list is empty.

### Exceptions / Errors
- No exceptions are thrown by this method.
- If the library was compiled without `libxml2` support (`HAVE_LIBXML2` not defined), the method always returns an empty `QStringList` because attribute access is not available.
- When `libxml2` support is enabled but the `HtmlElement` lacks a backing node (`d` is `nullptr`), the method safely returns an empty list.

### Examples

#### Example 1: Listing attributes of a parsed element
```cpp
HtmlElement element = parser.parse("<img src=\"photo.jpg\" alt=\"Photo\"/>");
QStringList attrs = element.attributes();
// attrs now contains ["src", "alt"]
```
This example demonstrates how to retrieve attributes after parsing HTML containing an `img` tag.

#### Example 2: Safely iterating attribute names
```cpp
HtmlElement element = document.findElementById("user-profile");
for (const QString &attributeName : element.attributes()) {
    qDebug() << "Attribute:" << attributeName;
}
```
The code iterates over each attribute name of an element, which can be useful for debugging or for generic handling of dynamic markup.

### Notes
- Attribute names are collected in the order they appear in the underlying XML representation.
- Attributes are returned as UTF-8 decoded `QString`s, ensuring compatibility with internationalized markup.
- The method relies on `libxml2`. If the project is compiled without this dependency, attribute enumeration is disabled, and an empty list is returned regardless of the actual markup.
- The method is `const`, so it does not modify the state of the `HtmlElement`.

```

# root

```markdown
# `HtmlDocument::root()` Method

---

## Overview

`HtmlDocument::root()` retrieves the root element of the underlying HTML document tree. If the document has been parsed and a root exists, it returns an `HtmlElement` wrapper around that node. When the document is empty or the XML backend (`libxml2`) is unavailable, it safely returns an empty `HtmlElement`, allowing callers to handle the absence of a root element gracefully.

This method is `const`-qualified and does not modify the document; it merely exposes the current root node for inspection or traversal.

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

| Type | Description |
|------|-------------|
| `HtmlElement` | A handle to the root element of the HTML document. Returns an empty `HtmlElement` if the document is not parsed (`d->m_doc` is `nullptr`) or if the library support (`libxml2`) is not available. |

---

## Exceptions / Error Handling

- This method is safe and does **not** throw exceptions.
- It performs only pointer checks and, when compiled without `libxml2`, it simply returns an empty element.
- Callers should always verify whether the returned `HtmlElement` is valid (e.g., via `isNull()` or equivalent) before dereferencing.

---

## Examples

### Example 1: Checking for a root before traversing

```cpp
#include "HtmlDocument.h"

void printTitle(HtmlDocument &document) {
    HtmlElement root = document.root();
    if (root.isNull()) {
        std::cout << "Document has no root element.\n";
        return;
    }

    HtmlElement title = root.findFirst("head > title");
    if (!title.isNull()) {
        std::cout << "Title: " << title.innerText() << "\n";
    }
}
```

### Example 2: Creating a root-aware renderer

```cpp
#include "HtmlDocument.h"

void renderDocument(HtmlDocument const &document) {
    HtmlElement root = document.root();
    if (root.isNull()) {
        std::cout << "<!-- Empty document -->\n";
        return;
    }

    std::cout << root.render() << "\n";
}
```

---

## Notes

- **Conditional compilation (`HAVE_LIBXML2`)**:  
  The implementation relies on `libxml2`. When `HAVE_LIBXML2` is undefined or false, the method unconditionally returns an empty `HtmlElement`, which makes this API safe even in builds without XML parsing support.

- **Pointer safety**:  
  The method checks whether the internal document pointer (`d->m_doc`) is valid before attempting to access the root. This guards against dereferencing a null document.

- **Weak ownership**:  
  The returned `HtmlElement` wraps the raw root node (`xmlDocGetRootElement`) but does not take ownership—ensure the document outlives any operations performed on the element.

- **Usage recommendation**:  
  Always verify the returned element’s validity. This avoids undefined behavior when the document is empty or uninitialized.

---

*End of documentation for `HtmlDocument::root()`.*

# rawData

# `HtmlDocument::rawData()`

Retrieves the unmodified, raw HTML source that was used to construct this document (when compiled with libxml2 support). This can be useful for debugging, logging, or serializing the original markup exactly as it was fed into the parser.

---

## Overview

```cpp
QString HtmlDocument::rawData() const
{
#if HAVE_LIBXML2
    return QString::fromUtf8(d->m_rawData);
#else
    return {};
#endif
}
```

- **Purpose**: Returns the original HTML byte stream (UTF‑8) as a `QString`.  
- **Availability**: Only when the library is built with libxml2 integration (`HAVE_LIBXML2`); otherwise, it returns an empty `QString`.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns

| Type     | Description |
|:--------:|:-----------:|
| QString  | The raw HTML source (decoded as UTF‑8). If libxml2 is **not** enabled in this build, returns an empty string. |

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- If the code is compiled **without** libxml2 support (`HAVE_LIBXML2` is undefined), it will silently return an empty `QString`.

---

## Examples

### 1. Debugging / Inspecting Original Markup

```cpp
#include <QDebug>
#include "HtmlDocument.h"

// Assume htmlStr contains the markup you loaded.
HtmlDocument doc;
doc.setContent("<html><body><p>Hello, world!</p></body></html>");

// Retrieve and print the raw HTML that was parsed.
QString raw = doc.rawData();
qDebug() << "Original raw HTML:\n" << raw;
```

### 2. Saving the Raw HTML to a File

```cpp
#include <QFile>
#include <QTextStream>
#include "HtmlDocument.h"

HtmlDocument doc;
doc.setContent("<div><span>Sample</span></div>");

// Write the raw HTML to disk for archival or further processing.
QString rawHtml = doc.rawData();
QFile outFile("output.html");
if (outFile.open(QIODevice::WriteOnly | QIODevice::Text)) {
    QTextStream stream(&outFile);
    stream << rawHtml;
    outFile.close();
}
```

---

## Notes

- **Const-Correctness**: This method is `const`—it does not modify the document’s internal state.
- **Internal Storage**: Under the hood, `d->m_rawData` holds the UTF‑8–encoded byte buffer produced by libxml2 during parsing.
- **UTF‑8 Conversion**: The raw data is converted to `QString` via `QString::fromUtf8()`, preserving all Unicode characters correctly.
- **Conditional Compilation**:  
  - **Enabled**: If `HAVE_LIBXML2` is defined (i.e., you built with libxml2 support), you get the actual raw HTML.  
  - **Disabled**: If libxml2 support is missing, you always receive an empty `QString`.
- **Use Cases**:
  - Debugging and logging the exact input to the parser.
  - Caching or serializing the source for round‑trip operations.
  - Comparing pre‑ and post‑parsed markup for diffs or patches.

---

*End of documentation for `HtmlDocument::rawData()`.*


# eval

# `HtmlDocument::eval(const QString &xpath) const`

---

## Overview

The `eval` method allows you to execute an XPath expression against the root of the HTML document. It is a convenient proxy for invoking `HtmlElement::eval()` on the document’s root element, returning the result as a `QVariant`. Common use cases include extracting text, numbers, booleans, node‑sets, or attribute values from various parts of an HTML document in a single call.

---

## Parameters

| Parameter | Type          | Description                                                                                   |
|-----------|---------------|-----------------------------------------------------------------------------------------------|
| `xpath`   | `const QString&` | An XPath query string that will be evaluated relative to the document’s root element.        |

---

## Returns

| Return Type | Description                                                                                                                           |
|-------------|---------------------------------------------------------------------------------------------------------------------------------------|
| `QVariant`  | The result of the XPath expression, wrapped in a `QVariant`. Depending on the query, it may contain:  
|             | - A **string** (e.g. text value)  
|             | - A **double** (e.g. numeric result from `count()` or arithmetic expressions)  
|             | - A **boolean** (e.g. result of `boolean()` or logical tests)  
|             | - A **QVariantList** (e.g. a node‑set where each entry is a node wrapped as a `QVariant`)  
|             | If the document has no root or the XPath does not match anything, an invalid or empty `QVariant` is returned (i.e. `variant.isNull()` or `variant.isValid()` may be used to check). |

---

## Exceptions / Error Handling

- **No exceptions are thrown** by `HtmlDocument::eval`.  
- If the document is empty or unparsable (e.g. `libxml2` support is absent), `root()` returns an empty `HtmlElement`, and consequently `eval()` returns an invalid/empty `QVariant`.  
- Callers should always verify the returned `QVariant` (via `isNull()`, `isValid()`, or by testing its contained type) before using its value to avoid undefined behavior.

---

## Examples

### Example 1: Extracting the document title as a string

```cpp
#include "HtmlDocument.h"
#include <QVariant>
#include <iostream>

void printDocumentTitle(const HtmlDocument &doc) {
    // Evaluate the XPath to retrieve the text of <head><title>
    QVariant result = doc.eval("string(//head/title)");
    if (!result.isValid()) {
        std::cout << "Could not find a <title> element or document is empty.\n";
    } else {
        QString title = result.toString();
        std::cout << "Document Title: " << title.toStdString() << "\n";
    }
}
```

### Example 2: Counting the number of <div> elements

```cpp
#include "HtmlDocument.h"
#include <QVariant>
#include <iostream>

void countDivs(const HtmlDocument &doc) {
    // Use XPath count() function to count all <div> elements
    QVariant result = doc.eval("count(//div)");
    if (result.canConvert<double>()) {
        int divCount = static_cast<int>(result.toDouble());
        std::cout << "Number of <div> elements: " << divCount << "\n";
    } else {
        std::cout << "Failed to evaluate div count.\n";
    }
}
```

### Example 3: Checking for the presence of a <body> element

```cpp
#include "HtmlDocument.h"
#include <QVariant>
#include <iostream>

void hasBodyElement(const HtmlDocument &doc) {
    // boolean() returns true if the XPath expression matches at least one node
    QVariant result = doc.eval("boolean(//body)");
    bool hasBody = result.toBool();
    std::cout << "Document has <body>: " << (hasBody ? "yes" : "no") << "\n";
}
```

---

## Notes

- **Proxy to `HtmlElement::eval()`**  
  Internally, this method simply calls `root().eval(xpath)`. All XPath evaluation logic is implemented by the `HtmlElement` class.

- **Dependency on libxml2**  
  XPath support requires `libxml2`. If the library is not available (i.e. when `HAVE_LIBXML2` is not defined), `HtmlDocument::root()` returns an empty `HtmlElement` and `eval()` will produce an invalid `QVariant`.

- **Const‑correctness and safety**  
  This method is `const`‑qualified and does not modify the document. It is safe to call on a read‑only document instance.

- **Result types**  
  Use the various `QVariant::toXxx()` methods (`toString()`, `toDouble()`, `toBool()`, or extracting a `QVariantList`) to obtain the data in the desired format. Always verify the variant’s type or validity before conversion.

- **Performance considerations**  
  Complex XPath expressions can be expensive on large documents. When querying repeatedly, consider caching nodes or results if the document does not change.

---

*End of documentation for `HtmlDocument::eval(const QString &xpath) const`.*

# fromData

# `HtmlDocument::fromData`

Creates an `HtmlDocument` by parsing raw HTML data stored in a `QByteArray` using libxml2’s HTML parser.

---

## Overview

The static factory method `HtmlDocument::fromData` takes a raw HTML payload (as a `QByteArray`) and parses it into an `HtmlDocument` object. Under the hood, it leverages libxml2’s `htmlReadMemory` API with a set of parsing flags geared for recovery, minimal verbosity, and compactness. If libxml2 support is not available or parsing fails, the method returns `nullptr`.

---

## Syntax

```cpp
static HtmlDocument* HtmlDocument::fromData(
    const QByteArray &data,
    QObject        *parent = nullptr
);
```

---

## Parameters

| Parameter | Type               | Description                                                                                     |
|-----------|--------------------|-------------------------------------------------------------------------------------------------|
| `data`    | `const QByteArray&`| The raw HTML content to be parsed. This should contain valid (or mostly valid) HTML markup.      |
| `parent`  | `QObject*`         | Optional Qt parent object for ownership. Defaults to `nullptr`. If provided, the document’s lifetime will be bound to this parent. |

---

## Returns

| Return Type        | Description                                                                                     |
|--------------------|-------------------------------------------------------------------------------------------------|
| `HtmlDocument*`    | A pointer to the newly created `HtmlDocument` containing the parsed DOM tree.                  |
| `nullptr`          | Returned if:\<br>• libxml2 support is disabled (`HAVE_LIBXML2` not defined).\<br>• Parsing fails. |

---

## Exceptions / Errors

- **No exceptions** are thrown by this method.
- **Error handling** is performed by returning `nullptr` in case of failure.
- Parsing warnings and errors from libxml2 are suppressed via the flags:
  - `HTML_PARSE_RECOVER`
  - `HTML_PARSE_NOERROR`
  - `HTML_PARSE_NOWARNING`
  - `HTML_PARSE_NOBLANKS`
  - `HTML_PARSE_NONET`
  - `HTML_PARSE_COMPACT`
- If you require diagnostics on malformed HTML, you must parse separately (e.g. without `HTML_PARSE_NOERROR | HTML_PARSE_NOWARNING`) or enable libxml2 debug callbacks.

---

## Examples

### Example 1: Parsing HTML from a File

```cpp
#include <QFile>
#include <QByteArray>
#include "HtmlDocument.h"

QFile file(":/examples/sample.html");
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Failed to open HTML file";
    return;
}

QByteArray htmlData = file.readAll();
HtmlDocument *doc = HtmlDocument::fromData(htmlData);
if (!doc) {
    qWarning() << "Failed to parse HTML";
    return;
}

// Do something with the parsed document, e.g. find all <a> tags
auto links = doc->findAll("a");
for (auto *link : links) {
    qDebug() << "Link href:" << link->attribute("href");
}

// Clean up (if no parent was supplied)
delete doc;
```

---

### Example 2: Parsing HTML from a Network Response

```cpp
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include "HtmlDocument.h"

void fetchAndParseHtml(const QUrl &url, QObject *parent = nullptr) {
    QNetworkAccessManager *manager = new QNetworkAccessManager(parent);
    QObject::connect(manager, &QNetworkAccessManager::finished,
                     [parent](QNetworkReply *reply) {
        QByteArray htmlData = reply->readAll();
        HtmlDocument *doc = HtmlDocument::fromData(htmlData, parent);
        if (!doc) {
            qWarning() << "HTML parsing failed or libxml2 not available";
        } else {
            qDebug() << "Title:" << doc->findFirst("title")->text();
        }
        reply->deleteLater();
    });
    manager->get(QNetworkRequest(url));
}
```

---

## Notes

- **libxml2 Requirement**  
  This method is compiled only if the `HAVE_LIBXML2` macro is defined. Otherwise, it unconditionally returns `nullptr`. Ensure you link against libxml2 and enable the corresponding CMake/Qt configuration flags if you need HTML parsing.
  
- **Parsing Flags**  
  The combination of `HTML_PARSE_RECOVER | HTML_PARSE_NOERROR | HTML_PARSE_NOWARNING | HTML_PARSE_NOBLANKS | HTML_PARSE_NONET | HTML_PARSE_COMPACT`:
  - Recovers from malformed HTML when possible.
  - Suppresses error and warning messages.
  - Strips blank (whitespace-only) text nodes.
  - Disables network fetches for external entities.
  - Produces a more compact DOM.

- **Ownership & Lifetime**  
  If you provide a `parent` `QObject`, Qt’s parent–child memory management will handle document deletion. If you pass `nullptr`, remember to delete the returned `HtmlDocument*` manually to avoid memory leaks.

- **Thread Safety**  
  libxml2 is thread-safe provided that you initialize the library in a single-threaded context (e.g. call `xmlInitParser()` at application startup). Make sure you follow libxml2’s threading guidelines if you plan to parse in multiple threads.

---

*End of Documentation*

# fromString

```markdown
# `HtmlDocument::fromString`

---

## Overview

`HtmlDocument::fromString` is a factory method that parses a UTF‑8 HTML string and returns an `HtmlDocument` object representing the parsed DOM. Internally, it leverages **libxml2**’s `htmlReadMemory` API with a set of recovery and performance flags. If parsing fails (or if libxml2 support is disabled), the function returns `nullptr`.

---

## Prototype

```cpp
// Requires HAVE_LIBXML2 to be defined at compile time.
// If HAVE_LIBXML2 is not defined, this function unconditionally returns nullptr.
static HtmlDocument* HtmlDocument::fromString(const QString &data,
                                              QObject *parent);
```

---

## Parameters

| Name    | Type                 | Description                                                                                   |
|---------|----------------------|-----------------------------------------------------------------------------------------------|
| `data`  | `const QString&`     | The HTML source text to parse. This string is converted to UTF‑8 before handing off to libxml2. |
| `parent`| `QObject*`           | Optional Qt parent object. Passed to the new `HtmlDocument` instance to manage its lifetime.   |

---

## Return Value

| Return Type       | Description                                                                                  |
|-------------------|----------------------------------------------------------------------------------------------|
| `HtmlDocument*`   | Pointer to a newly created `HtmlDocument` on success. Ownership is transferred to the caller (or to `parent`).<br>Returns `nullptr` if parsing fails or if libxml2 support is unavailable. |

---

## Errors & Failures

| Condition                                    | Behavior                                  |
|----------------------------------------------|-------------------------------------------|
| `HAVE_LIBXML2` not defined                   | Returns `nullptr` without attempting to parse. |
| Internal HTML parsing failure (libxml2)      | `htmlReadMemory` returns `nullptr`, so `fromString` returns `nullptr`. |
| Memory allocation failure (e.g. `new`)       | Standard C++ behavior (throws `std::bad_alloc` if exceptions are enabled). |

---

## Notes

- **UTF-8 Conversion**  
  The input `QString` is converted to UTF‑8 (`QByteArray`) and stored internally in the returned `HtmlDocument` (`m_rawData`). This ensures that the byte buffer backing the `xmlDoc` remains valid for the lifetime of the document.

- **libxml2 Parsing Flags**  
  The call to `htmlReadMemory` uses the following flags for robust, lean parsing:
  - `HTML_PARSE_RECOVER` : attempt to recover from malformed HTML
  - `HTML_PARSE_NOERROR` : suppress error reports
  - `HTML_PARSE_NOWARNING` : suppress warnings
  - `HTML_PARSE_NOBLANKS` : remove blank text nodes
  - `HTML_PARSE_NONET` : disable network access for external includes
  - `HTML_PARSE_COMPACT` : compact small text nodes

- **Thread Safety**  
  libxml2 requires explicit initialization/cleanup in multi-threaded contexts. Ensure `xmlInitParser()` has been called (and `xmlCleanupParser()` when done) if you parse from multiple threads.

- **Ownership & Cleanup**  
  The returned `HtmlDocument` takes ownership of the underlying `xmlDocPtr`. Destroying the `HtmlDocument` will free the associated libxml2 document and the stored raw data.

---

## Examples

### Example 1: Basic HTML Parsing

```cpp
#include <QCoreApplication>
#include <QString>
#include "HtmlDocument.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    QString html = R"(
      <!DOCTYPE html>
      <html>
        <head><title>Test Page</title></head>
        <body><p>Hello, <b>world</b>!</p></body>
      </html>
    )";

    // Parse HTML and parent it to the QCoreApplication for automatic cleanup
    HtmlDocument *doc = HtmlDocument::fromString(html, &app);
    if (!doc) {
        qWarning() << "Failed to parse HTML document.";
        return -1;
    }

    // Access the DOM, e.g. retrieve the <title> element
    QString titleText = doc->findFirst("title").text();
    qDebug() << "Page title is:" << titleText;

    return 0;
}
```

### Example 2: Error Handling & Null Check

```cpp
#include <QObject>
#include "HtmlDocument.h"

void loadAndProcessHtml(const QString &source, QObject *parent = nullptr)
{
    HtmlDocument *doc = HtmlDocument::fromString(source, parent);
    if (!doc) {
        // Parsing failed or libxml2 is not available
        qCritical() << "HtmlDocument::fromString returned nullptr.";
        return;
    }

    // Safe to manipulate the DOM…
    auto allParas = doc->findAll("p");
    for (const auto &para : allParas) {
        qDebug() << "Paragraph text:" << para.text();
    }

    // If 'parent' was provided, deletion is automatic. Otherwise, delete manually:
    if (!parent) {
        delete doc;
    }
}
```

---

## See Also

- **libxml2** documentation for [htmlReadMemory](http://xmlsoft.org/html/libxml-HTMLparser.html#htmlReadMemory)
- `HtmlDocument` class reference (constructor, destructor, traversal APIs)

---
```