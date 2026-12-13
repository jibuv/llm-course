# Episode 3: Neural network basics (The Training Hall)

> Status: version 1, 2026-12-12. Exact captions live in the scene files, built from
> `bibleFigures` (ep03, tiny, ep04/ep05 logits). Every number shown is computed from numbers shown
> beside it (bible: `mlp_shown`, `softmax`, `step`).

## Purpose

Open the box the learner has treated as "Tiny" so far: a neuron is a dot product plus a bias,
then an activation; a layer is a matrix multiplication; layers stack; the last layer gives one
score per token (a logit) and softmax turns scores into probabilities. Then learning: the loss
(cross-entropy) says how wrong, the gradient says which way to move, the chain rule carries it
back through the network (backpropagation), and one step of gradient descent moves almost
nothing, so training repeats it hundreds of times.

## Learning outcomes

1. Compute a neuron's output: z = x · w + b, then ReLU.
2. Compute a layer as a row vector times a matrix, and count a layer's parameters.
3. Explain why an activation function is needed between layers.
4. Turn logits into probabilities with softmax.
5. Compute cross-entropy and say what it rewards and punishes.
6. Compute the gradient on the logits (p − y) and one gradient-descent step; explain the learning rate.
7. Apply the chain rule to carry a gradient back one step, and describe backpropagation.

## Draws on

1: probability, training, parameters. 2: vector, dot product.

## Colour world

Forest `#0F4A3C`. Loss coral `#FF7A59`; gradient cyan `#7FE7FF`; weights sun `#FFC23D`;
inputs prompt light; right lime; wrong signal red.

## Scenes

| Id | Title | Content (figures from the bible) | Learner action |
|---|---|---|---|
| s1 | The Training Hall | Error 2.64 at step 1 counts down to 0.42 at step 400. | – |
| s2 | A neuron | Hidden unit 1 of Tiny's MLP: x = [−0.63, −1.41, −0.90, −0.90], weights, products 0.18 + 2.98 + 1.27 + 0.01 = 4.44, bias −0.08 → 4.36; ReLU keeps it. | – |
| s3 | One layer, eight neurons | All eight units: four are negative and ReLU switches them off. Why the activation: without it, layers collapse into one. | – |
| s4 | A layer is a matrix | x (1 × 4) times W1 (4 × 8), each output the dot product of x with a column; plus the biases. | – |
| d1 | Unit four | Unit 4 after its bias: 3.88. Wrong options computed: forgot the bias (4.61), added the column's weights (−4.58), bias with the wrong sign (5.34). | choice |
| s5 | Layers stack | 4 → 8 → 4: 76 parameters in Tiny's MLP; 184 in all. Real models stack dozens of layers. | – |
| s6 | Scores into probabilities | The last layer gives a logit per token: mat 8.19, rug 7.55, sat 2.30 … softmax: e^z, sum 5,518.1, mat 3,604.72 ÷ 5,518.1 = 0.653. | – |
| s7 | How wrong? | Cross-entropy −ln p of the right token: 0.99 → 0.01, 0.5 → 0.693, 0.1 → 2.303; Tiny 0.653 → 0.426. | – |
| d2 | Tiny's loss | Choose −ln 0.653: 0.426. Wrong: 1 − p (0.347), log base 10 (0.185), p itself. | choice |
| s8 | Which way is downhill? | Gradient on the logits p − y: mat −0.347, rug +0.344. A step of size 1: mat 8.19 → 8.54, rug 7.55 → 7.21, p(mat) 0.789. | – |
| s9 | The chain rule | Carry the gradient back to the gain g₁: 0.035 × (−1.372) = −0.048. Backpropagation does this for all 144 trained numbers. | – |
| s10 | One step, then hundreds | The real step moves the logits by +0.0023 and −0.0043: too small to see. Training repeats it over every sentence, 400 times. | – |
| d3 | The training step | Put the four steps in order: run the model, measure the loss, find the gradients, nudge the weights. | drag |
| s11 | Back to the journey | Every number Tiny uses was set this way. | – |

## Finale quiz blueprint (15; 5 from episodes 1 and 2)

Neuron output (numeric), matrix product entry (numeric), softmax (numeric), cross-entropy
(numeric), gradient step (numeric), ReLU (choice), chain rule (numeric), why activations
(choice), layer parameters (numeric), training step order (order); from earlier: counts to
probability (1), training or inference (1), dot product (2), cosine (2), embedding table (2).

## Cheat sheet

z = x · w + b; ReLU(z) = max(0, z); layer = x W + b, parameters = in × out + out;
softmax pᵢ = e^{zᵢ} ÷ Σ e^{zⱼ}; L = −ln p(right token); ∂L/∂zᵢ = pᵢ − yᵢ; w ← w − η ∂L/∂w;
chain rule ∂L/∂g = ∂L/∂f × ∂f/∂g.

## Hands on to later episodes

- The MLP block reappears inside the transformer (4); logits and softmax with temperature (5).
- Overfitting and fine-tuning steps (7); fake quantisation's gradient (8).
