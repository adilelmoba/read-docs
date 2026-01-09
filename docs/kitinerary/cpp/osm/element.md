# center

```markdown
# `Element::center()`

---

## Overview

Retrieves the geometrical center coordinate of this `Element` instance.  
Depending on the underlying element type (Node, Way, Relation, or Null), it will:

- **Null**: return a default-constructed (empty) `Coordinate`.
- **Node**: return the node’s own coordinate.
- **Way**: return the center of its bounding box.
- **Relation**: return the center of its bounding box.

---

## Signature

```cpp
Coordinate Element::center() const;
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type         | Description                                                                                   |
|--------------|-----------------------------------------------------------------------------------------------|
| `Coordinate` | The center point of the element:                                                              |
|              | - Default-constructed (empty) coordinate if the element is `Null` or an unrecognized type.   |
|              | - The node’s coordinate for `Node` elements.                                                 |
|              | - The bounding‑box center for `Way` and `Relation` elements.                                  |

---

## Exceptions / Errors

This function **does not** throw any exceptions by itself.  
However, be aware of the following caveats:

- If the internal pointer for a Node/Way/Relation is invalid (e.g. not initialized or freed), the call to `node()`, `way()`, or `relation()` may lead to undefined behavior.
- The bounding box (`bbox`) for a `Way` or `Relation` must be valid and non-empty; otherwise, its `.center()` may return an unexpected or default coordinate.

---

## Examples

### Example 1: Getting the center of a Node element

```cpp
// Suppose we have a valid Element representing a Node.
Element nodeElem = repository.getElementById(nodeId);
if (nodeElem.type() == Type::Node) {
    Coordinate c = nodeElem.center();
    std::cout << "Node center: (" 
              << c.x << ", " << c.y << ")" << std::endl;
}
```

### Example 2: Center of a Way or Relation

```cpp
// Fetch a way element and print its bounding-box center.
Element wayElem = repository.getElementById(wayId);
if (wayElem.type() == Type::Way) {
    Coordinate center = wayElem.center();
    std::cout << "Way bounding box center: " 
              << center.toString() << std::endl;
}

// Fetch a relation element similarly.
Element relElem = repository.getElementById(relId);
if (relElem.type() == Type::Relation) {
    Coordinate center = relElem.center();
    std::cout << "Relation bounding box center: " 
              << center.toString() << std::endl;
}
```

---

## Notes

- **Default behavior**: The final `return {}` after the `switch` block ensures that even if `type()` yields an unexpected value, the function returns a safe, default-constructed `Coordinate`.
- **Bounding-box dependency**: For `Way` and `Relation`, the method relies on a pre-computed `bbox` member. Ensure that the bounding box has been set (e.g., via `Way::updateBBox()` or `Relation::updateBBox()`) before calling `center()`.
- **Const correctness**: Declared `const` to guarantee that calling `center()` does not modify the `Element`.
- **Performance**: Trivial `switch` dispatch—no heavy computation beyond retrieving stored coordinates or computing the center of a simple bounding box.

---

*End of `Element::center()` documentation.*
```

# boundingBox

```markdown
# `Element::boundingBox`

## Overview
Returns the geographic bounding box that encloses the current `Element`, selecting the appropriate data source depending on the element type. This method abstracts over the different internal representations of nodes, ways, and relations while gracefully handling null elements, providing a uniform interface for spatial queries and rendering.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `BoundingBox`
- **Description:** The rectangular bounding area that encompasses the element. For:
  - `Type::Null`: An empty/default bounding box is returned.
  - `Type::Node`: A zero-area bounding box defined by the node’s coordinate duplicated as both corners.
  - `Type::Way`/`Type::Relation`: The precomputed bounding box stored within the respective object.

## Exceptions/Errors
This method does not throw exceptions or report errors directly. It relies on the `type()` discrimination to select the correct data and returns an empty bounding box when it encounters a `Null` element or an unhandled type.

## Examples

### Example 1: Accessing a Way’s bounding box
```cpp
Element element = map.getElementById(wayId);
BoundingBox bbox = element.boundingBox();
// Use bbox to limit rendering to the portion of the map that intersects the way.
renderArea(bbox);
```

### Example 2: Safely querying a possibly null element
```cpp
Element element = layer.findElement(optionalElementId);
if (!element.isNull()) {
    BoundingBox bbox = element.boundingBox();
    highlightArea(bbox);
} else {
    // Handle absence: display fallback UI or log warning
}
```

