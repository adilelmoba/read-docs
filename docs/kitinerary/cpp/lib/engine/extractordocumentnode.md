# jsEngine

# `jsEngine`

Retrieves the associated JavaScript engine (`QJSEngine`) for an `ExtractorDocumentNodePrivate` instance. If the local engine pointer (`m_jsEngine`) is set, it is returned immediately; otherwise, the method attempts to obtain the engine from the parent node. If no engine is found in the entire ancestor chain, `nullptr` is returned.

---

## Prototype

```cpp
QJSEngine* ExtractorDocumentNodePrivate::jsEngine() const;
```

---

## Overview

`jsEngine()` provides access to a shared or locally stored `QJSEngine` used for evaluating JavaScript code within a document node hierarchy. In a tree of `ExtractorDocumentNodePrivate` objects, only one node (typically the root) may own the actual engine (`m_jsEngine`), and child nodes fall back to that engine unless they define their own. This method encapsulates that lookup logic.

---

## Parameters

This method takes no explicit parameters. It is a `const` member function and operates on the calling instance:

| Name | Type                               | Description                                            |
|------|------------------------------------|--------------------------------------------------------|
| —    | `ExtractorDocumentNodePrivate` (implicit `this`) | The document node from which to retrieve the JS engine. |

---

## Returns

| Return Type | Description                                                                                          |
|-------------|------------------------------------------------------------------------------------------------------|
| `QJSEngine*`| Pointer to the associated `QJSEngine` instance. Returns the local engine (`m_jsEngine`) if set; otherwise, retrieves it from the parent chain. Returns `nullptr` if no engine is found. |

---

## Errors / Exceptions

- This function does **not** throw any exceptions.
- It performs a `std::weak_ptr` lock (`parent.lock()`) internally. If the parent has expired, `parent.lock()` yields an empty `shared_ptr`, and the function returns `nullptr`.

---

## Usage Examples

### Example 1: Basic Retrieval and Evaluation

```cpp
#include <QJSEngine>
#include "ExtractorDocumentNodePrivate.h"

// Assume rootNode is the root of a node hierarchy and has its engine initialized:
std::shared_ptr<ExtractorDocumentNodePrivate> rootNode = std::make_shared<ExtractorDocumentNodePrivate>();
rootNode->m_jsEngine = std::make_unique<QJSEngine>();

// Create a child node without its own engine:
std::shared_ptr<ExtractorDocumentNodePrivate> childNode = std::make_shared<ExtractorDocumentNodePrivate>();
childNode->parent = rootNode;  // Establish parent relationship

// Retrieve the engine from the child. Since child has no engine, it falls back to root's engine.
QJSEngine* engine = childNode->jsEngine();
if (engine) {
    QJSValue result = engine->evaluate("1 + 2");
    qDebug() << "Evaluation result:" << result.toInt32();  // Outputs: 3
} else {
    qWarning() << "No QJSEngine available!";
}
```

### Example 2: Overriding the Engine in a Subtree

```cpp
#include <QJSEngine>
#include "ExtractorDocumentNodePrivate.h"

// Setup a root with one engine:
auto root = std::make_shared<ExtractorDocumentNodePrivate>();
root->m_jsEngine = std::make_unique<QJSEngine>();

// Create two child nodes:
auto childA = std::make_shared<ExtractorDocumentNodePrivate>();
childA->parent = root;  // Inherits root's engine by default

auto childB = std::make_shared<ExtractorDocumentNodePrivate>();
childB->parent = childA;  // Also inherits root's engine

// Override the engine at childA
childA->m_jsEngine = std::make_unique<QJSEngine>();
childA->m_jsEngine->evaluate("var foo = 'ChildA Engine';");

// Now, childB should use childA's engine (not root's)
QJSEngine* engineB = childB->jsEngine();
QJSValue fooValue = engineB->evaluate("foo");
qDebug() << "foo from childB's engine:" << fooValue.toString();  // Outputs: "ChildA Engine"
```

---

## Notes

1. **Lazy Lookup**  
   The method first checks `m_jsEngine` for a non-null pointer. Only if it is null does it traverse up the parent chain via `parent.lock()`. This avoids unnecessary overhead when the engine is locally available.

2. **Weak Pointer Parent**  
   The `parent` member is a `std::weak_ptr<ExtractorDocumentNodePrivate>`. Calling `parent.lock()` may return an empty `shared_ptr` if the parent object has been destroyed. In that case, `jsEngine()` safely returns `nullptr`.

3. **Thread Safety**  
   `QJSEngine` is not inherently thread‑safe. If your application accesses the engine from multiple threads, appropriate synchronization (e.g., mutexes) is required.

4. **Ownership Semantics**  
   - `ExtractorDocumentNodePrivate` owns its engine via a `std::unique_ptr<QJSEngine> m_jsEngine;`.  
   - Child nodes do not take ownership of the parent's engine; they simply borrow the pointer. The root node (or whichever node sets `m_jsEngine`) remains responsible for the engine’s lifetime.

5. **Null Engine Handling**  
   Consumers of `jsEngine()` must always check for a `nullptr` return value before invoking engine operations, as no engine may exist in the entire node hierarchy.

---

*End of documentation*

# ExtractorDocumentNode

# `ExtractorDocumentNode` Constructor

---

## Overview

The `ExtractorDocumentNode` constructor initializes a new instance of the `ExtractorDocumentNode` class and sets up its private implementation (PIMPL) data. This class is typically part of a document‐extraction or parsing framework where each node represents a logical element (e.g., a section, paragraph, or metadata block) in a larger document structure. By using the PIMPL (pointer‐to‐implementation) idiom via `std::shared_ptr`, implementation details are hidden from users of the public API, reducing compile‐time dependencies and binary coupling.

---

## Syntax

```cpp
ExtractorDocumentNode::ExtractorDocumentNode();
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —           |

---

## Returns

Constructors do not return a value. After invocation, you will have a fully initialized `ExtractorDocumentNode` object:

| Return Type | Description |
|:-----------:|:-----------:|
| N/A         | Constructs and initializes an `ExtractorDocumentNode` instance. |

---

## Exceptions / Errors

| Exception Type    | Condition                                                                                       |
|:-----------------:|:------------------------------------------------------------------------------------------------|
| `std::bad_alloc`  | Thrown if memory allocation for the private implementation (`ExtractorDocumentNodePrivate`) fails. |
| —                 | No other exceptions are explicitly thrown.                                                      |

---

## Examples

### Example 1: Stack‐Allocated Node

```cpp
#include "ExtractorDocumentNode.hpp"

int main() {
    // Construct a document node on the stack
    ExtractorDocumentNode node;

    // (Hypothetical API calls to populate the node)
    node.setTitle("Introduction");
    node.appendText("This section introduces the core concepts.");

    // The node is automatically destroyed at the end of the scope
    return 0;
}
```

### Example 2: Heap‐Allocated Node via Smart Pointer

```cpp
#include <memory>
#include "ExtractorDocumentNode.hpp"
#include "DocumentExtractor.hpp"

int main() {
    // Create a shared_ptr to manage the node's lifetime
    auto nodePtr = std::make_shared<ExtractorDocumentNode>();

    // Pass the node to a document extractor component
    DocumentExtractor extractor;
    extractor.addNode(nodePtr);

    // extractor will hold and use nodePtr internally
    extractor.process();

    // nodePtr will be destroyed when the last shared_ptr reference goes out of scope
    return 0;
}
```

---

## Notes

- **PIMPL Idiom**  
  Internally, `ExtractorDocumentNode` holds a `std::shared_ptr<ExtractorDocumentNodePrivate>` member (commonly named `d`) to hide implementation details from the public header. This reduces compile‐time dependencies and makes it easier to evolve the private data structure without breaking client code.

- **Thread Safety**  
  By default, multiple threads may safely read from distinct `ExtractorDocumentNode` instances. If you share a single instance across threads, synchronization (e.g., mutexes) may be required when modifying node contents.

- **Custom Initialization**  
  If you need to set up additional node metadata at construction time, consider subclassing or providing a factory function that populates the node immediately after creation:

  ```cpp
  std::shared_ptr<ExtractorDocumentNode> createLabeledNode(const std::string& label) {
      auto node = std::make_shared<ExtractorDocumentNode>();
      node->setAttribute("label", label);
      return node;
  }
  ```

- **Exception Safety**  
  The constructor offers the _basic guarantee_: if the allocation of the private implementation fails (`std::bad_alloc`), no resources will be leaked; the exception will propagate to the caller.

---

*End of documentation for `ExtractorDocumentNode()` constructor.*

# ExtractorDocumentNode

# `ExtractorDocumentNode` Constructor

Constructs a new instance of `ExtractorDocumentNode`, initializing its internal private data pointer. If a valid `ExtractorDocumentNodePrivate` pointer is supplied, it will be shared; otherwise, a fresh private data object is created.

---

## Syntax

```cpp
ExtractorDocumentNode::ExtractorDocumentNode(
    const std::shared_ptr<ExtractorDocumentNodePrivate> &dd
);
```

---

## Overview

The `ExtractorDocumentNode` constructor follows the [Pimpl (Pointer to Implementation) idiom](https://en.cppreference.com/w/cpp/language/pimpl) to separate interface from implementation details. Internally it maintains a `std::shared_ptr<ExtractorDocumentNodePrivate>` (`d`) that either:

- **Uses** the provided `dd` pointer if it is non-null, allowing sharing of implementation state.
- **Allocates** a new `ExtractorDocumentNodePrivate` object via `std::make_shared<>` when `dd` is null.

This design offers both flexibility (custom/private-data reuse) and safety (automatic lifetime management).

---

## Parameters

| Name | Type                                                         | Description                                                                                                                                      |
|:----:|:-------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `dd` | `const std::shared_ptr<ExtractorDocumentNodePrivate> &`       | (Optional) A shared pointer to an existing private-data object. If non-null, the new `ExtractorDocumentNode` will share this instance. If null, a new private-data object is created internally. |

---

## Return Value

Constructors do not return values. Upon completion, the newly constructed `ExtractorDocumentNode` object is fully initialized and ready for use.

---

## Exceptions

| Exception Type        | Condition                                                                                           |
|:----------------------|:----------------------------------------------------------------------------------------------------|
| `std::bad_alloc`      | Thrown if memory allocation for a new `ExtractorDocumentNodePrivate` fails in `std::make_shared`.   |

> **Note:** Copying a `std::shared_ptr` may also throw if the underlying atomic reference‐counting operations fail (rare in most standard library implementations).

---

## Examples

### 1. Default Construction

Creates an `ExtractorDocumentNode` with its own fresh private-data instance.

```cpp
#include <memory>
#include "ExtractorDocumentNode.h"
#include "ExtractorDocumentNodePrivate.h"

int main() {
    // No existing private data supplied → new private data is created internally.
    ExtractorDocumentNode node;
    // Use `node` for document extraction, traversal, etc.
    return 0;
}
```

### 2. Sharing an Existing Private-Data Object

Two document nodes share the same private implementation (e.g., for cloning or versioned views).

```cpp
#include <memory>
#include "ExtractorDocumentNode.h"
#include "ExtractorDocumentNodePrivate.h"

int main() {
    // Create a shared private-data object explicitly
    auto privateData = std::make_shared<ExtractorDocumentNodePrivate>();
    // Customize privateData before constructing nodes (e.g., set default flags)
    privateData->setExtractionMode(ExtractionMode::Full);

    // Construct two nodes that refer to the same private data
    ExtractorDocumentNode nodeA(privateData);
    ExtractorDocumentNode nodeB(privateData);

    // nodeA and nodeB now share implementation state
    // Changes in nodeA.d reflect in nodeB.d as well
    return 0;
}
```

---

## Notes & Implementation Details

- **Pimpl Idiom**: This constructor implements the Pimpl pattern, decoupling the public API (`ExtractorDocumentNode`) from implementation details (`ExtractorDocumentNodePrivate`).
- **Shared Ownership**: Using `std::shared_ptr` ensures that multiple `ExtractorDocumentNode` instances can safely share or transfer ownership of the same private data.
- **Lazy Initialization**: Passing a null or default-constructed `std::shared_ptr` triggers lazy allocation of private data, minimizing boilerplate for simple use cases.
- **Exception Safety**:  
  - Strong guarantee for the caller: Either the object is fully constructed with valid private data, or an exception (e.g., `std::bad_alloc`) is thrown, and no partial object remains.
  - Clients should be prepared to handle `std::bad_alloc` in low-memory conditions.
- **Thread Safety**:  
  - The standard guarantees that copying and destroying distinct `std::shared_ptr` instances are thread-safe when managing the same control block.
  - Concurrent modification of the underlying `ExtractorDocumentNodePrivate` instance still requires external synchronization.

---

*End of documentation for the `ExtractorDocumentNode` constructor.*

# ExtractorDocumentNode

```markdown
# `ExtractorDocumentNode` Copy Constructor

## Overview
The `ExtractorDocumentNode(const ExtractorDocumentNode &other)` is the default copy constructor for the `ExtractorDocumentNode` class. It creates a new instance by performing a member-wise copy of an existing `ExtractorDocumentNode` object, ensuring that all non-static data members and base class subobjects are copied using their own copy semantics.

---

## Syntax
```cpp
ExtractorDocumentNode(const ExtractorDocumentNode &other) = default;
```

---

## Parameters

| Name   | Type                            | Description                                                 |
|--------|---------------------------------|-------------------------------------------------------------|
| `other`| `const ExtractorDocumentNode&`  | Reference to an existing `ExtractorDocumentNode` to copy.   |

---

## Returns
This constructor does not return a value. It initializes a new `ExtractorDocumentNode` instance as a copy of `other`.

---

