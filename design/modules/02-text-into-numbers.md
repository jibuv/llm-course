# Episode 2: Text into numbers (The Splitter)

> Status: pilot design, version 1, 2026-12-12. Also the scene script: captions here are exact.
> Every figure is from `bibleFigures.ep02` (and `.tiny`) unless the line says otherwise.
> As built: s3 was split into a film (s3, the first three merges) and a decision (d1, the
> fourth merge onwards); the later decisions are d2 (build a word), d3 (sat · ran, a choice of
> four computed answers instead of a dial: the dial cannot be stepped by keyboard to a target)
> and d4 (rank by closeness to dog). "Which pair merges next" became "fourth" (no "next" on screen).

## Purpose

A model can only do arithmetic. This episode turns the five words into numbers twice over:
first into tokens and token IDs (cutting text the way a real tokeniser does, with BPE), then
into embeddings, vectors whose direction carries meaning. It ends with the maths every later
episode uses: the dot product, length and cosine similarity.

## Learning outcomes

By the end of this episode the learner can:

1. Explain why models cut text into subword tokens rather than letters or whole words.
2. Run byte-pair encoding by hand: count adjacent pairs, merge the most frequent, repeat.
3. Predict how a word will be cut by a given list of merges, and say why the vocabulary size
   is a trade-off.
4. Explain why a token ID carries no meaning and an embedding does.
5. Calculate a dot product, a vector's length and a cosine similarity, and interpret the
   result (near 1, near 0, negative).
6. Explain why cosine similarity, not the dot product, measures closeness of meaning.

## Draws on

Episode 1: token (in plain terms), vocabulary, corpus, the prompt, probability.

## Colour world

Indigo `#26206A`. The four dimension colours (animal coral, place sea green, action sun,
grammar violet) are the stars. Prompt light for the prompt's tokens. Blade cyan `#7FE7FF` for
cuts and merges. Lime for a right answer, signal red for a wrong one.

## Scenes

### ep02-s1 "Five words, no numbers" (cold open)

Picture: the five words in prompt light, large, centre. Faint letters drift behind them.

1. "Five words arrive: the cat sat on the. A model cannot read. It can only do arithmetic on
   numbers." Words settle; a faint grid of numbers flickers behind them and fades.
2. "So the text must become numbers. First, it has to be cut into pieces called tokens."
   A vertical blade of cyan light sweeps across the words.

### ep02-s2 "Letters, words or something between?"

Picture: three rows labelled "letters", "words", "pieces". Row 1: the prompt as 18 letter
cells (spaces shown as a dim `_`). Row 2: five word cells. Row 3 stays empty.

1. "Cut into letters, the prompt is 18 pieces. Every text gets long, and a letter means
   almost nothing on its own." The 18 cells pop in; a counter reads 18.
2. "Cut into whole words, it is 5. But every word ever written would need its own entry,
   and a new word would have none." The 5 cells pop in; beside them, the made-up words
   "catnap" and "rugs" arrive and bounce off a closed gate marked "not in the vocabulary".
3. "The answer is in between: frequent words stay whole, rare words are built from smaller
   pieces." Row 3 fills with `_the _cat _s at _o n _the`, with a counter reading 7.

### ep02-s3 "Byte-pair encoding" (learner action: decision on the picture)

Picture: the corpus's words as letter strips with their counts, left column:
`_the ×20, _cat ×6, _dog ×6, _sat ×6, _on ×6, _mat ×5, _ran ×4, _to ×4, _rug ×3, _. ×10`
(counts from the corpus; the script computes them). Right: the vocabulary as a growing grid
of pills, starting with the 15 letters.

1. "Byte-pair encoding starts from letters. The vocabulary is just the 15 symbols in the
   text." The 15 letter pills appear.
2. "Count every pair of neighbours. The most frequent pair becomes a new token." Pairs
   flash; `_`+`t` lights with its count 24; the two merge into `_t` in every strip; a new
   pill joins the vocabulary.
3. "Repeat. `_t` and `h` merge, then `_th` and `e`: the word `_the` is now one token." Two
   more merges play quickly (20, 20).
4. Decision (`choice` on the picture, freeze frame): "Which pair merges next? Count it on
   the strips." Options: `a`+`t`, `_`+`.`, `_`+`r`, `_`+`d`. Right: `a`+`t` (17 = 6 + 6 + 5
   from cat, sat, mat). Wrong hints: `_`+`.`: "10: it appears only in `_.`." `_`+`r`: "7:
   rug 3 + ran 4." `_`+`d`: "6: only dog." Consequence: the three `at`s glow in cat, sat
   and mat, then merge.
5. "After 12 merges the vocabulary has 27 tokens, and the prompt is 7 of them." The
   remaining 8 merges play as a quick flurry; the prompt tokenises: `_the _cat _s at _o n _the`.

