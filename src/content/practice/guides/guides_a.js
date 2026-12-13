/**
 * guides_a.js — The Lab's guides for the learner's own machine, part 1:
 * run a model, and change the temperature. Commands checked against the
 * llama.cpp project's own documentation, as of 2026-12. Real names here are
 * dated data: model files are renamed and replaced often.
 */

/** The example model: a small open model, published in GGUF by the llama.cpp team. */
export const practiceGuideModel = "ggml-org/Qwen3.5-4B-GGUF";

const practiceGuideRenames = "Current llama.cpp builds use one program, llama, with subcommands: llama cli and llama serve. Older builds call them llama-cli and llama-server; the options are the same. If an option is refused, add --help to see what your version accepts.";

/** Guide 1. */
export const practiceGuideRun = {
  id: "guide1",
  title: "Run a model",
  blurb: "Install llama.cpp, download a small open model as a GGUF file, chat with it and measure its speed.",
  asOf: "2026-12",
  blocks: [
    { kind: "p", text: `You need about 4 GB of free memory and 4 GB of disk. The example is ${practiceGuideModel}, a 4B model; any instruct model of about 1 to 4B in GGUF works the same way. Names change often, so pick whatever small model is current.` },
    { kind: "h", text: "1. Install llama.cpp" },
    { kind: "steps", items: [
      "Go to the project's page, llama.app, or its releases page on GitHub (ggml-org/llama.cpp), and choose the build for your system.",
      "Or use the install command from the project's README, below. It runs a script from the internet: open the address in a browser and read it first.",
      "Check that it works by asking for the version.",
    ] },
    { kind: "code", text: "# macOS or Linux\ncurl -LsSf https://llama.app/install.sh | sh\n\n# Windows, in PowerShell\nirm https://llama.app/install.ps1 | iex\n\n# check\nllama cli --version" },
    { kind: "note", text: practiceGuideRenames },
    { kind: "h", text: "2. Download and chat" },
    { kind: "code", text: `llama cli -hf ${practiceGuideModel}:Q4_K_M --no-mmproj -c 4096` },
    { kind: "p", text: "-hf downloads the file from Hugging Face the first time (about 3 GB) and reuses it afterwards. :Q4_K_M picks the 4-bit K-quant from episode 8. --no-mmproj skips the vision projector, which a text chat does not need. -c 4096 sets the context window to 4,096 tokens." },
    { kind: "expect", text: "Loading messages, then a prompt where you can type. Ask a question: the reply appears a few tokens at a time, exactly the loop from episode 1. Press Ctrl+C to stop." },
    { kind: "note", text: "This model family may 'think' before answering, writing its reasoning first. Add -rea off to switch that off, which makes the experiments in the other guides easier to read." },
    { kind: "h", text: "3. Measure the speed" },
    { kind: "code", text: `llama-bench -hf ${practiceGuideModel}:Q4_K_M` },
    { kind: "expect", text: "A small table. The row tg128 is generation: tokens per second while writing. The row pp512 is reading a 512-token prompt, which is much faster because the tokens are processed together." },
    { kind: "p", text: "Compare tg128 with the speed limit from episode 9: memory bandwidth ÷ file size. With a 3 GB file and 100 GB/s of bandwidth the limit is about 33 tokens per second; real runs land below it." },
    { kind: "h", text: "Using LM Studio instead" },
    { kind: "steps", items: [
      "Install LM Studio from lmstudio.ai.",
      "Use its model search to find a small instruct model in GGUF, and download the Q4_K_M file.",
      "Load it and open a chat. The numbers under each reply include tokens per second.",
      "LM Studio also has a command line, lms: lms get downloads a model, lms load loads one and lms chat starts a chat.",
    ] },
  ],
};

/** Guide 2. */
export const practiceGuideTemperature = {
  id: "guide2",
  title: "Change the temperature",
  blurb: "Ask one question at three temperatures and watch the choices from episode 5 happen on a real model.",
  asOf: "2026-12",
  blocks: [
    { kind: "p", text: "Use the model from guide 1. Each command below asks one question, prints one answer and exits." },
    { kind: "h", text: "1. Temperature 0: always the top token" },
    { kind: "code", text: `llama cli -hf ${practiceGuideModel}:Q4_K_M --no-mmproj -rea off -st \\\n  -p "Finish this sentence in a few words: The cat sat on the" --temp 0` },
    { kind: "expect", text: "Run it three times: the same answer every time. At temperature 0 the sampler always takes the most likely token, so nothing is random." },
    { kind: "h", text: "2. Temperature 0.7 and 1.5" },
    { kind: "steps", items: [
      "Run the same command three times with --temp 0.7. Note each answer.",
      "Run it three times with --temp 1.5.",
      "Add --seed 42 to any run and repeat it: the same seed gives the same draw, as in episode 5.",
    ] },
    { kind: "expect", text: "At 0.7 the answers vary but stay sensible. At 1.5 they vary more and may wander. Each token's probabilities are flattened by dividing the logits by the temperature." },
    { kind: "h", text: "3. Take the guard rails off" },
    { kind: "p", text: "llama.cpp also applies top-k 40, top-p 0.95 and min-p 0.05 by default. They cut the unlikely tail, which is why 1.5 is not chaos. Switch them off and try 1.5 again:" },
    { kind: "code", text: `llama cli -hf ${practiceGuideModel}:Q4_K_M --no-mmproj -rea off -st \\\n  -p "Finish this sentence in a few words: The cat sat on the" \\\n  --temp 1.5 --top-k 0 --top-p 1 --min-p 0` },
    { kind: "expect", text: "Now odd words and broken sentences appear far more often: the tail that min-p used to cut is back in the draw. This is the 'too hot' trap from episode 14." },
    { kind: "note", text: "Defaults change between versions. Run llama cli --help and look for --temp, --top-k, --top-p and --min-p to see your version's values." },
  ],
};
