#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Aftab Gate 0 (G0) Automated Compliance & Quality Auditor
تست دروازه‌ای خودکار برای هوش‌های مصنوعی ناظر و بازرسان فنی
"""
import os, re, sys

RULES = [
    ("NO_EVAL", r'\beval\s*\(', "استفاده از تابع ناامن eval ممنوع است"),
    ("NO_EXTERNAL_CDN", r'https?://(cdn|unpkg|cdnjs|fonts\.googleapis)', "استفاده از CDN خارجی نقض اصل آفلاین است"),
    ("SAFE_DECIMALS", r'AftabMath\.(compareExact|evaluateExact)', "محاسبات باید بر پایه حساب گویای دقیق باشد"),
    ("NO_DEADLOCK", r'href=["\']index\.html["\']', "دکمه بازگشت به خانه در صفحه اجباری است")
]

def audit_file(filepath):
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    issues = []
    for code, pattern, desc in RULES:
        if code in ["SAFE_DECIMALS", "NO_DEADLOCK"]:
            if not re.search(pattern, content):
                issues.append(f"[{code}] {desc}")
        else:
            if re.search(pattern, content):
                issues.append(f"[{code}] {desc}")
    return issues

if __name__ == "__main__":
    print("🔍 اجرای تست دروازه صفر آفتاب (Gate 0 Audit)...")
    has_err = False
    for root, _, files in os.walk('.'):
        for file in files:
            if file.endswith(('.html', '.js')):
                p = os.path.join(root, file)
                errs = audit_file(p)
                if errs:
                    print(f"❌ {p}:")
                    for e in errs: print(f"   - {e}")
                    has_err = True
    if not has_err:
        print("✅ تمامی فایل‌ها منطبق بر استانداردهای طلایی P0 و ۱۰۰٪ آفلاین هستند.")
        sys.exit(0)
    else:
        sys.exit(1)
