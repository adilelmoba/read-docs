# clearInputs

```markdown
# `Bot::clearInputs()`

---

## Overview

The `clearInputs` member function wipes out all stored input events in the bot’s replay buffer. After calling this method, the bot’s internal `m_replay.inputs` container will be empty, allowing you to start a fresh recording of inputs or discard any previously captured inputs.

---

## Syntax

```cpp
void Bot::clearInputs();
```

---

## Parameters

This function does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **No exceptions** are thrown by this function.  
- Internally, it calls `std::vector<T>::clear()` on the replay-input container, which is `noexcept` in C++11 and later.

---

## Examples

Below are two scenarios illustrating how to use `clearInputs()` in practice.

### Example 1: Resetting Before a New Game Round

```cpp
#include "Bot.hpp"

int main() {
    Bot myBot;

    // ... Bot plays or records a round of inputs ...
    myBot.playScenario();
    
    // We decide to start over and discard the recorded inputs
    myBot.clearInputs();

    // Now the bot can record a fresh set of inputs for the next round
    myBot.playScenario();
    
    return 0;
}
```

### Example 2: Clearing Inputs in a Replay Manager

```cpp
#include "Bot.hpp"
#include "ReplayManager.hpp"

void ReplayManager::prepareNextReplay(Bot& bot) {
    // Before loading a new replay sequence, ensure no old inputs remain
    bot.clearInputs();

    // Load new replay data from disk or network
    ReplayData newData = this->loadReplayData("session_42.replay");
    bot.loadReplay(newData);

    // Start simulation or playback
    bot.startReplay();
}
```

---

## Notes

- **Complexity & Capacity**  
  - `std::vector::clear()` runs in linear time relative to the number of elements but does **not** reduce the container’s capacity. If you need to also free memory, consider using `shrink_to_fit()` on `m_replay.inputs` after clearing.
- **Invalidation**  
  - All iterators, pointers, and references to elements in the container are invalidated after clearing.
- **Thread Safety**  
  - This method is **not** thread-safe. If multiple threads access or modify `m_replay.inputs`, external synchronization is required.
- **Use Cases**  
  - Ideal for resetting the bot’s state between game sessions, discarding unwanted recordings, or preparing the replay buffer for fresh input capture.

---
```

# getPrevious

```markdown
# `getPrevious`

## Overview
`getPrevious` searches backwards through the replay input buffer to find the most recent input belonging to the opponent of the specified player. It starts from two entries before the current input index (to skip the current pending input) and returns the first qualifying `gdr::Input<>` it encounters. If no such input exists, it returns `std::nullopt`. This functionality is useful for replay analysis, undo logic, or any scenario where the engine needs to inspect an opponent’s last action relative to a player’s current turn.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `player1` | `bool` | Indicates whether the requester is player 1 (`true`) or player 2 (`false`). The method will return the most recent input where `player2` matches the logical negation of this flag, i.e., the opposing player’s input. |

## Returns
| Type | Description |
|------|-------------|
| `std::optional<gdr::Input<>>` | Contains the most recent input from the opposing player if one exists; otherwise, `std::nullopt` when no prior opponent input is available (beginning of replay or insufficient recorded frames). |

## Exceptions/Errors
- This function does not throw exceptions.
- It assumes `m_inputIndex` is within the bounds of `m_replay.inputs`. Caller responsibility is to ensure the index tracking is valid.

## Examples

### Example 1: Fetching Opponent’s Last Action for Replay Display
```cpp
bool viewingAsPlayer1 = true;
auto previousOpponentInput = bot.getPrevious(viewingAsPlayer1);
if (previousOpponentInput) {
    displayInput(*previousOpponentInput);
} else {
    log("No previous opponent input available.");
}
```
This example retrieves player 2’s most recent input when viewing from player 1’s perspective, which is useful for replay HUD overlays.

### Example 2: Validating Turn-Based Input
```cpp
bool currentTurnIsP2 = false;
auto lastOpponentInput = bot.getPrevious(currentTurnIsP2);
if (lastOpponentInput) {
    validateInputSequence(*lastOpponentInput);
} else {
    handleNoPreviousInput();
}
```
In a turn-based system, you may want to ensure the opponent followed up correctly; this call fetches the last input from the opposing player for further validation.

## Notes
- The loop starts at `m_inputIndex - 2` instead of `m_inputIndex - 1` to skip the most recent entry, which is assumed to be the current player’s own input; thus, the function explicitly seeks the immediately preceding opponent input.
- The method accesses `m_replay.inputs`, so concurrent modifications to the replay buffer while iterating are not safe without additional synchronization.
- The `player2` member is treated as the authoritative flag to determine input ownership. If the input data structure changes (e.g., renaming the flag), this method must be updated accordingly.
- Since the return type is `std::optional`, callers should always check the returned value before dereferencing it to avoid undefined behavior.
```

