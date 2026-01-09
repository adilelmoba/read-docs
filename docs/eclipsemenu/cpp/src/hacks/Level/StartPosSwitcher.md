# addObject

# `addObject`

```cpp
void addObject(GameObject* object);
```

---

## Overview

`addObject` is a member function of the play‐field layer (e.g., `PlayLayer` subclass) that integrates a newly created or spawned `GameObject` into the current scene. In addition to the generic insertion logic provided by the base class, this override specifically tracks “start‐position” objects (those whose `m_objectID` equals `31`) by casting them to `StartPosObject*` and storing them in a dedicated list for later processing (e.g., pathfinding initialization, spawn‐point registration).

---

## Parameters

| Name     | Type            | Description                                                                                   |
|----------|-----------------|-----------------------------------------------------------------------------------------------|
| `object` | `GameObject*`   | Pointer to the game object being added to the scene. Must not be `nullptr`.                  |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `void`      | This function does not return a value.    |

---

## Exceptions / Errors

- **Null Pointer**  
  - If `object` is `nullptr`, behavior is undefined. It is recommended to validate or assert before calling `addObject`.
- **Invalid Casting**  
  - If `object->m_objectID == 31` but the actual runtime type of `object` does not derive from `StartPosObject`, the `static_cast<StartPosObject*>` leads to undefined behavior. Ensure that any object with ID `31` truly is a `StartPosObject`.

---

## Examples

### 1. Adding a Generic GameObject

```cpp
// Somewhere in your game initialization or spawn code...
GameObject* enemy = new EnemyObject(/* parameters */);
playLayer->addObject(enemy);
// enemy is now part of the scene but not in startPosObjects,
// since enemy->m_objectID != 31 by design.
```

### 2. Adding a Start-Position Object

```cpp
// Create a new start‐position marker. Its m_objectID must be set to 31.
StartPosObject* spawnPoint = new StartPosObject();
spawnPoint->m_objectID = 31;

// When added, it will be tracked in startPosObjects for pathing/spawn logic.
playLayer->addObject(spawnPoint);

// Later on, you can retrieve all start-pos objects:
auto& spawnPoints = playLayer->getStartPosObjects();
for (StartPosObject* sp : spawnPoints) {
    // Initialize or register spawn point in game systems
    sp->initializeSpawnZone();
}
```

---

## Notes

- **Base-class Invocation**  
  The first line calls `PlayLayer::addObject(object)`, ensuring that all generic insertion logic (render lists, collision registries, update queues, etc.) is executed before any subclass-specific behavior.
- **Object ID Contract**  
  The code relies on a convention: any object with `m_objectID == 31` must be a `StartPosObject`. Violating this contract can lead to invalid casts.
- **Lifetime Management**  
  This function does _not_ take ownership of the `GameObject*`. It is the caller’s responsibility to manage object lifetimes (via smart pointers, object pools, or manual `delete`), ensuring no memory leaks or use-after-free errors.
- **Thread Safety**  
  If your game engine updates or renders objects on multiple threads, be sure to synchronize access to `startPosObjects` (e.g., with mutexes) or perform all modifications on the main thread.
- **Extensibility**  
  To add support for additional special‐case IDs, extend the conditional logic or replace it with a registration system (e.g., a map from ID → handler function).

---

*End of Documentation*

# create

# `StartposSwitcherNode::create`

---

## Overview

The static `create` function is a factory method that instantiates a new `StartposSwitcherNode`, initializes it with the provided `PlayLayer`, and returns an autoreleased pointer if initialization succeeds. If initialization fails, the newly allocated object is safely deleted and `nullptr` is returned. This pattern ensures proper memory management in a Cocos2d-x environment.

---

## Signature

```cpp
static StartposSwitcherNode* create(PlayLayer* playLayer);
```

---

## Parameters

| Name        | Type           | Description                                                                                       |
|-------------|----------------|---------------------------------------------------------------------------------------------------|
| `playLayer` | `PlayLayer*`   | A pointer to the `PlayLayer` instance that the `StartposSwitcherNode` will be initialized with.  |

---

## Returns

| Type                       | Description                                                                                               |
|----------------------------|-----------------------------------------------------------------------------------------------------------|
| `StartposSwitcherNode*`    | A pointer to the newly created and initialized `StartposSwitcherNode` (autoreleased). <br>Returns `nullptr` if initialization fails. |

---

## Errors / Exceptions

- This function does **not** throw C++ exceptions.
- If `init(playLayer)` returns `false`, the function deletes the partially constructed object and returns `nullptr`.  
- The caller must always check the return value for `nullptr` before using the returned pointer.

---

## Examples

### Example 1: Basic Creation and Usage

```cpp
#include "StartposSwitcherNode.h"
#include "PlayLayer.h"

void setupSwitcherNode(PlayLayer* layer) {
    // Attempt to create the switcher node:
    StartposSwitcherNode* switcher = StartposSwitcherNode::create(layer);
    if (switcher) {
        // Successfully created; add to the scene graph
        layer->addChild(switcher);
    } else {
        // Handle initialization failure (e.g., log an error)
        CCLOG("Failed to initialize StartposSwitcherNode");
    }
}
```

### Example 2: Immediate Configuration after Creation

```cpp
#include "StartposSwitcherNode.h"
#include "PlayLayer.h"

void configureSwitcher(PlayLayer* layer) {
    auto switcher = StartposSwitcherNode::create(layer);
    if (!switcher) {
        CCLOGERROR("StartposSwitcherNode creation failed; cannot configure");
        return;
    }

    // Example configuration calls (hypothetical API):
    switcher->setSwitchInterval(5.0f);
    switcher->setStartPositions({ Vec2(0, 0), Vec2(100, 0), Vec2(200, 0) });

    layer->addChild(switcher);
}
```

---

## Notes

- **Cocos2d-x Memory Management**  
  The returned node is autoreleased. It will be released automatically at the end of the current frame unless retained elsewhere via `retain()`.
  
- **Initialization Pattern**  
  This method follows the two-step initialization pattern commonly used in Cocos2d-x:
  1. **Allocation**: `new StartposSwitcherNode`
  2. **Initialization**: `init(playLayer)`  
  Failure in either step results in a clean deletion and a `nullptr` return.

- **Thread Safety**  
  As with most Cocos2d-x node creation methods, `create()` should be called on the main (rendering) thread.

- **Ownership**  
  After obtaining the pointer, you may call `retain()` if you need to keep the node around beyond its autorelease scope. Don’t forget to balance with a `release()` when done.

---

*End of Documentation*

# createObjectsFromSetupFinished

```markdown
# `createObjectsFromSetupFinished`

---

## Overview

`createObjectsFromSetupFinished` is a protected (or virtual override) member function designed to run immediately after the base `PlayLayer` (or your custom game‐play layer) finishes spawning and setting up all in‑game objects. Its primary responsibilities are:

1. **Sort** the available start‐position objects (`startPosObjects`) by their X coordinate.
2. **Determine** which start‐position object is currently selected (`m_startPosObject`) and store its index in `currentStartPosIndex`.
3. **Mark** the level as fully loaded (`levelFinishedLoading = true`).
4. **Create** and **attach** a `StartposSwitcherNode` UI widget to the game’s UI layer so that the player can switch between spawn points at runtime.

If there are no start‑position objects found or the switcher node fails to initialize, the function simply returns early—no exceptions are thrown.

---

## Method Signature

```cpp
void createObjectsFromSetupFinished();
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
| :-------: | :--: | :---------- |
| —         | —    | None         |

---

## Return Type

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Handling

- **No exceptions are thrown.**  
- **Early exit conditions**:
  - If `startPosObjects` is empty, the method returns immediately.
  - If `StartposSwitcherNode::create(this)` fails (returns `nullptr`), the method returns immediately.
- Safe‑guards are in place to prevent null‑dereferences, so this function will not crash your game layer when UI layers or start positions are missing.

---

## Detailed Behavior

| Step | Description |
| :--: | ----------- |
| 1.   | Call the base implementation: `PlayLayer::createObjectsFromSetupFinished()`. |
| 2.   | If `startPosObjects.empty()`, **return** early. |
| 3.   | **Sort** `startPosObjects` by each object’s `getPositionX()` in ascending order (uses C++20 `<ranges>`). |
| 4.   | Initialize `currentStartPosIndex` to `-1`. |
| 5.   | If `m_startPosObject` is non‑null, find its position in `startPosObjects` and set `currentStartPosIndex` accordingly. |
| 6.   | Set `levelFinishedLoading = true`. |
| 7.   | Create a new `StartposSwitcherNode` via `StartposSwitcherNode::create(this)`. Return early if creation fails. |
| 8.   | Assign the node an ID (`"startpos-switcher"_spr`). |
| 9.   | Attach the switcher to the Eclipse UI layer if available; otherwise, attach it to the fallback `m_uiLayer`, all with z‑order `1000`. |

---

## Usage Examples

### Example 1: Default Invocation in a Custom Play Layer

In most cases, you’ll override this method in your own play layer. Don’t forget to call the base version to preserve internal behavior:

```cpp
class CustomPlayLayer : public PlayLayer {
public:
    static CustomPlayLayer* create() {
        auto ret = new CustomPlayLayer();
        if (ret && ret->initWithLevel(/* level info */)) {
            ret->autorelease();
            return ret;
        }
        CC_SAFE_DELETE(ret);
        return nullptr;
    }

protected:
    void createObjectsFromSetupFinished() override {
        // 1. Let the base class do its thing:
        PlayLayer::createObjectsFromSetupFinished();

        // 2. Add your custom setup logic if needed:
        if (this->currentStartPosIndex >= 0) {
            CCLOG("Spawn point index: %d", this->currentStartPosIndex);
        }
    }
};
```

### Example 2: Checking `levelFinishedLoading` Before Player Spawn

You might want to delay player activation until the level and UI switcher are fully ready:

```cpp
void GameScene::update(float dt) {
    // Assume _playLayer is your instantiated PlayLayer subclass
    if (_playLayer->levelFinishedLoading && !_playerSpawned) {
        _playerSpawned = true;
        int32_t idx = _playLayer->currentStartPosIndex;
        if (idx < 0) {
            idx = 0; // Fallback to first start pos
        }
        auto spawnObj = _playLayer->startPosObjects[idx];
        _player->setPosition(spawnObj->getPosition());
        this->addChild(_player);
    }
}
```

---

## Notes and Considerations

- **C++20 Ranges**: This implementation leverages `<ranges>` algorithms (`std::ranges::sort` and `std::ranges::find`). Make sure your compiler is set to at least C++20.
- **String Literal `_spr`**: The code uses a custom user‐literal (`"startpos-switcher"_spr`) for efficient string or `String` creation. Ensure you have the proper literal operator defined (e.g., in your utility headers).
- **UI Layer Fallback**: The function first tries to attach the switcher to the “Eclipse” UI layer (`utils::getEclipseUILayer()`). If that fails, it falls back to `m_uiLayer`, which is assumed to always exist in a typical scene.
- **Z‑Order**: Both attachments use z‑order `1000` to keep the switcher node rendered on top of most other UI elements.
- **Thread Safety**: This method should be called on the main/UI thread after the level data has been fully loaded and parsed.
- **Extensibility**: You can subclass or modify `StartposSwitcherNode` if you need custom drawing, animations, or input handling for your spawn‑point selector.

---

*Document Version 1.0 • Last Updated: 2023-11-02*
```

# getId

# `getId`

```cpp
[[nodiscard]] const char* getId() const override { return "StartPos Switcher"; }
```

---

## Overview

The `getId` method provides a unique, human‑readable identifier for the concrete implementation of a switcher component. It overrides a virtual function in the base class and returns a null‑terminated string literal that describes this particular switcher: `"StartPos Switcher"`. The method is marked `[[nodiscard]]` to encourage callers not to ignore the returned identifier.

---

## Signature

| Specifier / Attribute | Return Type | Method | Qualifiers     |
|:----------------------|:------------|:-------|:---------------|
| `[[nodiscard]]`       | `const char*` | `getId()` | `const override` |

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| —    | —    | No parameters are required. |

---

## Returns

| Type         | Description                                                  |
|:-------------|:-------------------------------------------------------------|
| `const char*`| A pointer to a static, null‑terminated string literal: <br>`"StartPos Switcher"`. <br>This pointer remains valid for the program’s lifetime. |

---

## Exceptions / Error Handling

`getId()` is guaranteed **not** to throw any exceptions. It always returns a valid string literal and does no heap allocations, so there are no runtime errors associated with this call.

---

## Examples

Below are two practical usage scenarios showing how to retrieve and use the switcher ID in a client context.

### Example 1: Simple Logging

```cpp
#include <iostream>

// Assume SwitcherBase is the base interface that declares virtual getId()
void logSwitcherId(const SwitcherBase& switcher) {
    std::cout << "Switcher ID: " << switcher.getId() << std::endl;
}

int main() {
    StartPosSwitcher startPosSwitcher;
    logSwitcherId(startPosSwitcher);
    // Output:
    // Switcher ID: StartPos Switcher
    return 0;
}
```

### Example 2: Type‑Based Dispatch

```cpp
#include <iostream>
#include <vector>
#include <cstring>

// Given several switchers in a collection, find and handle the StartPos Switcher
void processAllSwitchers(const std::vector<SwitcherBase*>& switchers) {
    for (auto* sw : switchers) {
        if (std::strcmp(sw->getId(), "StartPos Switcher") == 0) {
            std::cout << "Found StartPos Switcher – applying start position logic.\n";
            // ... invoke specific logic for StartPosSwitcher ...
        } else {
            std::cout << "Other switcher encountered: " << sw->getId() << "\n";
        }
    }
}

int main() {
    StartPosSwitcher startPos;
    SomeOtherSwitcher other;
    std::vector<SwitcherBase*> all = { &startPos, &other };

    processAllSwitchers(all);
    return 0;
}
```

---

## Notes

- **Static Storage**  
  The returned C‑string is a compile‑time literal stored in read‑only memory. It is never deallocated and remains valid for the entire lifetime of the program.

- **`[[nodiscard]]`**  
  The attribute warns the caller if the return value is discarded. This helps avoid silent bugs if the switcher’s ID is inadvertently ignored.

- **`override`**  
  Indicates that this method overrides a virtual function in the base class. The compiler will emit an error if the base signature changes or if no suitable base method exists.

- **Thread‑Safety**  
  Accessing a string literal is inherently thread‑safe; multiple threads may call `getId()` concurrently without synchronization.

- **No Ownership Transfer**  
  Do **not** attempt to `delete` or `free` the returned pointer. It is not heap‑allocated.

---

*End of Documentation for `getId`*

# init

# `StartposSwitcherNode::init`

Initializes the **Start Position Switcher** UI component for a given play layer. This setup includes “previous”/“next” arrow buttons, a label displaying the current start‑position index, and visual styling (scale, color, opacity). Finally, it schedules an update loop to handle user interaction.

```cpp
bool StartposSwitcherNode::init(PlayLayer* playLayer) {
    if (!CCMenu::init()) return false;

    m_playLayer = playLayer;

    // Create "previous" arrow button
    m_previous = CCMenuItemSpriteExtra::create(
        cocos2d::CCSprite::createWithSpriteFrameName("GJ_arrow_02_001.png"),
        this, menu_selector(StartposSwitcherNode::onPrevious)
    );
    m_previous->setID("arrow-previous");

    // Create "next" arrow button (flipped horizontally)
    auto* sprite = cocos2d::CCSprite::createWithSpriteFrameName("GJ_arrow_02_001.png");
    m_next = CCMenuItemSpriteExtra::create(sprite, this, menu_selector(StartposSwitcherNode::onNext));
    sprite->setFlipX(true);
    m_next->setID("arrow-next");

    // Create label showing "current / total" start positions
    m_labelText = fmt::format("{}/{}", currentStartPosIndex + 1, startPosObjects.size());
    m_label = cocos2d::CCLabelBMFont::create(m_labelText.c_str(), "bigFont.fnt");
    m_label->setID("label");

    // Position the buttons and label horizontally
    m_previous->setPosition(-65.0f, 0.0f);
    m_next->setPosition( 65.0f, 0.0f);
    m_label->setPosition( 0.0f, 0.0f);

    // Fetch scale from config, position at bottom‑center
    auto scale   = config::get<float>("label.startpos_switcher.scale", 0.7f);
    auto winSize = utils::get<cocos2d::CCDirector>()->getWinSize();
    this->setPosition(winSize.width * 0.5f, 30.0f * scale);
    this->setAnchorPoint({0.0f, 0.0f});

    // Add children to the menu (self)
    this->addChild(m_previous);
    this->addChild(m_next);
    this->addChild(m_label);

    // Apply color, opacity and button‐visibility from config
    auto color   = config::get<gui::Color>("label.startpos_switcher.color", gui::Color(1.f,1.f,1.f,0.6f));
    auto buttons = config::get<bool>("label.startpos_switcher.buttons", true);

    this->setScale(scale);
    m_label->setColor(color.toCCColor3B());
    this->setOpacity(static_cast<GLubyte>(color.a * 255));
    m_previous->setVisible(buttons);
    m_next->setVisible(buttons);

    // Start the per-frame update loop
    this->schedule(schedule_selector(StartposSwitcherNode::update), 0.0f);

    return true;
}
```

---

## Overview

The `init` method prepares the **StartposSwitcherNode** by:

1. Initializing its base class (`CCMenu`).
2. Storing a reference to the target `PlayLayer`.
3. Creating and positioning “previous”/“next” arrow buttons.
4. Generating a bitmap label that displays the current start‑position index vs. the total.
5. Applying visual configurations (scale, color, opacity, button visibility) via a global `config`.
6. Scheduling an update loop to handle enabling/disabling and user input callbacks.

---

## Parameters

| Name        | Type         | Description                                                            |
|-------------|--------------|------------------------------------------------------------------------|
| `playLayer` | `PlayLayer*` | Pointer to the play layer whose start positions will be switched.      |

---

## Returns

| Return Type | Description                                                                                               |
|-------------|-----------------------------------------------------------------------------------------------------------|
| `bool`      | `true` if initialization succeeds; `false` if the base `CCMenu::init()` call fails. |

---

## Errors / Exceptions

- **Failure Return**  
  Returns `false` if `CCMenu::init()` fails.
- **Resource Loading**  
  - If the sprite frame `"GJ_arrow_02_001.png"` is missing, `createWithSpriteFrameName` returns `nullptr` → potential crash.
  - If the BMFont `"bigFont.fnt"` isn’t loaded, `CCLabelBMFont::create` returns `nullptr` → potential crash.
- **Null Dereferences**  
  Ensure all required assets are preloaded into the sprite‑frame cache and font cache before calling `init()`.

---

## Examples

### Example 1: Basic Initialization in a Play Layer

```cpp
// Inside your PlayLayer class:
void PlayLayer::onEnter() {
    CCMenu::onEnter();

    auto switcher = StartposSwitcherNode::create(this);
    if (!switcher) {
        CCLOG("StartposSwitcherNode::init failed");
        return;
    }

    // Add the switcher to the scene (UI layer)
    this->addChild(switcher, 1000); // use a suitable z‑order for UI
}
```

### Example 2: Customizing Appearance via Configuration

```cpp
// 1) Set up custom visuals BEFORE creating the switcher:
config::set<float>("label.startpos_switcher.scale", 1.0f);
config::set<gui::Color>("label.startpos_switcher.color", gui::Color(0.2f, 0.8f, 0.2f, 0.9f));
config::set<bool>("label.startpos_switcher.buttons", false);