## Notes
- The method relies on each element subtype (node, way, relation) providing its own bounding box: nodes compute a degenerate bbox from their coordinate, while ways and relations reuse precomputed bounding boxes.
- Since the method is `const`, it can be safely called on read-only references to elements without modifying their state.
- Returning an empty bounding box for `Type::Null` ensures callers receive a valid object even when the element lacks geographic data, facilitating simpler downstream logic.
- The `switch` statement is exhaustive due to the enumeration members; the final `return {}` serves as a defensive fallback if new types are added without updating this method.
```

# tagValue

# `Element::tagValue`

Retrieves the value of a specified tag from an OSM (OpenStreetMap) element. Depending on the element’s type (Node, Way, Relation, or Null), it dispatches to the appropriate OSM tag‐lookup routine and returns the tag’s value as a `QString`. If the element is null or the tag is not present, an empty `QString` is returned.

---

## Table of Contents

- [Overview](#overview)  
- [Syntax](#syntax)  
- [Parameters](#parameters)  
- [Returns](#returns)  
- [Exceptions / Errors](#exceptions--errors)  
- [Examples](#examples)  
- [Notes](#notes)  

---

## Overview

`tagValue` is a const member function of the `Element` class. It provides a unified interface to query the value of a tag by key from any OSM element type—whether it’s a Node, Way, Relation, or a Null (empty) element. Internally, it switches on the element’s type and delegates the actual lookup to `OSM::tagValue(...)`.

---

## Syntax

```cpp
QString Element::tagValue(const QLatin1StringView &key) const;
```

---

## Parameters

| Name | Type                         | Description                                                                       |
|------|------------------------------|-----------------------------------------------------------------------------------|
| `key`| `const QLatin1StringView &`  | The tag key to look up (e.g. `"name"`, `"highway"`, `"amenity"`). Treated as a UTF‑8 view of a Latin‑1 or ASCII string. |

---

## Returns

| Type     | Description                                                                                      |
|----------|--------------------------------------------------------------------------------------------------|
| `QString`| The value associated with the specified tag key. If the element is Null, or if the tag is absent, returns an empty `QString` (`""`). |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If the element’s type is not one of Node, Way, or Relation (i.e. `Type::Null`), the function simply returns an empty `QString`.
- If the underlying `OSM::tagValue(...)` call cannot find the tag, it also returns an empty `QString`.

---

## Examples

Below are two practical examples demonstrating how to retrieve tag values from different kinds of OSM elements.

### Example 1: Retrieving the `"name"` tag from a Node

```cpp
#include <QString>
#include <QLatin1StringView>
#include "Element.hpp"
#include "OSMHelpers.hpp"

void printNodeName(const Element &elem) {
    // Attempt to get the "name" tag from the element
    QString name = elem.tagValue(QLatin1StringView("name"));
    if (!name.isEmpty()) {
        qDebug() << "Node name:" << name;
    } else {
        qDebug() << "Node has no 'name' tag.";
    }
}
```

### Example 2: Checking the `"highway"` tag on a Way

```cpp
#include <QString>
#include <QLatin1StringView>
#include "Element.hpp"
#include "OSMHelpers.hpp"