# load

# `Bot::load`

Loads bot data from a binary file on disk and delegates to the in-memory loader overload.

---

## Overview

The `Bot::load(const std::filesystem::path&)` function reads raw binary data from the specified file path and then calls the in-memory `Bot::load(std::vector<std::byte>)` overload to perform the actual bot data initialization. Error handling is performed via the `Result<>` type: file‑read errors and data‑processing errors are propagated to the caller rather than thrown as exceptions.

---

## Function Signature

```cpp
Result<> Bot::load(std::filesystem::path const& path);
```

---

## Parameters

| Name | Type                                       | Description                                                                 |
| ---- | ------------------------------------------ | --------------------------------------------------------------------------- |
| path | `std::filesystem::path const&`             | Path to the binary file that contains the serialized bot data or configuration. |

---

## Returns

`Result<>`

A `Result<>` object representing either:

- **Success** (`Ok()`): The bot data was read from disk and successfully loaded in memory.
- **Failure** (`Err(error)`): An error occurred during file reading or during the subsequent in-memory load step. The contained error describes what went wrong (I/O error, parse failure, etc.).

---

## Errors

This method does **not** throw C++ exceptions. Instead, it returns an error via the `Result<>` wrapper in the following situations:

| Error Source               | Description                                                                 |
| -------------------------- | --------------------------------------------------------------------------- |
| `file::readBinary(path)`   | File I/O errors such as “file not found”, “permission denied”, read failure |
| `Bot::load(std::vector)`   | Data validation or parsing errors in the in-memory loader overload           |

---

## Examples

### Example 1: Basic file‑based load with error checking

```cpp
#include <iostream>
#include <filesystem>
#include "Bot.hpp"        // Assume Bot and Result<> are declared here

int main()
{
    Bot myBot;
    std::filesystem::path botFile = "configs/my_bot.bin";

    // Attempt to load the bot from disk
    Result<> loadResult = myBot.load(botFile);
    if (loadResult.isErr()) {
        std::cerr << "Error: Failed to load bot from '"
                  << botFile.string()
                  << "': "
                  << loadResult.unwrapErr().message()
                  << std::endl;
        return EXIT_FAILURE;
    }

    std::cout << "Bot loaded successfully!" << std::endl;
    // Proceed with using `myBot`...
    return EXIT_SUCCESS;
}
```

---

### Example 2: Absolute path and chaining calls

```cpp
#include <iostream>
#include <filesystem>
#include "Bot.hpp"

void initializeBotFromDisk(const std::string& filePath)
{
    Bot bot;
    // Use an absolute path (e.g., from a config or user input)
    std::filesystem::path absPath = std::filesystem::absolute(filePath);

    // Chain two Result-checks: file read + in-memory load
    if (auto res = bot.load(absPath); res.isErr()) {
        throw std::runtime_error(
            std::string("Bot initialization failed: ") +
            res.unwrapErr().message()
        );
    }

    std::cout << "Bot initialized at " << absPath << std::endl;
    // Use `bot` afterwards…
}

int main()
{
    try {
        initializeBotFromDisk("/etc/myapp/botdata.bin");
    }
    catch (const std::exception& e) {
        std::cerr << e.what() << std::endl;
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
```

---

## Notes

- **Dependency on `file::readBinary`**  
  Internally, this overload calls `file::readBinary(path)`, which returns a `Result<std::vector<std::byte>>`. Any error from that call is propagated unchanged.
  
- **Delegation to in-memory loader**  
  On successful file read, the raw bytes are forwarded to the `Bot::load(std::vector<std::byte>)` overload:
  ```cpp
  auto fileData = std::move(res).unwrap();   // raw bytes
  return load(fileData);                     // in-memory processing
  ```

- **No exceptions**  
  The function uses `Result<>` to report errors. Callers should always check `.isErr()` (or equivalent) before assuming success.

