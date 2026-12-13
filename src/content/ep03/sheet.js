/**
 * sheet.js — episode 3's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep03CheatLines = [
  { parts: [{ text: "neuron: z = x · w + b, then ReLU(z) = max(0, z)", tone: "amber" }], note: "A dot product, a bias, a bend." },
  { parts: [{ text: "layer: z = x W + b", tone: "teal" }], note: "Parameters = inputs × outputs + outputs." },
  { parts: [{ text: "softmax: pᵢ = e^zᵢ ÷ Σ e^zⱼ", tone: "plum" }], note: "Turns logits into probabilities that add up to 1." },
  { parts: [{ text: "cross-entropy: L = −ln p(right token)", tone: "ember" }], note: "Near 0 when sure and right; large when confidently wrong." },
  { parts: [{ text: "gradient on a logit: p − y", tone: "teal" }], note: "y is 1 for the right token, 0 for the rest." },
  { parts: [{ text: "gradient descent: w ← w − η × gradient", tone: "lime" }], note: "η is the learning rate: the size of each step." },
  { parts: [{ text: "chain rule: ∂L/∂g = ∂L/∂f × ∂f/∂g", tone: "amber" }], note: "Backpropagation applies it to every parameter at once." },
];

/** Every glossary term introduced in episode 3. */
export const ep03GlossaryTerms = [
  { term: "Neural network", definition: "Layers of neurons; each layer multiplies by weights, adds biases and applies an activation." },
  { term: "Neuron", definition: "One output: a dot product of its inputs with its weights, plus a bias, through an activation." },
  { term: "Weights", definition: "The numbers a layer multiplies its inputs by; most of a model's parameters." },
  { term: "Activation function", definition: "The bend after each layer, such as ReLU, that stops layers collapsing into one." },
  { term: "ReLU", definition: "max(0, z): keeps positive values, turns negatives into zero." },
  { term: "Matrix multiplication", definition: "A row of inputs times a grid of weights: one dot product per column." },
  { term: "Logit", definition: "The raw score a model gives each token before softmax." },
  { term: "Softmax", definition: "e to each score, divided by the total: scores into probabilities." },
  { term: "Loss / cross-entropy", definition: "−ln of the probability given to the right token: how wrong a prediction was." },
  { term: "Gradient", definition: "How much the loss changes when a number changes, and in which direction." },
  { term: "Gradient descent", definition: "Moving every parameter a small step against its gradient." },
  { term: "Learning rate", definition: "The size of each gradient-descent step." },
  { term: "Backpropagation", definition: "The chain rule applied from the loss back through every layer to every parameter." },
];

/** The six the one-page sheet shows. */
export const ep03SheetTerms = ep03GlossaryTerms.filter((t) => ["Logit", "Softmax", "Loss / cross-entropy", "Gradient", "Learning rate", "Backpropagation"].includes(t.term));
