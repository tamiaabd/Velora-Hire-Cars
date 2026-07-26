"""Batch-generate the 24 /fleet vehicle photos via Vertex AI Gemini image model.

Each vehicle gets a tailored prompt (body style + character cues, no badges) over
the shared "Midnight Sydney" style used by the existing featured-fleet images.

Token handling: reads VERTEX_TOKEN from the environment; on HTTP 401 it refreshes
by shelling out to gcloud (never prints the token).

Usage:  set VERTEX_TOKEN=<token>  &&  python scripts/gen-fleet-batch.py [start_id]
"""
import base64
import json
import os
import subprocess
import sys
import time
import urllib.request

MODEL = "gemini-2.5-flash-image"
URL = (
    "https://us-central1-aiplatform.googleapis.com/v1/projects/"
    "luxury-vehicle-booking/locations/us-central1/publishers/google/models/"
    + MODEL + ":generateContent"
)
GCLOUD = r"C:\Users\Tamia\AppData\Local\Google\google-cloud-sdk\bin\gcloud.cmd"
OUT_DIR = os.path.join("assets", "fleet-gen")

STYLE = (
    " Premium, elegant, moody midnight-blue color grade for a luxury chauffeur "
    "service website. Front three-quarter view, low camera angle, the vehicle "
    "fills most of the frame. The car has a completely clean roof: no taxi sign, "
    "no roof light, no signage of any kind. No text, no watermarks, no visible "
    "brand logos or badges. Landscape orientation, 16:10 aspect ratio."
)

LOCATIONS = [
    "parked at the entrance of a five-star hotel in Sydney at dusk, warm golden "
    "entrance lights glowing, wet stone pavement with soft reflections",
    "parked at a modern airport terminal pickup area at dusk, warm terminal "
    "lights glowing, wet asphalt with light reflections",
    "parked on a quiet upscale Sydney city street in the early evening, modern "
    "glass office towers with warm window lights behind",
    "parked on a Sydney harbour waterfront promenade at twilight, city lights "
    "beginning to reflect on the water behind",
    "parked in the valet driveway of a waterfront mansion at dusk, soft "
    "landscape lighting, polished pavers",
    "parked outside an upscale restaurant precinct at night, warm string lights "
    "and glowing storefronts, wet cobblestones",
    "parked at a modern convention centre entrance at dusk, architectural "
    "lighting, reflective polished concrete",
    "parked on a quiet tree-lined prestige suburb street at dusk, elegant "
    "homes with warm porch lights behind",
]

