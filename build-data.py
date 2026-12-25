#!/usr/bin/env python3
"""Merge data-src/story-*.json into site/data.js (window.SF_STORIES)."""
import glob, json, os, sys

root = os.path.dirname(os.path.abspath(__file__))
order = ["story-fantasy.json", "story-thriller.json", "story-folk.json"]
stories = []
for name in order:
    path = os.path.join(root, "data-src", name)
    if not os.path.exists(path):
        sys.exit(f"missing {path}")
    with open(path, encoding="utf-8") as f:
        stories.append(json.load(f))

out = os.path.join(root, "site", "data.js")
with open(out, "w", encoding="utf-8") as f:
    f.write("/* StoryForge catalogue — original tales, generated from data-src/. Do not edit by hand. */\n")
    f.write("window.SF_STORIES = ")
    json.dump(stories, f, ensure_ascii=False, indent=1)
    f.write(";\n")
print(f"wrote {out}: {len(stories)} stories")
for s in stories:
    for i, ch in enumerate(s["chapters"], 1):
        counts = {k: len(v) for k, v in ch["body"].items()}
        print(s["id"], "ch", i, counts)
