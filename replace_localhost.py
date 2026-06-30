import os, re

src_dir = r'd:\Neuronix Quant\apps\apps\dashboard\src'

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    original_content = content
    
    # regex to replace 'http://localhost:8000/path' with `${process.env.NEXT_PUBLIC_API_URL || '/api'}/path`
    content = re.sub(
        r"'http://localhost:8000/([^']+)'",
        r"`${process.env.NEXT_PUBLIC_API_URL || '/api'}/\1`",
        content
    )
    
    # same for URLs without trailing slash
    content = re.sub(
        r"'http://localhost:8000([^']*)'",
        r"`${process.env.NEXT_PUBLIC_API_URL || '/api'}\1`",
        content
    )

    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'Updated {filepath}')

for root, _, files in os.walk(src_dir):
    for f in files:
        if f.endswith('.tsx') or f.endswith('.ts'):
            process_file(os.path.join(root, f))
