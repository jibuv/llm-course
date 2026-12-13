"""figures_ep09.py: episode 9 (The Engine Room) figures beyond vram, speed and cost.
Plug-in for make_figures.py: extra() is merged into figures["ep09"].
Every machine here is a round illustration, labelled with AS_OF; none is a product."""
import real_world as rw

CARD_VRAM_GB = 8          # a mid-range graphics card (illustration)
BUFFER_GB = (0.5, 1.0)    # working buffers, which vary by runner
GPU_BW = rw.BANDWIDTH["high-end gaming GPU"]
CPU_BW = rw.BANDWIDTH["desktop with dual-channel DDR5 memory"]
LAPTOP_BW = rw.BANDWIDTH["laptop with unified memory"]
WORKSTATION_BW = rw.BANDWIDTH["workstation with high-end unified memory"]
GAMING_VRAM_GB = 24       # a high-end gaming card (illustration)
WORKSTATION_GB = 128      # a workstation with high-end unified memory (illustration)
BIG_PARAMS = 70_000_000_000
LAYERS = rw.TYPICAL_8B["layers"]


def gb(params, quant):
    return params * rw.BITS_PER_WEIGHT[quant] / 8 / 1e9


def fit():
    """Does an 8B model with an 8k context fit on an 8 GB card, buffers included?"""
    from figures_machine import vram
    rows = []
    for row in vram()["rows"]:
        worst = row["with_8k_context_gb"] + BUFFER_GB[1]
        rows.append({"quant": row["quant"], "weights_gb": row["weights_gb"],
                     "with_8k_context_gb": row["with_8k_context_gb"],
                     "worst_gb": round(worst, 2), "fits": worst <= CARD_VRAM_GB})
    return {"card_gb": CARD_VRAM_GB, "buffer_gb": list(BUFFER_GB), "rows": rows, "as_of": rw.AS_OF}


def by_quant():
    """Speed bound on one laptop for each file size of the same 8B model."""
    params = rw.TYPICAL_8B["params"]
    return {"gb_per_s": LAPTOP_BW, "as_of": rw.AS_OF,
            "rows": [{"quant": q, "gb": round(gb(params, q), 2),
                      "max_tokens_per_s": round(LAPTOP_BW / gb(params, q), 1)}
                     for q in rw.BITS_PER_WEIGHT]}


def offload():
    """Q8_0 8B split by layers: some on the GPU, the rest in system memory.
    Time per token = GPU part ÷ GPU bandwidth + the rest ÷ CPU bandwidth."""
    size = round(gb(rw.TYPICAL_8B["params"], "Q8_0"), 2)
    per_layer = size / LAYERS
    rows = []
    for on_gpu in (0, 8, 16, 24, 32):
        gpu_gb = round(on_gpu * per_layer, 2)
        cpu_gb = round(size - gpu_gb, 2)
        gpu_ms, cpu_ms = round(1000 * gpu_gb / GPU_BW, 2), round(1000 * cpu_gb / CPU_BW, 2)
        rows.append({"layers_on_gpu": on_gpu, "gpu_gb": gpu_gb, "cpu_gb": cpu_gb,
                     "gpu_ms": gpu_ms, "cpu_ms": cpu_ms, "ms_per_token": round(gpu_ms + cpu_ms, 2),
                     "tokens_per_s": round(1000 / (gpu_ms + cpu_ms), 1)})
    return {"model_gb": size, "layers": LAYERS, "gpu_gb_per_s": GPU_BW, "cpu_gb_per_s": CPU_BW,
            "rows": rows, "as_of": rw.AS_OF}


def big_model():
    """A 70B model at Q4_K_M: too big for one gaming card, fine in unified memory or on two cards."""
    size = round(gb(BIG_PARAMS, "Q4_K_M"), 2)
    half = size / 2
    two_cards_seconds = half / GPU_BW + half / GPU_BW
    return {"params": BIG_PARAMS, "quant": "Q4_K_M", "gb": size,
            "gaming_vram_gb": GAMING_VRAM_GB, "gaming_gb_per_s": GPU_BW,
            "workstation_gb": WORKSTATION_GB, "workstation_gb_per_s": WORKSTATION_BW,
            "workstation_tokens_per_s": round(WORKSTATION_BW / size, 1),
            "two_cards_vram_gb": 2 * GAMING_VRAM_GB, "two_cards_tokens_per_s": round(1 / two_cards_seconds, 1),
            "one_card_if_it_fitted_tokens_per_s": round(GPU_BW / size, 1), "as_of": rw.AS_OF}


# The common runners, as of AS_OF. Dated data: reviewed with real_world.py each quarter.
RUNNERS = [
    {"name": "llama.cpp", "lines": ["the engine that runs GGUF files", "CPU, GPU, or both at once", "command line and a local server"]},
    {"name": "Ollama", "lines": ["built on llama.cpp", "one command downloads and runs a model", "a local server for other programs"]},
    {"name": "LM Studio", "lines": ["a desktop app with a chat window", "finds and downloads models", "GGUF everywhere, MLX on Macs"]},
    {"name": "vLLM", "lines": ["a server for GPUs", "many users' requests handled together", "for a team or a product"]},
]


def extra():
    return {"runners": {"rows": RUNNERS, "as_of": rw.AS_OF},"fit": fit(), "by_quant": by_quant(), "offload": offload(), "big": big_model()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
