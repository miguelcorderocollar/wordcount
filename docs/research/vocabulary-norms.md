# Wordcount norms research (2026-12-22)

How to read this: quotes in "..." are verbatim from the source named beside them. **UNVERIFIED** means I could not check it in a primary source. **My calculation / my judgement** means it is not a published figure. The PDFs and data files used are not in the repo.

## 0. Read this first

1. **Brysbaert's 42,000 is not comparable with a test that stops at 43,000 lemmas.** It is the share known of a 61,800-lemma list, and many known lemmas lie beyond the 43,000 most frequent. See 1.3 for my calculation.
2. **Milton's CEFR figures are out of the first 5,000 lemmas only** and come from a yes/no test. Compare them with a sub-score over your first 5,000 ranks, not with the total.
3. **The prevalence data (OSF) is CC BY-NC-SA 4.0** (non-commercial, share-alike). The 2016 paper and its supplement are CC BY.
4. **Nation's own VST guidance says: no "I don't know" option and no correction for guessing.** Your design differs from it.

## 1. Native-speaker norms

### 1.1 Brysbaert, Stevens, Mandera & Keuleers (2016)
"How Many Words Do We Know? ...", Frontiers in Psychology 7:1116. https://www.frontiersin.org/articles/10.3389/fpsyg.2016.01116/full

- Unit: lemmas ("Uninflected word from which all inflected words are derived.") and base words / word families.
- Test: yes/no checklist, "a random list of 67 words and 33 non-words". "To correct the scores for guessing, the proportion of yes-responses to the non-words was subtracted from the proportion of yes-responses to the words."
- Population: native speakers of American English, crowdsourced online, "221,268 individuals".
- Abstract: "an average 20-year-old native speaker of American English knows 42,000 lemmas and 4,200 non-transparent multiword expressions, derived from 11,100 word families. The numbers range from 27,000 lemmas for the lowest 5% to 52,000 for the highest 5%. Between the ages of 20 and 60, the average person learns 6,000 extra lemmas"

Table 4 (low end = 5th percentile, median = 50th, high end = 95th):

| | 5th | median | 95th |
|---|---|---|---|
| Age 20, lemmas (max 61,800) | 27,100 | 42,000 | 51,700 |
| Age 60, lemmas | 35,100 | 48,200 | 56,400 |
| Age 20, base words (max 18,300) | 6,100 | 11,100 | 14,900 |
| Age 60, base words | 9,000 | 13,400 | 16,700 |

- Results text: "The median score of 20-year-olds is 68.0% or 42,000 lemmas; that of 60-year-olds 78.0% or 48,200 lemmas."
- Other ages: only as curves (Figures 3 and 4, with 5th-95th band and education levels). No numbers for them in the text. No figures for children.
- Caveat in the paper: "our estimates should be considered as upper estimates of word knowledge, going for width rather than depth." (yes/no tests give larger figures than more demanding tests).
- Licence: "Creative Commons Attribution License (CC BY)". The supplement `Data_Sheet_1.XLSX` has sheets "Lemma list" (columns spelling, SUBTLEX, family; 61,800 rows), "Family list" and "Family list with best known wrd". Download: https://www.ebi.ac.uk/europepmc/webservices/rest/PMC4965448/supplementaryFiles (zip; saved as `dl/supp/supp.zip`).

### 1.2 Brysbaert, Mandera, McCormick & Keuleers (2019), word prevalence
"Word prevalence norms for 62,000 English lemmas", Behavior Research Methods 51(2):467-479. https://doi.org/10.3758/s13428-018-1077-9. Text read from the authors' revision manuscript on OSF, not the publisher's version.