- **C++17 (or newer) requirement**  
  - `std::filesystem` for file paths  
  - A user‑defined `Result` type and `file::readBinary` must be available in scope.

- **Ownership & performance**  
  - `std::move(res)` avoids unnecessary copies of the underlying data buffer.  
  - Error codes and messages are preserved exactly as returned by the file‑reading component.

---

*End of documentation for `Bot::load(std::filesystem::path const&)`.*

# load

```markdown
# `Bot::load`

## Overview
`Bot::load` ingests raw replay data and initializes the bot's internal replay state. It attempts to determine whether the provided byte span is already in the bot’s native GDR format or if it needs to be converted from a generic input format. If the data successfully decodes into a `BotReplay`, the replay is stored in `m_replay`; otherwise, an error is returned.

## Parameters
- `std::span<uint8_t> data`  
  A contiguous view over the raw bytes representing a replay. The span must contain at least 3 bytes, since the method inspects the first three bytes to detect the file signature.

## Returns
- `Result<>`  
  Returns an `Ok()` if the replay was successfully parsed and loaded. If parsing fails, returns `Err` containing the textual error message explaining what went wrong (e.g., invalid format, malformed data, conversion failure).

## Exceptions/Errors
- Returns `Err("Data is too small to be a valid replay")` if the provided byte span has fewer than 3 bytes.
- Any errors produced by `BotReplay::importData` or `gdr::convert` are propagated through `Err(...)` after unwrapping.

## Examples

### Example 1: Loading a GDR replay
```cpp
std::vector<uint8_t> gdrData = ...; // data starting with "GDR" signature
auto result = bot.load(gdrData);
if (result.isErr()) {
    std::cerr << "Failed to load replay: " << result.unwrapErr() << "\n";
}
```

### Example 2: Loading a generic input replay
```cpp
std::vector<uint8_t> genericReplay = ...; // data in a supported generic format
auto result = bot.load(genericReplay);
if (result.isOk()) {
    std::cout << "Replay loaded successfully\n";
} else {
    std::cerr << "Replay conversion failed: " << result.unwrapErr() << "\n";
}
```

## Notes
- The detection logic checks whether the first three bytes equal the literal `"GDR"` to decide whether to call `BotReplay::importData` directly; otherwise, it routes through `gdr::convert`.
- The method uses `std::span` for zero-copy access to the input buffer; callers retain ownership of the underlying data.
- Any returned error from the `gdr` helpers is forwarded without modification by reusing the `Result`’s error value via `std::move(res).unwrapErr()`.
- Ensure the data lifetime exceeds the call into `load`, as the `std::span` is non-owning.
```

# poll

# `Bot::poll`

Retrieves the next scheduled replay input for a bot if its frame is due at or before the specified frame counter.

---

## Overview

The `poll` method allows you to step through a pre‑recorded sequence of inputs (a “replay”) one frame at a time. When called with the current frame number, it checks whether the next input in the replay is scheduled for execution at or before that frame. If so, it returns that input and advances the internal replay index; otherwise, it returns an empty (`std::nullopt`) result.

---

## Prototype

```cpp
std::optional<gdr::Input<>> Bot::poll(int frame);
```

---

## Parameters

| Name    | Type | Description |
|:-------:|:----:|:------------|
| `frame` | `int` | The current frame counter (e.g., game tick or simulation step). |

---

## Returns

| Type                         | Description |
|:-----------------------------|:------------|
| `std::optional<gdr::Input<>>` | If an input is scheduled at or before `frame`, returns the next `gdr::Input<>` in the replay and increments the internal index. Otherwise, returns `std::nullopt`. |

---

## Exceptions / Error Handling

- This function **does not** throw exceptions.
- Out‑of‑range inputs are guarded against by checking the internal index against the size of the replay buffer, so no undefined behavior occurs when you exhaust the replay.

---

## Usage Examples

### Example 1: Polling inputs in a game loop

```cpp
Bot replayBot(/* initialize with a replay sequence */);

int currentFrame = 0;
while (gameIsRunning) {
    // Ask the bot for its input at this frame
    auto nextInput = replayBot.poll(currentFrame);
    
    if (nextInput) {
        // Process the input (e.g., move, fire, turn)
        game.processInput(*nextInput);
    }
    
    // Advance the game simulation
    game.update();
    ++currentFrame;
}
```

### Example 2: Draining all remaining inputs up to a target frame

