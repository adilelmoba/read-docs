# EventTriggered

```markdown
# `EventTriggered` Function Documentation

## Overview

The `EventTriggered` function is a utility designed to trigger an event at regular intervals. It checks whether the specified time interval has elapsed since the last update. If so, it updates the internal timestamp and returns `true` to indicate that the event should be processed. Otherwise, it returns `false`.

This function is commonly used in game loops, animation systems, or any scenario where periodic actions need to be scheduled without relying on fixed frame rates.

## Parameters

| Parameter     | Type     | Description                          |
|---------------|----------|--------------------------------------|
| `interval`    | `double` | The time interval (in seconds) after which the event should be triggered. |

## Returns

- **Type**: `bool`
- **Description**: 
  - `true` if the interval has elapsed since the last update.
  - `false` if the interval has not yet elapsed.

## Exceptions/Errors

- **None**. The function is designed to be safe and does not throw exceptions.
- **Precondition**: The function relies on `lastUpdateTime` being initialized before first use. If `lastUpdateTime` is uninitialized, behavior is undefined.

## Examples

### Example 1: Triggering a Game Update Every 0.5 Seconds

```cpp
double lastUpdateTime = 0.0; // Initialize before first use

void GameLoop()
{
    double currentTime = GetTime();
    if (EventTriggered(0.5)) // Trigger every 0.5 seconds
    {
        UpdateGameLogic();
    }
}
```

### Example 2: Scheduling a Timer-Based Animation

```cpp
double lastUpdateTime = 0.0;

void AnimationFrame()
{
    if (EventTriggered(0.1)) // Trigger every 0.1 seconds (10 FPS)
    {
        AdvanceAnimationFrame();
    }
}
```

## Notes

- **State Dependency**: The function relies on a global or static variable `lastUpdateTime` to track the last time the event was triggered. This variable must be initialized before calling `EventTriggered` for the first time.
- **Time Measurement**: The function uses `GetTime()` to obtain the current time. Ensure that `GetTime()` returns time in seconds and is consistent with your application’s timing system.
- **Performance**: The function is lightweight and efficient, making it suitable for high-frequency updates.
- **Thread Safety**: The function is not thread-safe. If used in a multithreaded environment, ensure `lastUpdateTime` is accessed and modified in a thread-safe manner.
- **Precision**: Since the function uses `double` for time, it can handle fractional seconds with high precision, but be cautious of floating-point arithmetic errors over long periods.

> **Best Practice**: Initialize `lastUpdateTime` to `GetTime()` at the start of your application or module to ensure accurate timing from the beginning.
```

# main

# `main` Function Documentation

## Overview

The `main` function serves as the entry point and primary game loop for a Tetris game built with the raylib library. It initializes the game window, loads assets (such as fonts), creates a game instance, and manages the game loop until the window is closed. During each iteration, it handles input, updates game logic (including timed block movements), renders the game state, and displays UI elements such as score, next piece preview, and game-over messages.

This function orchestrates the entire game experience, including rendering, input handling, and state management, making it the central control point for the application.

## Parameters

This function does not accept any parameters. It relies on global or static state (e.g., `game`, `font`, `music`) and raylib’s built-in functions for initialization and rendering.

## Returns

- **Type**: `int`
- **Description**: 
  - Returns `0` upon successful completion (when the window is closed).
  - In practice, this is a standard convention for C/C++ entry points — no meaningful return value is used in this context.

## Exceptions/Errors

- **None**. The function is designed to handle typical game loop scenarios gracefully.
- **Precondition**: The function assumes that raylib’s initialization functions (`InitWindow`, `SetTargetFPS`, `LoadFontEx`, etc.) are called successfully before execution. If any of these fail (e.g., due to missing files or invalid parameters), the behavior is undefined.
- **Resource Management**: If the game fails to load assets (e.g., `monogram.ttf`), the program may crash or behave unexpectedly. The code does not include error handling for asset loading failures.
- **Thread Safety**: The function is not thread-safe — it assumes single-threaded execution, which is typical for raylib applications.

## Examples

### Example 1: Basic Game Loop Structure

```cpp
int main()
{
    InitWindow(800, 600, "My Game");
    SetTargetFPS(60);

    // Load assets
    Font font = LoadFontEx("Fonts/arial.ttf", 32, 0, 0);
    Game game = Game();

    while (!WindowShouldClose())
    {
        UpdateMusicStream(game.music);
        game.HandleInput();
        if (EventTriggered(0.2))
        {
            game.MoveBlockDown();
        }

        BeginDrawing();
        ClearBackground(WHITE);
        game.Draw();
        EndDrawing();
    }

    CloseWindow();
    return 0;
}
```

### Example 2: Extending with Additional UI Elements

```cpp
int main()
{
    InitWindow(800, 600, "Tetris with Scoreboard");
    SetTargetFPS(60);

    Font font = LoadFontEx("Fonts/monogram.ttf", 64, 0, 0);
    Game game = Game();

    while (!WindowShouldClose())
    {
        UpdateMusicStream(game.music);
        game.HandleInput();
        if (EventTriggered(0.2))
        {
            game.MoveBlockDown();
        }

        BeginDrawing();
        ClearBackground(darkBlue);

        // Draw score
        char scoreText[10];
        sprintf(scoreText, "%d", game.score);
        Vector2 textSize = MeasureTextEx(font, scoreText, 38, 2);
        DrawTextEx(font, scoreText, {320 + (170 - textSize.x) / 2, 65}, 38, 2, WHITE);

        // Draw game over message
        if (game.gameOver)
        {
            DrawTextEx(font, "GAME OVER", {320, 450}, 38, 2, WHITE);
        }

        game.Draw();
        EndDrawing();
    }

    CloseWindow();
    return 0;
}
```

## Notes

- **Game Loop Structure**: The function uses a standard game loop pattern: check for window close, update game state, render UI, and repeat. This is a common pattern in game development.
- **Timing**: The `EventTriggered(0.2)` call ensures that block movement occurs every 0.2 seconds, regardless of frame rate — making the game logic independent of rendering speed.
- **UI Rendering**: The function renders static UI elements (score, next piece preview, game over message) using `DrawTextEx` and `DrawRectangleRounded`. These are positioned using hardcoded coordinates — for a more scalable design, consider using a UI system or dynamic positioning.
- **Asset Loading**: The font is loaded using `LoadFontEx`, which requires the font file `monogram.ttf` to be present in the `Font/` directory. Missing assets will cause runtime crashes.
- **Performance**: The function is optimized for real-time rendering with `SetTargetFPS(60)`, ensuring smooth gameplay.
- **Memory Management**: The function does not explicitly manage memory for loaded assets (e.g., `font`, `game`). In a production environment, you should ensure proper cleanup using `UnloadFont` and `CloseWindow`.
- **Extensibility**: The function can be extended to include more UI elements, animations, or game states (e.g., pause, level progression) by modifying the game loop and rendering logic.
- **Best Practice**: Always call `CloseWindow()` at the end to free resources and avoid memory leaks.

> **Recommendation**: For production use, wrap asset loading in try-catch or error-checking blocks to handle missing files gracefully. Also, consider using a state machine or event-driven architecture for more complex game logic.