// 2) Initialize and add to your PlayLayer:
auto myPlayLayer = getCurrentPlayLayer();
auto customSwitcher = StartposSwitcherNode::create(myPlayLayer);
if (customSwitcher) {
    myPlayLayer->addChild(customSwitcher, kUIZOrder);
}
```

---

## Notes & Considerations

- **Asset Preloading**:  
  Load your sprite frames (`.png` + `.plist`) and BMFont files before calling `init()`.  
- **Configuration Keys**:  
  | Key                                 | Type     | Default                    |
  |-------------------------------------|----------|----------------------------|
  | `label.startpos_switcher.scale`     | `float`  | `0.7f`                     |
  | `label.startpos_switcher.color`     | `gui::Color` | `(1.0f,1.0f,1.0f,0.6f)` |
  | `label.startpos_switcher.buttons`   | `bool`   | `true`                     |
- **Update Loop**:  
  The scheduled `update(float)` callback is responsible for enabling/disabling the arrows when at the first/last start position and refreshing the label text if `currentStartPosIndex` changes.
- **Z‑Ordering**:  
  Place the switcher at a high z‑order (e.g., UI layer) to ensure it remains above gameplay elements.
- **Memory Management**:  
  This node inherits from `CCMenu`; adding it to the scene graph manages its lifecycle automatically. Remove or unschedule it when no longer needed.

# init

```markdown
# `init`

---

## Overview

Initializes the play layer for a Geometry Dash–style game level. This override of `PlayLayer::init` resets internal loading flags and any previously stored start-position objects, then delegates the remainder of the setup to the base class. It must be called before the layer is used to run, render, or replay a level.

---

## Method Signature

```cpp
bool init(GJGameLevel* level, bool useReplay, bool dontCreateObjects);
```

---

## Parameters

| Name                | Type               | Description                                                                                                 |
| ------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------- |
| `level`             | `GJGameLevel*`     | Pointer to the game‐level object containing all metadata, objects, and configuration for the level.         |
| `useReplay`         | `bool`             | If `true`, the layer will load the level from a replay file (bypassing live-play object creation logic).   |
| `dontCreateObjects` | `bool`             | If `true`, the layer will skip instantiating level objects (for example, when only inspecting the layout).  |

---

## Returns

| Return Type | Description                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------- |
| `bool`      | `true` if initialization (including the base-class `PlayLayer::init`) succeeds; otherwise `false`.   |

---

## Exceptions / Errors

This method does not throw C++ exceptions. Instead:

- If `level == nullptr`, behavior is undefined (likely a crash).  
- If the base-class initialization `PlayLayer::init(...)` fails, this method returns `false` and the layer should not be used.

---

## Examples

### Example 1: Basic Level Initialization

```cpp
// Assume 'levelData' is a valid pointer to a loaded GJGameLevel
GJGameLevel* levelData = GJGameLevel::createWithID(1234);
auto playLayer = new MyCustomPlayLayer();  // MyCustomPlayLayer inherits PlayLayer

// Initialize for a fresh live play session (no replay, create all objects).
if (playLayer->init(levelData, /*useReplay=*/false, /*dontCreateObjects=*/false)) {
    // The layer is fully initialized—schedule it in your scene or director.
    Director::getInstance()->replaceScene(playLayer);
} else {
    CCLOG("Failed to initialize play layer for level %d", levelData->getLevelID());
    delete playLayer;
}
```

### Example 2: Loading from a Replay Without Creating Objects

```cpp
// Suppose we have a replay file and want to inspect its data without spawning game objects:
GJGameLevel* levelData = ReplayManager::getInstance()->loadReplay("replay123.dat");
auto playLayer = MyCustomPlayLayer::create();

// Initialize the layer in replay mode; skip normal object instantiation.
// This is useful for replay‐only viewers or automated testing.
if (playLayer->init(levelData, /*useReplay=*/true, /*dontCreateObjects=*/true)) {
    // Now the layer will play back the recorded inputs without re-creating spikes, portals, etc.
    this->addChild(playLayer);
} else {
    CCLOG("Replay initialization failed.");
}
```

---

## Notes

- **Resetting State**  
  Before delegating to `PlayLayer::init`, this override sets `levelFinishedLoading = false` and clears `startPosObjects` to ensure no stale state from a prior session remains.

- **Delegation to Base Class**  
  The final `return PlayLayer::init(level, useReplay, dontCreateObjects);` is critical. All core loading, object creation, and event registration happen in the base implementation.

- **Lifecycle**  
  In a typical Cocos2d-x workflow, you may combine `init(...)` with a static `create(...)` factory. Make sure you always call `init()` (or `initWith…()`) before using the layer.

- **Thread Safety**  
  This method is not thread-safe. Always call it from the main (render) thread.

- **Error Handling**  
  A `false` return value indicates a failure in the base-layer’s initialization logic. Always check the return value before proceeding.

---

*Document generated by the Engineering Documentation Team.*  
```

# onNext

```markdown
## `onNext`

### Overview
The `onNext` method is an event callback typically bound to a “Next” button or menu item in a Cocos2d-x-based UI. When invoked, it advances the current start position index by one and delegates to the `StartPosSwitcher::pickStartPos` static function to update the play layer to the next starting position.

---

### Method Signature
```cpp
void onNext(CCObject* sender);
```

---

## Parameters

| Name     | Type          | Description                                                                                  |
|----------|---------------|----------------------------------------------------------------------------------------------|
| `sender` | `CCObject*`   | Pointer to the object (e.g., a button or menu item) that triggered this callback.            |

---

## Returns

`void`  
This method does not return a value. Its sole purpose is to trigger the transition to the next start position via `StartPosSwitcher`.

---

## Exceptions / Error Handling

- **Null pointer dereference**  
  If either `m_playLayer` (presumed to be a valid `CCNode`‑derived pointer in the enclosing class) or `sender` is `nullptr`, undefined behavior may occur.
- **Out‑of‑range index**  
  Depending on the implementation of `StartPosSwitcher::pickStartPos`, passing an index beyond the available start positions may:
  - Wrap around internally (common approach).
  - Clamp to the last valid index.
  - Assert or log an error.

Ensure that `m_playLayer` is properly initialized and that `StartPosSwitcher` guards against invalid indices.

---

## Examples

### Example 1: Binding to a MenuItem in Cocos2d-x
```cpp
// Assume this code resides inside a Cocos2d-x Layer subclass:

// 1. Create a “Next” menu item.
auto nextItem = MenuItemImage::create(
    "next_normal.png",
    "next_selected.png",
    CC_CALLBACK_1(YourLayer::onNext, this)
);

// 2. Position and add to a menu.
nextItem->setPosition(Vec2(300, 50));
auto menu = Menu::create(nextItem, nullptr);
menu->setPosition(Vec2::ZERO);
this->addChild(menu);

// 3. Member variables should include:
//    CCNode* m_playLayer; int currentStartPosIndex;
```

### Example 2: Manual Invocation (e.g., Automated Testing)
```cpp
// Create a dummy button (or any CCObject-derived instance).
CCObject* dummySender = new CCObject();

// Simulate pressing “Next” in a unit test or custom logic.
yourLayerInstance->onNext(dummySender);

// Clean up if necessary.
dummySender->release();
```

---

## Notes