```cpp
Bot replayBot(/* loaded with replay up to frame 500 */);

int targetFrame = 250;
std::vector<gdr::Input<>> inputsToExecute;

// Collect all inputs scheduled at or before targetFrame
for (int f = 0; f <= targetFrame; ++f) {
    while (auto in = replayBot.poll(f)) {
        inputsToExecute.push_back(*in);
    }
}

// Now `inputsToExecute` holds every input up through frame 250
for (auto const &input : inputsToExecute) {
    std::cout << "Frame " << input.frame << ": Action=" << input.action << "\n";
}
```

---

## Notes

- **Internal Indexing**  
  `Bot` maintains an internal index (`m_inputIndex`) into its replay buffer (`m_replay.inputs`). Each successful `poll` call increments this index, so inputs are **consumed** in chronological order.
  
- **Frame Ordering Guarantee**  
  The replay inputs must be sorted by their `frame` member (non‑decreasing). If multiple inputs share the same frame, successive calls to `poll(frame)` will return each one in turn.

- **End‑of‑Replay Behavior**  
  Once `m_inputIndex` reaches the end of `m_replay.inputs`, all subsequent calls to `poll()` will return `std::nullopt`.

- **No Side‑Effects Beyond Indexing**  
  `poll` does not modify any game state directly; it merely returns the next pending input. Side‑effects (such as changing position, firing, etc.) must be handled by the caller after retrieving the `gdr::Input<>`.

- **Threading Considerations**  
  This method is **not** thread‑safe if multiple threads may call `poll` on the same `Bot` instance concurrently. Protect with external synchronization if needed.

---

*End of documentation for `Bot::poll`.*

# recordInput

# `Bot::recordInput`

---

## Overview

`recordInput` captures a single player‐input event and appends it to the bot’s internal replay buffer. This routine is typically called once per frame (or tick) whenever a button press or release occurs, enabling deterministic replay or debugging of player actions.

---

## Function Prototype

```cpp
void Bot::recordInput(int frame,
                      PlayerButton button,
                      bool player2,
                      bool pressed);
```

---

## Parameters

| Name      | Type            | Description                                                                 |
| --------- | --------------- | --------------------------------------------------------------------------- |
| `frame`   | `int`           | The current game frame (or tick) index at which the input is being recorded. Must be non‐negative. |
| `button`  | `PlayerButton`  | The button identifier from the `PlayerButton` enumeration (e.g., `Jump`, `Shoot`, etc.). |
| `player2` | `bool`          | Indicates which player generated the input. Set to `false` for Player 1, `true` for Player 2. |
| `pressed` | `bool`          | `true` when the button is pressed; `false` when the button is released.     |

---

## Returns

This function returns `void`. Its sole effect is to append a new entry to the bot’s replay buffer.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if the underlying container (`m_replay.inputs`) cannot allocate memory for the new input event.
- **Note:** No explicit parameter validation is performed (e.g., negative `frame` or out‐of‐range `PlayerButton`). Such checks, if required, should be handled by the caller.

---

## Examples

### Example 1: Recording a Jump Press for Player 1

```cpp
Bot myBot;

// In your game loop, at frame 120 the player presses the Jump button:
int   currentFrame = 120;
auto  btn          = PlayerButton::Jump;
bool  isPlayer2    = false;  // Player 1
bool  isPressed    = true;   // Button pressed

myBot.recordInput(currentFrame, btn, isPlayer2, isPressed);
```

### Example 2: Recording a Shoot Release for Player 2

```cpp
Bot myBot;

// At frame 250, Player 2 releases the Shoot button:
int   currentFrame = 250;
auto  btn          = PlayerButton::Shoot;
bool  isPlayer2    = true;   // Player 2
bool  isPressed    = false;  // Button released

myBot.recordInput(currentFrame, btn, isPlayer2, isPressed);
```

---

## Notes

1. **Replay Buffer Layout**  
   Internally, `m_replay.inputs` is typically a `std::vector<InputEvent>` (or similar), where each `InputEvent` stores:
   ```cpp
   struct InputEvent {
     int   frame;      // frame index
     int   buttonId;   // integer cast of PlayerButton
     bool  player2;    // player identifier
     bool  pressed;    // press/release flag
   };
   ```
   `recordInput` uses `emplace_back(frame, static_cast<int>(button), player2, pressed)` for in‐place construction.