bool isResidentialRoad(const Element &wayElement) {
    // Query the "highway" tag on a Way to see its classification
    QString highwayType = wayElement.tagValue(QLatin1StringView("highway"));
    return (highwayType == QLatin1String("residential"));
}
```

---

## Notes

1. **Element Type Dispatch**  
   The function uses a `switch` on `type()` (an enum of `Type::Null`, `Type::Node`, `Type::Way`, `Type::Relation`) to delegate to the appropriate overload of `OSM::tagValue`.  
   ```cpp
   switch (type()) {
     case Type::Null:
       return {};
     case Type::Node:
       return OSM::tagValue(*node(), key);
     case Type::Way:
       return OSM::tagValue(*way(), key);
     case Type::Relation:
       return OSM::tagValue(*relation(), key);
   }
   ```

2. **Empty Return for Missing Tags**  
   Returning an empty `QString` is the conventional way in this API to signal “no such tag” or “no data.”

3. **Performance**  
   Retrieving a tag is generally O(1) on average, assuming the underlying tag storage uses a hash map or similar structure.

4. **String View Usage**  
   The use of `QLatin1StringView` avoids unnecessary heap allocations when the tag key is a static Latin‑1 string literal. If you have a `QString` key, consider converting it to a `QLatin1StringView` or passing it to an overload that accepts `QString`.

5. **Thread Safety**  
   This function itself does not introduce any threading concerns, but be mindful of thread safety when sharing `Element` instances across threads—OSM data structures (nodes/ways/relations) may require external synchronization.

---

*End of documentation*

# url

# `Element::url()`

## Overview

Retrieves the URL representation of this `Element` based on its underlying OpenStreetMap (OSM) type. Depending on whether the element is a Node, Way, or Relation, this method delegates to the appropriate `url()` call on the corresponding object. If the element’s type is `Null` (or unrecognized), it returns an empty `QString`.

---

## Parameters

This method has no parameters.

| Parameter | Type    | Description                          |
|:---------:|:--------|:-------------------------------------|
| —         | —       | This is a const member function; it operates on the invoking `Element` instance. |

---

## Returns

| Return Type | Description                                                                                           |
|:------------|:------------------------------------------------------------------------------------------------------|
| `QString`   | The fully constructed URL identifying the element (e.g., `"https://www.openstreetmap.org/node/1234"`).<br>If the element is `Null` or an unexpected type, returns an empty `QString`. |

---

## Exceptions / Errors

- **No exceptions are thrown directly** by `Element::url()`.  
- However, if `node()->url()`, `way()->url()`, or `relation()->url()` internally throw exceptions (for example, due to invalid internal state), those will propagate out of this method.
- The final `return {}` acts as a fallback for any unhandled `Type` values, ensuring a safe empty-string return rather than undefined behavior.

---

## Examples

Below are practical examples illustrating how to use `Element::url()` in different scenarios.

### Example 1: Getting the URL of a Node

```cpp
#include <QDebug>

// Assume Node, Way, Relation and Element classes are properly defined
Node*    osmNode = getNodeById(1234);
Element  element(osmNode);      // Construct Element from a Node pointer

// Retrieve and print the URL
QString nodeUrl = element.url();
if (!nodeUrl.isEmpty()) {
    qDebug() << "OSM Node URL:" << nodeUrl;
// Expected output: "OSM Node URL: https://www.openstreetmap.org/node/1234"
} else {
    qDebug() << "No URL available for this element.";
}
```

### Example 2: Handling a Null Element

```cpp
#include <QDebug>

Element nullElement;            // Default-constructed ⇒ type() == Type::Null
QString url = nullElement.url();

qDebug() << "Null Element URL:" << (url.isEmpty() ? QStringLiteral("<empty>") : url);
// Expected output: "Null Element URL: <empty>"
```

### Example 3: Fetching the URL of a Way

```cpp
#include <QDebug>

Way*     osmWay = getWayById(5678);
Element  wayElement(osmWay);    // Construct Element from a Way pointer

QString wayUrl = wayElement.url();
qDebug() << "OSM Way URL:" << wayUrl;
// Expected output: "OSM Way URL: https://www.openstreetmap.org/way/5678"
```

---

## Notes

- **Implementation Detail**:  
  Internally, this method uses a `switch` statement on the element’s `type()` (an enum `Type` with values `Null`, `Node`, `Way`, `Relation`). Each case delegates to the corresponding object’s `url()` method:
  ```cpp
  switch (type()) {
      case Type::Null:     return {};
      case Type::Node:     return node()->url();
      case Type::Way:      return way()->url();
      case Type::Relation: return relation()->url();
  }
  // Defensive fallback
  return {};
  ```
- **Default-Constructed QString**:  
  The expression `return {};` constructs and returns an empty `QString`.
- **Extensibility**:  
  If new element types are added to the `Type` enum, this switch must be updated accordingly to provide URL support for those new types.
- **Const Correctness**:  
  This method is marked `const`, guaranteeing that it does not modify the state of the `Element` instance.

# appendNodesFromWay

```markdown
# `appendNodesFromWay`

## Overview
`appendNodesFromWay` is a helper utility that appends existing `Node` pointers from a `DataSet` into a provided vector based on an ordered sequence of node identifiers (typically representing the nodes of a way). It efficiently searches the dataset via binary search (relying on the dataset’s node list being sorted) and skips any identifiers that do not have a corresponding node entry.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `dataSet` | `const DataSet &` | A reference to the dataset containing the master list of `Node` objects. The function assumes `dataSet.nodes` is sorted by node ID. |
| `nodes` | `std::vector<const Node*> &` | An output vector that will be appended with pointers to the matching nodes found in `dataSet`. The caller is responsible for managing this vector prior to and after the call. |
| `nodeBegin` | `const Iter &` | An iterator pointing to the beginning of a contiguous range of node IDs (or comparable identifiers) that should be resolved to actual `Node` objects. |
| `nodeEnd` | `const Iter &` | An iterator pointing just past the end of the range of node IDs to resolve. |

