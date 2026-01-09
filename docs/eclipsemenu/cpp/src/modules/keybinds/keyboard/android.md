# convertCocosKey

## `convertCocosKey`

### Overview
`convertCocosKey` is a utility function that maps key codes from the Cocos2d-x input system (`cocos2d::enumKeyCodes`) to a project-specific `Keys` enumeration. This allows higher-level input handling code to work with a consistent set of key identifiers regardless of the underlying framework.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `key` | `cocos2d::enumKeyCodes` | The raw key code emitted by the Cocos2d-x engine that needs to be translated into the internal `Keys` enumeration. |

### Returns
`Keys`  
Returns the corresponding value from the `Keys` enum that matches the provided `cocos2d::enumKeyCodes`. If the provided key code does not have a defined mapping, `Keys::Unknown` is returned.

### Exceptions / Errors
- **None**: The function does not throw exceptions. It safely handles unknown or unsupported key codes by returning `Keys::Unknown`.

### Examples

#### Example 1: Converting an alphabetic key
```cpp
cocos2d::enumKeyCodes cocosKey = cocos2d::KEY_W;
Keys internalKey = convertCocosKey(cocosKey);
// internalKey == Keys::W
```

#### Example 2: Handling an unsupported key
```cpp
cocos2d::enumKeyCodes cocosKey = cocos2d::KEY_F25;  // not currently mapped
Keys internalKey = convertCocosKey(cocosKey);
// internalKey == Keys::Unknown
```

### Notes
- Only a subset of the keys exposed by `cocos2d::enumKeyCodes` are explicitly mapped; many transformation cases are commented out, indicating TODOs or unsupported keys.
- Numeric keys include both top-row digits (e.g., `KEY_Zero`) and numpad digits (e.g., `KEY_NumPad0`), each mapped to distinct `Keys` values.
- The function uses a `switch` statement with a `default` fallback to ensure unknown keys do not propagate as unhandled enum values.
- `Keys` must be defined elsewhere in the project and include all referenced identifiers such as `Keys::A`, `Keys::NumPadAdd`, `Keys::Escape`, etc.

# dispatchKeyboardMSG

# `dispatchKeyboardMSG`

---

## Overview

`dispatchKeyboardMSG` is a wrapper around Cocos2d-x’s internal keyboard dispatcher (`CCKeyboardDispatcher`) that integrates the game’s custom input manager (`Manager`). On every non-repeated key event, it translates the raw Cocos2d-x key code into the project-specific `Keys` enumeration and records a key‑press or key‑release. After handling custom logic, it forwards the event to the default Cocos2d-x keyboard dispatcher for any additional engine‑level processing.

---

## Function Signature

```cpp
bool dispatchKeyboardMSG(cocos2d::enumKeyCodes key, bool down, bool repeat);
```

---

## Parameters

| Name    | Type                        | Description                                                                                             |
|---------|-----------------------------|---------------------------------------------------------------------------------------------------------|
| `key`   | `cocos2d::enumKeyCodes`     | The raw key code provided by the Cocos2d-x engine (e.g., `KEY_W`, `KEY_Space`, etc.).                   |
| `down`  | `bool`                      | `true` if the key event is a key‑press; `false` if it is a key‑release.                                  |
| `repeat`| `bool`                      | `true` if this event is a repeat (i.e., the key is being held down and auto-repeated); `false` otherwise. |

---

## Returns

| Return Type | Description                                                                                       |
|-------------|---------------------------------------------------------------------------------------------------|
| `bool`      | The result returned by `CCKeyboardDispatcher::dispatchKeyboardMSG(key, down, repeat)`.            |

---

## Exceptions / Errors

- **None.**  
  This function does not throw exceptions. It assumes that:
  - `Manager::get()` is always valid (singleton is initialized).
  - `convertCocosKey()` safely handles unmapped keys by returning `Keys::Unknown`.
  - `CCKeyboardDispatcher::dispatchKeyboardMSG` will internally handle any engine‑level errors.

---

## Examples

### Example 1: Handling a Simple Key‑Press Sequence

```cpp
// Inside your custom InputDispatcher subclass:
bool MyInputDispatcher::dispatchKeyboardMSG(cocos2d::enumKeyCodes key, bool down, bool repeat) {
    // Calls the shared implementation:
    return dispatchKeyboardMSG(key, down, repeat);
}

// Elsewhere in your game logic, pressing W:
bool handled = inputDispatcher->dispatchKeyboardMSG(cocos2d::KEY_W, true, false);
// -> Manager::get()->registerKeyPress(Keys::W)
// -> forwards to Cocos2d-x for default behavior
```

### Example 2: Ignoring Auto‑Repeated Key Events

```cpp
// Simulate holding down the SPACE key:
inputDispatcher->dispatchKeyboardMSG(cocos2d::KEY_Space, true, false); // First press
inputDispatcher->dispatchKeyboardMSG(cocos2d::KEY_Space, true, true);  // Auto‑repeat — ignored by Manager
inputDispatcher->dispatchKeyboardMSG(cocos2d::KEY_Space, false, false); // Key release

// Result in Manager:
// registerKeyPress(Keys::Space)  on first event
// (no action on repeat event)
// registerKeyRelease(Keys::Space) on release event
```

---

## Notes

- **Repeat Filtering**  
  Only the first key‑press (`repeat == false && down == true`) and the corresponding key‑release (`repeat == false && down == false`) are registered with the `Manager`. Auto‑repeated key events (when a key is held down) are intentionally ignored to prevent spamming the input manager.

- **Key Conversion**  
  This function relies on `convertCocosKey(cocos2d::enumKeyCodes)` to map from the engine’s raw key codes to the project’s `Keys` enum. Unmapped or unknown codes default to `Keys::Unknown`.

- **Chaining to Cocos2d-x**  
  After custom processing, the call is delegated to `CCKeyboardDispatcher::dispatchKeyboardMSG`. This ensures that any additional Cocos2d-x internal listeners or handlers continue to receive keyboard events as normal.

- **Thread Safety**  
  Calls to `Manager::get()->registerKeyPress` and `registerKeyRelease` should be made from the main (game) thread, consistent with Cocos2d-x’s input callbacks.

---

*End of `dispatchKeyboardMSG` documentation.*