## Exceptions / Errors
This defaulted copy constructor itself does **not** throw. However, copy operations of any member objects or base classes _may_ throw if their own copy constructors throw exceptions.

---

## Examples

### Example 1: Direct copy construction
```cpp
ExtractorDocumentNode originalNode;
// ... configure originalNode ...
ExtractorDocumentNode copiedNode(originalNode);
// 'copiedNode' now holds the same data as 'originalNode'
```

### Example 2: Copy via return value
```cpp
ExtractorDocumentNode createCopy(const ExtractorDocumentNode &input) {
    // Returns a copy of 'input'
    return input;
}

int main() {
    ExtractorDocumentNode source;
    // ... populate source ...
    ExtractorDocumentNode result = createCopy(source);
    // 'result' is a copy of 'source'
}
```

---

## Notes
- The `= default` specifier instructs the compiler to generate the standard member-wise copy constructor.
- All non-static data members and base class subobjects are copied using their respective copy constructors.
- If any member or base class has a deleted or inaccessible copy constructor, this defaulted constructor will be implicitly deleted.
- For pointer members, this performs a **shallow copy**. If deep-copy semantics are required, a custom copy constructor must be implemented.
- Using the default copy constructor reduces boilerplate and ensures consistent copy behavior across class revisions.
```

# ExtractorDocumentNode

# `ExtractorDocumentNode` Move Constructor

```cpp
ExtractorDocumentNode::ExtractorDocumentNode(ExtractorDocumentNode&& other) = default;
```

---

## Overview

The move constructor for the `ExtractorDocumentNode` class efficiently transfers (moves) the contents of an existing `ExtractorDocumentNode` instance into a new instance. By defaulting the move constructor, the compiler will generate a member-wise move for all sub‑objects and resources, leaving the source (`other`) in a valid but unspecified (moved‑from) state. This operation typically has better performance characteristics than a copy construction, especially when the internal data structures hold heavy resources (e.g., dynamic memory, file handles, or large containers).

---

## Signature

```cpp
ExtractorDocumentNode(ExtractorDocumentNode&& other) noexcept = default;
```

---

## Parameters

| Name   | Type                              | Description                                                                 |
|:-------|:----------------------------------|:----------------------------------------------------------------------------|
| `other`| `ExtractorDocumentNode&&`         | An rvalue reference to an existing `ExtractorDocumentNode` instance whose resources will be moved into the newly constructed object. |

---

## Return Value

This constructor does not return a value. It initializes a new instance of `ExtractorDocumentNode` by taking ownership of the internal state from `other`.

---

## Exceptions

- **No-throw guarantee**:  
  The defaulted move constructor is implicitly `noexcept` if and only if all non‑static data members’ move constructors are `noexcept`. In typical usage, moving containers and smart pointers does not throw, so this constructor will not throw exceptions.
- **Potential exceptions**:  
  If any data member’s move constructor may throw, then moving that particular resource could propagate an exception (though this is uncommon with standard library containers and smart pointers).

---

## Examples

### Example 1: Moving into a Vector

```cpp
#include <vector>
#include "ExtractorDocumentNode.hpp"

int main() {
    // Create a node and populate it somehow
    ExtractorDocumentNode original;
    original.setField("title", "C++ Best Practices");

    // Move the node into a vector
    std::vector<ExtractorDocumentNode> nodeList;
    nodeList.reserve(1);
    nodeList.push_back(std::move(original));  // original is now in a valid but unspecified state

    // Use the moved-into object
    if (!nodeList.empty()) {
        auto& movedNode = nodeList.front();
        std::cout << movedNode.getField("title") << std::endl;  // prints: C++ Best Practices
    }
    return 0;
}
```

### Example 2: Returning from a Factory Function

```cpp
#include "ExtractorDocumentNode.hpp"

// A factory function that builds a node and returns it
ExtractorDocumentNode makeDocumentNode() {
    ExtractorDocumentNode node;
    node.setField("id", "node-1234");
    node.setField("content", "Some extracted text...");
    return node;  // Move constructor (or RVO) will be used here
}

int main() {
    // The returned temporary is moved into localNode
    ExtractorDocumentNode localNode = makeDocumentNode();
    std::cout << localNode.getField("id") << ": " << localNode.getField("content") << std::endl;
    return 0;
}
```

---

## Notes

- **Compiler-generated**: By writing `= default`, you request the compiler to generate the move constructor automatically, ensuring optimal, member-wise moves.
- **No manual resource handling**: You do not need to write custom move logic unless you have raw pointers or non‑standard resources that require special handling.
- **Moved-from state**: After moving, the source object (`other`) remains in a valid but unspecified state. It must still be destructible or assigned a new value, but should not be relied upon for meaningful data without reinitialization.
- **No extra overhead**: Defaulting the move constructor typically results in zero-overhead abstraction, matching hand-written move semantics.
- **C++ Standard**: Requires C++11 or later for move semantics support.  

---

*Document last updated: [YYYY‑MM‑DD]*

# isNull

# `ExtractorDocumentNode::isNull`

---

## Overview

Determines whether this `ExtractorDocumentNode` instance is in an uninitialized or invalid state. A document node is considered **null** if **any** of its essential internal components—content, processor, or MIME type—has not been properly set. Use this method to guard against operating on incomplete nodes before attempting extraction or other processing.

---

## Declaration

```cpp
bool ExtractorDocumentNode::isNull() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| ―    | ―    | ―           |

---

## Returns

| Type | Description |
| ---- | ----------- |
| `bool` | Returns `true` if the node is considered null (i.e. its content is unset, its processor pointer is null, **or** its MIME type string is empty). Returns `false` otherwise. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw exceptions. It performs only simple null/empty checks on internal members and returns a boolean result.

---

## Examples

### Example 1: Guarding against a default‑constructed node

```cpp
#include <QDebug>
#include "extractordocumentnode.h"

int main()
{
    ExtractorDocumentNode node;                 // Default-constructed, no content/processor/mimeType set
    if (node.isNull()) {
        qWarning() << "ExtractorDocumentNode is null; cannot proceed with extraction.";
        return -1;
    }

    // ... safe to use node after this point
    return 0;
}
```

### Example 2: Verifying a fully populated node

```cpp
#include <QByteArray>
#include <QString>
#include "extractordocumentnode.h"
#include "extractordocumentprocessor.h"

int main()
{
    QByteArray rawData = /* load or generate your data */;
    ExtractorDocumentProcessor* processor = new MyCustomProcessor();

    ExtractorDocumentNode node;
    node.setContent(rawData);                   // Set raw document content
    node.setProcessor(processor);               // Assign a processor instance
    node.setMimeType(QStringLiteral("text/plain")); 

    if (!node.isNull()) {
        // Now safe to invoke extraction routines
        ExtractorDocumentResult result = node.process();
        // ... work with result ...
    } else {
        qCritical() << "Failed to initialize ExtractorDocumentNode properly.";
    }

    delete processor;
    return 0;
}
```

---

## Notes

- **Implementation detail**: Internally, `isNull()` performs the following check:
  ```cpp
  return d->content.isNull() || !d->processor || d->mimeType.isEmpty();
  ```
  where `d` is the private PIMPL pointer.
- **`content`** is typically a `QSharedDataPointer` (or similar) that holds the raw document payload. Its `isNull()` method returns `true` if no content has been assigned.
- **`processor`** is a raw pointer to an `ExtractorDocumentProcessor` responsible for analyzing or extracting data from the content.
- **`mimeType`** is a `QString` holding the document’s MIME type (e.g. `"text/plain"`, `"application/pdf"`). An empty string indicates no type has been configured.
- Calling `isNull()` is an **O(1)** operation and may be used safely in performance‑sensitive code paths to validate node readiness.
- Always ensure that **all three** components (content, processor, and MIME type) are set before proceeding with extraction or further processing. Otherwise, `isNull()` will return `true`.

# parent

### `ExtractorDocumentNode::parent() const`

#### Overview
Retrieves the parent node of the current document node within the extraction hierarchy. Each `ExtractorDocumentNode` internally tracks its parent through a `std::weak_ptr`, and calling `parent()` locks that weak reference to produce a new `ExtractorDocumentNode` instance that shares ownership of the parent node’s private implementation. This method allows traversal up the document tree, enabling operations such as context-aware processing or validation.

#### Parameters
This method takes no parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| — | — | — |

#### Returns
| Return Type | Description |
|-------------|-------------|
| `ExtractorDocumentNode` | A new `ExtractorDocumentNode` instance wrapping the parent node. If the current node has no parent (e.g., it is the root), an empty `ExtractorDocumentNode` is returned, which can be checked via the usual validity helpers (e.g., `bool(node)` if such an operator is provided). |

#### Exceptions / Errors
This function does not explicitly throw exceptions. However, since it relies on `std::shared_ptr` locking, no exceptions are generated during normal parent retrieval. If the parent has already been destroyed elsewhere, the returned node will be empty, and callers should guard against null/invalid nodes.

#### Examples

##### Example 1: Navigating to the Parent Node
```cpp
#include "ExtractorDocumentNode.hpp"

void printParentTitle(const ExtractorDocumentNode& child) {
    ExtractorDocumentNode parentNode = child.parent();
    if (parentNode.isValid()) {
        std::cout << "Parent title: " << parentNode.title() << "\n";
    } else {
        std::cout << "This node has no parent.\n";
    }
}
```

##### Example 2: Replacing a Child with its Parent During Traversal
```cpp
#include "ExtractorDocumentNode.hpp"
#include <stack>

void traverseToRoot(const ExtractorDocumentNode& start) {
    ExtractorDocumentNode current = start;
    std::stack<ExtractorDocumentNode> path;

    while (current.isValid()) {
        path.push(current);
        current = current.parent();
    }

    // Process nodes from root downwards
    while (!path.empty()) {
        processNode(path.top());
        path.pop();
    }
}
```

#### Notes
- The method relies on the `std::weak_ptr` stored in the private implementation (`d->parent`) to avoid strong reference cycles, ensuring parent references do not keep a node alive unnecessarily.
- Because `parent()` returns a new `ExtractorDocumentNode`, the returned object shares the same private data but increments the underlying `std::shared_ptr` reference count, preventing the parent from being destroyed while in use.
- Callers should always verify the returned node is valid before dereferencing, as root nodes or detached subtrees will produce empty nodes.
- This method is safe to call on const instances, making it suitable for read-only traversal of the document tree.

# setParent

# `ExtractorDocumentNode::setParent`

```cpp
void ExtractorDocumentNode::setParent(const ExtractorDocumentNode &parent)
{
    d->parent = parent.d;
}
```

---

## Overview

The `setParent` method assigns a new parent to the current `ExtractorDocumentNode`, establishing a parent–child relationship in the document tree. Internally, it simply copies the pointer to the parent node’s private implementation (`d->parent`), without performing any deep copying or ownership transfer.

---

## Function Signature

```cpp
void setParent(const ExtractorDocumentNode &parent);
```

---

## Parameters

| Name     | Type                            | Description                                              |
|----------|---------------------------------|----------------------------------------------------------|
| `parent` | `const ExtractorDocumentNode &` | The node to be set as the new parent of **this** node.   |

---

## Return Value

This function returns no value (`void`).

---

## Exceptions / Error Handling

- **Throws:** This method does **not** throw any exceptions.
- **Undefined Behavior:**  
  - If `parent` is a default‑constructed or otherwise uninitialized node, its internal pointer (`parent.d`) may be `nullptr`. Calling `setParent` in that state will effectively “unparent” the node.
  - If the `parent` object is destroyed while a child still holds a pointer to it, dereferencing that pointer later will lead to a dangling pointer and undefined behavior.

---

## Examples

### Example 1: Simple parent–child link

```cpp
#include "extractor_document_node.h"

int main()
{
    ExtractorDocumentNode rootNode;
    ExtractorDocumentNode childNode;

    // Link childNode under rootNode
    childNode.setParent(rootNode);

    // Now childNode.d->parent == rootNode.d
    return 0;
}
```

### Example 2: Re-parenting a node

```cpp
#include "extractor_document_node.h"

void reparentNode(ExtractorDocumentNode &node,
                  ExtractorDocumentNode &oldParent,
                  ExtractorDocumentNode &newParent)
{
    // Initially place node under oldParent
    node.setParent(oldParent);

    // … do some work …

    // Move node from oldParent to newParent
    node.setParent(newParent);
}
```

### Example 3: Building a multi-level hierarchy

```cpp
#include "extractor_document_node.h"

int main()
{
    ExtractorDocumentNode root;
    ExtractorDocumentNode section;
    ExtractorDocumentNode paragraph;

    // root → section → paragraph
    section.setParent(root);
    paragraph.setParent(section);

    // Traverse or extract data from the hierarchy...
    return 0;
}
```

---

## Notes

- **Pimpl Idiom:**  
  This class uses the private‐implementation pattern (`d` is a `QScopedPointer<ExtractorDocumentNodePrivate>`). `setParent()` only updates the raw pointer (`d->parent`)—no additional logic is performed.
  
- **Ownership & Lifetime:**  
  No ownership is transferred by this call. The caller must ensure that the parent object outlives any children referring to it.
  
- **Shallow Assignment:**  
  Only a shallow pointer to the parent is stored. Child subtrees remain intact and are not duplicated or moved.
  
- **Thread Safety:**  
  This method is **not** thread‑safe. Concurrent modifications to the same node or tree structure must be externally synchronized.
  
- **Circular References:**  
  Avoid creating cycles (e.g., setting a node’s parent to one of its own descendants), as this can lead to infinite loops during tree traversals.

# mimeType

# `ExtractorDocumentNode::mimeType`

Retrieves the MIME type string associated with this document node.

---

## Overview

The `mimeType()` member function provides read-only access to the MIME type that has been assigned to an `ExtractorDocumentNode` instance. The MIME type is stored internally and returned as a `QString`. If no MIME type was ever set, an empty `QString` is returned.