2. **Determinism**  
   By logging every press/release with its exact frame, you guarantee a fully deterministic replay of player inputs—essential for debugging, AI training, or “replay” features.

3. **Casting `PlayerButton`**  
   We `static_cast` the `PlayerButton` enum to `int` to ensure a stable, predictable underlying storage format in the replay log. If the enum’s underlying type or values change, only the cast site requires review.

4. **Thread Safety**  
   This method is **not** thread‐safe. If you record inputs from multiple threads, you must guard calls to `recordInput` (and other accesses to `m_replay.inputs`) with appropriate synchronization (e.g., mutexes).

5. **No Debouncing / Deduplication**  
   Consecutive calls with identical arguments will all be recorded. If you require debouncing (ignoring repeated presses) or filtering, implement that logic at a higher level before invoking `recordInput`.

---

*Document generated by OpenAI ChatGPT — Expert Software Engineer*

# removeInputsAfter

```markdown
# `Bot::removeInputsAfter`

---

## Overview

The `removeInputsAfter` method truncates the bot’s stored replay inputs by removing any input events that occur strictly **after** a given frame number. This is particularly useful when you want to “rewind” or “branch” a replay at a specific point, discarding all subsequent inputs to prepare for a fresh sequence of commands.

---

## Declaration

```cpp
// Requires C++20 for std::erase_if
void Bot::removeInputsAfter(int frame);
```

---

## Parameters

| Name   | Type | Description                                                                                         |
|:-------|:-----|:----------------------------------------------------------------------------------------------------|
| `frame`| `int`| The frame threshold. All inputs with `input.frame > frame` will be erased from the replay buffer.   |

---

## Return Value

```cpp
void
```
This method does not return a value. It operates in-place on the bot’s internal replay buffer (`m_replay.inputs`).

---

## Exceptions / Error Handling

This function itself does not throw any custom exceptions. However, the following standard exceptions could propagate:

| Condition                                    | Exception Type      | Notes                                                                                  |
|----------------------------------------------|---------------------|----------------------------------------------------------------------------------------|
| Allocation failure during container erase    | `std::bad_alloc`    | If the underlying container reallocates (unlikely when erasing), memory may be reallocated.  |
| Comparison / access failure in predicate     | implementation‑defined | If `gdr::Input<>::frame` access or comparison throws (highly unusual for a plain `int`). |

In normal usage—given a standard container of trivially copyable inputs—no exceptions will be raised.

---

## Examples

### Example 1: Truncate a Replay at a Pause Point

```cpp
#include "Bot.hpp"

int main() {
    Bot myBot;

    // ... run some frames and record inputs ...
    // Suppose we recorded up to frame 1200 and then paused.

    int pauseFrame = 1200;
    myBot.removeInputsAfter(pauseFrame);

    // Now myBot.m_replay.inputs contains only events at or before frame 1200.
    // We can safely resume or branch off from this exact state.
    return 0;
}
```

### Example 2: Branching Simulation for “What‑If” Analysis

```cpp
#include "Bot.hpp"

void branchSimulation(Bot& bot, int branchFrame) {
    // Rollback future inputs beyond branchFrame
    bot.removeInputsAfter(branchFrame);

    // Inject a different set of inputs from this branch point onward
    for (int f = branchFrame + 1; f <= branchFrame + 10; ++f) {
        gdr::Input<> newInput;
        newInput.frame = f;
        newInput.actions = /* some alternate action set */;
        bot.m_replay.inputs.push_back(newInput);
    }

    // Continue simulation from the branch point
    bot.simulateFromFrame(branchFrame);
}

int main() {
    Bot myBot;
    // ... populate myBot.m_replay.inputs ...
    branchSimulation(myBot, 500);
    return 0;
}
```

---

## Notes

- **C++20 Requirement**: This implementation uses `std::erase_if`, which was introduced in C++20. For earlier standards, you would need to use the erase‑remove idiom manually:
  ```cpp
  auto& inputs = m_replay.inputs;
  inputs.erase(
      std::remove_if(inputs.begin(), inputs.end(),
                     [frame](auto const& input){ return input.frame > frame; }),
      inputs.end());
  ```
- **Strict Inequality**: Inputs at exactly `frame` are retained. Only inputs where `input.frame > frame` are erased.
- **In‑Place Modification**: The method alters the bot’s internal state directly. Any subsequent logic that relies on the original input sequence must account for this change.
- **Container Type**: It is assumed that `m_replay.inputs` is a standard container (e.g., `std::vector<gdr::Input<>>`). Performance characteristics depend on the container’s erase complexity (typically linear for `std::vector`).

---

*End of `removeInputsAfter` documentation.*
```

