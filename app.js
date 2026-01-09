// State management
let currentDoc = null;
let allDocs = [];
let filteredDocs = [];

// Initialize the application
function init() {
    loadDocuments();
    renderNavigation();
    setupEventListeners();
    updateStats();
}

// Load documents from the auto-generated index
function loadDocuments() {
    // docsIndex is loaded from docs_index.js
    if (typeof docsIndex !== 'undefined') {
        allDocs = docsIndex;
        filteredDocs = [...allDocs];
        console.log('Total docs loaded:', allDocs.length);
    } else {
        console.error('docsIndex not found! Make sure docs_index.js is loaded.');
    }
}

// Render the navigation sidebar
function renderNavigation() {
    const nav = document.getElementById('docNavigation');
    
    // Clear any loading message
    nav.innerHTML = '';
    
    const grouped = {};
    
    filteredDocs.forEach(doc => {
        const project = doc.project;
        if (!grouped[project]) {
            grouped[project] = {};
        }
        
        const category = doc.category || 'root';
        if (!grouped[project][category]) {
            grouped[project][category] = [];
        }
        
        grouped[project][category].push(doc);
    });
    
    let html = '';
    
    for (const project in grouped) {
        html += `<div class="project-section">`;
        html += `<div class="project-header" onclick="toggleProject('${project}')">
                    <span class="toggle-icon">▼</span>
                    <span class="project-name">${project}</span>
                 </div>`;
        html += `<div class="project-content" id="project-${project}">`;
        
        for (const category in grouped[project]) {
            if (category === 'root') {
                grouped[project][category].forEach(doc => {
                    html += createDocLink(doc);
                });
            } else {
                html += `<div class="category-section">`;
                html += `<div class="category-header" onclick="toggleCategory('${project}-${category}')">
                            <span class="toggle-icon">▼</span>
                            <span class="category-name">${category}</span>
                         </div>`;
                html += `<div class="category-content" id="category-${project}-${category}">`;
                
                grouped[project][category].forEach(doc => {
                    html += createDocLink(doc);
                });
                
                html += `</div></div>`;
            }
        }
        
        html += `</div></div>`;
    }
    
    nav.innerHTML = html || '<div class="no-results">No documents found</div>';
}

// Create a document link element
function createDocLink(doc) {
    const isActive = currentDoc && currentDoc.fullPath === doc.fullPath;
    return `<div class="doc-link ${isActive ? 'active' : ''}" 
                 onclick="loadDocument('${doc.fullPath}')" 
                 title="${doc.fullPath}">
                <span class="doc-icon">📄</span>
                <span class="doc-name">${doc.name}</span>
            </div>`;
}

// Toggle project visibility
function toggleProject(project) {
    const content = document.getElementById(`project-${project}`);
    const header = content.previousElementSibling;
    const icon = header.querySelector('.toggle-icon');
    
    if (content.style.display === 'none') {
        content.style.display = 'block';
        icon.textContent = '▼';
    } else {
        content.style.display = 'none';
        icon.textContent = '▶';
    }
}

// Toggle category visibility
function toggleCategory(id) {
    const content = document.getElementById(`category-${id}`);
    const header = content.previousElementSibling;
    const icon = header.querySelector('.toggle-icon');
    
    if (content.style.display === 'none') {
        content.style.display = 'block';
        icon.textContent = '▼';
    } else {
        content.style.display = 'none';
        icon.textContent = '▶';
    }
}