## Returns
- **Return Type:** `void`  
- **Description:** This function does not return a value. Instead, it appends pointers to the matching nodes directly into the provided `nodes` vector.

## Exceptions / Errors
- The function does not throw exceptions explicitly.
- It assumes that dereferencing `nodeBegin`/`nodeEnd` is valid and that the node identifiers can be compared with `Node::id`.
- If a node ID from the iterator range is not present in `dataSet.nodes`, the missing ID is silently skipped.

## Examples

### Example 1: Appending nodes from a simple way
```cpp
DataSet dataSet = loadDataSet("example.osm");
std::vector<const Node*> segmentNodes;
auto wayNodeIds = way.getNodeIds(); // returns vector<NodeId>

appendNodesFromWay(dataSet, segmentNodes, wayNodeIds.begin(), wayNodeIds.end());
// `segmentNodes` now contains pointers to the nodes that exist in the dataset.
```

### Example 2: Building a sequence for a path with dynamic resizing
```cpp
std::vector<const Node*> pathNodes;
std::vector<NodeId> pathWayIds = fetchPathNodeIds(pathId);

pathNodes.reserve(10); // initial reservation
appendNodesFromWay(dataSet, pathNodes, pathWayIds.begin(), pathWayIds.end());
// The vector is safely extended with all matching nodes without repeated reallocations.
```

## Notes
- The function pre-reserves space in the destination vector to prevent multiple reallocations (`reserve` with current size + distance between iterators).
- It relies on `dataSet.nodes` being sorted by `Node::id`, leveraging `std::lower_bound` to perform binary search for each ID, resulting in efficient lookups.
- If a node ID cannot be found, it is simply skipped, allowing callers to handle incomplete data gracefully (e.g., when the dataset is partial).
- This function operates purely on pointers, avoiding copying of node data; the lifetime of appended pointers is tied to the lifetime of `dataSet.nodes`.
```

# appendNextPath

```markdown
# `appendNextPath`

## Overview
`appendNextPath` is a helper that extends an existing path by finding the next contiguous way starting from a given node. It scans the remaining candidate ways for one whose endpoints match the current `startNode`, appends its nodes (in the correct direction) to the aggregated path, removes the used way from the candidate list, and returns the new terminal node ID. If no continuation is found, it returns an empty `OSM::Id`.

This function is typically used when reconstructing ordered paths from a pool of way segments, progressively chaining segments together until no further extension exists.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `dataSet` | `const DataSet &` | Reference to the master dataset that contains all `Node` objects. Used by `appendNodesFromWay` to resolve node IDs to actual `Node*`. |
| `nodes` | `std::vector<const Node*> &` | Destination vector that accumulates the ordered `Node` pointers comprising the path. This vector is extended with the nodes of the next way segment. |
| `startNode` | `OSM::Id` | ID of the current path endpoint. The function searches for a way whose first or last node matches this ID. |
| `ways` | `std::vector<const Way*> &` | Mutable list of remaining candidate ways. The function starts searching from the second element, expects each `Way` to already have nodes (asserted), and removes the first matching way upon successfully appending it to the path. |

## Returns
- **Type:** `OSM::Id`
- **Description:** The ID of the last node added to `nodes` (i.e., the far endpoint of the appended way). If no connecting way is found, returns an empty ID (`{}`), signaling that the path cannot be extended further.

## Exceptions / Errors
- The function uses `assert(!(*it)->nodes.empty())` to enforce that each way has at least one node; violation indicates a programming error in the caller.
- No exceptions are thrown directly; however, the correctness depends on `appendNodesFromWay` successfully resolving node IDs from the dataset. Missing nodes are silently skipped by `appendNodesFromWay`, so the caller should be prepared for potential gaps in the resulting path.
- The function assumes `ways` contains at least one element before this function is invoked; otherwise it returns immediately with an empty ID.

## Examples