- **Index Management**  
  The incrementation (`currentStartPosIndex + 1`) happens here, but wrapping or clamping logic is typically implemented inside `StartPosSwitcher::pickStartPos`.
- **Extensibility**  
  To add custom behavior (e.g., playing a sound or animation on advancing), override `onNext` in a subclass and call the base implementation:
  ```cpp
  void MyLayer::onNext(CCObject* sender) {
      // Custom pre‑transition logic
      playClickSound();
  
      // Advance start position
      YourBaseLayer::onNext(sender);
  
      // Custom post‑transition logic
      fadeInNextPositionIndicator();
  }
  ```
- **Threading**  
  This method is designed to be called on the main (render) thread as part of the Cocos2d-x event dispatch system.
- **Null-Checks**  
  It is good practice to assert or guard against `m_playLayer == nullptr` before invoking `pickStartPos` to prevent runtime crashes.

---
```

# onPrevious

# `onPrevious`

```cpp
void onPrevious(CCObject* sender)```

---

## Overview

`onPrevious` is a user‐interface callback that moves the current play layer’s “start position” selection one step backward. When invoked (for example, by pressing a “Previous” button), it decrements the global or member index (`currentStartPosIndex`) and delegates the actual switching logic to `StartPosSwitcher::pickStartPos`.  

This method is typically used in Cocos2d‑x scenes or layers to allow the player to cycle through predefined starting positions in a game or simulation.

---

## Parameters

| Name    | Type         | Description                                                                 |
| ------- | ------------ | --------------------------------------------------------------------------- |
| sender  | `CCObject*`  | The object that triggered the callback (usually a `CCMenuItem`, button, or other UI control). |

---

## Returns

`void` — This method does not return a value.

---

## Exceptions / Errors

- **Null play layer**  
  If `m_playLayer` is `nullptr`, invoking this method will result in undefined behavior (most likely a crash). Ensure `m_playLayer` is valid before calling.
- **Invalid index**  
  If `currentStartPosIndex - 1` falls outside the valid range, it is the responsibility of `StartPosSwitcher::pickStartPos` to clamp or wrap the index. Otherwise, selecting an out‑of‑range start position may lead to unexpected behavior.

---

## Examples

### 1. Wiring up a “Previous” button in your scene

```cpp
// In your scene or layer initialization:
auto prevItem = CCMenuItemImage::create(
    "prev_normal.png",
    "prev_selected.png",
    this,
    menu_selector(MyPlayScene::onPrevious)
);
prevItem->setPosition( Vec2(50, 50) );

auto menu = CCMenu::create(prevItem, nullptr);
menu->setPosition( Vec2::ZERO );
this->addChild(menu);
```

### 2. Programmatically cycling to the previous start position

```cpp
// Elsewhere in your code, you can simulate a click or directly invoke:
this->onPrevious(nullptr);
// This will move to the previous start position without an actual UI event.
```

### 3. Handling a swipe‑left gesture to go to the previous start position

```cpp
bool MyPlayLayer::ccTouchBegan(CCTouch* touch, CCEvent* event) {
    if (isSwipeLeft(touch)) {
        this->onPrevious(this);
        return true;
    }
    return false;
}
```

---

## Notes

- **Thin wrapper**  
  `onPrevious` simply decrements `currentStartPosIndex` by one and calls `StartPosSwitcher::pickStartPos`. All boundary checks (e.g., wrapping from index 0 to the last index) should be handled inside `pickStartPos`.
- **Member variables**  
  Make sure that both `m_playLayer` and `currentStartPosIndex` are properly initialized prior to invoking this method.
- **Include dependencies**  
  ```cpp
  #include "StartPosSwitcher.h"
  #include "MyPlayLayer.h"   // defines m_playLayer
  ```
- **Threading**  
  This callback is intended to run on the main (UI) thread. Avoid calling it from worker threads unless you synchronize with the main loop.

---

*Generated by your friendly neighborhood documentation bot.*

# pickStartPos

# `pickStartPos` Function Reference

---

## Overview

`pickStartPos` is a static utility function used within the context of a `PlayLayer` (for example, in a level editor or game-play layer) to cycle or select a specific start‐position object for testing or practicing a level. Depending on the given index, it will:

1. **Validate** the index against the available start‐position objects.
2. **Update** the global/current start‐position index.
3. **Optionally delay** the switch to provide a smooth transition effect.
4. **Reset** the level (either from the start or from a checkpoint) in the chosen mode.
5. **Start** the level’s music and update the on‐screen “test mode” indicator.

---

## Function Signature

```cpp
static void pickStartPos(PlayLayer* playLayer, int32_t index);
```

---

## Parameters

| Name        | Type        | Description                                                                                      |
| ----------- | ----------- | ------------------------------------------------------------------------------------------------ |
| `playLayer` | `PlayLayer*`| Pointer to the current `PlayLayer` instance. Must be a valid, initialized layer.                |
| `index`     | `int32_t`   | The desired start‐position index:<br/>• `index >= 0` &leads; select that position in the list.<br/>• `index == -1` → disable test mode (no start‐position object).<br/>• Values outside `[-1, count-1]` wrap around to the other end. |

---

## Return Value

```cpp
void
```

This function does **not** return a value. All actions are performed directly on the provided `PlayLayer` and on static/global state.

---

## Behavior & Side Effects

1. **Early Exit**  
   If no start‐position objects are registered or the level is not yet fully loaded, the function immediately returns without doing anything.
2. **Index Clamping/Wrapping**  
   - If `index` ≥ `count` (number of registered start positions), it becomes `-1`.  
   - If `index` < `-1`, it wraps to `count - 1`.
3. **State Update**  
   Updates the global `currentStartPosIndex` to the (possibly clamped or wrapped) `index`.
4. **Switch Function**  
   Constructs a lambda `func` to:
   - Clear any existing checkpoint.
   - Assign the new start‐position object (or `nullptr` if `index == -1`).
   - Toggle **test mode** based on `index >= 0`.
   - Reset the level either from the start or from current checkpoint depending on practice/test mode.
   - Restart music and refresh the on‐screen test‐mode indicator.
5. **Delayed Execution**  
   Reads an optional delay from configuration (`level.startpos_switcher.delay`).  
   - If `delay <= 0.0f`, `func` is executed immediately.  
   - Otherwise, schedules `func` to run after the given delay using Cocos2d’s action system.  
   - Any previously pending switch‐action is canceled before scheduling the new one.

---

## Exceptions / Errors

- **Null Pointer**  
  Passing a null `playLayer` will lead to undefined behavior (likely a crash). Always ensure `playLayer` is valid.
- **No Throws**  
  This function does not throw C++ exceptions. Runtime errors (e.g., bad Cocos2d actions) are not explicitly caught.
- **Invalid Configuration Key**  
  If the config key `level.startpos_switcher.delay` is missing or of the wrong type, the default delay of `0.0f` is used.

---

## Examples

### Example 1: Switch to Next Start Position
Cycle forward through available start positions (wrapping around to “test disabled” when past the last).
```cpp
// Assume these are in some update callback or UI button handler:
extern int32_t currentStartPosIndex;

