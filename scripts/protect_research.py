#!/usr/bin/env python3
"""PreToolUse hook for FocusFlow: blocks any edit/write/delete targeting the
user's 'ADHD and OCD Research' folder while allowing edits inside FocusFlow.
"""

import json
import os
import sys

PROTECTED_DIR = os.path.realpath("/Users/lilaruss/Documents/ADHD and OCD Research")
PROTECTED_MARKER = "adhd and ocd research"


def is_protected_path(raw_path: str) -> bool:
    if not isinstance(raw_path, str) or not raw_path.strip():
        return False
    lowered = raw_path.lower()
    if PROTECTED_MARKER in lowered:
        return True
    try:
        resolved = os.path.realpath(os.path.expanduser(raw_path))
        if resolved == PROTECTED_DIR or resolved.startswith(PROTECTED_DIR + os.sep):
            return True
    except Exception:
        pass
    return False


def has_protected_path_in_obj(obj) -> bool:
    if isinstance(obj, dict):
        for k, v in obj.items():
            key_lower = str(k).lower()
            if isinstance(v, str) and ("path" in key_lower or "file" in key_lower):
                if is_protected_path(v):
                    return True
            elif isinstance(v, (dict, list)):
                if has_protected_path_in_obj(v):
                    return True
    elif isinstance(obj, list):
        for item in obj:
            if has_protected_path_in_obj(item):
                return True
    return False


def deny(reason: str) -> None:
    print(json.dumps({"decision": "deny", "reason": reason}))
    sys.exit(0)


def allow() -> None:
    print(json.dumps({"decision": "allow"}))
    sys.exit(0)


def main() -> None:
    try:
        payload = json.load(sys.stdin)
    except Exception:
        allow()

    tool_call = payload.get("toolCall") or {}
    args = tool_call.get("args") or {}

    if has_protected_path_in_obj(args):
        deny(
            "Blocked: The 'ADHD and OCD Research' folder is read-only for "
            "FocusFlow agents. You may read these files for guidance, but "
            "you cannot edit, create, or delete them."
        )

    allow()


if __name__ == "__main__":
    main()