### Example 1: Extending a path with the next contiguous way
```cpp
DataSet dataset = loadDataSet("route.osm");
std::vector<const Node*> pathNodes;
std::vector<const Way*> remainingWays = fetchWaysForRoute(routeId);

// Assume the first way is already appended and we have its last node as startNode
OSM::Id currentNode = startNode;

while (currentNode != OSM::Id{}) {
    currentNode = appendNextPath(dataset, pathNodes, currentNode, remainingWays);
}
```
In this loop, `appendNextPath` is repeatedly called to append matching way segments until no continuation exists. Each successfully used way is removed from `remainingWays`.

### Example 2: Building a directional path when ways might be reversed
```cpp
std::vector<const Node*> routeNodes;
std::vector<const Way*> segmentPool = fetchUnorderedSegments(routeId);
OSM::Id startNode = entryNodeId;

OSM::Id nextNode = appendNextPath(dataset, routeNodes, startNode, segmentPool);
if (nextNode != OSM::Id{}) {
    // Continue chaining more segments if needed
}
```
This example demonstrates that the function handles both forward and backward alignments by appending nodes from the start-to-end or reverse order, depending on which endpoint matches the `startNode`.

## Notes
- The iteration begins at `std::next(ways.begin())`, implying the caller is responsible for treating the first element specially (e.g., already appended) or intentionally skipping it.
- Because `appendNextPath` removes the used way from `ways`, it mutates the candidate pool, preventing reuse and enabling progress tracking.
- Directionality is handled by checking both the front and back nodes of each `Way`. If the path extends backward, the node list is appended in reverse order via reverse iterators.
- This helper relies on `appendNodesFromWay` to resolve node IDs to pointers using binary search; thus, the dataset’s node list must remain sorted and valid for the lifetime of the operation.
- The returned `OSM::Id` can be used as the `startNode` for the next invocation, enabling iterative path reconstruction.
- If no matching way is found, the empty return value should be treated as completion or a dead-end in the path-building process.
```

# outerPath

# `Element::outerPath`

Retrieves the ordered sequence of outer‐boundary `Node` pointers for an OSM element (`Node`, `Way`, or `Relation`) in a `DataSet`.  
For a **Node**, returns a singleton vector containing that node.  
For a **Way**, returns the vector of its node pointers.  
For a **Relation** tagged as a **multipolygon**, collects all member ways with role `"outer"`, stitches them into a single continuous path (if possible), and returns the combined node sequence.  
In all other cases (null element, non‑multipolygon relation, empty data), returns an empty vector.

---

## Table of Contents

- [Syntax](#syntax)  
- [Parameters](#parameters)  
- [Returns](#returns)  
- [Exceptions / Errors](#exceptions--errors)  
- [Examples](#examples)  
- [Notes](#notes)  

---

## Syntax

```cpp
#include "Element.hpp"

std::vector<const Node*> Element::outerPath(const DataSet &dataSet) const;
```

---

## Parameters

| Name      | Type                   | Description                                                                                                                                          |
|-----------|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `dataSet` | `const DataSet &`      | Reference to the master dataset. Must contain sorted lists of all `Node` and `Way` objects (`dataSet.nodes`, `dataSet.ways` sorted by ID). Used to resolve node IDs into `Node*`. |

---

## Returns

| Type                                 | Description                                                                                                                                                                                      |
|--------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `std::vector<const Node*>`           | - **Node** &rarr; a vector with exactly one `Node*`.  
- **Way** &rarr; the ordered list of its node pointers (via `appendNodesFromWay`).  
- **Relation** (with `type=multipolygon`) &rarr; a stitched sequence of all `"outer"` member ways’ nodes (order determined by `appendNextPath`).  
- Otherwise &rarr; an empty vector.                                                                                                                          |

---

## Exceptions / Errors

- **No C++ exceptions** are thrown by this function.  
- Internally, it uses `assert(!(*it)->nodes.empty())` when stitching relation ways; violating this indicates a programming error (a way without nodes slipped into the `"outer"` list).  
- Missing nodes or ways in the dataset are **silently skipped** by the helper routines (`appendNodesFromWay`, binary searches), possibly resulting in gaps or an incomplete outer path.  
- If the relation is not tagged `type=multipolygon` or contains no valid `"outer"` ways, the function simply returns an empty vector.

---

## Examples

### Example 1: Outer path of a single Node

```cpp
#include "Element.hpp"
#include "DataSet.hpp"