void onNextStartPosButton(PlayLayer* layer) {
    // Move to the next index
    int32_t nextIndex = currentStartPosIndex + 1;
    pickStartPos(layer, nextIndex);
}
```

### Example 2: Immediately Disable Test Mode
Force disabling the test mode and return to normal play start.
```cpp
void onDisableTestMode(PlayLayer* layer) {
    // -1 is the convention for “no start position / test mode off”
    pickStartPos(layer, -1);
}
```

### Example 3: Jump Directly to a Specific Spawn (e.g., second start position)
```cpp
void onSelectSecondSpawn(PlayLayer* layer) {
    // Directly pick the start position at index 1
    pickStartPos(layer, 1);
}
```

---

## Notes & Implementation Details

- **Global State Dependencies**  
  - `startPosObjects` (a `std::vector` or similar) holds all the possible start‐position nodes.  
  - `levelFinishedLoading` is a flag indicating that the level’s objects are fully initialized.  
  - `currentStartPosIndex` is a static/global variable tracking the currently selected start position.
- **Configuration Key**  
  - `level.startpos_switcher.delay` (float, seconds) controls how long to wait before actually switching.
  - A zero or negative value causes an immediate switch.
- **Action Lifecycle**  
  - If a delayed switch is already pending (`startPosSwitcherSequence != nullptr`), it is canceled to prevent multiple queued switches.
  - Uses `cocos2d::CCSequence` and `geode::cocos::CallFuncExt` for cross‐framework compatibility.
- **Mode Transitions**  
  - `m_isTestMode` is set to `true` when selecting an index ≥ 0.  
  - `m_isPracticeMode` (a separate flag) dictates whether `resetLevelFromStart()` or `resetLevel()` is called.
- **Music & UI Refresh**  
  - After resetting the level, music is (re)started with `startMusic()`.  
  - The on‐screen “test mode” label is updated via `updateTestModeLabel()`.

---

*This documentation was generated to aid developers integrating or extending the start‐position switching mechanism within a Cocos2d‐based `PlayLayer`. Adjust indices and configuration according to your project’s conventions.*

# resetLevel

# `resetLevel()`

---

## Overview

`resetLevel()` is an override of the base `PlayLayer::resetLevel()` function that integrates with a **start‑position switcher** plugin/configuration to optionally reset the in‑game camera to a chosen start position upon level reset. If the start‑position switcher or its camera‑reset feature is disabled via configuration, this function simply delegates to the original `PlayLayer::resetLevel()` behavior. Otherwise, it marks each configured start‑position object to reset the camera before invoking the base reset.

---

## Prototype

```cpp
void resetLevel();
```

---

## Parameters

This function takes **no** parameters.

---

## Returns

- **Type:** `void`  
- **Description:** This function does not return a value.

---

## Exceptions / Error Handling

- **Configuration Access:**  
  - If the configuration key `"level.startpos_switcher"` or `"level.startpos_switcher.reset_camera"` is missing or of the wrong type, `config::get<...>()` behavior depends on the underlying config library (it may throw, assert, or return a default). Ensure these keys exist and are booleans in your configuration.
- **Invalid Pointers:**  
  - The function iterates over `startPosObjects`. If any pointer in this container is null or its `m_startSettings` member is null, dereferencing will lead to undefined behavior (likely a crash). Ensure that `startPosObjects` is properly populated with valid objects before calling `resetLevel()`.

---

## Behavior Details

| Configuration                                                       | Action                                                                                                                    |
|---------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------|
| `level.startpos_switcher == false` **OR**<br>`level.startpos_switcher.reset_camera == false` | Immediately delegates to `PlayLayer::resetLevel()` (no camera-reset flags are set).                                       |
| `level.startpos_switcher == true` **AND**<br>`level.startpos_switcher.reset_camera == true`  | Sets `m_startSettings->m_resetCamera = true` on **all** start‑position objects, then calls `PlayLayer::resetLevel()`.     |

---

## Examples

### Example 1: Default Reset (Camera Unchanged)

In this scenario, the start‑position switcher or its camera‑reset feature is disabled. Calling `resetLevel()` simply invokes the original base behavior—no special camera repositioning occurs.

```cpp
// Disable the start-position switcher or the camera reset feature:
config::set<"level.startpos_switcher", bool>(false);
config::set<"level.startpos_switcher.reset_camera", bool>(false);

// Player hits the reset button (or code triggers a reset):
auto playLayer = PlayLayer::get();  // hypothetical getter for the current layer
playLayer->resetLevel();            // Calls PlayLayer::resetLevel() only.
// => The level restarts. The camera remains at its last position/zoom.
```

---

### Example 2: Custom Camera Reset to Start Position

Here both the switcher and the camera‑reset feature are enabled. Before delegating to the base reset, each start‑position object is flagged so that once the level is reloaded, the camera will jump to the user‑selected start position.

```cpp
// Enable start-position switching and camera reset:
config::set<"level.startpos_switcher", bool>(true);
config::set<"level.startpos_switcher.reset_camera", bool>(true);

// Elsewhere in initialization, populate startPosObjects:
// (e.g., user-defined start positions loaded into the plugin)
startPosObjects = {
    /* pointers to GameObject instances with valid m_startSettings */
};

// Later, when the player resets the level:
auto playLayer = PlayLayer::get();
playLayer->resetLevel();
// => For each obj in startPosObjects: obj->m_startSettings->m_resetCamera is set to true.
// => PlayLayer::resetLevel() runs. Upon reload, the camera centers on the chosen start position.
```

---

## Notes

- **Hooking/Override:**  
  This function is typically installed as a hook or override of `PlayLayer::resetLevel()` in a mod/plugin environment.
- **Configuration Keys:**  
  - **`level.startpos_switcher`** (`bool`): Master enable/disable for start‑position switching.  
  - **`level.startpos_switcher.reset_camera`** (`bool`): Toggles whether the camera should jump to the start position on reset.
- **Order of Operations:**  
  1. Check configuration flags.  
  2. If camera reset is enabled, set the `m_resetCamera` flag on each start‑position object.  
  3. Call the original `PlayLayer::resetLevel()` to perform the actual level reset logic.
- **Preconditions:**  
  - `startPosObjects` must be a valid container of non-null pointers.  
  - Each object’s `m_startSettings` pointer must be initialized.
- **Thread Safety:**  
  Should be invoked on the main/game thread. Concurrent calls may lead to race conditions on shared data.

---

## See Also

- **Base Method:** `PlayLayer::resetLevel()`  
- **Configuration API:** `config::get<key, Type>()`, `config::set<key, Type>()`  
- **Start-Position Settings:** `GameObject::m_startSettings->m_resetCamera`  

---

*Document generated by [YourName/PluginName] — expert-level documentation for custom level reset behavior.*

# setVisibility

# `setVisibility`

---

## Overview

The `setVisibility` method controls the visibility of a UI label (`m_label`) and its associated navigation buttons (`m_previous` and `m_next`). When the label is hidden, its navigation buttons are always hidden. When the label is shown, the visibility of the navigation buttons is determined by a runtime configuration flag (`label.startpos_switcher.buttons`), defaulting to `true`.

---

## Syntax

```cpp
void setVisibility(bool visible);
```

---

## Parameters

| Name     | Type  | Description                                                                                                                                          |
|:---------|:------|:-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `visible`| bool  | If `true`, shows the label (`m_label`) and—depending on configuration—the navigation buttons (`m_previous`, `m_next`).<br>If `false`, hides the label and buttons. |

---

## Return Value

```cpp
void
```
This method does not return a value.

---

## Exceptions / Errors

`setVisibility` itself does not throw. However, it invokes the configuration subsystem:

```cpp
config::get<bool>("label.startpos_switcher.buttons", true);
```

Depending on your configuration library, retrieving a key may raise exceptions such as:

- **KeyNotFoundException** – if the configuration key is missing and no default is provided.
- **TypeMismatchException** – if the stored value cannot be converted to `bool`.
- **ConfigReadError** – on low‐level I/O or parsing issues.

These exceptions will propagate through `setVisibility` unless caught by the caller or internally handled by your config module.

---

## Examples

### Example 1: Hide the label and navigation buttons
```cpp
// Assume `switcher` is an instance of the class that owns setVisibility().
switcher.setVisibility(false);

// Result:
//  - m_label->setVisible(false)
//  - m_previous->setVisible(false)
//  - m_next->setVisible(false)
```

### Example 2: Show the label and respect the configuration for buttons
```cpp
// In your configuration file (e.g., config.ini or config.json):
// label.startpos_switcher.buttons = false

// C++ code:
switcher.setVisibility(true);

// Behavior at runtime:
// 1. m_label->setVisible(true)
// 2. config::get<bool>("label.startpos_switcher.buttons", true) reads `false`
// 3. m_previous->setVisible(false)
// 4. m_next->setVisible(false)
```

### Example 3: Show the label and enable buttons (using default config)
```cpp
// If the config key "label.startpos_switcher.buttons" is missing,
// the default (true) will be used.

switcher.setVisibility(true);

// Result:
//  - m_label->setVisible(true)
//  - m_previous->setVisible(true)   (defaulted to true)
//  - m_next->setVisible(true)       (defaulted to true)
```

---

## Notes

1. **Configuration Lookup**  
   - The call to `config::get<bool>("label.startpos_switcher.buttons", true)` is only made when `visible == true`.  
   - If you wish to force-disable the buttons regardless of visibility, set the configuration key to `false`.

2. **UI Member Variables**  
   - `m_label`, `m_previous`, and `m_next` are assumed to be pointers (e.g., to QWidget or similar) that implement a `setVisible(bool)` method.

3. **Threading**  
   - Ensure that calls to `setVisibility`—and in turn, to the configuration system—are made from the UI/main thread (or with appropriate thread‐safety mechanisms), as most UI frameworks require.

4. **Default Behavior**  
   - By default (without explicit config override), when showing the label the navigation buttons will also be visible.

---

*End of documentation*

# update

```markdown
# `update`

---

## Overview

The `update` method drives the per‑frame logic for the “start position switcher” UI element. It handles:

- Toggling visibility based on runtime configuration
- Scaling and coloring the label
- Auto‑hiding (fade‑out) after a few seconds of inactivity
- Centering the label at the bottom of the screen
- Updating the displayed “current/total” text and resetting the fade timer on change

Typically, this method is called once per frame (e.g. from your scene’s scheduler) with the delta time since the last frame.

---

## Signature

```cpp
void update(float dt) override;
```

---

## Parameters

| Name | Type   | Description                                                                                 |
|:-----|:-------|:--------------------------------------------------------------------------------------------|
| `dt` | `float`| Time elapsed (in seconds) since the last `update` call. Used to drive fade‑out animations.  |

---

## Return Value

```cpp
void
```
This method does not return a value.

---

## Behavior Detail

