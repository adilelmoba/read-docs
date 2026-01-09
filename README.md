# Documentation Viewer

A modern, responsive web-based documentation viewer for browsing markdown documentation files. Automatically extracts and displays individual function documentation from your markdown files.

## ✨ Features

- 📁 **Hierarchical Navigation**: Browse documentation organized by projects and categories
- ⚡ **Function-Level View**: Each markdown file is parsed to show individual functions
- 🔍 **Full-Text Search**: Quickly find documents by name, path, or project
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- 🎨 **Clean Interface**: Modern UI with syntax highlighting for code blocks
- ⌨️ **Keyboard Shortcuts**: Quick navigation with keyboard commands
- 🔄 **Auto-Generated Index**: Automatically scans your docs folder

---

## 🚀 Quick Start

### Step 1: Generate the Documentation Index

**Before** opening the viewer, you need to scan your documentation files:

#### Windows (PowerShell)
```powershell
cd "path\to\docs"
python generate_index.py
```

#### macOS / Linux
```bash
cd /path/to/docs
python3 generate_index.py
```

This creates `docs_index.js` which contains all your documentation file paths.

### Step 2: Start a Local Web Server

You **must** use a web server (double-clicking `index.html` won't work).

#### Windows (PowerShell)

**Option 1 - Python (Recommended)**
```powershell
# Navigate to the docs folder
cd "C:\Users\YourName\Downloads\Send to Ruben\docs"

# Start Python web server
python -m http.server 8000

# Open your browser to: http://localhost:8000
```

---

## 📖 How to Use

### Navigation

1. **Browse Projects**: 
   - Click on project names (e.g., `eclipsemenu`, `kitinerary`) to expand/collapse
   - Click on category folders to expand/collapse subcategories
   - Click on any `.md` file to view its contents

2. **View Functions**:
   - When you open a file, you'll see a list of all functions documented in it
   - Click on any function name to view just that function's documentation
   - Click **"View All"** to see all functions in one view

3. **Search**:
   - Use the search box at the top to filter documents
   - Press `Ctrl/Cmd + K` to quickly focus the search bar
   - Press `Escape` to clear the search

### Keyboard Shortcuts

- `Ctrl/Cmd + K` - Focus search bar
- `Escape` - Clear search

---

## 🔄 Updating Documentation

When you add, remove, or rename `.md` files in the `docs` folder:

1. **Re-run the index generator**:
   ```bash
   python generate_index.py
   ```

2. **Refresh your browser**

That's it! The viewer will automatically pick up the changes.

---

## 📁 Project Structure

```
docs/
├── index.html              # Main web page
├── app.js                  # Application logic
├── styles.css              # Styling
├── generate_index.py       # Index generator script
├── docs_index.js           # Auto-generated file index (created by script)
├── docs_index.json         # JSON version of the index
├── README.md               # This file
└── docs/                   # Your documentation folder
    ├── eclipsemenu/        # Project 1
    │   └── cpp/
    │       ├── include/
    │       └── src/
    └── kitinerary/         # Project 2
        ├── cpp/
        │   ├── cli/
        │   ├── knowledgedb-generator/
        │   ├── lib/
        │   ├── osm/
        │   └── tools/
        └── python/
            └── lib/
```

---

## ❓ Troubleshooting

### "Files not loading" or "404 errors"

**Solution:** Make sure you ran `python generate_index.py` before opening the viewer.

### "Nothing appears in the sidebar"

**Solution:** 
1. Check that `docs_index.js` exists in your docs folder
2. Open browser console (F12) and look for errors
3. Re-run `python generate_index.py`

### "Can't connect to localhost:8000"

**Solution:**
1. Make sure the web server is running (you should see "Serving HTTP..." in the terminal)
2. Check that you're in the correct directory
3. Try a different port: `python -m http.server 8080`

### "Python not found"

**Solution:**
- **Windows**: Install Python from [python.org](https://www.python.org/downloads/) and make sure to check "Add Python to PATH"
- **macOS**: Install via `brew install python3`
- **Linux**: Install via package manager (`apt`, `yum`, etc.)

### "Port already in use"

**Solution:** Use a different port:
```bash
python -m http.server 8080
```
Then open: http://localhost:8080

---

## 🌐 Browser Compatibility

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ⚠️ Internet Explorer (not supported)
npm install -g http-server

# Start server
http-server -p 8000
```

#### Linux

**Option 1 - Python**
```bash
# Navigate to the docs folder
cd ~/docs

# Start Python web server
python3 -m http.server 8000

# Open your browser to: http://localhost:8000
```

**Option 2 - Node.js**
```bash
# Install http-server (one time only)
sudo npm install -g http-server

# Start server
http-server -p 8000
```

### Step 3: Open in Browser

Open your web browser and go to:
```
http://localhost:8000
```

---

## 📝 Complete Setup Guide

### Prerequisites

**Required:**
- Python 3.x (for generating the index and running the server)

**Optional:**
- Node.js (alternative web server)
- VS Code with Live Server extension (easiest option)

### Installation Steps

#### 1. Verify Python is Installed

**Windows:**
```powershell
python --version
```

**macOS/Linux:**
```bash
python3 --version
```

If Python is not installed:
---

## 🎨 Customization

### Changing Theme Colors

Edit `styles.css` and modify the CSS variables:

```css
:root {
    --primary-color: #2563eb;      /* Main theme color */
    --primary-hover: #1d4ed8;      /* Hover color */
    --background: #ffffff;          /* Page background */
    --text-primary: #0f172a;        /* Text color */
    /* ... more variables ... */
}
```

### Adding New Projects

1. Add your markdown files to the `docs/` folder in any structure:
   ```
   docs/
   └── your-project/
       └── your-category/
           └── your-file.md
   ```

2. Re-run the index generator:
   ```bash
   python generate_index.py
   ```

3. Refresh your browser

That's it! The viewer automatically picks up any folder structure.

---

## 💡 Tips

1. **Function Names**: The viewer parses level-1 headers (`# FunctionName`) as individual functions
2. **Code Blocks**: Use triple backticks for code blocks - they'll be syntax highlighted
3. **Large Files**: If a file has many functions, use the function list sidebar to navigate
4. **Search**: Search works across file names, paths, and project names

---

## 🛠️ Technical Details

### Dependencies

- **marked.js** - Markdown parser (loaded from CDN)
- **Python 3.x** - For generating the file index

### How It Works

1. `generate_index.py` scans the `docs/` folder and creates `docs_index.js`
2. `index.html` loads the index and displays the file tree
3. When you click a file, `app.js` fetches it and parses it for functions
4. Each function is extracted and displayed separately

---

## 📄 License

This documentation viewer is provided as-is for viewing the included documentation files.

---

## 🆘 Need Help?

1. Check the **Troubleshooting** section above
2. Open browser console (F12) to see error messages
3. Make sure you ran `python generate_index.py` before starting
4. Verify the web server is running on port 8000

---

**Happy documenting! 📚**d          # This file
└── docs/              # Documentation files
    ├── eclipsemenu/   # EclipseMenu project docs
    │   └── cpp/
    └── kitinerary/    # KItinerary project docs
        ├── cpp/
        └── python/
```

## Documentation Structure

The viewer currently includes documentation for:

### EclipseMenu
- C++ components and utilities
- Main application documentation
- Custom settings

### KItinerary
- CLI tools
- Knowledge database generators
- Library functions (barcode decoding, extractors, etc.)
- OSM data handling
- Python RSP tools

## Customization

### Adding New Documentation

To add new documentation files:

1. Add your `.md` files to the appropriate location in the `docs/` folder
2. Update the `docsStructure` object in `app.js` to include the new files

Example:
```javascript
const docsStructure = {
    "your-project": {
        "category": ["your-file.md"]
    }
};
```

### Styling

You can customize the appearance by modifying `styles.css`. Key CSS variables are defined in the `:root` selector:

- `--primary-color`: Main theme color
- `--background`: Page background color
- `--text-primary`: Primary text color
- And many more...

## Browser Compatibility

This documentation viewer works best in modern browsers:
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ⚠️ Internet Explorer (not recommended)

## Dependencies

- **marked.js**: Markdown parsing (loaded from CDN)
  - https://cdn.jsdelivr.net/npm/marked/marked.min.js

## Troubleshooting

### Documents not loading?
- Make sure you're using a local web server (not just opening the file directly)
- Check that the `docs/` folder structure matches the `docsStructure` in `app.js`
- Open browser console (F12) to check for any errors

### Search not working?
- Clear your browser cache
- Make sure JavaScript is enabled
- Try refreshing the page

### Styling issues?
- Clear browser cache
- Check that `styles.css` is in the same directory as `index.html`
- Try a different browser

## License

This documentation viewer is provided as-is for viewing the included documentation files.

## Support

For issues or questions about the documentation content, refer to the respective project repositories:
- EclipseMenu
- KItinerary
