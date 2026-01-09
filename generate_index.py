import os
import json

def scan_docs_directory(base_path):
    """Scan the docs directory and generate a file index"""
    docs = []
    docs_path = os.path.join(base_path, 'docs')
    
    if not os.path.exists(docs_path):
        print(f"Error: {docs_path} does not exist")
        return docs
    
    # Walk through all directories
    for root, dirs, files in os.walk(docs_path):
        for file in files:
            if file.endswith('.md'):
                # Get the full path
                full_path = os.path.join(root, file)
                # Get relative path from docs folder
                rel_path = os.path.relpath(full_path, docs_path)
                # Convert Windows path to URL path
                rel_path = rel_path.replace('\\', '/')
                
                # Extract project and category
                parts = rel_path.split('/')
                project = parts[0] if len(parts) > 0 else ''
                category = '/'.join(parts[1:-1]) if len(parts) > 2 else ''
                
                docs.append({
                    'name': file.replace('.md', ''),
                    'file': file,
                    'fullPath': rel_path,
                    'project': project,
                    'category': category
                })
    
    return docs

if __name__ == '__main__':
    # Get the base path (parent of this script)
    base_path = os.path.dirname(os.path.abspath(__file__))
    
    # Scan the docs
    docs = scan_docs_directory(base_path)
    
    print(f"Found {len(docs)} documentation files")
    
    # Write to JSON file
    output_file = os.path.join(base_path, 'docs_index.json')
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(docs, f, indent=2)
    
    print(f"Index written to: {output_file}")
    
    # Also write JavaScript file
    js_file = os.path.join(base_path, 'docs_index.js')
    with open(js_file, 'w', encoding='utf-8') as f:
        f.write('// Auto-generated documentation index\n')
        f.write('const docsIndex = ')
        json.dump(docs, f, indent=2)
        f.write(';\n')
    
    print(f"JavaScript index written to: {js_file}")
