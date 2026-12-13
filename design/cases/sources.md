# Case bank sources

Every quote in The Forum was read on the live page on the date below and is checked
verbatim (whitespace, Markdown bold, backticks and table spacing normalised). Reddit could not be
fetched from this environment (HTTP 403), so no thread is quoted; every case uses model cards, official
docs or paper abstracts instead. Gated cards (Llama 3.1, Gemma 3) needed a login and were not used.

## Case file 1: Reading a model card

- **case1-q01** · Qwen3-30B-A3B model card · <https://huggingface.co/Qwen/Qwen3-30B-A3B> · read 2026-12-12
  - quoted: “Number of Parameters: 30.5B in total and 3.3B activated”
- **case1-q02** · Qwen3-30B-A3B model card · <https://huggingface.co/Qwen/Qwen3-30B-A3B> · read 2026-12-12
  - quoted: “Number of Experts: 128”
  - quoted: “Number of Activated Experts: 8”
- **case1-q03** · Qwen3-30B-A3B model card · <https://huggingface.co/Qwen/Qwen3-30B-A3B> · read 2026-12-12
  - quoted: “Context Length: 32,768 natively and 131,072 tokens with YaRN.”
- **case1-q04** · SmolLM2-1.7B-Instruct card · <https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B-Instruct> · read 2026-12-12
  - quoted: “135M, 360M, and 1.7B parameters”
  - quoted: “It was trained on 11 trillion tokens”
- **case1-q05** · SmolLM2-1.7B-Instruct card · <https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B-Instruct> · read 2026-12-12
  - quoted: “the generated content may not always be factually accurate, logically consistent, or free from biases present in the training data.”

## Case file 2: Files and sizes

- **case2-q01** · bartowski Qwen3-8B GGUF card · <https://huggingface.co/bartowski/Qwen_Qwen3-8B-GGUF> · read 2026-12-12
  - quoted: “Q4_K_M | 5.03GB”
  - quoted: “Good quality, default size for most use cases”
- **case2-q02** · bartowski Qwen3-8B GGUF card · <https://huggingface.co/bartowski/Qwen_Qwen3-8B-GGUF> · read 2026-12-12
  - quoted: “Aim for a quant with a file size 1-2GB smaller than your GPU's total VRAM.”
- **case2-q03** · llama.cpp quantize README · <https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md> · read 2026-12-12
  - quoted: “Model | Original size | Quantized size (Q4_K_M)”
  - quoted: “8B | 32.1 GB | 4.9 GB”
- **case2-q04** · llama.cpp quantize README · <https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md> · read 2026-12-12
  - quoted: “F16 | 16.0005 | 14.96 | 923.49 ±0.53 | 29.17 ±0.04”
  - quoted: “Q4_K_M | 4.8944 | 4.58 | 821.81 ±21.44 | 71.93 ±1.52”
- **case2-q05** · llama.cpp quantize README · <https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md> · read 2026-12-12
  - quoted: “accuracy loss which is usually measured in Perplexity (ppl) and/or Kullback–Leibler Divergence (kld). This can be minimized by using a suitable imatrix file.”

## Case file 3: Settings and behaviour

- **case3-q01** · Qwen3-30B-A3B model card · <https://huggingface.co/Qwen/Qwen3-30B-A3B> · read 2026-12-12
  - quoted: “DO NOT use greedy decoding, as it can lead to performance degradation and endless repetitions.”
- **case3-q02** · Qwen3-30B-A3B-GGUF card · <https://huggingface.co/Qwen/Qwen3-30B-A3B-GGUF> · read 2026-12-12
  - quoted: “We recommend setting presence_penalty to 1.5 for quantized models to suppress repetitive outputs.”
  - quoted: “A higher value may occasionally lead to language mixing”
- **case3-q03** · Qwen3-30B-A3B model card · <https://huggingface.co/Qwen/Qwen3-30B-A3B> · read 2026-12-12
  - quoted: “set to 40,960. This allocation includes reserving 32,768 tokens for outputs and 8,192 tokens for typical prompts”
- **case3-q04** · DeepSeek-R1 model card · <https://huggingface.co/deepseek-ai/DeepSeek-R1> · read 2026-12-12
  - quoted: “Set the temperature within the range of 0.5-0.7 (0.6 is recommended)”
  - quoted: “Avoid adding a system prompt; all instructions should be contained within the user prompt.”

## Case file 4: Papers and claims

- **case4-q01** · LoRA, arXiv 2106.09685 · <https://arxiv.org/abs/2106.09685> · read 2026-12-12
  - quoted: “LoRA can reduce the number of trainable parameters by 10,000 times and the GPU memory requirement by 3 times.”
- **case4-q02** · QLoRA, arXiv 2305.14314 · <https://arxiv.org/abs/2305.14314> · read 2026-12-12
  - quoted: “reduces memory usage enough to finetune a 65B parameter model on a single 48GB GPU”
- **case4-q03** · Speculative decoding, arXiv 2211.17192 · <https://arxiv.org/abs/2211.17192> · read 2026-12-12
  - quoted: “a 2X-3X acceleration compared to the standard T5X implementation, with identical outputs.”
- **case4-q04** · GSM1k, arXiv 2405.00332 · <https://arxiv.org/abs/2405.00332> · read 2026-12-12
  - quoted: “we observe accuracy drops of up to 8%, with several families of models showing evidence of systematic overfitting”
- **case4-q05** · LLM-as-a-judge, arXiv 2306.05685 · <https://arxiv.org/abs/2306.05685> · read 2026-12-12
  - quoted: “We examine the usage and limitations of LLM-as-a-judge, including position, verbosity, and self-enhancement biases”
- **case4-q06** · Lost in the Middle, arXiv 2307.03172 · <https://arxiv.org/abs/2307.03172> · read 2026-12-12
  - quoted: “performance is often highest when relevant information occurs at the beginning or end of the input context, and significantly degrades when models must access relevant information in the middle”

## Capstone

- Qwen3-30B-A3B-GGUF card · <https://huggingface.co/Qwen/Qwen3-30B-A3B-GGUF> · read 2026-12-12
  - quoted: the example command `./llama-cli -hf Qwen/Qwen3-30B-A3B:Q8_0 --jinja --color -ngl 99 -fa -sm row --temp 0.6 --top-k 20 --top-p 0.95 --min-p 0 --presence-penalty 1.5 -c 40960 -n 32768 --no-context-shift`
  - model facts (30.5B total, 3.3B activated, 128 experts, 8 activated, 48 layers, 4 KV heads, sampler settings for both modes)
    from <https://huggingface.co/Qwen/Qwen3-30B-A3B> and its config.json (head_dim 128), same date.
- Supporting fact for case2-q01: Qwen3-8B has 8.2B parameters, from <https://huggingface.co/Qwen/Qwen3-8B>, same date.