# (id, slug, vehicle description). Body-type reinforcement phrases mirror the
# existing prompt-fleet-*.txt conventions (e.g. "not an SUV").
VEHICLES = [
    (1, "lexus-es-300h", "a sleek silver Japanese executive luxury sedan, elegant "
     "four-door sedan with a bold spindle-style grille and chrome trim, low sleek "
     "sedan profile, not an SUV"),
    (2, "genesis-g80", "a glossy black Korean premium executive sedan, elegant "
     "four-door sedan with a wide crest-shaped grille and distinctive dual-line "
     "LED headlights, low sleek sedan profile, not an SUV"),
    (3, "genesis-g90", "a glossy black Korean flagship luxury sedan, long-wheelbase "
     "four-door sedan with a stately wide grille and slim dual-line LED headlights, "
     "imposing yet elegant, not an SUV"),
    (4, "hyundai-palisade", "a pearl white large premium seven-seater SUV, tall "
     "boxy family SUV with bold vertical LED daytime running lights and a wide "
     "chrome grille, clearly a tall SUV, not a sedan"),
    (5, "kia-carnival", "a sleek silver modern premium people mover minivan, "
     "long streamlined MPV with sliding rear doors and a futuristic front fascia, "
     "clearly a minivan, not a sedan and not an SUV"),
    (6, "mercedes-benz-e-class", "a glossy black German executive sedan, classic "
     "elegant four-door sedan proportions with a refined chrome grille, low sleek "
     "sedan profile, not an SUV"),
    (7, "mercedes-benz-s-class", "a glossy black German flagship luxury sedan, long "
     "elegant four-door sedan with a prestigious chrome grille and flush door "
     "handles, low stately sedan profile, not an SUV"),
    (8, "mercedes-benz-v-class", "a glossy black large luxury people mover van, tall "
     "premium European MPV with sliding doors and a sleek front fascia, clearly a "
     "large van, not a sedan and not an SUV"),
    (9, "bmw-5-series", "a gunmetal grey sporty German executive sedan, athletic "
     "four-door sedan with a wide kidney grille and sharp LED headlights, low sleek "
     "sedan profile, not an SUV"),
    (10, "bmw-7-series", "a glossy black imposing German flagship sedan, large "
     "four-door luxury sedan with a tall illuminated kidney grille and slim "
     "headlights, low stately sedan profile, not an SUV"),
    (11, "bmw-x7", "a glossy black very large luxury SUV, tall imposing "
     "seven-seater SUV with a huge kidney grille and slim LED headlights, clearly "
     "a tall SUV, not a sedan"),
    (12, "mercedes-benz-gls", "a dark obsidian blue large luxury SUV, tall imposing "
     "European seven-seater SUV with a wide chrome grille and upright stance, "
     "clearly a tall SUV, not a sedan"),
    (13, "audi-a6", "a silver-grey understated German executive sedan, sharp clean "
     "four-door sedan with a wide singleframe grille and matrix LED headlights, low "
     "sleek sedan profile, not an SUV"),
    (14, "audi-a8", "a glossy black German flagship luxury sedan, long wide "
     "four-door sedan with a broad chrome grille and HD matrix LED headlights, low "
     "stately sedan profile, not an SUV"),
    (15, "audi-q8", "a gunmetal grey coupe-style luxury SUV, sporty large SUV with "
     "a sloping coupe-like roofline and wide octagonal grille, clearly an SUV, not "
     "a sedan"),
    (16, "range-rover-sport", "a glossy black British luxury sport SUV, muscular "
     "large SUV with a floating roof and slim LED headlights, athletic and tall, "
     "clearly an SUV, not a sedan"),
    (17, "range-rover-autobiography", "a deep santorini black ultra-premium British "
     "luxury SUV, commanding tall SUV with a floating roof, flush door handles and "
     "satin chrome accents, clearly an SUV, not a sedan"),
    (18, "porsche-panamera", "a silver low sleek German luxury sports sedan, "
     "four-door coupe-like sports sedan with muscular rear haunches and oval "
     "headlights, low athletic profile, not an SUV"),
    (19, "porsche-cayenne", "a glossy black German luxury sports SUV in the style "
     "of a Porsche Cayenne, athletic large SUV with a sloping coupe-like rear, "
     "muscular haunches and rounded four-point LED headlights, no kidney grille, "
     "clearly an SUV, not a sedan"),
    (20, "maserati-quattroporte", "a dark blue Italian luxury sports sedan, elegant "
     "aggressive four-door sedan with a concave vertical-slat grille and muscular "
     "flanks, low sleek sedan profile, not an SUV"),
    (21, "bentley-flying-spur", "a glossy black ultra-luxury British sedan, stately "
     "handcrafted four-door sedan with four round crystal headlights and a tall "
     "chrome matrix grille, low stately profile, not an SUV"),
    (22, "bentley-bentayga", "a dark emerald green ultra-luxury British SUV, tall "
     "handcrafted SUV with four round crystal headlights and a tall chrome matrix "
     "grille, clearly an SUV, not a sedan"),
    (23, "rolls-royce-ghost", "a glossy black ultra-luxury British sedan, stately "
     "handcrafted four-door sedan with a very tall upright chrome grille and "
     "suicide-style rear coach doors, imposing and serene, not an SUV"),
    (24, "rolls-royce-cullinan", "a glossy black massive ultra-luxury British SUV, "
     "very tall imposing SUV with an upright chrome grille and a commanding high "
     "stance, clearly a huge SUV, not a sedan"),
]


def refresh_token() -> str:
    out = subprocess.run(
        [GCLOUD, "auth", "print-access-token"],
        capture_output=True, text=True, check=True,
    )
    token = out.stdout.strip()
    os.environ["VERTEX_TOKEN"] = token
    return token


def generate(vid: int, slug: str, desc: str, attempt: int) -> bool:
    location = LOCATIONS[(vid - 1) % len(LOCATIONS)]
    prompt = (
        "Generate a photorealistic cinematic photo of " + desc + ", " + location
        + ". Deep blue twilight sky, soft dusk ambience." + STYLE
    )
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]},
    }
    token = os.environ.get("VERTEX_TOKEN") or refresh_token()
    req = urllib.request.Request(
        URL,
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json",
            "User-Agent": "google-cloud-sdk gcloud/528.0.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=300) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:300]
        print(f"[{vid:02d}] HTTP {exc.code} (attempt {attempt}): {detail}", flush=True)
        if exc.code == 401:
            refresh_token()
        return False

    for cand in payload.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                out_path = os.path.join(OUT_DIR, f"{vid:02d}-{slug}.png")
                with open(out_path, "wb") as fh:
                    fh.write(base64.b64decode(inline["data"]))
                print(f"[{vid:02d}] WROTE {out_path}", flush=True)
                return True
    print(f"[{vid:02d}] no image part (attempt {attempt}): "
          + json.dumps(payload)[:300], flush=True)
    return False


def main() -> int:
    start = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    os.makedirs(OUT_DIR, exist_ok=True)
    failures = []
    for vid, slug, desc in VEHICLES:
        if vid < start:
            continue
        out_path = os.path.join(OUT_DIR, f"{vid:02d}-{slug}.png")
        if os.path.exists(out_path):
            print(f"[{vid:02d}] SKIP exists", flush=True)
            continue
        ok = False
        for attempt in (1, 2, 3):
            if generate(vid, slug, desc, attempt):
                ok = True
                break
            time.sleep(5 * attempt)
        if not ok:
            failures.append(vid)
        time.sleep(2)  # gentle on rate limits
    print("DONE failures=" + (",".join(map(str, failures)) or "none"), flush=True)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
