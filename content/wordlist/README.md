# Word list

`lemmas.tsv` holds the 43,000 most frequent English lemmas, ranked and cut into
bands of 1,000. It is generated; don't edit it by hand. Rebuild it with:

```sh
cd pipeline
uv sync
# downloads go to data/raw (ignored): kaikki-English.jsonl.gz, english-wordnet-2026.xml
uv run python wordlist/oewn_extract.py
uv run python wordlist/wikt_extract.py
uv run python wordlist/build_wordlist.py
```

Columns: `rank`, `lemma`, `band`, `zipf` (log10 frequency per billion words),
`pos` (parts of speech in Open English WordNet), `status` (`test` or
`count-only`), `reasons` (why it is count-only), `also_name` (the word is also
a proper name, so its frequency may be inflated).

A `count-only` word still counts towards its band but is never asked about.
`summary.json` has the totals per band and per reason. The rules are explained
in `docs/method.md`.

## Sources and licences

- Frequencies: [wordfreq](https://github.com/rspeer/wordfreq) 3.1.1 by Robyn
  Speer. The data is CC BY-SA 4.0, so this list is CC BY-SA 4.0 as well.
- Lemmas and parts of speech:
  [Open English WordNet 2026](https://github.com/globalwordnet/english-wordnet),
  CC BY 4.0, derived from Princeton WordNet.
- Cross-check, inflections and usage tags: English Wiktionary (CC BY-SA 4.0)
  through [kaikki.org](https://kaikki.org/dictionary/English/). No Wiktionary
  text is stored here.
