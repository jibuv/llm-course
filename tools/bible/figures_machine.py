"""figures_machine.py: episode 9 (VRAM, tokens per second from bandwidth, cost
per million tokens) and episode 12 (noise in benchmark scores)."""
import math
import real_world as rw
from figures_context import kv_cache


def vram():
    params = rw.TYPICAL_8B["params"]
    kv = kv_cache()["by_context"]
    rows = []
    for quant, bpw in rw.BITS_PER_WEIGHT.items():
        weights_gb = params * bpw / 8 / 1e9
        rows.append({"quant": quant, "bits_per_weight": bpw, "weights_gb": round(weights_gb, 2),
                     "with_8k_context_gb": round(weights_gb + kv[1]["gib"] * 2 ** 30 / 1e9, 2)})
    return {"params": params, "rows": rows, "as_of": rw.AS_OF,
            "note": "plus roughly 0.5 to 1 GB of working buffers, which varies by runner"}


def speed():
    """Generating one token reads every weight once, so speed is at most bandwidth / model size."""
    size_gb = rw.TYPICAL_8B["params"] * rw.BITS_PER_WEIGHT["Q4_K_M"] / 8 / 1e9
    rows = [{"machine": name, "gb_per_s": bw, "max_tokens_per_s": round(bw / size_gb, 1)}
            for name, bw in rw.BANDWIDTH.items()]
    prompt = 8000
    return {"model_gb": round(size_gb, 2), "rows": rows, "as_of": rw.AS_OF,
            "prompt_tokens": prompt,
            "time_to_first_token_s": round(prompt / rw.SPEEDS["prompt_tokens_per_s"], 1),
            "speeds": rw.SPEEDS}


def cost():
    tps = rw.SPEEDS["generation_tokens_per_s"]
    hours = 1_000_000 / tps / 3600
    kwh = hours * rw.POWER_WATTS / 1000
    return {"tokens_per_s": tps, "hours_per_million": round(hours, 2), "kwh": round(kwh, 2),
            "price_per_kwh": rw.PRICE_PER_KWH, "electricity_per_million": round(kwh * rw.PRICE_PER_KWH, 2),
            "api_per_million": rw.API_PRICE_PER_MILLION, "watts": rw.POWER_WATTS, "as_of": rw.AS_OF}


def benchmark_noise():
    """Standard error of an accuracy p on n questions: sqrt(p (1 - p) / n).
    About 95% of the time the true score is within 2 standard errors."""
    rows = []
    for n in (30, 100, 200, 1000):
        se = math.sqrt(0.7 * 0.3 / n)
        rows.append({"questions": n, "score": 0.7, "standard_error": round(se, 4),
                     "plus_minus_points": round(200 * se, 1)})
    a, b, n = 0.72, 0.68, 200
    se_diff = math.sqrt(a * (1 - a) / n + b * (1 - b) / n)
    return {"rows": rows, "compare": {"a": a, "b": b, "questions": n,
                                       "gap_points": round(100 * (a - b), 1),
                                       "se_of_gap_points": round(100 * se_diff, 1),
                                       "gap_in_standard_errors": round((a - b) / se_diff, 2)}}
