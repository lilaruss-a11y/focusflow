#!/usr/bin/env python3
"""PreToolUse hook for FocusFlow: blocks any edit/write/delete targeting the
user's 'ADHD and OCD Research' folder while allowing read-only inspection.
"""

import json
import os
import re
import sys

PROTECTED_DIR = os.path.realpath("/Users/lilaruss/Documents/ADHD and OCD Research")
PROTECTED_MARKER = "adhd and ocd research"

WRITE_TOOLS = {
    "edit_file",
    "write_file",
    "replace_file_content",
    "multi_replace_file_content",
    "write_to_file",
    "delete_file",
}

PATH_ARG_KEYS = (
    "Path",
    "path",
    "TargetFile",
    "file_path",
    "AbsolutePath",
    "FilePath",
)

DESTRUCTIVE_CMD_PATTERNS = (
    r">",
    r"\btee\b",
    r"\brm\b",
    r"\bmv\b",
    r"\bcp\b",
    r"\btouch\b",
    r"\bmkdir\b",
    r"\brmdir\b",
    r"\bchmod\b",
    r"\bchown\b",
    r"\btruncate\b",
    r"(?:^|\s)-i(?:\s|$)",
    r"--in-place",
    r"-delete\b",
    r"-exec\b",
    r"\bdd\b",
    r"\bln\b",
    r"\bunlink\b",
    r"\binstall\b",
    r"\bpython3?\b",
    r"\bnode\b",
    r"\bperl\b",
    r"\bruby\b",
    r"\bgit\b",
)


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


def deny(reason: str) -> None:
    print(json.dumps({"decision": "deny", "reason": reason}))
    sys.exit(0)


def allow_default() -> None:
    print("{}")
    sys.exit(0)


def main() -> None:
    try:
        payload = json.load(sys.stdin)
    except Exception:
        allow_default()

    tool_call = payload.get("toolCall") or {}
    tool_name = (tool_call.get("name") or "").lower()
    args = tool_call.get("args") or {}

    if tool_name in WRITE_TOOLS:
        for key in PATH_ARG_KEYS:
            val = args.get(key)
            if isinstance(val, str) and is_protected_path(val):
                deny(
                    "Blocked: The 'ADHD and OCD Research' folder is read-only for "
                    "FocusFlow agents. You may read these files for guidance, but "
                    "you cannot edit, create, or delete them."
                )
        allow_default()

    if tool_name == "run_command":
        cmd = args.get("CommandLine") or args.get("command") or ""
        if isinstance(cmd, str) and PROTECTED_MARKER in cmd.lower():
            for pattern in DESTRUCTIVE_CMD_PATTERNS:
                if re.search(pattern, cmd, re.IGNORECASE):
                    deny(
                        "Blocked: The 'ADHD and OCD Research' folder is read-only for "
                        "FocusFlow agents. Only read-only inspection is permitted."
                    )
        allow_default()

    allow_default()


if __name__ == "__main__":
    main()
