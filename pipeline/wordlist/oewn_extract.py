"""Reduce Open English WordNet (WN-LMF XML) to a compact JSON for the pipeline.

Input:  data/raw/english-wordnet-2026.xml (https://github.com/globalwordnet/english-wordnet, CC BY 4.0)
Output: data/build/oewn.json  {lemma: {"pos": [...], "forms": [...], "senses": [...], "deriv": [...]}}

Only single-word, lowercase a-z lemmas are kept. Senses keep the WordNet order
(roughly most frequent first), the synset id, definition, examples and lexfile.
"""
import json
import re
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "data/raw/english-wordnet-2026.xml"
OUT = ROOT / "data/build/oewn.json"
WORD = re.compile(r"^[a-z]+$")
POS = {"n": "noun", "v": "verb", "a": "adj", "s": "adj", "r": "adv"}


def main() -> None:
    tree = ET.parse(SRC)
    lex = tree.getroot().find("Lexicon")
    synsets = {}
    for ss in lex.iter("Synset"):
        d = ss.find("Definition")
        synsets[ss.get("id")] = {
            "def": d.text if d is not None else "",
            "ex": [e.text for e in ss.findall("Example")][:3],
            "lexfile": ss.get("lexfile"),
        }
    sense_lemma = {}
    entries = []
    for e in lex.iter("LexicalEntry"):
        lem = e.find("Lemma")
        w = lem.get("writtenForm")
        for s in e.findall("Sense"):
            sense_lemma[s.get("id")] = w
        entries.append(e)
    out: dict[str, dict] = defaultdict(lambda: {"pos": [], "forms": [], "senses": [], "deriv": set()})
    for e in entries:
        lem = e.find("Lemma")
        w = lem.get("writtenForm")
        if not WORD.match(w):
            continue
        pos = POS[lem.get("partOfSpeech")]
        rec = out[w]
        if pos not in rec["pos"]:
            rec["pos"].append(pos)
        for f in e.findall("Form"):
            fw = f.get("writtenForm")
            if fw not in rec["forms"]:
                rec["forms"].append(fw)
        for s in e.findall("Sense"):
            syn = synsets[s.get("synset")]
            rec["senses"].append({"pos": pos, "synset": s.get("synset"), **syn})
            for r in s.findall("SenseRelation"):
                if r.get("relType") in ("derivation", "pertainym", "participle"):
                    t = sense_lemma.get(r.get("target"))
                    if t and t != w:
                        rec["deriv"].add(t)
    final = {w: {**r, "deriv": sorted(r["deriv"])} for w, r in out.items()}
    OUT.write_text(json.dumps(final, ensure_ascii=False))
    print(f"{len(final)} single-word lemmas")


if __name__ == "__main__":
    main()
