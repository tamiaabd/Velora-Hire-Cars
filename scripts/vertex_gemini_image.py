"""Call Vertex AI Gemini image model (generateContent) via stdlib urllib.

Usage: python vertex_gemini_image.py <access_token> <out_png_path> [model] [prompt_file]
"""
import base64
import json
import sys
import urllib.request

PROMPT = (
    "Generate a photorealistic cinematic photo of a glossy black luxury "
    "chauffeur sedan, Mercedes S-Class style with chrome accents, parked at a "
    "modern airport terminal pickup area at dusk. Deep blue twilight sky with "
    "soft clouds, warm terminal lights glowing, wet asphalt with light "
    "reflections, a commercial airplane tail visible in the distant background. "
    "A professional chauffeur in a dark suit stands at the rear passenger door. "
    "Premium, elegant, moody midnight-blue color grade for a luxury chauffeur "
    "service website. The car has a completely clean roof: no taxi sign, no roof "
    "light, no signage of any kind. No text, no watermarks, no logos. "
    "Landscape orientation, 3:2 aspect ratio."
)

def main() -> int:
    token, out_path = sys.argv[1], sys.argv[2]
    model = sys.argv[3] if len(sys.argv) > 3 else "gemini-2.5-flash-image"
    prompt = PROMPT
    if len(sys.argv) > 4:
        with open(sys.argv[4], "r", encoding="utf-8") as fh:
            prompt = fh.read().strip()
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"responseModalities": ["TEXT", "IMAGE"]},
    }
    url = (
        "https://us-central1-aiplatform.googleapis.com/v1/projects/"
        "luxury-vehicle-booking/locations/us-central1/publishers/google/models/"
        + model
        + ":generateContent"
    )
    req = urllib.request.Request(
        url,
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
        print("HTTP", exc.code, exc.read().decode("utf-8", "replace")[:800])
        return 1

    for cand in payload.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                with open(out_path, "wb") as fh:
                    fh.write(base64.b64decode(inline["data"]))
                print("WROTE", out_path)
                return 0
    print("ERROR: no image part:", json.dumps(payload)[:800])
    return 1


if __name__ == "__main__":
    sys.exit(main())