# restart

```markdown
# `Bot::restart`

---

## Overview

The `restart` method reinitializes the Bot’s input-processing pointer, effectively rewinding any progress the Bot has made through its input sequence. Specifically, it sets the internal member `m_inputIndex` back to `0`. Use this method when you need to re-process commands, messages, or tokens from the very beginning without reconstructing the `Bot` instance.

---

## Syntax

```cpp
void Bot::restart();
```

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Return Type | Description                               |
|-------------|-------------------------------------------|
| `void`      | This method does not return a value.      |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions or errors, as it performs only a trivial state assignment.

---

## Examples

### Example 1: Re-processing a command script

```cpp
#include "Bot.h"

int main() {
    // Construct a Bot that reads commands from a script
    Bot myBot("command_script.txt");

    // Process all commands once
    myBot.processAll();

    // Now that we've reached the end, restart from the beginning
    myBot.restart();

    // Re-run all commands from the very first one
    myBot.processAll();

    return 0;
}
```

### Example 2: Retry logic after a failed operation

```cpp
#include "Bot.h"

void performCriticalTask(Bot &bot) {
    // Try processing the next batch of instructions
    if (!bot.processNextBatch()) {
        // Something went wrong; restart processing and try again
        bot.restart();
        bot.processNextBatch();
    }
}

int main() {
    Bot bot("task_instructions.txt");

    // Perform the task, with an automatic retry if it fails
    performCriticalTask(bot);

    return 0;
}
```

---

## Notes

- **Internal State Affected**  
  - `m_inputIndex` is the zero-based index used by the Bot to track its current position in the input stream (lines, tokens, messages, etc.).  
  - Calling `restart()` simply resets `m_inputIndex` to `0`. It does **not** clear any other internal buffers, logs, or result accumulators.

- **Thread Safety**  
  - This method is **not** thread-safe by itself. If multiple threads may access the same `Bot` instance, guard calls to `restart()` (and other state-modifying methods) with an external mutex or synchronization primitive.

- **Performance**  
  - Runs in **O(1)** time since it performs only a single integer assignment.

- **Related Methods**  
  - `Bot::processNext()` / `Bot::processAll()`: Use in conjunction with `restart()` to control how and when the input stream is traversed.
  - `Bot::reset()` (if available): Clears additional state beyond just the input index.

---
```

# save

```markdown
# `Bot::save`

## Overview
Persists the current replay data managed by `Bot` to disk in a safe binary format. Prior to writing, it refreshes metadata such as the replay author and duration, exports the raw replay bytes, and then delegates to a safe write helper to atomically store the data at the specified path.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `path` | `std::filesystem::path const&` | Filesystem path where the replay should be saved. The file is written in binary mode using `file::writeBinarySafe`, ensuring partial writes do not corrupt the target file.

## Returns
`Result<>` – Represents success or failure:
- **Success:** An empty `Result` indicating the file was written successfully.
- **Failure:** Propagates the error from either `m_replay.exportData()` or `file::writeBinarySafe(...)`.

## Exceptions / Errors
- Returns an error if `m_replay.exportData()` fails (e.g., because internal replay state is invalid or serialization fails).
- Returns an error if `file::writeBinarySafe` fails (e.g., due to filesystem permissions, disk full, or an I/O error).

## Examples

### Example 1: Save replay to a standard path
```cpp
Bot myBot;
auto savePath = std::filesystem::path("replays/session1.gjr");
auto result = myBot.save(savePath);
if (result.isErr()) {
    logError("Failed to save replay: {}", result.unwrapErr());
}
```
This saves the replay to `replays/session1.gjr`, logging any error returned by `save`.

### Example 2: Save replay using temporary directory for testing
```cpp
Bot testBot;
auto tempDir = std::filesystem::temp_directory_path();
auto result = testBot.save(tempDir / "test_replay.gjr");
if (result.isOk()) {
    std::cout << "Replay saved successfully." << std::endl;
} else {
    std::cerr << "Save failed: " << result.unwrapErr() << std::endl;
}
```
Useful when running automated tests or temporary recording where the target file is located in a known scratch directory.

## Notes
- The function updates `m_replay.author` from `GJAccountManager::m_username` and recalculates `m_replay.duration` based on the last input frame before exporting. If the replay has no inputs, duration is set to `0`.
- Uses `Result<T>` semantics, so callers must inspect the result before assuming success.
- Writing is performed via `file::writeBinarySafe`, which typically writes to a temporary file and atomically replaces the destination to prevent corruption in case of interruptions.
- This method assumes `m_replay` and `utils::get<GJAccountManager>()` are properly initialized; otherwise, exported data may be invalid or unavailable.
```

