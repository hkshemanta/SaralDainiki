#!/usr/bin/env python3
"""
Version Manager for Android App
- Tracks version history in version_history.json
- Scans build.gradle for current versionCode/versionName
- Compares file changes since last version
- Suggests next version based on track & changes
"""

import json, os, re, hashlib, sys
from pathlib import Path
from datetime import datetime

HISTORY_FILE = "version_history.json"
GRADLE_FILE = "android/app/build.gradle"

# Directories/files to scan for changes
SCAN_DIRS = ["src", "android/app/src/main"]
IGNORE_PATTERNS = [
    "__pycache__", "node_modules", ".git", "build", ".gradle",
    "version_history.json", ".DS_Store"
]


def load_history():
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, "r") as f:
            return json.load(f)
    return {"versions": []}


def save_history(data):
    with open(HISTORY_FILE, "w") as f:
        json.dump(data, f, indent=2)
    print(f"\n💾 History saved to {HISTORY_FILE}")


def read_gradle():
    if not os.path.exists(GRADLE_FILE):
        print(f"❌ {GRADLE_FILE} not found!")
        return None, None
    with open(GRADLE_FILE, "r") as f:
        content = f.read()
    vc_match = re.search(r'versionCode\s+(\d+)', content)
    vn_match = re.search(r'versionName\s+"([^"]+)"', content)
    vc = int(vc_match.group(1)) if vc_match else None
    vn = vn_match.group(1) if vn_match else None
    return vc, vn


def update_gradle(new_code, new_name):
    with open(GRADLE_FILE, "r") as f:
        content = f.read()
    content = re.sub(r'(versionCode\s+)\d+', f'\\g<1>{new_code}', content)
    content = re.sub(r'(versionName\s+)"[^"]+"', f'\\1"{new_name}"', content)
    with open(GRADLE_FILE, "w") as f:
        f.write(content)
    print(f"✅ Updated {GRADLE_FILE}: versionCode={new_code}, versionName=\"{new_name}\"")


def file_hash(filepath):
    try:
        with open(filepath, "rb") as f:
            return hashlib.md5(f.read()).hexdigest()
    except (IOError, PermissionError):
        return None


def scan_files():
    """Return dict of {relative_path: md5_hash} for tracked files."""
    files = {}
    for scan_dir in SCAN_DIRS:
        if not os.path.exists(scan_dir):
            continue
        for root, dirs, filenames in os.walk(scan_dir):
            dirs[:] = [d for d in dirs if d not in IGNORE_PATTERNS]
            for fname in filenames:
                if any(p in fname for p in IGNORE_PATTERNS):
                    continue
                fpath = os.path.join(root, fname)
                rel = os.path.relpath(fpath)
                h = file_hash(fpath)
                if h:
                    files[rel] = h
    return files


def compare_snapshots(old_snap, new_snap):
    old_files = set(old_snap.keys())
    new_files = set(new_snap.keys())
    added = new_files - old_files
    removed = old_files - new_files
    modified = {f for f in old_files & new_files if old_snap[f] != new_snap[f]}
    return added, removed, modified


def classify_changes(added, removed, modified):
    """Classify changes into major/minor/patch categories."""
    all_changed = added | removed | modified
    if not all_changed:
        return "none", []

    reasons = []
    has_major = False
    has_minor = False

    for f in all_changed:
        fl = f.lower()
        # Major: manifest, gradle, native java changes
        if any(x in fl for x in ["androidmanifest", "build.gradle", "mainactivity"]):
            has_major = True
            reasons.append(f"  🔴 MAJOR: {f}")
        # Minor: new features, pages, components
        elif any(x in fl for x in ["features/", "pages/", "components/"]) and f in added:
            has_minor = True
            reasons.append(f"  🟡 MINOR (new): {f}")
        elif any(x in fl for x in ["features/", "pages/"]):
            has_minor = True
            reasons.append(f"  🟡 MINOR (changed): {f}")
        # Patch: everything else
        else:
            reasons.append(f"  🟢 PATCH: {f}")

    if has_major:
        return "major", reasons
    elif has_minor:
        return "minor", reasons
    return "patch", reasons


def bump_version(current_name, bump_type, track):
    parts = current_name.split(".")
    if len(parts) != 3:
        parts = ["0", "0", "0"]
    major, minor, patch = int(parts[0]), int(parts[1]), int(parts[2])

    if bump_type == "major":
        major += 1; minor = 0; patch = 0
    elif bump_type == "minor":
        minor += 1; patch = 0
    elif bump_type == "patch":
        patch += 1
    else:
        patch += 1  # default

    # Enforce track rules
    if track in ("internal", "closed") and major >= 1:
        major = 0
    elif track == "production" and major < 1:
        major = 1; minor = 0; patch = 0

    return f"{major}.{minor}.{patch}"