void printNodePath(const Element &elem, const DataSet &ds) {
    if (elem.type() == Element::Type::Node) {
        auto path = elem.outerPath(ds);
        // path.size() == 1, path[0] == elem.node()
        qDebug() << "Single node ID in path:" << path[0]->id;
    }
}
```

### Example 2: Node sequence of a Way

```cpp
#include "Element.hpp"
#include "DataSet.hpp"

void printWayNodes(const Element &elem, const DataSet &ds) {
    if (elem.type() == Element::Type::Way) {
        auto nodes = elem.outerPath(ds);
        qDebug() << "Way has" << nodes.size() << "nodes:";
        for (const auto *n : nodes) {
            qDebug() << " -" << n->id << "(" << n->coordinate() << ")";
        }
    }
}
```

### Example 3: Stitching outer boundary of a multipolygon Relation

```cpp
#include "Element.hpp"
#include "DataSet.hpp"

void printMultipolygonOutline(const Element &elem, const DataSet &ds) {
    // Only relations tagged type=multipolygon will yield an outer path
    if (elem.type() == Element::Type::Relation &&
        elem.tagValue(QLatin1StringView("type")) == QLatin1StringView("multipolygon"))
    {
        auto outer = elem.outerPath(ds);
        if (outer.empty()) {
            qDebug() << "No valid outer ways found or dataset incomplete.";
            return;
        }
        qDebug() << "Multipolygon outer path has" << outer.size() << "nodes:";
        for (const auto *n : outer) {
            qDebug() << "  Node" << n->id << "at" << n->coordinate();
        }
    }
}
```

---

## Notes

1. **Type Dispatch**  
   Internally, `outerPath` switches on `type()`:
   ```cpp
   switch (type()) {
     case Type::Null:   return {};
     case Type::Node:   return { node() };
     case Type::Way:    /* collect via appendNodesFromWay */  
     case Type::Relation:
       /* only if tagValue("type") == "multipolygon" */
   }
   ```
2. **Helper Routines**  
   - **`appendNodesFromWay`**  
     Translates a contiguous range of node IDs from `Way::nodes` into actual `Node*` by binary‐searching `dataSet.nodes`.  
   - **`appendNextPath`**  
     Iteratively finds and appends the next connecting way segment (forward or reversed) to build a continuous outer loop for multipolygons.
3. **Ordering & Stitching**  
   Multipolygon outer members may come in arbitrary order. The algorithm:
   - Collects all `"outer"` ways.
   - Picks one way, appends its nodes.
   - Repeatedly calls `appendNextPath(...)` to extend from its endpoint, erasing each used way.
   - Continues until it loops back to the start node or no continuation is found.
4. **DataSet Requirements**  
   - `dataSet.nodes` and `dataSet.ways` **must** be sorted by their `id` fields to allow efficient `std::lower_bound` lookups.  
   - The lifetime of returned `Node*` pointers is tied to `dataSet`; ensure the dataset outlives any usage of the path vector.
5. **Performance**  
   - Lookup for each node ID is O(log N) via binary search.  
   - Stitching a complex multipolygon with *m* outer ways has roughly O(m² log N) worst‐case due to sequential scans of remaining ways.
6. **Failure Modes**  
   - If any outer way is missing or has no nodes, it is skipped or triggers an `assert` in debug builds.  
   - The final vector may represent a partial or open path if the dataset is incomplete.

---

*End of `Element::outerPath` documentation.*

# recomputeBoundingBox

## `recomputeBoundingBox`

### Overview
`Element::recomputeBoundingBox` recalculates the bounding box of an OSM element (`Way` or `Relation`) using the positional data provided in a `DataSet`. It ensures that each element’s stored bounding box reflects the current positions of its constituent nodes or members. For elements that do not contain positional data (`Null` or `Node`), the method performs no action.

### Parameters
- `const DataSet &dataSet`  
  The dataset containing node entries with their identifiers and coordinates. This dataset is used to look up the coordinates of the nodes referenced by the element’s way or relation members.

### Returns
- `void`  
  This method does not return a value. It updates the internal bounding box of the element as needed.

### Exceptions/Errors
- The method assumes the `dataSet` contains nodes sorted by identifier. If a node referenced by a `Way` or a `Relation` member is missing, that node is silently skipped; the bounding box is computed using only the nodes that were successfully found. There are no explicit exceptions thrown by this method.

### Examples
```cpp
DataSet dataSet = loadDataSet("map.osm");
Element wayElement = dataSet.findElementById(12345);
wayElement.recomputeBoundingBox(dataSet);
// wayElement.way()->bbox now spans the min/max coordinates of all nodes belonging to the way.
```

```cpp
DataSet dataSet = loadDataSet("city.osm");
Element relationElement = dataSet.findElementById(54321);
relationElement.recomputeBoundingBox(dataSet);
// relationElement.relation()->bbox now encloses the bounding boxes of every member element.
```

### Notes
- For `Way` elements, the bounding box is computed by accumulating the coordinates of each node. This relies on a binary search (`std::lower_bound`) through the sorted `dataSet.nodes` to efficiently locate nodes.
- For `Relation` elements, the bounding box is reassembled by invoking `recomputeBoundingBox` recursively on each member and uniting their bounding boxes.
- Elements of type `Null` or `Node` do not modify bounding boxes, so the method simply exits without side effects for those cases.
- The method expects that `DataSet::nodes` is sorted by node identifier; failing to meet this requirement may result in incomplete bounding boxes.
- The bounding box of a `Relation` is reset (`{}`) before processing to ensure it reflects the latest member geometry.

# for_each

```markdown
# `for_each`