# setLevelInfo

```markdown
# `Bot::setLevelInfo`

---

## Overview

`setLevelInfo` is a simple setter method on the `Bot` class that updates the bot’s internal replay data with the provided level metadata. By calling this function, you store a snapshot of the current game‐level configuration (a `gdr::Level` object) in the bot’s replay structure (`m_replay.levelInfo`). This ensures that all subsequent replay generation, analytics, or level‐specific logic have access to the correct level parameters.

---

## Function Signature

```cpp
void Bot::setLevelInfo(gdr::Level const& levelInfo);
```

---

## Parameters

| Name       | Type                      | Description                                                                 |
|------------|---------------------------|-----------------------------------------------------------------------------|
| `levelInfo`| `gdr::Level const&`       | A constant reference to a `gdr::Level` instance containing metadata and configuration for the current game level. This object will be copied into the bot’s internal replay structure. |

---

## Returns

This method does **not** return a value.

```cpp
void
```

---

## Exceptions / Errors

- **No exceptions are thrown directly by `setLevelInfo` itself.**  
- However, copying a `gdr::Level` may throw if its copy constructor or any underlying allocation fails (e.g., `std::bad_alloc`).  
- Ensure that you handle or propagate exceptions appropriately if you are using a custom `gdr::Level` implementation that can throw.

---

## Usage Examples

### Example 1: Basic Level Initialization

```cpp
#include "Bot.h"
#include "LevelParser.h"

int main() {
    // 1. Parse level configuration from a JSON file.
    gdr::Level forestLevel = LevelParser::parse("assets/levels/forest.json");

    // 2. Create a Bot instance.
    Bot myBot;

    // 3. Store the level configuration in the bot’s replay info.
    myBot.setLevelInfo(forestLevel);

    // 4. Proceed with bot initialization or gameplay.
    myBot.start();
    return 0;
}
```

### Example 2: Inline/Temporary Level Object

```cpp
#include "Bot.h"

int main() {
    Bot gameBot;

    // Directly create and set a temporary level object in one call.
    gameBot.setLevelInfo(gdr::Level{
        /* id         */  7,
        /* name       */ "Haunted Crypt",
        /* difficulty */ gdr::Difficulty::Hard,
        /* layout     */ {/* ... obstacles, enemies, etc. ... */}
    });

    // Later on, record or play back the replay using the stored level metadata.
    gameBot.recordReplay("haunted_crypt_replay.dat");
    return 0;
}
```

---

## Notes

- **Copy Semantics**  
  `setLevelInfo` performs a copy of the provided `gdr::Level` into the internal `m_replay.levelInfo`.  
  If `gdr::Level` is large or holds substantial resources, consider providing a move‐enabled overload or storing a smart pointer/reference to reduce copying overhead.

- **Thread Safety**  
  This method is **not** inherently thread-safe. If multiple threads can call `setLevelInfo` or access `m_replay` concurrently, external synchronization (e.g., a `std::mutex`) is required.

- **Replay Dependency**  
  Always call `setLevelInfo` **before** invoking any replay generation, analysis, or level-specific logic on the bot. Failing to do so may result in incomplete or corrupted replay data.

- **Extensibility**  
  If you later extend `gdr::Level` with additional fields (e.g., environment parameters, dynamic obstacles), this setter will automatically carry those fields into the replay, preserving full fidelity of the level state.

---

*End of Documentation for `Bot::setLevelInfo`*
```

# setPlatformer

# `Bot::setPlatformer`

---

## Overview

The `setPlatformer` method allows you to enable or disable “platformer” mode for a bot’s replay data. Internally, it sets the `platformer` flag on the bot’s `m_replay` member, which may influence how the replay is processed, rendered, or validated in a platformer-style game.

---

## Syntax

```cpp
void Bot::setPlatformer(bool platformer);
```

