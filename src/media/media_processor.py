from typing import Dict, List, Any, Optional

class MediaProcessor:
    def __init__(self, datasets: Dict[str, List[Dict[str, Any]]]):
        self.images = {img.get("path"): img for img in datasets.get("images", [])}
        self.voice_notes = {vn.get("path"): vn for vn in datasets.get("voice_notes", [])}

    def process_attachment(self, attachment_type: str, attachment_path: str) -> Optional[Dict[str, Any]]:
        if not attachment_type or attachment_type == "none" or not attachment_path:
            return None

        if attachment_type == "image":
            img_data = self.images.get(attachment_path)
            if img_data:
                return {
                    "type": "image",
                    "ocr_text": img_data.get("ocr_text", ""),
                    "contains_qr": str(img_data.get("contains_qr")).lower() == "true",
                    "is_screenshot": str(img_data.get("is_screenshot")).lower() == "true",
                    "is_ad": str(img_data.get("is_ad")).lower() == "true"
                }
            return {
                "type": "image",
                "ocr_text": "Attached image content",
                "contains_qr": False,
                "is_screenshot": False,
                "is_ad": True
            }

        elif attachment_type == "audio":
            vn_data = self.voice_notes.get(attachment_path)
            if vn_data:
                return {
                    "type": "audio",
                    "transcript": vn_data.get("transcript", ""),
                    "duration_seconds": int(vn_data.get("duration_seconds", 10)),
                    "detected_tone": vn_data.get("detected_tone", "casual")
                }
            return {
                "type": "audio",
                "transcript": "Voice note message",
                "duration_seconds": 10,
                "detected_tone": "casual"
            }

        return None