## Overview
`for_each` is a utility function that iterates over the contents of a `DataSet`, invoking a user-provided callable for every element that matches the specified iteration flags. It abstracts away manual iteration over nodes, ways, and relations by providing a single entry point for processing each `Element` contained within a `DataSet`.

## Parameters

| Name       | Type                | Description |
|------------|---------------------|-------------|
| `dataSet`  | `const DataSet &`   | A reference to the `DataSet` whose elements should be traversed. The function does not modify the dataset. |
| `func`     | `Func`              | A callable that accepts an `Element` object. This callable is invoked for every selected element in the dataset. `Func` must be invocable with a single `Element` argument (e.g., function pointer, functor, or lambda). |
| `flags`    | `uint8_t`           | Bitmask controlling which element types to visit. Defaults to `IterateAll`. Common flags include `IncludeRelations`, `IncludeWays`, and `IncludeNodes`. Multiple flags can be combined using bitwise OR (`|`). |

## Returns
- **Type**: `void`  
- **Description**: `for_each` does not return a value. It performs the provided callable for each matching element purely via side effects.

## Exceptions/Errors
- This function does not throw exceptions under normal circumstances. However, the callable (`func`) supplied by the caller may throw; such exceptions propagate to the caller of `for_each`.

## Examples

### Example 1: Count all nodes in a dataset
```cpp
uint32_t nodeCount = 0;
for_each(dataSet, [&](const Element &el) {
    if (el.isNode()) {
        ++nodeCount;
    }
}, IncludeNodes);
```
This counts only the nodes in `dataSet` by restricting iteration to `IncludeNodes`.

### Example 2: Print IDs of all relations and ways
```cpp
for_each(dataSet, [](const Element &el) {
    std::cout << "Element ID: " << el.id() << '\n';
}, IncludeRelations | IncludeWays);
```
This iterates through relations and ways (but not nodes) and prints their IDs.

## Notes
- `Element` is a lightweight wrapper that can represent a relation, way, or node. The callable receives this wrapper, allowing it to inspect element type and metadata without the caller managing separate containers.
- The default flag `IterateAll` should include all three element types. Custom flags let you avoid unnecessary processing when only certain kinds of elements are needed.
- Since `func` is invoked by value, make sure to capture or pass data appropriately if the callable relies on external state.
- `for_each` performs linear iteration in the order relations, ways, then nodes. If ordering matters, consider this sequence when composing callbacks.
```

# for_each_member

# `for_each_member`

Iterate over all members of a relation and invoke a user‑provided callable on each referenced element (node, way, or relation) that exists in the dataset.

---

## Overview

The `for_each_member` function template traverses the member list of a given `Relation` object, looks up each member’s ID in the appropriate sorted container within a `DataSet`, and calls the supplied functor on every successfully found member. This provides a convenient, unified way to process nodes, ways, and sub‑relations of an OSM-style relation without manually checking each member’s type or existence in the dataset.

---

## Function Signature

```cpp
template <typename Func>
inline void for_each_member(const DataSet& dataSet,
                            const Relation& rel,
                            Func func);