### ep02-s4 "What a tokeniser does to text"

Picture: the 7 prompt tokens as pills; a ruler underneath.

1. "The space belongs to the token: `_the` is not `the`. 'sat' is two tokens, and its `at`
   is the same token as in cat and mat." The `at` pill pulses; ghost copies show `_c|at`.
2. "Real tokenisers run tens of thousands of merges, giving vocabularies of 32,000 to
   256,000 tokens. In English a token is about 4 characters." Label: "Illustration, as of
   2026-12". (Figures: `ep02.tokens.chars_per_token`; the range from the bible section 3.)
3. "A bigger vocabulary means fewer tokens per text but a bigger table to learn. Tiny keeps
   it simple: its 10 tokens are whole words." The pills re-form as Tiny's 5 word tokens.

### ep02-s5 "Token IDs" (learner action)

Picture: Tiny's vocabulary as a column of 10 numbered slots, 0 to 9: the, cat, dog, sat,
ran, on, to, mat, rug, ".".

1. "Each token gets a number, its token ID: its row in the vocabulary." The slots light in
   order.
2. Action (`drag`): "Give each token of the prompt its ID." The five prompt tokens drag
   onto five empty ID boxes: answer `0 1 3 5 0`. Hint on a wrong drop: "Look the token up in
   the vocabulary column on the left."
3. "The prompt is now 0, 1, 3, 5, 0. But these numbers are only labels: cat is 1 and dog
   is 2, yet cat plus dog is not sat." The sum 1 + 2 = 3 → "sat" appears and is struck
   through in signal red.

### ep02-s6 "The embedding table"

Picture: a table of 10 rows × 4 columns, column heads in the four dimension colours:
animal, place, action, grammar.

1. "So each ID points to a row of numbers, its embedding. Tiny's has 4 numbers per token."
   The ID 1 slides into the table; row "cat" lights: 0.9, 0.1, 0.0, 0.1.
2. "Tiny's numbers were set by hand so you can read them: cat is mostly animal, mat mostly
   place, sat mostly action, the pure grammar." Rows cat, mat, sat and the turn into four
   bar groups in the dimension colours.
3. "A real model learns its embeddings, and its numbers cannot be read one by one. Its
   table is 128,000 tokens × 4,096 numbers: 524,288,000 parameters." Ghost table behind
   Tiny's 10 × 4 = 40, labelled "Illustration, as of 2026-12".

### ep02-d1 "Build a word" (decision: a sandbox with a consequence)

Picture: the vector widget (four bars) and, to the right, the 10 words of Tiny's vocabulary
as a column of small markers.

1. "Make a vector of your own. Drag the bars, then see which word it is nearest to." Action
   (`vector`, starts at 0, 0, 0, 1; `until`: the learner presses Done or has changed a bar
   three times). `onChange` lights the nearest word by cosine similarity and shows it.
2. "Pure animal, [1, 0, 0, 0], points closest to cat: 0.988. Pure place points at mat and
   rug equally: 0.988 each. Meaning is direction." The two cases play automatically after
   the learner's attempt. (Figures: `ep02.embeddings.axis_nearest`.)

### ep02-s7 "Meaning as direction"

Picture: a flat plane with axes animal (x, coral) and place (y, sea green). Arrows from the
origin for cat, dog, mat, rug (their first two numbers).

1. "Draw only the first two numbers and each word becomes an arrow. Cat and dog point the
   same way; mat and rug point another way." Arrows grow from the origin.
2. "The angle between two arrows tells you how alike two words are. To measure it with
   numbers, start with the dot product." The angle between cat and dog shows as a small arc;
   between cat and mat a near right angle.

### ep02-s8 "The dot product" (maths builds term by term)

Picture: cat and dog as two columns of four coloured cells; the formula builds to the right.

1. "Multiply the two vectors number by number, then add." Formula:
   `a · b = a₁b₁ + a₂b₂ + a₃b₃ + a₄b₄`, built term by term.
2. "Cat · dog = 0.9 × 0.9 + 0.1 × 0.0 + 0.0 × 0.2 + 0.1 × 0.1 = 0.82." Each product
   flies out of its pair of cells and drops into the sum: 0.81 + 0.00 + 0.00 + 0.01.
3. "Cat · mat = 0.10. When two vectors share no direction, their products are small or
   zero." The products for cat and mat drop in: 0.00 + 0.09 + 0.00 + 0.01.

### ep02-d2 "Your turn: sat · ran" (decision: right answer)

Picture: sat [0.1, 0.3, 0.9, 0.0] and ran [0.3, 0.0, 0.9, 0.0] as columns; an empty sum.

1. "Work out sat · ran. Set the dial to your answer." Action (`dial`, 0 to 1.5, step 0.01,
   target 0.84, tolerance 0.005). Hint on a wrong value: "Multiply each pair: 0.1 × 0.3,
   0.3 × 0.0, 0.9 × 0.9, 0.0 × 0.0, then add the four."
