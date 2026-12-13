"""corpus.py: Tiny's vocabulary, its training text, the story prompt and its
hand-set embeddings. Everything else in the bible is calculated from these."""

VOCAB = ["the", "cat", "dog", "sat", "ran", "on", "to", "mat", "rug", "."]

# The training text: ten short sentences. Repeats are deliberate (they set the counts).
CORPUS = [
    "the cat sat on the mat .",
    "the cat sat on the mat .",
    "the cat sat on the rug .",
    "the dog sat on the rug .",
    "the dog sat on the mat .",
    "the dog ran to the cat .",
    "the cat ran to the dog .",
    "the dog ran to the mat .",
    "the cat sat on the mat .",
    "the dog ran to the rug .",
]

# The prompt whose journey the course follows.
PROMPT = "the cat sat on the"

# Embedding dimensions, readable by design: what each of the 4 numbers means.
DIMENSIONS = ["animal", "place", "action", "grammar"]

# Hand-set so that meaning can be read as direction. Frozen during training.
EMBEDDINGS = {
    "the": [0.0, 0.0, 0.0, 1.0],
    "cat": [0.9, 0.1, 0.0, 0.1],
    "dog": [0.9, 0.0, 0.2, 0.1],
    "sat": [0.1, 0.3, 0.9, 0.0],
    "ran": [0.3, 0.0, 0.9, 0.0],
    "on": [0.0, 0.4, 0.1, 0.8],
    "to": [0.1, 0.1, 0.3, 0.8],
    "mat": [0.0, 0.9, 0.1, 0.1],
    "rug": [0.1, 0.9, 0.0, 0.1],
    ".": [-0.4, -0.4, -0.4, 0.5],
}


def tokens(text):
    """Split text into Tiny's tokens (Tiny's tokeniser is word-level)."""
    words = text.split()
    for word in words:
        if word not in VOCAB:
            raise ValueError("not in Tiny's vocabulary: " + word)
    return words


def ids(text):
    return [VOCAB.index(word) for word in tokens(text)]


def training_pairs():
    """Every (context, next token) pair in the corpus, one per position."""
    pairs = []
    for sentence in CORPUS:
        seq = ids(sentence)
        for end in range(1, len(seq)):
            pairs.append((seq[:end], seq[end]))
    return pairs