def main():
    print("=" * 55)
    print("  📱 Android Version Manager")
    print("=" * 55)

    # 1. Read current gradle
    cur_code, cur_name = read_gradle()
    if cur_code is not None:
        print(f"\n📋 Current build.gradle:")
        print(f"   versionCode = {cur_code}")
        print(f"   versionName = \"{cur_name}\"")
    else:
        cur_code, cur_name = 1, "0.0.1"
        print(f"\n⚠️  No version found in gradle, using defaults")

    # 2. Ask track
    print(f"\n🚀 Select release track:")
    print(f"   1) Internal Testing  (version 0.x.x)")
    print(f"   2) Closed Testing    (version 0.x.x)")
    print(f"   3) Production        (version 1.x.x+)")
    while True:
        choice = input("\n   Enter choice (1/2/3): ").strip()
        if choice in ("1", "2", "3"):
            break
        print("   ❌ Invalid choice, try again")

    track_map = {"1": "internal", "2": "closed", "3": "production"}
    track = track_map[choice]
    print(f"   ✅ Track: {track.upper()}")

    # 3. Load history & scan
    history = load_history()
    current_snapshot = scan_files()

    # 4. Compare with last version
    if history["versions"]:
        last = history["versions"][-1]
        old_snapshot = last.get("file_snapshot", {})
        added, removed, modified = compare_snapshots(old_snapshot, current_snapshot)

        total_changes = len(added) + len(removed) + len(modified)
        print(f"\n📊 Changes since v{last['version_name']} (code {last['version_code']}):")
        print(f"   Added:    {len(added)} files")
        print(f"   Removed:  {len(removed)} files")
        print(f"   Modified: {len(modified)} files")
        print(f"   Total:    {total_changes} changes")

        if total_changes > 0:
            bump_type, reasons = classify_changes(added, removed, modified)
            print(f"\n📝 Change details (showing up to 20):")
            for r in reasons[:20]:
                print(r)
            if len(reasons) > 20:
                print(f"   ... and {len(reasons) - 20} more")
        else:
            bump_type = "none"
            reasons = []
            print("   ✨ No changes detected!")
    else:
        print(f"\n📊 No previous version history found. This is the first entry.")
        bump_type = "patch"
        added, removed, modified = set(), set(), set()

    # 5. Suggest version
    suggested_name = bump_version(cur_name or "0.0.0", bump_type, track)
    suggested_code = cur_code + 1 if cur_code else 1

    print(f"\n{'=' * 55}")
    print(f"  💡 SUGGESTED VERSION")
    print(f"{'=' * 55}")
    print(f"   Track:       {track.upper()}")
    print(f"   Bump type:   {bump_type.upper()}")
    print(f"   versionName: \"{suggested_name}\"")
    print(f"   versionCode: {suggested_code}")
    print(f"{'=' * 55}")

    # 6. Ask to accept or customize
    print(f"\n   Options:")
    print(f"   1) Accept suggested version")
    print(f"   2) Enter custom version")
    print(f"   3) Cancel")
    action = input("\n   Enter choice (1/2/3): ").strip()

    if action == "1":
        final_name = suggested_name
        final_code = suggested_code
    elif action == "2":
        final_name = input("   Enter versionName (e.g. 0.2.0): ").strip()
        code_input = input(f"   Enter versionCode (default {suggested_code}): ").strip()
        final_code = int(code_input) if code_input else suggested_code
    else:
        print("\n❌ Cancelled.")
        return

    # 7. Update gradle
    update_gradle(final_code, final_name)

    # 8. Save history
    entry = {
        "version_name": final_name,
        "version_code": final_code,
        "track": track,
        "bump_type": bump_type,
        "timestamp": datetime.now().isoformat(),
        "changes": {
            "added": len(added),
            "removed": len(removed),
            "modified": len(modified),
        },
        "file_snapshot": current_snapshot,
    }
    history["versions"].append(entry)
    save_history(history)

    # 9. Summary
    print(f"\n{'=' * 55}")
    print(f"  ✅ DONE!")
    print(f"  versionName: \"{final_name}\"")
    print(f"  versionCode: {final_code}")
    print(f"  Track: {track}")
    print(f"  History entries: {len(history['versions'])}")
    print(f"{'=' * 55}")


if __name__ == "__main__":
    main()