2. "0.03 + 0.00 + 0.81 + 0.00 = 0.84. Action meets action: a large dot product." The
   products drop in as in s8.

### ep02-s9 "Length gets in the way"

1. "The dot product has a flaw: it grows with length. Double cat and its dot product with
   dog doubles to 1.64, though its meaning has not changed." Cat's arrow doubles; the sum
   doubles.
2. "A vector's length is the square root of its numbers squared and added: |cat| = √(0.81
   + 0.01 + 0.00 + 0.01) = 0.911." Formula `|a| = √(a₁² + a₂² + a₃² + a₄²)` builds; the
   squares of cat's cells drop into it.

### ep02-s10 "Cosine similarity"

1. "Divide the dot product by both lengths and only the direction is left. That is the
   cosine similarity." Formula `cos θ = a · b / (|a| |b|)` builds.
2. "Cat and dog: 0.82 ÷ (0.911 × 0.927) = 0.971. Nearly the same direction." Figures fill
   the formula; the cat and dog arrows overlay.
3. "Cosine runs from 1, the same direction, through 0, unrelated, to −1, opposite. Dog and
   '.' score −0.492: they point away from each other." A gauge from −1 to 1 with three
   markers: cat·dog 0.971, cat·mat 0.120, dog·"." −0.492.

### ep02-d3 "Nearest to dog" (decision: right answer, `order` by dragging)

1. "Rank these four by how close they are to dog: cat, ran, mat, '.'." Action (`drag`
   into four ranked slots). Answer: cat (0.971), ran (0.511), mat (0.036), "." (−0.492).
   Hint: "Cat is an animal like dog; ran shares its action; mat is a place; '.' points the
   other way."
2. "The model will use this all the time: a dot product asks how much two vectors agree."
   The four cosines appear beside the slots.

### ep02-s11 "Five vectors" (closing)

1. "The prompt has become five vectors of four numbers each. No letters are left."
   The five tokens turn into five bar groups and line up.
2. "But look: the first and the last token are both 'the', with identical vectors. Nothing
   yet says which came first." The two "the" bar groups pulse together; a question mark in
   blade cyan hangs between them. (Plant for episode 4; no term named.)

## Finale quiz blueprint (15)

| # | Format | Concept | Source | From ep |
|---|---|---|---|---|
| 1 | numeric | Dot product of two random 4-vectors (one decimal) | generated | 2 |
| 2 | numeric | Length of a vector | generated | 2 |
| 3 | numeric | Cosine similarity of two vectors (tolerance 0.01) | generated | 2 |
| 4 | order | Rank four of Tiny's words by cosine to a target | bible cosine table | 2 |
| 5 | choice | Which pair BPE merges first in a small word list | generated from 3 lists | 2 |
| 6 | numeric | Vocabulary size after N merges from M letters | generated | 2 |
| 7 | multiSelect | True statements about tokens (pick 2 of 5) | fixed, shuffled | 2 |
| 8 | spotError | A dot-product working with one wrong product | generated | 2 |
| 9 | numeric | Embedding-table parameters for V tokens × d numbers | generated | 2 |
| 10 | choice | Why cosine and not the dot product | fixed, shuffled | 2 |
| 11 | choice | Interpret a cosine of about −0.5, 0, 0.97 | generated | 2 |
| 12 | numeric | n-gram probability: count over total | generated | 1 |
| 13 | choice | What a model predicts (next token, not a sentence) | fixed | 1 |
| 14 | numeric | "7B": parameters in billions to a count | generated | 1 |
| 15 | choice | Why a count table gives an unseen sequence probability 0 | fixed | 1 |

## Cheat sheet

- Text → tokens → token IDs → embeddings (vectors).
- BPE: count neighbouring pairs, merge the most frequent, repeat. Vocabulary = symbols + merges.
- Bigger vocabulary: fewer tokens per text, bigger embedding table (V × d parameters).
- English: about 4 characters per token (rule of thumb).
- Dot product: a · b = Σ aᵢbᵢ. Length: |a| = √Σ aᵢ². Cosine: a · b / (|a| |b|), from −1 to 1.
- IDs are labels; embeddings carry meaning; meaning is direction.

## New glossary terms

tokeniser, BPE (byte-pair encoding), subword, vocabulary size, token ID, embedding, vector,
dimension, dot product, cosine similarity.

## Hands on to later episodes

- The two identical "the" vectors set up positional encoding and RoPE in episode 4.
- The dot product is the core of attention scores (episode 4) and of logits (episode 3/5).
- Cosine similarity returns in episode 11 for retrieval ("dog rug" finds the cat sentence).
- Tokens are what the context window counts (episode 6).