---

## Parameters

| Name         | Type    | Description                                                      |
|--------------|---------|------------------------------------------------------------------|
| `platformer` | `bool`  | `true` to mark the replay as a platformer-style game; <br>`false` to mark it otherwise (e.g., non-platformer). |

---

## Returns

| Type   | Description                                     |
|--------|-------------------------------------------------|
| `void` | This function does not return a value.          |

---

## Exceptions / Errors

This method is a simple setter and **does not** throw any exceptions or errors.  
All it does is update an internal flag in the bot’s replay data.

---

## Examples

### Example 1: Enable Platformer Mode

```cpp
#include "Bot.hpp"

int main() {
    Bot myBot;

    // Enable platformer mode for the replay
    myBot.setPlatformer(true);

    // ... now proceed to record/play a platformer-style replay ...
    return 0;
}
```

### Example 2: Disable Platformer Mode

```cpp
#include "Bot.hpp"

void configureBot(Bot& bot, bool isPlatformerGame) {
    // Configure the bot based on game type
    bot.setPlatformer(isPlatformerGame);
}

int main() {
    Bot aiBot;

    // Suppose this flag comes from a game configuration or user input
    bool userSelectedPlatformer = false;
    configureBot(aiBot, userSelectedPlatformer);

    // The bot’s replay is now marked as non-platformer
    // ... proceed with non-platformer replay processing ...
    return 0;
}
```

---

## Notes

- **Internal State**:  
  This setter directly modifies the `m_replay.platformer` field. Any subsequent replay logic that checks `m_replay.platformer` will adapt to the new setting.

- **Thread Safety**:  
  If you call `setPlatformer` concurrently from multiple threads, ensure proper synchronization around the `Bot` instance, as the method itself is not thread-safe.

- **Default Behavior**:  
  Unless explicitly set, the default value of `m_replay.platformer` depends on how `m_replay` is initialized in the `Bot` constructor. Consult the `Bot` class constructor for the initial default.

- **Usage Context**:  
  This method is typically called during bot initialization or configuration phases, before starting or replaying a session. It has no effect on performance-critical code paths beyond flipping a boolean flag.

---

*End of documentation for `Bot::setPlatformer`.*

# setState

# `Bot::setState`

---

## Overview

The `setState` method updates the internal state of a `Bot` instance. It assigns the provided `State` enumeration value to the bot’s private member `m_state`, allowing external code to drive the bot’s behavior through state transitions.

---

## Signature

```cpp
void Bot::setState(State state);
```

---

## Parameters

| Name   | Type   | Description                                |
| ------ | ------ | ------------------------------------------ |
| state  | `State`| The new state to assign to this `Bot`.     |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- **No exceptions thrown.**  
- This function performs a simple assignment and does not perform any error checking or validation.  
- It is the caller’s responsibility to ensure that the state transition is valid in the context of the bot’s overall state machine.

---

## Examples

### Example 1: Basic State Transition

```cpp
#include "Bot.h"
#include "State.h"

int main() {
    Bot myBot;

    // Transition the bot from its default state to the Idle state
    myBot.setState(State::Idle);

    // Later, move to the Active state to start processing
    myBot.setState(State::Active);

    return 0;
}
```

### Example 2: State Transition within a Control Loop

```cpp
#include "Bot.h"
#include "State.h"

void processBotState(Bot& bot) {
    switch (bot.getState()) {
        case State::Idle:
            // Prepare resources or wait for an event
            bot.setState(State::Initializing);
            break;

        case State::Initializing:
            // Initialization complete, go Active
            bot.setState(State::Active);
            break;

        case State::Active:
            // Perform main work
            // Once done, transition to Completed
            bot.setState(State::Completed);
            break;

        default:
            // Handle other or unknown states
            break;
    }
}

int main() {
    Bot myBot;
    processBotState(myBot);
    return 0;
}
```

---

## Notes

- **Direct Assignment**: This method directly assigns the new state without any side‑effects or callbacks.
- **Validation**: There is no built‑in validation of state transitions. If your application requires enforcing a valid state machine (e.g., preventing jump from `Completed` back to `Active`), implement those checks externally.
- **Thread Safety**: If multiple threads may call `setState` concurrently, you must protect the call (e.g., with a mutex) to avoid data races on `m_state`.
- **Performance**: State assignment is an O(1) operation; there are no dynamic allocations or expensive operations involved.