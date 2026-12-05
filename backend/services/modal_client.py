import asyncio
import base64
import os
import time
from pathlib import Path
from typing import Dict, Optional

import httpx
from dotenv import load_dotenv

MODAL_TIMEOUT = 180.0
ENV_PATH = Path(__file__).resolve().parents[1] / ".env"


def get_modal_route_url(route: str) -> Optional[str]:
    load_dotenv(dotenv_path=ENV_PATH, override=True)
    modal_endpoint_url = os.getenv("MODAL_ENDPOINT_URL", "").strip()
    if not modal_endpoint_url:
        return None
    route = route if route.startswith("/") else f"/{route}"
    if modal_endpoint_url.endswith(route):
        return modal_endpoint_url
    return f"{modal_endpoint_url.rstrip('/')}{route}"


def get_modal_analyze_url() -> Optional[str]:
    return get_modal_route_url("/analyze")


def get_modal_compare_url() -> Optional[str]:
    return get_modal_route_url("/compare")


async def _request_json(method: str, url: str, payload: Optional[dict] = None, retries: int = 3) -> dict:
    last_exc = None
    for attempt in range(retries + 1):
        try:
            async with httpx.AsyncClient(timeout=90.0, follow_redirects=True) as client:
                if method == "POST":
                    response = await client.post(url, json=payload, headers={"Content-Type": "application/json"})
                else:
                    response = await client.get(url)
                if response.status_code in {502, 503, 504} and attempt < retries:
                    await asyncio.sleep(1.5)
                    continue
                response.raise_for_status()
                return response.json()
        except (httpx.TransportError, httpx.HTTPStatusError) as exc:
            last_exc = exc
            if isinstance(exc, httpx.HTTPStatusError) and exc.response.status_code not in {502, 503, 504}:
                raise
            if attempt < retries:
                await asyncio.sleep(1.5)
                continue
            raise
    raise last_exc


async def _poll_if_job(start_data: dict) -> dict:
    if "job_id" not in start_data:
        return start_data
    job_url = get_modal_route_url(f"/job/{start_data['job_id']}")
    deadline = time.monotonic() + MODAL_TIMEOUT
    while time.monotonic() < deadline:
        await asyncio.sleep(2.0)
        status_data = await _request_json("GET", job_url)
        status = status_data.get("status")
        if status == "done":
            return status_data.get("result") or {}
        if status == "error":
            return {"error": status_data.get("error", "Colab inference error")}
    return {"error": "Analysis timed out after 180s."}


async def analyze_image(
    image_bytes: bytes,
    mode: str = "both",
    modality: str = "general",
    context: Optional[dict] = None,
    generate_heatmap: bool = False,
) -> Dict[str, Optional[str]]:
    modal_url = get_modal_analyze_url()
    if not modal_url:
        return await analyze_image_mock(image_bytes, mode, modality, context, generate_heatmap)

    payload = {
        "image_base64": base64.b64encode(image_bytes).decode("utf-8"),
        "mode": mode,
        "modality": modality,
        "context": context,
        "generate_heatmap": generate_heatmap,
    }
    try:
        start_data = await _request_json("POST", modal_url, payload)
        result = await _poll_if_job(start_data)
        if result.get("eli5") and not result.get("simple"):
            result["simple"] = result["eli5"]
        return result
    except httpx.HTTPStatusError as e:
        detail = (e.response.text or "").strip()[:160]
        return {"error": f"Modal service error {e.response.status_code}: {detail}"}
    except Exception as e:
        return {"error": f"Failed to connect to analysis service: {str(e)}"}


async def compare_images(
    current_image_bytes: bytes,
    prior_image_bytes: bytes,
    modality: str = "general",
    context: Optional[dict] = None,
) -> Dict[str, Optional[str]]:
    modal_url = get_modal_compare_url()
    if not modal_url:
        return {"comparison": "Comparison service is not configured."}
    payload = {
        "current_image_base64": base64.b64encode(current_image_bytes).decode("utf-8"),
        "prior_image_base64": base64.b64encode(prior_image_bytes).decode("utf-8"),
        "modality": modality,
        "context": context,
    }
    try:
        start_data = await _request_json("POST", modal_url, payload)
        return await _poll_if_job(start_data)
    except Exception as e:
        return {"error": f"Failed to connect to comparison service: {str(e)}"}


async def check_modal_health() -> bool:
    health_url = get_modal_route_url("/health")
    if not health_url:
        return False
    try:
        async with httpx.AsyncClient(timeout=5.0, follow_redirects=True) as client:
            response = await client.get(health_url)
            return response.status_code == 200
    except Exception:
        return False


async def analyze_image_mock(
    image_bytes: bytes,
    mode: str = "both",
    modality: str = "general",
    context: Optional[dict] = None,
    generate_heatmap: bool = False,
) -> Dict[str, Optional[str]]:
    await asyncio.sleep(1)
    return {"technical": "Mock report.", "simple": "Mock summary.", "eli5": "Mock summary."}


def get_analyzer():
    if not get_modal_analyze_url():
        return analyze_image_mock
    return analyze_image