**Licences**
- Data (OSF project https://osf.io/g4xrt/, file `license.txt`, https://osf.io/download/z7fgj/): "The materials on this website is subject to the following CC license: CC BY-NC-SA 4.0 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International" and "for noncommercial purposes only. If others modify or adapt the material, they must license the modified material under identical terms."
- Paper: I found **no open licence**. Crossref lists only a Springer text-and-data-mining licence; OpenAlex marks it "bronze" (free to read, no reuse licence). The publisher page could not be retrieved, so its copyright line is **UNVERIFIED**.

**Files**
- Main data: https://osf.io/download/nbu9e/ (`English_Word_Prevalences.xlsx`, 8.45 MB). SHA-256 3b2cbee33f7a4eab50e71a7a09461fe28c32bb16c53435327b94cf7b951b76af
- By age: https://osf.io/download/nv8yp/ (`Prevalence Age groups.xlsx`, 33 MB; uploaded 2023)
- MC comparison items: https://osf.io/download/8uvfc/

**Columns of the main file** (sheet "Prevalence", 61,855 data rows; paper says 61,858): `Word`, `Pknown`, `Nobs`, `Prevalence`, `FreqZipfUS`. Other sheets: UK vs US, Male vs Female.
- `Pknown`: proportion (0-1) of participants who said they know the word. "The percentages of people indicating they knew the word ranged from 2% ... to 100%". It is the raw yes-rate, not corrected with the non-words.
- `Nobs`: number of observations. "each word was judged on average by 388 participants (282 from the USA and 106 from the UK)".
- `Prevalence`: probit (z) of Pknown. Formula: "=NORM.INV(0.005+Pknown*0.99;0;1)". Range about -2.576 to +2.576; "Word prevalence has negative values for words known to less than 50% of the participants."
- `FreqZipfUS`: SUBTLEX-US frequency on the Zipf scale.
- "Most words are lemmas (i.e., without inflections). An exception was made for common irregular forms (e.g., lice, went, wept, were) and nouns that had a different meaning in plural than in singular (glasses, aliens)."
- Population: "native speakers of English from the USA and the UK".
- Yes/no versus multiple choice, per item, in 248 British first-year students: "we obtained a correlation of r = .69 (N = 174)". Example: "sultry" was claimed known by 98% but answered correctly by 4% on an MC test.

**The age file** has sheets 18-23, 24-29, 30-39, 40-49, 50-59, 60+, 50+, with columns `spelling`, `nobs`, `accuracy`, `rt_correct_mean`, `rt_correct_std`. It has no codebook: that `accuracy` is the uncorrected yes-rate, and which countries it covers, is **UNVERIFIED** (its averages match Pknown).

### 1.3 My calculation: norms on a list, and the 43,000 ceiling
Not a published figure. Method: take the 61,851 words in the age file, rank them by `wordfreq` 3.1.1 English Zipf frequency (ties alphabetical; 12,917 have no wordfreq entry and rank last), and sum `accuracy` over the top N. Script: `sim.py`. Values are **means of raw yes-rates** (no guessing correction), so they are not the paper's corrected medians.

| Age | top 5,000 | top 20,000 | top 30,000 | top 40,000 | top 43,000 | all 61,851 |
|---|---|---|---|---|---|---|
| 18-23 | 4,911 | 18,776 | 26,562 | 33,122 | 35,008 | 45,713 |
| 24-29 | 4,930 | 19,126 | 27,381 | 34,373 | 36,368 | 47,584 |
| 30-39 | 4,936 | 19,304 | 27,848 | 35,174 | 37,250 | 48,801 |
| 40-49 | 4,940 | 19,408 | 28,187 | 35,829 | 37,992 | 49,962 |
| 50-59 | 4,941 | 19,467 | 28,353 | 36,188 | 38,412 | 50,674 |
| 60+ | 4,943 | 19,496 | 28,475 | 36,460 | 38,723 | 51,177 |

So on this ranking, roughly 10,700-12,500 of the lemmas an average adult says they know fall outside the top 43,000. Your list and ranking will differ, so rerun this on your own list (matched by lemma) if you use the data, and check the licence first.

### 1.4 testyourvocab.com (self-published, not peer reviewed)
The original site was not available on 2026-12-22 (the home page serves a domain parking page, `/blog/` returns 404), so all of this is from Wayback Machine copies. I found no data licence: quote with attribution, do not copy the tables into the product without deciding that.

Pages (archived):
- Nitty-gritty: https://web.archive.org/web/20130302102549/http://testyourvocab.com/details
- Percentiles post (8 May 2013): https://web.archive.org/web/20130607120722/http://testyourvocab.com:80/blog/2013-05-08-Native-speakers-in-greater-detail
- Blog index (2010-2011 posts): https://web.archive.org/web/20130302102554/http://www.testyourvocab.com:80/blog/
- IELTS/TOEFL (7 May 2013): https://web.archive.org/web/20130831015933/http://testyourvocab.com/blog/2013-05-07-IELTS-and-TOEFL

**What counts as a word** (nitty-gritty): a dictionary **headword**, not a lemma list or word family.
- "So we've simply followed the guidance of an authoritative dictionary, and counted only main entries for estimated vocabulary size, not subentries."
- "add the frequency counts of all derived forms (according to the dictionary) to their headwords, and throw away the derived forms." So "quickly" merges into "quick", while "unhappy" is its own entry.
- "Even though our dictionary contains around 70,000 headwords ... we were surprised to find only approximately 45,000 of them present in the 100-million-word BNC."
- "We have a dictionary with over 45,000 entries"; corpus: British National Corpus.
- Test: yes/no checkboxes, two steps (about 40 words, then about 120), sample words logarithmically spaced, cognates with Portuguese and "deducible" words removed. Margin of error: "Short answer: ±10%."

**Native speakers, key statements**
- (2 Dec 2010, over 8,000 participants) "for native speakers age 18+, most people (74%) have a vocabulary size between 20,000 and 35,000 (13% below, and 13% above)."
- (2 Dec 2010) growth "from 23,303 words (age 15) to 29,330 words (age 32)", "almost exactly one new word a day".
- (25 Jul 2011) "Between the ages of 3 and roughly 16, our vocabulary explodes at an average rate of almost 4 new words a day (3.8, to be more exact). Then, between the ages of 16 and 50, ... around 1 new word a day (0.85, to be precise)."
- (25 Jul 2011) the sample is elite: "Our average respondent's verbal SAT score of 700 places him or her in the 95th percentile among SAT takers, and above the 99th percentile in the American population as a whole."
- (8 May 2013) "test-takers age 50, for example, range from slightly over 20,000 words (10th percentile), to slightly over 30,000 words (median), to nearly 40,000 words (90th percentile)." and "overall participation is in roughly the 98th percentile of the American population as a whole"

**Percentiles by age**, extracted from the chart's embedded data on the 8 May 2013 page. Chart title: "English native speaker vocab by age and survey percentile (486,496 responses, blue = median)". "-" = not published. Only a few ages are kept here, because the source has no open licence. The source repeats a partial age-72 row at the end; I dropped the duplicate.

| Age | 90th | 80th | 70th | 60th | median | 40th | 30th | 20th | 10th |
|---|---|---|---|---|---|---|---|---|---|
| 10 | - | 17,972 | 15,466 | 14,061 | 12,411 | 10,848 | 9,268 | - | - |
| 20 | 32,390 | 29,002 | 26,622 | 24,788 | 23,078 | 21,450 | 19,710 | 17,219 | - |
| 30 | 35,355 | 32,783 | 30,765 | 28,950 | 27,109 | 25,315 | 23,283 | 20,867 | - |
| 40 | 37,211 | 34,845 | 33,235 | 31,790 | 30,086 | 28,434 | 26,421 | 23,924 | 19,848 |
| 50 | 37,949 | 35,773 | 34,169 | 32,754 | 31,196 | 29,380 | 27,405 | 24,737 | 21,171 |
| 60 | 38,359 | 36,097 | 34,441 | 33,081 | 31,542 | 29,883 | 27,988 | 25,368 | 21,808 |

**Non-native figures** (same self-selected site)
- (25 Jul 2011) "the median vocabulary size for all respondents is 7,826"; "The largest proportion of respondents (4.7%) know 4,500 words".
- By self-reported activity outside class (chart data): not much 5,824; somewhat 7,712; lots 12,939.
- By classroom performance: very bottom 5,439; bottom third 6,164; middle 6,986; top third 9,698; very top 12,923.
- Living abroad: "Up to one year abroad brings the average student from around 7,000 to around 10,000 words. After that, every year abroad gives you around 850 more words"
- IELTS (46,877 responses, chart data): 4.0: 5,017; 4.5: 5,240; 5.0: 5,483; 5.5: 6,063; 6.0: 6,641; 6.5: 7,393; 7.0: 8,404; 7.5: 10,243; 8.0: 13,274; 8.5: 18,169; 9.0: 26,789.
- TOEFL iBT (38,420 responses): 50: 5,006; 60: 5,987; 70: 7,036; 80: 7,773; 90: 8,799; 100: 10,602; 110: 13,666; 120: 23,348.
- "it is interesting to see that the three exams basically cover vocabulary ranges from lower-advanced (around 6,000) to lower-native (around 20,000)"
- Country averages (10 Sep 2011, at least 300 respondents), e.g. Denmark 16,291, Spain 10,357, China 6,636. The site says: "please keep in mind, this is not scientific in the slightest".

### 1.5 Other native figures

**Goulden, Nation & Read (1990)**, Applied Linguistics 11(4):341-363. https://academic.oup.com/applij/article-abstract/11/4/341/179264
- Abstract (only the abstract read): "These estimates suggest that well-educated adult native speakers of English have a vocabulary of around 17,000 base words." "This represents an acquisition rate of around two to three words per day."
- Via Brysbaert 2016: checklist test, "20 university graduates, who were native speakers of English and over the age of 22"; range 13,200 to 20,700, average 17,200; base words from Webster's Third, excluding proper nouns, derived words and compounds.

**Nation & Waring (1997)**, web copy https://lextutor.ca/research/nation_waring_97.html (book: Schmitt & McCarthy eds., pp. 6-19)
- "up to a vocabulary size of around 20,000 word families, we should expect that native speakers will add roughly 1000 word families a year to their vocabulary size. That means that a five year old beginning school will have a vocabulary of around 4000 to 5000 word families. A university graduate will have a vocabulary of around 20,000 word families (Goulden, Nation and Read, 1990). These figures are very rough and there is likely to be very large variation between individuals."
- A rule of thumb, not a test result. Note that Goulden itself reports about 17,000.

**Nation (2006)**, Canadian Modern Language Review 63(1):59-82. PDF: https://ndownloader.figshare.com/files/23375270
- "well-educated native speakers know around 20,000 word-families (excluding proper names and transparently derived forms). As a rule of thumb, one year of life equals 1,000 word-families up to the age of 20 or so. There is a lack of well-conducted research in this area."

**Nation, "The Vocabulary Size Test" information sheet (23 Oct 2012)**, copy at https://ndownloader.figshare.com/files/69238832 (a third party's journal supplement reproducing Nation's document; the university site blocks automated access)
- "The general rule of thumb for predicting the vocabulary size of young native speakers is to take two or three years away from the age of the native speaker and multiplied this figure by 1000. So, an average 13 year old native speaker knows between 10,000 and 11,000 word families receptively"

**Coxhead, Nation & Sim (2015)**, NZ Journal of Educational Studies 50:121-135. PDF: https://ndownloader.figshare.com/files/23326712
- Unit: word families. Test: VST, 20,000 version, multiple choice, 100 items (score x 200), individually administered. Population: native English speakers in New Zealand secondary schools.
- Sample size is inconsistent in the paper: abstract 227, results and Table 1 243.
- Table 1, raw score out of 100 by age (n, mean, SD, min, max); word families = x 200 is my arithmetic:

| Age | n | mean score | SD | min | max | mean word families |
|---|---|---|---|---|---|---|
| 13 | 49 | 54.02 | 11.267 | 33 | 76 | 10,804 |
| 14 | 81 | 57.38 | 11.707 | 32 | 78 | 11,476 |
| 15 | 42 | 58.93 | 10.144 | 35 | 81 | 11,786 |
| 16 | 37 | 65.46 | 8.265 | 47 | 78 | 13,092 |
| 17 | 32 | 66.81 | 7.739 | 50 | 85 | 13,362 |
| 18 | 2 | 61.50 | 19.092 | 48 | 75 | 12,300 |

- "Between the ages of 13 and 17 these increases average out to 3.20 or 608 word families per year."

**Treffers-Daller & Milton (2013)**, Applied Linguistics Review 4(1):151-172, accepted version https://centaur.reading.ac.uk/29879/2/vocabulary%20size%20revisited_JM_JTD.pdf
- Unit: word families (Goulden's list). Test: checklist where students had to give a synonym or explanation. Population: 178 undergraduates at three UK universities (17 learners of English excluded from the university means).
- "students know in the region of 10,000 words on entry to university and approximately 11,000 words in the final year."

| Group | n | mean | SD |
|---|---|---|---|
| First year | 113 | 9,755.75 | 1,976.06 |
| Second year | 30 | 9,793.33 | 1,598.72 |
| Third year | 18 | 10,855.56 | 1,961.25 |
| Monolingual English | 151 | 9,813.01 | 1,866.23 |

- The accepted manuscript repeats the same three SDs in Tables 3 and 4, which looks like an error.

**Biemiller**, quoted via Coxhead et al. (primary papers **UNVERIFIED**)
- Biemiller & Slonim (2001), Canadian children, interview/written explanation: "an average vocabulary size of 5,200 root words (word families) for six year olds which increased to 8,400 root words by nine years old".
- Biemiller (2005): end of Grade 2 around 6,000 root meanings, "increasing by 1,000 a year to 10,000 at the end of Grade 6".

**D'Anna et al. (1991), Zechmeister et al. (1995)**, via Brysbaert Table 3 only (originals **UNVERIFIED**): D'Anna 17,000 "Functionally important lemmas (sic)" from the Oxford American Dictionary, self-rated knowledge; Zechmeister 12,000, same unit, multiple choice. Population column: adults, "typically first-year university students".

## 2. Learner norms by CEFR

### 2.1 Milton (2010), the one to use
"The development of vocabulary breadth across the CEFR levels", EUROSLA Monographs 1, pp. 211-232. https://www.eurosla.org/monographs/EM01/211-232Milton.pdf

- Unit: lemmas. "A lemma includes a base form of a word and only the most frequent and regular inflections; related forms of a word which do not differ in part of speech from the base form. In English the lemma would include regular plurals and genitives in nouns, regular inflections -s, -ed, -ing and –en past participle forms in verbs, and comparative and superlative –er and –est endings in adjectives."
- Test: XLex (Meara & Milton 2003), yes/no with false words; "The XLex tests estimate knowledge of the most frequent 5000 lemmatised words in a language"; false-word answers are used to adjust for guessing.

Table 5 (p. 224), "adapted from Meara & Milton, 2003, p. 8"; learners "taking and passing Cambridge exams at every level":

| CEFR | Exam | XLex (5000 max) |
|---|---|---|
| A1 | Starters, Movers and Flyers | <1500 |
| A2 | Kernel English Test | 1500 - 2500 |
| B1 | Preliminary English Test | 2750 - 3250 |
| B2 | First Certificate in English | 3250 - 3750 |
| C1 | Cambridge Advanced English | 3750 - 4500 |
| C2 | Cambridge Proficiency in English | 4500 - 5000 |

(The gap between 2500 and 2750 is in the source.)

Table 6 (p. 225), mean (SD) from Milton & Alexiou (2009), CEFR level set by teachers' class streaming:

| CEFR | EFL Hungary | EFL Greece |
|---|---|---|
| A1 | - | 1477 (580) |
| A2 | - | 2156 (664) |
| B1 | 3135 (434) | 3263 (434) |
| B2 | 3668 (666) | 3304 (666) |
| C1 | 4340 (471) | 3690 (471) |
| C2 | - | 4068 (261) |

- The two columns print identical SDs at B1, B2 and C1, which looks like a typesetting error; do not rely on the SDs.
- Note that the Greek C2 mean (4,068) is below the Table 5 C2 range.
- Caveats in the chapter: "These figures are broad generalisations"; "There is individual variation and overlap between the scores that learners attain within the CEFR levels"; data come from "comparatively small samples"; figures differ by language.
- Secondary restatement of the same English ranges (Milton & Alexiou 2009): https://www.enl.auth.gr/gala/14th/Papers/English%20papers/Milton&Alexiou.pdf, Table 2, "indicative, not being absolute requirements for each level".

### 2.2 Gesa (2026), word families, beyond 5,000
"EFL Learners' Receptive Vocabulary Size and the Common European Framework of Reference for Languages: Estimates Across Levels", Int. Journal of Applied Linguistics, https://doi.org/10.1111/ijal.70313 (CC BY-NC-ND)
- Abstract (via Crossref): 311 Spanish learners, Oxford Placement Test for level, VST up to 14,000 word families: "these learners' receptive VS ranged from 5,300 word families at the A1 level to 11,200 at the C2 level." "some adjacent-level pairs failed to reach statistical significance."
- Per-level means for A2-C1: **UNVERIFIED** (full text blocked).
- A1 is 5,300 families here versus under 1,500 lemmas in Milton: different test, unit, ceiling and population. Do not mix the two scales.

No newer lemma-based CEFR mapping turned up in my searches, and I did not find an English Profile table mapping total vocabulary size to level.

## 3. Lemma versus word family

**Definitions.** Lemma: see 2.1. Word family (Brysbaert): "A group of lemmas that are morphologically related form a word family." Nation & Waring: "a base word, its inflected forms, and a small number of reasonably regular derived forms". Nation (2006) uses Level 6 of Bauer & Nation (1993).

**Published relationships** (ratios are my arithmetic; they depend on the list and are not conversion factors):
- Brysbaert 2016: median 20-year-old, 42,000 lemmas and 11,100 families (3.8 lemmas per family). Full list: 61,800 lemmas, "This resulted in 18,269 word families" (3.4), with families interpreted "maximally".
- Nation & Waring 1997: "30,000 lemmas (or about 13,000 word families (Goulden, Nation and Read, 1990))" (2.3), for the Thorndike & Lorge list.
- Brysbaert: "Multiplying the number of lemmas by 1.7 gives a rough estimate of the total number of word types".

**For lemma:** matches Brysbaert and Milton. Milton argues the large family "seems likely to mischaracterise the knowledge of lower level learners", because derivations "are rarely known by non-native speakers at least until they achieve advanced levels". Stoeckel, McLean & Nation (2021) list as a source of inaccuracy "the overestimation of vocabulary knowledge when receptive understanding of all word family members is assumed from a correct response to an item assessing knowledge of just one family member" (abstract via Crossref; https://doi.org/10.1017/S027226312000025X). McLean (2017/2018), "Evidence for the Adoption of the Flemma as an Appropriate Word Counting Unit", Applied Linguistics 39(6):823 (title only checked).

**For word family:** matches the VST, Nation and Coxhead. Nation & Beglar (2007): lemma-based counts "are not suitable for measures of receptive vocabulary size because the more inclusive word family is a more appropriate unit for such a receptive measure. The word family is more appropriate because learners beyond a minimal proficiency level have some control of word building devices". https://ndownloader.figshare.com/files/23375153

**Recommendation (my judgement):** keep the lemma, and be explicit about three different scales:
- CEFR: sub-score on ranks 1-5,000, against Milton. Say that Milton's test was yes/no.
- Native: do not put a 43,000-capped score next to "42,000 at age 20". Either (a) compute age norms on your own list from the age file (licence decision needed; raw yes-rates; yes/no, not MC), or (b) extend the list toward Brysbaert's 61,800, or (c) show testyourvocab percentiles clearly labelled as another test, unit (headwords) and self-selected sample.
- Do not convert to VST word families.

## 4. Scoring and guessing

**Nation, VST information sheet (2012)** (link in 1.5)
- "The test does not use an I don't know option, because such an option discourages informed guessing. The learners should make informed guesses, because these guesses are likely to draw on sub-conscious knowledge."
- "There should not be a correction to guessing. This is because a correction would distort the measurement of vocabulary size, because each tested word represents 100 or 200 words."
- "the vocabulary size score is a slightly generous estimate of vocabulary size."
- "if you want to use a multiple-choice test as a tough test of knowledge rather than as a sensitive test of knowledge giving credit for partial knowledge, then adding an "I don't know option" should be accompanied by a penalty that the learners know about."
- "it is important to sit all levels of the test".
- "Permission is not required to use these tests in research" (says nothing about reusing items in a public web test).

**Zhang (2013)**, TESOL Quarterly 47(4):790-811, https://doi.org/10.1002/tesq.98. 150 Chinese first-year students; VST with and without "I don't know" and a penalty. "the I don't know option not only reduced the number of guesses but also discouraged partial knowledge. Whether to include the I don't know option and the penalty instruction depends on how the test is to be used."

**Gyllstad, Vilkaite & Schmitt (2015)**, ITL 166(2):278-306, https://doi.org/10.1075/itl.166.2.04gyl (abstract only): "there is a discrepancy between the test scores and the scores obtained from the criterion measure, and that a higher sampling rate would be needed". Size of the discrepancy: **UNVERIFIED**.

**McLean, Kramer & Stewart (2015)**, Vocabulary Learning and Instruction 4(1):26-35, https://www.castledown.com/journals/vli/article/view/vli.v04.1.mclean.et.al. 3,373 Japanese university students, first 8 levels of the VST, 3PL model.
- A very low-ability learner "would still have an expected score of 18 out of 73 or approximately 25%".
- At the 8k level "very low-level learners would be expected to receive a score of approximately 2.32 out of 10 due to guessing". For the weakest department group 85.5% of the 8k score was attributable to guessing; 41.7% even for the highest.
- They support not giving learners levels "well above their ability" and not encouraging guesses on unknown items.

**Stoeckel, Stewart, McLean et al. (2019)**, System 87, https://doi.org/10.1016/j.system.2019.102161 (abstract). 200 Japanese students, VST variants against meaning recall: the bilingual + "I don't know" version correlated less (r = .77 versus .88 to .91), apparently "caused by pronounced differences in IDK use among learners". "for estimates of reading vocabulary size, measures of meaning-recall should be used, or raw VST scores need to be adjusted".

**Stoeckel, McLean & Nation (2021)**, SSLA 43(1):181-203 (abstract only): names "the overestimation of lexical knowledge from guessing or use of test strategies under meaning-recognition item formats" and the "limited precision" of a small random sample of words, and concludes "that existing tests lack the accuracy needed for many specified testing purposes".

**Stoeckel, Bennett & McLean (2016)**, TESOL Quarterly 50(4):965-975: findings **UNVERIFIED** (no abstract available). **Stewart (2014)**, Language Assessment Quarterly 11:271-282, argues four options inflate VST estimates (known only through citations).

**Coxhead et al. (2015)**: "There should not be a correction for guessing".

**Suggestion (my judgement, no source prescribes it for this design):** keep "I don't know", tell people not to guess, and apply the classical correction per band, known = (correct - wrong/3) / items, floored at 0. It is the closest analogue to Brysbaert's non-word correction. It assumes wrong answers are blind guesses, so it penalises partial knowledge. Show the estimate with an error range, and label CEFR and native comparisons as approximate because every norm above except the VST ones comes from a different format.

## 5. Licences

| Resource | Licence line (verbatim) | Source | Notes |
|---|---|---|---|
| wordfreq (code) | "`wordfreq` is freely redistributable under the Apache license" | https://github.com/rspeer/wordfreq | PyPI 3.1.1 (2023-11-21), "Apache-2.0" |
| wordfreq (data) | "it includes data files that may be redistributed under a Creative Commons Attribution-ShareAlike 4.0 license" | same, README | Requires crediting SUBTLEX authors; also lists Google Books, Leeds, Wikipedia, ParaCrawl, OpenSubtitles and Twitter-derived data. "The data is unlikely to be updated again." (snapshot "through about 2021") |
| SUBTLEX-US | **No licence statement on the official page** | https://www.ugent.be/pp/experimentele-psychologie/en/research/documents/subtlexus | wordfreq's README records an e-mail permission for wordfreq: "to be used for any purpose, not just for academic use", with credit and "It must remain clear that SUBTLEX is freely available data." A search summary said a third-party package labels it CC BY-NC-ND 3.0; I could not open that file: **UNVERIFIED** |
| Open English WordNet | "Open English Wordnet is released under CC-BY 4.0"; LICENSE.md: "This resource is derived from Princeton WordNet under the WordNet License and further developed under the Creative Commons Attribution 4.0 International License." and "providing attribution is given to both Princeton WordNet and the Open English Wordnet team." | https://github.com/globalwordnet/english-wordnet and https://en-word.net/ | 2026 Edition, released 11 December 2026 |
| Wiktionary | "all the content is dual-licensed under both the Creative Commons Attribution-ShareAlike 4.0 International License and the GNU Free Documentation License" | https://en.wiktionary.org/wiki/Wiktionary:Main_Page ; dumps: https://dumps.wikimedia.org/legal.html | Attribution and share-alike; material from external sources may carry other terms |
| kaikki.org extracts | **No licence statement** on the home, English dictionary or raw data pages | https://kaikki.org/dictionary/rawdata.html | Asks academic users to cite Ylonen (2022). Treat the data as carrying Wiktionary's licences (my inference). The wiktextract code is MIT. Extract dated 2026-10-30 from the 2026-10-01 dump |
| Nation BNC/COCA lists | **No open licence found.** The page footer reads "Copyright © Victoria University of Wellington, New Zealand" | https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-lists (Wayback copy of 2026-10-01) | The "About the BNC/COCA headword lists" PDF could not be retrieved, so terms inside it or the download are **UNVERIFIED**. Ask before redistributing |
| Brysbaert 2016 + supplement | "Creative Commons Attribution License (CC BY)" | see 1.1 | Includes lemma list, SUBTLEX counts, families |
| Brysbaert 2019 OSF data | "CC BY-NC-SA 4.0" | see 1.2 | Non-commercial, share-alike |

This is a record of what the pages say, not legal advice.
