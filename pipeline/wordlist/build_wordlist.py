"""Build the ranked lemma list and the 1,000-lemma bands.

frequency (wordfreq) -> lemmas (Open English WordNet + Wiktionary form-of) ->
bands of 1,000 -> filters. No agents, fully reproducible.

Inputs (run oewn_extract.py and wikt_extract.py first):
  data/build/oewn.json, data/build/wikt.jsonl.gz, data/build/wikt-names.txt
Outputs (committed):
  content/wordlist/lemmas.tsv      every counted lemma with rank, band and test status
  content/wordlist/summary.json    counts per band and per exclusion reason

See docs/method.md for why each rule exists.
"""
from __future__ import annotations

import gzip
import json
import math
import re
from collections import defaultdict
from pathlib import Path

import wordfreq

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / "data/build"
OUT_DIR = ROOT / "content/wordlist"

BAND_SIZE = 1000
MAX_BANDS = 43  # past ~43,000 lemmas wordfreq hits its frequency floor (Zipf ~1.0) and ranks stop meaning anything
WORD = re.compile(r"^[a-z]+$")
# "Commonwealth standard spelling of gray.", "Alternative form of withe."
SPELLING_OF = re.compile(r"^(?:[A-Z][a-z]+ )?(?:and [A-Z][a-z]+ )?(?:standard |alternative |American |British )?(?:spelling|form) of ([a-z]+)\.?$", re.I)
LEXICAL = {"noun", "verb", "adj", "adv"}
INFLECTION_TAGS = {"plural", "past", "participle", "present", "third-person", "gerund", "comparative", "superlative"}
SPELLING_TAGS = {"alternative", "alt-of", "misspelling", "pronunciation-spelling", "nonstandard"}
DEAD_TAGS = {"obsolete", "archaic", "misspelling", "nonstandard", "proscribed", "pronunciation-spelling", "nonce-word"}
OFFENSIVE_TAGS = {"vulgar", "offensive", "slur", "derogatory", "ethnic"}
# Varieties of English with many speakers count as standard. Everything else
# (Scotland, Geordie, Northern England, Singlish, ...) is regional.
MAJOR_VARIETIES = {"UK", "US", "British", "American", "Commonwealth", "Canada", "Australia", "Ireland", "New-Zealand"}
REGION_TAGS = {
    "dialectal", "regional", "Scotland", "Northern-England", "South-Africa", "Philippines", "Singapore", "Singlish",
    "Multicultural-London-English", "Geordie", "Malaysia", "Southern-US", "South-Asia", "Yorkshire", "Jamaica",
    "Cornwall", "Caribbean", "England", "India", "Oxford", "Hong-Kong", "Nigeria", "Scouse", "Cockney", "Appalachia",
    "Newfoundland", "Wales", "Ulster", "Northern-Ireland", "Pakistan", "Kenya", "Ghana", "Liverpool", "Lancashire",
}
# Closed-class and auxiliary words: counted (everyone knows them) but never
# tested, because they have no definable "meaning" a learner could pick.
FUNCTION_WORDS = set(
    """a an the be have do will shall can may might must would should could ought
    i me my mine you your yours he him his she her hers it its we us our ours they them their theirs
    this that these those who whom whose which what where when why how there here
    and or but nor so yet if then than as because though although while whether
    of in on at by for with about against between into through during before after above below to from up down out off over under
    again further once all any both each few more most other some such no not only own same too very just
    one two three four five six seven eight nine ten hundred thousand million billion
    yes no ok okay oh hey hi hello
    """.split()
)
# Words with a dominant sense we will not put in a test for everyone.
BLOCKLIST = set(
    """fuck shit cunt bitch bastard dick cock pussy whore slut fag faggot nigger nigga retard
    tits twat wank wanker prick piss arse ass asshole damn crap
    """.split()
)


# Flagged by a Wiktionary tag on a minor first sense, but fine to test.
NOT_OFFENSIVE = set("fat teeth idiot fool petty nerd mac mayo pseudo slum yahoo weirdo welsh hick".split())


def load_wikt() -> dict[str, list[dict]]:
    out: dict[str, list[dict]] = defaultdict(list)
    with gzip.open(BUILD / "wikt.jsonl.gz", "rt", encoding="utf-8") as f:
        for line in f:
            d = json.loads(line)
            out[d["w"]].append(d)
    return out