1. **Visibility Check**  
   - If either of the following config flags is `false`:
     - `"level.startpos_switcher"` (bool)  
     - `"level.startpos_switcher.label"` (bool, default `true`)  
   then the label is hidden (`setVisibility(false)`), the internal timer (`m_timeSinceAction`) is reset to `0`, and the method returns immediately.

2. **Show & Animate**  
   - Otherwise, the label is shown (`setVisibility(true)`) and `m_timeSinceAction` is incremented by `dt`.
   - **Scale & Color** are fetched from config (with defaults) and applied to the node and its child label:
     ```cpp
     scale = config::get<"label.startpos_switcher.scale", float>(0.7f);
     color = config::get<"label.startpos_switcher.color", gui::Color>(gui::Color(1,1,1,0.6f));
     setScale(scale);
     m_label->setColor(color.toCCColor3B());
     ```
   - **Opacity / Fade‑Out**  
     - For the first 3 seconds, the label remains at full alpha (`color.a * 255`).
     - After 3 seconds, it linearly fades out over `animationTime = 0.5f` seconds scaled by the config key `"label.startpos_switcher.alpha_mod"` (default `0.4f`).

3. **Positioning**  
   - The node is centered horizontally, and placed just above the bottom edge with a vertical offset scaled by `scale`:
     ```cpp
     auto winSize = utils::get<cocos2d::CCDirector>()->getWinSize();
     setPosition(winSize.width / 2.f, 30.f * scale);
     ```

4. **Text Update & Timer Reset**  
   - Formats the display text as `"<currentIndex+1>/<totalCount>"`.
   - If the formatted string differs from the last one (`m_labelText`), it updates the label’s C‑string, stores the new text, and **resets** `m_timeSinceAction` to `0`—keeping the label fully opaque whenever the user action changes the index.

---

## Exceptions / Errors

While `update` itself does not throw, it invokes several configuration lookups:

```cpp
config::get<...>(<key>, <default>);
```

Depending on your config subsystem, these may raise:

- **KeyNotFoundException** – if a required key is missing and no default is provided  
- **TypeMismatchException** – if the stored value cannot be converted to the requested type  
- **ConfigReadError** – on low‑level I/O or parsing failures  

These exceptions will propagate unless caught internally by your config module or surrounding application code.

---

## Examples

### Example 1: Disabling the switcher entirely

```cpp
// In config (e.g., config.ini or JSON):
// level.startpos_switcher = false

// Each frame:
switcher.update(dt);

// Result: The UI is hidden immediately and m_timeSinceAction resets to 0.
```

### Example 2: Showing and auto‑fading the label

```cpp
// In config:
level.startpos_switcher = true
level.startpos_switcher.label = true
label.startpos_switcher.scale = 1.0
label.startpos_switcher.color = [1.0, 0.8, 0.2, 0.8]   // RGBA
label.startpos_switcher.alpha_mod = 0.5

// Simulation: call update five times at 1-second intervals
for (int i = 0; i < 5; ++i) {
    switcher.update(1.0f);
    // i < 3: full opacity
    // i == 3: starts fading
    // i >= 4: nearly or fully transparent
}
```

### Example 3: Resetting fade on index change

```cpp
// Assume startPosObjects.size() == 3
// Initial index = 0 → label shows "1/3"

// On user pressing “next”:
currentStartPosIndex = 1;
switcher.update(0.016f); // resets m_timeSinceAction to 0, label now "2/3", full opacity

// After user stops pressing keys, update will again wait 3s before fading.
```

---

## Notes

- **Frame Scheduling**  
  Ensure `update(dt)` is called from your main/UI thread (e.g. via `scheduleUpdate()` in Cocos2d-x) to avoid threading issues with UI and config lookups.
- **Magic Constants**  
  - The fade‑out delay (3 s) and fade duration (0.5 s) are hardcoded as `constexpr float animationTime = 0.5f;`.
  - You may refactor these into configurable parameters if you need greater flexibility.
- **Dependencies**  
  - `config::get<...>()` for runtime flags and values  
  - `utils::get<cocos2d::CCDirector>()` for screen dimensions  
  - `fmt::format` for string formatting  
- **State Members**  
  - `m_timeSinceAction` (float) – tracks elapsed time since last visibility or text change  
  - `m_label` (pointer) – the text label node  
  - `m_labelText` (std::string) – caches last‑rendered text  
  - `currentStartPosIndex`, `startPosObjects` – used to compute “current/total”

---
```

# create

```markdown
# `StartposSwitcherNode::create`

---

## Overview

`StartposSwitcherNode::create` is a static factory method that allocates, initializes, and returns a new `StartposSwitcherNode` instance tied to a given `PlayLayer`. This method follows the common Cocos2d-x pattern of object creation with automatic reference‐counted memory management (autorelease pool). If initialization fails, the method cleans up the allocated memory and returns `nullptr`.

---

## Function Signature

```cpp
static StartposSwitcherNode* create(PlayLayer* playLayer);
```

---

## Parameters

| Name        | Type           | Description                                                                                 |
|:------------|:---------------|:--------------------------------------------------------------------------------------------|
| `playLayer` | `PlayLayer*`   | A pointer to the `PlayLayer` instance that this switcher node will interact with. Must be a valid, initialized `PlayLayer`. |

---

## Returns

| Type                     | Description                                                                                               |
|:-------------------------|:----------------------------------------------------------------------------------------------------------|
| `StartposSwitcherNode*`  | On success, a pointer to the newly created `StartposSwitcherNode`. The returned node is already in the autorelease pool. <br>On failure (if initialization fails), returns `nullptr`. |

---

## Errors / Exceptions

- This method does **not** throw C++ exceptions.
- If memory allocation fails or `init(playLayer)` returns `false`, the method will:
  1. Delete the partially constructed object.
  2. Return `nullptr`.
- It is the caller’s responsibility to check for a `nullptr` return value before using the node.

---

## Usage Examples

### Example 1: Adding the Switcher to a Scene or Layer

```cpp
// Inside your scene or layer initialization code:
bool MyGameScene::init() {
    if (!Scene::init()) {
        return false;
    }

    // 'this' is a PlayLayer* or derives from PlayLayer
    auto switcher = StartposSwitcherNode::create(this);
    if (!switcher) {
        CCLOG("Failed to create StartposSwitcherNode");
        return false;
    }

    // Position and add the switcher to the current layer
    switcher->setPosition(Vec2(100, 50));
    this->addChild(switcher);

    return true;
}
```

### Example 2: Creating a Standalone PlayLayer and Attaching the Switcher

```cpp
// Somewhere in your scene-manager or setup code:
PlayLayer* playLayer = PlayLayer::create();
if (!playLayer) {
    CCLOG("Failed to create PlayLayer");
    return;
}

auto switcher = StartposSwitcherNode::create(playLayer);
if (switcher) {
    // Customize the switcher as needed
    switcher->setName("StartPositionSwitcher");
    playLayer->addChild(switcher);
} else {
    CCLOG("Failed to initialize StartposSwitcherNode with provided PlayLayer");
}
```

---

## Notes

1. **Autorelease Pool**  
   The returned `StartposSwitcherNode` is added to the autorelease pool via `autorelease()`. You do not need to manually release or delete it—Cocos2d-x will clean it up at the end of the current frame unless you retain it elsewhere.

2. **Initialization Check**  
   Internally, `create` calls `init(playLayer)` on the newly allocated object. If `init` returns `false`, the object is deleted immediately and `nullptr` is returned. Always guard against a `nullptr` return.

3. **Thread Safety**  
   Like most Cocos2d-x node creation methods, this should be called on the main (render) thread. Creating or manipulating nodes off the main thread can lead to undefined behavior.

4. **Memory Management**  
   - If you need to hold a persistent reference to this node beyond the scope of the current scene or layer, call `retain()` on it and remember to `release()` when done.
   - Failure to properly manage retains/releases can lead to memory leaks or premature deallocation.

5. **Extensibility**  
   If you subclass `StartposSwitcherNode`, be sure to override and extend `init(PlayLayer*)` correctly, and call `StartposSwitcherNode::init(playLayer)` within your override to maintain the base initialization logic.

