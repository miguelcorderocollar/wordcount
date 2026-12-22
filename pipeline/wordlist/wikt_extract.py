"""Reduce the kaikki.org English Wiktionary dump to what the word list needs.

Input:  data/raw/kaikki-English.jsonl.gz  (https://kaikki.org/dictionary/English/)
Output: data/build/wikt.jsonl.gz, one line per (word, pos) with senses reduced to
        gloss, tags and form_of; data/build/wikt-names.txt, capitalised words that
        have a proper-noun entry.

Wiktionary text is CC BY-SA 4.0 / GFDL. We only read it to filter and cross-check;
no Wiktionary text is copied into the bank.
"""
import gzip
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "data/raw/kaikki-English.jsonl.gz"
OUT = ROOT / "data/build/wikt.jsonl.gz"
NAMES = ROOT / "data/build/wikt-names.txt"
WORD = re.compile(r"^[a-z]+$")


def main() -> None:
    names: set[str] = set()
    kept = 0
    with gzip.open(SRC, "rt", encoding="utf-8") as f, gzip.open(OUT, "wt", encoding="utf-8") as out:
        for line in f:
            d = json.loads(line)
            if d.get("lang_code") != "en":
                continue
            w = d.get("word", "")
            pos = d.get("pos", "")
            if pos == "name" and re.match(r"^[A-Z][a-z]+$", w):
                names.add(w.lower())
                continue
            if not WORD.match(w):
                continue
            senses = []
            for s in d.get("senses", []):
                gl = s.get("glosses") or []
                senses.append(
                    {
                        "g": gl[-1] if gl else "",
                        "t": s.get("tags", []),
                        "f": [x.get("word") for x in s.get("form_of", []) or s.get("alt_of", []) or []],
                    }
                )
            out.write(json.dumps({"w": w, "p": pos, "s": senses}, ensure_ascii=False) + "\n")
            kept += 1
    NAMES.write_text("\n".join(sorted(names)) + "\n")
    print(f"kept {kept} (word, pos) entries; {len(names)} proper-noun names", file=sys.stderr)


if __name__ == "__main__":
    main()