def regular_bases(w: str) -> list[tuple[str, str]]:
    """Regular inflection candidates (WordNet 'morphy' detachment rules plus consonant doubling)."""
    rules = {
        "noun": [("s", ""), ("ses", "s"), ("xes", "x"), ("zes", "z"), ("ches", "ch"), ("shes", "sh"), ("men", "man"), ("ies", "y")],
        "verb": [("s", ""), ("ies", "y"), ("es", "e"), ("es", ""), ("ed", "e"), ("ed", ""), ("ing", "e"), ("ing", "")],
        "adj": [("er", ""), ("est", ""), ("er", "e"), ("est", "e"), ("ier", "y"), ("iest", "y")],
    }
    out = []
    for pos, rs in rules.items():
        for suf, rep in rs:
            if w.endswith(suf) and len(w) > len(suf) + 1:
                base = w[: -len(suf)] + rep
                out.append((base, pos))
                # running -> run, bigger -> big
                if rep == "" and len(base) >= 3 and base[-1] == base[-2] and base[-1] not in "aeiouslz":
                    out.append((base[:-1], pos))
    return out


def main() -> None:
    oewn = json.loads((BUILD / "oewn.json").read_text())
    wikt = load_wikt()
    names = set((BUILD / "wikt-names.txt").read_text().split())

    # 1. Each Wiktionary word's own senses (not "form of" / "spelling of"),
    #    its inflection targets and its spelling-variant targets.
    def own_senses(w: str, lexical_only: bool) -> list[dict]:
        out = []
        for e in wikt.get(w, []):
            if lexical_only and e["p"] not in LEXICAL:
                continue
            for s in e["s"]:
                t = set(s["t"])
                if s["f"] or t & {"form-of", "alt-of"} or SPELLING_OF.search(s["g"]):
                    continue
                out.append({**s, "p": e["p"]})
        return out

    lemmas: dict[str, dict] = {}
    for w, rec in oewn.items():
        if len(w) < 2:
            continue
        senses = own_senses(w, lexical_only=True)
        if senses:
            lemmas[w] = {"oewn": rec, "senses": senses}
    pos_of = {w: set(l["oewn"]["pos"]) for w, l in lemmas.items()}

    # 2. Inflected forms and spelling variants -> lemma.
    inflection_of: dict[str, set[str]] = defaultdict(set)
    variant_of: dict[str, set[str]] = defaultdict(set)
    for w, l in lemmas.items():
        for f in l["oewn"]["forms"]:
            if WORD.match(f) and f != w:
                inflection_of[f].add(w)
    for w, entries in wikt.items():
        for e in entries:
            for s in e["s"]:
                t = set(s["t"])
                if t & (DEAD_TAGS | {"abbreviation", "initialism", "acronym", "clipping", "contraction", "dialectal", "rare"}):
                    continue
                targets = [x for x in s["f"] if x in lemmas and x != w]
                m = SPELLING_OF.search(s["g"])
                if m and not s["f"] and m.group(1) in lemmas and m.group(1) != w:
                    targets = [m.group(1)]
                if not targets:
                    continue
                if t & INFLECTION_TAGS:
                    inflection_of[w].update(targets)
                elif t & {"alternative", "alt-of"} or m:
                    variant_of[w].update(targets)

    # 3. Sum wordfreq frequencies of surface forms into lemmas.
    def surface(w: str) -> float:
        return wordfreq.word_frequency(w, "en", "large")

    freq: dict[str, float] = defaultdict(float)
    homograph: dict[str, str] = {}
    merged: dict[str, str] = {}
    for w in wordfreq.iter_wordlist("en", "large"):
        if not WORD.match(w):
            continue
        f = surface(w)
        regular = {b for b, pos in regular_bases(w) if b in lemmas and pos in pos_of[b] and b != w}
        targets = (inflection_of.get(w, set()) | regular) - {w}
        if w in lemmas:
            if not targets:
                freq[w] += f
                continue
            big = max(targets, key=surface)
            if big in regular and surface(big) >= f:
                # 'timed', 'editing', 'lengthened': an inflection that WordNet
                # also lists. Same word for counting: merge into the base.
                merged[w] = big
                freq[big] += f
            else:
                # 'found' (to found / past of find), 'left', 'saw', or a
                # lexicalised form more frequent than its base ('building'):
                # count both. Irregular homographs are never tested.
                freq[w] += f
                for t in targets:
                    freq[t] += f
                if big not in regular:
                    homograph[w] = big
        else:
            # 'colour' -> 'color', but never 'with' -> 'withe': a spelling
            # variant only counts when the form has no meaning of its own.
            if not targets and not own_senses(w, lexical_only=False):
                targets = variant_of.get(w, set()) - {w}
            if targets:
                weights = {t: surface(t) or 1e-9 for t in targets}
                total = sum(weights.values())
                for t, wt in weights.items():
                    freq[t] += f * wt / total

    # 4. Countable lemmas: has a frequency, has a living lexical sense.
    counted = []
    dropped: dict[str, int] = defaultdict(int)
    for w, l in lemmas.items():
        if w in merged:
            dropped["inflection-merged-into-base"] += 1
            continue
        if freq.get(w, 0) <= 0:
            dropped["no-frequency"] += 1
            continue
        alive = [s for s in l["senses"] if not set(s["t"]) & DEAD_TAGS]
        if not alive:
            dropped["only-obsolete-archaic-senses"] += 1
            continue
        counted.append(w)
    counted.sort(key=lambda w: (-freq[w], w))
    counted = counted[: MAX_BANDS * BAND_SIZE]

    # 5. Test eligibility.
    rows = []
    reasons_count: dict[str, int] = defaultdict(int)
    per_band: dict[int, dict[str, int]] = defaultdict(lambda: {"counted": 0, "testable": 0})
    for i, w in enumerate(counted):
        rank = i + 1
        band = (rank - 1) // BAND_SIZE + 1
        l = lemmas[w]
        alive = [s for s in l["senses"] if not set(s["t"]) & DEAD_TAGS]
        reasons = []
        if w in FUNCTION_WORDS:
            reasons.append("function-word")
        if w in BLOCKLIST or (set(alive[0]["t"]) & OFFENSIVE_TAGS and w not in NOT_OFFENSIVE):
            reasons.append("offensive")
        if w in homograph:
            reasons.append(f"homograph-of:{homograph[w]}")
        region_only = all((set(s["t"]) & REGION_TAGS) and not (set(s["t"]) & MAJOR_VARIETIES) for s in alive)
        if region_only:
            reasons.append("regional")
        if all(set(s["t"]) & {"slang", "Internet", "rare", "dated", "historical"} for s in alive):
            reasons.append("slang-rare-or-dated")
        if all(s["t"] and "abbreviation" in s["t"] or "initialism" in s["t"] for s in alive):
            reasons.append("abbreviation")
        if len(w) < 3:
            reasons.append("too-short")
        if w in names:
            # Also a proper name (Bush, Rose, Grant): allowed, but the writer
            # checks that the frequency is not mostly the name.
            pass
        status = "count-only" if reasons else "test"
        for r in reasons:
            reasons_count[r.split(":")[0]] += 1
        per_band[band]["counted"] += 1
        if status == "test":
            per_band[band]["testable"] += 1
        zipf = round(math.log10(freq[w]) + 9, 3)
        rows.append([rank, w, band, zipf, ",".join(l["oewn"]["pos"]), status, ";".join(reasons), "name" if w in names else ""])

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with open(OUT_DIR / "lemmas.tsv", "w", encoding="utf-8") as f:
        f.write("rank\tlemma\tband\tzipf\tpos\tstatus\treasons\talso_name\n")
        for r in rows:
            f.write("\t".join(str(x) for x in r) + "\n")
    summary = {
        "generated_by": "pipeline/wordlist/build_wordlist.py",
        "sources": {
            "frequency": f"wordfreq {wordfreq.__version__ if hasattr(wordfreq, '__version__') else '3.1.1'} (en, large)",
            "lemmas": "Open English WordNet 2026",
            "cross_check": "English Wiktionary via kaikki.org",
        },
        "band_size": BAND_SIZE,
        "bands": len(per_band),
        "counted": len(rows),
        "testable": sum(1 for r in rows if r[5] == "test"),
        "candidates_dropped": dict(dropped),
        "count_only_reasons": dict(reasons_count),
        "per_band": {str(b): v for b, v in sorted(per_band.items())},
        "zipf_at_band_start": {str(b): rows[(b - 1) * BAND_SIZE][3] for b in sorted(per_band)},
    }
    (OUT_DIR / "summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps({k: summary[k] for k in ("bands", "counted", "testable", "candidates_dropped", "count_only_reasons")}, indent=2))


if __name__ == "__main__":
    main()