---
```

**End of Documentation**

# init

# `StartposSwitcherNode::init`

Initializes the start–position switcher control node, which provides “previous” and “next” arrow buttons plus a label to cycle through and display available start positions on a given game/play layer.

---

## Overview

`StartposSwitcherNode::init` sets up a simple UI widget on the specified `PlayLayer`. It creates two arrow buttons (previous/next), a bitmap‐font label showing the current start‐position index out of the total, applies configurable scale, color, opacity, and button‐visibility settings, then schedules an update callback so the label can reflect changes in real time.

---

## Method Signature

```cpp
bool StartposSwitcherNode::init(PlayLayer* playLayer);
```

---

## Parameters

| Parameter    | Type         | Description                                                                                  |
|:------------:|:------------:|:---------------------------------------------------------------------------------------------|
| `playLayer`  | `PlayLayer*` | Pointer to the play layer in which this switcher will operate. Used to query/apply start positions. |

---

## Return Value

| Return Type | Description                                                                                                 |
|:-----------:|:------------------------------------------------------------------------------------------------------------|
| `bool`      | `true` if initialization succeeded (all child nodes created, configured, and scheduled properly),<br>`false` if the base `CCMenu::init()` failed. |

---

## Errors / Failure Conditions

- Returns `false` immediately if `CCMenu::init()` (the base class initializer) fails.
- If any of the Cocos2d node creations (sprites, label, menu items) internally fail, the behaviour is undefined; in typical Cocos2d usage these calls return `nullptr` and may trigger an assertion/log.  
- No C++ exceptions are thrown by this method.

---

## Detailed Behavior

| Step                                             | Description                                                                                     |
|--------------------------------------------------|-------------------------------------------------------------------------------------------------|
| **1. Base Initialization**                       | Calls `CCMenu::init()`. Returns `false` on failure.                                             |
| **2. Store PlayLayer**                           | Stores the supplied `playLayer` pointer in `m_playLayer`.                                        |
| **3. Create Previous Button**                    | Uses `CCMenuItemSpriteExtra` with sprite `"GJ_arrow_02_001.png"` and `onPrevious` selector.      |
| **4. Create Next Button**                        | Reuses the arrow sprite (flipped horizontally); attaches `onNext` selector.                     |
| **5. Create Label**                              | Formats `"{currentIndex+1}/{totalCount}"` via `fmt::format` and creates `CCLabelBMFont`.         |
| **6. Position Children**                         | Previous button at (−65, 0), next button at (65, 0), label at (0, 0).                            |
| **7. Read Configuration**                        | ‑ Scale (`label.startpos_switcher.scale`, default 0.7)<br>‑ Color & opacity (`label.startpos_switcher.color`, default white @ 60%)<br>‑ Button visibility (`label.startpos_switcher.buttons`, default true) |
| **8. Apply Node Properties**                     | Sets switcher node position (centered horizontally, offset vertically by `30*scale`), anchor to (0,0), scale, label color, overall opacity, and button visibility. |
| **9. Schedule Update**                           | Registers `StartposSwitcherNode::update` for per‑frame label refresh (delta-time 0.0f).           |
| **10. Return Success**                           | Returns `true` upon completion.                                                                 |

---

## Usage Examples

### Example 1 – Basic Creation & Addition to Scene

```cpp
// Assuming 'this' is a CCLayer or CCNode subclass
auto switcherNode = new StartposSwitcherNode();
if (switcherNode && switcherNode->init(this->getPlayLayer())) {
    this->addChild(switcherNode);
    switcherNode->release(); // balance the 'new'
} else {
    CCLOG("Failed to initialize StartposSwitcherNode");
    CC_SAFE_DELETE(switcherNode);
}
```

### Example 2 – Factory-Style with Custom Configuration

```cpp
// Before runtime, in your config file or code, override defaults:
// config::set("label.startpos_switcher.scale", 1.0f);
// config::set("label.startpos_switcher.color", gui::Color(0.0f, 1.0f, 0.0f, 0.8f));
// config::set("label.startpos_switcher.buttons", false);

auto switcher = StartposSwitcherNode::create(); // assuming a create() that calls init()
switcher->setPosition( Vec2(0,0) );              // reposition if desired
playLayer->addChild(switcher);
```

---

## Notes & Implementation Considerations

- **Dependency on Configuration**:  
  - `label.startpos_switcher.scale` – UI scale factor (default 0.7).  
  - `label.startpos_switcher.color` – RGBA for text and overall opacity (alpha 0.6 by default).  
  - `label.startpos_switcher.buttons` – toggle arrow‐button visibility (default true).

- **Sprite Frame Names**:  
  - Both arrows use `"GJ_arrow_02_001.png"`. The “next” arrow sprite is flipped horizontally.

- **Layout & Anchor**:  
  - The node’s anchor point is set to (0,0).  
  - It is placed horizontally centered (`winSize.width/2`) and `30 * scale` points above the bottom edge.

- **Label Updates**:  
  - The call to `schedule(schedule_selector(...), 0.f)` triggers `update(float dt)` on each frame, so that changes to `currentStartPosIndex` or `startPosObjects` are reflected dynamically.

- **Memory Management**:  
  - Follow standard Cocos2d conventions: if you `new` the node, balance with a `release()` after `init()` & `addChild()`.  
  - If your class provides a `create()` helper, it handles allocation, `init`, and autorelease for you.

- **Error Handling**:  
  - Most failures in Cocos2d node creation will trigger assertions/log output rather than exceptions. Always check the return value of `init()` when using manual allocation.

---

*End of documentation for `StartposSwitcherNode::init(PlayLayer*)`.*

# onNext

```markdown
# `onNext`

---

## Overview

`onNext` is an event‑callback method designed to advance the current start position index by one. When invoked (typically by a UI control or input event), it delegates the work to the `StartPosSwitcher::pickStartPos` static function, passing in the game’s play layer and the next start position index. This allows the game to seamlessly cycle through or update to the next available start position.

---

## Signature

```cpp
void onNext(CCObject* sender);
```

---

## Parameters

| Name     | Type        | Description                                                                 |
|----------|-------------|-----------------------------------------------------------------------------|
| `sender` | `CCObject*` | The object that triggered this callback. Usually a button, menu item, or UI control. |

---

## Returns

| Return Type | Description                     |
|-------------|---------------------------------|
| `void`      | This method does not return a value. |

---

## Exceptions / Errors

- This function itself does **not** throw C++ exceptions.
- **Runtime considerations**:
  - If `m_playLayer` is `nullptr`, `StartPosSwitcher::pickStartPos` may assert or log an error.
  - If `currentStartPosIndex + 1` is out of the valid range of start positions, `StartPosSwitcher` is responsible for handling the wrap‑around or clamping behavior (e.g., cycling back to index 0 or clamping at the last index).
  - If `sender` is `nullptr`, the call still proceeds (since `sender` is not dereferenced), but you may want to guard against invalid UI states upstream.

---

## Examples

### Example 1: Attaching `onNext` to a CCMenuItemLabel

```cpp
// Assume this is inside your layer/class initialization code
auto nextLabel = Label::createWithTTF("Next Start Position", "fonts/arial.ttf", 24);
auto nextItem  = MenuItemLabel::create(nextLabel,
                                       CC_CALLBACK_1(YourClassName::onNext, this));
nextItem->setPosition(Vec2(visibleSize.width - 100, 50));

auto menu = Menu::create(nextItem, nullptr);
menu->setPosition(Vec2::ZERO);
this->addChild(menu);
```

When the player taps the “Next Start Position” menu item, `onNext` is invoked and the start position advances.

---

### Example 2: Invoking `onNext` from a Keyboard/Event Listener

```cpp
// In your init or event registration method:
auto listener = EventListenerKeyboard::create();
listener->onKeyReleased = [this](EventKeyboard::KeyCode keyCode, Event* event){
    if (keyCode == EventKeyboard::KeyCode::KEY_RIGHT_ARROW) {
        // Simulate button press to move to next start position
        this->onNext(nullptr);
    }
};
_eventDispatcher->addEventListenerWithSceneGraphPriority(listener, this);
```

Pressing the right-arrow key will trigger `onNext` and step to the next start position.

---

## Notes

1. **Member dependencies**  
   - `m_playLayer` and `currentStartPosIndex` are presumed class‑member variables:
     ```cpp
     class YourClassName : public cocos2d::Layer {
         ...
         PlayLayer* m_playLayer;
         int       currentStartPosIndex;
         ...
     };
     ```
2. **Index management**  
   - The logic for wrapping or clamping the index beyond the available range is handled inside `StartPosSwitcher::pickStartPos`. Ensure that `StartPosSwitcher` is configured with the correct total number of start positions.
3. **Thread safety**  
   - This method is expected to be called on the main (game) thread since it manipulates scene graph objects.
4. **UI feedback**  
   - Consider updating any on‑screen indicators (e.g., highlighting the new start point) immediately after calling `pickStartPos` to give the player visual confirmation.
5. **Extensibility**  
   - If you later want to allow jumping multiple steps, you could parameterize the offset instead of hard‑coding `+1`.

---