---

## Syntax

```cpp
QString ExtractorDocumentNode::mimeType() const;
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Return Value

| Type     | Description                                                                 |
|----------|-----------------------------------------------------------------------------|
| `QString` | The MIME type string (e.g. `"text/plain"`, `"image/png"`, `"application/pdf"`). If no MIME type is set, returns an empty `QString`. |

---

## Exceptions / Error Handling

This function is `noexcept` (it does not throw exceptions). It simply returns the stored `QString` value.

---

## Examples

Below are two practical examples demonstrating how to use `mimeType()` in different contexts.

### Example 1: Basic Usage

```cpp
#include <QDebug>
#include "ExtractorDocumentNode.h"

int main()
{
    ExtractorDocumentNode node;
    node.setMimeType("application/pdf");      // Assume setMimeType is available
    QString mt = node.mimeType();
    qDebug() << "Detected MIME type:" << mt;  // Output: Detected MIME type: "application/pdf"
    return 0;
}
```

### Example 2: Checking for Empty MIME Type

```cpp
#include <QDebug>
#include "ExtractorDocumentNode.h"

void processNode(const ExtractorDocumentNode& node)
{
    QString mt = node.mimeType();
    if (mt.isEmpty()) {
        qWarning() << "No MIME type specified for this document node.";
    } else {
        qDebug() << "Processing as MIME type:" << mt;
        // Further processing based on mt...
    }
}

int main()
{
    ExtractorDocumentNode nodeWithoutType;
    processNode(nodeWithoutType);
    return 0;
}
```

---

## Notes

- **Implementation Detail**  
  This method simply returns the private member `d->mimeType`. The data pointer `d` is part of the class’s private implementation (pimpl) idiom.

- **Performance**  
  - The operation is constant time, O(1).  
  - Returning a `QString` by value is efficient thanks to Qt’s **implicit data sharing** (copy-on-write).

- **Thread Safety**  
  - `mimeType()` is a `const` function and can be called concurrently from multiple threads **only if** no other thread is modifying the same `ExtractorDocumentNode` instance at the same time.

- **Default State**  
  - If the MIME type has not been explicitly set, `d->mimeType` defaults to an empty `QString`.

---

*End of `ExtractorDocumentNode::mimeType` reference.*


# setMimeType

```markdown
# `ExtractorDocumentNode::setMimeType`

---

## Overview
The `setMimeType` member function assigns a new MIME type string to an existing `ExtractorDocumentNode` instance. This setter updates the internal representation of the node’s MIME type, which can later be used by other parts of the system (for example, when exporting or processing document nodes based on their content type).

---

## Declaration
```cpp
void ExtractorDocumentNode::setMimeType(const QString &mimeType);
```

---

## Parameters

| Name      | Type            | Description                                      |
|:---------:|:---------------:|:-------------------------------------------------|
| `mimeType`| `const QString&`| The new MIME type to associate with this node.   |

- **`mimeType`**  
  A reference to a `QString` containing a valid MIME type (e.g., `"text/plain"`, `"image/jpeg"`, `"application/pdf"`). This value will be copied into the node’s internal storage.

---

## Return Value
```cpp
void
```
This function does not return any value.

---

## Exceptions / Errors
This function does not throw exceptions. However, users should ensure:

- The provided `QString` is a valid, well‑formed MIME type string.
- The `ExtractorDocumentNode` object is in a valid state before calling (e.g., not destroyed).

---

## Examples

### Example 1: Setting a plain-text MIME type
```cpp
#include <QString>
#include "extractordocumentnode.h"

int main()
{
    ExtractorDocumentNode node;
    node.setMimeType("text/plain");

    // Later on, you might query it to route processing logic:
    qDebug() << "Node MIME type is:" << node.mimeType();
    return 0;
}
```

### Example 2: Assigning an image MIME type
```cpp
#include <QString>
#include "extractordocumentnode.h"

void processNode(ExtractorDocumentNode &node) {
    // Suppose we detect it’s a PNG image
    node.setMimeType("image/png");

    // Perform specialized image handling...
}

int main()
{
    ExtractorDocumentNode imageNode;
    processNode(imageNode);

    // Verify the update
    assert(imageNode.mimeType() == "image/png");
    return 0;
}
```

---

## Notes
- **Internal Storage**  
  The function directly copies the provided `QString` into a private data member (`d->mimeType`). This preserves the value without retaining a reference to the caller’s buffer.
  
- **Thread Safety**  
  `ExtractorDocumentNode` is **not** inherently thread‑safe. If multiple threads share the same node instance, synchronization (e.g., a mutex) must be handled externally.

- **Valid MIME Types**  
  There is no built‑in validation of the MIME type string. It is the caller’s responsibility to ensure the string conforms to standard MIME type syntax (type/subtype).

- **Performance**  
  Copying a `QString` is generally cheap (copy-on-write). However, extremely large strings or very frequent calls may have a minor performance impact.

---

*End of documentation for `ExtractorDocumentNode::setMimeType`.*
```

# content

```markdown
# `ExtractorDocumentNode::content()`

Retrieves the internal content of an `ExtractorDocumentNode` as a `QVariant`. This accessor provides a convenient, type‑agnostic way to fetch whatever data the node is holding (e.g. a string, number, date, custom type, etc.) without exposing the private data member directly.

---

## Table of Contents

