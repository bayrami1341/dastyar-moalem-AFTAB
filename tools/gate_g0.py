#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Aftab Gate 0 (G0) Automated Compliance & Quality Auditor (v2.0 — Fixed)
ممیز دروازه صفر منظومه آفتاب — تفکیک قوانین کاتریج (.cartridge.js) از ماژول‌های HTML
"""
import os
import re
import subprocess
import sys

EXCLUDED_DIRS = {'.git', 'node_modules', 'dist', '.playwright-cli', '.aistudio', '__pycache__'}

UNSAFE_EVAL_PATTERNS = [
    (r'\beval\s*\(', 'استفاده از تابع ناامن eval ممنوع است'),
    (r'\bnew\s+Function\s*\(', 'استفاده از سازنده ناامن new Function ممنوع است'),
    (r'\b(?:setTimeout|setInterval)\s*\(\s*["\']', 'اجرای رشته در setTimeout/setInterval ممنوع است'),
]

EXTERNAL_RESOURCE_PATTERNS = [
    (r'<(?:script|link|img)[^>]+(?:src|href)\s*=\s*["\']https?://', 'بارگذاری منبع خارجی در تگ HTML نقض اصل ۱۰۰٪ آفلاین است'),
    (r'https?://(?:cdn\.|unpkg\.com|cdnjs\.|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|esm\.sh)', 'ارجاع به CDN یا فونت آنلاین خارجی ممنوع است'),
]


def check_js_syntax(filepath: str) -> str | None:
    try:
        res = subprocess.run(['node', '--check', filepath], capture_output=True, text=True, timeout=10)
        if res.returncode != 0:
            first_line = (res.stderr or res.stdout).strip().splitlines()[0] if (res.stderr or res.stdout).strip() else 'SyntaxError'
            return f'[SYNTAX_VALID] خطای نحوی جاوااسکریپت: {first_line}'
    except FileNotFoundError:
        return None
    except Exception as exc:
        return f'[SYNTAX_VALID] خطا در اجرای node --check: {exc}'
    return None


def audit_file(filepath: str) -> list[str]:
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()

    issues: list[str] = []
    norm_path = filepath.replace('\\', '/')
    is_cartridge = norm_path.endswith('.cartridge.js')
    is_html = norm_path.endswith('.html')

    # 1. Unsafe eval / dynamic execution (all files)
    for pat, msg in UNSAFE_EVAL_PATTERNS:
        if re.search(pat, content):
            issues.append(f'[NO_UNSAFE_EVAL] {msg}')

    # 2. Strict offline check (all files)
    for pat, msg in EXTERNAL_RESOURCE_PATTERNS:
        if re.search(pat, content, re.IGNORECASE):
            issues.append(f'[OFFLINE_ZERO_CDN] {msg}')

    # 3. Cartridge-specific rules (.cartridge.js)
    if is_cartridge:
        syn_err = check_js_syntax(filepath)
        if syn_err:
            issues.append(syn_err)
        if 'window.AFTAB_CARTRIDGE' not in content:
            issues.append('[CARTRIDGE_CONTRACT] تعریف window.AFTAB_CARTRIDGE یافت نشد')
        m_id = re.search(r'\bid\s*:\s*["\']([^"\']+)["\']', content)
        if not m_id:
            issues.append('[CARTRIDGE_CONTRACT] فیلد meta.id در کاتریج تعریف نشده است')
        elif not re.match(r'^[a-z][a-z0-9_]*$', m_id.group(1)):
            issues.append(f'[CARTRIDGE_CONTRACT] شناسه meta.id ({m_id.group(1)}) باید lower_snake یکتا باشد نه مسیر فایل')
        if not re.search(r'\b(bank|generator)\s*:', content):
            issues.append('[CARTRIDGE_CONTRACT] کاتریج باید حداقل یکی از فیلدهای bank یا generator را داشته باشد')
        if not re.search(r'\bisCorrect\s*:', content):
            issues.append('[CARTRIDGE_CONTRACT] تابع isCorrect در کاتریج تعریف نشده است')

    # 4. Standalone HTML module rules (excluding root index.html)
    if is_html:
        base = os.path.basename(norm_path)
        if base != 'index.html':
            has_nav = bool(re.search(r'href\s*=\s*["\'](?:\./|\.\./)*index\.html["\']|history\.back\s*\(|location\.href', content))
            if not has_nav:
                issues.append('[NO_DEADLOCK] لینک یا سازوکار بازگشت به خانه در فایل HTML یافت نشد')
        if 'AftabMath' in content and not re.search(r'AftabMath\.(compareExact|evaluateExact)', content):
            issues.append('[SAFE_DECIMALS] ارجاع به AftabMath بدون استفاده از compareExact/evaluateExact')

    return issues


def main() -> int:
    targets = sys.argv[1:] if len(sys.argv) > 1 else ['cartridges']
    print('🔍 اجرای ممیز دروازه صفر آفتاب (Gate G0 v2.0 — File-Type Aware)...')
    checked = 0
    failed = 0

    for target in targets:
        if os.path.isfile(target):
            files_to_check = [target]
        elif os.path.isdir(target):
            files_to_check = []
            for root, dirs, files in os.walk(target):
                dirs[:] = [d for d in dirs if d not in EXCLUDED_DIRS]
                for fn in sorted(files):
                    if fn.endswith(('.html', '.js')):
                        files_to_check.append(os.path.join(root, fn))
        else:
            print(f'⚠️ مسیر یافت نشد: {target}')
            continue

        for fp in files_to_check:
            checked += 1
            errs = audit_file(fp)
            if errs:
                failed += 1
                print(f'❌ {fp}:')
                for e in errs:
                    print(f'   - {e}')
            else:
                print(f'✅ {fp}')

    print(f'\nنتیجه: {checked - failed}/{checked} فایل بدون خطا')
    return 0 if failed == 0 and checked > 0 else 1


if __name__ == '__main__':
    sys.exit(main())