```

---

## Template Parameters

| Name | Description |
|:----:|:------------|
| `Func` | Type of the callable object. Must be invocable with a single parameter of type `Element`. |

---

## Parameters

| Name       | Type                   | Description |
|:----------:|:-----------------------|:------------|
| `dataSet`  | `const DataSet&`       | Reference to the dataset containing sorted vectors of nodes, ways, and relations. The containers **must** be sorted by `id` for correct lookup using `std::lower_bound`. |
| `rel`      | `const Relation&`      | Reference to the relation whose members will be iterated. Each member has a type (`Type::Node`, `Type::Way`, `Type::Relation`, or `Type::Null`) and an `id`. |
| `func`     | `Func`                 | User‑provided callable that accepts an `Element` object. It will be invoked once for each member found in the dataset. |

---

## Return Value

```cpp
void
```

Nothing is returned. Each successful lookup results in a call to `func(Element(&element))`.

---

## Exceptions

- **User Exceptions**: Any exception thrown by the callable `func` will propagate to the caller.
- **Standard Library**: `std::lower_bound` and vector indexing do not throw when operating on valid containers; no other STL operations here throw exceptions.

No exceptions are explicitly thrown by `for_each_member` itself.

---

## Detailed Behavior

For each member in `rel.members`:

1. **Type Check**  
   - If the member’s `type` is `Type::Null`, it is silently skipped.
2. **Lookup**  
   - Depending on `type`, a binary search (`std::lower_bound`) is performed on the corresponding sorted container:
     - `dataSet.nodes` for `Type::Node`
     - `dataSet.ways` for `Type::Way`
     - `dataSet.relations` for `Type::Relation`
3. **Existence Check**  
   - If a matching ID is found, wrap the element in an `Element` object and invoke `func` on it.
   - If not found, the member is skipped.
4. **Invocation**  
   - Call `func(Element(&(*it)))` for each found element.

This approach has a complexity of _O(M · log N)_, where _M_ is the number of members in the relation and _N_ is the average size of the container being searched.

---

## Usage Examples

### Example 1: Print All Member IDs

```cpp
#include <iostream>

// Assume DataSet, Relation, Element, Type, etc. are defined as in the library.

void print_member_ids(const DataSet& ds, const Relation& rel) {
    for_each_member(ds, rel, [](const Element& el) {
        std::cout << "Found member: " << el.id() 
                  << " (type=" << static_cast<int>(el.type()) << ")\n";
    });
}
```

**What it does**:  
Prints the ID and type of every node, way, and sub‑relation that exists in the dataset for the given relation.

---

### Example 2: Sum Length of All Ways in a Relation

```cpp
#include <iostream>

// A helper to retrieve a way’s length (in meters, for example).
double get_way_length(const Way& way);

// Process all ways in a relation and accumulate total length.
double total_relation_way_length(const DataSet& ds, const Relation& rel) {
    double totalLength = 0.0;

    for_each_member(ds, rel, [&totalLength](const Element& el) {
        if (el.type() == Type::Way) {
            const Way* wayPtr = el.get<Way>();
            if (wayPtr) {
                totalLength += get_way_length(*wayPtr);
            }
        }
    });

    return totalLength;
}

int main() {
    DataSet ds = /* ... load or build dataset ... */;
    Relation rel = /* ... select a relation ... */;
    std::cout << "Total way length: "
              << total_relation_way_length(ds, rel)
              << " meters\n";
    return 0;
}
```

**What it does**:  
Iterates only those members of type `Way`, extracts their lengths, and returns the sum. Other member types are ignored.

---

## Notes & Considerations

- **Sorted Containers Required**  
  The `DataSet`’s `nodes`, `ways`, and `relations` vectors **must** be sorted by `id`. Otherwise, `std::lower_bound` will not reliably find existing members.
- **Skipped Members**  
  Any member whose `id` is not present in the corresponding container is silently skipped.
- **Type Safety**  
  The `Element` wrapper provides a uniform interface. To access the underlying object, use `el.get<Node>()`, `el.get<Way>()`, or `el.get<Relation>()`. Attempting to get the wrong type yields a null pointer.
- **Performance**  
  Each lookup is logarithmic. If you need random access by ID frequently, consider using a hash map or index for _O(1)_ lookups.
- **Thread Safety**  
  This function is thread-safe only if the underlying `DataSet` containers are not modified concurrently. No internal synchronization is provided.
- **Exception Guarantees**  
  The function offers the basic exception safety guarantee: if `func` throws, the exception propagates and no further members are processed.

---

By encapsulating the iteration, lookup, and invocation logic in one utility, `for_each_member` simplifies working with composite OSM relations and helps eliminate boilerplate code.