1. [Overview](#overview)  
2. [Declaration](#declaration)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`ExtractorDocumentNode::content()` is a simple, const-qualified getter that returns the node’s content stored internally in a private data pointer (`d->content`). Because it returns a `QVariant`, callers can retrieve a wide variety of value types (strings, integers, custom Qt metatype objects, etc.) in a uniform way.  

---

## Declaration

```cpp
#include <QVariant>

// In ExtractorDocumentNode.h (simplified)
class ExtractorDocumentNode
{
public:
    // ...
    QVariant content() const;
    // ...
};
```

```cpp
// In ExtractorDocumentNode.cpp
QVariant ExtractorDocumentNode::content() const
{
    return d->content;
}
```

---

## Parameters

This method takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This function does not accept any arguments. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `QVariant`  | A copy of the node’s stored content. If no valid content has been set, this may be an invalid `QVariant`. |

---

## Exceptions / Errors

This method does **not** throw C++ exceptions. However:

- If the underlying `d->content` has never been initialized or has been explicitly cleared, the returned `QVariant` will be invalid (`!variant.isValid()`).
- Callers should verify the validity (`variant.isValid()`) and type (`variant.canConvert<T>()` or `variant.type()`) before converting.

---

## Examples

### Example 1: Retrieving a Textual Content

```cpp
#include <QDebug>
#include "ExtractorDocumentNode.h"

void printNodeText(const ExtractorDocumentNode &node)
{
    QVariant v = node.content();
    if (v.isValid() && v.canConvert<QString>()) {
        QString text = v.toString();
        qDebug() << "Node text content:" << text;
    } else {
        qDebug() << "No valid text content available.";
    }
}
```

### Example 2: Working with Numeric Data

```cpp
#include <QDebug>
#include "ExtractorDocumentNode.h"

int main()
{
    ExtractorDocumentNode node;
    // Suppose somewhere else in code: node.setContent(QVariant::fromValue(42));

    QVariant v = node.content();
    if (v.isValid() && v.canConvert<int>()) {
        int number = v.toInt();
        qDebug() << "Node numeric content:" << number;
        // Perform arithmetic or logic on 'number'...
    } else {
        qDebug() << "Node content is not an integer.";
    }

    return 0;
}
```

### Example 3: Custom Qt Metatype

```cpp
// Suppose MyCustomType is registered with QMetaType
#include "MyCustomType.h"
#include <QDebug>
#include "ExtractorDocumentNode.h"

void handleCustom(const ExtractorDocumentNode &node)
{
    QVariant v = node.content();
    if (v.canConvert<MyCustomType>()) {
        MyCustomType obj = v.value<MyCustomType>();
        // Use obj...
        qDebug() << "Custom type field:" << obj.someField();
    } else {
        qDebug() << "Node does not hold MyCustomType.";
    }
}
```

---

## Notes

- **D‑Pointer Pattern**  
  Internally, `ExtractorDocumentNode` uses the Qt “d-pointer” (Pimpl) idiom (`d->content`) to hide implementation details. The getter simply returns a copy of that private member.

- **Return-by-Value**  
  Returning a `QVariant` by value is safe and ensures the caller cannot inadvertently modify the internal state of the object. However, heavy or deeply nested types may incur a copy‑cost (Qt containers use copy‑on‑write, so most simple types are cheap to copy).

- **Thread Safety**  
  This method is thread‑safe only inasmuch as reading a const member is thread‑safe. If multiple threads mutate the same node or its `d` data, external synchronization is required.

- **Type Checking**  
  Always check `QVariant::isValid()` and `QVariant::canConvert<T>()` (or inspect `QVariant::type()`) before converting to avoid runtime warnings or invalid data.

---

*Last updated: 2023-10-01*  
```

# setContent

```markdown
# `ExtractorDocumentNode::setContent`

## Overview
The `setContent` method is a simple setter that assigns a new value to the content held by an `ExtractorDocumentNode`. Internally, it stores the provided data in the private implementation (`d->content`) using Qt’s `QVariant`, allowing the node to carry arbitrary types of payload (text, numbers, lists, custom types, etc.).

---

## Syntax
```cpp
void ExtractorDocumentNode::setContent(const QVariant &content);
```

---

## Parameters

| Name      | Type              | Description                                                                 |
|-----------|-------------------|-----------------------------------------------------------------------------|
| `content` | `const QVariant&` | The new value to store in this document node. Can represent any type that `QVariant` supports (e.g., `QString`, numeric types, `QDateTime`, lists, custom QMetaType, etc.). |

---

## Returns
- **Type:** `void`  
- This method does not return a value.

---

## Exceptions / Errors
- **No direct exceptions** are thrown by this method under normal usage.
- **Possible `std::bad_alloc`:** If the system runs out of memory during the internal copy of the `QVariant`, a `std::bad_alloc` may be thrown (depending on your platform’s allocation failure policy).

---

## Examples

### Example 1: Storing simple text
```cpp
#include <QVariant>
#include "extractordocumentnode.h"

int main()
{
    ExtractorDocumentNode node;
    node.setContent(QStringLiteral("Chapter 1: Introduction"));
    // Later on, you could retrieve it via node.content() (if such accessor exists).
    return 0;
}
```

### Example 2: Storing numerical data and a timestamp
```cpp
#include <QVariant>
#include <QDateTime>
#include "extractordocumentnode.h"

int main()
{
    ExtractorDocumentNode node;

    // Store a floating‑point value
    node.setContent(3.14159);

    // Store a QDateTime
    QDateTime now = QDateTime::currentDateTime();
    node.setContent(now);

    return 0;
}
```

### Example 3: Storing a heterogeneous list
```cpp
#include <QVariant>
#include "extractordocumentnode.h"

int main()
{
    ExtractorDocumentNode node;
    
    QVariantList list;
    list << 1 << "two" << 3.0 << QVariantMap{{"key", "value"}};
    node.setContent(list);

    return 0;
}
```

---

## Notes
- **Deep copy semantics:** Assigning a `QVariant` performs an implicit deep copy of the underlying data (unless it’s an implicit‑shared data type under the hood). After calling `setContent()`, modifying the original `QVariant` will not affect the stored copy.
- **d‑pointer pattern:** This method uses the Qt‑style private implementation (`d->content`) to hide internal data. Ensure you include and link against the correct library that defines `ExtractorDocumentNodePrivate`.
- **Thread safety:** Concurrent calls to `setContent()` on the same instance from multiple threads are **not** guaranteed to be safe. Synchronize externally if needed.
- **Immutability guarantee:** Because the parameter is a `const QVariant&`, you cannot modify the passed-in `QVariant` through this method—only the copy stored inside the node is updated.

---
```

# processor

# `ExtractorDocumentNode::processor`

Retrieves the underlying document‐processing engine associated with this node. The returned processor drives how the document is extracted, transformed, or analyzed by higher‑level APIs.

---

## Overview

The `processor()` member function provides read‑only access to the internal `ExtractorDocumentProcessor` instance that this `ExtractorDocumentNode` wraps. Callers can use this pointer to inspect processor settings, invoke processing routines, or extend the extraction workflow.

This method is declared `const`, ensuring that invoking it does not modify the state of the `ExtractorDocumentNode`.

---

## Signature

```cpp
const ExtractorDocumentProcessor* ExtractorDocumentNode::processor() const;
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| – | – | – |

---

## Returns

| Type                                   | Description |
|:--------------------------------------:|:-----------:|
| `const ExtractorDocumentProcessor*`    | A pointer to the internal processor. Returns `nullptr` if no processor has been set on this node. The returned pointer is owned by the `ExtractorDocumentNode` and must **not** be deleted by the caller. |

---

## Exceptions / Errors

This function does **not** throw any C++ exceptions. However, callers should handle the case where no processor exists (i.e., a `nullptr` return value):

```cpp
if (node.processor() == nullptr) {
    // Handle missing processor
}
```

---

## Usage Examples

### Example 1 – Basic Retrieval and Inspection

```cpp
#include "ExtractorDocumentNode.h"
#include "ExtractorDocumentProcessor.h"

void printProcessorInfo(const ExtractorDocumentNode& node) {
    const ExtractorDocumentProcessor* proc = node.processor();
    if (!proc) {
        std::cout << "No processor assigned to this node.\n";
        return;
    }
  
    std::cout << "Processor Name: " << proc->name() << "\n"
              << "Version: "        << proc->version() << "\n";
}
```

### Example 2 – Invoking a Processing Step

```cpp
#include "ExtractorDocumentNode.h"
#include "ExtractorDocumentProcessor.h"

// Suppose ExtractorDocumentProcessor has a method `processDocument(...)`:
void runExtraction(ExtractorDocumentNode& node, const std::string& filePath) {
    const ExtractorDocumentProcessor* proc = node.processor();
    if (!proc) {
        throw std::runtime_error("Cannot extract: no processor set.");
    }

    // Execute the extraction on a given file
    ExtractorResult result = proc->processDocument(filePath);
    if (result.success()) {
        std::cout << "Extraction succeeded: "
                  << result.summary() << std::endl;
    } else {
        std::cout << "Extraction failed: "
                  << result.errorMessage() << std::endl;
    }
}
```

---

## Notes

- **PIMPL Idiom**: Internally, `ExtractorDocumentNode` uses a private implementation pointer (`d`) to hide its data members. The `processor()` method simply returns `d->processor`.
- **Ownership / Lifetime**: The `ExtractorDocumentNode` retains ownership of the processor pointer. Do **not** attempt to delete or reset the returned pointer.
- **Thread Safety**: Since `processor()` is a `const` accessor, calling it from multiple threads on the same `ExtractorDocumentNode` instance is safe—so long as no other thread modifies the node’s internal state concurrently.
- **Null Checks**: Always verify that the returned pointer is non-null before dereferencing or invoking methods on it.
- **Immutability**: The returned pointer is to a `const ExtractorDocumentProcessor`, emphasizing that you cannot alter processor settings through this interface; use the node’s non-const API (if available) to modify or replace the processor.

---

*End of documentation for `ExtractorDocumentNode::processor()`.*

# setProcessor

```markdown
# `ExtractorDocumentNode::setProcessor`

```cpp
void ExtractorDocumentNode::setProcessor(const ExtractorDocumentProcessor *processor);
```

---

## Overview

Associates an `ExtractorDocumentProcessor` with this `ExtractorDocumentNode`.  
This method is intended to be called once—typically during initialization—so that the node knows which processor will drive its document‐extraction logic. In debug builds, a subsequent attempt to set the processor again will trigger an assertion failure.

---

## Parameters

| Name         | Type                                     | Description                                                       |
| :----------- | :--------------------------------------- | :---------------------------------------------------------------- |
| `processor`  | `const ExtractorDocumentProcessor *`     | Pointer to the document processor that will handle extraction.    |

---

## Return Value

This function returns **void**.

---

## Exceptions / Errors

- **Assertion failure**:  
  - In debug builds (`assert` enabled), calling `setProcessor()` when a processor is already set (`d->processor != nullptr`) triggers an assertion failure.
  - In release builds (`NDEBUG` defined), assertions are disabled and the previous processor pointer will be silently overwritten (no exception thrown).

---

## Examples

### Example 1: Basic Initialization

```cpp
#include "ExtractorDocumentNode.h"
#include "ExtractorDocumentProcessor.h"

class MyProcessor : public ExtractorDocumentProcessor {
    // Custom extraction implementation...
};

int main()
{
    ExtractorDocumentNode node;
    MyProcessor processor;

    // Set the processor once, during initialization
    node.setProcessor(&processor);

    // node.setProcessor(&processor); // <-- Would assert in debug builds

    // ... proceed with extraction workflow ...
    return 0;
}
```

---

### Example 2: Factory Method Pattern

```cpp
#include "ExtractorDocumentNode.h"
#include "ExtractorDocumentProcessor.h"
#include <memory>

// Factory that bundles node+processor setup
std::unique_ptr<ExtractorDocumentNode> createConfiguredNode()
{
    auto node = std::make_unique<ExtractorDocumentNode>();
    auto processor = std::make_unique<ExtractorDocumentProcessor>();

    // Ownership of 'processor' remains with unique_ptr,
    // but we hand off the raw pointer to the node.
    node->setProcessor(processor.get());

    // Further configuration...
    return node;
}

int main()
{
    auto nodePtr = createConfiguredNode();
    // nodePtr now has a valid processor attached
    return 0;
}
```

---

## Notes

- **Single assignment**:  
  The internal pointer `d->processor` must be null before assignment. This is enforced by `assert(!d->processor);`.
- **Ownership**:  
  `setProcessor()` does **not** take ownership of the `processor` pointer. The caller must ensure the processor remains alive for the lifetime of the node.
- **PIMPL usage**:  
  Internally, the class uses the PIMPL idiom (`d->processor`) for binary compatibility and encapsulation.
- **Thread safety**:  
  This method is **not** thread-safe. Always invoke during single-threaded initialization.
- **Silent override in release**:  
  If assertions are disabled, a second call to `setProcessor()` will quietly overwrite the existing pointer—potentially leading to dangling-pointer bugs.

---

**See Also:**  
- `ExtractorDocumentNode`  
- `ExtractorDocumentProcessor`
```

# appendChild

# `ExtractorDocumentNode::appendChild`

---

## Overview

The `appendChild` method attaches a non-null child node to the current document node, updating the child’s parent pointer and storing the child in the internal list of descendants. This is commonly used when building or modifying a tree-like document structure, where each node may contain zero or more child nodes.

---

## Syntax

```cpp
void ExtractorDocumentNode::appendChild(ExtractorDocumentNode &child);
```

---

## Parameters

| Name   | Type                       | Description                                                                                  |
| ------ | -------------------------- | -------------------------------------------------------------------------------------------- |
| `child` | `ExtractorDocumentNode &` | A reference to the node to append. If this node is “null” (i.e. uninitialized or empty), the call has no effect. |

---

## Return Value

| Type | Description                         |
| ---- | ----------------------------------- |
| `void` | This function does not return a value. |

---

## Exceptions / Error Conditions

- **No explicit exceptions** are thrown by this method itself.
- If `child.isNull()` returns `true`, the method returns immediately and **no** child is added.
- **Underlying container operations** (e.g. `std::vector::push_back`) may throw exceptions such as `std::bad_alloc` if memory allocation fails.
- The method assumes that `child` is a well-formed node; behavior is undefined if the node’s internal invariants are already violated.

---

## Examples

### Example 1: Building a Simple Two-Level Tree

```cpp
#include "ExtractorDocumentNode.h"

int main() {
    // Create a root node
    ExtractorDocumentNode root = ExtractorDocumentNode::createRoot("DocumentRoot");

    // Create a child node
    ExtractorDocumentNode child = ExtractorDocumentNode::createElement("ChildNode");

    // Append child to root
    root.appendChild(child);

    // Verify
    std::cout << "Root now has " 
              << root.childNodes().size() 
              << " child(ren)." << std::endl; 
    // Expected output: Root now has 1 child(ren).
}
```

### Example 2: Appending Multiple Children in a Loop

```cpp
#include "ExtractorDocumentNode.h"

void addParagraphs(ExtractorDocumentNode &parent, const std::vector<std::string> &texts) {
    for (const auto &txt : texts) {
        ExtractorDocumentNode paragraph = ExtractorDocumentNode::createElement("p");
        paragraph.setTextContent(txt);
        parent.appendChild(paragraph);
    }
}

int main() {
    ExtractorDocumentNode article = ExtractorDocumentNode::createElement("article");
    std::vector<std::string> paragraphs = {
        "Introduction to API design.",
        "Deep dive into implementation details.",
        "Summary and next steps."
    };

    addParagraphs(article, paragraphs);

    std::cout << "Article contains " 
              << article.childNodes().size() 
              << " paragraphs." << std::endl;
    // Expected output: Article contains 3 paragraphs.
}
```

---

## Notes

- **Null-check**: The function first checks `child.isNull()`. If `true`, it takes no action.
- **Parent pointer**: Before insertion, `child.setParent(*this)` updates the child’s internal parent reference to the current node.
- **Storage**: The child node is appended (by value) into the private `std::vector<ExtractorDocumentNode> d->childNodes`.
- **Copy semantics**: Because the node is stored by value, the internal data of the appended node may be shared or copied, depending on how `ExtractorDocumentNode` implements its copy constructor (pImpl/deep‑copy, shallow‑copy, etc.).
- **pImpl idiom**: Internally, `ExtractorDocumentNode` likely uses the “d-pointer” (private-implementation) pattern to hide data members. This method manipulates that private state via `d->childNodes`.

---

*Document generated on [YYYY-MM-DD]*

# result

```markdown
# `ExtractorDocumentNode::result`

Retrieves the extraction result stored in the document node. This simple accessor provides read-only access to the internal `ExtractorResult` produced when this node was processed by an extractor pipeline.

---

## Overview

The `result()` method returns a copy of the `ExtractorResult` associated with this `ExtractorDocumentNode`.  
Typically, extraction frameworks build a tree of document nodes, each node encapsulating metadata, content fragments, and the final extraction result. Call `result()` when you need to inspect or post‑process the output (e.g., success/failure status, extracted fields, or error messages).

---

## Prototype

```cpp
ExtractorResult ExtractorDocumentNode::result() const;
```

---

## Parameters

This method does not take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type             | Description                                                                                 |
|:----------------:|:-------------------------------------------------------------------------------------------:|
| `ExtractorResult`| A copy of the result data stored in the node. Contains status flags, extracted fields, etc. |

---

## Exceptions / Errors

This accessor does not throw any exceptions under normal circumstances.

| Exception Type | Condition                              |
|:--------------:|:---------------------------------------|
| —              | —                                     |

---

## Examples

Below are two practical scenarios showing how to use `result()`.

### Example 1: Basic Retrieval

Retrieve the extraction result of a single node and inspect its success status.

```cpp
#include "ExtractorDocumentNode.h"
#include "ExtractorResult.h"
#include <iostream>

int main() {
    // Assume 'docNode' was filled by the extraction pipeline earlier.
    ExtractorDocumentNode docNode = getExtractedDocumentNode();

    // Fetch the result
    ExtractorResult res = docNode.result();

    if (res.isSuccess()) {
        std::cout << "Extraction succeeded!\n";
        std::cout << "Extracted text: " << res.extractedText() << "\n";
    } else {
        std::cerr << "Extraction failed: " << res.errorMessage() << "\n";
    }

    return 0;
}
```

### Example 2: Bulk Processing in a Document Tree

Iterate over multiple nodes in a document tree, aggregating successful results.

```cpp
#include "ExtractorDocument.h"
#include "ExtractorDocumentNode.h"
#include "ExtractorResult.h"
#include <vector>
#include <iostream>

void processAllNodes(const ExtractorDocument& document) {
    std::vector<ExtractorResult> allResults;

    // Walk through each node in the document
    for (const ExtractorDocumentNode& node : document.nodes()) {
        ExtractorResult res = node.result();

        if (res.isSuccess()) {
            allResults.push_back(res);
        } else {
            std::cerr << "[Warning] Node ID " << node.id()
                      << " failed: " << res.errorMessage() << "\n";
        }
    }

    std::cout << "Total successful nodes: " << allResults.size() << "\n";
    // Further processing on allResults...
}
```

---

## Notes

- **Copy Semantics**  
  `result()` returns a _copy_ of the internal `ExtractorResult`. If your application is performance‑sensitive or the result object is large, consider caching or moving it out of the node when possible.

- **Thread Safety**  
  This method is `const` and does not modify internal state. However, thread safety depends on how the underlying `d->result` is managed. If multiple threads may read/write the same node, ensure external synchronization.

- **Lifecycle**  
  The returned `ExtractorResult` remains valid even if the original document node is destroyed (since it’s a copy). If you require live updates, access the node’s result immediately after extraction.

- **Extensibility**  
  You may extend `ExtractorResult` (via subclassing or composition) to carry additional metadata. The accessor will transparently return your extended type if you adjust the node’s internal storage.

---

*End of documentation for `ExtractorDocumentNode::result()`*
```

# addResult

```markdown
# `ExtractorDocumentNode::addResult`

## Overview
Appends a new extraction result to the internal list of results held by an `ExtractorDocumentNode`.  
This method takes ownership of the provided `ExtractorResult` via move semantics, ensuring efficient insertion without unnecessary copying.

---

## Declaration
```cpp
// In ExtractorDocumentNode.h
class ExtractorDocumentNode {
public:
    // ...
    void addResult(ExtractorResult&& result);
    // ...
};
```

```cpp
// In ExtractorDocumentNode.cpp
void ExtractorDocumentNode::addResult(ExtractorResult&& result)
{
    d->result.append(std::move(result));
}
```

---

## Parameters

| Name     | Type                      | Description                                                                                      |
|:--------:|:--------------------------|:-------------------------------------------------------------------------------------------------|
| `result` | `ExtractorResult&&`       | An rvalue reference to an `ExtractorResult` object. The content of this object will be moved into the node’s internal container. After the call, `result` is left in a valid but unspecified state. |

---

## Return Value
```cpp
void
```
This function does **not** return a value.

---

## Exceptions / Errors
- **`std::bad_alloc`**  
  May be thrown if the underlying container (e.g. `std::vector` or `QList`) fails to allocate memory while appending the result.
- **No other exceptions** are thrown by this method itself.

---

## Usage Examples

### Example 1 – Appending a Temporary
```cpp
#include "ExtractorDocumentNode.h"
#include "ExtractorResult.h"

int main()
{
    ExtractorDocumentNode node;

    // Directly construct and append a temporary ExtractorResult
    node.addResult(ExtractorResult{
        "sectionHeader",      // key or category
        "This is a snippet.", // extracted text
        /* confidence */ 0.88
    });

    return 0;
}
```

### Example 2 – Moving an Existing Object
```cpp
#include "ExtractorDocumentNode.h"
#include "ExtractorResult.h"

int main()
{
    ExtractorResult tempResult{
        "title",
        "Example Document Title",
        /* confidence */ 0.95
    };

    ExtractorDocumentNode node;
    // Transfer ownership of tempResult into node
    node.addResult(std::move(tempResult));

    // NOTE: tempResult is now in a valid but unspecified state and should not be reused.
    return 0;
}
```

---

## Notes
- **Move Semantics**  
  The use of `std::move(result)` avoids copying large or complex data structures inside `ExtractorResult`, leading to better performance when accumulating many results.
- **State of Moved-From Object**  
  After calling `addResult(std::move(result))`, the original `result` object remains valid but its contents are unspecified. It must be either destroyed or reassigned before further use.
- **Thread Safety**  
  `addResult()` is **not** thread‑safe. Concurrent calls on the same `ExtractorDocumentNode` instance must be externally synchronized.
- **PIMPL Internals**  
  Internally, the method appends to a private container via the PIMPL pointer `d`. The container is typically a `std::vector<ExtractorResult>` or a `QList<ExtractorResult>`, depending on build configuration.
- **Header Requirement**  
  Ensure you include the appropriate header:
  ```cpp
  #include "ExtractorDocumentNode.h"
  ```
```

# setResult

```markdown
# `ExtractorDocumentNode::setResult`

---

## Overview

The `setResult` method assigns a new `ExtractorResult` to the `ExtractorDocumentNode` instance by taking ownership of an rvalue reference. This function is typically used to update the node’s extraction outcome in a zero‑copy, efficient manner, leveraging move semantics.

---

## Syntax

```cpp
void ExtractorDocumentNode::setResult(ExtractorResult &&result);
```

---

## Parameters

| Name     | Type                      | Description                                                                                           |
|:---------|:--------------------------|:------------------------------------------------------------------------------------------------------|
| `result` | `ExtractorResult &&`      | An rvalue reference to an `ExtractorResult` object. The contents of this temporary (or otherwise expiring) object are moved into the node. |

---

## Returns

```cpp
void
```

This method does not return a value. Its sole purpose is to update the internal state of the `ExtractorDocumentNode`.

---

## Exceptions / Error Handling

- This method itself does **not** explicitly throw any exceptions.
- However, the move-assignment operator of `ExtractorResult` may throw if underlying resources (e.g., memory allocation, file handles) fail to move.
- If the private implementation pointer (`d`) is invalid or uninitialized, calling this method may lead to undefined behavior. Ensure the node is properly constructed before calling `setResult`.

---

## Usage Examples

### Example 1: Moving a Local `ExtractorResult`

```cpp
#include "extractordocumentnode.h"
#include "extractorresult.h"

void processDocument(ExtractorDocumentNode &node, const std::string &rawText)
{
    // Parse the raw text into an ExtractorResult
    ExtractorResult tempResult = ExtractorResult::fromText(rawText);

    // Transfer ownership of tempResult into the node
    node.setResult(std::move(tempResult));

    // At this point, tempResult is in a valid but unspecified state
}
```

### Example 2: Chaining a Factory Function

```cpp
#include "extractordocumentnode.h"
#include "extractorresultfactory.h"

int main()
{
    ExtractorDocumentNode node;

    // A factory function that returns an ExtractorResult by value
    ExtractorResult resultFromFactory = ExtractorResultFactory::createForFile("document.xml");

    // Directly move the factory’s result into our node
    node.setResult(std::move(resultFromFactory));

    // Continue working with 'node'...
    return 0;
}
```

### Example 3: In-Place Construction (C++17 `std::optional` style)

```cpp
#include "extractordocumentnode.h"
#include "extractorparser.h"

int main()
{
    ExtractorDocumentNode node;
    ExtractorParser parser;

    // parser.parse(...) returns ExtractorResult by value
    node.setResult(parser.parse("input.txt"));

    // parser.parse(...) implicitly constructs a temporary,
    // which is then moved into setResult.
    return 0;
}
```

---

## Notes

- **Move Semantics**: Because `setResult` accepts an rvalue reference, it avoids deep copies and gives up ownership of the source object. After the call, the original `ExtractorResult` is left in a valid yet unspecified state.
- **PImpl Idiom**: Internally, this class uses a pointer-to-implementation (`d`) to hide details. The assignment `d->result = std::move(result);` moves data into the private storage.
- **Complexity**: Typically O(1) for pointer and handle swaps, plus whatever cost the `ExtractorResult` move-assignment entails.
- **Thread Safety**: Not thread-safe unless externally synchronized. Concurrent calls to `setResult` (or reads from the node) require mutual exclusion.
- **Lifetime**: Ensure the `ExtractorDocumentNode` instance outlives any operations expecting the newly set result.

---

*Document generated by an expert software engineer.*
```

# contextDateTime

# `ExtractorDocumentNode::contextDateTime()`

Retrieves the contextual date/time associated with this document‐node in the extraction tree. If the node itself does not have a valid timestamp, the call “bubbles up” through its ancestors (via `parent()`) until a valid `QDateTime` is found or the root is reached.

---

## Signature

```cpp
QDateTime ExtractorDocumentNode::contextDateTime() const;
```

---

## Overview

Every `ExtractorDocumentNode` may carry a “context date/time” (for example, when a node was created or last modified).  
Calling `contextDateTime()` returns:

1. **The node’s own** `d->contextDateTime` if it is valid.  
2. Otherwise, if this node has a non‐expired parent, it returns `parent().contextDateTime()`.  
3. If neither the node nor any ancestor has a valid timestamp, an _invalid_ `QDateTime` is returned (`isValid()` will be `false`).

This behavior ensures that descendant nodes inherit the earliest valid contextual timestamp defined higher in the tree.

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | none        |

---

## Return Value

| Return Type  | Description                                                                                                                                     |
|--------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| `QDateTime`  | The valid context date/time associated with this node or—if unset on this node—its closest ancestor. Returns an invalid `QDateTime` if no node in the chain has a valid timestamp. |

---

## Exceptions / Error Handling

- This method does **not** throw exceptions.
- It uses `QDateTime::isValid()` and `std::weak_ptr::expired()` checks, which are exception-safe.
- If no valid timestamp is found (neither on the node nor any parent), the returned `QDateTime` will be invalid. Callers should verify `isValid()` before using the value.

---

## Examples

### Example 1: Simple retrieval of context date/time

```cpp
ExtractorDocumentNode node = /* ... */;
QDateTime dt = node.contextDateTime();

if (dt.isValid()) {
    qDebug() << "Context date/time:" << dt.toString(Qt::ISODate);
} else {
    qDebug() << "No valid context date/time available.";
}
```

### Example 2: Inheriting from a parent node

```cpp
// Suppose parentNode has a valid date/time set:
ExtractorDocumentNode parentNode = /* ... */;
parentNode.setContextDateTime(QDateTime::currentDateTime());

// Create a child without its own date/time:
ExtractorDocumentNode childNode = parentNode.createChild(/* ... */);

// childNode doesn’t have its own contextDateTime yet, so it inherits from parentNode:
QDateTime inherited = childNode.contextDateTime();
Q_ASSERT(inherited == parentNode.contextDateTime());
```

### Example 3: Root node with no timestamp

```cpp
ExtractorDocumentNode root = /* ... */;
// No timestamp set on root or any of its descendants:
QDateTime rootDt = root.contextDateTime();
Q_ASSERT(!rootDt.isValid());  // isValid() == false
```

---

## Notes

- **pImpl idiom**: Internally, `d->contextDateTime` and `d->parent` (a `std::weak_ptr`) live in the private implementation.  
- **Lazy inheritance**: The test `!d->contextDateTime.isValid()` triggers the upward search only when the node’s own timestamp is missing or invalid.  
- **Safe parent traversal**: `!d->parent.expired()` ensures we do not dereference a destroyed parent.  
- **No parameters/state**: This is a pure query; it does not modify the node or its ancestors.  
- **See also**:  
  - `ExtractorDocumentNode::parent()` – to navigate up the node hierarchy  
  - `QDateTime::isValid()` – to check if the returned timestamp is usable  
  - **Dependency**: if your extraction tree is backed by `HtmlElement` nodes, see `HtmlElement::parent()` for DOM‑style parent lookup under `HAVE_LIBXML2`.

# setContextDateTime

# `ExtractorDocumentNode::setContextDateTime`

---

## Overview

Sets the context date‑time for this document node. The “context date‑time” is typically used by extractors or processors that need a reference point for time‑based operations (e.g., resolving relative dates, timestamps, scheduling, etc.). Calling this setter updates the internal private data of the node so that subsequent operations will see the newly specified date and time.

---

## Syntax

```cpp
void ExtractorDocumentNode::setContextDateTime(const QDateTime &contextDateTime);
```

---

## Parameters

| Name              | Type           | Description                                                                                   |
|-------------------|----------------|-----------------------------------------------------------------------------------------------|
| `contextDateTime` | `QDateTime &`  | The new date and time to use as the context for this document node. This value is copied into the node’s private data. |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Handling

- **No exceptions are thrown.**  
- If you pass an invalid `QDateTime` (e.g., `QDateTime()`), it will simply be stored as-is, and any subsequent operations that rely on a valid context date/time may fail or behave as if no context date/time was set.

---

## Examples

### Example 1: Setting the Current Date and Time

```cpp
#include <QDateTime>
#include "ExtractorDocumentNode.h"

// ...

ExtractorDocumentNode node;

// Set the context to the current local date/time
node.setContextDateTime(QDateTime::currentDateTime());

// Later on, an extractor can retrieve and use this timestamp:
qDebug() << "Context is now:" << node.contextDateTime().toString(Qt::ISODate);
```

### Example 2: Using a Specific Time Zone

```cpp
#include <QDateTime>
#include <QTimeZone>
#include "ExtractorDocumentNode.h"

// ...

ExtractorDocumentNode node;

// Create a QDateTime representing 2021-09-01 14:30 UTC
QDateTime utcDateTime = QDateTime::fromString("2021-09-01T14:30:00", Qt::ISODate);
utcDateTime.setTimeZone(QTimeZone("UTC"));

// Store it as the node’s context date/time
node.setContextDateTime(utcDateTime);

// Verify that the internal context preserves the UTC time zone
qDebug() << "Stored context (UTC):" 
         << node.contextDateTime().toString(Qt::ISODateWithMs);
```

---

## Notes

- **Private Implementation**  
  This method forwards the call to the node’s private implementation (`d->contextDateTime`), following the PIMPL idiom. There is no additional logic or validation in the public API.

- **Thread Safety**  
  This setter does **not** perform any internal locking. If you modify the same `ExtractorDocumentNode` from multiple threads, you must synchronize externally.

- **No Signals Emitted**  
  Unlike properties in Qt’s meta‐object system, this setter does not emit a `contextDateTimeChanged` signal. If you need notifications of a change, you are responsible for emitting your own signal or otherwise propagating the update.

- **Invalid Date Handling**  
  Passing an invalid `QDateTime` is allowed but may lead to undefined or no-op behavior in downstream processing. Always validate your date/time input if you rely on a non-null context.

---

*End of documentation for `ExtractorDocumentNode::setContextDateTime`.*

# location

# `ExtractorDocumentNode::location()`

## Overview
Returns the source‐location information associated with this document‐node as a `QVariant`. If this node has no explicit location stored (`d->location.isNull()`), but does have a valid parent in the document‐node hierarchy, it will inherit (delegate to) the nearest ancestor’s location by calling `parent().location()`. If neither this node nor any of its ancestors has a location set, a null `QVariant` is returned.

---

## Signature
```cpp
QVariant ExtractorDocumentNode::location() const;
```

---

## Parameters
This method takes **no** parameters.

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `QVariant`  | The stored location for this node, or if none is set, the nearest ancestor’s location. If no location exists in the ancestry chain, returns a null `QVariant`. |

---

## Exceptions / Error Handling
- This method does **not** throw exceptions.
- It safely checks the internal weak‐pointer (`d->parent`) to avoid dangling references.
- Consumers must verify the returned `QVariant` (e.g. with `isNull()` or `isValid()`) before extracting a concrete location type.

---

## Examples

### Example 1: Inheriting a root location for a leaf node
```cpp
#include "ExtractorDocumentNode.h"
#include "SourceLocation.h"

// Suppose we parsed a document and set a location on the root:
ExtractorDocumentNode root = extractor.parseDocument(...);
root.setLocation(QVariant::fromValue(SourceLocation{ 1, 1 }));

// Now retrieve a deeper node that has no explicit location:
ExtractorDocumentNode paragraph = root.findNode("body/p");
QVariant locVar = paragraph.location();

// Since paragraph.d->location is null, it inherits root’s location:
if (!locVar.isNull()) {
    SourceLocation sl = locVar.value<SourceLocation>();
    std::cout << "Paragraph location → line " 
              << sl.line << ", column " << sl.column << std::endl;
}
```

### Example 2: Guarding against missing location information
```cpp
#include "ExtractorDocumentNode.h"
#include "SourceLocation.h"

ExtractorDocumentNode node = extractor.currentNode();
QVariant locVar = node.location();

if (locVar.isNull()) {
    std::cerr << "Error: No location available for node '"
              << node.tagName().toStdString() << "'" << std::endl;
} else {
    // Safely extract and use the location
    SourceLocation sl = locVar.value<SourceLocation>();
    processNodeAt(sl);
}
```

---

## Notes
- **Lazy inheritance**: Only when `d->location` is null _and_ the parent weak pointer is not expired does the method recurse via `parent().location()`.
- **pImpl idiom**: Internally relies on a private `d`‐pointer:
  - `d->location` (a `QVariant`) holds the node’s own location.
  - `d->parent` (a `std::weak_ptr`) points to the parent `ExtractorDocumentNode`.
- **Null QVariant**: Use `isNull()` (or `isValid()`) on the returned `QVariant` to detect “no location set.”
- **Thread safety**: The method itself is `const` and non‐throwing, but simultaneous modifications to node locations should be externally synchronized.
- **See also**:
  - `ExtractorDocumentNode::parent()` – traverse the document‐node hierarchy
  - [`HtmlElement::parent()`](#HtmlElementparent-Method) – traverse the underlying HTML‐element tree (provided with libxml2)  

---

## Dependency Documentation

### HtmlElement::parent() Method

Provides access to the parent element within the DOM‐like HTML tree.  
When built with **libxml2**, it returns a valid `HtmlElement` wrapping the parent `XML_ELEMENT_NODE`; otherwise, it returns an empty/default `HtmlElement`.  

| Return Type  | Description                                                                          |
|--------------|--------------------------------------------------------------------------------------|
| `HtmlElement`| The parent element, or an empty/default element if no valid parent is set or found. |

_No parameters. No exceptions thrown; performs safe pointer checks._

```cpp
HtmlElement child = htmlElement.find("p");
HtmlElement parent = child.parent();
if (parent.isValid()) {
    std::cout << "Parent tag: " << parent.tagName() << std::endl;
}
```

> **Note:** This dependency is only relevant if you are directly working with the underlying HTML‐element tree.  
> `ExtractorDocumentNode::location()` itself uses its own `parent()` to climb the document‐node hierarchy.

# setLocation

# `ExtractorDocumentNode::setLocation`

```cpp
void ExtractorDocumentNode::setLocation(const QVariant &location)
{
    d->location = location;
}
```

## Overview

The `setLocation` method assigns a new location identifier to an `ExtractorDocumentNode`.  
The location is stored as a `QVariant`, allowing you to attach arbitrary contextual information—such as file paths, line/column numbers, 2D coordinates, or even custom data structures—directly to the node. This information is often used later to trace back to the source or to display contextual hints in a UI.

---

## Parameters

| Parameter  | Type               | Description                                                                                   |
|:-----------|:-------------------|:----------------------------------------------------------------------------------------------|
| `location` | `const QVariant&`  | The new location value for this document node. Can wrap any Qt‑supported type (e.g., `QString`, `QPoint`, `QVariantMap`, custom user types, etc.). |

---

## Returns

`void`  
:   This method does not return a value.

---

## Exceptions / Errors

- **No exceptions** are thrown directly by this method.
- If the private implementation pointer `d` is invalid (e.g., null), dereferencing it will result in undefined behavior (typically a crash). This scenario indicates an internal invariant violation and is considered a programming error.

---

## Examples

### Example 1: Storing a File Path

```cpp
#include <QVariant>
#include "extractordocumentnode.h"

ExtractorDocumentNode node;
node.setLocation(QVariant(QStringLiteral("/home/user/project/source.cpp")));

// Later, retrieve and print the path
QVariant loc = node.location();
if (loc.canConvert<QString>()) {
    qDebug() << "Source file path:" << loc.toString();
}
```

---

### Example 2: Storing 2D Coordinates

```cpp
#include <QPoint>
#include <QVariant>
#include "extractordocumentnode.h"

ExtractorDocumentNode node;
node.setLocation(QVariant(QPoint(150, 300)));

// Retrieve and use as a QPoint
QVariant loc = node.location();
if (loc.canConvert<QPoint>()) {
    QPoint pt = loc.value<QPoint>();
    qDebug() << "Node coordinate:" << pt;
}
```

---

### Example 3: Using a Composite Map (Line & Column)

```cpp
#include <QVariantMap>
#include "extractordocumentnode.h"

ExtractorDocumentNode node;
QVariantMap position;
position.insert("line",   42);
position.insert("column", 7);
node.setLocation(position);

// Retrieve and unpack the map
QVariant loc = node.location();
if (loc.canConvert<QVariantMap>()) {
    QVariantMap posMap = loc.toMap();
    int line   = posMap.value("line").toInt();
    int column = posMap.value("column").toInt();
    qDebug() << "Line:" << line << "Column:" << column;
}
```

---

## Notes

- **Pimpl Idiom**: Internally, this function uses the private implementation pointer (`d`) to store the location (`d->location`).  
- **Deep Copy Semantics**: Assigning a `QVariant` copies its contents. Modifying the original `QVariant` after calling `setLocation` does not affect the stored value.  
- **Type Safety**: Because `QVariant` is loosely typed, callers **must** verify and convert the stored value appropriately when retrieving it (see `QVariant::canConvert()` and `QVariant::value<T>()`).  
- **Threading**: This method is **not** thread-safe. If multiple threads may modify the same `ExtractorDocumentNode` instance, external synchronization is required.  
- **Usage Constraints**: Store only those data types that consumers of `location()` know how to interpret. Consistency between `setLocation()` and `location()` usage is the caller’s responsibility.  

---

*End of documentation for `ExtractorDocumentNode::setLocation`.*

# jsonLdResult

# `ExtractorDocumentNode::jsonLdResult()`

Retrieves the JSON‑LD result accumulated in this document node as a Qt JSON array.

---

## Overview

The `jsonLdResult()` member function returns the JSON‑LD representation (as a `QJsonArray`) of all statements or nodes that have been extracted into this `ExtractorDocumentNode`. Internally, it simply delegates to the private implementation (`d->result.jsonLdResult()`), exposing the result of any previous extraction or transformation to calling code.

---

## Declaration

```cpp
#include <QJsonArray>

class ExtractorDocumentNode {
public:
    ...
    QJsonArray jsonLdResult() const;
    ...
};
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| –         | –    | –            |

---

## Return Value

| Return Type | Description |
|:-----------:|:-----------|
| `QJsonArray` | A `QJsonArray` containing JSON‑LD nodes. Each element in the array is a `QJsonObject` conforming to JSON‑LD syntax (for example, containing keys such as `"@id"`, `"@type"`, `"@context"`, etc.). If no JSON‑LD data was extracted, the returned array will be empty. |

---

## Exceptions / Error Handling

- **No exceptions** are thrown directly by this function.
- Under the hood, it relies on Qt’s implicit‐sharing containers (`QJsonArray` and `QJsonObject`), which themselves do not throw on copy or return.
- Ensure that the `ExtractorDocumentNode` instance is valid (i.e. not in a moved‑out or destroyed state) before calling this method to avoid undefined behavior.

---

## Usage Examples

### Example 1: Directly Reading JSON‑LD Results

```cpp
#include "ExtractorDocumentNode.h"
#include <QJsonArray>
#include <QJsonObject>
#include <QDebug>

void printJsonLd(const ExtractorDocumentNode &node)
{
    QJsonArray jsonld = node.jsonLdResult();
    for (const QJsonValue &value : jsonld) {
        if (value.isObject()) {
            QJsonObject obj = value.toObject();
            qDebug() << "Node ID:" << obj.value("@id").toString();
            qDebug() << "Node Type:" << obj.value("@type").toString();
        }
    }
}

// Usage:
ExtractorDocumentNode docNode;
// ... perform extraction operations on docNode ...
printJsonLd(docNode);
```

### Example 2: Serializing JSON‑LD to a File

```cpp
#include "ExtractorDocumentNode.h"
#include <QJsonDocument>
#include <QFile>
#include <QIODevice>

bool saveJsonLdToFile(const ExtractorDocumentNode &node, const QString &filePath)
{
    QJsonArray jsonld = node.jsonLdResult();
    QJsonDocument   document(jsonld);

    QFile file(filePath);
    if (!file.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
        qWarning("Could not open file for writing: %s", qPrintable(filePath));
        return false;
    }

    file.write(document.toJson(QJsonDocument::Indented));
    file.close();
    return true;
}

// Usage:
ExtractorDocumentNode docNode;
// ... fill docNode with data ...
saveJsonLdToFile(docNode, "/tmp/output.json");
```

---

## Notes

1. **Pimpl Pattern**:  
   This method is a thin wrapper around the private implementation pointer (`d->result.jsonLdResult()`). The class uses the Pimpl idiom to separate API from implementation and minimize header dependencies.

2. **Qt Implicit Sharing**:  
   Both `QJsonArray` and its contained `QJsonObject`s use Qt’s implicit‑sharing (copy‑on‑write). Returning a `QJsonArray` is efficient and incurs no deep copy until the array is modified.

3. **Thread Safety**:  
   This method is `const` but not inherently thread‑safe if other threads may modify the same `ExtractorDocumentNode` instance concurrently. Synchronize access externally if using in a multithreaded context.

4. **Empty Result**:  
   If no JSON‑LD triples or nodes have been extracted into this document node, an empty `QJsonArray` is returned. Always check for `.isEmpty()` before iterating if empty data is a possibility.

---

*Document generated for version 1.0 of `ExtractorDocumentNode`.*

# childNodesVariant

# `childNodesVariant`

---

## Overview

The `childNodesVariant()` method belongs to the `ExtractorDocumentNode` class and provides a Qt‑friendly view of its child nodes. Internally, each child node is stored in a C++ container (e.g., `std::vector` or `QList`) as a native pointer or object. This function converts each child into a `QVariant` so that the entire sequence can be exposed to Qt APIs (for example, QML models, `QAbstractListModel` roles, or generic QVariant-based property systems).

---

## Signature

```cpp
QVariantList ExtractorDocumentNode::childNodesVariant() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| —    | —    | —           |

---

## Returns

| Type          | Description                                                                                   |
|---------------|-----------------------------------------------------------------------------------------------|
| `QVariantList`| A list of `QVariant` objects, each wrapping one child node of this `ExtractorDocumentNode`.  |

The returned `QVariantList` can be directly used in Qt/QML contexts or unwrapped back into native child-node pointers/objects using `QVariant::value<T>()`.

---

## Exceptions / Error Handling

- This method is **no-throw** under normal circumstances:
  - It does **not** explicitly throw C++ exceptions.
  - It relies on `QVariant::fromValue()`, which also does not throw.
- If the internal container `d->childNodes` is modified concurrently in a multi‑threaded environment **without synchronization**, you may observe undefined behavior. Ensure proper thread-safety if nodes are accessed from multiple threads.

---

## Examples

### 1. Iterating in C++

```cpp
#include <QVariantList>
#include <QVariant>

void printChildNodeNames(const ExtractorDocumentNode &parent) {
    QVariantList variants = parent.childNodesVariant();
    for (const QVariant &var : variants) {
        // Assume the child type is ExtractorDocumentNode*
        ExtractorDocumentNode *child = var.value<ExtractorDocumentNode*>();
        if (child) {
            qDebug() << "Child node name:" << child->name();
        }
    }
}
```

### 2. Exposing to QML as a List Model

#### C++ side

```cpp
// In your QObject-derived class:
void MyDocumentController::refreshModel(const ExtractorDocumentNode &node) {
    // Expose child nodes to QML
    m_rootObject->setProperty("childrenModel", node.childNodesVariant());
}
```

#### QML side

```qml
ListView {
    id: listView
    anchors.fill: parent
    model: childrenModel   // Bound to the QVariantList from C++

    delegate: Text {
        // Assuming each child node has a 'title' Q_PROPERTY()
        text: modelData.title
    }
}
```

### 3. Converting Back to a Native Container

```cpp
#include <vector>

std::vector<ExtractorDocumentNode*> toNativeVector(
    const ExtractorDocumentNode &parent)
{
    QVariantList variants = parent.childNodesVariant();
    std::vector<ExtractorDocumentNode*> result;
    result.reserve(variants.size());

    for (const QVariant &v : variants) {
        result.push_back(v.value<ExtractorDocumentNode*>());
    }
    return result;
}
```

---

## Notes

- **Reserve Before Insert**  
  The implementation calls `l.reserve(d->childNodes.size())` to pre-allocate memory for the resulting list. This avoids repeated reallocations and improves performance when the number of child nodes is known in advance.

- **`std::transform` + Lambda**  
  A standard STL algorithm with a concise C++11 lambda is used to convert each child node into a `QVariant`:
  ```cpp
  std::transform(
      d->childNodes.begin(),
      d->childNodes.end(),
      std::back_inserter(l),
      [](const auto &c) { return QVariant::fromValue(c); }
  );
  ```

- **Return Value Optimization (RVO)**  
  Returning the `QVariantList` by value benefits from RVO, eliminating unnecessary copies.

- **Const-Correctness**  
  Declared `const`; calling this method does not modify the internal state of the `ExtractorDocumentNode`.

- **Thread Safety**  
  The method itself does not perform any locking. If `d->childNodes` may be modified concurrently, clients must synchronize access to guarantee consistency.

---

*Document generated on demand for code clarity and Qt integration best practices.*

# contentJsValue

# `ExtractorDocumentNode::contentJsValue`

---

## Overview

The `contentJsValue()` method of the `ExtractorDocumentNode` class retrieves the document node’s content as a `QJSValue` for use within a JavaScript (QJSEngine) context. Internally, it delegates the conversion to the registered content processor and returns an empty/invalid `QJSValue` if either the processor or the JavaScript engine is unavailable.

---

## Signature

```cpp
QJSValue ExtractorDocumentNode::contentJsValue() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Return Value

| Type      | Description |
|-----------|-------------|
| `QJSValue`| A JavaScript value representing the node’s content. If the internal processor or JS engine is not set up, an empty (invalid/undefined) `QJSValue` is returned. |

---

## Exceptions / Error Handling

This method does **not** throw exceptions. Instead, on failure (missing internal data, processor, or JS engine), it returns a default-constructed (`undefined`/invalid) `QJSValue`. It is the caller’s responsibility to check for validity via the `QJSValue::isUndefined()`, `QJSValue::isNull()`, or `QJSValue::isError()` APIs.

---

## Examples

### Example 1: Converting Content to a Script Value in C++

```cpp
#include <QCoreApplication>
#include <QJSEngine>
#include <QJSValue>
#include "ExtractorDocumentNode.h"

// Assume a helper to set up the processor and JS engine on the node
void setupNode(ExtractorDocumentNode& node, QJSEngine& engine);

int main(int argc, char** argv)
{
    QCoreApplication app(argc, argv);
    QJSEngine engine;

    // Create and configure the document node
    ExtractorDocumentNode docNode;
    setupNode(docNode, engine);

    // Retrieve the content as a QJSValue
    QJSValue jsValue = docNode.contentJsValue();

    if (jsValue.isUndefined()) {
        qWarning() << "Failed to obtain content as a JavaScript value.";
    } else {
        // Inject into the global object and run a script
        engine.globalObject().setProperty("docContent", jsValue);
        engine.evaluate(R"(
            console.log("Document Title:", docContent.title);
            console.log("Paragraphs Count:", docContent.paragraphs.length);
        )");
    }

    return app.exec();
}
```

### Example 2: Accessing Node Content in a QML Environment

```qml
import QtQuick 2.15
import MyExtractorModule 1.0  // Hypothetical module exposing ExtractorDocumentNode

Item {
    property ExtractorDocumentNode documentNode

    function printContent() {
        var content = documentNode.contentJsValue();
        if (!content || content.isUndefined) {
            console.log("No content available or JS engine not initialized.");
            return;
        }
        console.log("Title:", content.title);
        for (var i = 0; i < content.paragraphs.length; ++i) {
            console.log("Paragraph " + i + ":", content.paragraphs[i]);
        }
    }

    Component.onCompleted: {
        // Assume documentNode was assigned by C++ or another QML component
        printContent();
    }
}
```

---

## Notes

- **Internal Dependencies**  
  - `d` is an internal private data pointer (PIMPL).  
  - `d->processor` must be a valid object implementing `contentToScriptValue(const ExtractorDocumentNode&, QJSEngine*)`.  
  - `d->jsEngine()` must return a pointer to an active `QJSEngine`.

- **Empty Return Conditions**  
  - If `d` is null or `d->processor` is null, the method returns an empty `QJSValue`.  
  - If no JavaScript engine is available (`d->jsEngine()` returns `nullptr`), it also returns an empty `QJSValue`.

- **Threading Considerations**  
  - `QJSEngine` and its `QJSValue` objects are **not** thread-safe. Always invoke `contentJsValue()` on the same thread that owns the underlying engine.

- **Performance**  
  - Converting complex document structures into a scriptable object can be expensive. Cache the `QJSValue` when possible if repeated access in JavaScript is required.

- **Versioning**  
  - Make sure the `contentToScriptValue(...)` implementation in your processor matches the version of the JavaScript engine and `ExtractorDocumentNode` API you are using.

---

*Document generated on: 2023-xx-xx*

# setScriptEngine

# `ExtractorDocumentNode::setScriptEngine`

---

## Overview

The `setScriptEngine` method installs a `QJSEngine` instance on an `ExtractorDocumentNode`. If the node has a parent in its document‐node hierarchy, the call is **delegated** up the chain until it reaches the root node (i.e., the highest ancestor without a parent). At that point, the engine pointer is stored on the root node’s private data. This design ensures that a single JavaScript engine drives all script evaluations across the entire document subtree.

```cpp
void ExtractorDocumentNode::setScriptEngine(QJSEngine* jsEngine) const;
```

---

## Parameters

| Name       | Type            | Description                                                                                   |
|:-----------|:----------------|:----------------------------------------------------------------------------------------------|
| `jsEngine` | `QJSEngine*`    | Pointer to the JavaScript engine to be used for evaluating scripts on this document node.    |

---

## Returns

| Return Type | Description                              |
|:------------|:-----------------------------------------|
| `void`      | This method does not return a value.     |

---

## Exceptions / Error Handling

- This method is **noexcept** with respect to C++ exceptions; it does not throw.
- Passing a null (`nullptr`) engine pointer is permitted but will effectively clear any previously set engine on the root node (clients must handle null‐engine scenarios appropriately).
- Internally, pointer validity is only checked when delegating—no additional runtime errors are raised by this call.

---

## Examples

### Example 1: Attaching an Engine to the Root Document

```cpp
#include <QJSEngine>
#include "ExtractorDocumentNode.h"

void initializeDocumentEngine(ExtractorDocumentNode& docNode) {
    // Create a new JS engine.
    auto* engine = new QJSEngine();

    // Since docNode has no parent, the engine will be stored directly on docNode.
    docNode.setScriptEngine(engine);

    // From this point on, any script evaluation within docNode or its children
    // will use 'engine'.
}
```

### Example 2: Delegating from a Child Node

```cpp
#include <QJSEngine>
#include "ExtractorDocumentNode.h"

void setupEngineOnSubtree(ExtractorDocumentNode& rootNode) {
    // Build or parse document, locate a nested child
    ExtractorDocumentNode childNode = rootNode.findNodeById("section1");

    // Create a single JS engine for the entire subtree.
    auto* engine = new QJSEngine();

    // Even though we invoke setScriptEngine on a child, the call will
    // bubble up to 'rootNode' (the top‐most ancestor without a parent).
    childNode.setScriptEngine(engine);

    // Now all scriptable descendant nodes under 'rootNode' share the same engine.
}
```

---

## Notes

- **Delegation to root**  
  The method checks the private weak‐pointer `d->parent`. If the parent is still alive (`!d->parent.expired()`), it calls `parent().setScriptEngine(jsEngine)`. Only when the top‐most ancestor is reached (i.e., `d->parent.expired()` is true) does it store the pointer in `d->m_jsEngine`.

- **Const correctness & pImpl**  
  Although `setScriptEngine` is marked `const`, it mutates the hidden implementation (`d->m_jsEngine`). This is a common pattern when using the PIMPL/`mutable` idiom to hide state changes from the public API.

- **Memory ownership**  
  Ownership of the `QJSEngine` remains with the caller. Ensure that the engine outlives the document node (or that you properly synchronize their lifetimes), as no automatic deletion is performed.

- **Interaction with `parent()`**  
  This method relies on the `parent()` accessor to traverse the document‐node hierarchy. Refer to [HtmlElement::parent()](#parent) for more details on how parent lookup is performed.

---

<a name="parent"></a>
## Dependency Documentation: `parent()`

See **HtmlElement::parent()** for full details on parent‐node access and its behavior when compiled with or without **libxml2** support.

# findChildNodes

```markdown
## `findChildNodes`

### Overview
`findChildNodes` searches for and returns all descendant document nodes that match a provided JavaScript-based filter. It transforms the provided JS filter into an `ExtractorFilter`, applies that filter to the current node, and collects every matching child into a `QVariantList` for easy scripting or QML consumption. This method is useful when you need to gather specific subtrees or nodes based on dynamic criteria defined at runtime.

### Parameters
- `const QJSValue &jsFilter`  
  A JavaScript object or function describing the filter criteria. This value is converted into an `ExtractorFilter`, which knows how to traverse the document and evaluate matches. The filter should implement the expected query semantics (e.g., matching tag names, attributes, etc.).

### Returns
- `QVariantList`  
  A list of `ExtractorDocumentNode` instances (wrapped as `QVariant`s) representing all matching child nodes discovered under the current node. The order preserves the traversal order from the filter evaluation.

### Exceptions / Errors
- **Filter conversion errors:** If `ExtractorFilter::fromJSValue` cannot interpret the provided `jsFilter` as a valid filter, it may throw or return an invalid filter, which would result in either no matches or propagation of an error depending on the filter implementation.
- **Runtime type errors in JS filter:** Invalid JavaScript access or logic inside `jsFilter` may propagate to Qt’s JavaScript engine as runtime exceptions. Those should be handled by the caller if they wrap the call in a try-catch from the JavaScript/QtScript side.

### Examples
**Example 1: Finding all nodes with a specific tag name**
```cpp
QJSValue tagFilter = engine.evaluate("({ tagName: 'item' })");
QVariantList items = rootNode.findChildNodes(tagFilter);
for (const QVariant &itemVar : items) {
    ExtractorDocumentNode itemNode = itemVar.value<ExtractorDocumentNode>();
    // Process each <item> node...
}
```

**Example 2: Filtering nodes with attribute constraints**
```cpp
QJSValue attributeFilter = engine.evaluate("({ attribute: { name: 'data-role', value: 'active' } })");
QVariantList activeNodes = rootNode.findChildNodes(attributeFilter);
// Use `activeNodes` for downstream processing or expose to QML directly.
```

### Notes
- The method internally converts the JavaScript filter into a native `ExtractorFilter`. Ensure that the JavaScript object exposes the expected structure (e.g., properties like `tagName`, `attribute`, etc.).
- Results are returned as `QVariant`s to maintain Qt meta-type compatibility; each entry can be converted back to an `ExtractorDocumentNode` using `QVariant::value`.
- This function performs a full traversal of the current node’s subtree as dictated by `ExtractorFilter::allMatches`. The performance depends on the complexity of the filter and the size of the subtree.
- Calling `findChildNodes` on leaf nodes will yield an empty list unless the filter matches the node itself (if the filter is designed to include the root).
- The method does not modify the document tree; it only inspects and collects matching nodes.
```

# usedExtractor

# `ExtractorDocumentNode::usedExtractor() const`

## Overview
The `usedExtractor()` function is a simple, read‑only accessor (getter) in the `ExtractorDocumentNode` class. It returns the name or identifier of the extractor that was applied to produce or process this document node. This information can be used for logging, debugging, or driving extractor‑specific post‑processing logic.

## Parameters
This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | –           |

## Returns
| Return Type | Description |
|-------------|-------------|
| `QString`   | The name/identifier of the extractor used for this node. If no extractor was set, an empty string is returned. |

## Exceptions / Errors
This function is exception‑safe and does **not** throw any exceptions. It simply returns the internally stored string.

## Examples

### Example 1 – Basic usage and null‑check
```cpp
ExtractorDocumentNode node = …;               // Assume this node has been initialized elsewhere
QString extractorName = node.usedExtractor();

if (!extractorName.isEmpty()) {
    qDebug() << "This document node was processed by extractor:" << extractorName;
} else {
    qDebug() << "No extractor is associated with this node.";
}
```

### Example 2 – Branching logic based on extractor type
```cpp
ExtractorDocumentNode* pNode = getCurrentDocumentNode();  // Your own retrieval function

if (pNode->usedExtractor() == QLatin1String("ImageMetadataExtractor")) {
    handleImageMetadataNode(pNode);
} else if (pNode->usedExtractor() == QLatin1String("TextParserExtractor")) {
    handleTextParserNode(pNode);
} else {
    handleGenericNode(pNode);
}
```

## Notes
- **PIMPL usage**: Internally, `usedExtractor()` returns `d->usedExtractor`, where `d` is the private implementation pointer (PIMPL) of `ExtractorDocumentNode`.
- **Const‑qualified**: Being a `const` member function, it guarantees no modification of the object’s state.
- **Implicit sharing**: Because `QString` in Qt is implicitly shared (copy‑on‑write), returning a `QString` by value incurs minimal overhead.
- **Empty string**: If an extractor has never been set on the node, `usedExtractor()` will return an empty `QString`. Use `isEmpty()` to check for this condition.
- **Setter counterpart**: To change the extractor name, use the corresponding setter (e.g., a hypothetical `setUsedExtractor(const QString&)`), rather than attempting to alter the value returned by `usedExtractor()`.

# setUsedExtractor

# `ExtractorDocumentNode::setUsedExtractor`

---

## Overview

`setUsedExtractor` is a setter method on the `ExtractorDocumentNode` class that assigns (or updates) the name of the extractor associated with this document node. This extractor name is typically used downstream in processing pipelines to determine which extraction strategy or plugin to invoke when parsing or generating documentation.

---

## Prototype

```cpp
void ExtractorDocumentNode::setUsedExtractor(const QString &usedExtractor);
```

---

## Parameters

| Name             | Type                | Description                                                       |
|:-----------------|:--------------------|:------------------------------------------------------------------|
| `usedExtractor`  | `const QString &`   | The identifier or name of the extractor to associate with this node. |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

This function is not expected to throw any exceptions under normal usage. It performs a simple assignment of the provided `QString` to the internal data pointer (`d->usedExtractor`).  

> **Note:** If you pass a null or empty `QString`, the internal extractor name will simply be set to an empty string. No error or assertion will be triggered.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QString>
#include "extractordocumentnode.h"

int main()
{
    ExtractorDocumentNode node;
    node.setUsedExtractor(QStringLiteral("RegexBasedExtractor"));

    // Later on, you can retrieve it with:
    // QString name = node.usedExtractor();
    return 0;
}
```

### Example 2: Using with a Pointer (Dynamic Allocation)

```cpp
#include <QString>
#include "extractordocumentnode.h"

void configureExtractor()
{
    auto *node = new ExtractorDocumentNode;
    // Associate a JSON extractor for this node
    node->setUsedExtractor(QLatin1String("JSONFieldExtractor"));

    // ... use `node` in a document pipeline ...
    
    delete node;
}
```

### Example 3: Integration in a Processing Pipeline

```cpp
void DocumentPipeline::prepareExtractorNode(ExtractorDocumentNode &node)
{
    // Decide which extractor to use based on user preferences
    if (userSettings.useAdvanced())
        node.setUsedExtractor("AdvancedMetadataExtractor");
    else
        node.setUsedExtractor("SimpleTagExtractor");
    
    // The rest of the pipeline will read `node.usedExtractor()`
    // and instantiate the appropriate extractor plugin.
}
```

---

## Notes

- **d-pointer pattern**  
  This implementation uses Qt’s private data pointer (`d`) idiom. Internally, `d->usedExtractor` is a member of the private class (`ExtractorDocumentNodePrivate`), ensuring binary compatibility and encapsulation.

- **Thread safety**  
  This setter is **not** inherently thread-safe. If multiple threads may modify the same `ExtractorDocumentNode` instance concurrently, external synchronization (e.g., a mutex) is required.

- **Validation**  
  No validation is performed on the contents of `usedExtractor`. If your application requires that only a predefined set of extractor names be used, you must enforce that check before calling this method.

- **Default state**  
  Prior to calling `setUsedExtractor()`, the extractor name is typically empty (`QString()`), indicating that no extractor has yet been associated with the node.

---

*End of documentation.*

# isA

```markdown
# HtmlElement::isA

```cpp
template <typename T>
[[nodiscard]] bool HtmlElement::isA() const;
```

---

## Overview

`isA<T>()` uses Qt’s meta‐type system to determine at runtime whether the content stored in this `HtmlElement` matches the requested C++ type `T`. Internally, it compares the element’s content user‐type ID against `qMetaTypeId<T>()`. Additionally, if `T` is a pointer‐to‐const type, it will also return `true` when the stored user‐type is the corresponding non‐const pointer (e.g. matching `Foo*` when you ask for `const Foo*`).

---

## Template Parameters

| Name | Description                                                                                      |
|:----:|--------------------------------------------------------------------------------------------------|
| `T`  | The C++ type you want to test the element’s content against.  May be a value type, pointer, or pointer‐to‐const. |

---

## Return Value

| Type   | Description                                                                                                                                                                                    |
|:------:|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if the content’s `QMetaType` user‐type ID exactly matches `T`, or (when `T` is a const‐pointer) if it matches the underlying non‐const pointer type. Otherwise returns `false`. |

---

## Exceptions / Errors

- This method does **not** throw exceptions.
- Requires that `T` (or its pointee type) is registered with Qt’s meta‐type system (e.g. via `Q_DECLARE_METATYPE` or `qRegisterMetaType`).
- If the element’s content holds a type that is not registered, the comparison will simply fail (return `false`).

---

## Examples

### Example 1: Checking for a QString content

```cpp
HtmlElement paragraph = parser.parse("<p>Hello, world!</p>");
if (paragraph.isA<QString>()) {
    // Retrieve the QString value from the stored QVariant
    QString text = paragraph.content().value<QString>();
    qDebug() << "Paragraph text:" << text;
}
```

### Example 2: Checking for a custom pointer‐to‐const type

```cpp
// Suppose MyWidget* was stored in this element’s content.
HtmlElement widgetHolder = getWidgetContainer();

if (widgetHolder.isA<const MyWidget*>()) {
    // Even if the stored userType() was MyWidget*, isA<const MyWidget*>() will succeed.
    MyWidget* rawPtr = widgetHolder.content().value<MyWidget*>();
    rawPtr->show();
}
```

---

## Notes

- The implementation relies on comparing the runtime meta‐type (`content().userType()`) against the compile‐time id (`qMetaTypeId<T>()`):
  ```cpp
  return content().userType() == qMetaTypeId<T>()
      || ( std::is_const_v<std::remove_pointer_t<T>>
         && content().userType() == qMetaTypeId<std::remove_pointer_t<std::remove_cv_t<T>>*>() );
  ```
- The second clause allows `isA<const Foo*>` to accept a stored `Foo*` without demanding it be stored as a `const Foo*`.
- This check does **not** perform any type conversion or coercion. It only verifies exact (or const‐pointer‑relaxed) meta‐type matches.
- Because of the `[[nodiscard]]` attribute, you’ll get a compiler warning if you ignore the return value of `isA<T>()`.
- Make sure your type `T` is registered with Qt’s meta‐type system if it isn’t one of the built‑in Qt types.

---

## See Also

- [HtmlElement::content](#htmlelementcontent) – Retrieve the stored content (as `QVariant`) whose meta‐type is being queried.  
- `QMetaType` / `qMetaTypeId<T>()`  
- `QVariant::userType()`
```

# content

# `content<T>()`

## Overview
`content<T>()` is a templated convenience accessor that returns the textual content of an HTML element (retrieved via `HtmlElement::content()`) directly converted to the requested type `T`. It is primarily useful when you already know the desired type of content (e.g., `QString`, `int`, custom value type) and want to avoid manually converting the `QString` result. The method is marked `[[nodiscard]]` to encourage clients not to discard the result.

This overload is guarded by a compile-time constraint: it is only enabled when `T` is **not** a pointer type **or** when the corresponding `Internal::OwnedPtr<std::remove_pointer_t<T>>` meta-type is **not** defined. This avoids ambiguous or unsafe conversions when pointer ownership semantics would clash with the normal value-based retrieval.

## Template Parameters

| **Parameter** | **Description** |
|---------------|-----------------|
| `T` | The target type to which the HTML content should be converted. The method requires `HtmlElement::content().value<T>()` to be valid. Pointer types are disallowed unless the corresponding `Internal::OwnedPtr` meta-type is undefined. |

## Returns

| **Type** | **Description** |
|----------|-----------------|
| `T` | The content of the HTML element, converted to type `T` using `HtmlElement::content().value<T>()`. If the conversion is not possible, the behavior depends on the `value<T>()` implementation (typically returning a default-constructed `T`). |

## Exceptions / Errors

- **No exceptions are thrown** by this wrapper.
- Compile-time constraints (`std::enable_if_t<!std::is_pointer_v<T> || !QMetaTypeId2<Internal::OwnedPtr<std::remove_pointer_t<T>>>::Defined, T>`) ensure the method participates in overload resolution only for safe types; otherwise, the method is excluded, and attempting to use it with an unsupported `T` results in a compile-time error.

## Examples

```cpp
HtmlElement paragraph = parser.parse("<p>42</p>");

// Retrieve as QString
QString textContent = paragraph.content<QString>();
// textContent == "42"

// Retrieve as int (assuming the string parses successfully)
int numericContent = paragraph.content<int>();
// numericContent == 42
```

```cpp
HtmlElement boolElement = parser.parse("<div>true</div>");

// If a bool conversion is supported by value<T>()
bool flag = boolElement.content<bool>();
// flag == true
```

## Notes

- Internally, this method simply calls `HtmlElement::content()` (which produces a `QString`) and then invokes `value<T>()` on the resulting `QVariant`. Therefore, any type supported by `QVariant::value<T>()` can be used here.
- Pointer types are generally disabled to prevent returning raw pointers to owned data. The `std::enable_if_t` guard allows this method only when the targeted pointer type does not have an associated `Internal::OwnedPtr` meta-type, avoiding ownership ambiguity.
- The method is `[[nodiscard]]`, encouraging its result to be used (since ignoring it would typically be a logic error).
- This overload has zero runtime overhead beyond the `value<T>()` conversion; all checks happen at compile time.

# content

# `content`

Retrieves a pointer to the stored owned object by querying the underlying meta-type content. This templated accessor is constrained to pointer types (`T` must be a pointer) for which the corresponding `QMetaTypeId2<Internal::OwnedPtr<...>>` meta-type is defined. It supports both raw and const-qualified pointers by accommodating the internal `OwnedPtr` wrapper that is used to own the object.

---

## Template Parameters

| Name | Description |
|------|-------------|
| `T` | Must be a pointer type (`U*` or `const U*`). The pointed-to type `U` must have a valid `QMetaTypeId2<Internal::OwnedPtr<U>>` (or the const-qualified equivalent) defined. |

---

## Parameters

This method does **not** take any parameters.

---

## Return Value

| Type | Description |
|------|-------------|
| `T` | If the stored content exactly matches the requested pointer type, that pointer is returned. If a const pointer was requested but the stored content is a non-const pointer (wrapped in `Internal::OwnedPtr`), a `const` qualified pointer is constructed and returned. If the stored content only exists as an `Internal::OwnedPtr` for the non-const version of the pointed type, it is returned after converting to `T`. |

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- The call is SFINAE-constrained: it is only available when `T` is a pointer type and the corresponding owned pointer meta-type (`Internal::OwnedPtr<std::remove_pointer_t<T>>` or its const-qualified variant) is defined. Otherwise, this overload is not present.
- If the stored content cannot be converted to the requested pointer type, the behavior depends on the underlying QVariant-like `content()`—typically it will return a default-initialized pointer (often `nullptr`) via `value<...>()`.

---

## Examples

### Example 1: Retrieving a mutable pointer

```cpp
// Assume `myWrapper` stores an OwnedPtr<MyObject> internally.
MyObject* obj = myWrapper.content<MyObject*>();
if (obj) {
    obj->doWork();
}
```

If the stored meta-type directly matches `MyObject*`, it is returned immediately. Otherwise, it falls back to retrieving the `Internal::OwnedPtr<MyObject>` value and extracting the pointer.

### Example 2: Requesting a const pointer from non-const content

```cpp
// The wrapper actually owns a mutable MyObject, but we only need const access.
const MyObject* constObj = myWrapper.content<const MyObject*>();
// Even though the stored pointer is non-const, this overload coerces it to const.
if (constObj) {
    constObj->inspect();
}
```

When you request `const MyObject*`, the method checks if the stored content is `MyObject*` or `Internal::OwnedPtr<MyObject>`, and returns a pointer with the appropriate const qualification.

---

## Notes

- Internally, the method repeatedly calls the non-const `content()` helper to inspect the stored meta-type information (`userType()`). This avoids code duplication and centralizes the logic that actually holds the variant data.
- The `if constexpr (std::is_const_v<std::remove_pointer_t<T>>)` block enables returning a const-qualified pointer even when the stored content is the mutable variant. The method compares against both the raw pointer meta-type and the `Internal::OwnedPtr` meta-type for the non-const version of the pointed type.
- In the final `return` statement, the function retrieves the `Internal::OwnedPtr<std::remove_pointer_t<T>>` value and lets QVariant-style `value<...>()` return the actual pointer.
- By constraining the template via `std::enable_if_t` and `QMetaTypeId2`, the function participates in overload resolution only when the underlying meta-types are available, preventing misuse or compilation errors.
- The method is marked `[[nodiscard]]`, so callers are encouraged to use the returned pointer and avoid silent drops of the obtained object reference.

# setContent

```markdown
# `ExtractorDocumentNode::setContent<T>`

## Overview
The `setContent<T>` template is a convenient overload that lets you assign **any** copy‑constructible type `T` to an `ExtractorDocumentNode`. Internally, it converts your value into a `QVariant` via `QVariant::fromValue(value)` and then delegates to the non‑template overload:

```cpp
void ExtractorDocumentNode::setContent(const QVariant &content);
```

This makes it easy to store built‑in types, Qt types, STL containers or your own custom types without explicit `QVariant` construction.

---

## Syntax
```cpp
template<typename T>
inline void ExtractorDocumentNode::setContent(const T &value);
```

---

## Template Parameters

| Name | Description                                                                                                                           |
|:-----|:--------------------------------------------------------------------------------------------------------------------------------------|
| `T`  | Any type that can be wrapped in a `QVariant` by `QVariant::fromValue()`. Built‑in Qt types and many Qt containers work out of the box; for custom types you must register them with the Qt meta‑type system. |

---

## Parameters

| Name    | Type       | Description                                                     |
|:--------|:-----------|:----------------------------------------------------------------|
| `value` | `const T&` | The value to store in the document node. It will be copied into a `QVariant`. |

---

## Returns

- **Type:** `void`  
- **Description:** This function does not return a value.

---

## Exceptions / Errors

- **No direct exceptions** are thrown by this overload itself.
- **Possible `std::bad_alloc`:** If memory allocation fails while constructing the internal `QVariant`.
- **Meta‑type requirement:** If `T` is a custom type not known to Qt’s meta‑type system, `QVariant::fromValue(value)` will compile but yield an invalid `QVariant`. Always use `Q_DECLARE_METATYPE(MyType)` (in a header) and `qRegisterMetaType<MyType>()` (once at runtime) for custom types.

---

## Examples

### Example 1: Storing a built‑in type
```cpp
#include "extractordocumentnode.h"

int main()
{
    ExtractorDocumentNode node;
    node.setContent(42);                // int → QVariant(int)
    node.setContent(3.14159);           // double → QVariant(double)
    node.setContent(QString("Hello"));  // QString → QVariant(QString)
    return 0;
}
```

### Example 2: Storing a Qt type (`QDateTime`)
```cpp
#include <QDateTime>
#include "extractordocumentnode.h"

int main()
{
    ExtractorDocumentNode node;
    QDateTime now = QDateTime::currentDateTime();
    node.setContent(now);  // QDateTime → QVariant(QDateTime)
    return 0;
}
```

### Example 3: Storing a custom type
```cpp
#include <QMetaType>
#include "extractordocumentnode.h"

// Define a simple custom struct
struct Person {
    QString name;
    int     age;
};

// Make Person known to QVariant
Q_DECLARE_METATYPE(Person)

int main()
{
    // Register Person once before using QVariant::fromValue
    qRegisterMetaType<Person>("Person");

    Person alice { "Alice", 30 };
    ExtractorDocumentNode node;
    node.setContent(alice);  // Person → QVariant(Person)

    return 0;
}
```

---

## Notes

- **Delegation:** Under the hood this template calls:
  ```cpp
  setContent(QVariant::fromValue(value));
  ```
  which then stores the `QVariant` in the node’s private implementation.
- **Deep‑copy semantics:** The data is copied into the `QVariant`. Modifying the original `value` afterwards does **not** affect the stored copy.
- **Meta‑type registration:** For custom C++ types, you **must** use `Q_DECLARE_METATYPE` in a header and call `qRegisterMetaType<T>()` (or register via `QMetaType::registerType()`) before the first use.
- **Thread safety:** Concurrent calls to `setContent<T>()` on the same node instance are **not** guaranteed to be thread‑safe. Synchronize externally if needed.
- **See also:** `ExtractorDocumentNode::setContent(const QVariant &content)` for direct `QVariant` assignment.
```