// Load and display a document
async function loadDocument(fullPath) {
    const doc = allDocs.find(d => d.fullPath === fullPath);
    if (!doc) return;
    
    currentDoc = doc;
    renderNavigation();
    
    const contentDiv = document.getElementById('docContent');
    contentDiv.innerHTML = '<div class="loading">Loading document...</div>';
    
    try {
        // Construct the fetch URL - fullPath already contains the complete path
        const fetchUrl = `docs/${fullPath}`;
        console.log('Fetching:', fetchUrl);
        
        const response = await fetch(fetchUrl);
        console.log('Response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const markdown = await response.text();
        console.log('Markdown loaded, length:', markdown.length);
        
        // Parse individual functions from the markdown
        const functions = parseMarkdownFunctions(markdown);
        console.log('Functions found:', functions.length);
        
        if (functions.length === 0) {
            // If no functions found, render the whole document
            const html = marked.parse(markdown);
            renderFullDocument(doc, html);
            return;
        }
        
        // Render functions list
        renderFunctionsList(doc, functions, markdown);
        
    } catch (error) {
        console.error('Error loading document:', error);
        contentDiv.innerHTML = `
            <div class="error">
                <h2>Error Loading Document</h2>
                <p>Could not load <code>${fullPath}</code></p>
                <p class="error-detail">${error.message}</p>
                <p style="margin-top: 1rem; font-size: 0.875rem;">Check browser console (F12) for more details.</p>
            </div>
        `;
    }
}

// Apply syntax highlighting to code blocks
function highlightCodeBlocks() {
    const codeBlocks = document.querySelectorAll('pre code');
    codeBlocks.forEach(block => {
        block.classList.add('hljs');
    });
}

// Search functionality
function handleSearch(query) {
    query = query.toLowerCase().trim();
    
    if (!query) {
        filteredDocs = [...allDocs];
    } else {
        filteredDocs = allDocs.filter(doc => {
            return doc.name.toLowerCase().includes(query) ||
                   doc.fullPath.toLowerCase().includes(query) ||
                   doc.project.toLowerCase().includes(query) ||
                   doc.category.toLowerCase().includes(query);
        });
    }
    
    renderNavigation();
    updateStats();
}

// Parse markdown to extract individual function documentations
function parseMarkdownFunctions(markdown) {
    const functions = [];
    
    // Split by top-level headers (# FunctionName) that are not inside code blocks
    const lines = markdown.split('\n');
    let currentSection = '';
    let currentFunctionName = '';
    let inCodeBlock = false;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        // Track code blocks
        if (line.trim().startsWith('```')) {
            inCodeBlock = !inCodeBlock;
        }
        
        // Check for top-level header (# FunctionName) outside code blocks
        if (!inCodeBlock && /^#\s+[^\s#]/.test(line)) {
            // Save previous section if it exists
            if (currentFunctionName && currentSection) {
                const functionName = currentFunctionName.trim();
                // Skip if it looks like a generic title
                if (!functionName.includes(' Class ') && functionName.length <= 100) {
                    functions.push({
                        name: functionName,
                        content: currentSection.trim()
                    });
                }
            }
            
            // Start new section
            currentFunctionName = line.replace(/^#\s+/, '');
            currentSection = line + '\n';
        } else {
            currentSection += line + '\n';
        }
    }
    
    // Don't forget the last section
    if (currentFunctionName && currentSection) {
        const functionName = currentFunctionName.trim();
        if (!functionName.includes(' Class ') && functionName.length <= 100) {
            functions.push({
                name: functionName,
                content: currentSection.trim()
            });
        }
    }
    
    return functions;
}

// Render full document (when no functions found)
function renderFullDocument(doc, html) {
    const contentDiv = document.getElementById('docContent');
    contentDiv.innerHTML = `
        <div class="doc-header">
            <div class="breadcrumb">
                <span>${doc.project}</span>
                ${doc.category ? `<span class="separator">›</span><span>${doc.category.replace(/\//g, ' › ')}</span>` : ''}
            </div>
            <h1>${doc.name}</h1>
        </div>
        <div class="doc-body">
            ${html}
        </div>
    `;
    highlightCodeBlocks();
}

// Render functions list and viewer
function renderFunctionsList(doc, functions, fullMarkdown) {
    const contentDiv = document.getElementById('docContent');
    
    let functionsListHtml = functions.map((func, index) => `
        <div class="function-item" onclick="showFunction(${index})">
            <span class="function-icon">⚡</span>
            <span class="function-name">${escapeHtml(func.name)}</span>
        </div>
    `).join('');
    
    contentDiv.innerHTML = `
        <div class="doc-header">
            <div class="breadcrumb">
                <span>${doc.project}</span>
                ${doc.category ? `<span class="separator">›</span><span>${doc.category.replace(/\//g, ' › ')}</span>` : ''}
            </div>
            <h1>${doc.name}</h1>
            <div class="function-count">${functions.length} function${functions.length !== 1 ? 's' : ''} documented</div>
        </div>
        
        <div class="functions-container">
            <div class="functions-sidebar">
                <div class="functions-header">
                    <h3>Functions</h3>
                    <button onclick="showAllFunctions()" class="view-all-btn">View All</button>
                </div>
                <div class="functions-list">
                    ${functionsListHtml}
                </div>
            </div>
            
            <div class="function-content" id="functionContent">
                <div class="function-welcome">
                    <p>Select a function from the list to view its documentation</p>
                </div>
            </div>
        </div>
    `;
    
    // Store functions data globally for showFunction
    window.currentFunctions = functions;
    window.currentFullMarkdown = fullMarkdown;
}

// Show a specific function
window.showFunction = function(index) {
    const func = window.currentFunctions[index];
    const contentDiv = document.getElementById('functionContent');
    
    const html = marked.parse(func.content);
    
    contentDiv.innerHTML = `
        <div class="function-detail">
            ${html}
        </div>
    `;
    
    highlightCodeBlocks();
    
    // Update active state
    document.querySelectorAll('.function-item').forEach((item, i) => {
        item.classList.toggle('active', i === index);
    });
};

// Show all functions
window.showAllFunctions = function() {
    const contentDiv = document.getElementById('functionContent');
    
    const allFunctionsHtml = window.currentFunctions.map(func => {
        const html = marked.parse(func.content);
        return `<div class="function-section">${html}</div>`;
    }).join('<hr class="function-separator">');
    
    contentDiv.innerHTML = `
        <div class="all-functions">
            <h2>All Functions</h2>
            ${allFunctionsHtml}
        </div>
    `;
    
    highlightCodeBlocks();
    
    // Remove active state from all items
    document.querySelectorAll('.function-item').forEach(item => {
        item.classList.remove('active');
    });
};

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Update statistics
function updateStats() {
    const statsDiv = document.getElementById('stats');
    if (statsDiv) {
        const projectCount = new Set(allDocs.map(d => d.project)).size;
        statsDiv.innerHTML = `
            <p><strong>${allDocs.length}</strong> documentation files</p>
            <p><strong>${projectCount}</strong> projects</p>
            <p>Use the search bar or navigate the sidebar to explore the docs</p>
        `;
    }
}

// Setup event listeners
function setupEventListeners() {
    const searchInput = document.getElementById('searchInput');
    let searchTimeout;
    
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            handleSearch(e.target.value);
        }, 300);
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + K to focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            searchInput.focus();
        }
        
        // Escape to clear search
        if (e.key === 'Escape' && document.activeElement === searchInput) {
            searchInput.value = '';
            handleSearch('');
        }
    });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