*Document generated by your friendly neighborhood software engineer.*  
```

# onPrevious

# `onPrevious`

---

## Overview

The `onPrevious` method is an event handler designed to navigate to the previous start position within a game or application scene. When invoked—typically in response to a UI control (e.g., a "Previous" button)—it delegates the actual index management and scene update to the `StartPosSwitcher::pickStartPos` utility, decrementing the current start-position index by one.

---

## Method Signature

```cpp
void onPrevious(CCObject* sender);
```

---

## Parameters

| Parameter | Type            | Description                                                                                         |
|-----------|-----------------|-----------------------------------------------------------------------------------------------------|
| `sender`  | `CCObject*`      | Pointer to the object that triggered this callback (commonly a `CCMenuItem`, `CCControlButton`, etc.). |

---

## Returns

```cpp
void
```

This method does **not** return a value. Its sole purpose is to invoke the `StartPosSwitcher::pickStartPos` routine.

---

## Exceptions / Errors

This function itself does not throw exceptions, but the underlying call to `StartPosSwitcher::pickStartPos` may:

- **Index out of bounds**  
  If `currentStartPosIndex - 1` is less than zero or otherwise invalid, `pickStartPos` may:
  - Clamp the index to a valid range.
  - Log a warning/error message.
  - Trigger an assertion in debug builds.
- **Null pointer dereference**  
  If `m_playLayer` is not properly initialized (`nullptr`), the behavior in `pickStartPos` is undefined and may lead to a crash.

> **Recommendation:** Always ensure that `m_playLayer` is a valid pointer and that `currentStartPosIndex` is within the expected range before calling this method.

---

## Usage Examples

### Example 1: Wiring up a CCMenuItem to `onPrevious`

```cpp
// Assume m_playLayer and currentStartPosIndex are members of MyLayer.
class MyLayer : public cocos2d::CCLayer {
public:
    MyLayer() {
        // Create a “Previous” button and bind the handler.
        auto prevItem = cocos2d::CCMenuItemImage::create(
            "prev_normal.png",
            "prev_selected.png",
            this,
            menu_selector(MyLayer::onPrevious)
        );

        auto menu = cocos2d::CCMenu::create(prevItem, nullptr);
        menu->setPosition(cocos2d::CCPointZero);
        this->addChild(menu);

        // Initialize your play layer and index
        m_playLayer = GamePlayLayer::create();
        currentStartPosIndex = 0;
    }

    void onPrevious(CCObject* sender) {
        StartPosSwitcher::pickStartPos(m_playLayer, currentStartPosIndex - 1);
    }

private:
    GamePlayLayer* m_playLayer;
    int           currentStartPosIndex;
};
```

### Example 2: Using `onPrevious` with CCControlButton

```cpp
// In a settings or navigation overlay
auto previousButton = cocos2d::extension::CCControlButton::create(
    cocos2d::CCScale9Sprite::create("buttonBg.png"),
    "fonts/Marker Felt.ttf",
    24
);
previousButton->setTitleForState("Previous", cocos2d::CCControlStateNormal);
previousButton->addTargetWithActionForControlEvents(
    this,
    cccontrol_selector(NavigationOverlay::onPrevious),
    cocos2d::extension::CCControlEventTouchUpInside
);

this->addChild(previousButton);

// Handler in NavigationOverlay
void NavigationOverlay::onPrevious(CCObject* sender) {
    // This will update the scene’s start position
    StartPosSwitcher::pickStartPos(m_playLayer, currentStartPosIndex - 1);
}
```

---

## Notes

- **Index Management:**  
  The responsibility for validating and clamping the new start-position index resides in `StartPosSwitcher::pickStartPos`. Typically, it will:
  1. Check if the computed index (`currentStartPosIndex - 1`) is within `[0, maxPositions - 1]`.
  2. Update the internal state and refresh the visual representation of the selected start position.
- **Layer Pointer (`m_playLayer`):**  
  Ensure `m_playLayer` is assigned before any navigation calls. Failure to do so may result in undefined behavior.
- **Thread Safety:**  
  This method should be called on the main (UI) thread, as it manipulates scene graph nodes and UI elements.
- **Debugging Tips:**  
  - Use assertions in debug builds to catch out-of-range indices early.  
  - Log the new index value right before calling `pickStartPos` for easier traceability.  

---

*End of Documentation*

# setVisibility

# `setVisibility`

---

## Overview

The `setVisibility` method controls the visibility of a UI label and its associated navigation buttons (previous/next). When the label is made visible, the visibility of the buttons is determined by a runtime configuration flag (`label.startpos_switcher.buttons`). If the label is hidden, the buttons are always hidden as well.

---

## Signature

```cpp
void setVisibility(bool visible);
```

---

## Parameters

| Name     | Type  | Description                                                                                                                                         |
|:---------|:------|:----------------------------------------------------------------------------------------------------------------------------------------------------|
| `visible`| bool  | If `true`, the label is shown and the buttons are shown or hidden according to the configuration setting. If `false`, both label and buttons are hidden. |

---

## Returns

**Return Type:** `void`  
This function does not return a value.

---

## Exceptions / Errors

- **Configuration Access Errors**  
  The call to `config::get<bool>("label.startpos_switcher.buttons", true)` may throw or log an error if the configuration system is unavailable or the stored value cannot be converted to `bool`. Ensure your configuration backend is properly initialized before invoking `setVisibility`.

---

## Examples

### Example 1: Show the Label and Buttons (if enabled in config)

```cpp
// Assume config::get<bool>("label.startpos_switcher.buttons", true) == true

MyWidget widget;
widget.setVisibility(true);

// After this call:
//   - widget.m_label is visible
//   - widget.m_previous and widget.m_next are visible (buttons enabled by config)
```

---

### Example 2: Hide the Label and Buttons

```cpp
MyWidget widget;
widget.setVisibility(false);

// After this call:
//   - widget.m_label is hidden
//   - widget.m_previous and widget.m_next are hidden regardless of config
```

---

### Example 3: Conditionally Toggling at Runtime

```cpp
// Toggle visibility based on some runtime condition
bool userWantsToSeeLabel = checkUserPreference();
widget.setVisibility(userWantsToSeeLabel);
```

---

## Notes

1. **Configuration Flag**  
   - The key `"label.startpos_switcher.buttons"` governs whether the previous/next buttons are shown when the label is visible.  
   - A fallback default of `true` is provided, so if the key is missing from the configuration, buttons will be shown by default.

2. **Side Effects**  
   - Hiding the label automatically hides both navigation buttons.  
   - When showing the label, button visibility strictly follows the configuration flag.

3. **Thread Safety**  
   - If your application updates the configuration at runtime from multiple threads, ensure appropriate synchronization around the configuration access to prevent data races.

4. **Extendability**  
   - To add more UI elements (e.g., a “reset” button), extend this method or create a separate helper that follows the same visibility-pattern logic.

---

*End of Documentation*

# update

# `setVisibility`

---

## Overview

The `setVisibility` method controls the on‑screen visibility of a UI label (`m_label`) and its associated navigation buttons (`m_previous`, `m_next`). When the label is hidden, its navigation buttons are also always hidden. When the label is shown, the navigation buttons’ visibility is gated by a runtime configuration flag (`label.startpos_switcher.buttons`), which defaults to `true` if not explicitly set.

---

## Parameters

| Name      | Type  | Description                                                                                                                                       |
| :-------- | :---- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `visible` | bool  | `true` to show the label (`m_label`) and—depending on configuration—the navigation buttons (`m_previous`, `m_next`);<br>`false` to hide both.     |

---

## Returns

```cpp
void
```
This function does not return a value.

---

## Exceptions / Errors

`setVisibility` itself does not explicitly throw. However, it invokes the configuration subsystem:

```cpp
config::get<bool>("label.startpos_switcher.buttons", true);
```

Depending on your configuration library’s behavior, the following exceptions (or equivalents) may propagate:

- **KeyNotFoundException** – if the configuration key is missing and no default value is provided.  
- **TypeMismatchException** – if the stored value cannot be converted to `bool`.  
- **ConfigReadError** – on low‐level I/O or parsing issues within the config module.  

---

## Examples

### Example 1: Hide the label and navigation buttons
```cpp
// Assume `switcher` is an instance of the class that owns setVisibility().
switcher.setVisibility(false);

// Result at runtime:
//  - m_label->setVisible(false)
//  - m_previous->setVisible(false)
//  - m_next->setVisible(false)
```

### Example 2: Show the label but disable buttons via config
```ini
# In your configuration file (e.g., config.ini or config.json):
label.startpos_switcher.buttons = false
```
```cpp
switcher.setVisibility(true);

// Result at runtime:
//  - m_label->setVisible(true)
//  - config::get<bool>("label.startpos_switcher.buttons", true) reads `false`
//  - m_previous->setVisible(false)
//  - m_next->setVisible(false)
```

### Example 3: Show the label and enable buttons (using default)
```cpp
// If "label.startpos_switcher.buttons" is omitted from config,
// the default value `true` will be used.
switcher.setVisibility(true);

// Result at runtime:
//  - m_label->setVisible(true)
//  - m_previous->setVisible(true)
//  - m_next->setVisible(true)
```

---

## Notes

- **Configuration Lookup**  
  The config key `"label.startpos_switcher.buttons"` is only queried when `visible == true`. To force‑disable the buttons regardless of visibility, set this key to `false`.
  
- **UI Member Variables**  
  It is assumed that `m_label`, `m_previous`, and `m_next` are UI elements (e.g., `cocos2d::CCNode*`, `QWidget*`, etc.) providing a `setVisible(bool)` method.
  
- **Threading**  
  Ensure calls to `setVisibility` (and thus the configuration system) occur on the UI/main thread or are otherwise synchronized, as most UI frameworks are not thread‑safe.
  
- **Default Behavior**  
  By default (when showing the label and no explicit config override), the navigation buttons will also be visible.  
---